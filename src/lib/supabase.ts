import { createClient } from "@supabase/supabase-js"

// Placeholder values keep static builds importable; real values are required at runtime.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type ContactSubmission = {
  id?: string
  name: string
  email: string
  subject: string
  message: string
  created_at?: string
}

export type ResumeUpload = {
  id?: string
  filename: string
  original_name: string
  file_size: number
  file_url: string
  is_current: boolean
  created_at?: string
}

export type ProjectScreenshot = {
  id?: string
  project_id: string
  title: string
  description?: string
  image_url: string
  image_filename: string
  display_order: number
  is_featured: boolean
  created_at?: string
  updated_at?: string
}
