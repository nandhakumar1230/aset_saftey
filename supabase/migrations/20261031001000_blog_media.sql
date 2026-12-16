-- Blog editor and media library (agent1). Safe to run more than once.

-- An optional subtitle under an article's title (the migrated articles' standfirst works the same way).
alter table public.posts add column if not exists dek text;

-- Article addresses: lowercase words joined by hyphens.
do $$ begin
  alter table public.posts add constraint posts_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120);
exception when duplicate_object then null; end $$;

-- The editor lists newest first.
create index if not exists posts_updated_idx on public.posts (updated_at desc);
create index if not exists media_created_idx on public.media (created_at desc);

-- The "media" bucket is public and served from the storage domain, so files a browser would run as a page or
-- script are refused (restrictive: applies on top of the editor/admin upload policies in the init migration).
drop policy if exists media_objects_no_active_content on storage.objects;
create policy media_objects_no_active_content on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'media' or lower(name) !~ '\.(html?|xhtml|xht|shtml|svgz?|xml|xsl|js|mjs|cjs|jsx|ts|php\d?|phtml|asp|aspx|jsp|cgi|pl|py|sh|bat|cmd|exe|msi|dll|com|scr|jar|wasm|swf|hta)$');
drop policy if exists media_objects_no_active_content_update on storage.objects;
create policy media_objects_no_active_content_update on storage.objects as restrictive for update to authenticated
  with check (bucket_id <> 'media' or lower(name) !~ '\.(html?|xhtml|xht|shtml|svgz?|xml|xsl|js|mjs|cjs|jsx|ts|php\d?|phtml|asp|aspx|jsp|cgi|pl|py|sh|bat|cmd|exe|msi|dll|com|scr|jar|wasm|swf|hta)$');

-- The bucket also checks the type a file is uploaded as (a renamed page would otherwise be served as a page):
-- images, video, audio, PDFs, office documents, text and archives. Anything else can still be uploaded as a plain
-- download (application/octet-stream), which the admin does for unknown types.
update storage.buckets set allowed_mime_types = array[
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/heic', 'image/heif', 'image/bmp', 'image/tiff', 'image/x-icon', 'image/vnd.microsoft.icon',
  'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska', 'video/mpeg', 'video/3gpp',
  'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/x-m4a',
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.oasis.opendocument.text', 'application/vnd.oasis.opendocument.spreadsheet', 'application/vnd.oasis.opendocument.presentation',
  'application/rtf', 'text/plain', 'text/csv', 'application/zip', 'application/x-zip-compressed', 'application/x-rar-compressed', 'application/vnd.rar', 'application/x-7z-compressed',
  'application/epub+zip', 'application/octet-stream'
]
where id = 'media';
