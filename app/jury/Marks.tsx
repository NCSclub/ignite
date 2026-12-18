import { useEffect, useState, type ComponentType } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Project } from "./Jury";

const criteria = [
  ["prototype", "UI/UX prototype", "figma_url", 3],
  ["bmc", "BMC", "bmc_url", 3],
  ["technical", "Technical file", "technical_url", 1],
  ["additional", "Additional files", "additional_url", 1],
  ["pitch", "Pitch", null, 12],
] as const;
const maximum = criteria.reduce((sum, criterion) => sum + criterion[3], 0);
type Key = typeof criteria[number][0];
type Scores = Record<Key, number | null>;
type Row = Scores & { submission_id: string; revision: number };
const blank: Scores = { prototype: null, bmc: null, technical: null, additional: null, pitch: null };

function total(scores: Scores) {
  let points = 0;
  for (const [key] of criteria) {
    const score = scores[key];
    points += score ?? 0;
  }
  return Math.round(points * 100) / 100;
}

const rankColors: Record<number, string> = {
  1: "bg-linear-to-br from-[#ffe99a] to-[#e9b635] text-[#492e00] ring-1 ring-amber-700/40",
  2: "bg-linear-to-br from-[#f6f8fc] to-[#b2becf] text-[#253042] ring-1 ring-slate-500/50",
  3: "bg-linear-to-br from-[#f6c098] to-[#cc8758] text-[#441d08] ring-1 ring-orange-900/40",
};

type Props = {
  active: boolean;
  client: SupabaseClient | null;
  projects: Project[];
  teams: Map<string, Project[]>;
  visible: Set<string>;
  Material: ComponentType<{ label: string; value: string; compact?: boolean }>;
};

export default function Marks({ active, client, projects, teams, visible, Material }: Props) {
  const [table, setTable] = useState(false);
  const [saved, setSaved] = useState<Record<string, Row>>({});
  const [drafts, setDrafts] = useState<Record<string, Row>>({});
  const [saving, setSaving] = useState("");
  const [status, setStatus] = useState("Loading marks…");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!active || !client) return;
    let ignore = false;
    async function read(db: SupabaseClient) {
      try {
        const result = await db.from("jury_scores_v2").select("submission_id,prototype,bmc,technical,additional,pitch,revision");
        if (result.error) throw result.error;
        if (!ignore) {
          setSaved(Object.fromEntries(result.data.map(row => [row.submission_id, row])));
          setStatus("");
        }
      } catch {
        if (!ignore) setStatus("Cannot load marks. Check the jury_scores_v2 setup in Supabase and refresh.");
      }
    }
    void read(client);
    return () => { ignore = true; };
  }, [active, client, projects]);

  const ranked = Array.from(teams, ([name, [project]]) => {
    const id = project.id;
    const stored = saved[id] ?? { ...blank, submission_id: id, revision: 0 };
    const row = project.additional_url ? stored : { ...stored, additional: 0 };
    return { name, project, row, points: total(row), complete: criteria.every(([key]) => row[key] != null) };
  }).sort((a, b) => Number(b.complete) - Number(a.complete) || b.points - a.points)
    .map((team, index, sorted) => ({
      ...team,
      rank: team.complete ? sorted.findIndex(t => t.points === team.points) + 1 : index + 1,
    }));

  function discard(id: string) {
    setDrafts(current => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setError("");
  }

  async function save(row: Row) {
    const id = row.submission_id;
    setError("");
    if (criteria.some(([key, , , max]) => {
      const value = row[key] ?? 0;
      return value < 0 || value > max || !Number.isInteger(value * 4);
    })) {
      setError("Enter scores in quarter points up to each displayed maximum.");
      return;
    }
    setSaving(id);
    const next = { ...row, revision: row.revision + 1 };
    try {
      if (!client) throw new Error();
      const db = client.from("jury_scores_v2");
      const request = row.revision
        ? db.update(next).eq("submission_id", id).eq("revision", row.revision)
        : db.insert(next);
      const result = await request.select("submission_id").maybeSingle();
      if (result.error || !result.data) throw new Error();
      setSaved(current => ({ ...current, [id]: next }));
      discard(id);
    } catch {
      setError("Could not save. Another reviewer may have changed the marks. Refresh, then discard your draft to see the saved scores.");
    } finally {
      setSaving("");
    }
  }

  const shown = ranked.filter(team => visible.has(team.name));
  return (
    <>
      {!status && (
        <section aria-label="Top three" className="mb-7">
          <h2 className="mb-3 text-xl font-bold">Top three</h2>
          <div className="grid gap-3 md:grid-cols-3" aria-live="polite">
            {[1, 2, 3].map(place => {
              const leaders = ranked.filter(team => team.complete && team.rank === place);
              return (
                <div key={place} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-neutral-900 p-4">
                  <span className={"grid size-12 shrink-0 place-items-center rounded-xl text-xl font-black " + rankColors[place]}>
                    #{place}
                  </span>
                  <div className="min-w-0">
                    {leaders.length ? <>
                      <p className="text-lg leading-tight font-bold wrap-anywhere">
                        {leaders.map(team => team.project.team_name).join(" ? ")}
                      </p>
                      <p className="mt-1 text-sm text-neutral-300 tabular-nums">{leaders[0].points} / {maximum}</p>
                    </> : <p className="text-sm text-neutral-400">
                      {ranked[place - 1]?.complete ? "Shared place above" : "Awaiting scores"}
                    </p>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-bold">{ranked.filter(t => t.complete).length} of {teams.size} teams fully scored</p>
          <p className="text-sm text-neutral-400">Totals update as you type. Rankings change when you click Save marks. Only complete scores qualify for the top three.</p>
        </div>
        <div className="flex rounded-xl border border-white/15 bg-neutral-900 p-1">
          {["Cards", "Table"].map((view, i) => (
            <button key={view} aria-pressed={table === Boolean(i)} onClick={() => setTable(Boolean(i))}
              className="cursor-pointer rounded-lg px-5 py-2 font-semibold aria-pressed:bg-stone-200 aria-pressed:text-black">{view}</button>
          ))}
        </div>
      </div>
      {error && <p role="alert" className="mb-4 text-red-300">{error}</p>}
      {status ? <p role="status">{status}</p> : !shown.length ? <p>No teams to display.</p> : (
        <div className={table ? "overflow-x-auto rounded-2xl" : "grid items-start gap-5 md:grid-cols-2"}>
          <div role={table ? "table" : undefined} aria-label={table ? "Team marks" : undefined}
            className={table ? "min-w-[1280px] bg-stone-200 text-black" : "contents"}>
            {table && <div role="row" className="grid grid-cols-[1.3fr_repeat(6,1fr)_1fr] bg-stone-300">
              {["Rank / Team", ...criteria.map(([, label]) => label), "Presentation", "Total"].map(title =>
                <div key={title} role="columnheader" className="p-4 font-bold">{title}</div>)}
            </div>}
            {shown.map(({ project, row: savedRow, rank }) => {
              const id = project.id;
              const row = drafts[id] ?? savedRow;
              const points = total(row);
              const complete = criteria.every(([key]) => row[key] != null);
              const cell = table ? "cell" : undefined;
              return (
                <div key={id} role={table ? "row" : "article"}
                  className={table ? "grid grid-cols-[1.3fr_repeat(6,1fr)_1fr] items-center border-t border-black/15 py-4" :
                    "min-w-0 rounded-3xl bg-linear-to-br from-[#efefed] via-[#dededc] to-[#c5c5c4] p-5 text-black sm:p-6"}>
                  <div role={cell} className={table ? "px-4" : "mb-4 flex items-center gap-4 border-b border-black/15 pb-4"}>
                    <span className={"inline-block rounded-lg px-3 py-1 font-mono text-sm font-bold " +
                      (rankColors[rank] ?? "bg-neutral-900 text-white")}>#{rank}</span>
                    <div className="min-w-0 wrap-anywhere">
                      <h2 className="text-xl font-black tracking-tight">{project.team_name}</h2>
                      <p className="text-sm text-neutral-700">{project.theme}</p>
                    </div>
                  </div>
                  {criteria.map(([key, label, url, max]) => (
                    <div role={cell} key={key} className={table ? "min-w-0 px-2" : "flex flex-wrap items-center justify-between gap-2 py-1.5"}>
                      <div className={table ? "mb-2 text-sm" : "min-w-0 flex-1"}>
                        {url ? <dl><Material label={label} value={project[url] || "Not submitted"} compact={table} /></dl> :
                          <span className="px-3 text-sm font-semibold">{table ? "On stage" : "Pitch on stage"}</span>}
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600">
                        <input type="number" min="0" max={max} step="0.25" title="Use increments of 0.25" inputMode="decimal" placeholder="–"
                          className="w-20 rounded-lg border border-black/20 invalid:border-red-600 bg-white/70 py-2 pl-2 text-center text-base font-bold text-black focus:outline-ignite"
                          aria-label={project.team_name + " " + label + " out of " + max} value={row[key] ?? ""}
                          disabled={saving === id || (key === "additional" && !project.additional_url)}
                          onBlur={event => {
                            if (event.currentTarget.validity.stepMismatch) event.currentTarget.reportValidity();
                          }}
                          onChange={event => {
                            const input = event.currentTarget;
                            if (input.validity.rangeOverflow || input.validity.rangeUnderflow) return;
                            const value = input.value === "" ? null : input.valueAsNumber;
                            setDrafts(current => ({ ...current, [id]: { ...row, [key]: value } }));
                          }} /> / {max}
                      </label>
                    </div>
                  ))}
                  {(table || project.presentation_url) && (
                    <div role={cell} className={table ? "min-w-0 px-2 text-sm" : "mt-3"}>
                      {project.presentation_url ? (
                        <dl><Material label="Presentation" value={project.presentation_url} compact={table} /></dl>
                      ) : <span className="text-neutral-600">None</span>}
                    </div>
                  )}
                  <div role={cell} className={table ? "px-3" : "mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/20 pt-4"}>
                    <p className="text-lg font-bold">{!table && "Total "}{points} / {maximum}</p>
                    {!complete && <span className="text-xs font-semibold text-neutral-600">Provisional</span>}
                    <div className="flex flex-wrap items-center gap-2">
                      {drafts[id] ? <>
                        <button disabled={!!saving} onClick={() => save(row)}
                          className="cursor-pointer rounded-lg bg-neutral-950 px-4 py-2 text-sm font-bold text-white hover:bg-neutral-700">
                          {saving === id ? "Saving…" : "Save marks"}
                        </button>
                        <button disabled={!!saving} className="cursor-pointer text-sm underline" onClick={() => discard(id)}>Discard</button>
                      </> : <span className="text-sm text-neutral-700">{saved[id] ? "Saved" : "Awaiting marks"}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
