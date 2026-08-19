"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/browse");
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/browse` },
    });
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Welcome back
      </p>
      <h1 className="font-display text-3xl mb-8">Log in to The Cohort</h1>

      <button
        onClick={handleGoogleLogin}
        className="w-full border border-ink/20 rounded-sm py-3 mb-5 font-medium hover:border-gold transition-colors"
      >
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <div className="h-px bg-ink/10 flex-1" />
        <span className="text-xs text-ink/40 font-mono">OR</span>
        <div className="h-px bg-ink/10 flex-1" />
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="email">
            College email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            placeholder="you@college.edu"
          />
        </div>
        <div>
          <label
            className="block text-sm font-medium mb-1.5"
            htmlFor="password"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p className="text-sm text-maroon bg-maroon/5 border border-maroon/20 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold text-ink font-semibold rounded-sm py-3 hover:bg-gold-light transition-colors disabled:opacity-60"
        >
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="text-sm text-ink/60 mt-6 text-center">
        New here?{" "}
        <Link href="/signup" className="text-maroon font-semibold">
          Create a free account
        </Link>
      </p>
    </div>
  );
}
