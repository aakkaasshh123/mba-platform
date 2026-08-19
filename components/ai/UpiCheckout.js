"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Set in .env.local as NEXT_PUBLIC_UPI_ID — kept out of source so it's
// never committed to git if this repo is ever made public.
const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || "set-NEXT_PUBLIC_UPI_ID-in-env-local";

/**
 * Generic manual-UPI checkout. Since there's no automated callback like
 * Razorpay's, this just collects proof of payment (UTR + optional
 * screenshot) and inserts an order row as 'pending' — a moderator
 * approves it from /admin, which is what actually activates anything.
 *
 * Props:
 *  - amountInr: number, shown to the student
 *  - purposeLabel: string, e.g. "Premium — 1 month" or "Session with Ananya Rao"
 *  - insertOrder: async (utr, screenshotPath) => { error } — caller decides
 *      which table to insert into (subscription_orders or mentor_bookings)
 *  - onSubmitted: called after a successful insert
 */
export default function UpiCheckout({ amountInr, purposeLabel, insertOrder, onSubmitted }) {
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
    if (!utr.trim()) {
      setError("Enter the UPI transaction reference (UTR) number from your payment confirmation.");
      return;
    }
    setSubmitting(true);

    let screenshotPath = null;

    if (file) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("payment-proofs")
        .upload(path, file);
      if (uploadError) {
        setError(uploadError.message);
        setSubmitting(false);
        return;
      }
      screenshotPath = path;
    }

    const { error: insertError } = await insertOrder(utr.trim(), screenshotPath);
    setSubmitting(false);

    if (insertError) {
      setError(insertError.message || "Something went wrong submitting your payment.");
      return;
    }

    onSubmitted?.();
  }

  return (
    <div className="ledger-card p-6" style={{ borderColor: "#C89B3C" }}>
      <p className="font-mono text-[11px] text-gold-dark uppercase tracking-widest mb-3">
        {purposeLabel} — ₹{amountInr}
      </p>

      <div className="flex flex-col sm:flex-row gap-5 items-start">
        <img
          src="/payments/upi-qr.jpg"
          alt="UPI QR code"
          className="w-40 h-auto rounded-sm border border-ink/10 shrink-0"
        />
        <div className="flex-1 text-sm text-ink/70">
          <p className="mb-1">
            Scan with any UPI app (GPay, PhonePe, Paytm) and pay{" "}
            <strong>₹{amountInr}</strong>, or send to:
          </p>
          <p className="font-mono text-xs bg-paper-dark inline-block px-2 py-1 rounded-sm mb-3">
            {UPI_ID}
          </p>
          <p className="text-xs text-ink/50">
            After paying, enter the transaction reference number (UTR) from
            your payment app below — it's what lets a moderator confirm and
            activate this. Approval usually takes a few hours, not instant.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div>
          <label className="block text-xs font-medium mb-1.5">
            UPI transaction reference (UTR) *
          </label>
          <input
            value={utr}
            onChange={(e) => setUtr(e.target.value)}
            placeholder="e.g. 402312345678"
            className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-white focus:border-gold outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">
            Payment screenshot (optional, speeds up approval)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs border border-ink/20 rounded-sm px-3 py-2 bg-white"
          />
        </div>

        {error && (
          <p className="text-sm text-maroon bg-maroon/5 border border-maroon/20 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-60 text-sm"
        >
          {submitting ? "Submitting…" : "I've paid — submit for approval"}
        </button>
      </div>
    </div>
  );
}
