"use client";

import Link from "next/link";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import ReadinessRing from "@/components/ai/ReadinessRing";
import { useAuth } from "@/components/AuthProvider";
import { computeReadiness } from "@/lib/readiness";
import { READINESS_MODULES } from "@/lib/placementData";
import { CheckCircle2, Circle } from "lucide-react";

const CATEGORY_LABELS = {
  domainKnowledge: "Domain Knowledge",
  interviewPractice: "Interview Practice",
  companyResearch: "Company Research",
};

function DashboardInner() {
  const { profile } = useAuth();
  const completedModules = profile?.completed_modules || [];
  const { overall, breakdown } = computeReadiness(completedModules);
  const completedCount = completedModules.length;
  const totalCount = READINESS_MODULES.length;

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Your placement command center
      </p>
      <div className="ledger-card p-8 flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <p className="text-ink/50 text-[15px]">Welcome back,</p>
          <h1 className="font-display text-3xl md:text-4xl">
            {profile?.full_name || "Student"}
          </h1>
          <Link
            href="/emergency-prep"
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-maroon text-paper rounded-sm font-semibold text-[15px] hover:bg-maroon-light transition-colors"
          >
            ⚡ Interview tomorrow?
          </Link>
        </div>
        <div className="text-center">
          <ReadinessRing value={overall} label="Interview ready" />
          <p className="text-xs text-ink/40 font-mono mt-2">
            {completedCount} of {totalCount} modules complete
          </p>
        </div>
      </div>

      <div className="grid gap-4 mt-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))" }}>
        {Object.entries(breakdown).map(([k, v]) => (
          <div key={k} className="ledger-card p-4">
            <p className="text-sm text-ink/50">{CATEGORY_LABELS[k] || k}</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex-1 h-1.5 bg-ink/10 rounded-full overflow-hidden">
                <div className="h-1.5 bg-gold" style={{ width: `${v}%` }} />
              </div>
              <span className="font-mono text-sm">{v}%</span>
            </div>
          </div>
        ))}
      </div>

      <div className="ledger-card p-6 mt-6">
        <p className="font-display text-xl mb-1">What raises your readiness score</p>
        <p className="text-ink/50 text-sm mb-4">
          The percentage above is exactly this checklist — nothing is
          counted until you actually do it.
        </p>
        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))" }}>
          {READINESS_MODULES.map((m) => {
            const done = completedModules.includes(m.id);
            return (
              <Link
                key={m.id}
                href={m.href}
                className={`flex items-center gap-3 px-4 py-3 border rounded-sm transition-colors ${
                  done ? "border-gold/40 bg-gold/5" : "border-ink/10 hover:border-gold"
                }`}
              >
                {done ? (
                  <CheckCircle2 size={18} className="text-gold-dark shrink-0" />
                ) : (
                  <Circle size={18} className="text-ink/25 shrink-0" />
                )}
                <span className={`text-[15px] ${done ? "text-ink/50 line-through" : ""}`}>
                  {m.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <Link href="/companies" className="ledger-card p-5 hover:-translate-y-0.5 hover:shadow-md transition-all">
          <p className="font-display text-xl">Company Intelligence</p>
          <p className="text-ink/60 text-[15px] mt-1">Free to use — generate a briefing on any company.</p>
        </Link>
        <Link href="/premium" className="ledger-card p-5 hover:-translate-y-0.5 hover:shadow-md transition-all" style={{ borderColor: "#C89B3C" }}>
          <p className="font-display text-xl text-gold-dark">Go Premium</p>
          <p className="text-ink/60 text-[15px] mt-1">Unlock Domains, Mock Interview, HR Coach & more.</p>
        </Link>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <AILayout>
        <DashboardInner />
      </AILayout>
    </RequireAuth>
  );
}
