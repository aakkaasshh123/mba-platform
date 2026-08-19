"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import { supabase } from "@/lib/supabaseClient";
import { DOMAINS } from "@/lib/placementData";
import { Bookmark, ExternalLink, Library } from "lucide-react";

const CATEGORIES = ["Case Books", "Guesstimates", "Interview Prep", "Valuation", "Technical Prep", "General Placement"];

function BSchoolLibraryInner() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [schoolFilter, setSchoolFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [bookmarked, setBookmarked] = useState(new Set());

  useEffect(() => {
    supabase
      .from("bschool_library")
      .select("*")
      .order("year", { ascending: false })
      .then(({ data }) => {
        setItems(data || []);
        setLoading(false);
      });
  }, []);

  const schools = useMemo(
    () => Array.from(new Set(items.map((i) => i.school))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesSchool = !schoolFilter || item.school === schoolFilter;
      const matchesCategory = !categoryFilter || item.category === categoryFilter;
      const matchesDomain = !domainFilter || item.domain_key === domainFilter;
      return matchesSchool && matchesCategory && matchesDomain;
    });
  }, [items, schoolFilter, categoryFilter, domainFilter]);

  const domainName = (key) => DOMAINS.find((d) => d.id === key)?.name || key;

  function toggleBookmark(id) {
    setBookmarked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  // We don't have verified official URLs for these -- fabricating a
  // specific link would risk pointing to something wrong or nonexistent.
  // A search query is always valid and actually gets the student closer
  // to the real material, without pretending to be an official source.
  function searchUrl(item) {
    const q = encodeURIComponent(`${item.title} ${item.school} ${item.year} pdf`);
    return `https://www.google.com/search?q=${q}`;
  }

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Curated across Indian B-schools
      </p>
      <h1 className="font-display text-3xl mb-2">B-School Library</h1>
      <p className="text-ink/50 text-[15px] mb-6 max-w-2xl">
        This catalogs known case books and prep material by name — it
        doesn't host the actual copyrighted files. Each entry links to a
        search to help you find it, and real downloadable files your own
        batch uploads live in{" "}
        <Link href="/browse" className="text-maroon font-semibold hover:underline">
          the Resource Ledger
        </Link>.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-[15px]"
        >
          <option value="">All colleges</option>
          {schools.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-[15px]"
        >
          <option value="">All material types</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="border border-ink/20 rounded-sm px-4 py-2.5 bg-white focus:border-gold outline-none text-[15px]"
        >
          <option value="">All domains</option>
          {DOMAINS.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {loading && <p className="text-ink/50 text-[15px]">Loading…</p>}

      {!loading && filtered.length === 0 && (
        <div className="ledger-card p-8 max-w-md text-[15px] text-ink/60">
          Nothing matches those filters yet.
        </div>
      )}

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))" }}>
        {filtered.map((item) => (
          <div key={item.id} className="ledger-card p-6 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-xs text-gold-dark uppercase tracking-wide">
                {item.category}
              </span>
              <button onClick={() => toggleBookmark(item.id)} aria-label="Bookmark">
                <Bookmark
                  size={17}
                  className={bookmarked.has(item.id) ? "text-gold-dark fill-gold-dark" : "text-ink/30"}
                />
              </button>
            </div>
            <p className="font-display text-lg mt-2">{item.title}</p>
            <p className="text-ink/50 text-sm mt-1">
              {item.school} · {item.year} · {item.resource_type}
            </p>
            <p className="text-ink/40 text-xs mt-3 leading-relaxed flex-1">
              Source & attribution: {domainName(item.domain_key)} club, {item.school}. {item.attribution}
            </p>
            <div className="flex flex-col gap-1.5 mt-4 pt-3 border-t border-ink/10">
              <a
                href={searchUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-maroon font-semibold hover:underline flex items-center gap-1.5"
              >
                <ExternalLink size={13} /> Find this resource
              </a>
              <Link
                href="/browse"
                className="text-sm text-ink/50 hover:text-ink flex items-center gap-1.5"
              >
                <Library size={13} /> Check the Resource Ledger for a real upload
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BSchoolLibraryPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="B-School Library">
          <BSchoolLibraryInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
