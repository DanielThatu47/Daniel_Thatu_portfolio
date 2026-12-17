-- Create the resume_uploads table
CREATE TABLE IF NOT EXISTS resume_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_size INTEGER NOT NULL,
  file_url TEXT NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on is_current for better query performance
CREATE INDEX IF NOT EXISTS idx_resume_uploads_current ON resume_uploads(is_current) WHERE is_current = true;

-- Create an index on created_at for better query performance
CREATE INDEX IF NOT EXISTS idx_resume_uploads_created_at ON resume_uploads(created_at DESC);

-- Create a storage bucket for resumes (this needs to be done in Supabase dashboard or via SQL)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', true);
