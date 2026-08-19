"use client";

import { useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import MarkdownLite from "@/components/ai/MarkdownLite";
import AILoading from "@/components/ai/AILoading";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { askAI } from "@/lib/aiClient";
import { completeModule } from "@/lib/readiness";
import { DOMAINS } from "@/lib/placementData";

function EmergencyPrepInner() {
  const { profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    company: "",
    role: "",
    domainId: DOMAINS[0].id,
    minutes: 90,
  });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  const generate = async () => {
    if (!form.company || !form.role) return;
    setLoading(true);
    setPlan(null);
    setUsedFallback(false);

    const domain = DOMAINS.find((d) => d.id === form.domainId);

    // Ground the plan in the curated library instead of letting the AI
    // invent fundamentals from scratch — this is the actual "standard
    // material" backing the plan, the AI's job is just to prioritize it.
    const { data: rows } = await supabase
      .from("domain_content")
      .select("section, title, body")
      .eq("domain_key", form.domainId)
      .order("order_index");

    if (!rows || rows.length === 0) {
      // No curated content for this domain yet — fall back to a plain
      // AI-generated plan, but say so honestly rather than pretending
      // it's grounded in the same way.
      setUsedFallback(true);
      const sys =
        "You are an MBA placement coach building a rapid, time-boxed interview preparation plan. Be concrete, prioritized, and realistic for the exact number of minutes given. Never fabricate specific news or statistics — speak in terms of general, well-known facts and preparation strategy. Format with '### ' section headers for each time block. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.";
      const usr = `Company: ${form.company}\nRole/Domain: ${form.role} (${domain?.name})\nTime available: ${form.minutes} minutes.\n\nBuild a minute-by-minute prioritized preparation plan that fits exactly in ${form.minutes} minutes. End with a short "biggest gap to watch for" note.`;
      const text = await askAI(sys, usr, 1200, "emergency_prep");
      setPlan(text);
    } else {
      const groundingText = rows
        .map((r) => `[${r.section.toUpperCase()}] ${r.title}\n${r.body}`)
        .join("\n\n");

      const sys =
        "You are an MBA placement coach building a rapid, time-boxed interview preparation plan. You must build the plan ONLY from the standard material provided below — do not invent additional facts, frameworks, or statistics beyond it. Your job is to prioritize and time-box this material for the student's exact situation, not to generate new content. Format with '### ' section headers for each time block, like '### 0–10 min: Company context'. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.";
      const usr = `Company: ${form.company}\nRole/Domain: ${form.role} (${domain?.name})\nTime available: ${form.minutes} minutes.\n\nSTANDARD MATERIAL FOR THIS DOMAIN:\n${groundingText}\n\nBuild a minute-by-minute prioritized preparation plan that fits exactly in ${form.minutes} minutes, using only the material above plus general company-research strategy (e.g. "skim their latest annual report / recent news" — without inventing specific headlines). End with a short "biggest gap to watch for" note.`;
      const text = await askAI(sys, usr, 1400, "emergency_prep");
      setPlan(text);
    }

    setLoading(false);
    await completeModule(profile, 'emergency_prep_1');
    refreshProfile();
  };

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <div className="ledger-card p-7" style={{ borderColor: "rgba(122,46,46,0.3)" }}>
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
          ⚠ Panic mode
        </p>
        <h1 className="font-display text-3xl mb-2">Interview tomorrow?</h1>
        <p className="text-ink/60 text-sm mb-6">
          Don't panic. Tell us what you're walking into — we'll prioritize
          standard material for your domain, time-boxed to what you've got.
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Company (e.g. Asian Paints)"
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <input
            placeholder="Role (e.g. Supply Chain)"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <select
            value={form.domainId}
            onChange={(e) => setForm((f) => ({ ...f, domainId: e.target.value }))}
            className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          >
            {DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <div className="flex items-center gap-3">
            <span className="text-xs text-ink/50 whitespace-nowrap">Minutes you have:</span>
            <input
              type="number"
              min={15}
              max={240}
              value={form.minutes}
              onChange={(e) => setForm((f) => ({ ...f, minutes: +e.target.value }))}
              className="font-mono w-24 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            />
          </div>
        </div>

        <button
          onClick={generate}
          disabled={!form.company || !form.role || loading}
          className="mt-5 px-6 py-3 bg-maroon text-paper font-semibold rounded-sm hover:bg-maroon-light transition-colors disabled:opacity-50"
        >
          {loading ? "Building your plan…" : "Build my preparation plan"}
        </button>
      </div>

      {loading && (
        <div className="ledger-card p-6 mt-6">
          <AILoading text="Prioritizing what matters most…" />
        </div>
      )}

      {plan && !loading && (
        <div className="ledger-card p-7 mt-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[11px] px-2 py-1 bg-maroon/10 text-maroon rounded-sm uppercase tracking-wide">
              {form.minutes}-minute plan
            </span>
            {usedFallback && (
              <span className="font-mono text-[11px] px-2 py-1 bg-ink/10 text-ink/50 rounded-sm uppercase tracking-wide">
                No curated material for this domain yet — AI-generated only
              </span>
            )}
          </div>
          <div className="mt-4">
            <MarkdownLite text={plan} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function EmergencyPrepPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="Emergency Prep">
          <EmergencyPrepInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
