import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const PLAN_DURATION_DAYS = 30;

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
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

    const { subOrderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await request.json();

    if (!subOrderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }

    const { data: subOrder, error: fetchError } = await supabase
      .from("subscription_orders")
      .select("id, user_id, razorpay_order_id")
      .eq("id", subOrderId)
      .single();

    if (fetchError || !subOrder || subOrder.user_id !== user.id) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (subOrder.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json({ error: "Order mismatch." }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    await supabaseAdmin
      .from("subscription_orders")
      .update({ status: "paid", razorpay_payment_id })
      .eq("id", subOrderId);

    // Extend from the current expiry if they're already an active premium
    // member (renewing early), otherwise start the clock from now.
    const { data: currentProfile } = await supabaseAdmin
      .from("profiles")
      .select("subscription_status, subscription_expires_at")
      .eq("id", user.id)
      .single();

    const now = new Date();
    const currentExpiry = currentProfile?.subscription_expires_at
      ? new Date(currentProfile.subscription_expires_at)
      : null;
    const base = currentExpiry && currentExpiry > now ? currentExpiry : now;
    const newExpiry = new Date(base.getTime() + PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);

    const { error: updateError } = await supabaseAdmin
      .from("profiles")
      .update({
        subscription_status: "premium",
        subscription_expires_at: newExpiry.toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      console.error("verify-subscription profile update error:", updateError);
      return NextResponse.json({ error: "Payment verified but activation failed. Contact support." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, expiresAt: newExpiry.toISOString() });
  } catch (err) {
    console.error("verify-subscription error:", err);
    return NextResponse.json({ error: "Something went wrong verifying payment." }, { status: 500 });
  }
}
