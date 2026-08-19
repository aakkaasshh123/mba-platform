"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/components/AuthProvider";

export default function NewInterviewExperiencePage() {
  const { user, profile, loading: authLoading } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [rounds, setRounds] = useState("");
  const [questions, setQuestions] = useState("");
  const [outcome, setOutcome] = useState("Selected");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabase
      .from("companies")
      .select("id, name")
      .order("name")
      .then(({ data }) => setCompanies(data || []));
  }, []);

  if (!authLoading && !user) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-3">Log in to share</p>
        <p className="text-ink/60 mb-6">
          Interview experiences are tied to an account so other students can
          trust they're real.
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-gold text-ink font-semibold rounded-sm"
        >
          Log in
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if ((!companyId && !newCompanyName) || !role || !rounds) {
      setError("Company, role and rounds are required.");
      return;
    }

    setSubmitting(true);

    let finalCompanyId = companyId;

    // If the student typed a new company name instead of picking one, create it.
    if (!finalCompanyId && newCompanyName) {
      const slug = newCompanyName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-");
      const { data: newCompany, error: companyError } = await supabase
        .from("companies")
        .insert({ name: newCompanyName, slug })
        .select("id")
        .single();
      if (companyError) {
        setError(companyError.message);
        setSubmitting(false);
        return;
      }
      finalCompanyId = newCompany.id;
    }

    const { error: insertError } = await supabase
      .from("interview_experiences")
      .insert({
        company_id: finalCompanyId,
        author_id: user.id,
        college_id: profile?.college_id || null,
        role,
        rounds,
        questions,
        outcome,
        status: "pending",
      });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setDone(true);
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-3">
          Submitted
        </p>
        <h1 className="font-display text-3xl mb-4">Thanks for sharing</h1>
        <p className="text-ink/70 mb-8">
          A moderator will review it and publish it to the placement ledger
          shortly.
        </p>
        <Link
          href="/placements"
          className="inline-block px-6 py-3 bg-gold text-ink font-semibold rounded-sm"
        >
          Back to placement ledger
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-16">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Pay it forward
      </p>
      <h1 className="font-display text-3xl mb-2">
        Share your interview experience
      </h1>
      <p className="text-ink/60 mb-8 text-sm">
        Specific questions and round structure help juniors most. This goes
        to a moderator for review before it's published.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1.5">Company</label>
          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none mb-2"
          >
            <option value="">Select an existing company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            value={newCompanyName}
            onChange={(e) => {
              setNewCompanyName(e.target.value);
              setCompanyId("");
            }}
            placeholder="…or type a new company name"
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Role you interviewed for
          </label>
          <input
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Summer Intern — Marketing"
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Outcome</label>
          <select
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          >
            <option>Selected</option>
            <option>Waitlisted</option>
            <option>Not Selected</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Rounds (describe each one briefly)
          </label>
          <textarea
            required
            rows={4}
            value={rounds}
            onChange={(e) => setRounds(e.target.value)}
            placeholder={"Round 1: Resume shortlist\nRound 2: Case interview — 30 min\nRound 3: HR round"}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Specific questions asked (optional but valuable)
          </label>
          <textarea
            rows={4}
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder="List the questions you remember, round by round."
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none text-sm"
          />
        </div>

        {error && (
          <p className="text-sm text-maroon bg-maroon/5 border border-maroon/20 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gold text-ink font-semibold rounded-sm py-3 hover:bg-gold-light transition-colors disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit for review"}
        </button>
      </form>
    </div>
  );
}
