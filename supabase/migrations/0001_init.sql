-- Initial schema for the Klaptuk site. Apply once in the Supabase SQL Editor.
-- Mirrors the shape of src/content/*.json so the seed imports 1:1.
-- Localized text is stored as jsonb: {"uk": "...", "en": "..."}.

-- Admins: users allowed to edit content (insert Klaptuk's auth user id here).
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Singleton profile (bio, stats, activities, contacts).
create table public.profile (
  id boolean primary key default true check (id),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.teams (
  id text primary key,
  name jsonb not null,
  since int,
  role jsonb,
  description jsonb,
  disclaimer jsonb,
  logo jsonb,                       -- { url, source: upload } or null
  links jsonb not null default '[]',
  "order" int not null default 0
);

create table public.projects (
  id text primary key,
  title jsonb not null,
  type text,
  year_from int not null,
  year_to int,              -- null = ongoing
  teams text[] not null default '{}',
  roles jsonb not null default '[]',  -- [{name:{uk,en}, lead, kind, image?}]
  notes jsonb,
  links jsonb not null default '[]',
  featured boolean not null default false,
  cover jsonb,                         -- {url, source: anilist|wikipedia|upload, ref} or null
  "order" int not null default 0,
  created_at timestamptz not null default now()
);

create table public.posters (
  id text primary key,
  title jsonb not null,
  type text,
  count int not null default 1,
  assist boolean not null default false,
  commission boolean not null default false,
  project_id text references public.projects (id) on delete set null,
  source_url text,
  images jsonb not null default '[]',  -- [{url, alt:{uk,en}}], files live in storage bucket "media"
  original jsonb,                      -- {url, source: anilist|wikipedia|upload, ref}, original title poster for comparison
  "order" int not null default 0,
  created_at timestamptz not null default now()
);

-- Custom pages ("вкладки") built from blocks in the admin.
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title jsonb not null,
  eyebrow jsonb,
  description jsonb,
  blocks jsonb not null default '[]',
  show_in_nav boolean not null default false,
  published boolean not null default false,
  "order" int not null default 0,
  updated_at timestamptz not null default now()
);

-- Row level security: everyone reads, only admins write.
do $$
declare t text;
begin
  foreach t in array array['profile', 'teams', 'projects', 'posters', 'pages'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('create policy "admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Unpublished pages are visible to admins only.
drop policy "public read" on public.pages;
create policy "public read" on public.pages for select using (published or public.is_admin());

alter table public.admins enable row level security;
create policy "self read" on public.admins for select using (user_id = auth.uid());

-- Storage: public bucket for posters and page images, admin-only uploads.
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin write" on storage.objects for all
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());
