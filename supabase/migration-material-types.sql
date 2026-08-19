-- ============================================================
-- Makes "material type" (Notes, PPT, PYQ, etc.) database-driven
-- instead of hardcoded in the app — so it can be managed from
-- the new /admin/catalog page instead of editing code.
-- Run once in Supabase SQL Editor.
-- ============================================================

create table if not exists material_types (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,        -- e.g. "notes" — stored on resources.material_type
  label text not null,             -- e.g. "Notes" — shown in the UI
  order_index int default 0
);

alter table material_types enable row level security;

create policy "public read material types" on material_types
  for select using (true);

create policy "moderators manage material types" on material_types
  for all using (is_moderator()) with check (is_moderator());

-- Seed with the types the app already used, so nothing breaks.
insert into material_types (key, label, order_index) values
  ('notes', 'Notes', 1),
  ('ppt', 'PPT', 2),
  ('pyq', 'PYQ', 3),
  ('case_study', 'Case Study', 4),
  ('assignment', 'Assignment', 5),
  ('cheat_sheet', 'Cheat Sheet', 6),
  ('template', 'Template', 7),
  ('video', 'Video', 8)
on conflict (key) do nothing;
