-- Run this after you've signed up in the app at least once, so your
-- profile row already exists. Replace the email with your real one.

update profiles
set role = 'admin'
where email = 'you@example.com';

-- Use role = 'moderator' instead of 'admin' for a college moderator who
-- should only review uploads, not manage other accounts.
