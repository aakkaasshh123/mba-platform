// Static seed data for the AI prep features. Companies/domains are curated
// starting lists (same spirit as colleges in supabase/seed.sql) — edit
// freely, or migrate to a Supabase table later if you want moderators to
// manage this from the app instead of code.

export const DOMAINS = [
  { id: "consulting", name: "Consulting", cat: "Strategy", blurb: "Case interviews, guesstimates, market entry, profitability." },
  { id: "finance", name: "Finance", cat: "Investment & Corp Fin", blurb: "Valuation, IB, corporate finance, equity research." },
  { id: "bfsi", name: "BFSI", cat: "Banking & Insurance", blurb: "Credit, risk, retail & corporate banking, fintech." },
  { id: "marketing", name: "Marketing", cat: "Brand & Growth", blurb: "Brand management, digital marketing, consumer insight." },
  { id: "ops", name: "Operations & Supply Chain", cat: "Ops", blurb: "Manufacturing, logistics, S&OP, procurement." },
  { id: "analytics", name: "Analytics & Data", cat: "Data", blurb: "SQL, statistics, business analytics, product analytics." },
  { id: "tech", name: "Technology / IT", cat: "Tech", blurb: "Digital transformation, cloud, IT consulting." },
  { id: "product", name: "Product Management", cat: "Product", blurb: "Product strategy, product ops, product analytics." },
  { id: "hr", name: "Human Resources", cat: "People", blurb: "Talent management, HR analytics, L&D." },
  { id: "genmgmt", name: "General Management", cat: "Leadership", blurb: "Leadership & management trainee programs." },
  { id: "ecommerce", name: "E-commerce / Retail", cat: "Retail", blurb: "Category management, marketplace, merchandising." },
  { id: "startups", name: "Entrepreneurship", cat: "Startups", blurb: "Founder roles, 0-to-1 building, GTM." },
];

export const COMPANIES = [
  { id: "mckinsey", name: "McKinsey & Company", industry: "Consulting" },
  { id: "bcg", name: "BCG", industry: "Consulting" },
  { id: "bain", name: "Bain & Company", industry: "Consulting" },
  { id: "deloitte", name: "Deloitte", industry: "Professional Services" },
  { id: "asianpaints", name: "Asian Paints", industry: "Manufacturing / FMCG" },
  { id: "hul", name: "Hindustan Unilever", industry: "FMCG" },
  { id: "icici", name: "ICICI Bank", industry: "BFSI" },
  { id: "hdfc", name: "HDFC Bank", industry: "BFSI" },
  { id: "flipkart", name: "Flipkart", industry: "E-commerce" },
  { id: "swiggy", name: "Swiggy", industry: "Food-tech" },
  { id: "amazon", name: "Amazon", industry: "Tech / E-commerce" },
  { id: "reliance", name: "Reliance", industry: "Conglomerate" },
];

export const QUICK_PROMPTS = [
  "Give me likely interview questions",
  "Explain the company's business model",
  "Ask me HR questions",
  "Give me a case to solve",
  "What should I prioritize with limited time?",
];

export const HR_QUESTIONS = [
  "Tell me about yourself",
  "Why this company?",
  "Why this role?",
  "Why should we hire you?",
  "Strengths",
  "Weaknesses",
  "A time you faced conflict",
  "Why MBA?",
];

export const INTERVIEW_TYPES = ["Mixed", "HR", "Technical", "Case", "Behavioral"];

export const DEFAULT_READINESS_BREAKDOWN = {
  domainKnowledge: 0,
  interviewPractice: 0,
  companyResearch: 0,
};

// Every entry here is something a student can concretely go do -- the
// dashboard readiness score is always exactly "which of these are
// checked off," never an opaque number that moves for unclear reasons.
// Domain-read modules are auto-generated from DOMAINS below so every
// domain counts equally, without listing all 12 by hand.
export const READINESS_MODULES = [
  ...DOMAINS.map((d) => ({
    id: `domain_${d.id}`,
    label: `Review ${d.name} fundamentals`,
    category: "domainKnowledge",
    points: 40 / 12, // 12 domains share 40 of the 100 total points
    href: "/domains",
  })),
  { id: "mock_interview_1", label: "Complete 1 AI mock interview", category: "interviewPractice", points: 20, href: "/mock-interview" },
  { id: "hr_coach_1", label: "Get feedback on an HR answer", category: "interviewPractice", points: 10, href: "/hr-coach" },
  { id: "emergency_prep_1", label: "Build 1 emergency prep plan", category: "interviewPractice", points: 10, href: "/emergency-prep" },
  { id: "company_briefing_1", label: "Read a company briefing", category: "companyResearch", points: 20, href: "/companies" },
];
