-- ============================================================
-- Replaces the opaque "points per AI call" readiness system with an
-- explicit list of completed modules, so the percentage on the
-- dashboard is always traceable to specific things the student did.
-- Run once.
-- ============================================================

alter table profiles add column if not exists completed_modules jsonb not null default '[]'::jsonb;
