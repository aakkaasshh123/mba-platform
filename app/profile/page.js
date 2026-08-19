"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { DOMAINS } from "@/lib/placementData";

function ProfileInner() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [domains, setDomains] = useState(profile?.preferred_domains || []);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("mentor_bookings")
        .select("id, status, created_at, mentors(name, company)")
        .eq("student_id", profile.id)
        .order("created_at", { ascending: false });
      setBookings(data || []);
    })();
  }, [profile.id]);

  const toggleDomain = (id) =>
    setDomains((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  const save = async () => {
    setSaving(true);
    await supabase
      .from("profiles")
      .update({ full_name: fullName, preferred_domains: domains })
      .eq("id", profile.id);
    setSaving(false);
    setSavedFlash(true);
    refreshProfile();
    setTimeout(() => setSavedFlash(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
      <h1 className="font-display text-3xl mb-6">Profile</h1>

      <div className="ledger-card p-7">
        <label className="block text-sm font-medium mb-1.5">Name</label>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none mb-5"
        />

        <label className="block text-sm font-medium mb-1.5">Preferred prep domains</label>
        <div className="flex flex-wrap gap-2 mb-5">
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              onClick={() => toggleDomain(d.id)}
              className="px-3 py-1.5 rounded-full text-xs border transition-colors"
              style={{
                borderColor: domains.includes(d.id) ? "#C89B3C" : "rgba(20,33,61,0.2)",
                background: domains.includes(d.id) ? "rgba(200,155,60,0.12)" : "transparent",
                color: domains.includes(d.id) ? "#9C7826" : "inherit",
              }}
            >
              {d.name}
            </button>
          ))}
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : savedFlash ? "Saved ✓" : "Save changes"}
        </button>
      </div>

      <div className="ledger-card p-7 mt-6">
        <p className="font-display text-xl mb-3">Mentor session requests</p>
        {bookings.length === 0 ? (
          <p className="text-ink/50 text-sm">
            No requests yet — browse{" "}
            <a href="/mentors" className="text-maroon font-semibold hover:underline">
              mentors
            </a>
            .
          </p>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between text-sm border-b border-ink/10 pb-2">
                <span>
                  {b.mentors?.name} · {b.mentors?.company}
                </span>
                <span className="font-mono text-xs uppercase text-ink/50">{b.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ledger-card p-5 mt-6 flex items-center gap-2 text-xs text-ink/50">
        🔒 Your profile and interview transcripts are private to your account and never shown to other students.
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <AILayout>
        <ProfileInner />
      </AILayout>
    </RequireAuth>
  );
}
