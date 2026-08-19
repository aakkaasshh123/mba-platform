"use client";

import { useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import MarkdownLite from "@/components/ai/MarkdownLite";
import AILoading from "@/components/ai/AILoading";
import { useAuth } from "@/components/AuthProvider";
import { askAI } from "@/lib/aiClient";
import { completeModule } from "@/lib/readiness";
import { HR_QUESTIONS } from "@/lib/placementData";

function HRCoachInner() {
  const { profile, refreshProfile } = useAuth();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [question, setQuestion] = useState(HR_QUESTIONS[3]);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    setResult(null);
    const sys =
      "You are an HR interview answer coach for MBA placements. Analyze the answer for genericness, evidence, and company/role relevance, then rewrite it. Format as '### Problems', then '### Improved Answer', then '### Why This Is Better'. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.";
    const usr = `Company: ${company || "the target company"}\nRole: ${role || "the target role"}\nQuestion: ${question}\nStudent's answer: ${answer}`;
    const text = await askAI(sys, usr, 1200, "hr_coach");
    setResult(text);
    setLoading(false);
    await completeModule(profile, 'hr_coach_1');
    refreshProfile();
  };

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Sharper answers, less generic
      </p>
      <h1 className="font-display text-3xl mb-6">HR Answer Coach</h1>

      <div className="ledger-card p-7">
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <input
            placeholder="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
        </div>
        <select
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full mt-3 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
        >
          {HR_QUESTIONS.map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
        <textarea
          placeholder="Paste your current answer…"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={5}
          className="w-full mt-3 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none resize-y"
        />
        <button
          onClick={analyze}
          disabled={!answer || loading}
          className="mt-4 px-6 py-3 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-50"
        >
          {loading ? "Analyzing…" : "Improve my answer"}
        </button>
      </div>

      {loading && (
        <div className="ledger-card p-6 mt-6">
          <AILoading />
        </div>
      )}

      {result && !loading && (
        <div className="ledger-card p-7 mt-6">
          <MarkdownLite text={result} />
        </div>
      )}
    </div>
  );
}

export default function HRCoachPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="HR Coach">
          <HRCoachInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
