import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const adminToken = process.env.ADMIN_SECRET_TOKEN || ""
const adminClient = createClient(url || "https://placeholder.supabase.co", serviceKey || "placeholder")

function authorized(request: NextRequest) {
  return Boolean(adminToken && (request.headers.get("x-admin-token") === adminToken || request.cookies.get("admin_session")?.value === adminToken))
}

export async function GET(request: NextRequest) {
  if (!url || !serviceKey) return NextResponse.json({ projects: [] })
  const searchParams = new URL(request.url).searchParams
  const id = searchParams.get("id")
  const includeDrafts = searchParams.get("admin") === "1" && authorized(request)
  let query = adminClient.from("projects").select("*").order("display_order", { ascending: true })
  if (!includeDrafts) query = query.eq("is_published", true)
  if (id) query = query.eq("id", id)
  const { data, error } = await query
  if (error) return NextResponse.json({ error: "Failed to fetch projects", details: error.message }, { status: 500 })
  return NextResponse.json({ projects: data || [] })
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await request.json()
  const project = {
    id: String(body.id || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") || undefined,
    title: String(body.title || "").trim(),
    description: String(body.description || "").trim(),
    features: Array.isArray(body.features) ? body.features : [],
    technologies: Array.isArray(body.technologies) ? body.technologies : [],
    duration: String(body.duration || "").trim(),
    github: body.github || null,
    live: body.live || null,
    project_type: body.project_type === "apk" ? "apk" : "website",
    gradient: body.gradient || "from-purple-400 to-pink-600",
    display_order: Number(body.display_order || 0),
    is_published: body.is_published !== false,
  }
  if (!project.title || !project.description) return NextResponse.json({ error: "Title and description are required" }, { status: 400 })
  const { data, error } = await adminClient.from("projects").upsert(project, { onConflict: "id" }).select().single()
  if (error) return NextResponse.json({ error: "Failed to save project", details: error.message }, { status: 500 })
  return NextResponse.json({ success: true, project: data })
}

export async function DELETE(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const id = new URL(request.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Project id is required" }, { status: 400 })
  const { error } = await adminClient.from("projects").delete().eq("id", id)
  if (error) return NextResponse.json({ error: "Failed to delete project", details: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
