-- ============================================================
-- PREMIUM SUBSCRIPTION — Razorpay integration for Placement AI premium tier.
-- Run once in Supabase SQL Editor, after migration-payments.sql.
-- ============================================================

alter table profiles add column if not exists subscription_status text not null default 'free'
  check (subscription_status in ('free', 'premium'));
alter table profiles add column if not exists subscription_expires_at timestamptz;

create table if not exists subscription_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  plan text not null default 'premium_monthly',
  amount_inr numeric not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz default now()
);

create index if not exists idx_subscription_orders_user on subscription_orders(user_id);

alter table subscription_orders enable row level security;

create policy "user reads own subscription orders" on subscription_orders
  for select using (auth.uid() = user_id);

-- Same pattern as mentor_bookings: a student can only ever insert an
-- order as 'pending'. It can only become 'paid' via the
-- /api/payments/verify-subscription route, which uses the service-role
-- key after independently checking Razorpay's signature.
create policy "authenticated create subscription orders" on subscription_orders
  for insert with check (auth.uid() = user_id and status = 'pending');
