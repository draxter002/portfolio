-- 002_storage_setup.sql
-- Storage buckets for Portfolio Assets and Resumes

-- Create images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'images',
  'images',
  true,
  5242880, -- 5 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];

-- Create resume bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resume',
  'resume',
  true,
  5242880, -- 5 MB limit
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['application/pdf'];

-- Storage RLS: Public Read Access
CREATE POLICY "Public Read Images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'images');

CREATE POLICY "Public Read Resume"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'resume');

-- Storage RLS: Owner-only Insert/Update/Delete (enforcing owner email)
CREATE POLICY "Owner Insert Images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'images'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );

CREATE POLICY "Owner Update Images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'images'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );

CREATE POLICY "Owner Delete Images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'images'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );

CREATE POLICY "Owner Insert Resume"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'resume'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );

CREATE POLICY "Owner Update Resume"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'resume'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );

CREATE POLICY "Owner Delete Resume"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'resume'
    AND auth.jwt() ->> 'email' = 'paulagnik9@gmail.com'
  );
