import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const adminToken = process.env.ADMIN_SECRET_TOKEN || ""
const serverSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co", process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder")
const MAX_APK_SIZE = 200 * 1024 * 1024
function authorized(request: NextRequest) { return Boolean(adminToken && (request.headers.get("x-admin-token") === adminToken || request.cookies.get("admin_session")?.value === adminToken)) }

export async function GET(request: NextRequest) {
  try {
    const projectId = new URL(request.url).searchParams.get("project_id")
    if (!projectId) return NextResponse.json({ error: "Project ID is required" }, { status: 400 })
    const { data, error } = await serverSupabase.from("project_apks").select("*").eq("project_id", projectId).maybeSingle()
    if (error) return NextResponse.json({ error: "Failed to fetch APK", details: error.message }, { status: 500 })
    return NextResponse.json({ apk: data })
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 }) }
}

export async function POST(request: NextRequest) {
  try {
    if (!authorized(request)) return NextResponse.json({ error: "Your admin session has expired. Please log in again." }, { status: 401 })
    if (request.headers.get("content-type")?.includes("application/json")) {
      const body = await request.json()
      const action = String(body.action || "")
      const projectId = String(body.project_id || "")
      const fileName = String(body.file_name || "")
      const fileSize = Number(body.file_size || 0)
      if (!projectId || !fileName || !fileSize) return NextResponse.json({ error: "Project and APK metadata are required" }, { status: 400 })
      if (!fileName.toLowerCase().endsWith(".apk")) return NextResponse.json({ error: "Please select a valid .apk file" }, { status: 400 })
      if (fileSize > MAX_APK_SIZE) return NextResponse.json({ error: "APK must be smaller than 200 MB" }, { status: 400 })

      if (action === "prepare") {
        const { error: bucketError } = await serverSupabase.storage.getBucket("project-apks")
        if (bucketError) return NextResponse.json({ error: "The project-apks storage bucket is unavailable", details: bucketError.message }, { status: 500 })
        const storagePath = `${projectId}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "-")}`
        const { data, error } = await serverSupabase.storage.from("project-apks").createSignedUploadUrl(storagePath)
        if (error || !data?.token) return NextResponse.json({ error: "Could not prepare the APK upload", details: error?.message }, { status: 500 })
        return NextResponse.json({ path: storagePath, token: data.token })
      }

      if (action === "complete") {
        const storagePath = String(body.storage_path || "")
        const version = String(body.version || "1.0.0")
        if (!storagePath || !storagePath.startsWith(`${projectId}/`)) return NextResponse.json({ error: "Invalid upload path" }, { status: 400 })
        const { data: existingApk } = await serverSupabase.from("project_apks").select("apk_filename").eq("project_id", projectId).maybeSingle()
        const { data: publicData } = serverSupabase.storage.from("project-apks").getPublicUrl(storagePath)
        const { data, error } = await serverSupabase.from("project_apks").upsert({ project_id: projectId, filename: fileName, apk_url: publicData.publicUrl, apk_filename: storagePath, file_size: fileSize, version, updated_at: new Date().toISOString() }, { onConflict: "project_id" }).select().single()
        if (error) { await serverSupabase.storage.from("project-apks").remove([storagePath]); return NextResponse.json({ error: "Database save failed", details: error.message }, { status: 500 }) }
        if (existingApk?.apk_filename && existingApk.apk_filename !== storagePath) await serverSupabase.storage.from("project-apks").remove([existingApk.apk_filename])
        return NextResponse.json({ success: true, message: "APK uploaded successfully", data })
      }
      return NextResponse.json({ error: "Unsupported upload action" }, { status: 400 })
    }

    const formData = await request.formData()
    const apkFile = formData.get("apk") as File | null
    const projectId = String(formData.get("project_id") || "")
    const version = String(formData.get("version") || "1.0.0")
    if (!apkFile || !projectId) return NextResponse.json({ error: "APK file and project are required" }, { status: 400 })
    if (!apkFile.name.toLowerCase().endsWith(".apk")) return NextResponse.json({ error: "Please select a valid .apk file" }, { status: 400 })
    if (!apkFile.size) return NextResponse.json({ error: "The selected APK is empty" }, { status: 400 })
    if (apkFile.size > MAX_APK_SIZE) return NextResponse.json({ error: "APK must be smaller than 200 MB" }, { status: 400 })

    const { error: bucketError } = await serverSupabase.storage.getBucket("project-apks")
    if (bucketError) return NextResponse.json({ error: "The project-apks storage bucket is unavailable", details: bucketError.message }, { status: 500 })

    const { data: existingApk } = await serverSupabase.from("project_apks").select("apk_filename").eq("project_id", projectId).maybeSingle()
    const fileName = `${projectId}/${Date.now()}-${apkFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`
    const fileBuffer = Buffer.from(await apkFile.arrayBuffer())
    const { error: uploadError } = await serverSupabase.storage.from("project-apks").upload(fileName, fileBuffer, { contentType: "application/vnd.android.package-archive", cacheControl: "3600", upsert: true })
    if (uploadError) return NextResponse.json({ error: "Storage upload failed. Confirm the project-apks bucket exists.", details: uploadError.message }, { status: 500 })
    const { data: publicData } = serverSupabase.storage.from("project-apks").getPublicUrl(fileName)
    const { data, error } = await serverSupabase.from("project_apks").upsert({ project_id: projectId, filename: apkFile.name, apk_url: publicData.publicUrl, apk_filename: fileName, file_size: apkFile.size, version, updated_at: new Date().toISOString() }, { onConflict: "project_id" }).select().single()
    if (error) { await serverSupabase.storage.from("project-apks").remove([fileName]); return NextResponse.json({ error: "Database save failed", details: error.message }, { status: 500 }) }
    if (existingApk?.apk_filename && existingApk.apk_filename !== fileName) await serverSupabase.storage.from("project-apks").remove([existingApk.apk_filename])
    return NextResponse.json({ success: true, message: "APK uploaded successfully", data })
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 }) }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!authorized(request)) return NextResponse.json({ error: "Your admin session has expired. Please log in again." }, { status: 401 })
    const projectId = new URL(request.url).searchParams.get("project_id")
    if (!projectId) return NextResponse.json({ error: "Project ID is required" }, { status: 400 })
    const { data: apk } = await serverSupabase.from("project_apks").select("apk_filename").eq("project_id", projectId).maybeSingle()
    if (apk?.apk_filename) await serverSupabase.storage.from("project-apks").remove([apk.apk_filename])
    const { error } = await serverSupabase.from("project_apks").delete().eq("project_id", projectId)
    if (error) return NextResponse.json({ error: "Database delete failed", details: error.message }, { status: 500 })
    return NextResponse.json({ success: true, message: "APK deleted successfully" })
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 }) }
}
