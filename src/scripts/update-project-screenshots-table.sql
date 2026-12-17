-- Update the project_screenshots table to support longer descriptions
ALTER TABLE project_screenshots 
ALTER COLUMN description TYPE TEXT;

-- Update the title column to support longer titles
ALTER TABLE project_screenshots 
ALTER COLUMN title TYPE VARCHAR(500);

-- Add a comment to document the changes
COMMENT ON COLUMN project_screenshots.description IS 'Project screenshot description - supports up to 3000 characters';
COMMENT ON COLUMN project_screenshots.title IS 'Project screenshot title - supports up to 500 characters';
