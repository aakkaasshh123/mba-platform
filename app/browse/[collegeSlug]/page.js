"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function CollegeSemestersPage() {
  const { collegeSlug } = useParams();
  const [college, setCollege] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: collegeData } = await supabase
        .from("colleges")
        .select("id, name, slug")
        .eq("slug", collegeSlug)
        .single();

      if (!collegeData) {
        setLoading(false);
        return;
      }
      setCollege(collegeData);

      const { data: semesterData } = await supabase
        .from("semesters")
        .select("id, name, slug, order_index")
        .eq("college_id", collegeData.id)
        .order("order_index");

      setSemesters(semesterData || []);
      setLoading(false);
    }
    load();
  }, [collegeSlug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="text-ink/50 font-mono text-sm">Loading…</p>
      </div>
    );
  }

  if (!college) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="font-display text-2xl">College not found</p>
        <Link href="/browse" className="text-maroon font-semibold">
          ← Back to all colleges
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <Breadcrumbs
        items={[
          { label: "Browse", href: "/browse" },
          { label: college.name },
        ]}
      />
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Step 2 of 4
      </p>
      <h1 className="font-display text-3xl md:text-4xl mb-10">
        {college.name} — choose a semester
      </h1>

      {semesters.length === 0 && (
        <div className="ledger-card p-8 max-w-md">
          <p className="font-display text-xl mb-2">No semesters yet</p>
          <p className="text-sm text-ink/60">
            Add rows to the <code>semesters</code> table linked to this
            college in Supabase.
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {semesters.map((sem) => (
          <Link
            key={sem.id}
            href={`/browse/${collegeSlug}/${sem.slug}`}
            className="ledger-card p-6 text-center hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            <p className="font-display text-2xl">{sem.name}</p>
            <span className="inline-block mt-3 text-sm text-maroon font-semibold">
              View subjects →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
