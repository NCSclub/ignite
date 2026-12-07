/*
 * COMPONENT: AdminDashboard
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: The organizers' page (/dashboard): log in with an email link, then see every
 *          registration and project submission, search them, and download them as CSV (Excel).
 */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  checkIsOrganizer,
  downloadCsv,
  loadRegistrations,
  loadSubmissions,
  sendLoginLink,
  type RegistrationRow,
  type SubmissionRow,
} from "@/lib/admin";

type Screen = "loading" | "signedOut" | "notOrganizer" | "ready";
type Tab = "registrations" | "projects";

const card = "rounded-2xl border border-white/10 bg-linear-to-br from-[#222] via-[#1a1a1a] to-[#141414] shadow-[0_20px_80px_rgba(0,0,0,0.6)]";
const button = "rounded-full border border-orange-800 bg-[#2a1008] px-5 py-2 text-sm font-bold uppercase text-orange-500 hover:bg-[#3a160b] disabled:opacity-50";
const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default function AdminDashboard() {
  // No database connection (.env.local missing) → straight to the login box, which explains it.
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
    // Runs once on load (this also reads the login link's token from the URL), then on every login/logout.
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(refreshSession, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refreshSession]);

  async function signOut() {
    await supabase?.auth.signOut();
    setScreen("signedOut");
  }

  if (screen === "loading") return <p className="py-20 text-center text-neutral-400">Loading…</p>;
  if (screen === "signedOut") return <LoginBox />;
  if (screen === "notOrganizer") {
    return (
      <div className={`${card} mx-auto max-w-lg p-8 text-center`}>
        <p className="text-xl font-bold text-white">{userEmail} is not an organizer.</p>
        <p className="mt-2 text-neutral-400">Ask Fadi to add your email to the organizers list.</p>
        <button onClick={signOut} className={`${button} mt-6`}>Log out</button>
      </div>
    );
  }
  return <Dashboard userEmail={userEmail} onSignOut={signOut} />;
}

function LoginBox() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const problem = await sendLoginLink(email);
    setSending(false);
    if (problem) setError(problem);
    else setSent(true);
  }

  if (sent) {
    return (
      <div role="status" className={`${card} mx-auto max-w-lg p-8 text-center`}>
        <p className="text-2xl font-bold uppercase text-white">Check your inbox</p>
        <p className="mt-3 text-neutral-300">
          We sent a login link to <span className="text-orange-500">{email}</span>. Open it on this device to see the dashboard.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`${card} mx-auto max-w-lg p-8`}>
      <h2 className="text-2xl font-black uppercase text-orange-600">Organizers only</h2>
      <p className="mt-2 text-neutral-400">Enter your organizer email. You&apos;ll get a login link, no password needed.</p>
      <label htmlFor="adminEmail" className="mt-6 mb-2 ml-6 block font-extrabold uppercase text-white">Email :</label>
      <input
        id="adminEmail" type="email" required autoComplete="email" value={email}
        onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email"
        className="w-full rounded-full border border-[#6b3a26]/60 bg-linear-to-r from-[#3d2118] to-[#2b1711] px-6 py-4 text-white placeholder:uppercase placeholder:text-[#bfa79c] focus:border-orange-500 focus:outline-none"
      />
      {error && <p role="alert" className="mt-4 rounded-2xl border border-red-500/40 bg-red-950/60 p-3 text-red-300">{error}</p>}
      <div className="mt-6 flex justify-center">
        <button type="submit" disabled={sending} className={`${button} px-10 py-3 text-base`}>
          {sending ? "Sending…" : "Send login link"}
        </button>
      </div>
    </form>
  );
}

function Dashboard({ userEmail, onSignOut }: { userEmail: string; onSignOut: () => void }) {
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("registrations");
  const [search, setSearch] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [regs, subs] = await Promise.all([loadRegistrations(), loadSubmissions()]);
      setRegistrations(regs);
      setSubmissions(subs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the data.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(reload, 0);
    return () => clearTimeout(id);
  }, [reload]);

  const universities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registrations) {
      const key = r.university.trim().toUpperCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [registrations]);

  const q = search.trim().toLowerCase();
  const shownRegs = registrations.filter((r) =>
    !q || [r.full_name, r.email, r.phone, r.university, r.major, r.student_id, r.discord ?? "", r.team_name ?? "", r.team_members ?? ""].join(" ").toLowerCase().includes(q)
  );
  const shownSubs = submissions.filter((s) =>
    !q || [s.team_name, s.lead_email, s.members, s.project_title].join(" ").toLowerCase().includes(q)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-neutral-400">Logged in as <span className="text-white">{userEmail}</span></p>
        <div className="flex gap-3">
          <button onClick={reload} disabled={loading} className={button}>{loading ? "Loading…" : "Refresh"}</button>
          <button onClick={onSignOut} className={button}>Log out</button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Registrations" value={registrations.length} />
        <Stat label="Projects submitted" value={submissions.length} />
        <Stat label="Universities" value={universities.length} hint={universities.slice(0, 3).map(([u, n]) => `${u} (${n})`).join(" · ")} />
      </div>

      {error && <p role="alert" className="rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-red-300">{error}</p>}

      <div className={`${card} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center gap-3">
          {(["registrations", "projects"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-5 py-2 text-sm font-bold uppercase ${tab === t ? "bg-orange-600 text-white" : "border border-white/15 text-neutral-300 hover:border-orange-600"}`}
            >
              {t === "registrations" ? `Registrations (${registrations.length})` : `Projects (${submissions.length})`}
            </button>
          ))}
          <input
            type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…"
            aria-label="Search"
            className="ml-auto w-full rounded-full border border-white/15 bg-black/30 px-5 py-2 text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none sm:w-64"
          />
          <button
            onClick={() =>
              tab === "registrations"
                ? downloadCsv("ignite-registrations.csv", shownRegs)
                : downloadCsv("ignite-projects.csv", shownSubs)
            }
            className={button}
          >
            Download CSV
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          {tab === "registrations" ? (
            <Table
              empty="No registrations yet."
              headers={["Date", "Name", "Email", "Phone", "University", "Major", "Year", "Student ID", "Discord", "Team"]}
              rows={shownRegs.map((r) => [
                formatDate(r.created_at), r.full_name, r.email, r.phone, r.university, r.major, r.year_of_study, r.student_id, r.discord ?? "-",
                r.team_name ? (
                  <span key="team" className="block max-w-xs whitespace-normal">
                    <span className="font-bold text-white">{r.team_name}</span>
                    {r.team_members && <span className="block text-neutral-400">{r.team_members}</span>}
                  </span>
                ) : "-",
              ])}
            />
          ) : (
            <Table
              empty="No projects submitted yet."
              headers={["Date", "Team", "Project", "Lead", "Members", "Links", "Description"]}
              rows={shownSubs.map((s) => [
                formatDate(s.created_at),
                s.team_name,
                s.project_title,
                s.lead_email,
                s.members,
                <span key="links" className="flex flex-col gap-1">
                  <a href={s.repo_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Code</a>
                  {s.demo_url && <a href={s.demo_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Demo</a>}
                  {s.slides_url && <a href={s.slides_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Slides</a>}
                </span>,
                <span key="desc" className="block max-w-xs whitespace-normal">{s.description}</span>,
              ])}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className={`${card} p-6`}>
      <p className="text-sm font-bold uppercase tracking-wide text-neutral-400">{label}</p>
      <p className="mt-1 text-5xl font-black text-orange-500">{value}</p>
      {hint && <p className="mt-2 truncate text-xs text-neutral-500" title={hint}>{hint}</p>}
    </div>
  );
}

function Table({ headers, rows, empty }: { headers: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (rows.length === 0) return <p className="py-10 text-center text-neutral-500">{empty}</p>;
  return (
    <table className="w-full min-w-[800px] text-left text-sm">
      <thead>
        <tr className="border-b border-orange-700 text-xs uppercase tracking-wide text-orange-500">
          {headers.map((h) => <th key={h} className="px-3 py-3 font-bold">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, i) => (
          <tr key={i} className="border-b border-white/5 align-top text-neutral-200 hover:bg-white/5">
            {cells.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-3">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
