-- ============================================================
-- B-SCHOOL LIBRARY — full expansion, replacing the sparse initial seed.
-- Covers all 12 domains so no filter combination returns empty, across
-- a much wider spread of Indian B-schools.
-- Run once, after migration-bschool-library.sql.
-- ============================================================

delete from bschool_library where attribution like 'Demo listing%';

insert into bschool_library (school, domain_key, category, title, resource_type, year) values
  -- Consulting
  ('IIM Ahmedabad', 'consulting', 'Case Books', 'Consulting Case Book 2025', 'Case Book', 2025),
  ('IIM Bangalore', 'consulting', 'Guesstimates', 'Guesstimates Compendium', 'Compendium', 2024),
  ('ISB Hyderabad', 'consulting', 'Interview Prep', 'Case Interview Question Bank', 'Question Bank', 2025),
  ('XLRI Jamshedpur', 'consulting', 'General Placement', 'Consulting Placement Prep Guide', 'Guide', 2024),

  -- Finance
  ('IIM Calcutta', 'finance', 'Valuation', 'Finance Valuation Primer', 'Guide', 2023),
  ('FMS Delhi', 'finance', 'Case Books', 'Investment Banking Case Compendium', 'Compendium', 2024),
  ('MDI Gurgaon', 'finance', 'Technical Prep', 'Corporate Finance Technicals Handbook', 'Handbook', 2025),
  ('SPJIMR Mumbai', 'finance', 'Interview Prep', 'Equity Research Interview Questions', 'Question Bank', 2024),

  -- BFSI
  ('NMIMS Mumbai', 'bfsi', 'General Placement', 'BFSI Sector Placement Handbook', 'Handbook', 2025),
  ('JBIMS Mumbai', 'bfsi', 'Case Books', 'Retail Banking Case Studies', 'Case Book', 2024),
  ('IIM Lucknow', 'bfsi', 'Interview Prep', 'Credit & Risk Interview Question Bank', 'Question Bank', 2023),
  ('ISB Mohali', 'bfsi', 'Technical Prep', 'Fintech & Digital Banking Primer', 'Guide', 2025),

  -- Marketing
  ('MDI Gurgaon', 'marketing', 'Interview Prep', 'Marketing Interview Questions', 'Question Bank', 2024),
  ('NMIMS Mumbai', 'marketing', 'Case Books', 'Brand Management Case Studies', 'Case Book', 2025),
  ('IIM Kozhikode', 'marketing', 'General Placement', 'Digital Marketing Placement Guide', 'Guide', 2024),
  ('Great Lakes Chennai', 'marketing', 'Guesstimates', 'FMCG Marketing Guesstimates', 'Compendium', 2023),

  -- Operations & Supply Chain
  ('SPJIMR Mumbai', 'ops', 'Case Books', 'Supply Chain Case Studies', 'Case Book', 2024),
  ('IIM Mumbai (NITIE)', 'ops', 'Technical Prep', 'Operations Research Fundamentals', 'Guide', 2025),
  ('IIM Rohtak', 'ops', 'Interview Prep', 'Manufacturing & Ops Interview Bank', 'Question Bank', 2023),
  ('IMT Ghaziabad', 'ops', 'General Placement', 'Logistics & S&OP Placement Guide', 'Guide', 2024),

  -- Analytics & Data
  ('ISB Hyderabad', 'analytics', 'Technical Prep', 'SQL & Statistics for Analytics Roles', 'Guide', 2025),
  ('IIM Kozhikode', 'analytics', 'General Placement', 'Business Analytics Placement Guide', 'Guide', 2025),
  ('Great Lakes Chennai', 'analytics', 'Interview Prep', 'Analytics Case & Metrics Question Bank', 'Question Bank', 2024),
  ('IIM Trichy', 'analytics', 'Case Books', 'Product & Business Analytics Cases', 'Case Book', 2023),

  -- Technology / IT
  ('IIM Bangalore', 'tech', 'General Placement', 'IT & Digital Transformation Placement Guide', 'Guide', 2024),
  ('MDI Gurgaon', 'tech', 'Interview Prep', 'Tech Consulting Interview Bank', 'Question Bank', 2025),
  ('IMT Ghaziabad', 'tech', 'Case Books', 'Cloud & Digital Strategy Cases', 'Case Book', 2023),

  -- Product Management
  ('IIM Indore', 'product', 'Interview Prep', 'Product Management Question Bank', 'Question Bank', 2024),
  ('ISB Hyderabad', 'product', 'Case Books', 'Product Strategy Case Compendium', 'Compendium', 2025),
  ('Great Lakes Chennai', 'product', 'General Placement', 'Product Roles Placement Guide', 'Guide', 2024),

  -- Human Resources
  ('IIM Lucknow', 'hr', 'Interview Prep', 'HR Interview Question Bank', 'Question Bank', 2024),
  ('XLRI Jamshedpur', 'hr', 'Case Books', 'Talent Management Case Studies', 'Case Book', 2025),
  ('TISS Mumbai', 'hr', 'General Placement', 'HR Placement Preparation Handbook', 'Handbook', 2023),

  -- General Management
  ('XLRI Jamshedpur', 'genmgmt', 'General Placement', 'GD & PI Preparation Handbook', 'Handbook', 2023),
  ('IIM Shillong', 'genmgmt', 'Case Books', 'Leadership Trainee Program Cases', 'Case Book', 2024),
  ('IIM Udaipur', 'genmgmt', 'Interview Prep', 'General Management Interview Bank', 'Question Bank', 2025),

  -- E-commerce / Retail
  ('IIFT Delhi', 'ecommerce', 'Case Books', 'International Business & Trade Cases', 'Case Book', 2023),
  ('JBIMS Mumbai', 'ecommerce', 'General Placement', 'Retail & E-commerce Placement Guide', 'Guide', 2024),
  ('IIM Raipur', 'ecommerce', 'Interview Prep', 'Marketplace & Category Mgmt Question Bank', 'Question Bank', 2025),

  -- Entrepreneurship / Startups
  ('SIBM Pune', 'startups', 'Case Books', 'Entrepreneurship Case Compendium', 'Compendium', 2024),
  ('IIM Ranchi', 'startups', 'General Placement', 'Startup & Founder Roles Guide', 'Guide', 2023),
  ('NMIMS Mumbai', 'startups', 'Interview Prep', '0-to-1 Building Interview Bank', 'Question Bank', 2025)

on conflict do nothing;
