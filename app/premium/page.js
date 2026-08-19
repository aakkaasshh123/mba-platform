"use client";

import { useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import UpiCheckout from "@/components/ai/UpiCheckout";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { Check, Crown, Clock } from "lucide-react";

const PLANS = {
  premium_monthly: { label: "Monthly", price: 499, suffix: "/month" },
  premium_yearly: { label: "Yearly", price: 4499, suffix: "/year", note: "Save ₹1,489 vs monthly — 25% off" },
};

const FREE_FEATURES = [
  "Browse & upload college resources",
  "Placement ledger access",
  "30 Placement AI requests / day",
  "Full curated Domains library",
];

const PREMIUM_FEATURES = [
  "Everything in Free",
  "300 Placement AI requests / day",
  "Priority access during peak placement season",
  "Support the platform your batch depends on",
];

function PremiumInner() {
  const { user, profile, refreshProfile } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState("premium_monthly");
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isStaff = profile?.role === "admin" || profile?.role === "moderator";

  const isPremium =
    isStaff ||
    (profile?.subscription_status === "premium" &&
      profile?.subscription_expires_at &&
      new Date(profile.subscription_expires_at) > new Date());

  const plan = PLANS[selectedPlan];

  const insertOrder = async (utr, screenshotPath) => {
    const { error } = await supabase.from("subscription_orders").insert({
      user_id: user.id,
      plan: selectedPlan,
      amount_inr: plan.price,
      status: "pending",
      payment_method: "upi",
      utr_reference: utr,
      screenshot_path: screenshotPath,
    });
    return { error };
  };

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Placement AI Premium
      </p>
      <h1 className="font-display text-3xl mb-2">Prep without limits</h1>
      <p className="text-ink/60 text-sm mb-8">
        Pick monthly flexibility or the yearly plan for a meaningful discount.
      </p>

      {isStaff ? (
        <div className="ledger-card p-5 mb-6 flex items-center gap-3" style={{ borderColor: "#C89B3C" }}>
          <Crown size={20} className="text-gold-dark shrink-0" />
          <div>
            <p className="font-display text-lg">You have free access as staff</p>
            <p className="text-xs text-ink/50">
              Moderator and admin accounts don't need to pay — you already have full access everywhere.
            </p>
          </div>
        </div>
      ) : isPremium && (
        <div className="ledger-card p-5 mb-6 flex items-center gap-3" style={{ borderColor: "#C89B3C" }}>
          <Crown size={20} className="text-gold-dark shrink-0" />
          <div>
            <p className="font-display text-lg">You're on Premium</p>
            <p className="text-xs text-ink/50">
              Active until {new Date(profile.subscription_expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
      )}

      {submitted && (
        <div className="ledger-card p-5 mb-6 flex items-start gap-3" style={{ borderColor: "rgba(20,33,61,0.2)" }}>
          <Clock size={20} className="text-ink/40 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Payment submitted — pending approval</p>
            <p className="text-ink/50 text-xs mt-1">
              A moderator will verify your payment and activate Premium shortly.
            </p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <div className="ledger-card p-7">
          <p className="font-display text-xl mb-1">Free</p>
          <p className="text-ink/40 text-sm mb-5">Always free</p>
          <ul className="space-y-2.5 text-sm">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-ink/70">
                <Check size={15} className="text-ink/30 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="ledger-card p-7" style={{ borderColor: "#C89B3C", borderWidth: "1.5px" }}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Crown size={18} className="text-gold-dark" />
              <p className="font-display text-xl">Premium</p>
            </div>
          </div>

          {/* Monthly / Yearly toggle */}
          <div className="flex gap-1 bg-paper-dark rounded-sm p-1 mb-4 mt-3">
            {Object.entries(PLANS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => setSelectedPlan(key)}
                className={`flex-1 text-xs font-semibold py-2 rounded-sm transition-colors ${
                  selectedPlan === key ? "bg-white shadow-sm text-ink" : "text-ink/50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <p className="text-maroon text-lg font-semibold">
            ₹{plan.price}<span className="text-sm font-normal text-ink/50">{plan.suffix}</span>
          </p>
          {plan.note && (
            <p className="text-xs text-gold-dark font-medium mb-4">{plan.note}</p>
          )}

          <ul className="space-y-2.5 text-sm mb-6 mt-4">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-ink/70">
                <Check size={15} className="text-gold-dark mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          {!isPremium && !showCheckout && !submitted && (
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full py-3 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
            >
              Pay via UPI — ₹{plan.price}
            </button>
          )}
        </div>
      </div>

      {showCheckout && !submitted && (
        <div className="mt-6">
          <UpiCheckout
            amountInr={plan.price}
            purposeLabel={`Premium — ${plan.label}`}
            insertOrder={insertOrder}
            onSubmitted={() => {
              setSubmitted(true);
              setShowCheckout(false);
              refreshProfile();
            }}
          />
        </div>
      )}

      <p className="text-xs text-ink/35 mt-8">
        Payments are verified manually right now — a moderator confirms
        your UTR before Premium activates. Automated instant payments
        (via Razorpay) are coming in a later update.
      </p>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumInner />
      </AILayout>
    </RequireAuth>
  );
}
