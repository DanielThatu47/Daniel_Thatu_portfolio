import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { createClient } from "@supabase/supabase-js"
import { sendContactNotification } from "@/lib/email"
import type { ContactSubmission } from "@/lib/supabase"

const serverSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder",
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    // Validate field lengths
    if (name.length > 255 || email.length > 255 || subject.length > 500) {
      return NextResponse.json({ error: "One or more fields exceed maximum length" }, { status: 400 })
    }

    if (message.length > 5000) {
      return NextResponse.json({ error: "Message is too long (maximum 5000 characters)" }, { status: 400 })
    }

    // Save to Supabase database
    const contactData: ContactSubmission = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    }

    const { data, error: dbError } = await serverSupabase.from("contact_submissions").insert([contactData]).select().single()

    if (dbError) {
      console.error("Database error:", dbError)
      return NextResponse.json({ error: "Failed to save your message. Please try again." }, { status: 500 })
    }

    // Send email notification
    const emailResult = await sendContactNotification({
      name: contactData.name,
      email: contactData.email,
      subject: contactData.subject,
      message: contactData.message,
    })

    if (!emailResult.success) {
      console.error("Email notification failed:", emailResult.error)
      // Don't fail the request if email fails, but log it
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for your message! I'll get back to you soon.",
        id: data.id,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Contact form error:", error)
    return NextResponse.json({ error: "Something went wrong. Please try again later." }, { status: 500 })
  }
}

// Optional: GET endpoint to retrieve contact submissions (for admin use)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const { data, error } = await supabase
      .from("contact_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch submissions" }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 200 })
  } catch (error) {
    console.error("GET contact submissions error:", error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
