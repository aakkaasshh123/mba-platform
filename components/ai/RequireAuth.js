"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

// Gate for every Placement AI page. Keeps each feature page simple —
// it can assume `profile` exists once children render.
export default function RequireAuth({ children }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-24 text-center text-ink/50 font-mono text-sm">
        Loading…
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
          Members only
        </p>
        <h1 className="font-display text-3xl mb-4">Log in to prep with AI</h1>
        <p className="text-ink/60 text-sm mb-8">
          Emergency prep, mock interviews, company briefings and mentor
          booking are part of your student account.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/login"
            className="px-5 py-2.5 border border-ink/20 rounded-sm font-medium hover:border-gold transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="px-5 py-2.5 bg-gold text-ink rounded-sm font-semibold hover:bg-gold-light transition-colors"
          >
            Join free
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
