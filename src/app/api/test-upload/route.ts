import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET() {
  try {
    console.log("=== Testing Upload Environment ===")

    // Test 1: Supabase connection
    console.log("Testing Supabase connection...")
    const { data: dbTest, error: dbError } = await supabase.from("project_screenshots").select("count").limit(1)

    if (dbError) {
      return NextResponse.json({
        success: false,
        error: "Database connection failed",
        details: dbError.message,
        tests: {
          database: false,
          storage: false,
        },
      })
    }

    // Test 2: Storage bucket access
    console.log("Testing storage bucket access...")
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets()

    if (bucketError) {
      return NextResponse.json({
        success: false,
        error: "Storage access failed",
        details: bucketError.message,
        tests: {
          database: true,
          storage: false,
        },
      })
    }

    const projectScreenshotsBucket = buckets.find((b) => b.id === "project-screenshots")

    if (!projectScreenshotsBucket) {
      return NextResponse.json({
        success: false,
        error: "project-screenshots bucket not found",
        details: "Available buckets: " + buckets.map((b) => b.id).join(", "),
        tests: {
          database: true,
          storage: false,
        },
      })
    }

    // Test 3: Storage policies
    console.log("Testing storage policies...")
    const { data: policies, error: policyError } = await supabase
      .rpc("get_storage_policies")
      .catch(() => ({ data: null, error: { message: "Policy check not available" } }))

    return NextResponse.json({
      success: true,
      message: "All tests passed!",
      tests: {
        database: true,
        storage: true,
        bucket: projectScreenshotsBucket.name,
        policies: policyError ? "Could not verify" : "Available",
      },
      environment: {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? "Set" : "Missing",
        supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "Set" : "Missing",
      },
    })
  } catch (error) {
    console.error("Test failed:", error)
    return NextResponse.json({
      success: false,
      error: "Test failed",
      details: error instanceof Error ? error.message : "Unknown error",
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("=== Testing FormData Parsing ===")

    const formData = await request.formData()

    const result: Record<string, any> = {}
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        result[key] = {
          name: value.name,
          size: value.size,
          type: value.type,
          isFile: true,
        }
      } else {
        result[key] = {
          value: value,
          isFile: false,
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "FormData parsed successfully",
      data: result,
    })
  } catch (error) {
    console.error("FormData test failed:", error)
    return NextResponse.json({
      success: false,
      error: "FormData parsing failed",
      details: error instanceof Error ? error.message : "Unknown error",
    })
  }
}
