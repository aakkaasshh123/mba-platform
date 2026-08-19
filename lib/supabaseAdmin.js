// Server-only. Never import this from a "use client" file, and never
// send SUPABASE_SERVICE_ROLE_KEY to the browser — it bypasses Row Level
// Security entirely. Only use this client for writes that have already
// been independently verified server-side (e.g. a Razorpay payment
// signature), where RLS would otherwise correctly block the write
// because the client can't be trusted to self-report "I paid."

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getSupabaseAdmin() {
  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set on the server. Add it to .env.local (and Vercel's Environment Variables when deployed)."
    );
  }
  return createClient(supabaseUrl, serviceRoleKey);
}
