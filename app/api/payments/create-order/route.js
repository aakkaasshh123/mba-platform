import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token) {
      return NextResponse.json({ error: "Please log in to book a session." }, { status: 401 });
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

    const { mentorId, message } = await request.json();
    if (!mentorId) {
      return NextResponse.json({ error: "Missing mentorId." }, { status: 400 });
    }

    // The price is looked up server-side from the database — never
    // trust a price sent from the client, or a student could pay ₹1
    // for a ₹1,800 session by editing the request.
    const { data: mentor, error: mentorError } = await supabase
      .from("mentors")
      .select("id, name, price_inr, active")
      .eq("id", mentorId)
      .single();

    if (mentorError || !mentor || !mentor.active || !mentor.price_inr) {
      return NextResponse.json({ error: "This mentor isn't available for booking right now." }, { status: 400 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const amountPaise = Math.round(mentor.price_inr * 100);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      notes: { mentor_id: mentor.id, student_id: user.id },
    });

    // Insert the booking as 'pending' now — the payment_status only ever
    // flips to 'paid' from the /verify route below, after Razorpay's
    // signature has been checked server-side. The client never gets to
    // set payment_status directly.
    const { data: booking, error: bookingError } = await supabase
      .from("mentor_bookings")
      .insert({
        mentor_id: mentor.id,
        student_id: user.id,
        message: message || null,
        status: "requested",
        payment_status: "pending",
        amount_inr: mentor.price_inr,
        razorpay_order_id: order.id,
      })
      .select("id")
      .single();

    if (bookingError) {
      return NextResponse.json({ error: bookingError.message }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: amountPaise,
      currency: "INR",
      bookingId: booking.id,
      mentorName: mentor.name,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("create-order error:", err);
    return NextResponse.json({ error: "Couldn't start payment. Please try again." }, { status: 500 });
  }
}
