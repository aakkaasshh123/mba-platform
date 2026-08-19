-- ============================================================
-- SEED DATA — your first pilot college, ready to browse on day one.
-- Run this AFTER schema.sql, in the same SQL Editor.
-- Edit the college name/city before running, or run as-is and rename later.
-- ============================================================

insert into colleges (name, slug, city) values
  ('NMIMS Mumbai', 'nmims-mumbai', 'Mumbai')
on conflict (slug) do nothing;

-- Semesters for that college
insert into semesters (college_id, name, slug, order_index)
select id, 'Semester 1', 'semester-1', 1 from colleges where slug = 'nmims-mumbai'
union all
select id, 'Semester 2', 'semester-2', 2 from colleges where slug = 'nmims-mumbai'
on conflict (college_id, slug) do nothing;

-- Subjects for Semester 1
insert into subjects (semester_id, name, slug, specialization)
select s.id, v.name, v.slug, v.spec
from semesters s
cross join (values
  ('Consumer Behaviour', 'consumer-behaviour', 'Marketing'),
  ('Financial Accounting', 'financial-accounting', 'Finance'),
  ('Managerial Economics', 'managerial-economics', null),
  ('Organizational Behaviour', 'organizational-behaviour', 'HR'),
  ('Business Statistics', 'business-statistics', null)
) as v(name, slug, spec)
where s.slug = 'semester-1'
  and s.college_id = (select id from colleges where slug = 'nmims-mumbai')
on conflict (semester_id, slug) do nothing;

-- Subjects for Semester 2
insert into subjects (semester_id, name, slug, specialization)
select s.id, v.name, v.slug, v.spec
from semesters s
cross join (values
  ('Marketing Management', 'marketing-management', 'Marketing'),
  ('Corporate Finance', 'corporate-finance', 'Finance'),
  ('Operations Management', 'operations-management', 'Operations'),
  ('Human Resource Management', 'hr-management', 'HR')
) as v(name, slug, spec)
where s.slug = 'semester-2'
  and s.college_id = (select id from colleges where slug = 'nmims-mumbai')
on conflict (semester_id, slug) do nothing;

-- A couple of companies so the placement form has options immediately
insert into companies (name, slug) values
  ('Deloitte', 'deloitte'),
  ('Amazon', 'amazon'),
  ('HDFC Bank', 'hdfc-bank')
on conflict (slug) do nothing;
