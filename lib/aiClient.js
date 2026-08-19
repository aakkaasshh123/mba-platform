"use client";

import { supabase } from "./supabaseClient";

// Client-side helper every AI feature page calls. It attaches the
// student's Supabase session token so /api/ai can verify who's asking —
// the actual Groq key never reaches the browser. `feature` tells the
// server which feature this is, so free/premium access is enforced
// server-side too, not just by hiding the page in the UI.
export async function askAI(system, prompt, maxTokens, feature = "companies") {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return "Please log in to use Placement AI features.";
  }

  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ system, prompt, maxTokens, feature }),
    });
    const data = await res.json();
    if (!res.ok) {
      return data.error || "Something went wrong. Please try again.";
    }
    return data.text;
  } catch (e) {
    return "Something went wrong reaching the AI layer. Please try again.";
  }
}
