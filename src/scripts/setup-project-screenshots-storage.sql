-- Create storage bucket for project screenshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-screenshots', 'project-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "project_screenshots_select_policy" ON storage.objects;
DROP POLICY IF EXISTS "project_screenshots_insert_policy" ON storage.objects;
DROP POLICY IF EXISTS "project_screenshots_update_policy" ON storage.objects;
DROP POLICY IF EXISTS "project_screenshots_delete_policy" ON storage.objects;

-- Create storage policies for project-screenshots bucket
CREATE POLICY "project_screenshots_select_policy" ON storage.objects
    FOR SELECT USING (bucket_id = 'project-screenshots');

CREATE POLICY "project_screenshots_insert_policy" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'project-screenshots');

CREATE POLICY "project_screenshots_update_policy" ON storage.objects
    FOR UPDATE USING (bucket_id = 'project-screenshots');

CREATE POLICY "project_screenshots_delete_policy" ON storage.objects
    FOR DELETE USING (bucket_id = 'project-screenshots');
