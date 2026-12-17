import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-service-role-key",
)

export async function POST() {
  try {
    console.log("=== Setting up project-screenshots bucket ===")

    // First, let's check what buckets exist
    const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets()

    if (listError) {
      console.error("Failed to list buckets:", listError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to access storage",
          details: listError.message,
        },
        { status: 500 },
      )
    }

    console.log(
      "Existing buckets:",
      existingBuckets.map((b) => b.id),
    )

    // Check if project-screenshots bucket exists
    const bucketExists = existingBuckets.some((bucket) => bucket.id === "project-screenshots")

    if (bucketExists) {
      return NextResponse.json({
        success: true,
        message: "project-screenshots bucket already exists",
        bucketExists: true,
        allBuckets: existingBuckets.map((b) => ({ id: b.id, name: b.name, public: b.public })),
      })
    }

    // Try to create the bucket using the storage API with proper options
    const { data: createData, error: createError } = await supabase.storage.createBucket("project-screenshots", {
      public: true,
      fileSizeLimit: 10485760, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"],
    })

    if (createError) {
      console.error("Failed to create bucket via API:", createError)

      // If it's an RLS error, provide specific instructions
      if (createError.message.includes("row-level security") || createError.message.includes("RLS")) {
        return NextResponse.json(
          {
            success: false,
            error: "Storage bucket creation requires manual setup",
            details: "Row Level Security policies prevent automatic bucket creation",
            instructions: [
              "1. Go to your Supabase Dashboard → Storage",
              "2. Click 'New Bucket'",
              "3. Name: project-screenshots",
              "4. Make it Public: ✅ Yes",
              "5. File size limit: 10MB",
              "6. Allowed types: image/jpeg, image/png, image/gif, image/webp",
              "7. Click 'Create Bucket'",
              "8. Refresh this page",
            ],
            manualSetupRequired: true,
            bucketExists: false,
          },
          { status: 403 },
        )
      }

      return NextResponse.json(
        {
          success: false,
          error: "Failed to create bucket",
          details: createError.message,
          instructions: [
            "Please create the bucket manually in Supabase Dashboard:",
            "1. Go to Storage → New Bucket",
            "2. Name: project-screenshots",
            "3. Public: Yes",
            "4. Create Bucket",
          ],
          manualSetupRequired: true,
          bucketExists: false,
        },
        { status: 500 },
      )
    }

    // Verify bucket was created
    const { data: updatedBuckets, error: verifyError } = await supabase.storage.listBuckets()

    if (verifyError) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to verify bucket creation",
          details: verifyError.message,
          bucketExists: false,
        },
        { status: 500 },
      )
    }

    const newBucketExists = updatedBuckets.some((bucket) => bucket.id === "project-screenshots")

    return NextResponse.json({
      success: true,
      message: "project-screenshots bucket created successfully!",
      bucketExists: newBucketExists,
      allBuckets: updatedBuckets.map((b) => ({ id: b.id, name: b.name, public: b.public })),
    })
  } catch (error) {
    console.error("Setup storage error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Setup failed",
        details: error instanceof Error ? error.message : "Unknown error",
        instructions: [
          "Manual setup required:",
          "1. Go to Supabase Dashboard → Storage",
          "2. Create new bucket: project-screenshots",
          "3. Make it public",
          "4. Refresh this page",
        ],
        manualSetupRequired: true,
        bucketExists: false,
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  try {
    // Test database connection by checking if project_screenshots table exists
    const { data: tableData, error: tableError } = await supabase
      .from("project_screenshots")
      .select("count", { count: "exact", head: true })

    // Test storage connection by checking if project-screenshots bucket exists
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()

    const bucketExists = buckets?.some((bucket) => bucket.id === "project-screenshots") || false

    return NextResponse.json({
      success: !tableError && !storageError && bucketExists,
      database: !tableError,
      storage: bucketExists,
      details: {
        tableError: tableError?.message,
        storageError: storageError?.message,
        availableBuckets: buckets?.map((b) => b.id) || [],
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        database: false,
        storage: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
