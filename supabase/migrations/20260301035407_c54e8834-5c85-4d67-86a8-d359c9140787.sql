
-- Create storage bucket for project materials
INSERT INTO storage.buckets (id, name, public) VALUES ('project-materials', 'project-materials', false);

-- Allow authenticated users to upload files
CREATE POLICY "Auth users can upload materials"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'project-materials');

-- Allow authenticated users to read files
CREATE POLICY "Auth users can read materials"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'project-materials');

-- Allow admin to delete files
CREATE POLICY "Admin can delete materials"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'project-materials' AND public.has_role(auth.uid(), 'admin'));
