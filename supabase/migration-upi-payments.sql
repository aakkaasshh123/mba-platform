-- ============================================================
-- MANUAL UPI PAYMENTS — for use until Razorpay is switched on.
-- Run once in Supabase SQL Editor, after migration-subscriptions.sql
-- and migration-payments.sql.
--
-- Razorpay's flow verifies payment automatically via signature. A
-- direct UPI QR code can't do that — there's no callback telling your
-- app a payment happened — so this instead relies on the student
-- submitting proof (a transaction reference + optional screenshot),
-- which a moderator manually checks and approves. Same trust model as
-- your existing resource/placement review queue.
-- ============================================================

alter table subscription_orders add column if not exists payment_method text not null default 'razorpay'
  check (payment_method in ('razorpay', 'upi'));
alter table subscription_orders add column if not exists utr_reference text;
alter table subscription_orders add column if not exists screenshot_path text;

alter table mentor_bookings add column if not exists payment_method text not null default 'razorpay'
  check (payment_method in ('razorpay', 'upi'));
alter table mentor_bookings add column if not exists utr_reference text;
alter table mentor_bookings add column if not exists screenshot_path text;

-- Moderators need to see and approve pending UPI submissions —
-- previously only the student themselves (select) and the service-role
-- verify route (bypasses RLS) could touch these rows.
create policy "moderators read all subscription orders" on subscription_orders
  for select using (is_moderator());
create policy "moderators update subscription orders" on subscription_orders
  for update using (is_moderator());

create policy "moderators read all mentor bookings for payment" on mentor_bookings
  for select using (is_moderator());
-- (moderators update bookings / read all bookings policies may already
-- exist from migration-placement-ai.sql — these two are safe to run
-- again if so, Postgres will just error harmlessly on a duplicate name;
-- drop the "if exists" versions below first if you hit that.)

-- Approving a UPI subscription payment needs to update the student's
-- own profile (subscription_status/expires_at) — something only the
-- student or the service-role key could do before. This lets a
-- moderator do it directly from the app now.
create policy "moderators update profiles for subscriptions" on profiles
  for update using (is_moderator());

-- ------------------------------------------------------------
-- STORAGE: private bucket for payment proof screenshots.
-- NOT public — screenshots may show partial account details, so only
-- the uploading student and moderators (via signed URLs) can view them.
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

create policy "users upload own payment proofs" on storage.objects
  for insert with check (
    bucket_id = 'payment-proofs' and auth.role() = 'authenticated'
  );

create policy "users read own payment proofs" on storage.objects
  for select using (
    bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "moderators read all payment proofs" on storage.objects
  for select using (
    bucket_id = 'payment-proofs' and is_moderator()
  );
