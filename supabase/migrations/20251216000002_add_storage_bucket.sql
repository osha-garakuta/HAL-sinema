-- Create 'posters' bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('posters', 'posters', true)
ON CONFLICT (id) DO NOTHING;

-- Policy to allow public read access
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'posters' );

-- Policy to allow authenticated uploads (for admins/users)
-- Ideally restrict to specific roles, but for now allow auth users
CREATE POLICY "Authenticated Uploads"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'posters' AND auth.role() = 'authenticated' );

-- Policy to allow updates
CREATE POLICY "Authenticated Updates"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'posters' AND auth.role() = 'authenticated' );

-- Policy to allow deletes
CREATE POLICY "Authenticated Deletes"
ON storage.objects FOR DELETE
USING ( bucket_id = 'posters' AND auth.role() = 'authenticated' );
