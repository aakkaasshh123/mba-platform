"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function SemesterSubjectsPage() {
  const { collegeSlug, semester } = useParams();
  const [college, setCollege] = useState(null);
  const [sem, setSem] = useState(null);
  const [subjects, setSubjects] = useState([]);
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

      const { data: semData } = await supabase
        .from("semesters")
        .select("id, name, slug")
        .eq("college_id", collegeData.id)
        .eq("slug", semester)
        .single();
      if (!semData) {
        setLoading(false);
        return;
      }
      setSem(semData);

      const { data: subjectData } = await supabase
        .from("subjects")
        .select("id, name, slug, specialization")
        .eq("semester_id", semData.id)
        .order("name");
      setSubjects(subjectData || []);
      setLoading(false);
    }
    load();
  }, [collegeSlug, semester]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="text-ink/50 font-mono text-sm">Loading…</p>
      </div>
    );
  }

  if (!college || !sem) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="font-display text-2xl">Not found</p>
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
          { label: college.name, href: `/browse/${collegeSlug}` },
          { label: sem.name },
        ]}
      />
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Step 3 of 4
      </p>
      <h1 className="font-display text-3xl md:text-4xl mb-10">
        {sem.name} — choose a subject
      </h1>

      {subjects.length === 0 && (
        <div className="ledger-card p-8 max-w-md">
          <p className="font-display text-xl mb-2">No subjects yet</p>
          <p className="text-sm text-ink/60">
            Add rows to the <code>subjects</code> table linked to this
            semester in Supabase.
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {subjects.map((subj) => (
          <Link
            key={subj.id}
            href={`/browse/${collegeSlug}/${semester}/${subj.slug}`}
            className="ledger-card p-6 hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            <p className="font-display text-xl mb-1">{subj.name}</p>
            {subj.specialization && (
              <p className="text-xs font-mono text-gold-dark uppercase">
                {subj.specialization}
              </p>
            )}
            <span className="inline-block mt-4 text-sm text-maroon font-semibold">
              View resources →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
