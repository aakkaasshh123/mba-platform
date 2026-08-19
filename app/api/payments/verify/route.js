import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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

    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
    }

    // This is the actual security check: recompute the HMAC signature
    // from the order + payment ids using our secret key, and compare it
    // to what Razorpay sent back. Only a genuine Razorpay payment can
    // produce a matching signature — this is what a client can't fake.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }

    // Confirm the order id actually matches the booking we created
    // earlier, so a verified payment can't be replayed against a
    // different booking.
    const { data: booking, error: fetchError } = await supabase
      .from("mentor_bookings")
      .select("id, student_id, razorpay_order_id")
      .eq("id", bookingId)
      .single();

    if (fetchError || !booking || booking.student_id !== user.id) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (booking.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json({ error: "Order mismatch." }, { status: 400 });
    }

    // Signature is valid — now write the paid status using the
    // service-role client, since RLS intentionally has no policy
    // letting a student flip their own payment_status to 'paid'.
    const supabaseAdmin = getSupabaseAdmin();
    const { error: updateError } = await supabaseAdmin
      .from("mentor_bookings")
      .update({
        payment_status: "paid",
        razorpay_payment_id,
      })
      .eq("id", bookingId);

    if (updateError) {
      console.error("verify update error:", updateError);
      return NextResponse.json({ error: "Payment verified but booking update failed. Contact support." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("verify error:", err);
    return NextResponse.json({ error: "Something went wrong verifying payment." }, { status: 500 });
  }
}
