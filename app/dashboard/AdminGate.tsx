/*
 * DASHBOARD: AdminGate.tsx
 * PURPOSE: The door of the dashboard: one password (the organizers' shared Supabase account,
 *          see signInWithPassword in lib/admin.ts). The password is checked by Supabase, never stored
 *          in this code. Only accounts in the "admins" table can read the data (supabase/schema.sql).
 *          Then it shows the dashboard (Dashboard.tsx).
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Embers from "@/components/Embers";
import { supabase } from "@/lib/supabase";
import { checkIsOrganizer, signInWithPassword } from "@/lib/admin";
import Dashboard from "./Dashboard";
import Icon from "./icons";

type Screen = "loading" | "signedOut" | "notOrganizer" | "ready";

export default function AdminGate() {
  // No database connection (.env.local missing) → straight to the login screen, which explains it on submit.
  const [screen, setScreen] = useState<Screen>(supabase ? "loading" : "signedOut");
  const [userEmail, setUserEmail] = useState("");

  const refreshSession = useCallback(async () => {
    if (!supabase) return setScreen("signedOut");
    const { data } = await supabase.auth.getSession();
    const email = data.session?.user.email ?? "";
    setUserEmail(email);
    if (!email) return setScreen("signedOut");
    setScreen((await checkIsOrganizer()) ? "ready" : "notOrganizer");
  }, []);

  useEffect(() => {
    if (!supabase) return;
    // Runs once on load (an existing session opens the dashboard straight away), then on every login / logout.
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(refreshSession, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refreshSession]);

  async function signOut() {
    await supabase?.auth.signOut();
    setScreen("signedOut");
  }

  if (screen === "ready") return <Dashboard userEmail={userEmail} onSignOut={signOut} />;
  return <Login screen={screen} onSignOut={signOut} />;
}

function Login({ screen, onSignOut }: { screen: Screen; onSignOut: () => void }) {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const problem = await signInWithPassword(password);
    setSending(false);
    if (problem) {
      setError(problem);
      setPassword("");
    }
    // On success the session listener above opens the dashboard.
  }

  return (
    <div className="dash relative flex min-h-dvh flex-col overflow-hidden">
      {/* The hero's little flames, rising behind the page. */}
      <Embers className="pointer-events-none absolute inset-0 h-full w-full" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
        <Image src="/ignite-logo.svg" alt="Ignite" width={148} height={73} className="h-11 w-auto sm:h-12" priority />
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/55 transition-colors hover:text-white">
          <Icon name="arrowLeft" className="h-4 w-4" /> Back to the website
        </Link>
      </header>

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-2xl">
          <h1 className="display text-[clamp(4.5rem,18vw,9.5rem)] leading-[0.85] text-white">
            Admin
            <br />
            <span className="text-[#f5a83c]">only</span>
          </h1>

          {screen === "loading" ? (
            <p className="mt-12 text-white/55">Opening…</p>
          ) : screen === "notOrganizer" ? (
            <div className="mt-12">
              <p className="text-lg text-white/70">This account is not on the admins list.</p>
              <button type="button" onClick={onSignOut} className="dash-btn mt-5"><Icon name="logout" /> Log out</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-12 sm:mt-14">
              <label htmlFor="adminPassword" className="text-sm font-semibold text-white/60">Password</label>
              <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
                <div className="relative flex-1">
                  <input
                    id="adminPassword"
                    type={visible ? "text" : "password"}
                    required
                    autoFocus
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "login-error" : undefined}
                    className="w-full border-0 border-b-2 border-white/20 bg-transparent py-3 pr-12 text-2xl text-white caret-[#ff6a1f] outline-none transition-colors placeholder:text-white/25 focus:border-[#f5a83c] sm:text-3xl"
                  />
                  <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-pressed={visible}
                    className="absolute right-0 bottom-2 grid h-10 w-10 place-items-center rounded-lg text-white/45 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#f5a83c]"
                  >
                    <Icon name={visible ? "eyeOff" : "eye"} className="h-5 w-5" />
                  </button>
                </div>
                <button type="submit" disabled={sending || !password} className="dash-btn dash-btn--fill min-h-14 px-8 text-base sm:min-w-40">
                  {sending ? "Checking…" : "Enter"}
                </button>
              </div>
              {error && (
                <p id="login-error" role="alert" className="mt-4 flex items-center gap-2 text-sm text-[#ff9a88]">
                  <Icon name="alert" className="h-4 w-4 shrink-0" /> {error}
                </p>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
