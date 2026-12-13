/*
 * DASHBOARD: Dashboard.tsx
 * PURPOSE: The organizers' control center (after login, see AdminGate.tsx), laid out like the club's
 *          NCS Hack dashboard, in Ignite's colours:
 *          - stat cards: registrations, teams, checked in (with a progress bar), still solo
 *          - overnight stay: staying / not staying / no answer (click to filter, "View list" for the names)
 *          - one toolbar: search, school, ALL / TEAMS / SOLO, grid / list, CSV
 *          - tick people one by one (kept while you search / filter), then download only them
 *          - person cards (check in, flip "staying", edit, delete) or a list, team cards with Modify
 *          - the projects teams sent
 *          Check-in and staying change on screen at once and go back if saving fails.
 */
"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  TEAM_MAX,
  addRegistration,
  deleteRegistration,
  deleteSubmission,
  downloadCsv,
  loadRegistrations,
  loadSubmissions,
  setCheckedIn,
  setStaying,
  setTeamFor,
  updateRegistration,
  type RegistrationEdit,
  type RegistrationRow,
  type SubmissionRow,
} from "@/lib/admin";
import Icon, { type IconName } from "./icons";
import { ConfirmDelete, ModifyTeamModal, NewTeamModal, ParticipantForm, PeopleList } from "./Modals";

type Show = "all" | "teams" | "solo";
type View = "grid" | "list";
type NightFilter = "yes" | "no" | "unknown";

type TeamGroup = {
  key: string;
  name: string;
  members: RegistrationRow[];
  /** Names teammates typed on their forms who haven't registered yet. */
  missing: string[];
  /** How big the team says it is: registered + still missing. */
  declared: number;
  project: SubmissionRow | null;
};

const teamKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");
const stayOf = (r: RegistrationRow): NightFilter =>
  r.staying_overnight === true ? "yes" : r.staying_overnight === false ? "no" : "unknown";
const matchesNight = (r: RegistrationRow, f: NightFilter) => stayOf(r) === f;

/** One key per school, whatever the spelling: "ENSIA", "Ensia " and "ensia: the national higher school…"
 *  all become "ensia" (case, accents, punctuation and anything after ":" / " - " / "(" are ignored). */
const schoolHead = (university: string | null | undefined) => {
  const raw = (university ?? "").trim();
  return raw.split(/\s*[:(]\s*|\s+[-–—]\s+/)[0] || raw;
};
const schoolKey = (university: string | null | undefined) =>
  schoolHead(university)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** The overnight columns: label and colour of the count. */
const NIGHTS: { key: NightFilter; label: string; tone: string }[] = [
  { key: "yes", label: "Staying", tone: "#f5a83c" },
  { key: "no", label: "Not staying", tone: "#f4efe8" },
  { key: "unknown", label: "No answer", tone: "rgb(255 255 255 / 0.45)" },
];

/* ---- "Is this the same person?" for teammates' names typed by hand: four teammates spell each other
   four ways ("TOUAA Mohamed", "Mohamed Touaa"), so a name becomes a signature (no accents, no punctuation,
   words sorted). Long names also forgive a typo. ---- */
function nameSignature(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .sort()
    .join("");
}

/** Damerau–Levenshtein: a swapped pair of letters costs 1, not 2. */
function editDistance(a: string, b: string) {
  const rows: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

/** Same human? Short names must match exactly; from 10 letters one typo is forgiven, from 24 two. */
function sameName(a: string, b: string) {
  const left = nameSignature(a);
  const right = nameSignature(b);
  if (!left || !right) return false;
  if (left === right) return true;
  const length = Math.min(left.length, right.length);
  const budget = length < 10 ? 0 : Math.min(2, Math.max(1, Math.floor(length / 12)));
  return budget > 0 && editDistance(left, right) <= budget;
}

/** One person = one line of the CSV file. */
const csvRow = (r: RegistrationRow) => ({
  Name: r.full_name, Email: r.email, Phone: r.phone, University: r.university, "Student ID": r.student_id,
  Major: r.major, Year: r.year_of_study, Discord: r.discord ?? "", Team: r.team_name ?? "", Teammates: r.team_members ?? "",
  "Staying the night": r.staying_overnight === true ? "Yes" : r.staying_overnight === false ? "No" : "", "Checked in": r.checked_in_at ? new Date(r.checked_in_at).toLocaleString("en-GB") : "",
  Registered: new Date(r.created_at).toLocaleString("en-GB"), Notes: r.notes ?? "",
});

/** Groups people by team name (any capitals / spaces) and works out who is still missing. */
function buildTeams(people: RegistrationRow[], submissions: SubmissionRow[]): TeamGroup[] {
  const byKey = new Map<string, TeamGroup>();
  for (const p of people) {
    if (!p.team_name?.trim()) continue;
    const key = teamKey(p.team_name);
    const team = byKey.get(key) ?? { key, name: p.team_name.trim(), members: [], missing: [], declared: 0, project: null };
    team.members.push(p);
    byKey.set(key, team);
  }
  for (const team of byKey.values()) {
    team.missing = team.members
      .flatMap((m) => (m.team_members ?? "").split(","))
      .map((n) => n.trim())
      .filter(Boolean)
      .reduce<string[]>((names, name) => {
        const known = team.members.some((m) => sameName(m.full_name, name)) || names.some((kept) => sameName(kept, name));
        return known ? names : [...names, name];
      }, []);
    team.declared = Math.min(TEAM_MAX, team.members.length + team.missing.length);
  }
  for (const s of submissions) {
    const team = byKey.get(teamKey(s.team_name));
    if (team) team.project = s;
  }
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export default function Dashboard({ userEmail, onSignOut }: { userEmail: string; onSignOut: () => void }) {
  const [people, setPeople] = useState<RegistrationRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [view, setView] = useState<View>("grid");
  const [night, setNight] = useState<NightFilter | null>(null);
  const [school, setSchool] = useState(""); // "" = every school
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set()); // ids ticked for download

  const [editing, setEditing] = useState<RegistrationRow | null | undefined>(undefined); // null = "Add participant"
  const [deleting, setDeleting] = useState<RegistrationRow | null>(null);
  const [listModal, setListModal] = useState<{ title: string; people: RegistrationRow[] } | null>(null);
  const [modifying, setModifying] = useState<string | null>(null); // team key
  const [buildingTeam, setBuildingTeam] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [regs, subs] = await Promise.all([loadRegistrations(), loadSubmissions()]);
      setPeople(regs);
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

  /* ------------------------------------------------------------ numbers */
  const teams = useMemo(() => buildTeams(people, submissions), [people, submissions]);
  const teamByKey = useMemo(() => new Map(teams.map((t) => [t.key, t])), [teams]);
  const solos = useMemo(() => people.filter((p) => !p.team_name?.trim()), [people]);
  const checkedIn = people.filter((p) => p.checked_in_at).length;
  const arrived = people.length ? Math.round((checkedIn / people.length) * 100) : 0;
  const nightPeople = (f: NightFilter) => people.filter((p) => matchesNight(p, f));
  // Schools, biggest first. People type the name by hand, so spellings of one school are grouped.
  const schools = useMemo(() => {
    const groups = new Map<string, { names: Map<string, number>; count: number }>();
    for (const p of people) {
      const key = schoolKey(p.university);
      if (!key) continue;
      const g = groups.get(key) ?? { names: new Map(), count: 0 };
      const shown = schoolHead(p.university);
      g.names.set(shown, (g.names.get(shown) ?? 0) + 1);
      g.count++;
      groups.set(key, g);
    }
    return [...groups.entries()]
      .map(([key, g]) => ({
        key,
        // the shortest of the most common spellings reads best
        label: [...g.names.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0][0],
        count: g.count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [people]);
  const schoolLabel = schools.find((s) => s.key === school)?.label;

  /* ------------------------------------------------------------ what's on screen */
  const needle = query.trim().toLowerCase();
  const search = (r: RegistrationRow) =>
    !needle ||
    [r.full_name, r.email, r.phone, r.team_name, r.university, r.major, r.student_id, r.discord, r.notes]
      .some((v) => v?.toLowerCase().includes(needle));

  const visiblePeople = people.filter(
    (p) =>
      (show !== "solo" || !p.team_name?.trim()) &&
      (night === null || matchesNight(p, night)) &&
      (!school || schoolKey(p.university) === school) &&
      search(p),
  );
  const visibleTeams =
    show === "teams"
      ? teams
          .map((t) => ({ ...t, members: t.members.filter((m) => visiblePeople.includes(m)) }))
          .filter((t) => t.members.length > 0 || (!needle && !night && !school))
      : [];

  const filtered = Boolean(needle || night || school || show === "solo");

  /* ------------------------------------------------------------ ticked people */
  // Read from `people`, so someone deleted meanwhile drops out by themselves.
  const pickedPeople = people.filter((p) => picked.has(p.id));
  const shownPeople = show === "teams" ? visibleTeams.flatMap((t) => t.members) : visiblePeople;
  const allShownPicked = shownPeople.length > 0 && shownPeople.every((p) => picked.has(p.id));
  const pick = (rows: RegistrationRow[], on: boolean) =>
    setPicked((before) => {
      const next = new Set(before);
      for (const p of rows) {
        if (on) next.add(p.id);
        else next.delete(p.id);
      }
      return next;
    });
  const togglePick = (p: RegistrationRow) => pick([p], !picked.has(p.id));

  /* ------------------------------------------------------------ actions */
  async function run(work: () => Promise<string | null>, after?: () => void) {
    setBusy(true);
    const problem = await work();
    setBusy(false);
    if (problem) return setError(problem);
    after?.();
    reload();
  }

  /** Changes one person on screen at once, then saves; puts it back if saving fails. */
  async function optimistic(person: RegistrationRow, change: Partial<RegistrationRow>, save: () => Promise<string | null>) {
    setPeople((rows) => rows.map((r) => (r.id === person.id ? { ...r, ...change } : r)));
    const problem = await save();
    if (problem) {
      setError(problem);
      setPeople((rows) => rows.map((r) => (r.id === person.id ? person : r)));
    }
  }

  const toggleCheckIn = (p: RegistrationRow) =>
    optimistic(p, { checked_in_at: p.checked_in_at ? null : new Date().toISOString() }, () => setCheckedIn(p.id, !p.checked_in_at));
  const toggleStaying = (p: RegistrationRow) => {
    const next = p.staying_overnight !== true;
    return optimistic(p, { staying_overnight: next }, () => setStaying(p.id, next));
  };

  function save(edit: RegistrationEdit) {
    const target = editing;
    run(() => (target ? updateRegistration(target.id, edit) : addRegistration(edit)), () => setEditing(undefined));
  }

  /** Modify team → Save: rename, take people out, add solo people, in that order. */
  function saveTeam(team: TeamGroup, newName: string, removeIds: string[], addIds: string[]) {
    const keepIds = team.members.map((m) => m.id).filter((id) => !removeIds.includes(id));
    run(async () => {
      if (removeIds.length) {
        const problem = await setTeamFor(removeIds, null);
        if (problem) return problem;
      }
      if (newName !== team.name && keepIds.length) {
        const problem = await setTeamFor(keepIds, newName);
        if (problem) return problem;
      }
      return addIds.length ? setTeamFor(addIds, newName) : null;
    }, () => setModifying(null));
  }


  function exportCsv() {
    if (show === "teams") {
      downloadCsv("ignite-teams.csv", visibleTeams.map((t) => ({
        Team: t.name,
        Registered: `${t.members.length}/${t.declared}`,
        Members: t.members.map((m) => m.full_name).join(", "),
        Emails: t.members.map((m) => m.email).join(", "),
        Phones: t.members.map((m) => m.phone).join(", "),
        "Still to register": t.missing.join(", "),
        "Checked in": t.members.filter((m) => m.checked_in_at).length,
        Staying: t.members.filter((m) => m.staying_overnight).length,
        Project: t.project?.project_title ?? "",
      })));
    } else {
      downloadCsv("ignite-participants.csv", visiblePeople.map(csvRow));
    }
  }

  const modifyingTeam = modifying ? teamByKey.get(modifying) : undefined;
  const nightColumns = NIGHTS.filter((n) => n.key !== "unknown" || nightPeople("unknown").length > 0);

  return (
    <div className="dash">
      <div className="mx-auto max-w-330 px-4 pt-8 pb-20 sm:px-8">
        {/* ------------------------------------------------ header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Image src="/ignite-logo.svg" alt="Ignite" width={148} height={73} className="h-12 w-auto sm:h-14" priority />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-white/45 md:inline">{userEmail}</span>
            <button type="button" onClick={onSignOut} className="dash-btn dash-btn--sm"><Icon name="logout" /> Log out</button>
          </div>
        </header>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <h1 className="display text-5xl text-white sm:text-7xl">Dashboard</h1>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={reload} disabled={loading} className="dash-btn">
              <Icon name="refresh" /> {loading ? "Refreshing…" : "Refresh"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="dash-btn dash-btn--fill">
              <Icon name="plus" /> Add participant
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#e31b0e]/40 bg-[#e31b0e]/10 px-4 py-3 text-sm text-[#ffb4a6]">
            <span className="flex items-center gap-2"><Icon name="alert" className="h-4 w-4 shrink-0" /> {error}</span>
            <button type="button" onClick={() => setError(null)} aria-label="Dismiss" className="dash-btn dash-btn--sm dash-btn--icon w-9!"><Icon name="x" /></button>
          </p>
        )}

        {/* ------------------------------------------------ stat cards */}
        <section aria-label="Summary" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon="users" label="Registrations" value={people.length} tone="#f5a83c" glow="rgb(245 200 124 / 0.35)" />
          <Stat icon="flag" label="Teams" value={teams.length} tone="#ff8a3c" glow="rgb(255 138 60 / 0.35)" />
          <Stat icon="checkCircle" label="Checked in" value={checkedIn} tone="#4ade80" glow="rgb(74 222 128 / 0.25)">
            <div className="dash-progress mt-4" aria-label={`${arrived}% arrived`}><span style={{ width: `${arrived}%` }} /></div>
          </Stat>
          <Stat icon="user" label="Still solo" value={solos.length} tone="#ff5a3c" glow="rgb(227 27 14 / 0.35)" />
        </section>

        {/* ------------------------------------------------ overnight stay */}
        <section aria-labelledby="stay-title" className="dash-card mt-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="stay-title" className="display flex items-center gap-2 text-2xl text-white">
              <Icon name="moon" className="h-6 w-6 text-[#f5a83c]" /> Overnight stay
            </h2>
            {night && (
              <button type="button" className="dash-btn dash-btn--sm" onClick={() => setNight(null)}>
                <Icon name="x" /> Clear filter
              </button>
            )}
          </div>
          <div className={`mt-4 grid gap-3 sm:grid-cols-2 ${nightColumns.length > 2 ? "lg:grid-cols-3" : ""}`}>
            {nightColumns.map((n) => {
              const list = nightPeople(n.key);
              return (
                <div key={n.key} className="dash-night" data-active={night === n.key ? "" : undefined}>
                  <button
                    type="button"
                    className="dash-night__head"
                    aria-pressed={night === n.key}
                    title="Show only these people below"
                    onClick={() => {
                      setNight(night === n.key ? null : n.key);
                      if (show === "teams") setShow("all");
                    }}
                  >
                    <span className="dash-label-caps">{n.label}</span>
                    <span className="dash-count" style={{ "--tone": n.tone } as CSSProperties}>{list.length}</span>
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn--sm w-full"
                    disabled={!list.length}
                    onClick={() => setListModal({ title: n.label, people: list })}
                  >
                    View list
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ------------------------------------------------ toolbar */}
        <div className="dash-card mt-5 flex flex-wrap items-center gap-3 p-3">
          <label className="relative min-w-0 flex-1 basis-64">
            <span className="sr-only">Search</span>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, team…"
              className="field min-h-11 py-2 pl-11"
            />
          </label>
          <label className="relative min-w-0 flex-1 basis-56 sm:max-w-72">
            <span className="sr-only">School</span>
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className={`field min-h-11 cursor-pointer appearance-none truncate py-2 pr-10 [&>option]:bg-[#15110c] [&>option]:text-white ${school ? "border-[#f5a83c]/50! text-[#f5a83c]" : ""}`}
            >
              <option value="">All schools ({schools.length})</option>
              {schools.map((s) => (
                <option key={s.key} value={s.key}>{s.label} ({s.count})</option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-white/40">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </label>
          <div className="dash-seg" role="group" aria-label="Show">
            {(["all", "teams", "solo"] as Show[]).map((s) => (
              <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)}>{s}</button>
            ))}
          </div>
          {show !== "teams" && (
            <div className="dash-seg" role="group" aria-label="Layout">
              <button type="button" aria-pressed={view === "grid"} aria-label="Cards" onClick={() => setView("grid")}><Icon name="grid" /></button>
              <button type="button" aria-pressed={view === "list"} aria-label="List" onClick={() => setView("list")}><Icon name="list" /></button>
            </div>
          )}
          {show === "teams" && solos.length > 1 && (
            <button type="button" onClick={() => setBuildingTeam(true)} className="dash-btn"><Icon name="flag" /> New team</button>
          )}
          <button type="button" onClick={exportCsv} className="dash-btn"><Icon name="download" /> {filtered ? "Download shown" : "Download all"}</button>
        </div>

        {(night || school) && (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#f5a83c]">
            <span>
              Showing{" "}
              {[night && NIGHTS.find((n) => n.key === night)?.label.toLowerCase(), schoolLabel && `from ${schoolLabel}`]
                .filter(Boolean)
                .join(", ")}{" "}
              only: {show === "teams" ? `${visibleTeams.length} teams` : `${visiblePeople.length} people`}
            </span>
            {school && (
              <button type="button" onClick={() => setSchool("")} className="dash-btn dash-btn--sm">
                <Icon name="x" /> All schools
              </button>
            )}
          </p>
        )}

        {/* ------------------------------------------------ people / teams */}
        <div className="mt-5">
          {loading && !people.length ? (
            <p className="py-16 text-center text-white/45">Loading…</p>
          ) : show === "teams" ? (
            visibleTeams.length ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {visibleTeams.map((t) => (
                  <TeamCard
                    key={t.key}
                    team={t}
                    picked={picked}
                    onPick={togglePick}
                    onModify={() => setModifying(t.key)}
                    onCheckIn={toggleCheckIn}
                    onStaying={toggleStaying}
                    onEdit={setEditing}
                    onDelete={setDeleting}
                  />
                ))}
              </div>
            ) : (
              <Empty text={teams.length ? "No team matches." : "No teams yet."} />
            )
          ) : !visiblePeople.length ? (
            <Empty text={people.length ? "Nobody matches. Try another search or filter." : "No registrations yet. People appear here as soon as they register."} />
          ) : view === "list" ? (
            <ListTable rows={visiblePeople} picked={picked} allPicked={allShownPicked} onPick={togglePick} onPickAll={() => pick(visiblePeople, !allShownPicked)} onCheckIn={toggleCheckIn} onStaying={toggleStaying} onEdit={setEditing} onDelete={setDeleting} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visiblePeople.map((p) => (
                <PersonCard
                  key={p.id}
                  person={p}
                  picked={picked.has(p.id)}
                  onPick={() => togglePick(p)}
                  onCheckIn={() => toggleCheckIn(p)}
                  onStaying={() => toggleStaying(p)}
                  onEdit={() => setEditing(p)}
                  onDelete={() => setDeleting(p)}
                />
              ))}
            </div>
          )}

          {/* Stays at the bottom of the screen while scrolling through the people. */}
          {pickedPeople.length > 0 && (
            <div role="region" aria-label="Selected participants" className="dash-picked">
              <p aria-live="polite" className="mr-auto font-semibold text-white">{pickedPeople.length} selected</p>
              {!allShownPicked && shownPeople.length > 0 && (
                <button type="button" onClick={() => pick(shownPeople, true)} className="dash-btn dash-btn--sm">
                  Select all {filtered ? "shown" : ""} ({shownPeople.length})
                </button>
              )}
              <button type="button" onClick={() => setPicked(new Set())} className="dash-btn dash-btn--sm"><Icon name="x" /> Clear</button>
              <button
                type="button"
                onClick={() => downloadCsv("ignite-selected-participants.csv", pickedPeople.map(csvRow))}
                className="dash-btn dash-btn--sm dash-btn--fill"
              >
                <Icon name="download" /> Download selected
              </button>
            </div>
          )}
        </div>

        {/* ------------------------------------------------ projects */}
        <section aria-labelledby="projects-title" className="dash-card mt-10 p-5 sm:p-6">
          <h2 id="projects-title" className="display flex items-center gap-2 text-2xl text-white">
            <Icon name="folder" className="h-6 w-6 text-[#f5a83c]" /> Projects
            <span className="ml-2 text-base font-semibold normal-case text-white/40">{submissions.length}</span>
          </h2>
          {submissions.length === 0 ? (
            <p className="mt-3 text-white/50">No projects yet. Teams send them on the Submit page on the last day.</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {submissions.map((s) => (
                <article key={s.id} className="dash-member flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-lg font-bold text-white">{s.project_title}</p>
                      <p className="text-sm text-white/50"><span className="text-[#f5a83c]">{s.team_name}</span> · {s.lead_email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete the project "${s.project_title}" by ${s.team_name}? This can't be undone.`)) run(() => deleteSubmission(s.id));
                      }}
                      className="dash-btn dash-btn--sm dash-btn--danger"
                      aria-label={`Delete project ${s.project_title}`}
                    >
                      <Icon name="trash" />
                    </button>
                  </div>
                  <p className="text-sm text-white/70">{s.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {[["Code", s.repo_url], ["Demo", s.demo_url], ["Slides", s.slides_url]].map(([label, href]) =>
                      href ? (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="dash-btn dash-btn--sm"><Icon name="link" /> {label}</a>
                      ) : null,
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ------------------------------------------------ windows */}
      {editing !== undefined && (
        <ParticipantForm
          key={editing?.id ?? "new"}
          person={editing}
          teamNames={teams.map((t) => t.name)}
          busy={busy}
          onClose={() => setEditing(undefined)}
          onSave={save}
        />
      )}
      {deleting && (
        <ConfirmDelete
          person={deleting}
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => deleteRegistration(deleting.id), () => setDeleting(null))}
        />
      )}
      {listModal && <PeopleList title={listModal.title} people={listModal.people} onClose={() => setListModal(null)} />}
      {buildingTeam && (
        <NewTeamModal
          solos={solos}
          busy={busy}
          onClose={() => setBuildingTeam(false)}
          onCreate={(name, ids) => run(() => setTeamFor(ids, name), () => setBuildingTeam(false))}
        />
      )}
      {modifyingTeam && (
        <ModifyTeamModal
          key={modifyingTeam.key}
          name={modifyingTeam.name}
          members={modifyingTeam.members}
          declared={modifyingTeam.declared}
          solos={solos}
          busy={busy}
          onClose={() => setModifying(null)}
          onSave={(newName, removeIds, addIds) => saveTeam(modifyingTeam, newName, removeIds, addIds)}
        />
      )}
    </div>
  );
}

/* ====================================================================== pieces */

function Stat({
  icon,
  label,
  value,
  tone,
  glow,
  children,
}: {
  icon: IconName;
  label: string;
  value: number;
  tone: string;
  glow: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="dash-card dash-stat p-5" style={{ "--tone": tone, "--glow": glow } as CSSProperties}>
      <div className="flex items-center justify-between gap-3">
        <p className="dash-label-caps truncate">{label}</p>
        <span className="dash-icon"><Icon name={icon} /></span>
      </div>
      <p className="display mt-4 text-5xl text-white sm:text-6xl">{value}</p>
      {children && <div className="relative">{children}</div>}
    </article>
  );
}

/** Tick box: puts this person in the "Download selected" file. */
function PickBox({ person, checked, onChange }: { person: RegistrationRow; checked: boolean; onChange: () => void }) {
  return (
    <label className="dash-tick" title="Select for download">
      <input type="checkbox" checked={checked} onChange={onChange} aria-label={`Select ${person.full_name}`} />
    </label>
  );
}

function CheckInButton({ person, onClick }: { person: RegistrationRow; onClick: () => void }) {
  const inside = Boolean(person.checked_in_at);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={inside}
      aria-label={`${inside ? "Undo check-in for" : "Check in"} ${person.full_name}`}
      className={`dash-btn dash-btn--sm ${inside ? "dash-btn--in" : ""}`}
    >
      {inside ? <><Icon name="check" /> Checked in</> : "Check in"}
    </button>
  );
}

/** Staying the night: a badge you flip in one tap (organizers change it at the door). */
function StayingBadge({ person, onClick }: { person: RegistrationRow; onClick: () => void }) {
  const stay = stayOf(person);
  return (
    <button
      type="button"
      onClick={onClick}
      title="Tap to change"
      aria-label={`${person.full_name}: ${stay === "yes" ? "staying the night" : stay === "no" ? "not staying" : "no answer"}. Tap to change.`}
      className={`dash-badge cursor-pointer ${stay === "yes" ? "dash-badge--gold" : ""}`}
    >
      <Icon name={stay === "yes" ? "moon" : stay === "no" ? "home" : "help"} />
      {stay === "yes" ? "Staying" : stay === "no" ? "Not staying" : "Staying?"}
    </button>
  );
}

function PersonCard({
  person,
  picked,
  onPick,
  onCheckIn,
  onStaying,
  onEdit,
  onDelete,
}: {
  person: RegistrationRow;
  picked: boolean;
  onPick: () => void;
  onCheckIn: () => void;
  onStaying: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="dash-card flex flex-col gap-4 p-5" data-picked={picked ? "" : undefined}>
      <div className="flex items-start gap-4">
        <span className="dash-avatar">{person.full_name.charAt(0).toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-white">{person.full_name}</h3>
          <p className="truncate text-sm text-white/55">{person.email}</p>
          <p className="truncate text-xs text-white/40">{person.university} · {person.year_of_study} · {person.phone}</p>
        </div>
        <PickBox person={person} checked={picked} onChange={onPick} />
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="dash-badge">{person.team_name ? `Team: ${person.team_name}` : "Solo"}</span>
        <StayingBadge person={person} onClick={onStaying} />
      </div>
      {person.notes && <p className="rounded-xl bg-white/4 px-3 py-2 text-xs text-white/60">Note: {person.notes}</p>}
      <div className="mt-auto flex flex-wrap gap-2">
        <CheckInButton person={person} onClick={onCheckIn} />
        <button type="button" onClick={onEdit} className="dash-btn dash-btn--sm"><Icon name="pencil" /> Edit</button>
        <button type="button" onClick={onDelete} className="dash-btn dash-btn--sm dash-btn--danger"><Icon name="trash" /> Delete</button>
      </div>
    </article>
  );
}

function TeamCard({
  team,
  picked,
  onPick,
  onModify,
  onCheckIn,
  onStaying,
  onEdit,
  onDelete,
}: {
  team: TeamGroup;
  picked: ReadonlySet<string>;
  onPick: (p: RegistrationRow) => void;
  onModify: () => void;
  onCheckIn: (p: RegistrationRow) => void;
  onStaying: (p: RegistrationRow) => void;
  onEdit: (p: RegistrationRow) => void;
  onDelete: (p: RegistrationRow) => void;
}) {
  const registered = team.members.length;
  const present = team.members.filter((m) => m.checked_in_at).length;
  return (
    <article className="dash-card flex flex-col gap-4 p-5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="dash-label-caps">Team</p>
          <h3 className="display truncate text-3xl text-white">{team.name}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className={`dash-badge ${registered >= team.declared ? "dash-badge--good" : "dash-badge--warn"}`}>
              <Icon name="users" /> {registered}/{team.declared} members
            </span>
            <span className={`dash-badge ${present === registered && registered > 0 ? "dash-badge--good" : ""}`}>
              {present}/{registered} checked in
            </span>
            <span className="dash-badge dash-badge--gold">
              <Icon name="moon" /> {team.members.filter((m) => m.staying_overnight).length} staying
            </span>
          </div>
        </div>
        <button type="button" onClick={onModify} className="dash-btn dash-btn--sm shrink-0"><Icon name="pencil" /> Modify</button>
      </header>

      <div className="grid gap-3">
        {team.members.map((m) => (
          <div key={m.id} className="dash-member" data-picked={picked.has(m.id) ? "" : undefined}>
            <div className="flex items-start gap-3">
              <span className="dash-avatar dash-avatar--sm">{m.full_name.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-white">{m.full_name}</p>
                <p className="truncate text-sm text-white/60">{m.email}</p>
                <p className="truncate text-xs text-white/40">{m.student_id} · {m.university} · {m.year_of_study}</p>
                <div className="mt-2"><StayingBadge person={m} onClick={() => onStaying(m)} /></div>
              </div>
              <PickBox person={m} checked={picked.has(m.id)} onChange={() => onPick(m)} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <CheckInButton person={m} onClick={() => onCheckIn(m)} />
              <button type="button" onClick={() => onEdit(m)} className="dash-btn dash-btn--sm"><Icon name="pencil" /> Edit</button>
              <button type="button" onClick={() => onDelete(m)} className="dash-btn dash-btn--sm dash-btn--danger"><Icon name="trash" /> Delete</button>
            </div>
          </div>
        ))}
      </div>

      {team.missing.length > 0 && (
        <p className="flex items-start gap-2 rounded-xl border border-[#ff8c3c]/25 bg-[#ff8c3c]/[0.07] px-3 py-2 text-sm text-[#ffb070]">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Still to register: <span className="text-white/80">{team.missing.join(", ")}</span></span>
        </p>
      )}
      <p className="text-sm">
        {team.project ? (
          <a href={team.project.repo_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#4ade80] underline underline-offset-2">
            Project sent: {team.project.project_title}
          </a>
        ) : (
          <span className="text-white/40">No project yet</span>
        )}
      </p>
    </article>
  );
}

function ListTable({
  rows,
  picked,
  allPicked,
  onPick,
  onPickAll,
  onCheckIn,
  onStaying,
  onEdit,
  onDelete,
}: {
  rows: RegistrationRow[];
  picked: ReadonlySet<string>;
  allPicked: boolean;
  onPick: (p: RegistrationRow) => void;
  onPickAll: () => void;
  onCheckIn: (p: RegistrationRow) => void;
  onStaying: (p: RegistrationRow) => void;
  onEdit: (p: RegistrationRow) => void;
  onDelete: (p: RegistrationRow) => void;
}) {
  return (
    <div className="dash-card overflow-x-auto p-2">
      <table className="dash-table">
        <thead>
          <tr>
            <th className="w-10">
              <label className="dash-tick" title="Select everyone in this list">
                <input
                  type="checkbox"
                  checked={allPicked}
                  ref={(box) => {
                    // the "–" state: some people ticked, not all
                    if (box) box.indeterminate = !allPicked && rows.some((p) => picked.has(p.id));
                  }}
                  onChange={onPickAll}
                  aria-label="Select everyone in this list"
                />
              </label>
            </th>
            <th>Participant</th>
            <th>Contact</th>
            <th>Team</th>
            <th>Night</th>
            <th>Check-in</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} data-picked={picked.has(p.id) ? "" : undefined}>
              <td><PickBox person={p} checked={picked.has(p.id)} onChange={() => onPick(p)} /></td>
              <td>
                <div className="flex items-center gap-3">
                  <span className="dash-avatar dash-avatar--sm">{p.full_name.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0">
                    <strong className="block font-bold text-white">{p.full_name}</strong>
                    <small className="text-white/45">{p.university} · {p.year_of_study}</small>
                  </div>
                </div>
              </td>
              <td>
                <span className="block text-white/80">{p.email}</span>
                <small className="text-white/45">{p.phone}</small>
              </td>
              <td>{p.team_name ? <span className="font-semibold text-[#f5a83c]">{p.team_name}</span> : <span className="text-white/40">Solo</span>}</td>
              <td><StayingBadge person={p} onClick={() => onStaying(p)} /></td>
              <td><CheckInButton person={p} onClick={() => onCheckIn(p)} /></td>
              <td>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => onEdit(p)} aria-label={`Edit ${p.full_name}`} className="dash-btn dash-btn--sm"><Icon name="pencil" /></button>
                  <button type="button" onClick={() => onDelete(p)} aria-label={`Delete ${p.full_name}`} className="dash-btn dash-btn--sm dash-btn--danger"><Icon name="trash" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="dash-card px-6 py-14 text-center text-white/50">{text}</p>;
}
