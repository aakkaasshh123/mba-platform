"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function PlacementsPage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyFilter, setCompanyFilter] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("");

  useEffect(() => {
    supabase
      .from("interview_experiences")
      .select(
        "id, role, rounds, questions, outcome, created_at, companies(name), colleges(name)"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setExperiences(data || []);
        setLoading(false);
      });
  }, []);

  const companies = useMemo(() => {
    const names = new Set(experiences.map((e) => e.companies?.name).filter(Boolean));
    return Array.from(names).sort();
  }, [experiences]);

  const filtered = experiences.filter((e) => {
    const matchesCompany = !companyFilter || e.companies?.name === companyFilter;
    const matchesOutcome = !outcomeFilter || e.outcome === outcomeFilter;
    return matchesCompany && matchesOutcome;
  });

  return (
    <div className="max-w-4xl mx-auto px-5 py-12">
      <Breadcrumbs items={[{ label: "Placement ledger" }]} />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
            From your seniors
          </p>
          <h1 className="font-display text-3xl md:text-4xl">
            Placement ledger
          </h1>
        </div>
        <Link
          href="/placements/new"
          className="shrink-0 px-5 py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors text-sm"
        >
          + Share your interview
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-sm"
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-sm"
        >
          <option value="">All outcomes</option>
          <option value="Selected">Selected</option>
          <option value="Waitlisted">Waitlisted</option>
          <option value="Not Selected">Not Selected</option>
        </select>
      </div>

      {loading && <p className="text-ink/50 font-mono text-sm">Loading…</p>}

      {!loading && filtered.length === 0 && (
        <div className="ledger-card p-8 max-w-md">
          <p className="font-display text-xl mb-2">No entries yet</p>
          <p className="text-sm text-ink/60 mb-4">
            Be the first to log an interview experience for your batch.
          </p>
          <Link href="/placements/new" className="text-maroon font-semibold text-sm">
            Share your interview →
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((exp) => (
          <div key={exp.id} className="ledger-card p-6">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <p className="font-display text-xl">
                  {exp.companies?.name}{" "}
                  <span className="text-ink/40 font-sans text-base">
                    · {exp.role}
                  </span>
                </p>
                {exp.colleges?.name && (
                  <p className="text-xs font-mono text-ink/40 mt-1">
                    {exp.colleges.name}
                  </p>
                )}
              </div>
              <span
                className={`font-mono text-[11px] px-2 py-1 rounded-sm uppercase tracking-wide ${
                  exp.outcome === "Selected"
                    ? "bg-gold/15 text-gold-dark"
                    : exp.outcome === "Waitlisted"
                    ? "bg-ink/10 text-ink/60"
                    : "bg-maroon/10 text-maroon"
                }`}
              >
                {exp.outcome}
              </span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-ink/70">
              <p>
                <span className="font-semibold text-ink">Rounds: </span>
                {exp.rounds}
              </p>
              {exp.questions && (
                <p>
                  <span className="font-semibold text-ink">
                    Questions asked:{" "}
                  </span>
                  {exp.questions}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
