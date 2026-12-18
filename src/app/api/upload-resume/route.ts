import { type NextRequest, NextResponse } from "next/server"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const ADMIN_TOKEN = process.env.ADMIN_SECRET_TOKEN || ""
// Loaded only on the server after a successful upload.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdf = require("pdf-parse")

// Shared headers for every Supabase REST / Storage call.
// Supabase requires BOTH Authorization AND apikey — missing apikey causes silent 401s.
function supabaseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    Authorization: `Bearer ${SUPABASE_KEY}`,
    apikey: SUPABASE_KEY,
    ...extra,
  }
}

// ─── POST /api/upload-resume ───────────────────────────────────────────────
// Called by the admin panel to replace the current resume.
// Note: The admin page already has session-based authentication,
// so we rely on that rather than token validation here.
export async function POST(request: NextRequest) {

  const incomingToken = request.headers.get("x-admin-token")
  const cookieToken = request.cookies.get("admin_session")?.value
  if (!ADMIN_TOKEN || (incomingToken !== ADMIN_TOKEN && cookieToken !== ADMIN_TOKEN)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // ── Env check ─────────────────────────────────────────────────────────────
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("Supabase env vars are not set")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("resume") as File

    // ── Validate file ──────────────────────────────────────────────────────
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are allowed" }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be less than 5MB" }, { status: 400 })
    }

    const fileName = "Daniel_Thatu_Resume.pdf"
    const bucketName = "resumes"
    // Correct Supabase Storage URLs for upload and retrieval
    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${bucketName}/${fileName}`
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucketName}/${fileName}`

    // ── Step 1: Delete old file from storage ──────────────────────────────
    // Try to delete the old file, but it's ok if it doesn't exist (404)
    const deleteFileRes = await fetch(uploadUrl, {
      method: "DELETE",
      headers: supabaseHeaders(),
    })
    if (!deleteFileRes.ok && deleteFileRes.status !== 404) {
      const errText = await deleteFileRes.text()
      console.warn("Old file delete returned unexpected status:", deleteFileRes.status, errText)
    }

    // ── Step 2: Upload new file ────────────────────────────────────────────
    const fileBuffer = await file.arrayBuffer()
    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: supabaseHeaders({ "Content-Type": file.type }),
      body: fileBuffer,
    })

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.text()
      console.error("Storage upload failed:", uploadResponse.status, errorData)
      return NextResponse.json({ error: "Failed to upload resume to storage" }, { status: 500 })
    }

    // ── Step 3: Update DB atomically ──────────────────────────────────────
    // Instead of DELETE then INSERT (which leaves a gap if the insert fails),
    // we mark the old record inactive FIRST, then insert the new one.
    // If the insert fails, the old record is still there as a fallback.

    // 3a. Mark all existing records as not current
    const deactivateRes = await fetch(
      `${SUPABASE_URL}/rest/v1/resume_uploads?is_current=eq.true`,
      {
        method: "PATCH",
        headers: supabaseHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ is_current: false }),
      },
    )
    if (!deactivateRes.ok) {
      const errText = await deactivateRes.text()
      console.warn("Could not deactivate old DB records:", deactivateRes.status, errText)
      // Non-fatal: we still try to insert the new record.
    }

    // 3b. Insert new record
    const insertResponse = await fetch(`${SUPABASE_URL}/rest/v1/resume_uploads`, {
      method: "POST",
      headers: supabaseHeaders({
        "Content-Type": "application/json",
        Prefer: "return=representation",
      }),
      body: JSON.stringify({
        filename: fileName,
        original_name: file.name,
        file_size: file.size,
        file_url: publicUrl,
        is_current: true,
      }),
    })

    if (!insertResponse.ok) {
      const errorData = await insertResponse.text()
      console.error("Database insert failed:", insertResponse.status, errorData)

      // Rollback: delete the newly uploaded file so storage and DB stay in sync
      await fetch(uploadUrl, {
        method: "DELETE",
        headers: supabaseHeaders(),
      }).catch((err) => console.error("Rollback delete failed:", err))

      // Also re-activate the previous DB record so there's still a current resume
      await fetch(`${SUPABASE_URL}/rest/v1/resume_uploads?is_current=eq.false&order=created_at.desc&limit=1`, {
        method: "PATCH",
        headers: supabaseHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ is_current: true }),
      }).catch((err) => console.error("Rollback re-activate failed:", err))

      return NextResponse.json({ error: "Failed to save resume information" }, { status: 500 })
    }

    const dbRecord = await insertResponse.json()

    // Scan the uploaded PDF immediately. Entries are drafts until reviewed/published.
    try {
      const parsed = await pdf(Buffer.from(fileBuffer))
      const lines = parsed.text.split(/\r?\n/).map((line: string) => line.replace(/[•●▪]/g, "").trim()).filter(Boolean)
      const sectionIndex = lines.findIndex((line: string) => /experience|employment|work history/i.test(line))
      const relevant = sectionIndex >= 0 ? lines.slice(sectionIndex + 1) : []
      const datePattern = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}/i
      const drafts = relevant.filter((line: string) => datePattern.test(line) && line.length < 180).slice(0, 12).map((line: string, index: number) => ({
        role: relevant[Math.max(0, relevant.indexOf(line) - 1)]?.slice(0, 140) || "Professional Experience",
        company: "Review company from resume",
        start_date: line,
        description: relevant.slice(relevant.indexOf(line) + 1, relevant.indexOf(line) + 4).join(" ").slice(0, 1000),
        technologies: [], source: "resume-scan", is_published: false, display_order: index,
      }))
      if (drafts.length) {
        await fetch(`${SUPABASE_URL}/rest/v1/experiences?source=eq.resume-scan`, { method: "DELETE", headers: supabaseHeaders() })
        await fetch(`${SUPABASE_URL}/rest/v1/experiences`, { method: "POST", headers: supabaseHeaders({ "Content-Type": "application/json" }), body: JSON.stringify(drafts) })
      }
    } catch (scanError) {
      console.warn("Resume uploaded but automatic experience scan failed:", scanError)
    }

    return NextResponse.json(
      {
        success: true,
        message: "Resume uploaded successfully! Previous resume has been replaced.",
        data: {
          id: dbRecord[0]?.id,
          filename: fileName,
          original_name: file.name,
          url: publicUrl,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Resume upload error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong. Please try again later." },
      { status: 500 },
    )
  }
}

// ─── GET /api/upload-resume ────────────────────────────────────────────────
// Returns the current resume record. Used by the admin panel to show status.
// Also protected — only the admin panel needs this.
export async function GET(request: NextRequest) {
  const incomingToken = request.headers.get("x-admin-token")
  const cookieToken = request.cookies.get("admin_session")?.value
  if (!ADMIN_TOKEN || (incomingToken !== ADMIN_TOKEN && cookieToken !== ADMIN_TOKEN)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const dbUrl = `${SUPABASE_URL}/rest/v1/resume_uploads?is_current=eq.true&select=*&order=created_at.desc&limit=1`

    const response = await fetch(dbUrl, {
      headers: supabaseHeaders(),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error("Database fetch failed:", response.status, errorData)
      return NextResponse.json({ error: "Failed to fetch current resume" }, { status: 500 })
    }

    const data = await response.json()

    if (!data || data.length === 0) {
      return NextResponse.json({ message: "No current resume found" }, { status: 404 })
    }

    return NextResponse.json({ data: data[0] }, { status: 200 })
  } catch (error) {
    console.error("Get resume error:", error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
