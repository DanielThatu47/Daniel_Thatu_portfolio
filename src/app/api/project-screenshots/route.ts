import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("project_id")

    let query = supabase.from("project_screenshots").select("*")

    if (projectId) {
      query = query.eq("project_id", projectId)
    }

    // Custom ordering: featured screenshots first (order 0), then by display_order, then by created_at
    query = query
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })

    const { data, error } = await query

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch screenshots", details: error.message }, { status: 500 })
    }

    return NextResponse.json({ screenshots: data || [] })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const image = formData.get("image") as File
    const projectId = formData.get("project_id") as string
    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const displayOrder = Number.parseInt(formData.get("display_order") as string) || 0
    const isFeatured = formData.get("is_featured") === "true"

    if (!image || !projectId || !title?.trim()) {
      return NextResponse.json(
        { error: "Missing required fields: image, project_id, and title are required" },
        { status: 400 },
      )
    }

    // Validate image file
    if (!image.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 })
    }

    if (image.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be less than 10MB" }, { status: 400 })
    }

    // Validate title length
    if (title.trim().length > 500) {
      return NextResponse.json({ error: "Title must be less than 500 characters" }, { status: 400 })
    }

    // Validate description length
    if (description && description.length > 3000) {
      return NextResponse.json({ error: "Description must be less than 3000 characters" }, { status: 400 })
    }

    // If this is going to be featured, first unset any existing featured screenshot for this project
    if (isFeatured) {
      const { error: unfeaturedError } = await supabase
        .from("project_screenshots")
        .update({ is_featured: false })
        .eq("project_id", projectId)
        .eq("is_featured", true)

      if (unfeaturedError) {
        console.error("Error unfeaturing existing screenshot:", unfeaturedError)
        // Continue anyway, as this is not critical
      }
    }

    // Generate unique filename
    const fileExt = image.name.split(".").pop()
    const fileName = `${projectId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("project-screenshots")
      .upload(fileName, image, {
        cacheControl: "3600",
        upsert: false,
      })

    if (uploadError) {
      console.error("Storage upload error:", uploadError)
      return NextResponse.json({ error: "Failed to upload image", details: uploadError.message }, { status: 500 })
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("project-screenshots").getPublicUrl(fileName)

    // Save to database
    const { data: dbData, error: dbError } = await supabase
      .from("project_screenshots")
      .insert({
        project_id: projectId,
        title: title.trim(),
        description: description?.trim() || null,
        image_url: publicUrl,
        image_filename: fileName,
        display_order: displayOrder,
        is_featured: isFeatured,
      })
      .select()
      .single()

    if (dbError) {
      // If database insert fails, clean up the uploaded file
      await supabase.storage.from("project-screenshots").remove([fileName])
      console.error("Database error:", dbError)
      return NextResponse.json({ error: "Failed to save screenshot data", details: dbError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Screenshot uploaded successfully", data: dbData })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Screenshot ID is required" }, { status: 400 })
    }

    const body = await request.json()
    const { title, description, display_order, is_featured } = body

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    // Validate title length
    if (title.trim().length > 500) {
      return NextResponse.json({ error: "Title must be less than 500 characters" }, { status: 400 })
    }

    // Validate description length
    if (description && description.length > 3000) {
      return NextResponse.json({ error: "Description must be less than 3000 characters" }, { status: 400 })
    }

    // Get the current screenshot to check project_id
    const { data: currentScreenshot, error: fetchError } = await supabase
      .from("project_screenshots")
      .select("project_id, is_featured")
      .eq("id", id)
      .single()

    if (fetchError) {
      console.error("Fetch error:", fetchError)
      return NextResponse.json({ error: "Screenshot not found", details: fetchError.message }, { status: 404 })
    }

    // If this is being set to featured, unset any existing featured screenshot for this project
    if (is_featured && !currentScreenshot.is_featured) {
      const { error: unfeaturedError } = await supabase
        .from("project_screenshots")
        .update({ is_featured: false })
        .eq("project_id", currentScreenshot.project_id)
        .eq("is_featured", true)
        .neq("id", id)

      if (unfeaturedError) {
        console.error("Error unfeaturing existing screenshot:", unfeaturedError)
        // Continue anyway, as this is not critical
      }
    }

    const { data, error } = await supabase
      .from("project_screenshots")
      .update({
        title: title.trim(),
        description: description?.trim() || null,
        display_order: display_order || 0,
        is_featured: is_featured || false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to update screenshot", details: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Screenshot updated successfully", data })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Screenshot ID is required" }, { status: 400 })
    }

    // Get screenshot data first to get the filename
    const { data: screenshot, error: fetchError } = await supabase
      .from("project_screenshots")
      .select("image_filename")
      .eq("id", id)
      .single()

    if (fetchError) {
      console.error("Fetch error:", fetchError)
      return NextResponse.json({ error: "Screenshot not found", details: fetchError.message }, { status: 404 })
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from("project-screenshots")
      .remove([screenshot.image_filename])

    if (storageError) {
      console.error("Storage delete error:", storageError)
      // Continue with database deletion even if storage deletion fails
    }

    // Delete from database
    const { error: dbError } = await supabase.from("project_screenshots").delete().eq("id", id)

    if (dbError) {
      console.error("Database delete error:", dbError)
      return NextResponse.json({ error: "Failed to delete screenshot", details: dbError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Screenshot deleted successfully" })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
