"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayCheckoutButton({ mentor, message, onSuccess, onError }) {
  const [status, setStatus] = useState("idle"); // idle | creating | opening | verifying | done

  async function handlePay() {
    setStatus("creating");

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      onError?.("Please log in to book a session.");
      setStatus("idle");
      return;
    }

    // 1. Create the order + a pending booking row, server-side.
    const orderRes = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ mentorId: mentor.id, message }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) {
      onError?.(order.error || "Couldn't start payment.");
      setStatus("idle");
      return;
    }

    // 2. Load Razorpay's checkout script and open the payment modal.
    setStatus("opening");
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      onError?.("Couldn't load the payment window. Check your connection and try again.");
      setStatus("idle");
      return;
    }

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "The Cohort",
      description: `Mentorship session — ${order.mentorName}`,
      theme: { color: "#C89B3C" },
      handler: async function (response) {
        // 3. Payment succeeded client-side — verify it server-side before
        // trusting it. Never mark a booking "paid" based on the browser
        // alone; Razorpay's client callback can be spoofed.
        setStatus("verifying");
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            bookingId: order.bookingId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          onError?.(verifyData.error || "Payment couldn't be verified.");
          setStatus("idle");
          return;
        }
        setStatus("done");
        onSuccess?.();
      },
      modal: {
        ondismiss: function () {
          setStatus("idle");
        },
      },
    });

    rzp.open();
  }

  const labels = {
    idle: `Pay ${mentor.price_inr ? `₹${mentor.price_inr}` : ""} & book`,
    creating: "Preparing payment…",
    opening: "Opening checkout…",
    verifying: "Confirming payment…",
    done: "Booked!",
  };

  return (
    <button
      onClick={handlePay}
      disabled={status !== "idle"}
      className="w-full text-xs py-2 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors disabled:opacity-60"
    >
      {labels[status]}
    </button>
  );
}
