"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/confirm?next=/studio` },
      });
      if (error) {
        setError(error.message);
      } else if (data.session) {
        router.push("/studio");
        router.refresh();
      } else {
        setNotice("Check your email to confirm your account, then sign in.");
        setMode("signin");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else {
        router.push("/studio");
        router.refresh();
      }
    }
    setPending(false);
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="text-muted hover:text-fg mb-8 inline-flex items-center gap-2 text-sm transition-colors"
        >
          <span className="text-accent text-lg leading-none">▸</span> Reel
        </Link>
        <h1 className="text-fg text-2xl font-semibold tracking-tight">
          {mode === "signin" ? "Sign in to Studio" : "Create your Studio account"}
        </h1>
        <p className="text-muted mt-1.5 text-sm">
          {mode === "signin"
            ? "Manage your channel, uploads, and playlists."
            : "One account per creator — your channel is set up automatically."}
        </p>

        <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-muted text-xs font-medium">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="bg-surface border-border focus:border-accent text-fg rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-muted text-xs font-medium">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              className="bg-surface border-border focus:border-accent text-fg rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors"
            />
          </label>

          {error && <p className="text-accent text-sm">{error}</p>}
          {notice && <p className="text-muted text-sm">{notice}</p>}

          <button
            type="submit"
            disabled={pending}
            className="bg-accent text-accent-fg mt-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {pending
              ? "Working…"
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
            setNotice(null);
          }}
          className="text-muted hover:text-fg mt-5 text-sm transition-colors"
        >
          {mode === "signin"
            ? "Need an account? Create one"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </main>
  );
}
