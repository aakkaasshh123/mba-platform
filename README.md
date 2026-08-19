# The Cohort — MVP + Placement AI

A real, deployable website for one (or a few) MBA colleges: students log in,
browse resources by College → Semester → Subject, upload notes/PYQs/case
studies that go into a moderator review queue, log placement interview
experiences, **and now prep with AI** — company briefings, a live mock
interviewer, an HR answer coach, domain fundamentals, an "interview
tomorrow?" emergency planner, and mentor booking.

This README is written for someone who has **never deployed a website
before**. Follow it top to bottom in order.

---

## 0. What you're about to set up

Four free-tier services, connected together:

1. **Supabase** — your database, file storage, and login system (the "backend")
2. **Vercel** — hosts the website itself (the "frontend")
3. **GitHub** — stores your code so Vercel can deploy it
4. **Anthropic (Claude API)** — powers every "Placement AI" feature. Free-tier Supabase/Vercel/GitHub cover hosting; Claude API usage is billed per request (see console.anthropic.com/settings/billing) — modest at pilot scale, but not ₹0 like the rest.

---

## 1. Set up Supabase (15 minutes)

1. Go to [supabase.com](https://supabase.com) → sign up → **New Project**.
2. Pick a name (e.g. `mba-platform`), set a database password (save it somewhere), pick the region closest to your users (e.g. Mumbai/Singapore for India), click **Create**. Wait ~2 minutes for it to provision.
3. In the left sidebar, go to **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this project, copy the whole file, paste it into the SQL editor, click **Run**. This creates every core table, security rule, and the file storage bucket.
5. New query again → open `supabase/migration-placement-ai.sql` → copy, paste, **Run**. This adds the AI readiness columns to `profiles`, plus the `mentors` and `mentor_bookings` tables (with four starter mentors so the Mentors page isn't empty).
6. New query again → open `supabase/seed.sql` → copy, paste, **Run**. This adds one pilot college (NMIMS Mumbai — rename it, see step 8) with two semesters and some subjects, so the site isn't empty when you first open it.
7. Go to **Project Settings → API**. You'll see two values you need:
   - **Project URL**
   - **anon public** key
   Keep this tab open, you'll paste these in step 3 below.

### Turn on Google login (optional but recommended)
1. In Supabase: **Authentication → Providers → Google** → toggle it on.
2. Follow Supabase's on-screen instructions to create a Google OAuth Client ID (takes you briefly to Google Cloud Console). Paste the Client ID and Secret back into Supabase.
3. If you skip this, email/password login still works fine — Google is just one less step for students.

### Turn off email confirmation while you're testing (optional)
By default Supabase makes new users click a confirmation email before they can log in. That's good for production, annoying while you're testing locally.
- **Authentication → Providers → Email → toggle off "Confirm email"** while testing, then turn it back on before real students start signing up.

---

## 2. Get an Anthropic (Claude) API key (5 minutes)

1. Go to [console.anthropic.com](https://console.anthropic.com) → sign up → **API Keys** → **Create Key**.
2. Copy the key (starts with `sk-ant-...`) — you'll only see it once, so paste it somewhere safe for a moment.
3. Add a small amount of billing credit (**Settings → Billing**) — Placement AI features won't work without at least a small balance.

**This key is a secret.** Unlike the Supabase anon key, it must never be prefixed with `NEXT_PUBLIC_` and never committed to GitHub — every AI feature calls it from a server-side API route (`app/api/ai/route.js`) specifically so it's never sent to the browser.

---

## 3. Get the code running on your computer (15 minutes)

You need [Node.js](https://nodejs.org) (version 18 or later) installed first.

1. Download/copy this whole `mba-platform` folder onto your computer.
2. Open a terminal in that folder and run:
   ```bash
   npm install
   ```
3. Copy the environment file:
   ```bash
   cp .env.local.example .env.local
   ```
4. Open `.env.local` in any text editor and paste in the three values from steps 1 and 2:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ANTHROPIC_API_KEY=sk-ant-...
   ```
5. Run the site locally:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000` in your browser. You should see the landing page.

---

## 4. Try the full flow locally

1. Click **Join free** → sign up with your own email → check your inbox (or skip if you turned off confirmation) → **Log in**.
2. Go to **Browse resources** → NMIMS Mumbai → Semester 1 → Consumer Behaviour. It'll be empty — that's expected.
3. Click **Upload**, fill in the form, upload any test PDF, submit. It goes to "pending" — you won't see it on the subject page yet.
4. Make yourself a moderator so you can approve it (see next section).
5. Go to `/admin`, approve your test upload, then go back and check it now appears on the subject page.
6. Click **Placement AI** in the navbar → try **Emergency Prep**, **Company Intelligence**, **Mock Interview**, **HR Answer Coach**, and **Domains**. Each one calls Claude — if you get an error, double-check `ANTHROPIC_API_KEY` in `.env.local` and that your Anthropic account has billing credit.
7. Go to **Mentors** and request a session with one of the four starter mentors — it writes a real row to `mentor_bookings`, visible under your **Profile**.

---

## 5. Make yourself a moderator

You need at least one moderator (usually you) to approve uploads, and moderators also manage the `mentors` table.

1. Sign up on the site first (so your profile row exists).
2. In Supabase, go to **SQL Editor → New query**, open `supabase/promote-to-moderator.sql`, replace the email with yours, **Run**.
3. Log out and back in on the site. You'll now see a **Review queue** link in the navbar, and `/admin` will work.

To add more moderators later (e.g. one per college as you expand), repeat this with their email, using `role = 'moderator'` instead of `'admin'`. `admin` and `moderator` currently have the same permissions in the app — the distinction is there for you to build on later (e.g. only admins can manage colleges) without a schema change.

---

## 6. Adding your first real college, semesters and subjects

The seed file gives you one example college. To add your real one(s):

1. Supabase → **Table Editor → colleges** → **Insert row** → fill in `name`, `slug` (lowercase, hyphenated, e.g. `spjimr-mumbai`), `city`.
2. **Table Editor → semesters** → Insert row → pick the `college_id` (copy it from the college row you just made), `name` (e.g. "Semester 1"), `slug` (e.g. `semester-1`), `order_index` (1, 2, 3… controls display order).
3. **Table Editor → subjects** → Insert row → pick `semester_id`, `name`, `slug`, optional `specialization`.

This manual process is intentional early on — you're the sole moderator deciding what structure exists, which keeps the taxonomy clean while you're small. A simple admin UI for this is a good later addition once you're managing 5+ colleges and it becomes tedious.

**Tip:** Do this for 3–5 colleges max at first — don't open more than you can seed with real content.

### Adding or editing mentors

Mentors live in the `mentors` table (Supabase → **Table Editor → mentors**). Add a row per mentor: `name`, `school`, `company`, `domain`, `rating`, `sessions`, `price_display` (e.g. `₹1,500 / session`), `bio`, and `active` (uncheck to hide without deleting). Session booking is currently a request-and-manually-coordinate flow — see "What's still manual" below.

---

## 7. Reviewing uploads and mentor requests day-to-day

1. Go to `/admin` (you'll see it in the navbar once you're a moderator).
2. Two tabs: **Resources** and **Interview experiences**.
3. For each pending item, click **Preview file** to open it in a new tab and check it's genuinely what it claims to be (right subject, not a duplicate, not spam).
4. **Approve** publishes it immediately to the subject page. **Reject** removes it from the queue (it stays in the database with `status = 'rejected'` for your records, it just won't show up anywhere).
5. Mentor session requests land in the `mentor_bookings` table (Supabase Table Editor) with `status = 'requested'` — check in periodically, coordinate the session outside the app, and update the row's status to `confirmed` / `completed` / `declined` as it progresses.

Realistic cadence: check this once a day while your user base is small. As volume grows, recruit a trusted student moderator per college.

---

## 8. Deploying so real students can use it

Once it works locally, put it online.

1. Create a free [GitHub](https://github.com) account if you don't have one.
2. Create a new repository, then push this code to it:
   ```bash
   git init
   git add .
   git commit -m "The Cohort + Placement AI"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/mba-platform.git
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com) → sign up with GitHub → **Add New Project** → import the repo you just pushed.
4. Vercel auto-detects it's a Next.js app. Before clicking Deploy, expand **Environment Variables** and add all three values from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY` — Vercel keeps this server-side by default since it isn't prefixed with `NEXT_PUBLIC_`; double-check it never gets that prefix.
5. Click **Deploy**. In about a minute you'll get a live URL like `mba-platform.vercel.app`.
6. If you turned on Google login: go back to Google Cloud Console and Supabase's auth settings and add your new live URL as an authorized redirect URL (Supabase's Google setup screen tells you exactly what to paste and where).
7. Optional: buy a custom domain (~₹500–1000/year) and connect it in Vercel's **Domains** tab for a more professional look than a `.vercel.app` URL.

From here, every time you `git push` new code, Vercel redeploys automatically.

---

## 9. How the drill-down navigation works (for your own understanding)

```
/browse                                  → list of colleges
/browse/nmims-mumbai                     → list of semesters
/browse/nmims-mumbai/semester-1          → list of subjects
/browse/nmims-mumbai/semester-1/consumer-behaviour   → resources, with search + type filter
```

Each level fetches its children from Supabase using the parent's `slug`. Breadcrumbs at the top of every browse page let students jump back up a level instantly.

### How Placement AI is wired

```
/dashboard          → readiness score + shortcuts (student-only)
/emergency-prep      → time-boxed cram plan generator
/companies            → on-demand company briefings
/domains               → fundamentals + questions + a framework per domain
/chat                    → general Placement AI assistant
/mock-interview           → live adaptive AI interviewer + end-of-session report
/hr-coach                  → rewrites a pasted HR answer
/mentors                    → browse + request a session with an alum
/profile                     → edit name/domains, see mentor request status
```

Every one of these calls a single server route, `app/api/ai/route.js`, which:
1. Confirms the request carries a valid Supabase session (so the AI is only usable by signed-in students, and so usage is at least loosely attributable).
2. Calls the Claude API server-side with `ANTHROPIC_API_KEY`, using the system prompt each page provides.
3. Returns plain text, rendered client-side by `components/ai/MarkdownLite.js`.

Each use nudges the student's `readiness_overall` / `readiness_breakdown` (stored on `profiles`) up slightly, via `lib/readiness.js` — light, honest engagement signal, not a real diagnostic score.

---

## 10. What's still manual / out of scope

- **Payments / premium tiers** — mentor sessions are requested in-app but coordinated and paid for outside it. Wiring up Razorpay (or similar) is the natural next step once you have real demand.
- **Admin UI for colleges/semesters/subjects/mentors** — still managed from Supabase's Table Editor. Worth building once you're managing 5+ colleges.
- **Gamification, badges, leaderboards** — the readiness ring is intentionally simple; build further on it only once real usage tells you it's worth it.
- **Analytics dashboards** — for now, use Supabase's Table Editor to eyeball your numbers, or the queries below.

If you want a quick weekly health check without building anything, run these in the SQL Editor:

```sql
-- Total users
select count(*) from profiles;

-- Approved resources by college
select c.name, count(r.id)
from resources r
join subjects s on s.id = r.subject_id
join semesters sem on sem.id = s.semester_id
join colleges c on c.id = sem.college_id
where r.status = 'approved'
group by c.name;

-- Signups in the last 7 days
select count(*) from profiles where created_at > now() - interval '7 days';

-- Placement AI feature usage (rough proxy — average readiness lift)
select round(avg(readiness_overall)) as avg_readiness, count(*) as students
from profiles;

-- Mentor requests by status
select status, count(*) from mentor_bookings group by status;
```

---

## 11. Troubleshooting

| Problem | Likely cause |
|---|---|
| Blank page / "Supabase env vars missing" warning in console | `.env.local` isn't filled in correctly, or you forgot to restart `npm run dev` after editing it |
| Sign up works but I can't log in | Email confirmation is likely still ON — check your inbox, or turn it off in Supabase Auth settings while testing |
| Upload fails silently | Check the browser console; usually means the `resources` storage bucket wasn't created — re-run the storage section at the bottom of `schema.sql` |
| I approved a resource but it's not showing on the subject page | Double check you approved the right one — the subject page only shows `status = 'approved'`, and refresh the page (data isn't live-updating) |
| `/admin` says "Moderators only" even after I ran the promote script | Log out and back in — your profile role is loaded at login, it won't update until then |
| Placement AI pages say "Please log in" even though I'm logged in | Your Supabase session may have expired — log out and back in. If it persists, check the browser console for a 401 from `/api/ai` |
| Placement AI pages return "Something went wrong reaching the AI layer" | `ANTHROPIC_API_KEY` is missing/invalid on the server, or the Anthropic account has no billing credit — check your terminal (local) or Vercel's function logs (deployed) for the real error |
| Mentors page is empty | `supabase/migration-placement-ai.sql` wasn't run, or all mentor rows have `active = false` |

---

## 12. Suggested rollout order

1. Deploy with just your own college seeded, and Placement AI fully working.
2. Get 20–30 friends to sign up and upload real content (and try Placement AI) before opening it to your full batch — you want it to feel populated, not empty, on first impression.
3. Open to your full college (target: 150+ users, 100+ approved resources in 4 weeks).
4. Add colleges 2–5 one at a time, each seeded with 15–20 resources before you announce it there.
5. Watch Claude API spend (console.anthropic.com/settings/billing) as usage grows — Mock Interview and Company Intelligence are the heaviest features per use.

Good luck — build boringly, ship this exact scope, and let real usage tell you what's next.
