"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/components/AuthProvider";

export default function AdminReviewPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [pendingResources, setPendingResources] = useState([]);
  const [pendingExperiences, setPendingExperiences] = useState([]);
  const [pendingSubscriptions, setPendingSubscriptions] = useState([]);
  const [pendingBookingPayments, setPendingBookingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("resources");

  const isModerator = profile?.role === "admin" || profile?.role === "moderator";

  useEffect(() => {
    if (!isModerator) return;
    loadQueue();
  }, [isModerator]);

  async function loadQueue() {
    setLoading(true);
    const { data: resources } = await supabase
      .from("resources")
      .select(
        "id, title, material_type, file_url, created_at, subject_id, subjects(name, semesters(name, colleges(name)))"
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    const { data: experiences } = await supabase
      .from("interview_experiences")
      .select(
        "id, role, rounds, questions, outcome, created_at, companies(name)"
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    const { data: subscriptions } = await supabase
      .from("subscription_orders")
      .select("id, user_id, plan, amount_inr, utr_reference, screenshot_path, created_at, profiles(full_name, email)")
      .eq("status", "pending")
      .eq("payment_method", "upi")
      .order("created_at", { ascending: true });

    const { data: bookingPayments } = await supabase
      .from("mentor_bookings")
      .select("id, student_id, message, amount_inr, utr_reference, screenshot_path, created_at, mentors(name), profiles(full_name, email)")
      .eq("payment_status", "pending")
      .eq("payment_method", "upi")
      .order("created_at", { ascending: true });

    setPendingResources(resources || []);
    setPendingExperiences(experiences || []);
    setPendingSubscriptions(subscriptions || []);
    setPendingBookingPayments(bookingPayments || []);
    setLoading(false);
  }

  async function viewProof(path) {
    if (!path) return;
    const { data, error } = await supabase.storage
      .from("payment-proofs")
      .createSignedUrl(path, 60);
    if (!error && data?.signedUrl) {
      window.open(data.signedUrl, "_blank");
    }
  }

  async function approveSubscription(order) {
    await supabase
      .from("subscription_orders")
      .update({ status: "paid" })
      .eq("id", order.id);

    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("subscription_status, subscription_expires_at")
      .eq("id", order.user_id)
      .single();

    const now = new Date();
    const currentExpiry = currentProfile?.subscription_expires_at
      ? new Date(currentProfile.subscription_expires_at)
      : null;
    const base = currentExpiry && currentExpiry > now ? currentExpiry : now;
    const durationDays = order.plan === "premium_yearly" ? 365 : 30;
    const newExpiry = new Date(base.getTime() + durationDays * 24 * 60 * 60 * 1000);

    await supabase
      .from("profiles")
      .update({ subscription_status: "premium", subscription_expires_at: newExpiry.toISOString() })
      .eq("id", order.user_id);

    setPendingSubscriptions((prev) => prev.filter((o) => o.id !== order.id));
  }

  async function rejectSubscription(id) {
    await supabase.from("subscription_orders").update({ status: "failed" }).eq("id", id);
    setPendingSubscriptions((prev) => prev.filter((o) => o.id !== id));
  }

  async function approveBookingPayment(id) {
    await supabase
      .from("mentor_bookings")
      .update({ payment_status: "paid", status: "confirmed" })
      .eq("id", id);
    setPendingBookingPayments((prev) => prev.filter((b) => b.id !== id));
  }

  async function rejectBookingPayment(id) {
    await supabase.from("mentor_bookings").update({ payment_status: "failed" }).eq("id", id);
    setPendingBookingPayments((prev) => prev.filter((b) => b.id !== id));
  }

  async function reviewResource(id, status) {
    await supabase
      .from("resources")
      .update({
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq("id", id);
    setPendingResources((prev) => prev.filter((r) => r.id !== id));
  }

  async function reviewExperience(id, status) {
    await supabase
      .from("interview_experiences")
      .update({ status })
      .eq("id", id);
    setPendingExperiences((prev) => prev.filter((r) => r.id !== id));
  }

  if (authLoading) return null;

  if (!user || !isModerator) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-3">Moderators only</p>
        <p className="text-ink/60 mb-6">
          This queue is for accounts with the <code>moderator</code> or{" "}
          <code>admin</code> role. See the README to promote your account.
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
      <h1 className="font-display text-3xl mb-8">Review queue</h1>

      <div className="flex gap-2 mb-8 border-b border-ink/10">
        <button
          onClick={() => setTab("resources")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${
            tab === "resources"
              ? "border-gold text-ink"
              : "border-transparent text-ink/40"
          }`}
        >
          Resources ({pendingResources.length})
        </button>
        <button
          onClick={() => setTab("experiences")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${
            tab === "experiences"
              ? "border-gold text-ink"
              : "border-transparent text-ink/40"
          }`}
        >
          Interview experiences ({pendingExperiences.length})
        </button>
        <button
          onClick={() => setTab("payments")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${
            tab === "payments"
              ? "border-gold text-ink"
              : "border-transparent text-ink/40"
          }`}
        >
          Payments ({pendingSubscriptions.length + pendingBookingPayments.length})
        </button>
      </div>

      {loading && <p className="text-ink/50 font-mono text-sm">Loading…</p>}

      {tab === "resources" && !loading && (
        <div className="space-y-4">
          {pendingResources.length === 0 && (
            <p className="text-ink/50 text-sm">Queue is empty. Nice.</p>
          )}
          {pendingResources.map((r) => (
            <div key={r.id} className="ledger-card p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg">{r.title}</p>
                  <p className="text-xs font-mono text-ink/50 mt-1">
                    {r.subjects?.semesters?.colleges?.name} ·{" "}
                    {r.subjects?.semesters?.name} · {r.subjects?.name} ·{" "}
                    {r.material_type}
                  </p>
                  <a
                    href={r.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-maroon text-sm font-semibold hover:underline"
                  >
                    Preview file →
                  </a>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => reviewResource(r.id, "approved")}
                    className="px-4 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => reviewResource(r.id, "rejected")}
                    className="px-4 py-2 border border-maroon text-maroon text-sm font-semibold rounded-sm hover:bg-maroon/5"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "experiences" && !loading && (
        <div className="space-y-4">
          {pendingExperiences.length === 0 && (
            <p className="text-ink/50 text-sm">Queue is empty. Nice.</p>
          )}
          {pendingExperiences.map((exp) => (
            <div key={exp.id} className="ledger-card p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg">
                    {exp.companies?.name} — {exp.role}
                  </p>
                  <p className="text-xs font-mono text-gold-dark uppercase mt-1">
                    {exp.outcome}
                  </p>
                  <p className="text-sm text-ink/70 mt-2 max-w-xl whitespace-pre-line">
                    {exp.rounds}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => reviewExperience(exp.id, "approved")}
                    className="px-4 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => reviewExperience(exp.id, "rejected")}
                    className="px-4 py-2 border border-maroon text-maroon text-sm font-semibold rounded-sm hover:bg-maroon/5"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "payments" && !loading && (
        <div className="space-y-6">
          <div>
            <p className="font-mono text-xs text-ink/40 uppercase tracking-widest mb-3">
              Premium subscriptions
            </p>
            {pendingSubscriptions.length === 0 && (
              <p className="text-ink/50 text-sm">Queue is empty. Nice.</p>
            )}
            <div className="space-y-3">
              {pendingSubscriptions.map((o) => (
                <div key={o.id} className="ledger-card p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-lg">
                        {o.profiles?.full_name || o.profiles?.email} — ₹{o.amount_inr}
                      </p>
                      <p className="text-xs font-mono text-ink/50 mt-1">
                        UTR: {o.utr_reference}
                      </p>
                      {o.screenshot_path && (
                        <button
                          onClick={() => viewProof(o.screenshot_path)}
                          className="text-maroon text-sm font-semibold hover:underline"
                        >
                          View screenshot →
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => approveSubscription(o)}
                        className="px-4 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectSubscription(o.id)}
                        className="px-4 py-2 border border-maroon text-maroon text-sm font-semibold rounded-sm hover:bg-maroon/5"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs text-ink/40 uppercase tracking-widest mb-3">
              Mentor session payments
            </p>
            {pendingBookingPayments.length === 0 && (
              <p className="text-ink/50 text-sm">Queue is empty. Nice.</p>
            )}
            <div className="space-y-3">
              {pendingBookingPayments.map((b) => (
                <div key={b.id} className="ledger-card p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-lg">
                        {b.profiles?.full_name || b.profiles?.email} → {b.mentors?.name} — ₹{b.amount_inr}
                      </p>
                      <p className="text-xs font-mono text-ink/50 mt-1">
                        UTR: {b.utr_reference}
                      </p>
                      {b.message && (
                        <p className="text-xs text-ink/60 mt-1">"{b.message}"</p>
                      )}
                      {b.screenshot_path && (
                        <button
                          onClick={() => viewProof(b.screenshot_path)}
                          className="text-maroon text-sm font-semibold hover:underline"
                        >
                          View screenshot →
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => approveBookingPayment(b.id)}
                        className="px-4 py-2 bg-gold text-ink text-sm font-semibold rounded-sm hover:bg-gold-light"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectBookingPayment(b.id)}
                        className="px-4 py-2 border border-maroon text-maroon text-sm font-semibold rounded-sm hover:bg-maroon/5"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
