/*
 * DASHBOARD: AdminGate.tsx
 * PURPOSE: The door of the dashboard: one password (the organizers' shared Supabase account,
 *          see signInWithPassword in lib/admin.ts). The password is checked by Supabase, never stored
 *          in this code. Only accounts in the "admins" table can read the data (supabase/schema.sql).
 *          Then it shows the dashboard (Dashboard.tsx).
 *
 *          The login is never remembered: leaving /dashboard (another page of the site, refresh, closing
 *          the tab) signs out, so coming back always asks for the password again.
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

type Screen = "signedOut" | "notOrganizer" | "ready";

/** Forgets the login in this browser (only here: other devices stay signed in). */
function forgetLogin() {
  return supabase?.auth.signOut({ scope: "local" });
}

export default function AdminGate() {
  const [screen, setScreen] = useState<Screen>("signedOut");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    // Opening /dashboard: forget any login left from before, so the password is always asked.
    forgetLogin();
    // Closing the tab / refreshing / leaving the site.
    window.addEventListener("pagehide", forgetLogin);
    return () => {
      window.removeEventListener("pagehide", forgetLogin);
      // Going to another page of the site (Home, Register…).
      forgetLogin();
    };
  }, []);

  /** Called by the login form once Supabase accepted the password. */
  const onSignedIn = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    setUserEmail(data.session?.user.email ?? "");
    setScreen((await checkIsOrganizer()) ? "ready" : "notOrganizer");
  }, []);

  async function signOut() {
    await supabase?.auth.signOut();
    setScreen("signedOut");
  }

  if (screen === "ready") return <Dashboard userEmail={userEmail} onSignOut={signOut} />;
  return <Login screen={screen} onSignOut={signOut} onSignedIn={onSignedIn} />;
}

function Login({ screen, onSignOut, onSignedIn }: { screen: Screen; onSignOut: () => void; onSignedIn: () => void }) {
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
      return;
    }
    onSignedIn();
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

          {screen === "notOrganizer" ? (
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
                {/* The button is a match: a cold outline until the password is typed, then it lights up. */}
                <button
                  type="submit"
                  disabled={sending || !password}
                  aria-label={sending ? "Checking the password" : "Ignite, enter the dashboard"}
                  className="ignite-btn"
                >
                  <svg className="ignite-btn__flame" viewBox="0 0 48 64" aria-hidden="true">
                    <defs>
                      <linearGradient id="ignite-flame-fill" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#e31b0e" />
                        <stop offset="55%" stopColor="#ff6a1f" />
                        <stop offset="100%" stopColor="#ffc25a" />
                      </linearGradient>
                    </defs>
                    {/* outer flame, then its yellow core (the same cartoon flame as the ones rising behind) */}
                    <path className="ignite-btn__outer" d="M27 3c2 9 9 14 12 22 4 10 1 21-7 27-5 4-11 6-17 4C7 53 3 45 4 37c1-6 5-10 8-14 1 5 4 8 7 9-2-9 1-18 8-29z" />
                    <path className="ignite-btn__core" d="M24 30c1 5 6 8 6 14 0 5-3 9-7 9s-7-3-7-7c0-4 3-6 4-9 1 3 2 4 4 4-1-4-1-7 0-11z" />
                  </svg>
                  <span className="ignite-btn__word display">{sending ? "Igniting…" : "Ignite"}</span>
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
