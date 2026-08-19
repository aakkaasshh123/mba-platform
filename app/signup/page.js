"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function SignupPage() {
  const router = useRouter();
  const [colleges, setColleges] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabase
      .from("colleges")
      .select("id, name")
      .order("name")
      .then(({ data }) => setColleges(data || []));
  }, []);

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Create the matching profile row. If email confirmation is ON,
    // data.user exists but the session is null until they confirm —
    // the profile insert still works because it only needs the user id.
    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        full_name: fullName,
        email,
        college_id: collegeId || null,
        role: "student",
      });
    }

    setLoading(false);
    setDone(true);
  }

  async function handleGoogleSignup() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/browse` },
    });
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-3">
          Almost there
        </p>
        <h1 className="font-display text-3xl mb-4">Check your inbox</h1>
        <p className="text-ink/70">
          We've sent a confirmation link to <strong>{email}</strong>. Click
          it to activate your account, then log in.
        </p>
        <Link
          href="/login"
          className="inline-block mt-8 px-6 py-3 bg-gold text-ink font-semibold rounded-sm"
        >
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Join for free
      </p>
      <h1 className="font-display text-3xl mb-8">Create your account</h1>

      <button
        onClick={handleGoogleSignup}
        className="w-full border border-ink/20 rounded-sm py-3 mb-5 font-medium hover:border-gold transition-colors"
      >
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <div className="h-px bg-ink/10 flex-1" />
        <span className="text-xs text-ink/40 font-mono">OR</span>
        <div className="h-px bg-ink/10 flex-1" />
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Full name
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            placeholder="Ananya Sharma"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            College
          </label>
          <select
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          >
            <option value="">Select your college</option>
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-ink/40 mt-1">
            Don't see your college? Sign up anyway — we're adding new
            colleges every batch.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            College email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            placeholder="you@college.edu"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            placeholder="At least 6 characters"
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
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-sm text-ink/60 mt-6 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-maroon font-semibold">
          Log in
        </Link>
      </p>
    </div>
  );
}
