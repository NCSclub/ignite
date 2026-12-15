/*
 * DASHBOARD: Modals.tsx
 * PURPOSE: The dashboard's pop-up windows: add / edit a participant, confirm a delete,
 *          a head-count list, modify a team (rename, remove, add solo people), build a new team.
 *          Every window closes with Escape, the X, or a click outside it.
 */
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { anton } from "@/lib/fonts";
import { TEAM_MAX, type RegistrationEdit, type RegistrationRow } from "@/lib/admin";
import Icon from "./icons";

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="dash-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dash-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
        className={`dash-modal ${wide ? "max-w-3xl" : ""}`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="dash-modal-title" className="display text-3xl text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="dash-btn dash-btn--icon">
            <Icon name="x" />
          </button>
        </div>
        <div className="mt-6">{children}</div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- add / edit */

const FIELDS: { key: keyof RegistrationEdit; label: string; type?: string; required?: boolean; wide?: boolean }[] = [
  { key: "full_name", label: "Full name", required: true, wide: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "tel", required: true },
  { key: "discord", label: "Discord" },
  { key: "student_id", label: "Student ID", required: true },
  { key: "university", label: "University", required: true },
  { key: "year_of_study", label: "Year of study", required: true },
  { key: "major", label: "Major", required: true, wide: true },
  { key: "team_name", label: "Team name (empty = solo)" },
  { key: "team_members", label: "Teammates they wrote (max 3, commas)" },
];

const EMPTY: RegistrationEdit = {
  full_name: "", email: "", phone: "", university: "", student_id: "", major: "", year_of_study: "",
  discord: "", team_name: "", team_members: "", notes: "", staying_overnight: null,
};

export function ParticipantForm({
  person,
  teamNames,
  busy,
  onClose,
  onSave,
}: {
  person: RegistrationRow | null;
  teamNames: string[];
  busy: boolean;
  onClose: () => void;
  onSave: (edit: RegistrationEdit) => void;
}) {
  const [form, setForm] = useState<RegistrationEdit>(() =>
    person
      ? (Object.fromEntries(
          Object.keys(EMPTY).map((k) => [k, person[k as keyof RegistrationEdit] ?? (k === "staying_overnight" ? null : "")]),
        ) as RegistrationEdit)
      : EMPTY,
  );
  const set = (key: keyof RegistrationEdit, value: string | boolean | null) => setForm((f) => ({ ...f, [key]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Empty optional boxes are saved as "nothing" (null), not as an empty text.
    onSave({
      ...form,
      discord: form.discord?.trim() || null,
      team_name: form.team_name?.trim() || null,
      team_members: form.team_name?.trim() ? form.team_members?.trim() || null : null,
      notes: form.notes?.trim() || null,
    });
  }

  return (
    <Modal title={person ? "Edit participant" : "Add participant"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.key} className={f.wide ? "sm:col-span-2" : ""}>
            <span className="dash-label">{f.label}</span>
            <input
              type={f.type ?? "text"}
              required={f.required}
              list={f.key === "team_name" ? "dash-team-names" : undefined}
              value={(form[f.key] as string | null) ?? ""}
              onChange={(e) => set(f.key, e.target.value)}
              className="field"
            />
          </label>
        ))}
        <datalist id="dash-team-names">
          {teamNames.map((t) => <option key={t} value={t} />)}
        </datalist>

        <label className="sm:col-span-2">
          <span className="dash-label">Staying the night</span>
          <select
            value={form.staying_overnight === true ? "yes" : form.staying_overnight === false ? "no" : ""}
            onChange={(e) => set("staying_overnight", e.target.value === "yes" ? true : e.target.value === "no" ? false : null)}
            className="field cursor-pointer [&>option]:bg-[#15110c]"
          >
            <option value="">No answer</option>
            <option value="yes">Staying</option>
            <option value="no">Not staying</option>
          </select>
        </label>

        <label className="sm:col-span-2">
          <span className="dash-label">Private notes (organizers only)</span>
          <textarea
            rows={3}
            maxLength={1000}
            value={form.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
            className="field"
          />
        </label>

        <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className="dash-btn flex-1 sm:flex-none">Cancel</button>
          <button type="submit" disabled={busy} className="dash-btn dash-btn--fill">
            {busy ? "Saving…" : person ? "Save changes" : "Add participant"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------- delete */

export function ConfirmDelete({
  person,
  busy,
  onClose,
  onConfirm,
}: {
  person: RegistrationRow;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal title="Delete registration?" onClose={onClose}>
      <p className="text-white/70">
        This permanently removes <strong className="text-white">{person.full_name}</strong>
        {person.team_name ? <> from team <strong className="text-white">{person.team_name}</strong></> : null}. It can&apos;t be undone.
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} className="dash-btn flex-1 sm:flex-none">Cancel</button>
        <button type="button" disabled={busy} onClick={onConfirm} className="dash-btn dash-btn--danger">
          <Icon name="trash" /> Delete
        </button>
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- head count */

export function PeopleList({ title, people, onClose }: { title: string; people: RegistrationRow[]; onClose: () => void }) {
  return (
    <Modal
     
      title={
        <>
          {title} <span className={`${anton.className} ml-1 text-[#f5a83c]`}>{people.length}</span>
        </>
      }
      onClose={onClose}
    >
      {people.length === 0 ? (
        <p className="text-white/55">No one yet.</p>
      ) : (
        <ul className="divide-y divide-white/[0.06]">
          {people.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-3">
              <span className="min-w-0">
                <span className="block truncate font-semibold text-white">{p.full_name}</span>
                <span className="block truncate text-xs text-white/45">{p.email} · {p.phone}</span>
              </span>
              <span className={`shrink-0 text-sm font-semibold ${p.team_name ? "text-[#f5a83c]" : "text-white/40"}`}>{p.team_name ?? "Solo"}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/* ---------------------------------------------------------------- teams */

function SoloPicker({
  solos,
  picked,
  max,
  onToggle,
}: {
  solos: RegistrationRow[];
  picked: string[];
  max: number;
  onToggle: (id: string) => void;
}) {
  if (!solos.length) return <p className="text-sm text-white/50">Nobody is registered solo right now.</p>;
  return (
    <div className="grid max-h-80 gap-2 overflow-y-auto pr-1">
      {solos.map((s) => {
        const chosen = picked.includes(s.id);
        return (
          <label key={s.id} className="dash-pick">
            <input
              type="checkbox"
              checked={chosen}
              // stop at the limit, but never block un-ticking
              disabled={!chosen && picked.length >= max}
              onChange={() => onToggle(s.id)}
            />
            <span className="min-w-0">
              <span className="block truncate font-semibold text-white">{s.full_name}</span>
              <span className="block truncate text-xs text-white/45">{s.university} · {s.year_of_study}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function NewTeamModal({
  solos,
  busy,
  onClose,
  onCreate,
}: {
  solos: RegistrationRow[];
  busy: boolean;
  onClose: () => void;
  onCreate: (name: string, ids: string[]) => void;
}) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Modal title="New team" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(name, picked);
        }}
        className="grid gap-5"
      >
        <label>
          <span className="dash-label">Team name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={60} className="field" autoFocus />
        </label>
        <div>
          <p className="dash-label">
            Members <span className="text-white/40">({picked.length}/{TEAM_MAX} picked)</span>
          </p>
          <SoloPicker solos={solos} picked={picked} max={TEAM_MAX} onToggle={toggle} />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={busy || picked.length < 2 || name.trim().length < 2} className="dash-btn dash-btn--fill">
            {picked.length < 2 ? "Pick at least 2 people" : `Create team of ${picked.length}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modify team (like the club's NCS Hack dashboard): the name, the teammates (✕ to take someone out),
 * "+ Add member" to pull in solo people, then Cancel / Save. Nothing changes until Save.
 */
export function ModifyTeamModal({
  name,
  members,
  declared,
  solos,
  busy,
  onClose,
  onSave,
}: {
  name: string;
  members: RegistrationRow[];
  /** how big the team says it is (registered + named but not registered yet) */
  declared: number;
  solos: RegistrationRow[];
  busy: boolean;
  onClose: () => void;
  /** new name, people to take out, solo people to add */
  onSave: (newName: string, removeIds: string[], addIds: string[]) => void;
}) {
  const [newName, setNewName] = useState(name);
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);

  const kept = members.filter((m) => !removed.includes(m.id));
  // Spots: the team's declared size (people still expected keep their place), never above 4.
  const expectedMissing = Math.max(0, declared - members.length);
  const spare = Math.max(0, TEAM_MAX - kept.length - expectedMissing - added.length);
  const toggleAdd = (id: string) => setAdded((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const changed = newName.trim() !== name || removed.length > 0 || added.length > 0;
  const addedPeople = solos.filter((s) => added.includes(s.id));

  return (
    <Modal title="Modify team" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(newName.trim(), removed, added);
        }}
        className="grid gap-6"
      >
        <label>
          <span className="dash-label">Team name</span>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} required minLength={2} maxLength={60} className="field" />
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="dash-label mb-0">Teammates</span>
            <button type="button" onClick={() => setPicking((v) => !v)} disabled={spare === 0 && !picking} className="dash-btn dash-btn--sm">
              <Icon name={picking ? "x" : "plus"} /> {picking ? "Done" : "Add member"}
            </button>
          </div>
          <ul className="grid gap-2">
            {[...kept, ...addedPeople].map((m, i) => {
              const isNew = added.includes(m.id);
              return (
                <li key={m.id} className="dash-pick cursor-default">
                  <span className="dash-num">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-white">{m.full_name}</span>
                  <span className={`shrink-0 text-xs font-bold uppercase tracking-wide ${isNew ? "text-[#f5a83c]" : "hidden text-white/40 sm:inline"}`}>
                    {isNew ? "Adding" : "Registered"}
                  </span>
                  <button
                    type="button"
                    onClick={() => (isNew ? toggleAdd(m.id) : setRemoved((r) => [...r, m.id]))}
                    aria-label={`Take ${m.full_name} out of the team`}
                    className="dash-btn dash-btn--sm dash-btn--icon w-9! min-h-9!"
                  >
                    <Icon name="x" />
                  </button>
                </li>
              );
            })}
          </ul>
          {removed.length > 0 && (
            <p className="mt-2 text-sm text-[#ff9a88]">
              Taking out: {members.filter((m) => removed.includes(m.id)).map((m) => m.full_name).join(", ")}{" "}
              <button type="button" onClick={() => setRemoved([])} className="underline underline-offset-2">undo</button>
            </p>
          )}
          <p className="mt-2 text-sm text-white/50">
            {spare > 0 ? `Room for ${spare} more (a team is ${TEAM_MAX} max).` : "This team is full."}
            {expectedMissing > 0 && ` ${expectedMissing} spot${expectedMissing === 1 ? " is" : "s are"} kept for teammates who haven't registered yet.`}
          </p>

          {picking && (
            <div className="mt-4">
              <p className="dash-label">Pick from solo people</p>
              <SoloPicker
                solos={solos}
                picked={added}
                max={added.length + spare}
                onToggle={toggleAdd}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onClose} className="dash-btn flex-1">Cancel</button>
          <button type="submit" disabled={busy || !changed || newName.trim().length < 2} className="dash-btn dash-btn--fill flex-1">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
