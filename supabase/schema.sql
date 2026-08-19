-- ============================================================
-- MBA PLATFORM — PHASE 1 DATABASE SCHEMA
-- Run this in Supabase: Project -> SQL Editor -> New query -> paste -> Run
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- CORE TABLES
-- ------------------------------------------------------------

create table if not exists colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  city text,
  created_at timestamptz default now()
);

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'student' check (role in ('student', 'moderator', 'admin')),
  college_id uuid references colleges(id),
  created_at timestamptz default now()
);

create table if not exists semesters (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  name text not null,
  slug text not null,
  order_index int default 0,
  unique (college_id, slug)
);

create table if not exists subjects (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references semesters(id) on delete cascade,
  name text not null,
  slug text not null,
  specialization text,
  unique (semester_id, slug)
);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id) on delete cascade,
  uploader_id uuid references profiles(id),
  title text not null,
  material_type text not null,
  file_url text not null,
  file_size_kb int,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  rejection_reason text,
  download_count int default 0,
  created_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references profiles(id)
);

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null
);

create table if not exists interview_experiences (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  author_id uuid references profiles(id),
  college_id uuid references colleges(id),
  role text,
  rounds text,
  questions text,
  outcome text check (outcome in ('Selected', 'Waitlisted', 'Not Selected')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- HELPFUL INDEXES
-- ------------------------------------------------------------

create index if not exists idx_semesters_college on semesters(college_id);
create index if not exists idx_subjects_semester on subjects(semester_id);
create index if not exists idx_resources_subject on resources(subject_id);
create index if not exists idx_resources_status on resources(status);
create index if not exists idx_experiences_status on interview_experiences(status);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table colleges enable row level security;
alter table profiles enable row level security;
alter table semesters enable row level security;
alter table subjects enable row level security;
alter table resources enable row level security;
alter table companies enable row level security;
alter table interview_experiences enable row level security;

-- Helper: is the current user a moderator or admin?
create or replace function is_moderator()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('moderator', 'admin')
  );
$$;

-- COLLEGES / SEMESTERS / SUBJECTS / COMPANIES: readable by everyone
create policy "public read colleges" on colleges for select using (true);
create policy "public read semesters" on semesters for select using (true);
create policy "public read subjects" on subjects for select using (true);
create policy "public read companies" on companies for select using (true);

-- Only moderators can add/edit the taxonomy (college/semester/subject) from the app.
-- For phase 1, expect to manage these mostly from the Supabase Table Editor as the admin.
create policy "moderators manage colleges" on colleges for all using (is_moderator()) with check (is_moderator());
create policy "moderators manage semesters" on semesters for all using (is_moderator()) with check (is_moderator());
create policy "moderators manage subjects" on subjects for all using (is_moderator()) with check (is_moderator());

-- Anyone signed in can create a new company while logging a placement experience
create policy "authenticated create companies" on companies for insert with check (auth.role() = 'authenticated');

-- PROFILES: a user can read/update their own profile; moderators can read all
create policy "read own profile" on profiles for select using (auth.uid() = id or is_moderator());
create policy "insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "update own profile" on profiles for update using (auth.uid() = id);

-- RESOURCES:
-- Everyone (including signed-out visitors) can read APPROVED resources.
create policy "public read approved resources" on resources
  for select using (status = 'approved');

-- The uploader can see their own pending/rejected uploads too.
create policy "uploader reads own resources" on resources
  for select using (auth.uid() = uploader_id);

-- Moderators can see everything, including the pending queue.
create policy "moderators read all resources" on resources
  for select using (is_moderator());

-- Any signed-in student can submit a resource — it always starts as 'pending'.
create policy "authenticated insert resources" on resources
  for insert with check (auth.uid() = uploader_id and status = 'pending');

-- Only moderators can approve/reject (update status).
create policy "moderators update resources" on resources
  for update using (is_moderator());

-- INTERVIEW EXPERIENCES: same pattern as resources.
create policy "public read approved experiences" on interview_experiences
  for select using (status = 'approved');

create policy "author reads own experiences" on interview_experiences
  for select using (auth.uid() = author_id);

create policy "moderators read all experiences" on interview_experiences
  for select using (is_moderator());

create policy "authenticated insert experiences" on interview_experiences
  for insert with check (auth.uid() = author_id and status = 'pending');

create policy "moderators update experiences" on interview_experiences
  for update using (is_moderator());

-- ============================================================
-- STORAGE BUCKET
-- Run this section too — it creates the "resources" bucket and its policies.
-- (You can also create the bucket via the Storage tab in the dashboard,
-- named exactly "resources", set to Public, then skip the insert below.)
-- ============================================================

insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

create policy "public read resource files" on storage.objects
  for select using (bucket_id = 'resources');

create policy "authenticated upload resource files" on storage.objects
  for insert with check (bucket_id = 'resources' and auth.role() = 'authenticated');
