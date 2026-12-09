/*
 * COMPONENT: ParticipantModal
 * OWNER: Fadi
 * PURPOSE: The organizer's window for one person (dashboard): see everything they sent, check them in,
 *          fix a typo, move them to another team (max 4 per team, the database checks it), write private
 *          notes, or delete them (type DELETE to confirm). With no person it is the "Add participant" form
 *          (e.g. someone who registers at the door).
 */
"use client";

import { useEffect, useState } from "react";

import {
  addRegistration,
  deleteRegistration,
  setCheckedIn,
  updateRegistration,
  type RegistrationEdit,
  type RegistrationRow,
} from "@/lib/admin";

type Props = {
  person: RegistrationRow | null;
  teamNames: string[];
  onClose: () => void;
  /** Called after any change so the dashboard reloads the list. */
  onChanged: () => void;
};

const FIELDS: { key: keyof RegistrationEdit; label: string; type?: string; required?: boolean }[] = [
  { key: "full_name", label: "Full name", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "tel", required: true },
  { key: "discord", label: "Discord" },
  { key: "university", label: "University", required: true },
  { key: "year_of_study", label: "Year of study", required: true },
  { key: "major", label: "Major", required: true },
  { key: "student_id", label: "Student ID", required: true },
  { key: "team_name", label: "Team name (empty = solo)" },
  { key: "team_members", label: "Teammates they wrote (comma separated, max 3)" },
];

const empty: RegistrationEdit = {
  full_name: "", email: "", phone: "", university: "", student_id: "", major: "", year_of_study: "",
  discord: "", team_name: "", team_members: "", notes: "",
};

const input =
  "w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-white placeholder:text-neutral-600 focus:border-orange-500 focus:outline-none";
const btn =
  "rounded-full border border-orange-800 bg-[#2a1008] px-5 py-2 text-sm font-bold uppercase text-orange-500 hover:bg-[#3a160b] disabled:opacity-50";

export default function ParticipantModal({ person, teamNames, onClose, onChanged }: Props) {
  const adding = person === null;
  const [form, setForm] = useState<RegistrationEdit>(() =>
    person
      ? Object.fromEntries(Object.keys(empty).map((k) => [k, person[k as keyof RegistrationEdit] ?? ""])) as RegistrationEdit
      : empty,
  );
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [checkedIn, setChecked] = useState(Boolean(person?.checked_in_at));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Empty optional boxes are saved as "nothing" (null), not as an empty text.
  const clean = (f: RegistrationEdit): RegistrationEdit => ({
    ...f,
    discord: f.discord?.trim() || null,
    team_name: f.team_name?.trim() || null,
    team_members: f.team_name?.trim() ? f.team_members?.trim() || null : null,
    notes: f.notes?.trim() || null,
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProblem(null);
    const data = clean(form);
    const result = adding ? await addRegistration(data) : await updateRegistration(person.id, data);
    setBusy(false);
    if (result) return setProblem(result);
    onChanged();
    onClose();
  }

  async function toggleCheckIn() {
    if (!person) return;
    setBusy(true);
    const result = await setCheckedIn(person.id, !checkedIn);
    setBusy(false);
    if (result) return setProblem(result);
    setChecked(!checkedIn);
    onChanged();
  }

  async function remove() {
    if (!person) return;
    setBusy(true);
    const result = await deleteRegistration(person.id);
    setBusy(false);
    if (result) return setProblem(result);
    onChanged();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 sm:p-8" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={adding ? "Add participant" : `Participant ${person.full_name}`}
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#161616] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black uppercase text-white">{adding ? "Add participant" : person.full_name}</h2>
            {!adding && (
              <p className="mt-1 text-sm text-neutral-400">
                Registered {new Date(person.created_at).toLocaleString("en-GB")}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-3xl leading-none text-neutral-500 hover:text-white">
            ×
          </button>
        </div>

        {!adding && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <span className={`text-sm font-bold uppercase ${checkedIn ? "text-green-400" : "text-neutral-400"}`}>
              {checkedIn ? "✓ Checked in" : "Not checked in"}
            </span>
            <button type="button" onClick={toggleCheckIn} disabled={busy} className={`${btn} ml-auto`}>
              {checkedIn ? "Undo check-in" : "Check in now"}
            </button>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className={f.key === "team_members" ? "sm:col-span-2" : ""}>
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-neutral-400">{f.label}</span>
              <input
                type={f.type ?? "text"}
                required={f.required}
                list={f.key === "team_name" ? "team-names" : undefined}
                value={form[f.key] ?? ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className={input}
              />
            </label>
          ))}
          <datalist id="team-names">
            {teamNames.map((t) => <option key={t} value={t} />)}
          </datalist>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-neutral-400">Private notes (organizers only)</span>
            <textarea
              rows={3}
              maxLength={1000}
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={input}
            />
          </label>
        </div>

        {problem && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-950/60 p-3 text-sm text-red-300">{problem}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full border border-white/15 px-5 py-2 text-sm font-bold uppercase text-neutral-300 hover:border-white/40">
            Cancel
          </button>
          <button type="submit" disabled={busy} className={btn}>
            {busy ? "Saving…" : adding ? "Add" : "Save changes"}
          </button>
        </div>

        {!adding && (
          <div className="mt-8 rounded-xl border border-red-900/60 bg-red-950/20 p-4">
            <p className="text-sm font-bold uppercase text-red-400">Delete this person</p>
            <p className="mt-1 text-sm text-neutral-400">This can&apos;t be undone. Type DELETE to confirm.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <input
                aria-label="Type DELETE to confirm"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className={`${input} max-w-40`}
              />
              <button
                type="button"
                onClick={remove}
                disabled={busy || confirmText !== "DELETE"}
                className="rounded-full border border-red-700 bg-red-950 px-5 py-2 text-sm font-bold uppercase text-red-300 hover:bg-red-900 disabled:opacity-40"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
