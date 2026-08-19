-- ============================================================
-- PLACEMENT AI INTEGRATION
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run
-- Run AFTER schema.sql (and any earlier migration-*.sql files) —
-- it relies on the `profiles` table and the `is_moderator()` function
-- those files create.
-- ============================================================

-- Readiness tracking + prep domain preferences, stored on the profile
-- so they're available the moment a student logs in (no extra fetch).
alter table profiles add column if not exists preferred_domains text[] not null default '{}';
alter table profiles add column if not exists readiness_overall int not null default 40;
alter table profiles add column if not exists readiness_breakdown jsonb not null default
  '{"consulting":35,"finance":30,"marketing":35,"analytics":30}'::jsonb;

-- ------------------------------------------------------------
-- MENTORS
-- ------------------------------------------------------------

create table if not exists mentors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  school text,
  company text,
  domain text,
  rating numeric(2,1) default 4.8,
  sessions int default 0,
  price_display text,
  bio text,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists mentor_bookings (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references mentors(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  message text,
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'declined', 'completed')),
  created_at timestamptz default now()
);

create index if not exists idx_mentor_bookings_mentor on mentor_bookings(mentor_id);
create index if not exists idx_mentor_bookings_student on mentor_bookings(student_id);

alter table mentors enable row level security;
alter table mentor_bookings enable row level security;

create policy "public read active mentors" on mentors for select using (active = true);
create policy "moderators manage mentors" on mentors for all using (is_moderator()) with check (is_moderator());

create policy "student reads own bookings" on mentor_bookings for select using (auth.uid() = student_id);
create policy "moderators read all bookings" on mentor_bookings for select using (is_moderator());
create policy "authenticated create bookings" on mentor_bookings for insert with check (auth.uid() = student_id);
create policy "moderators update bookings" on mentor_bookings for update using (is_moderator());

-- Starter mentors so the page isn't empty. Edit names/details freely,
-- or delete this block and add real mentors via Table Editor instead.
insert into mentors (name, school, company, domain, rating, sessions, price_display, bio) values
  ('Ananya Rao', 'IIM Ahmedabad ''21', 'McKinsey & Co.', 'Consulting', 4.9, 142, '₹1,500 / session', 'Ex-Big 3 consultant, focuses on case cracking and structured thinking.'),
  ('Rohan Mehta', 'ISB ''20', 'Goldman Sachs', 'Finance', 4.8, 98, '₹1,800 / session', 'Investment banking analyst turned associate; strong on valuation and technicals.'),
  ('Sneha Iyer', 'IIM Bangalore ''22', 'Hindustan Unilever', 'Marketing', 4.9, 76, '₹1,200 / session', 'Brand management, on the FMCG marketing leadership track.'),
  ('Karan Bhatia', 'SPJIMR ''21', 'Flipkart', 'Operations', 4.7, 61, '₹1,200 / session', 'Supply chain & ops at scale for a large e-commerce marketplace.')
on conflict (name) do nothing;
