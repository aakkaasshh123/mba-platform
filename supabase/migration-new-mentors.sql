-- ============================================================
-- Add two new mentors. Run once after migration-payments.sql (needs
-- the price_inr column, which is what the UPI checkout flow actually
-- charges against -- price_display alone won't work for booking).
-- ============================================================

insert into mentors (name, school, company, domain, rating, sessions, price_display, price_inr, bio) values
  ('Siddhi Agarwal', 'NMIMS Mumbai', 'Saint Gobain', 'General Management', 4.8, 0, '₹1,200 / session', 1200, 'NMIMS Mumbai alum now at Saint Gobain -- happy to help with case prep and general management interviews.'),
  ('Akash Gupta', 'NMIMS Mumbai', 'Saint Gobain', 'General Management', 4.8, 0, '₹1,200 / session', 1200, 'NMIMS Mumbai alum now at Saint Gobain -- happy to help with case prep and general management interviews.')
on conflict (name) do nothing;
