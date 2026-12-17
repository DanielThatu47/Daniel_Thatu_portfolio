import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { sendContactNotification } from "@/lib/email"

export async function GET() {
  try {
    // Test Supabase connection
    const { data: supabaseTest, error: supabaseError } = await supabase
      .from("contact_submissions")
      .select("count")
      .limit(1)

    // Test Resend connection
    const emailTest = await sendContactNotification({
      name: "Test User",
      email: "test@example.com",
      subject: "Connection Test",
      message: "This is a test message to verify the email service is working.",
    })

    return NextResponse.json({
      supabase: {
        connected: !supabaseError,
        error: supabaseError?.message || null,
      },
      resend: {
        connected: emailTest.success,
        error: emailTest.success ? null : emailTest.error,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: "Connection test failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
