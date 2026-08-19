-- ============================================================
-- DOMAIN CONTENT LIBRARY
-- Run once in Supabase SQL Editor, after migration-placement-ai.sql.
--
-- This gives /domains and /emergency-prep real, curated, standard MBA
-- material to pull from — instead of asking the AI to invent content
-- from scratch on every request. The AI is still used, but to organize
-- and prioritize this material for a student's specific situation, not
-- to fabricate it.
-- ============================================================

create table if not exists domain_content (
  id uuid primary key default gen_random_uuid(),
  domain_key text not null,          -- matches the `id` field in lib/placementData.js DOMAINS
  section text not null check (section in ('fundamentals', 'framework', 'interview_questions', 'case_prompt')),
  title text not null,
  body text not null,
  order_index int default 0,
  source_note text default 'Standard MBA curriculum material — core frameworks taught across case-interview and functional-fundamentals prep.'
);

create index if not exists idx_domain_content_domain on domain_content(domain_key);

alter table domain_content enable row level security;

create policy "public read domain content" on domain_content
  for select using (true);

create policy "moderators manage domain content" on domain_content
  for all using (is_moderator()) with check (is_moderator());

-- ------------------------------------------------------------
-- SEED: curated content for all 12 domains
-- ------------------------------------------------------------

insert into domain_content (domain_key, section, title, body, order_index) values

-- CONSULTING
('consulting', 'fundamentals', 'Core fundamentals', E'- Case interviews test structured problem-solving, not memorized answers.\n- Common case types: market entry, profitability, market sizing, M&A, growth strategy.\n- Build a MECE (mutually exclusive, collectively exhaustive) issue tree before jumping to analysis.\n- Communicate top-down: lead with your answer or hypothesis, then support it.', 1),
('consulting', 'framework', 'The Profitability Tree', E'Profit = Revenue − Costs. Break Revenue into Price × Quantity, and Quantity into Market Size × Market Share. Break Costs into Fixed and Variable. This single tree solves most profitability and "why did profit drop" cases.', 2),
('consulting', 'interview_questions', 'Common interview questions', E'- Walk me through a time you led a team through ambiguity.\n- Why consulting, and why this firm specifically?\n- Tell me about a case where your initial hypothesis turned out wrong — what did you do?', 3),
('consulting', 'case_prompt', 'Practice case prompt', 'A mid-size Indian FMCG company''s profits dropped 15% year-over-year despite flat revenue. Structure your approach to diagnose the cause.', 4),

-- FINANCE
('finance', 'fundamentals', 'Core fundamentals', E'- Time Value of Money underlies almost every finance question: a rupee today is worth more than a rupee tomorrow.\n- Know the three financial statements (P&L, Balance Sheet, Cash Flow) and how they connect.\n- Core valuation methods: DCF, Comparable Company Analysis, Precedent Transactions.\n- Understand WACC (Weighted Average Cost of Capital) as the discount rate used in DCF.', 1),
('finance', 'framework', 'DCF Valuation', E'Project free cash flows for 5–10 years, discount them to present value using WACC, add a terminal value, sum for enterprise value. Interviewers care more about your logic than a perfectly precise number.', 2),
('finance', 'interview_questions', 'Common interview questions', E'- Walk me through how you''d value a company.\n- What happens to a DCF valuation if the discount rate increases?\n- Explain the difference between equity value and enterprise value.', 3),
('finance', 'case_prompt', 'Practice case prompt', 'A company''s WACC is 10% and its terminal growth rate is 3%. Walk through, conceptually, how you''d calculate its terminal value and why the growth rate assumption matters so much.', 4),

-- BFSI
('bfsi', 'fundamentals', 'Core fundamentals', E'- Know the difference between retail, corporate, and investment banking business lines.\n- Understand core credit concepts: NPA (non-performing assets), credit risk, provisioning.\n- Understand how banks make money: net interest margin (interest earned − interest paid).\n- Have a point of view on how fintech and UPI are reshaping traditional banking in India.', 1),
('bfsi', 'framework', 'Net Interest Margin (NIM)', E'NIM = (Interest Income − Interest Expense) / Average Earning Assets. This is the single number interviewers use to gauge whether you understand how a bank actually makes money.', 2),
('bfsi', 'interview_questions', 'Common interview questions', E'- How does a bank make money, in simple terms?\n- What''s an NPA, and why do banks care so much about it?\n- How has UPI changed the Indian banking landscape?', 3),
('bfsi', 'case_prompt', 'Practice case prompt', 'A bank''s NPAs have risen sharply in the retail loan book over the past year. What questions would you ask to diagnose the cause?', 4),

-- MARKETING
('marketing', 'fundamentals', 'Core fundamentals', E'- The 4Ps (Product, Price, Place, Promotion) remain the backbone of marketing strategy questions.\n- Segmentation → Targeting → Positioning (STP) is the standard approach to any "how would you launch X" question.\n- Understand the difference between brand marketing (long-term equity) and performance marketing (short-term conversion).\n- Know basic funnel metrics: awareness, consideration, conversion, retention.', 1),
('marketing', 'framework', 'STP: Segmentation, Targeting, Positioning', E'Segment the market into meaningful groups, choose which segment(s) to target, then define how you want the brand to be perceived relative to competitors in that segment''s mind.', 2),
('marketing', 'interview_questions', 'Common interview questions', E'- How would you launch a new product in a category with an established leader?\n- Walk me through how you''d segment the market for a given product.\n- What''s the difference between brand equity and market share?', 3),
('marketing', 'case_prompt', 'Practice case prompt', 'A regional snack brand wants to expand from South India to a national launch. Structure your go-to-market approach.', 4),

-- OPS
('ops', 'fundamentals', 'Core fundamentals', E'- Core levers in operations: cost, quality, speed, flexibility — trade-offs between these define most ops decisions.\n- Know EOQ (Economic Order Quantity) as the standard model for balancing ordering costs vs. holding costs.\n- Understand the basics of Lean (reducing waste) and Six Sigma (reducing variation).\n- Supply chain questions often hinge on the trade-off between inventory cost and stockout risk.', 1),
('ops', 'framework', 'Economic Order Quantity (EOQ)', E'EOQ is the order quantity that minimizes total inventory cost (ordering cost + holding cost). Conceptually: order more at once to save on ordering costs, but not so much that holding costs eat the savings.', 2),
('ops', 'interview_questions', 'Common interview questions', E'- How would you reduce stockouts without over-investing in inventory?\n- What''s the difference between Lean and Six Sigma?\n- Walk me through how you''d redesign a slow, error-prone warehouse process.', 3),
('ops', 'case_prompt', 'Practice case prompt', 'An e-commerce company''s delivery times have slipped from 2 days to 4 days nationally. Structure your diagnosis.', 4),

-- ANALYTICS
('analytics', 'fundamentals', 'Core fundamentals', E'- Be comfortable with basic SQL (SELECT, JOIN, GROUP BY, WHERE) — it''s the most commonly tested hard skill.\n- Understand the difference between correlation and causation, and how A/B testing addresses it.\n- Know core statistical concepts: mean/median/mode, standard deviation, and p-values at a conceptual level.\n- Practice translating a vague business question into a specific, measurable metric.', 1),
('analytics', 'framework', 'A/B Testing', E'Split users randomly into control and variant groups, change one variable, and measure the difference in outcome. Randomization is what lets you claim causation, not just correlation.', 2),
('analytics', 'interview_questions', 'Common interview questions', E'- Walk me through how you''d design an A/B test for a new app feature.\n- Write a SQL query to find the second-highest value in a column.\n- How would you know if a metric change is "real" or just noise?', 3),
('analytics', 'case_prompt', 'Practice case prompt', 'Daily active users dropped 8% after a recent app update. Structure how you''d investigate whether the update caused it.', 4),

-- TECH
('tech', 'fundamentals', 'Core fundamentals', E'- Understand the basics of cloud computing (IaaS, PaaS, SaaS) even without a technical background.\n- Know what "digital transformation" concretely means: moving manual, legacy processes to digital, data-driven systems.\n- Be able to explain agile vs. waterfall project delivery at a high level.\n- Understand why IT consulting engagements often fail: change management, not technology, is usually the harder problem.', 1),
('tech', 'framework', 'IaaS vs PaaS vs SaaS', E'Infrastructure-as-a-Service gives raw compute/storage (e.g. AWS EC2); Platform-as-a-Service gives a ready environment to build on (e.g. Heroku); Software-as-a-Service gives a finished product (e.g. Salesforce). Moving up the stack means less control but less operational burden.', 2),
('tech', 'interview_questions', 'Common interview questions', E'- How would you explain cloud computing to a non-technical client?\n- Why do large digital transformation projects often fail?\n- What''s the difference between agile and waterfall?', 3),
('tech', 'case_prompt', 'Practice case prompt', 'A traditional manufacturing client wants to "go digital" but doesn''t know where to start. What questions would you ask first?', 4),

-- PRODUCT
('product', 'fundamentals', 'Core fundamentals', E'- Product strategy starts with a clear problem statement, not a feature idea.\n- Prioritization frameworks (e.g. RICE: Reach, Impact, Confidence, Effort) help justify what to build next.\n- Understand the product lifecycle and how strategy shifts from growth to retention to monetization.\n- Be able to reason about trade-offs between user needs, business goals, and technical feasibility.', 1),
('product', 'framework', 'RICE Scoring', E'Score = (Reach × Impact × Confidence) / Effort. Use it to compare features objectively when everyone has an opinion on what to build next.', 2),
('product', 'interview_questions', 'Common interview questions', E'- How would you prioritize a backlog with 10 competing feature requests?\n- Walk me through how you''d measure the success of a new feature.\n- Tell me about a product you use daily and how you''d improve it.', 3),
('product', 'case_prompt', 'Practice case prompt', 'A ride-hailing app''s driver cancellation rate has risen 20% in one city. How would you approach diagnosing and fixing it?', 4),

-- HR
('hr', 'fundamentals', 'Core fundamentals', E'- Core HR functions: talent acquisition, learning & development, performance management, compensation & benefits.\n- Understand attrition analysis: voluntary vs. involuntary, and how attrition rate is calculated.\n- Know the basics of HR analytics: predicting flight risk, measuring engagement, forecasting hiring needs.\n- Be able to discuss how HR strategy should align with overall business strategy, not sit apart from it.', 1),
('hr', 'framework', 'Attrition Rate', E'Attrition Rate = (Employees who left in a period / Average employee count in that period) × 100. Always ask whether attrition is concentrated in a specific team, tenure band, or performance tier before proposing a fix.', 2),
('hr', 'interview_questions', 'Common interview questions', E'- How would you reduce attrition in a high-turnover team?\n- What metrics would you track to measure employee engagement?\n- How should HR strategy connect to overall business strategy?', 3),
('hr', 'case_prompt', 'Practice case prompt', 'A tech company''s engineering attrition has doubled in six months. Structure your approach to diagnosing the cause.', 4),

-- GENERAL MANAGEMENT
('genmgmt', 'fundamentals', 'Core fundamentals', E'- Leadership trainee programs test broad business judgment, not deep specialization — be a generalist with strong fundamentals across functions.\n- Know how to read a basic P&L and connect functional decisions to bottom-line impact.\n- Be ready to discuss a time you led without formal authority.\n- Understand the tension between short-term results and long-term capability building — most GM questions hinge on this trade-off.', 1),
('genmgmt', 'framework', 'McKinsey 7S Framework', E'Strategy, Structure, Systems, Shared Values, Skills, Style, Staff. Use it when asked to diagnose why an organization is underperforming — the answer is rarely just "strategy."', 2),
('genmgmt', 'interview_questions', 'Common interview questions', E'- Tell me about a time you had to influence someone without formal authority.\n- How do you balance short-term results with long-term investment?\n- What would you do in your first 90 days in this leadership program?', 3),
('genmgmt', 'case_prompt', 'Practice case prompt', 'A business unit is hitting its quarterly targets but employee morale is falling. How would you approach this as the incoming manager?', 4),

-- E-COMMERCE / RETAIL
('ecommerce', 'fundamentals', 'Core fundamentals', E'- Category management: deciding assortment, pricing, and promotion strategy for a product category.\n- Understand marketplace economics: take rate, GMV (Gross Merchandise Value), unit economics per order.\n- Know the difference between inventory-led (owns stock) and marketplace (connects buyers/sellers) e-commerce models.\n- Be able to discuss the trade-off between discounting for growth and building sustainable unit economics.', 1),
('ecommerce', 'framework', 'Unit Economics per Order', E'Contribution = Revenue per order − (COGS + delivery cost + payment processing + discounts). Nearly every e-commerce case eventually comes back to whether this number is positive.', 2),
('ecommerce', 'interview_questions', 'Common interview questions', E'- How would you decide which products to discount during a sale?\n- What''s the difference between GMV and revenue?\n- How would you improve unit economics for a loss-making category?', 3),
('ecommerce', 'case_prompt', 'Practice case prompt', 'An online grocery platform has strong order volume but is losing money on every order. Structure your approach to fixing unit economics.', 4),

-- STARTUPS
('startups', 'fundamentals', 'Core fundamentals', E'- Founders are tested on judgment and resourcefulness more than polished frameworks — be ready to talk about ambiguity and constraint.\n- Understand product-market fit: evidence that real customers want what you''re building enough to pay and return.\n- Know the basics of unit economics and runway: how long the company can survive at its current burn rate.\n- Be able to discuss go-to-market strategy for a 0-to-1 product with no existing customer base.', 1),
('startups', 'framework', 'Runway', E'Runway = Cash in bank / Monthly burn rate. Nearly every early-stage startup decision is downstream of how much runway it buys or costs.', 2),
('startups', 'interview_questions', 'Common interview questions', E'- Tell me about a time you built something from scratch with limited resources.\n- How would you validate demand for a new product before building it?\n- What''s more important early on: growth or unit economics?', 3),
('startups', 'case_prompt', 'Practice case prompt', 'You have ₹50 lakh in funding and 12 months of runway to find product-market fit for a new B2B SaaS tool. What''s your first 90-day plan?', 4)

on conflict do nothing;
