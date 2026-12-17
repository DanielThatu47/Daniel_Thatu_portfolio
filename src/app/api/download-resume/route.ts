import { type NextRequest, NextResponse } from "next/server"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
// Use the service role key on the server so RLS never blocks the read.
// The anon key (used in lib/supabase.ts) can be blocked by RLS on the resume_uploads table.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ""

// ─── GET /api/download-resume ──────────────────────────────────────────────
// Public endpoint — returns the current resume URL so visitors can download it.
// No auth required here intentionally: the URL is what's public-facing.
export async function GET(_request: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("Supabase env vars not set")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  try {
    const dbUrl = `${SUPABASE_URL}/rest/v1/resume_uploads?is_current=eq.true&select=*&order=created_at.desc&limit=1`

    const response = await fetch(dbUrl, {
      headers: {
        Authorization: `Bearer ${SUPABASE_KEY}`,
        apikey: SUPABASE_KEY,
      },
      // Revalidate every 60 seconds so Next.js doesn't serve stale data after an update
      next: { revalidate: 60 },
    })

    if (!response.ok) {
      console.error("DB fetch failed:", response.status, await response.text())
      return NextResponse.json({ error: "Failed to fetch current resume" }, { status: 500 })
    }

    const data = await response.json()

    if (!data || data.length === 0) {
      // Fallback to a static file if nothing is in the DB yet
      return NextResponse.json(
        {
          success: true,
          data: {
            file_url: "/resume/Daniel_Thatu_Resume.pdf",
            filename: "Daniel_Thatu_Resume.pdf",
          },
        },
        { status: 200 },
      )
    }

    const record = data[0]
    return NextResponse.json(
      {
        success: true,
        data: {
          file_url: record.file_url,
          filename: record.original_name || record.filename,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Download resume error:", error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
