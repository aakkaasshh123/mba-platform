import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Single plan for now — matches the "don't launch with three tiers"
// guidance from the monetization plan. Price lives here, server-side,
// so it can never be tampered with from the client.
const PLAN = { key: "premium_monthly", amountInr: 299, label: "Premium — 1 month" };

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token) {
      return NextResponse.json({ error: "Please log in to upgrade." }, { status: 401 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return NextResponse.json({ error: "Your session has expired. Please log in again." }, { status: 401 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const amountPaise = Math.round(PLAN.amountInr * 100);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      notes: { user_id: user.id, plan: PLAN.key },
    });

    const { data: subOrder, error: insertError } = await supabase
      .from("subscription_orders")
      .insert({
        user_id: user.id,
        plan: PLAN.key,
        amount_inr: PLAN.amountInr,
        status: "pending",
        razorpay_order_id: order.id,
      })
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: amountPaise,
      currency: "INR",
      subOrderId: subOrder.id,
      planLabel: PLAN.label,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("create-subscription-order error:", err);
    return NextResponse.json({ error: "Couldn't start payment. Please try again." }, { status: 500 });
  }
}
