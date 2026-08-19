"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Lock } from "lucide-react";

export default function PremiumGate({ feature, children }) {
  const { profile, loading } = useAuth();

  if (loading) return null;

  // Moderators and admins run the platform -- they shouldn't need to
  // pay for it. This mirrors the same check in /api/ai/route.js.
  const isStaff = profile?.role === "admin" || profile?.role === "moderator";

  const isPremium =
    isStaff ||
    (profile?.subscription_status === "premium" &&
      profile?.subscription_expires_at &&
      new Date(profile.subscription_expires_at) > new Date());

  if (isPremium) return children;

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <div className="ledger-card p-10 text-center max-w-lg mx-auto" style={{ borderColor: "#C89B3C" }}>
        <div className="w-14 h-14 rounded-full bg-gold/15 flex items-center justify-center mx-auto mb-5">
          <Lock size={24} className="text-gold-dark" />
        </div>
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
          Premium feature
        </p>
        <h1 className="font-display text-2xl mb-3">{feature || "This feature"} needs Premium</h1>
        <p className="text-ink/60 text-[15px] leading-relaxed mb-6">
          Dashboard and Company Intelligence are free for everyone.
          Everything else — Domains, Mock Interview, HR Coach, Emergency
          Prep, Placement AI Chat, Mentors, and the B-School Library —
          is part of Premium.
        </p>
        <Link
          href="/premium"
          className="inline-block px-6 py-3 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
        >
          See Premium — ₹499/month
        </Link>
      </div>
    </div>
  );
}
