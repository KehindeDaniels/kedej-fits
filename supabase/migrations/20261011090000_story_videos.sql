-- Testimonials can include short videos alongside photos.
--
-- Both story buckets accept MP4 / MOV / WebM and allow files up to 50 MB (the
-- most Supabase's free plan permits for a single upload; the form itself stops
-- at 45 MB). Raise both numbers if the project moves to a paid plan.

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array[
      'image/webp', 'image/jpeg', 'image/png',
      'video/mp4', 'video/quicktime', 'video/webm'
    ]
where id in ('story-submissions', 'client-stories');
