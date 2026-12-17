import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("project_id")

    if (!projectId) {
      return NextResponse.json({ error: "Project ID is required" }, { status: 400 })
    }

    const { data, error } = await supabase.from("project_apks").select("*").eq("project_id", projectId).maybeSingle()

    if (error) {
      return NextResponse.json({ error: "Failed to fetch APK", details: error.message }, { status: 500 })
    }

    return NextResponse.json({ apk: data })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const apkFile = formData.get("apk") as File
    const projectId = formData.get("project_id") as string
    const version = formData.get("version") as string

    if (!apkFile || !projectId) {
      return NextResponse.json({ error: "APK file and Project ID are required" }, { status: 400 })
    }

    // Check for existing APK to replace
    const { data: existingApk } = await supabase
      .from("project_apks")
      .select("apk_filename")
      .eq("project_id", projectId)
      .maybeSingle()

    if (existingApk) {
      await supabase.storage.from("project-apks").remove([existingApk.apk_filename])
    }

    // Upload to Storage
    const fileName = `${projectId}/${Date.now()}-${apkFile.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("project-apks")
      .upload(fileName, apkFile)

    if (uploadError) {
      return NextResponse.json({ error: "Storage upload failed", details: uploadError.message }, { status: 500 })
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("project-apks").getPublicUrl(fileName)

    // Upsert into Database
    const { data: dbData, error: dbError } = await supabase
      .from("project_apks")
      .upsert(
        {
          project_id: projectId,
          filename: apkFile.name,
          apk_url: publicUrl,
          apk_filename: fileName,
          file_size: apkFile.size,
          version: version || "1.0.0",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "project_id" },
      )
      .select()
      .single()

    if (dbError) {
      return NextResponse.json({ error: "Database save failed", details: dbError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "APK uploaded successfully", data: dbData })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("project_id")

    if (!projectId) {
      return NextResponse.json({ error: "Project ID is required" }, { status: 400 })
    }

    const { data: apk } = await supabase
      .from("project_apks")
      .select("apk_filename")
      .eq("project_id", projectId)
      .single()

    if (apk) {
      await supabase.storage.from("project-apks").remove([apk.apk_filename])
      await supabase.from("project_apks").delete().eq("project_id", projectId)
    }

    return NextResponse.json({ success: true, message: "APK deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
