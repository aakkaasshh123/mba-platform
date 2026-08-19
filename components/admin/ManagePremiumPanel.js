"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Crown, Search } from "lucide-react";

export default function ManagePremiumPanel() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [acting, setActing] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!email.trim()) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, subscription_status, subscription_expires_at")
      .ilike("email", email.trim())
      .maybeSingle();

    setLoading(false);
    if (error) return setError(error.message);
    if (!data) return setError("No account found with that email.");
    setResult(data);
  }

  async function grant(days) {
    if (!result) return;
    setActing(true);

    const now = new Date();
    const currentExpiry = result.subscription_expires_at ? new Date(result.subscription_expires_at) : null;
    const base = currentExpiry && currentExpiry > now ? currentExpiry : now;
    const newExpiry = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);

    const { error } = await supabase
      .from("profiles")
      .update({ subscription_status: "premium", subscription_expires_at: newExpiry.toISOString() })
      .eq("id", result.id);

    setActing(false);
    if (error) return setError(error.message);
    setResult({ ...result, subscription_status: "premium", subscription_expires_at: newExpiry.toISOString() });
  }

  async function revoke() {
    if (!result) return;
    setActing(true);
    const { error } = await supabase
      .from("profiles")
      .update({ subscription_status: "free", subscription_expires_at: null })
      .eq("id", result.id);
    setActing(false);
    if (error) return setError(error.message);
    setResult({ ...result, subscription_status: "free", subscription_expires_at: null });
  }

  const isCurrentlyPremium =
    result?.subscription_status === "premium" &&
    result?.subscription_expires_at &&
    new Date(result.subscription_expires_at) > new Date();

  return (
    <div className="max-w-xl">
      <p className="text-sm text-ink/60 mb-4">
        Use this to manually activate Premium for someone who paid outside
        the UPI flow (cash, bank transfer, a comp account, etc.) — or to
        revoke it. This writes directly to their profile, same as an
        approved UPI payment would.
      </p>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="student@college.edu"
          className="flex-1 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 bg-ink text-paper rounded-sm text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
        >
          <Search size={15} /> {loading ? "Searching…" : "Find"}
        </button>
      </form>

      {error && (
        <p className="text-sm text-maroon bg-maroon/5 border border-maroon/20 rounded-sm px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {result && (
        <div className="ledger-card p-5">
          <p className="font-display text-lg">{result.full_name || result.email}</p>
          <p className="text-xs text-ink/50 font-mono mt-0.5">{result.email} · {result.role}</p>

          <div className="flex items-center gap-2 mt-3">
            {isCurrentlyPremium ? (
              <>
                <Crown size={16} className="text-gold-dark" />
                <span className="text-sm">
                  Premium until {new Date(result.subscription_expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </>
            ) : (
              <span className="text-sm text-ink/50">Free tier</span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => grant(30)}
              disabled={acting}
              className="px-3 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light disabled:opacity-60"
            >
              Grant 30 days
            </button>
            <button
              onClick={() => grant(365)}
              disabled={acting}
              className="px-3 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light disabled:opacity-60"
            >
              Grant 1 year
            </button>
            {isCurrentlyPremium && (
              <button
                onClick={revoke}
                disabled={acting}
                className="px-3 py-2 border border-maroon text-maroon text-sm font-semibold rounded-sm hover:bg-maroon/5 disabled:opacity-60"
              >
                Revoke Premium
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
