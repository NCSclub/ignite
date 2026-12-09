/*
 * COMPONENT: RegistrationForm
 * OWNER: Wassim
 * BRANCH: wassim   (your own branch: all your files go here)
 * PURPOSE: The form attendees fill in. On submit it calls registerUser() from lib/registration.ts.
 *
 * PROPS
 * - eventName: shown in the form title ("Register for Ignite 2027").
 *
 * WHAT IT SHOULD DISPLAY
 * - Inputs: Full name, Email, Student ID, Major, Year of study (a <select>: 1st..5th, Master, PhD).
 * - Team: "Do you have a team?" Yes / No. Yes shows the team name + 4 member boxes: Member 1 is
 *   the person themself (read-only), Member 2 is required, Members 3 and 4 are optional (max 4 people)
 *   (the team name must be written the same way by every member). No shows nothing more.
 * - A "Register" button that shows "Sending..." and is disabled while waiting.
 * - A green success message after it worked, or a red error message if it failed.
 *
 * CONCEPTS YOU'LL PRACTISE: "use client", controlled inputs (useState + onChange), onSubmit with
 *                           event.preventDefault(), async/await, HTML validation (required, type="email"),
 *                           <label htmlFor> for accessibility, showing loading / success / error states.
 *
 * DONE WHEN
 * - Empty or wrong fields are blocked by the browser before sending.
 * - A real submit creates a row in Supabase and shows the success message.
 * - An error (e.g. same email twice) shows the red message and keeps what the user typed.
 *
 * HINTS
 * - Keep all fields in ONE state object of type RegistrationData (types/registration.ts).
 * - One handler for every input: setForm({ ...form, [e.target.name]: e.target.value })
 * - const result = await registerUser(form); then check result.success.
 * - registerUser() is built by Moufdi (lib/registration.ts). Build the whole form first; it already
 *   returns a fake error, so you can test your red error message before Moufdi is done.
 * - Need a change in registerUser? Ask Moufdi, don't edit his file.
 */
"use client";

import { useState, type ReactNode } from "react";
import type { RegistrationData } from "@/types/registration";
import { registerUser } from "@/lib/registration";

type RegistrationFormProps = {
  eventName: string;
};

type HasTeam = "" | "yes" | "no";

const emptyForm: RegistrationData = {
  fullName: "",
  email: "",
  phone: "",
  discord: "",
  university: "",
  studentId: "",
  major: "",
  yearOfStudy: "",
};

const TEAMMATES = 3;
const emptyMembers = (): string[] => Array(TEAMMATES).fill("");

// text-base (16px) on every field so iPhones don't zoom in when a field is tapped.
// The autofill: classes stop Chrome from painting saved values on a white/yellow box.
const fieldClass =
  "w-full min-h-[52px] rounded-full border border-[#6b3a26]/60 bg-linear-to-r from-[#3d2118] to-[#2b1711] px-5 py-3 text-base shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors placeholder:text-[#a8918a] hover:border-[#8a4a2e] focus:border-ignite focus:ring-2 focus:ring-ignite/30 focus:outline-none autofill:shadow-[inset_0_0_0_1000px_#2f1912] autofill:[-webkit-text-fill-color:#fff] sm:min-h-14 sm:px-6";
const inputClass = `${fieldClass} text-white`;
const labelClass =
  "mb-2 ml-5 block text-sm font-extrabold uppercase tracking-wide text-white sm:ml-6 sm:text-base";
const errorClass = "mt-2 ml-5 text-sm text-red-400 sm:ml-6";
const invalidClass = "border-red-500/80 focus:border-red-500 focus:ring-red-500/30";

/**
 * Algerian mobile number: 05, 06 or 07 + 8 digits (0555 12 34 56),
 * or the same with +213 / 00213 instead of the first 0 (+213 555 12 34 56). Spaces and dashes are fine.
 */
function phoneError(value: string): string | null {
  if (!value.trim()) return null; // empty is handled by "required"
  const digits = value.replace(/[\s-]/g, "");
  if (/^(0|\+213|00213)[567]\d{8}$/.test(digits)) return null;
  return "Please enter a valid Algerian phone number: 10 digits starting with 05, 06 or 07 (e.g. 0555 12 34 56 or +213 555 12 34 56).";
}

/** name@domain.tld, no spaces. */
function emailError(value: string): string | null {
  if (!value.trim()) return null;
  if (/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value.trim())) return null;
  return "Please enter a valid email address, e.g. name@gmail.com.";
}

/** Section title with its step number: "01  PERSONAL INFORMATION ─────". */
function Section({ step, title, className = "", children }: { step: string; title: string; className?: string; children: ReactNode }) {
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="contents">
        <span className="flex items-center gap-3 border-b border-ignite/40 pb-3 sm:gap-4">
          <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ignite/60 text-xs font-black text-ignite sm:h-10 sm:w-10 sm:text-sm">
            {step}
          </span>
          <span className="display text-[1.75rem] text-ignite sm:text-4xl">{title}</span>
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function RegistrationForm({ eventName }: RegistrationFormProps) {
  const [form, setForm] = useState<RegistrationData>(emptyForm);
  const [hasTeam, setHasTeam] = useState<HasTeam>("");
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState<string[]>(emptyMembers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  // A field's message is shown once the person has left it (or tried to send the form).
  const [touched, setTouched] = useState({ phone: false, email: false });

  const errors = { phone: phoneError(form.phone), email: emailError(form.email) };
  const showPhoneError = touched.phone && errors.phone;
  const showEmailError = touched.email && errors.email;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Our message replaces the browser's default one in its "please fix this" bubble.
    if (name === "phone" && e.target instanceof HTMLInputElement) e.target.setCustomValidity(phoneError(value) ?? "");
    if (name === "email" && e.target instanceof HTMLInputElement) e.target.setCustomValidity(emailError(value) ?? "");
  }

  function markTouched(name: "phone" | "email") {
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function handleMember(index: number, value: string) {
    // No commas: names are sent as "A, B, C" and the database counts teammates by commas,
    // so "Doe, John" would count as 2 people and could wrongly hit the 4-person limit.
    const name = value.replace(/,/g, "");
    setMembers(members.map((m, i) => (i === index ? name : m)));
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Team fields are only sent when the person said "Yes".
    const data: RegistrationData =
      hasTeam === "yes"
        ? {
            ...form,
            teamName: teamName.trim(),
            teamMembers: members.map((m) => m.trim()).filter(Boolean).join(", "),
          }
        : form;

    try {
      const result = await registerUser(data);

      if (result.success) {
        setSuccess(true);
        setForm(emptyForm);
        setHasTeam("");
        setTeamName("");
        setMembers(emptyMembers());
        setTouched({ phone: false, email: false });
      } else {
        setError(result.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-green-500/40 bg-green-950/50 p-6 text-center text-green-300 sm:p-10"
      >
        <p className="display text-4xl text-white sm:text-5xl">You&apos;re registered!</p>
        <p className="mt-2">See you at {eventName}.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`Register for ${eventName}`}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-[#222]/95 via-[#1a1a1a]/95 to-[#141414]/95 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.6)] sm:p-10"
    >
      {/* Thin orange glow along the top edge of the card. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-ignite to-transparent" />
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-40 w-3/4 -translate-x-1/2 rounded-full bg-ignite/10 blur-3xl" />

      <Section step="01" title="Personal information" className="relative">
        <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6">
          <div>
            <label htmlFor="fullName" className={labelClass}>Full name :</label>
            <input
              id="fullName" name="fullName" type="text" required minLength={2} maxLength={100}
              autoComplete="name" placeholder="Enter your full name"
              value={form.fullName} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Phone number :</label>
            <input
              id="phone" name="phone" type="tel" required inputMode="tel" maxLength={20}
              autoComplete="tel" placeholder="0555 12 34 56"
              aria-invalid={showPhoneError ? true : undefined}
              aria-describedby={showPhoneError ? "phone-error" : undefined}
              value={form.phone} onChange={handleChange}
              onBlur={() => markTouched("phone")} onInvalid={() => markTouched("phone")}
              className={`${inputClass} ${showPhoneError ? invalidClass : ""}`}
            />
            {showPhoneError && <p id="phone-error" className={errorClass}>{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>Email :</label>
            <input
              id="email" name="email" type="email" required maxLength={254}
              autoComplete="email" placeholder="name@example.com"
              aria-invalid={showEmailError ? true : undefined}
              aria-describedby={showEmailError ? "email-error" : undefined}
              value={form.email} onChange={handleChange}
              onBlur={() => markTouched("email")} onInvalid={() => markTouched("email")}
              className={`${inputClass} ${showEmailError ? invalidClass : ""}`}
            />
            {showEmailError && <p id="email-error" className={errorClass}>{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="discord" className={labelClass}>Discord tag :</label>
            <input
              id="discord" name="discord" type="text" required
              pattern="@?[A-Za-z0-9_.]{2,32}" title="Your Discord username, 2 to 32 letters, numbers, _ or ."
              autoCapitalize="none" spellCheck={false} placeholder="@discordname"
              value={form.discord} onChange={handleChange} className={inputClass}
            />
          </div>
        </div>
      </Section>

      <Section step="02" title="Academic information" className="relative mt-10 sm:mt-12">
        <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6">
          <div>
            <label htmlFor="university" className={labelClass}>University :</label>
            <input
              id="university" name="university" type="text" required minLength={2} maxLength={150}
              placeholder="Enter your university"
              value={form.university} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="yearOfStudy" className={labelClass}>Year of study :</label>
            <div className="relative">
              <select
                id="yearOfStudy" name="yearOfStudy" required
                value={form.yearOfStudy} onChange={handleChange}
                className={`${fieldClass} cursor-pointer appearance-none pr-14 [&>option]:bg-[#1a1a1a] [&>option]:text-white ${form.yearOfStudy ? "text-white" : "text-[#a8918a]"}`}
              >
                <option value="">Select your year</option>
                <option value="1st">1st year</option>
                <option value="2nd">2nd year</option>
                <option value="3rd">3rd year</option>
                <option value="4th">4th year</option>
                <option value="5th">5th year</option>
                <option value="Master">Master</option>
                <option value="PhD">PhD</option>
              </select>
              {/* Lucide "chevron-down" */}
              <svg
                aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ignite sm:right-6"
              >
                <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div>
            <label htmlFor="major" className={labelClass}>Major :</label>
            <input
              id="major" name="major" type="text" required maxLength={100}
              placeholder="Enter your major"
              value={form.major} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="studentId" className={labelClass}>Student ID :</label>
            <input
              id="studentId" name="studentId" type="text" required maxLength={50}
              placeholder="Enter your student ID"
              value={form.studentId} onChange={handleChange} className={inputClass}
            />
          </div>
        </div>
      </Section>

      <Section step="03" title="Team" className="relative mt-10 sm:mt-12">
        <p id="hasTeam-label" className={`${labelClass} mt-6`}>Do you have a team?</p>
        <div role="radiogroup" aria-labelledby="hasTeam-label" className="grid grid-cols-2 gap-3 sm:max-w-md sm:gap-4">
          {(["yes", "no"] as const).map((value) => (
            <label
              key={value}
              className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#6b3a26]/60 bg-[#2b1711] px-4 text-sm font-bold uppercase tracking-wide text-[#a8918a] transition-colors hover:border-[#8a4a2e] has-checked:border-ignite has-checked:bg-[#3a0f0a] has-checked:text-[#ff4a1c] has-checked:shadow-[0_0_24px_rgba(232,60,28,0.18)] has-focus-visible:ring-2 has-focus-visible:ring-ignite/60 sm:min-h-14 sm:text-base"
            >
              <input
                type="radio" name="hasTeam" value={value} required
                checked={hasTeam === value} onChange={() => setHasTeam(value)}
                className="sr-only"
              />
              {value === "yes" ? "Yes" : "No"}
            </label>
          ))}
        </div>

        {hasTeam === "yes" && (
          <div className="motion-safe:animate-[reveal_250ms_ease-out]">
            <div className="mt-6 flex gap-3 rounded-2xl border border-ignite/30 bg-ignite/5 p-4 text-sm text-neutral-300">
              {/* Lucide "info" */}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-5 w-5 shrink-0 text-ignite">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <p>
                <span className="font-bold text-white">Make sure the team name is the same</span> for every member:
                write it exactly the way your teammates write it on their forms, so we can put you together.
              </p>
            </div>

            <div className="mt-6">
              <label htmlFor="teamName" className={labelClass}>Team name :</label>
              <input
                id="teamName" name="teamName" type="text" required minLength={2} maxLength={60}
                autoComplete="off" placeholder="Enter your team name"
                value={teamName} onChange={(e) => setTeamName(e.target.value)} className={inputClass}
              />
            </div>

            {/* 4 people max: you (Member 1, your own name from above) + up to 3 teammates. */}
            <p className="mt-6 text-sm text-neutral-400">A team is 2 to 4 people, you included.</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 sm:gap-6">
              <div>
                <label htmlFor="member0" className={labelClass}>Member 1 (you) :</label>
                <input
                  id="member0" type="text" readOnly tabIndex={-1}
                  placeholder="Your full name (filled from above)"
                  value={form.fullName} className={`${inputClass} cursor-default opacity-70`}
                />
              </div>
              {members.map((member, i) => (
                <div key={i}>
                  <label htmlFor={`member${i + 1}`} className={labelClass}>
                    Member {i + 2} :{i > 0 && <span className="ml-1 normal-case text-neutral-500">(optional)</span>}
                  </label>
                  <input
                    id={`member${i + 1}`} type="text" required={i === 0} minLength={2} maxLength={100}
                    autoComplete="off" placeholder="Full name"
                    value={member} onChange={(e) => handleMember(i, e.target.value)} className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      {error && (
        <p
          role="alert"
          className="relative mt-8 rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-sm text-red-300 sm:text-base"
        >
          {error}
        </p>
      )}

      <div className="relative mt-10 flex justify-center sm:mt-12">
        <button
          type="submit"
          disabled={loading}
          className="min-h-14 w-full rounded-full border border-ignite bg-ignite/10 px-10 text-sm font-bold uppercase tracking-wider text-ignite transition-colors duration-150 hover:bg-ignite hover:text-[#0b0b0b] active:bg-[#cf5415] active:text-[#0b0b0b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:text-base disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-60"
        >
          {loading ? "Sending..." : "Register"}
        </button>
      </div>
    </form>
  );
}
