-- ============================================================
-- DOMAIN LIBRARY EXPANSION — "staying current" strategy content.
-- Run once, after migration-domain-library.sql.
--
-- This deliberately does NOT include specific "recent news" bullet
-- points -- a static seed file can't stay accurate as news ages, and
-- presenting stale facts as current would actively mislead students in
-- an interview. Instead, each entry teaches WHERE to look and WHAT
-- kind of developments interviewers in that domain tend to ask about,
-- so students build the habit of checking real, current sources
-- themselves rather than memorizing facts that go stale.
-- ============================================================

insert into domain_content (domain_key, section, title, body, order_index) values

('consulting', 'current_affairs', 'Staying current', E'- Skim the Economic Times or Mint front page daily during placement season -- interviewers often open with "what''s a business story that caught your eye?"\n- Follow one or two consulting firms'' published insights (McKinsey Global Institute, BCG Henderson Institute) for how they frame current issues.\n- When asked about a recent development, structure your answer: what happened, why it matters for the client/industry, what you''d recommend -- don''t just recite the headline.\n- Have 2-3 recent business stories ready that you can discuss in this structure, refreshed weekly.', 5),

('finance', 'current_affairs', 'Staying current', E'- Track RBI monetary policy announcements (repo rate changes) -- a very common opener in BFSI and finance interviews.\n- Follow quarterly results season for 2-3 companies in a sector you''re interested in, so you can discuss real numbers, not just concepts.\n- Know roughly where key benchmarks stand: Nifty/Sensex levels, 10-year G-sec yield, USD/INR -- interviewers often gut-check general awareness with these.\n- Practice explaining any single recent financial news item using the DCF or valuation frameworks from this domain.', 5),

('bfsi', 'current_affairs', 'Staying current', E'- Follow RBI announcements closely -- policy rate changes, regulatory circulars, and NPA/asset quality commentary directly shape BFSI interviews.\n- Track one or two banks'' quarterly results (NII, NIM, provisioning) so you can speak with real numbers.\n- Stay aware of major fintech/UPI developments -- this sector moves fast and interviewers expect a point of view on how it''s reshaping traditional banking.\n- Practice a 60-second answer to "what''s a recent development in Indian banking you find interesting, and why?"', 5),

('marketing', 'current_affairs', 'Staying current', E'- Follow a few brand campaigns each month (LinkedIn, Instagram, or trade press like Afaqs/Exchange4Media) so you have real examples to discuss, not just theory.\n- Track how 2-3 companies you admire are using digital vs. traditional channels -- interviewers like candidates who notice shifts in spend allocation.\n- Practice applying the 4Ps or STP framework to a campaign you saw in the last week -- this is a very common interview exercise.\n- Have a point of view on one current debate in marketing (e.g. influencer marketing ROI, AI-generated ad content) ready to discuss.', 5),

('ops', 'current_affairs', 'Staying current', E'- Follow supply chain news for sectors you''re interested in -- disruptions, capacity expansions, and logistics shifts are common discussion starters.\n- Track how e-commerce/retail companies are changing delivery models (dark stores, quick commerce) -- a frequently referenced current topic in ops interviews.\n- Know the basic difference between a supply shock and a demand shock, and be ready to apply it to whatever's currently in the news.\n- Practice discussing one recent operational disruption (in any industry) using the cost-quality-speed-flexibility framing from this domain.', 5),

('analytics', 'current_affairs', 'Staying current', E'- Follow how companies you''re interested in talk about their data/AI strategy in earnings calls or public statements.\n- Stay aware of general shifts in the data tooling landscape (which tools companies are adopting) -- interviewers like candidates who show real-world awareness, not just textbook SQL.\n- Practice explaining any dataset or metric you encounter in daily life (app usage, cricket stats, sales data) using the A/B testing or hypothesis-testing framing from this domain.\n- Have one point of view ready on a current debate in analytics (e.g. data privacy vs personalization).', 5),

('tech', 'current_affairs', 'Staying current', E'- Follow major cloud/AI announcements from the big players (AWS, Microsoft, Google) at a headline level -- you don''t need deep technical knowledge, just directional awareness.\n- Track how traditional (non-tech) companies you''re interested in are approaching digital transformation -- this is the actual interview angle for MBA candidates, not engineering depth.\n- Practice explaining one recent tech headline to a non-technical friend in under a minute -- that's exactly the skill being tested.\n- Have a point of view ready on how AI is changing a specific industry you care about.', 5),

('product', 'current_affairs', 'Staying current', E'- Follow product updates from 2-3 apps you use daily -- what changed, why you think they made that call, what you''d have done differently.\n- Track one or two product-led companies'' public roadmap or blog posts for how they talk about prioritization.\n- Practice applying the RICE framework to a real feature you noticed launched recently.\n- Have a "product teardown" ready for one app -- what's working, what's not, and one concrete improvement you'd prioritize.', 5),

('hr', 'current_affairs', 'Staying current', E'- Follow how companies are discussing hybrid/remote work policy shifts -- a frequently discussed current HR topic.\n- Track attrition and hiring trend commentary in sectors you''re interested in (tech layoffs, BFSI hiring, etc.) via business press.\n- Stay aware of general shifts in how companies talk about DEI and wellbeing initiatives.\n- Practice discussing one current HR trend using the attrition-rate framework from this domain -- what would you actually measure to know if it''s working?', 5),

('genmgmt', 'current_affairs', 'Staying current', E'- Follow the business press broadly rather than one sector -- GM/leadership programs test range, not depth in one area.\n- Track how 2-3 large Indian conglomerates are diversifying or restructuring -- a common discussion topic in GM interviews.\n- Practice reading a company''s quarterly results announcement and summarizing the "so what" in two sentences.\n- Have one leadership story from current business news ready -- a CEO decision you agree or disagree with, and why.', 5),

('ecommerce', 'current_affairs', 'Staying current', E'- Follow quick-commerce and marketplace competitive moves closely -- this space changes fast and interviewers expect awareness of who''s doing what.\n- Track how 2-3 e-commerce companies talk about profitability timelines in their public statements or earnings.\n- Practice applying the unit-economics framework from this domain to any discount or promotion you see advertised.\n- Have a point of view ready on the tension between growth and profitability in Indian e-commerce right now.', 5),

('startups', 'current_affairs', 'Staying current', E'- Follow funding announcements and shutdowns in sectors you''re interested in via startup-focused press (Inc42, YourStory, Entrackr).\n- Track how the funding environment (easy vs tight capital) is affecting how startups talk about runway and profitability.\n- Practice discussing one recent startup story -- what they got right or wrong -- using the runway/unit-economics framing from this domain.\n- Have a point of view ready on one current debate in the startup ecosystem (e.g. profitability-first vs growth-first).', 5)

on conflict do nothing;
