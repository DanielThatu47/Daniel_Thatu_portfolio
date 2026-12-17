import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Test database connection
    let databaseStatus = false
    try {
      const { error: dbError } = await supabase.from("project_screenshots").select("count").limit(1)
      databaseStatus = !dbError
    } catch (error) {
      console.error("Database test failed:", error)
    }

    // Test storage connection
    let storageStatus = false
    try {
      const { data: buckets, error: storageError } = await supabase.storage.listBuckets()
      if (!storageError && buckets) {
        const projectScreenshotsBucket = buckets.find((bucket) => bucket.id === "project-screenshots")
        storageStatus = !!projectScreenshotsBucket
      }
    } catch (error) {
      console.error("Storage test failed:", error)
    }

    return NextResponse.json({
      database: databaseStatus,
      storage: storageStatus,
      message: databaseStatus && storageStatus ? "All connections successful" : "Some connections failed",
    })
  } catch (error) {
    console.error("Connection test error:", error)
    return NextResponse.json(
      {
        database: false,
        storage: false,
        error: "Connection test failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
