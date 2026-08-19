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

export default function SubscribeButton({ onSuccess, onError }) {
  const [status, setStatus] = useState("idle"); // idle | creating | opening | verifying | done

  async function handleSubscribe() {
    setStatus("creating");

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      onError?.("Please log in to upgrade.");
      setStatus("idle");
      return;
    }

    const orderRes = await fetch("/api/payments/create-subscription-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
    });
    const order = await orderRes.json();
    if (!orderRes.ok) {
      onError?.(order.error || "Couldn't start payment.");
      setStatus("idle");
      return;
    }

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
      description: order.planLabel,
      theme: { color: "#C89B3C" },
      handler: async function (response) {
        setStatus("verifying");
        const verifyRes = await fetch("/api/payments/verify-subscription", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            subOrderId: order.subOrderId,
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
        onSuccess?.(verifyData.expiresAt);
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
    idle: "Upgrade to Premium — ₹299/month",
    creating: "Preparing payment…",
    opening: "Opening checkout…",
    verifying: "Confirming payment…",
    done: "You're Premium!",
  };

  return (
    <button
      onClick={handleSubscribe}
      disabled={status !== "idle"}
      className="btn-gold w-full py-3.5 rounded-sm text-ink font-semibold transition-colors disabled:opacity-60"
    >
      {labels[status]}
    </button>
  );
}
