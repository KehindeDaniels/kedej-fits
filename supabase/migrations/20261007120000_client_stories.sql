-- "Worn by You" — client stories (brief §15–20).
--
-- Flow: a visitor submits without an account → the story is saved as
-- `uploading` while their photos upload → `pending` once every photo has
-- arrived → an admin approves (photos are copied to the public bucket) or
-- rejects (photos are deleted).
--
-- Access model: the public API key can read and write NOTHING here. All
-- access goes through the Next.js server — visitors via validated server
-- actions, admins via server actions that verify the admin session first.
-- RLS policies below only grant admins, as defence in depth.

create type public.story_status as enum ('uploading', 'pending', 'approved', 'rejected');

create table public.client_stories (
  id uuid primary key default gen_random_uuid(),

  -- What the client submitted. `story` is their own words and is never
  -- rewritten; admins choose an excerpt for `quote` instead.
  name text not null check (char_length(name) between 1 and 80),
  location text check (char_length(location) <= 80),
  instagram text check (char_length(instagram) <= 31),
  story text not null check (char_length(story) between 1 and 600),
  submitted_piece text check (char_length(submitted_piece) <= 120),
  consent boolean not null check (consent),

  -- Set by an admin when reviewing.
  quote text check (char_length(quote) <= 200),
  product_id text,
  occasion text check (char_length(occasion) <= 60),

  status public.story_status not null default 'uploading',
  -- sha256 of a one-time secret that lets the submitter finish their own upload.
  upload_secret_hash text,
  -- Salted hash of the submitter's IP, for rate limiting only.
  ip_hash text,

  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);

create index client_stories_status_idx on public.client_stories (status, submitted_at desc);
create index client_stories_ip_idx on public.client_stories (ip_hash, created_at desc);

create table public.client_story_media (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.client_stories (id) on delete cascade,
  bucket text not null default 'story-submissions'
    check (bucket in ('story-submissions', 'client-stories')),
  path text not null,
  type text not null default 'image' check (type in ('image', 'video')),
  width integer check (width > 0),
  height integer check (height > 0),
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (bucket, path)
);

create index client_story_media_story_idx on public.client_story_media (story_id, sort_order);

-- Admin accounts are created in the Supabase dashboard, then listed here.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Explicit grants, so this works with "Automatically expose new tables"
-- turned off. The server (service_role) does all reads and writes; the
-- public `anon` role gets nothing; signed-in admins are limited by RLS.
revoke all on public.client_stories, public.client_story_media, public.admins from anon;
grant select, insert, update, delete on public.client_stories, public.client_story_media, public.admins to service_role;
grant select, insert, update, delete on public.client_stories, public.client_story_media to authenticated;
grant select on public.admins to authenticated;

alter table public.client_stories enable row level security;
alter table public.client_story_media enable row level security;
alter table public.admins enable row level security;

create policy "Admins manage stories" on public.client_stories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins manage story media" on public.client_story_media
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can see their own admin row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Storage ---------------------------------------------------------------

-- Private: submissions awaiting review. Visitors upload here only through
-- one-time signed upload URLs issued by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'story-submissions', 'story-submissions', false, 10485760,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

-- Public: photos of approved stories, copied here on approval.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'client-stories', 'client-stories', true, 10485760,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;
