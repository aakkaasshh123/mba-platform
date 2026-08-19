"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import UpiCheckout from "@/components/ai/UpiCheckout";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabaseClient";

function MentorsInner() {
  const { user } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("mentors")
        .select("*")
        .eq("active", true)
        .order("rating", { ascending: false });
      setMentors(data || []);
      setLoading(false);
    })();
  }, []);

  const insertOrder = (mentor) => async (utr, screenshotPath) => {
    const { error } = await supabase.from("mentor_bookings").insert({
      mentor_id: mentor.id,
      student_id: user.id,
      message: message || null,
      status: "requested",
      payment_status: "pending",
      amount_inr: mentor.price_inr,
      payment_method: "upi",
      utr_reference: utr,
      screenshot_path: screenshotPath,
    });
    return { error };
  };

  return (
    <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Learn from someone who's done it
      </p>
      <h1 className="font-display text-3xl mb-6">Talk to an MBA Mentor</h1>

      {loading && <p className="text-ink/50 text-[15px]">Loading mentors…</p>}

      {!loading && mentors.length === 0 && (
        <div className="ledger-card p-7 text-[15px] text-ink/60">
          No mentors listed yet.
        </div>
      )}

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))" }}>
        {mentors.map((m) => (
          <div key={m.id} className="ledger-card p-6 flex flex-col">
            <p className="font-display text-xl">{m.name}</p>
            <p className="text-ink/50 text-sm">{m.school}</p>
            <p className="text-ink/50 text-sm">
              {m.company} · {m.domain}
            </p>
            <div className="flex items-center gap-1 text-sm mt-2">
              <span className="text-gold-dark">★</span> {m.rating} · {m.sessions} sessions
            </div>
            <p className="font-mono text-base text-maroon mt-2">
              {m.price_inr ? `₹${m.price_inr} / session` : m.price_display}
            </p>
            {m.bio && <p className="text-ink/60 text-sm mt-2 flex-1">{m.bio}</p>}

            {bookingId === m.id ? (
              <div className="mt-3">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What do you want to cover? (optional)"
                  rows={2}
                  className="w-full text-sm border border-ink/20 rounded-sm px-2.5 py-2 bg-white focus:border-gold outline-none resize-none mb-2"
                />
                {m.price_inr ? (
                  <button
                    onClick={() => setBookingId(`checkout-${m.id}`)}
                    className="w-full text-sm py-2.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
                  >
                    Pay via UPI — ₹{m.price_inr}
                  </button>
                ) : (
                  <p className="text-sm text-ink/50 italic">
                    This mentor doesn't have a price set yet.
                  </p>
                )}
              </div>
            ) : bookingId === `checkout-${m.id}` ? (
              <div className="mt-3">
                <UpiCheckout
                  amountInr={m.price_inr}
                  purposeLabel={`Session with ${m.name}`}
                  insertOrder={insertOrder(m)}
                  onSubmitted={() => {
                    setSubmitted(m.name);
                    setBookingId(null);
                    setMessage("");
                  }}
                />
              </div>
            ) : (
              <button
                onClick={() => setBookingId(m.id)}
                className="mt-3 text-sm py-2.5 border border-ink/20 rounded-sm hover:border-gold transition-colors"
              >
                Book session
              </button>
            )}
          </div>
        ))}
      </div>

      {submitted && (
        <div className="ledger-card p-5 mt-6 text-[15px]" style={{ borderColor: "rgba(20,33,61,0.2)" }}>
          ✓ Payment submitted for a session with <strong>{submitted}</strong>.
          A moderator will verify it and confirm your booking shortly.
        </div>
      )}
    </div>
  );
}

export default function MentorsPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="Mentors">
          <MentorsInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
