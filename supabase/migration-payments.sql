-- ============================================================
-- PAYMENTS — Razorpay integration for mentor session bookings.
-- Run once in Supabase SQL Editor, after migration-placement-ai.sql.
-- ============================================================

alter table mentors add column if not exists price_inr numeric;

-- Backfill a numeric price from the existing text price_display column
-- where possible, so existing mentors can be charged immediately.
-- (Adjust manually in Table Editor for any that don't parse cleanly.)
update mentors set price_inr = 1500 where price_inr is null and price_display ilike '%1,500%';
update mentors set price_inr = 1800 where price_inr is null and price_display ilike '%1,800%';
update mentors set price_inr = 1200 where price_inr is null and price_display ilike '%1,200%';
update mentors set price_inr = 999  where price_inr is null;

alter table mentor_bookings add column if not exists payment_status text not null default 'pending'
  check (payment_status in ('pending', 'paid', 'failed'));
alter table mentor_bookings add column if not exists amount_inr numeric;
alter table mentor_bookings add column if not exists razorpay_order_id text;
alter table mentor_bookings add column if not exists razorpay_payment_id text;

create index if not exists idx_mentor_bookings_order on mentor_bookings(razorpay_order_id);

-- Security: without this, a technically savvy student could skip the
-- payment flow entirely and call supabase.from('mentor_bookings').insert
-- directly from the browser console with payment_status: 'paid'. This
-- replaces the existing insert policy so payment_status can only ever
-- be inserted as 'pending' — it can only become 'paid' via the /api/payments/verify
-- route, which uses the service-role key after checking Razorpay's signature.
drop policy if exists "authenticated create bookings" on mentor_bookings;
create policy "authenticated create bookings" on mentor_bookings
  for insert with check (auth.uid() = student_id and payment_status = 'pending');
