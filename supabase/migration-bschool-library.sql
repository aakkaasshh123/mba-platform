-- ============================================================
-- B-SCHOOL LIBRARY — a curated catalog of known case books, guesstimate
-- compendiums, and interview prep material across Indian B-schools.
--
-- Important: this catalogs and describes resources -- it does not host
-- or reproduce the actual copyrighted case books/question banks
-- themselves. Each entry is metadata (school, year, category, title)
-- with an honest "demo listing" note, matching how the reference
-- design presented it. Before treating this as a real feature, replace
-- entries with either (a) links to publicly-shared official sources,
-- or (b) content your college placement cells give explicit permission
-- to host directly.
-- ============================================================

create table if not exists bschool_library (
  id uuid primary key default gen_random_uuid(),
  school text not null,
  domain_key text not null,          -- matches lib/placementData.js DOMAINS ids where possible
  category text not null,            -- 'Case Books' | 'Guesstimates' | 'Interview Prep' | 'Valuation' | 'Technical Prep' | 'General Placement'
  title text not null,
  resource_type text not null,       -- 'Case Book' | 'Guide' | 'Question Bank' | 'Handbook' | 'Compendium'
  year int,
  attribution text not null default 'Demo listing -- link to original resource not included in this prototype.'
);

create index if not exists idx_bschool_library_domain on bschool_library(domain_key);
create index if not exists idx_bschool_library_category on bschool_library(category);

alter table bschool_library enable row level security;

create policy "public read bschool library" on bschool_library
  for select using (true);

create policy "moderators manage bschool library" on bschool_library
  for all using (is_moderator()) with check (is_moderator());

insert into bschool_library (school, domain_key, category, title, resource_type, year) values
  ('IIM Ahmedabad', 'consulting', 'Case Books', 'Consulting Case Book 2025', 'Case Book', 2025),
  ('IIM Bangalore', 'consulting', 'Guesstimates', 'Guesstimates Compendium', 'Compendium', 2024),
  ('MDI Gurgaon', 'marketing', 'Interview Prep', 'Marketing Interview Questions', 'Question Bank', 2024),
  ('IIM Calcutta', 'finance', 'Valuation', 'Finance Valuation Primer', 'Guide', 2023),
  ('SPJIMR', 'ops', 'Case Books', 'Supply Chain Case Studies', 'Case Book', 2024),
  ('ISB', 'analytics', 'Technical Prep', 'SQL & Statistics for Analytics Roles', 'Guide', 2025),
  ('XLRI', 'genmgmt', 'General Placement', 'GD & PI Preparation Handbook', 'Handbook', 2023),
  ('IIM Lucknow', 'hr', 'Interview Prep', 'HR Interview Question Bank', 'Question Bank', 2024),
  ('FMS Delhi', 'finance', 'Case Books', 'Investment Banking Case Compendium', 'Compendium', 2024),
  ('NMIMS Mumbai', 'marketing', 'Case Books', 'Brand Management Case Studies', 'Case Book', 2025),
  ('IIM Indore', 'product', 'Interview Prep', 'Product Management Question Bank', 'Question Bank', 2024),
  ('IIFT Delhi', 'ecommerce', 'Case Books', 'International Business & Trade Cases', 'Case Book', 2023),
  ('IIM Kozhikode', 'analytics', 'General Placement', 'Business Analytics Placement Guide', 'Guide', 2025),
  ('SIBM Pune', 'startups', 'Case Books', 'Entrepreneurship Case Compendium', 'Compendium', 2024)
on conflict do nothing;
