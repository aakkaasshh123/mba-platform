"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function BrowseCollegesPage() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("colleges")
      .select("id, name, slug, city")
      .order("name")
      .then(({ data }) => {
        setColleges(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <Breadcrumbs items={[{ label: "Browse" }]} />
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Step 1 of 4
      </p>
      <h1 className="font-display text-3xl md:text-4xl mb-3">
        Choose your college
      </h1>
      <p className="text-ink/60 mb-10 max-w-lg">
        Each college has its own shelf of semesters, subjects and resources
        — uploaded and verified by students there.
      </p>

      {loading && <p className="text-ink/50 font-mono text-sm">Loading…</p>}

      {!loading && colleges.length === 0 && (
        <div className="ledger-card p-8 max-w-md">
          <p className="font-display text-xl mb-2">No colleges yet</p>
          <p className="text-sm text-ink/60">
            Add a row to the <code>colleges</code> table in Supabase to get
            started — see the README's "Adding your first college" section.
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {colleges.map((college) => (
          <Link
            key={college.id}
            href={`/browse/${college.slug}`}
            className="ledger-card p-6 hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            <p className="font-display text-xl mb-1">{college.name}</p>
            {college.city && (
              <p className="text-sm text-ink/50 font-mono">{college.city}</p>
            )}
            <span className="inline-block mt-4 text-sm text-maroon font-semibold">
              Enter shelf →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
