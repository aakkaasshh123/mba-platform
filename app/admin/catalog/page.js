"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/components/AuthProvider";

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function CatalogAdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const isModerator = profile?.role === "admin" || profile?.role === "moderator";
  const [tab, setTab] = useState("colleges");

  if (authLoading) return null;

  if (!user || !isModerator) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-3">Moderators only</p>
        <p className="text-ink/60 mb-6">
          Catalog management is restricted to moderator/admin accounts.
        </p>
        <Link href="/browse" className="text-maroon font-semibold">
          ← Back to browsing
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Moderator tools
      </p>
      <h1 className="font-display text-3xl mb-2">Manage catalog</h1>
      <p className="text-ink/60 text-sm mb-8">
        Add colleges, semesters, subjects and material types here — no
        database access needed anymore.
      </p>

      <div className="flex gap-2 mb-8 border-b border-ink/10 flex-wrap">
        {[
          ["colleges", "Colleges"],
          ["semesters", "Semesters"],
          ["subjects", "Subjects"],
          ["materialTypes", "Material types"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${
              tab === value
                ? "border-gold text-ink"
                : "border-transparent text-ink/40"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "colleges" && <CollegesTab />}
      {tab === "semesters" && <SemestersTab />}
      {tab === "subjects" && <SubjectsTab />}
      {tab === "materialTypes" && <MaterialTypesTab />}
    </div>
  );
}

// Shared row shell used by every tab
function Row({ title, subtitle, onDelete }) {
  return (
    <div className="ledger-card p-4 flex items-center justify-between gap-3">
      <div>
        <p className="font-display text-base">{title}</p>
        {subtitle && (
          <p className="text-xs font-mono text-ink/40">{subtitle}</p>
        )}
      </div>
      <button
        onClick={onDelete}
        className="text-xs font-semibold text-maroon hover:underline shrink-0"
      >
        Delete
      </button>
    </div>
  );
}

function CollegesTab() {
  const [colleges, setColleges] = useState([]);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase
      .from("colleges")
      .select("id, name, slug, city")
      .order("name");
    setColleges(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    if (!name) return;
    setSaving(true);
    const { error } = await supabase.from("colleges").insert({
      name,
      slug: slugify(name),
      city: city || null,
    });
    setSaving(false);
    if (error) return setError(error.message);
    setName("");
    setCity("");
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this college? This also removes its semesters, subjects and resources.")) return;
    await supabase.from("colleges").delete().eq("id", id);
    load();
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="ledger-card p-5 mb-6 flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-medium mb-1.5">College name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SPJIMR Mumbai"
            className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          />
        </div>
        <div className="flex-1 w-full">
          <label className="block text-xs font-medium mb-1.5">City (optional)</label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Mumbai"
            className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          />
        </div>
        <button
          disabled={saving}
          className="px-5 py-2 bg-gold text-ink font-semibold rounded-sm text-sm disabled:opacity-60 shrink-0"
        >
          {saving ? "Adding…" : "Add college"}
        </button>
      </form>
      {error && <p className="text-sm text-maroon mb-4">{error}</p>}

      <div className="space-y-2">
        {colleges.map((c) => (
          <Row
            key={c.id}
            title={c.name}
            subtitle={`${c.slug}${c.city ? " · " + c.city : ""}`}
            onDelete={() => handleDelete(c.id)}
          />
        ))}
      </div>
    </div>
  );
}

function SemestersTab() {
  const [colleges, setColleges] = useState([]);
  const [collegeId, setCollegeId] = useState("");
  const [semesters, setSemesters] = useState([]);
  const [name, setName] = useState("");
  const [order, setOrder] = useState(1);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("colleges").select("id, name").order("name").then(({ data }) => setColleges(data || []));
  }, []);

  async function load(cId) {
    const { data } = await supabase
      .from("semesters")
      .select("id, name, slug, order_index")
      .eq("college_id", cId)
      .order("order_index");
    setSemesters(data || []);
  }

  useEffect(() => {
    if (collegeId) load(collegeId);
    else setSemesters([]);
  }, [collegeId]);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    if (!collegeId || !name) return;
    setSaving(true);
    const { error } = await supabase.from("semesters").insert({
      college_id: collegeId,
      name,
      slug: slugify(name),
      order_index: Number(order) || 0,
    });
    setSaving(false);
    if (error) return setError(error.message);
    setName("");
    load(collegeId);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this semester? This also removes its subjects and resources.")) return;
    await supabase.from("semesters").delete().eq("id", id);
    load(collegeId);
  }

  return (
    <div>
      <div className="mb-5">
        <label className="block text-xs font-medium mb-1.5">College</label>
        <select
          value={collegeId}
          onChange={(e) => setCollegeId(e.target.value)}
          className="w-full sm:w-72 border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
        >
          <option value="">Select a college first</option>
          {colleges.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {collegeId && (
        <>
          <form onSubmit={handleAdd} className="ledger-card p-5 mb-6 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-medium mb-1.5">Semester name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Semester 3"
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
              />
            </div>
            <div className="w-full sm:w-32">
              <label className="block text-xs font-medium mb-1.5">Order</label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
              />
            </div>
            <button
              disabled={saving}
              className="px-5 py-2 bg-gold text-ink font-semibold rounded-sm text-sm disabled:opacity-60 shrink-0"
            >
              {saving ? "Adding…" : "Add semester"}
            </button>
          </form>
          {error && <p className="text-sm text-maroon mb-4">{error}</p>}

          <div className="space-y-2">
            {semesters.map((s) => (
              <Row key={s.id} title={s.name} subtitle={s.slug} onDelete={() => handleDelete(s.id)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SubjectsTab() {
  const [colleges, setColleges] = useState([]);
  const [collegeId, setCollegeId] = useState("");
  const [semesters, setSemesters] = useState([]);
  const [semesterId, setSemesterId] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("colleges").select("id, name").order("name").then(({ data }) => setColleges(data || []));
  }, []);

  useEffect(() => {
    if (!collegeId) return setSemesters([]);
    supabase
      .from("semesters")
      .select("id, name")
      .eq("college_id", collegeId)
      .order("order_index")
      .then(({ data }) => setSemesters(data || []));
    setSemesterId("");
  }, [collegeId]);

  async function load(semId) {
    const { data } = await supabase
      .from("subjects")
      .select("id, name, slug, specialization")
      .eq("semester_id", semId)
      .order("name");
    setSubjects(data || []);
  }

  useEffect(() => {
    if (semesterId) load(semesterId);
    else setSubjects([]);
  }, [semesterId]);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    if (!semesterId || !name) return;
    setSaving(true);
    const { error } = await supabase.from("subjects").insert({
      semester_id: semesterId,
      name,
      slug: slugify(name),
      specialization: specialization || null,
    });
    setSaving(false);
    if (error) return setError(error.message);
    setName("");
    setSpecialization("");
    load(semesterId);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this subject? This also removes its resources.")) return;
    await supabase.from("subjects").delete().eq("id", id);
    load(semesterId);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-4 mb-5">
        <div>
          <label className="block text-xs font-medium mb-1.5">College</label>
          <select
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="w-full sm:w-64 border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          >
            <option value="">Select college</option>
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">Semester</label>
          <select
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value)}
            disabled={!collegeId}
            className="w-full sm:w-64 border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm disabled:opacity-50"
          >
            <option value="">Select semester</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {semesterId && (
        <>
          <form onSubmit={handleAdd} className="ledger-card p-5 mb-6 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-medium mb-1.5">Subject name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Business Ethics"
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-xs font-medium mb-1.5">Specialization (optional)</label>
              <input
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Finance"
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
              />
            </div>
            <button
              disabled={saving}
              className="px-5 py-2 bg-gold text-ink font-semibold rounded-sm text-sm disabled:opacity-60 shrink-0"
            >
              {saving ? "Adding…" : "Add subject"}
            </button>
          </form>
          {error && <p className="text-sm text-maroon mb-4">{error}</p>}

          <div className="space-y-2">
            {subjects.map((s) => (
              <Row
                key={s.id}
                title={s.name}
                subtitle={s.specialization ? `${s.slug} · ${s.specialization}` : s.slug}
                onDelete={() => handleDelete(s.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function MaterialTypesTab() {
  const [types, setTypes] = useState([]);
  const [label, setLabel] = useState("");
  const [order, setOrder] = useState(1);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [tableMissing, setTableMissing] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("material_types")
      .select("id, key, label, order_index")
      .order("order_index");
    if (error) {
      setTableMissing(true);
      return;
    }
    setTypes(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    if (!label) return;
    setSaving(true);
    const { error } = await supabase.from("material_types").insert({
      key: slugify(label).replace(/-/g, "_"),
      label,
      order_index: Number(order) || 0,
    });
    setSaving(false);
    if (error) return setError(error.message);
    setLabel("");
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this material type? Existing resources using it will keep showing the old label until re-tagged.")) return;
    await supabase.from("material_types").delete().eq("id", id);
    load();
  }

  if (tableMissing) {
    return (
      <div className="ledger-card p-6 max-w-lg">
        <p className="font-display text-lg mb-2">One-time setup needed</p>
        <p className="text-sm text-ink/60">
          Run <code>supabase/migration-material-types.sql</code> in the
          Supabase SQL Editor once — after that, material types are managed
          entirely from this tab.
        </p>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="ledger-card p-5 mb-6 flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-medium mb-1.5">Label (shown to students)</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Excel Model"
            className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          />
        </div>
        <div className="w-full sm:w-32">
          <label className="block text-xs font-medium mb-1.5">Order</label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          />
        </div>
        <button
          disabled={saving}
          className="px-5 py-2 bg-gold text-ink font-semibold rounded-sm text-sm disabled:opacity-60 shrink-0"
        >
          {saving ? "Adding…" : "Add type"}
        </button>
      </form>
      {error && <p className="text-sm text-maroon mb-4">{error}</p>}

      <div className="space-y-2">
        {types.map((t) => (
          <Row key={t.id} title={t.label} subtitle={t.key} onDelete={() => handleDelete(t.id)} />
        ))}
      </div>
    </div>
  );
}
