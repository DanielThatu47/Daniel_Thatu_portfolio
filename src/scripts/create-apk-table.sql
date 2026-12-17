-- Create project_apks table
CREATE TABLE IF NOT EXISTS public.project_apks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id CHARACTER VARYING NOT NULL,
    filename CHARACTER VARYING NOT NULL,
    apk_url TEXT NOT NULL,
    apk_filename CHARACTER VARYING NOT NULL,
    file_size INTEGER,
    version CHARACTER VARYING,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.project_apks ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow public read access" ON public.project_apks FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.project_apks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON public.project_apks FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated delete" ON public.project_apks FOR DELETE USING (true);

-- Create storage bucket policy (Note: Bucket creation usually happens via API or Console, but policies can be set)
-- This assumes a bucket named 'project-apks' is created.
