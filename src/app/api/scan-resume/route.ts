import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
// pdf-parse is CommonJS; require avoids a runtime default-export mismatch in Next.js.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdf = require("pdf-parse")

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const adminToken = process.env.ADMIN_SECRET_TOKEN || ""
const client = createClient(url || "https://placeholder.supabase.co", key || "placeholder")

function parseExperience(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.replace(/[•●▪]/g, "").trim()).filter(Boolean)
  const sectionIndex = lines.findIndex((line) => /experience|employment|work history/i.test(line))
  const relevant = sectionIndex >= 0 ? lines.slice(sectionIndex + 1) : lines
  const datePattern = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}/i
  const records: Array<Record<string, unknown>> = []
  for (let i = 0; i < relevant.length; i++) {
    const line = relevant[i]
    if (!datePattern.test(line) || line.length > 180) continue
    const dateMatch = line.match(/(.+?)\s*(?:-|–|—|to)\s*(.+)$/i)
    const roleLine = relevant[i - 1] || "Professional Experience"
    records.push({
      role: roleLine.slice(0, 140),
      company: "",
      start_date: dateMatch?.[1]?.trim() || line,
      end_date: dateMatch?.[2]?.trim() || null,
      description: relevant.slice(i + 1, i + 4).join(" ").slice(0, 1000),
      technologies: [],
      source: "resume-scan",
      is_published: false,
      display_order: records.length,
    })
  }
  return records.slice(0, 12)
}

export async function POST(request: NextRequest) {
  if (!adminToken || (request.headers.get("x-admin-token") !== adminToken && request.cookies.get("admin_session")?.value !== adminToken)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const body = await request.json().catch(() => ({}))
    const resumeUrl = body.url
    if (!resumeUrl) return NextResponse.json({ error: "Resume URL is required" }, { status: 400 })
    const response = await fetch(resumeUrl)
    if (!response.ok) return NextResponse.json({ error: "Could not fetch resume PDF" }, { status: 400 })
    const parsed = await pdf(Buffer.from(await response.arrayBuffer()))
    const experiences = parseExperience(parsed.text)
    if (body.persist !== false && experiences.length) {
      await client.from("experiences").delete().eq("source", "resume-scan")
      const { error } = await client.from("experiences").insert(experiences)
      if (error) return NextResponse.json({ error: "Experience scan succeeded but records could not be saved", details: error.message, experiences }, { status: 500 })
    }
    return NextResponse.json({ success: true, textPreview: parsed.text.slice(0, 1200), experiences, message: experiences.length ? "Experience entries imported as drafts for review." : "No experience entries were detected." })
  } catch (error) {
    console.error("Resume scan error", error)
    return NextResponse.json({ error: "Resume scanning failed" }, { status: 500 })
  }
}
