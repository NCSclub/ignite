/*
 * COMPONENT: AdminDashboard
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: The organizers' page (/dashboard): log in with an email link, then manage the event:
 *          - numbers at the top (sign-ups, teams, solo, checked in, projects)
 *          - People: search, filter (team / solo / checked in), sort, one-click check-in,
 *            click a person to see everything, edit, add notes, move team, delete; add someone by hand
 *          - Teams: everyone grouped by team name, "3/4" size, who is checked in, their project
 *          - Projects: every submission with its links; delete a test/duplicate
 *          - Excel (CSV) download of what is on screen
 *          Same tools as the club's other event dashboards (Elevate, NCS Hack, Arena, Nexus).
 */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import ParticipantModal from "@/components/admin/ParticipantModal";
import {
  TEAM_MAX,
  checkIsOrganizer,
  deleteSubmission,
  downloadCsv,
  groupTeams,
  loadRegistrations,
  loadSubmissions,
  sendLoginLink,
  setCheckedIn,
  type RegistrationRow,
  type SubmissionRow,
  type Team,
} from "@/lib/admin";

type Screen = "loading" | "signedOut" | "notOrganizer" | "ready";
type Tab = "people" | "teams" | "projects";
type Filter = "all" | "team" | "solo" | "in" | "out";
type Sort = "new" | "old" | "name" | "university";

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
  const [tab, setTab] = useState<Tab>("people");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("new");
  // undefined = window closed, null = "Add participant", a row = that person's window.
  const [open, setOpen] = useState<RegistrationRow | null | undefined>(undefined);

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

  const teams = useMemo(() => groupTeams(registrations, submissions), [registrations, submissions]);
  const solo = registrations.filter((r) => !r.team_name?.trim()).length;
  const checkedIn = registrations.filter((r) => r.checked_in_at).length;
  const fullTeams = teams.filter((t) => t.people.length >= TEAM_MAX).length;
  const universities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registrations) {
      const key = r.university.trim().toUpperCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [registrations]);

  // One click at the door: the screen changes at once, and goes back if saving fails.
  async function toggleCheckIn(r: RegistrationRow) {
    const next = r.checked_in_at ? null : new Date().toISOString();
    setRegistrations((rows) => rows.map((x) => (x.id === r.id ? { ...x, checked_in_at: next } : x)));
    const problem = await setCheckedIn(r.id, Boolean(next));
    if (problem) {
      setError(problem);
      setRegistrations((rows) => rows.map((x) => (x.id === r.id ? { ...x, checked_in_at: r.checked_in_at } : x)));
    }
  }

  async function removeProject(s: SubmissionRow) {
    if (!window.confirm(`Delete the project "${s.project_title}" by ${s.team_name}? This can't be undone.`)) return;
    const problem = await deleteSubmission(s.id);
    if (problem) setError(problem);
    else reload();
  }

  const q = search.trim().toLowerCase();
  const matches = (parts: (string | null | undefined)[]) => !q || parts.join(" ").toLowerCase().includes(q);

  const shownPeople = registrations
    .filter((r) =>
      filter === "team" ? Boolean(r.team_name?.trim())
      : filter === "solo" ? !r.team_name?.trim()
      : filter === "in" ? Boolean(r.checked_in_at)
      : filter === "out" ? !r.checked_in_at
      : true,
    )
    .filter((r) => matches([r.full_name, r.email, r.phone, r.university, r.major, r.student_id, r.discord, r.team_name, r.team_members, r.notes]))
    .sort((a, b) =>
      sort === "old" ? a.created_at.localeCompare(b.created_at)
      : sort === "name" ? a.full_name.localeCompare(b.full_name)
      : sort === "university" ? a.university.localeCompare(b.university) || a.full_name.localeCompare(b.full_name)
      : b.created_at.localeCompare(a.created_at),
    );
  const shownTeams = teams.filter((t) => matches([t.name, ...t.people.map((p) => p.full_name), ...t.namedMembers]));
  const shownSubs = submissions.filter((s) => matches([s.team_name, s.lead_email, s.members, s.project_title]));

  function exportCsv() {
    if (tab === "people") {
      downloadCsv("ignite-participants.csv", shownPeople.map((r) => ({
        Name: r.full_name, Email: r.email, Phone: r.phone, University: r.university, "Student ID": r.student_id,
        Major: r.major, Year: r.year_of_study, Discord: r.discord ?? "", Team: r.team_name ?? "", Teammates: r.team_members ?? "",
        "Checked in": r.checked_in_at ? new Date(r.checked_in_at).toLocaleString("en-GB") : "", Registered: new Date(r.created_at).toLocaleString("en-GB"),
        Notes: r.notes ?? "",
      })));
    } else if (tab === "teams") {
      downloadCsv("ignite-teams.csv", shownTeams.map((t) => ({
        Team: t.name, Size: `${t.people.length}/${TEAM_MAX}`, Members: t.people.map((p) => p.full_name).join(", "),
        Emails: t.people.map((p) => p.email).join(", "), Phones: t.people.map((p) => p.phone).join(", "),
        "Checked in": t.people.filter((p) => p.checked_in_at).length, Project: t.project?.project_title ?? "",
      })));
    } else {
      downloadCsv("ignite-projects.csv", shownSubs.map((s) => ({
        Team: s.team_name, Project: s.project_title, Lead: s.lead_email, Members: s.members, Code: s.repo_url,
        Demo: s.demo_url ?? "", Slides: s.slides_url ?? "", Description: s.description, Sent: new Date(s.created_at).toLocaleString("en-GB"),
      })));
    }
  }

  const tabs: [Tab, string][] = [
    ["people", `People (${registrations.length})`],
    ["teams", `Teams (${teams.length})`],
    ["projects", `Projects (${submissions.length})`],
  ];
  const filters: [Filter, string][] = [
    ["all", "All"], ["team", "In a team"], ["solo", "Solo"], ["in", "Checked in"], ["out", "Not checked in"],
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-neutral-400">Logged in as <span className="text-white">{userEmail}</span></p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setOpen(null)} className={button}>+ Add participant</button>
          <button onClick={reload} disabled={loading} className={button}>{loading ? "Loading…" : "Refresh"}</button>
          <button onClick={onSignOut} className={button}>Log out</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Sign-ups" value={registrations.length} hint={universities.slice(0, 3).map(([u, n]) => `${u} (${n})`).join(" · ")} />
        <Stat label="Teams" value={teams.length} hint={`${fullTeams} full (${TEAM_MAX}/${TEAM_MAX})`} />
        <Stat label="Solo" value={solo} hint="No team yet" />
        <Stat label="Checked in" value={checkedIn} hint={`of ${registrations.length} sign-ups`} />
        <Stat label="Projects" value={submissions.length} hint={`of ${teams.length} teams`} />
      </div>

      {error && (
        <p role="alert" className="flex items-start justify-between gap-3 rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-red-300">
          {error}
          <button onClick={() => setError(null)} aria-label="Dismiss" className="text-xl leading-none">×</button>
        </p>
      )}

      <div className={`${card} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center gap-3">
          {tabs.map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-5 py-2 text-sm font-bold uppercase ${tab === t ? "bg-orange-600 text-white" : "border border-white/15 text-neutral-300 hover:border-orange-600"}`}
            >
              {label}
            </button>
          ))}
          <input
            type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, team…"
            aria-label="Search"
            className="ml-auto w-full rounded-full border border-white/15 bg-black/30 px-5 py-2 text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none sm:w-64"
          />
          <button onClick={exportCsv} className={button}>Download Excel</button>
        </div>

        {tab === "people" && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {filters.map(([f, label]) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase ${filter === f ? "bg-white text-black" : "border border-white/15 text-neutral-400 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-xs font-bold uppercase text-neutral-400">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-white focus:border-orange-500 focus:outline-none"
              >
                <option value="new">Newest first</option>
                <option value="old">Oldest first</option>
                <option value="name">Name A-Z</option>
                <option value="university">University</option>
              </select>
            </label>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          {tab === "people" && (
            <Table
              empty={registrations.length ? "Nobody matches." : "No sign-ups yet."}
              headers={["Check-in", "Name", "Phone", "University", "Year", "Major", "Team", "Registered"]}
              onRowClick={(i) => setOpen(shownPeople[i])}
              rows={shownPeople.map((r) => [
                <button
                  key="in"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCheckIn(r);
                  }}
                  aria-pressed={Boolean(r.checked_in_at)}
                  aria-label={`${r.checked_in_at ? "Undo check-in for" : "Check in"} ${r.full_name}`}
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${r.checked_in_at ? "bg-green-600/90 text-white" : "border border-white/20 text-neutral-400 hover:border-green-500 hover:text-green-400"}`}
                >
                  {r.checked_in_at ? "✓ In" : "Check in"}
                </button>,
                <span key="name" className="block">
                  <span className="font-bold text-white">{r.full_name}</span>
                  <span className="block text-xs text-neutral-500">{r.email}</span>
                </span>,
                r.phone, r.university, r.year_of_study, r.major,
                r.team_name ? <span key="team" className="font-bold text-orange-400">{r.team_name}</span> : <span key="team" className="text-neutral-500">Solo</span>,
                formatDate(r.created_at),
              ])}
            />
          )}

          {tab === "teams" && (
            shownTeams.length === 0 ? (
              <p className="py-10 text-center text-neutral-500">{teams.length ? "No team matches." : "No teams yet."}</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {shownTeams.map((t) => <TeamCard key={t.key} team={t} onPerson={setOpen} />)}
              </div>
            )
          )}

          {tab === "projects" && (
            <Table
              empty={submissions.length ? "No project matches." : "No projects submitted yet."}
              headers={["Sent", "Team", "Project", "Lead", "Members", "Links", "Description", ""]}
              rows={shownSubs.map((s) => [
                formatDate(s.created_at),
                <span key="t" className="font-bold text-orange-400">{s.team_name}</span>,
                <span key="p" className="font-bold text-white">{s.project_title}</span>,
                s.lead_email,
                <span key="m" className="block max-w-xs whitespace-normal">{s.members}</span>,
                <span key="links" className="flex flex-col gap-1">
                  <a href={s.repo_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Code</a>
                  {s.demo_url && <a href={s.demo_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Demo</a>}
                  {s.slides_url && <a href={s.slides_url} target="_blank" rel="noopener noreferrer" className="text-orange-500 underline">Slides</a>}
                </span>,
                <span key="desc" className="block max-w-xs whitespace-normal">{s.description}</span>,
                <button key="del" onClick={() => removeProject(s)} className="text-xs font-bold uppercase text-red-400 hover:text-red-300">
                  Delete
                </button>,
              ])}
            />
          )}
        </div>
      </div>

      {open !== undefined && (
        <ParticipantModal
          key={open?.id ?? "new"}
          person={open}
          teamNames={teams.map((t) => t.name)}
          onClose={() => setOpen(undefined)}
          onChanged={reload}
        />
      )}
    </div>
  );
}

/** One team: name, how full it is, who's in (and checked in), names written but not registered, project. */
function TeamCard({ team, onPerson }: { team: Team; onPerson: (p: RegistrationRow) => void }) {
  const size = team.people.length;
  // People write teammates loosely ("Sara K", "sara"): match on the first name. A full team needs no reminder.
  const firstName = (n: string) => n.trim().toLowerCase().split(/\s+/)[0];
  const registeredFirst = team.people.map((p) => firstName(p.full_name));
  const notRegistered =
    size >= TEAM_MAX ? [] : [...new Set(team.namedMembers.filter((n) => !registeredFirst.includes(firstName(n))))];
  const badge =
    size >= TEAM_MAX ? "bg-green-600/90 text-white"
    : size === 1 ? "bg-neutral-700 text-neutral-200"
    : "bg-orange-600/90 text-white";
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg font-black uppercase text-white">{team.name}</p>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${badge}`}>
          {size}/{TEAM_MAX}{size >= TEAM_MAX ? " full" : ""}
        </span>
      </div>
      <ul className="mt-3 space-y-1">
        {team.people.map((p) => (
          <li key={p.id}>
            <button onClick={() => onPerson(p)} className="flex w-full items-center gap-2 text-left text-sm text-neutral-200 hover:text-orange-400">
              <span className={`h-2 w-2 shrink-0 rounded-full ${p.checked_in_at ? "bg-green-500" : "bg-neutral-600"}`} title={p.checked_in_at ? "Checked in" : "Not checked in"} />
              {p.full_name}
              <span className="truncate text-xs text-neutral-500">{p.university}</span>
            </button>
          </li>
        ))}
      </ul>
      {notRegistered.length > 0 && (
        <p className="mt-3 text-xs text-amber-400/90">
          Named but not registered yet: {notRegistered.join(", ")}
        </p>
      )}
      <p className="mt-3 border-t border-white/10 pt-3 text-xs">
        {team.project ? (
          <>
            <span className="font-bold uppercase text-green-400">Project sent:</span>{" "}
            <a href={team.project.repo_url} target="_blank" rel="noopener noreferrer" className="text-white underline">
              {team.project.project_title}
            </a>
          </>
        ) : (
          <span className="uppercase text-neutral-500">No project yet</span>
        )}
      </p>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className={`${card} p-5 sm:p-6`}>
      <p className="text-xs font-bold uppercase tracking-wide text-neutral-400 sm:text-sm">{label}</p>
      <p className="mt-1 text-4xl font-black text-orange-500 sm:text-5xl">{value}</p>
      {hint && <p className="mt-2 truncate text-xs text-neutral-500" title={hint}>{hint}</p>}
    </div>
  );
}

function Table({
  headers,
  rows,
  empty,
  onRowClick,
}: {
  headers: string[];
  rows: React.ReactNode[][];
  empty: string;
  onRowClick?: (index: number) => void;
}) {
  if (rows.length === 0) return <p className="py-10 text-center text-neutral-500">{empty}</p>;
  return (
    <table className="w-full min-w-[800px] text-left text-sm">
      <thead>
        <tr className="border-b border-orange-700 text-xs uppercase tracking-wide text-orange-500">
          {headers.map((h, i) => <th key={i} className="px-3 py-3 font-bold">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, i) => (
          <tr
            key={i}
            onClick={onRowClick ? () => onRowClick(i) : undefined}
            className={`border-b border-white/5 align-top text-neutral-200 hover:bg-white/5 ${onRowClick ? "cursor-pointer" : ""}`}
          >
            {cells.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-3">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
