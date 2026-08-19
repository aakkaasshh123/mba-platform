"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResourceCard from "@/components/ResourceCard";

export default function SubjectResourcesPage() {
  const { collegeSlug, semester, subject } = useParams();
  const [college, setCollege] = useState(null);
  const [sem, setSem] = useState(null);
  const [subj, setSubj] = useState(null);
  const [resources, setResources] = useState([]);
  const [materialTypes, setMaterialTypes] = useState([{ key: "", label: "All types" }]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    supabase
      .from("material_types")
      .select("key, label")
      .order("order_index")
      .then(({ data }) => {
        setMaterialTypes([{ key: "", label: "All types" }, ...(data || [])]);
      });
  }, []);

  useEffect(() => {
    async function load() {
      const { data: collegeData } = await supabase
        .from("colleges")
        .select("id, name, slug")
        .eq("slug", collegeSlug)
        .single();
      if (!collegeData) return setLoading(false);
      setCollege(collegeData);

      const { data: semData } = await supabase
        .from("semesters")
        .select("id, name, slug")
        .eq("college_id", collegeData.id)
        .eq("slug", semester)
        .single();
      if (!semData) return setLoading(false);
      setSem(semData);

      const { data: subjData } = await supabase
        .from("subjects")
        .select("id, name, slug")
        .eq("semester_id", semData.id)
        .eq("slug", subject)
        .single();
      if (!subjData) return setLoading(false);
      setSubj(subjData);

      const { data: resourceData } = await supabase
        .from("resources")
        .select(
          "id, title, material_type, file_url, file_size_kb, download_count, status, created_at"
        )
        .eq("subject_id", subjData.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      setResources(resourceData || []);
      setLoading(false);
    }
    load();
  }, [collegeSlug, semester, subject]);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const matchesQuery = r.title
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesType = !typeFilter || r.material_type === typeFilter;
      return matchesQuery && matchesType;
    });
  }, [resources, query, typeFilter]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="text-ink/50 font-mono text-sm">Loading…</p>
      </div>
    );
  }

  if (!college || !sem || !subj) {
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
          { label: sem.name, href: `/browse/${collegeSlug}/${semester}` },
          { label: subj.name },
        ]}
      />
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Step 4 of 4
      </p>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <h1 className="font-display text-3xl md:text-4xl">{subj.name}</h1>
        <Link
          href="/upload"
          className="shrink-0 px-5 py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors text-sm"
        >
          + Upload to this subject
        </Link>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search resources by title…"
          className="flex-1 border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-sm"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-sm"
        >
          {materialTypes.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && (
        <div className="ledger-card p-8 max-w-md">
          <p className="font-display text-xl mb-2">
            {resources.length === 0
              ? "Nothing uploaded here yet"
              : "No matches"}
          </p>
          <p className="text-sm text-ink/60 mb-4">
            {resources.length === 0
              ? "Be the first to add a resource to this subject."
              : "Try a different search term or filter."}
          </p>
          {resources.length === 0 && (
            <Link
              href="/upload"
              className="text-maroon font-semibold text-sm"
            >
              Upload the first resource →
            </Link>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((r) => (
          <ResourceCard key={r.id} resource={r} />
        ))}
      </div>
    </div>
  );
}
