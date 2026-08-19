"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
import { BookOpen } from "lucide-react";

const SECTION_LABELS = {
  fundamentals: "Core Fundamentals",
  framework: "Key Framework",
  current_affairs: "Staying Current — What to Track",
  interview_questions: "Common Interview Questions",
  case_prompt: "Practice Prompt",
};
const SECTION_ORDER = ["fundamentals", "framework", "current_affairs", "interview_questions", "case_prompt"];

function DomainsInner() {
  const { profile, refreshProfile } = useAuth();
  const [active, setActive] = useState(null);
  const [contentByDomain, setContentByDomain] = useState({});
  const [libraryByDomain, setLibraryByDomain] = useState({});
  const [loading, setLoading] = useState(null);
  const [visited, setVisited] = useState(new Set());

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  const open = async (d) => {
    setActive(d.id);
    setAnswer("");
    setQuestion("");

    if (!visited.has(d.id)) {
      await completeModule(profile, `domain_${d.id}`);
      refreshProfile();
      setVisited((v) => new Set(v).add(d.id));
    }

    if (!contentByDomain[d.id]) {
      setLoading(d.id);
      const { data } = await supabase
        .from("domain_content")
        .select("section, title, body, source_note")
        .eq("domain_key", d.id)
        .order("order_index");
      setContentByDomain((c) => ({ ...c, [d.id]: data || [] }));
      setLoading(null);
    }

    if (!libraryByDomain[d.id]) {
      const { data } = await supabase
        .from("bschool_library")
        .select("id, school, title, resource_type, year, category")
        .eq("domain_key", d.id)
        .order("year", { ascending: false })
        .limit(6);
      setLibraryByDomain((c) => ({ ...c, [d.id]: data || [] }));
    }
  };

  async function handleAsk() {
    if (!question.trim() || !active) return;
    setAsking(true);
    const domain = DOMAINS.find((d) => d.id === active);
    const rows = contentByDomain[active] || [];
    const context = rows.map((r) => `[${r.section}] ${r.title}\n${r.body}`).join("\n\n");
    const sys = `You are an MBA placement coach specializing in ${domain?.name}. Answer using the curated material below as your primary source, plus general well-known MBA-level knowledge -- never fabricate specific statistics or news. Never use markdown tables or HTML tags like <br> -- use only '### ' headers, '- ' bullets, and plain paragraphs.\n\nCURATED MATERIAL:\n${context}`;
    const text = await askAI(sys, question, 900, "domains");
    setAnswer(text);
    setAsking(false);
  }

  const rows = active ? contentByDomain[active] : null;
  const libItems = active ? libraryByDomain[active] : null;

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Build the fundamentals
      </p>
      <h1 className="font-display text-3xl mb-1">Domains</h1>
      <p className="text-ink/50 text-[15px] mb-6">
        Curated, standard MBA fundamentals — plus real case books for
        each domain, and an AI follow-up if you want to go deeper.
      </p>

      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px,1fr))" }}>
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            onClick={() => open(d)}
            className="ledger-card p-4 text-left transition-colors"
            style={{ borderColor: active === d.id ? "#C89B3C" : undefined }}
          >
            <p className="font-semibold text-[15px]">{d.name}</p>
            <p className="text-ink/50 text-sm mt-1">{d.blurb}</p>
          </button>
        ))}
      </div>

      {active && (
        <div className="ledger-card p-7 mt-6">
          {loading === active && <p className="text-ink/50 text-sm font-mono">Loading…</p>}

          {!loading && rows?.length === 0 && (
            <p className="text-[15px] text-ink/60">No curated content for this domain yet.</p>
          )}

          {!loading &&
            rows
              ?.slice()
              .sort((a, b) => SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section))
              .map((row, i) => (
                <div key={i} className={i > 0 ? "mt-6 pt-6 border-t border-ink/10" : ""}>
                  <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-1">
                    {SECTION_LABELS[row.section] || row.section}
                  </p>
                  <p className="font-display text-lg mb-2">{row.title}</p>
                  <MarkdownLite text={row.body} />
                </div>
              ))}

          {libItems && libItems.length > 0 && (
            <div className="mt-8 pt-6 border-t border-ink/10">
              <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <BookOpen size={13} /> Placement material for this domain
              </p>
              <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))" }}>
                {libItems.map((item) => (
                  <div key={item.id} className="border border-ink/10 rounded-sm p-3">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-ink/50 mt-0.5">
                      {item.school} · {item.year} · {item.resource_type}
                    </p>
                  </div>
                ))}
              </div>
              <Link
                href="/bschool-library"
                className="inline-block mt-3 text-sm text-maroon font-semibold hover:underline"
              >
                Browse the full B-School Library →
              </Link>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-ink/10">
            <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-3">
              Go deeper with AI
            </p>
            <div className="flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                placeholder={`Ask a follow-up about ${DOMAINS.find((d) => d.id === active)?.name}…`}
                className="flex-1 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none text-[15px]"
              />
              <button
                onClick={handleAsk}
                disabled={asking || !question.trim()}
                className="px-5 py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-50 text-[15px]"
              >
                {asking ? "Asking…" : "Ask"}
              </button>
            </div>
            {asking && <div className="mt-4"><AILoading text="Thinking it through…" /></div>}
            {answer && !asking && (
              <div className="mt-4">
                <MarkdownLite text={answer} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DomainsPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="Domains">
          <DomainsInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
