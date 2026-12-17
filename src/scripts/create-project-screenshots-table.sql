-- Create project_screenshots table
CREATE TABLE IF NOT EXISTS public.project_screenshots (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    image_filename TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_project_screenshots_project_id ON public.project_screenshots(project_id);
CREATE INDEX IF NOT EXISTS idx_project_screenshots_display_order ON public.project_screenshots(display_order);
CREATE INDEX IF NOT EXISTS idx_project_screenshots_is_featured ON public.project_screenshots(is_featured);
CREATE INDEX IF NOT EXISTS idx_project_screenshots_created_at ON public.project_screenshots(created_at);

-- Enable Row Level Security
ALTER TABLE public.project_screenshots ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access" ON public.project_screenshots;
DROP POLICY IF EXISTS "Allow authenticated users to insert" ON public.project_screenshots;
DROP POLICY IF EXISTS "Allow authenticated users to update" ON public.project_screenshots;
DROP POLICY IF EXISTS "Allow authenticated users to delete" ON public.project_screenshots;

-- Create RLS policies
CREATE POLICY "Allow public read access" ON public.project_screenshots
    FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert" ON public.project_screenshots
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update" ON public.project_screenshots
    FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete" ON public.project_screenshots
    FOR DELETE USING (true);

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_project_screenshots_updated_at ON public.project_screenshots;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_project_screenshots_updated_at
    BEFORE UPDATE ON public.project_screenshots
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
