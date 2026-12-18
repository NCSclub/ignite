"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import Marks from "./Marks";
import styles from "./jury.module.css";

const email = "numidiacomputersociety+ignitejury@gmail.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const field = "w-full rounded-xl border border-white/20 bg-black/60 px-4 py-3 focus:outline-2 focus:outline-ignite";
const action = "cursor-pointer rounded-xl bg-ignite px-5 py-3 font-bold text-black hover:bg-orange-400 disabled:opacity-60";

export type Project = {
  id: string;
  submitted_at: string;
  jury_deleted?: boolean;
  team_name: string;
  theme: string;
  figma_url: string;
  bmc_url: string;
  technical_url: string | null;
  additional_url: string | null;
  presentation_url?: string | null;
};

function Material({ label, value, compact }: { label: string; value: string; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const file = /^[a-f0-9-]{36}\/(prototype|bmc|technical|additional|presentation)-[\w.-]+$/.test(value);
  const link = /^https?:\/\/\S+$/i.test(value) && URL.canParse(value);
  const style = "cursor-pointer text-left text-sm font-semibold text-[#a53b00] after:absolute after:inset-0 hover:underline disabled:opacity-60";

  async function download() {
    if (!client) return;
    setBusy(true);
    setFailed(false);
    try {
      const { data, error } = await client.storage.from("ignite-projects").download(value);
      if (error) throw error;
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(data);
      anchor.download = value.replace(/^[^/]+\/(prototype|bmc|technical|additional|presentation)-/, "");
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 60000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-black/10 bg-white/45 px-3.5 py-2.5 wrap-anywhere transition has-[a]:hover:border-orange-400 has-[button]:hover:border-orange-400 focus-within:ring-2 focus-within:ring-ignite">
      <dt className={compact ? "sr-only" : "text-sm font-semibold text-black"}>{label}</dt>
      <dd>
        {file ? (
          <button className={style} disabled={busy} onClick={download}>
            {busy ? "Downloading…" : "Download ↓"}
          </button>
        ) : link ? (
          <a className={style} href={value} target="_blank" rel="noopener noreferrer">
            {new URL(value).hostname.replace(/^www\./, "")} ↗
          </a>
        ) : <span className="whitespace-pre-wrap">{value}</span>}
        {failed && <p role="alert" className="text-red-800">Download failed. Try signing in again.</p>}
      </dd>
    </div>
  );
}

// Keep jury sessions in memory and separate from organizer sign-in.
const client = url && key ? createClient(url, key, {
  auth: { persistSession: false, detectSessionInUrl: false, storageKey: "ignite-jury" },
}) : null;

export default function Jury() {
  const [marks, setMarks] = useState(false);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setConfirmId(null);
    if (!client) return setError("Supabase is unavailable.");
    setError("");
    setBusy(true);
    try {
      if (event) {
        const password = String(new FormData(event.currentTarget).get("password"));
        const login = await client.auth.signInWithPassword({ email, password });
        if (login.error) return setError("Sign-in failed. Check the jury password and try again.");
        if (event.target instanceof HTMLFormElement) event.target.reset();
      }
      const rows: Project[] = [];
      for (;;) {
        const { data, error } = await client.from("ideathon_submissions")
          .select("*")
          .order("submitted_at", { ascending: false }).order("id")
          .range(rows.length, rows.length + 99);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 100) break;
      }
      setProjects(rows);
    } catch {
      setError("Could not load submissions. Check your connection and jury permissions.");
    } finally {
      setBusy(false);
    }
  }

  async function changeVisibility(project: Project, remove: boolean) {
    setConfirmId(null);
    setBusy(true);
    setError("");
    try {
      if (!client) throw new Error();
      const result = await client.from("ideathon_submissions")
        .update({ jury_deleted: remove }).eq("id", project.id)
        .eq("jury_deleted", !remove).select("id").single();
      if (result.error) throw result.error;
      setProjects(current => current?.map(p =>
        p.id === project.id ? { ...p, jury_deleted: remove } : p
      ) ?? null);
    } catch {
      setError("Could not update the submission. Refresh and check the jury deletion permissions in Supabase.");
    } finally {
      setBusy(false);
    }
  }

  const deleted = projects?.filter(p => p.jury_deleted) ?? [];
  // The query returns newest first, so each group's first entry is its latest.
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  // Only merge known spellings, since similar names can belong to separate teams.
  const teamKey = (value: string) => {
    const key = normalize(value);
    return key === "peaakook" ? "peakook" : key;
  };
  const teams = new Map<string, Project[]>();
  for (const project of projects ?? []) {
    if (project.jury_deleted) continue;
    const key = teamKey(project.team_name);
    const group = teams.get(key);
    if (group) group.push(project);
    else teams.set(key, [project]);
  }
  const search = normalize(query);
  const visible = Array.from(teams).filter(([name, entries]) =>
    name.includes(teamKey(query)) || entries.some(entry => normalize(entry.team_name).includes(search) || normalize(entry.theme).includes(search))
  ).sort((a, b) => a[1].length - b[1].length);

  return (
    <section className={styles.page}>
      <div className={projects ? "mx-auto max-w-6xl" : "mx-auto max-w-md pt-[10vh]"}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
          <div className="min-w-0">
            <p className="mb-3 font-mono text-sm tracking-widest text-orange-400">IGNITE 2026 / JURY</p>
        <h1 className="text-[clamp(1.8rem,7.5vw,4rem)] leading-none font-black tracking-tighter uppercase">
          {projects ? marks ? "Marks" : "Submissions" : "Jury access"}<span className="text-ignite">.</span>
        </h1>
            {projects && <p className="mt-4 text-neutral-300">{teams.size} of 22 teams submitted</p>}
            {projects && <progress className={styles.progress} aria-label="Teams submitted" value={teams.size} max={22} />}
          </div>
          {projects && (
            <dl className="grid w-full max-w-[324px] shrink-0 grid-cols-2 gap-4">
              <div className="flex aspect-square flex-col justify-between rounded-3xl border border-white/15 bg-neutral-900 p-4 sm:p-5">
                <dt className="text-sm font-semibold text-neutral-300">Total teams</dt>
                <dd className="text-5xl font-black tracking-tight sm:text-6xl">22</dd>
              </div>
              <div className="flex aspect-square flex-col justify-between rounded-3xl border border-orange-400/40 bg-linear-to-br from-orange-500/25 to-neutral-950 p-4 sm:p-5">
                <dt className="text-sm font-semibold text-orange-200">Total submissions</dt>
                <dd className="text-5xl font-black tracking-tight text-orange-400 sm:text-6xl">{teams.size}</dd>
              </div>
            </dl>
          )}
        </div>
        {error && <p role="alert" className="mb-4 text-red-300">{error}</p>}
        {!projects ? (
          <form onSubmit={load} className="space-y-5 rounded-3xl border border-white/15 bg-white/5 p-7">
            <label className="block font-semibold">Jury password
              <input type="password" name="password" required autoComplete="current-password"
                className={field + " mt-3"} placeholder="Enter password" />
            </label>
            <button disabled={busy} className={action + " w-full"}>{busy ? "Signing in…" : "View submissions →"}</button>
          </form>
        ) : (
          <>
            <div className="mb-5 flex gap-6 border-b border-white/15">
              {["Submissions", "Marks"].map((label, i) => (
                <button key={label} aria-pressed={marks === Boolean(i)} onClick={() => { setConfirmId(null); setMarks(Boolean(i)); }}
                  className="cursor-pointer border-b-2 border-transparent pb-3 text-lg font-bold text-neutral-400 aria-pressed:border-ignite aria-pressed:text-white">
                  {label}
                </button>
              ))}
            </div>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <input type="search" className={field + " sm:flex-1"} placeholder="Search by team or theme"
                aria-label="Search by team or theme" value={query} onChange={e => { setConfirmId(null); setQuery(e.target.value); }} />
              <button disabled={busy} className={action} onClick={() => load()}>{busy ? "Refreshing…" : "Refresh"}</button>
              <button disabled={busy} className="cursor-pointer px-4 hover:underline" onClick={() => {
                setConfirmId(null);
                setMarks(false);
                setProjects(null);
                setQuery("");
                setError("");
                void client?.auth.signOut({ scope: "local" });
              }}>Sign out</button>
            </div>
            <div hidden={!marks}>
              <Marks active={marks} client={client} projects={projects}
                teams={teams} visible={new Set(visible.map(([name]) => name))} Material={Material} />
            </div>
            {!marks && <>
            {deleted.length > 0 && (
              <details className="mb-5 rounded-xl border border-white/15 bg-neutral-900 px-4 py-3">
                <summary className="cursor-pointer font-semibold">Deleted submissions ({deleted.length})</summary>
                {deleted.map(p => (
                  <div key={p.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <span className="wrap-anywhere">{p.team_name} ? {p.theme} ? {new Date(p.submitted_at).toLocaleString("en-GB")}</span>
                    <button disabled={busy} className="cursor-pointer font-semibold text-orange-400 hover:underline"
                      onClick={() => changeVisibility(p, false)}>Restore</button>
                  </div>
                ))}
              </details>
            )}
            <p className="mb-4 text-neutral-400" role="status">
              {!teams.size ? "No submissions yet." : !visible.length ? "No teams match your search." :
                `Showing ${visible.length} of ${teams.size} teams · Multiple submissions last`}
            </p>
            <div className="grid items-start gap-5 md:grid-cols-2 xl:gap-7">
              {visible.map(([name, entries]) => (
                <article key={name} className="min-w-0 overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-[#efefed] via-[#dededc] to-[#c5c5c4] text-black shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-7 sm:py-6">
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-neutral-900 font-mono text-lg font-bold text-neutral-100">
                      {entries[0].team_name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}
                    </span>
                    <h2 className="mr-auto min-w-0 flex-1 text-2xl font-extrabold tracking-tight wrap-anywhere xl:text-3xl">{entries[0].team_name}</h2>
                    <span className="rounded-full bg-black/8 px-3 py-1.5 text-xs font-medium text-neutral-800">{entries.length} {entries.length === 1 ? "submission" : "submissions"}</span>
                  </div>
                  {entries.map((p, index) => (
                    <section key={p.id} className="mx-5 border-t border-black/15 py-5 xl:mx-7">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold">Submission {entries.length - index}</h3>
                        {index === 0 && <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-100">Latest</span>}
                        <time className="text-xs text-neutral-700 tabular-nums lg:ml-auto" dateTime={p.submitted_at}>
                          {new Date(p.submitted_at).toLocaleString("en-GB", {
                            day: "numeric", month: "short", year: "numeric", hour: "2-digit",
                            minute: "2-digit", second: "2-digit", timeZoneName: "short",
                          })}
                        </time>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <p className="wrap-anywhere text-sm text-neutral-700">{p.theme}</p>
                        <button disabled={busy} aria-expanded={confirmId === p.id} onClick={() => setConfirmId(confirmId === p.id ? null : p.id)}
                          aria-label={"Delete " + p.team_name + " submission " + (entries.length - index)}
                          className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50">
                          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round">
                            <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
                          </svg>
                          Delete
                        </button>
                      </div>
                      {confirmId === p.id && (
                        <div role="group" aria-label="Confirm deletion"
                          onKeyDown={event => { if (event.key === "Escape") setConfirmId(null); }}
                          className="mt-3 rounded-xl border border-red-900/20 bg-[#fff5ef] p-4 text-sm text-neutral-900">
                          <p className="font-bold">Delete submission {entries.length - index} from {p.team_name}?</p>
                          <p className="mt-1 leading-relaxed text-neutral-700">
                            {entries.length === 1 ? "This removes the team from the rankings. " :
                              index === 0 ? "The previous attempt will count for grading. " : "The latest attempt will still count for grading. "}
                            All reviewers can restore it under Deleted submissions.
                          </p>
                          <div className="mt-3 flex flex-wrap justify-end gap-2">
                            <button type="button" onClick={() => setConfirmId(null)}
                              className="cursor-pointer rounded-lg border border-black/15 px-4 py-2 font-semibold hover:bg-black/5">Cancel</button>
                            <button type="button" disabled={busy} onClick={() => changeVisibility(p, true)}
                              className="cursor-pointer rounded-lg bg-red-800 px-4 py-2 font-semibold text-white hover:bg-red-900 disabled:opacity-50">Confirm delete</button>
                          </div>
                        </div>
                      )}
                      <dl className="mt-4 grid gap-2">
                        <Material label="UI/UX prototype" value={p.figma_url} />
                        <Material label="Business Model Canvas" value={p.bmc_url} />
                        <Material label="Technical file" value={p.technical_url || "Not submitted"} />
                        {p.additional_url && <Material label="Additional files" value={p.additional_url} />}
                        {p.presentation_url && <Material label="Previous presentation" value={p.presentation_url} />}
                      </dl>
                    </section>
                  ))}
                </article>
              ))}
            </div>
            </>}
          </>
        )}
      </div>
    </section>
  );
}

