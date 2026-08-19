import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { callGroq } from "@/lib/groq";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const FREE_DAILY_LIMIT = 30;
const PREMIUM_DAILY_LIMIT = 300;

// Companies is the one AI feature free users get. Everything else
// requires an active Premium subscription. This is enforced here, not
// just by hiding pages in the UI -- a client could otherwise call this
// endpoint directly and bypass a UI-only restriction entirely.
const FREE_FEATURES = ["companies"];

// All Placement AI features route through here. Keeping this as one
// generic endpoint (rather than one route per feature) means the
// Groq key only ever needs to be configured in one place, and every
// feature gets the same auth check, usage cap, and error handling for free.
export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "").trim();

    if (!token) {
      return NextResponse.json(
        { error: "Please log in to use Placement AI features." },
        { status: 401 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return NextResponse.json(
        { error: "Your session has expired. Please log in again." },
        { status: 401 }
      );
    }

    // --- Usage cap: count this user's AI calls in the last 24 hours ---
    // Premium subscribers get a much higher cap, checked against their
    // profile's subscription_status + expiry — set only by the verified
    // /api/payments/verify-subscription route, never by the client.
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("role, subscription_status, subscription_expires_at")
      .eq("id", user.id)
      .single();

    // Moderators and admins get full access without paying -- same
    // check as PremiumGate.js on the frontend, enforced here too since
    // this endpoint is the actual security boundary.
    const isStaff = profileRow?.role === "admin" || profileRow?.role === "moderator";

    const isPremium =
      isStaff ||
      (profileRow?.subscription_status === "premium" &&
        profileRow?.subscription_expires_at &&
        new Date(profileRow.subscription_expires_at) > new Date());

    const dailyLimit = isPremium ? PREMIUM_DAILY_LIMIT : FREE_DAILY_LIMIT;

    const { system, prompt, maxTokens, feature } = await request.json();

    if (!isPremium && !FREE_FEATURES.includes(feature)) {
      return NextResponse.json(
        {
          error: "This feature requires Premium. Company Intelligence is free -- everything else needs an active subscription.",
        },
        { status: 403 }
      );
    }

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase
      .from("ai_usage_log")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", since);

    if (!countError && count >= dailyLimit) {
      return NextResponse.json(
        {
          error: isPremium
            ? `You've hit today's limit of ${dailyLimit} AI requests even on Premium. It resets on a rolling 24-hour basis.`
            : `You've hit today's free limit of ${dailyLimit} AI requests. Upgrade to Premium for a much higher limit, or try again after it resets on a rolling 24-hour basis.`,
        },
        { status: 429 }
      );
    }

    if (!system || !prompt) {
      return NextResponse.json(
        { error: "Missing system or prompt." },
        { status: 400 }
      );
    }

    const text = await callGroq(system, prompt, maxTokens || 1000);

    // Log this call for the usage cap (fire-and-forget, don't block the response)
    supabase.from("ai_usage_log").insert({ user_id: user.id }).then();

    return NextResponse.json({ text });
  } catch (err) {
    console.error("AI route error:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong reaching the AI layer. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
