"use client";

import { useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import MarkdownLite from "@/components/ai/MarkdownLite";
import AILoading from "@/components/ai/AILoading";
import { useAuth } from "@/components/AuthProvider";
import { askAI } from "@/lib/aiClient";
import { completeModule } from "@/lib/readiness";
import { COMPANIES } from "@/lib/placementData";

function CompaniesInner() {
  const { profile, refreshProfile } = useAuth();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeName, setActiveName] = useState("");

  const run = async (companyName) => {
    setQuery(companyName);
    setActiveName(companyName);
    setLoading(true);
    setResult(null);
    const sys =
      "You are a company-intelligence briefing generator for MBA placement prep. Cover: business overview, industry & competitors, role intelligence, and domain-specific focus areas. Be factual and general — do NOT invent specific recent news, dates, or statistics you're not confident about; if asked for 'recent news' say the student should verify current news separately. Use '### ' headers for sections. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.";
    const usr = `Company: ${companyName}\nRole/domain focus: ${role || "General"}\n\nGive a placement-prep briefing: Company Overview, Industry & Competitors, Role Intelligence, Domain-specific Focus Areas, and Likely Interview Themes.`;
    const text = await askAI(sys, usr, 1200, "companies");
    setResult(text);
    setLoading(false);
    await completeModule(profile, 'company_briefing_1');
    refreshProfile();
  };

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        AI research assistant
      </p>
      <h1 className="font-display text-3xl mb-2">Company Intelligence</h1>
      <p className="text-ink/60 text-sm mb-6">
        Enter a company + role to get a placement briefing.
      </p>

      <div className="ledger-card p-6">
        <div className="flex flex-wrap gap-3">
          <input
            placeholder="Company"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 min-w-[160px] border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <input
            placeholder="Role / domain"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="flex-1 min-w-[160px] border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <button
            onClick={() => run(query)}
            disabled={!query || loading}
            className="px-5 py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-50"
          >
            Generate briefing
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {COMPANIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setRole("");
                run(c.name);
              }}
              className="px-3 py-1.5 text-xs border border-ink/20 rounded-full hover:border-gold hover:text-gold-dark transition-colors"
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="ledger-card p-6 mt-6">
          <AILoading text={`Researching ${activeName}…`} />
        </div>
      )}

      {result && !loading && (
        <div className="ledger-card p-7 mt-6">
          <h2 className="font-display text-2xl">{activeName}</h2>
          <div className="mt-3">
            <MarkdownLite text={result} />
          </div>
          <div className="mt-5 pt-4 border-t border-ink/10 text-[11px] text-ink/40">
            AI-generated overview from general knowledge. Verify current news and statistics independently before your interview.
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <RequireAuth>
      <AILayout>
        <CompaniesInner />
      </AILayout>
    </RequireAuth>
  );
}
