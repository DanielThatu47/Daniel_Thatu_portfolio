import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const adminToken = process.env.ADMIN_SECRET_TOKEN || ""
const client = createClient(url || "https://placeholder.supabase.co", key || "placeholder")

function authorized(request: NextRequest) { return Boolean(adminToken && (request.headers.get("x-admin-token") === adminToken || request.cookies.get("admin_session")?.value === adminToken)) }

export async function GET(request: NextRequest) {
  const isAdmin = authorized(request)
  let query = client.from("experiences").select("*").order("display_order", { ascending: true }).order("start_date", { ascending: false })
  if (!isAdmin) query = query.eq("is_published", true)
  const { data, error } = await query
  if (error) return NextResponse.json({ experiences: [] })
  return NextResponse.json({ experiences: data || [] })
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await request.json()
  const record = {
    id: body.id || undefined,
    role: String(body.role || "").trim(),
    company: String(body.company || "").trim(),
    location: String(body.location || "").trim() || null,
    start_date: body.start_date || null,
    end_date: body.end_date || null,
    description: String(body.description || "").trim(),
    technologies: Array.isArray(body.technologies) ? body.technologies : [],
    is_published: body.is_published !== false,
    display_order: Number(body.display_order || 0),
    source: body.source || "manual",
  }
  if (!record.role || !record.company) return NextResponse.json({ error: "Role and company are required" }, { status: 400 })
  const { data, error } = await client.from("experiences").upsert(record).select().single()
  if (error) return NextResponse.json({ error: "Failed to save experience", details: error.message }, { status: 500 })
  return NextResponse.json({ success: true, experience: data })
}

export async function DELETE(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const id = new URL(request.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Experience id is required" }, { status: 400 })
  const { error } = await client.from("experiences").delete().eq("id", id)
  if (error) return NextResponse.json({ error: "Failed to delete experience" }, { status: 500 })
  return NextResponse.json({ success: true })
}
