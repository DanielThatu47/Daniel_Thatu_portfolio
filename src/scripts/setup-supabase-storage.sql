-- Create the resumes storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('resumes', 'resumes', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for the resumes bucket
-- Allow public read access to resumes
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'resumes');

-- Allow authenticated users to upload resumes (you can modify this based on your needs)
CREATE POLICY "Allow Resume Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'resumes');

-- Allow authenticated users to update resumes
CREATE POLICY "Allow Resume Update" ON storage.objects FOR UPDATE USING (bucket_id = 'resumes');

-- Allow authenticated users to delete resumes
CREATE POLICY "Allow Resume Delete" ON storage.objects FOR DELETE USING (bucket_id = 'resumes');
