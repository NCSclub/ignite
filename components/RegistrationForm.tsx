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
import { anton } from "@/lib/fonts";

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

// "field" (app/globals.css): the dark rounded box of the hero design, 16px text so iPhones don't zoom in.
const fieldClass = "field sm:min-h-14 sm:px-6";
const inputClass = `${fieldClass} text-white`;
const labelClass = "form-label mb-2 ml-1 block text-sm font-semibold text-white/80 sm:text-[0.95rem]";
const errorClass = "mt-2 ml-1 text-sm text-[#ff8a70]";
// The form card: warm dark glass over the page glow, lit from the top like the buttons.
const cardClass =
  "relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#120e0a]/80 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)] sm:px-12 sm:py-11";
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

/** Section title with its step number shown as a tiny flip-clock card, like the hero countdown.
 *  The number is dim until every field of the section is filled in correctly, then it lights up
 *  gold (CSS ".step" / ".step-tile" in app/globals.css, no JavaScript needed). */
function Section({ step, title, className = "", children }: { step: string; title: string; className?: string; children: ReactNode }) {
  return (
    <fieldset className={`step min-w-0 ${className}`}>
      <legend className="contents">
        <span className="flex items-center gap-3 border-b border-white/[0.08] pb-4 sm:gap-4">
          <span
            aria-hidden="true"
            className={`${anton.className} step-tile relative grid h-10 w-11 shrink-0 place-items-center overflow-hidden rounded-md border border-white/[0.08] bg-linear-to-b from-[#1c1712] to-[#0e0b08] text-xl leading-none shadow-[0_6px_14px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] sm:h-12 sm:w-[3.25rem] sm:text-2xl`}
          >
            {step}
            <span className="absolute inset-x-0 top-[55%] h-px bg-black/70" />
          </span>
          <span className="display text-[1.6rem] text-white sm:text-[2.1rem]">{title}</span>
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function RegistrationForm({ eventName }: RegistrationFormProps) {
  const [form, setForm] = useState<RegistrationData>(emptyForm);
  const [hasTeam, setHasTeam] = useState<HasTeam>("");
  // "Are you staying the night?" (same Yes / No style as the team question).
  const [staying, setStaying] = useState<HasTeam>("");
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
    setMembers(members.map((m, i) => (i === index ? value : m)));
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Team fields are only sent when the person said "Yes".
    const data: RegistrationData = {
      ...(hasTeam === "yes"
        ? {
            ...form,
            teamName: teamName.trim(),
            teamMembers: members.map((m) => m.trim()).filter(Boolean).join(", "),
          }
        : form),
      stayingOvernight: staying ? staying === "yes" : undefined,
    };

    try {
      const result = await registerUser(data);

      if (result.success) {
        setSuccess(true);
        setForm(emptyForm);
        setHasTeam("");
        setStaying("");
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
      <div role="status" className={`${cardClass} text-center`}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-0 h-px bg-(image:--ember) shadow-[0_0_14px_1px_rgba(255,80,30,0.45)]" />
        <p className="display text-4xl text-white sm:text-6xl">
          You&apos;re <span className="text-[#f5a83c]">registered!</span>
        </p>
        <p className="mt-4 text-white/70 sm:text-lg">See you at {eventName}.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`Register for ${eventName}`}
      className={cardClass}
    >
      {/* The ember edge (gold → red, the hero glow's colours) along the top of the card. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-0 h-px bg-(image:--ember) shadow-[0_0_14px_1px_rgba(255,80,30,0.45)]" />

      <Section step="01" title="Personal information" className="relative">
        <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6">
          <div>
            <label htmlFor="fullName" className={labelClass}>Full name</label>
            <input
              id="fullName" name="fullName" type="text" required minLength={2} maxLength={100}
              autoComplete="name" placeholder="Enter your full name"
              value={form.fullName} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Phone number</label>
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
            <label htmlFor="email" className={labelClass}>Email</label>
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
            <label htmlFor="discord" className={labelClass}>Discord tag</label>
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
            <label htmlFor="university" className={labelClass}>University</label>
            <input
              id="university" name="university" type="text" required minLength={2} maxLength={150}
              placeholder="Enter your university"
              value={form.university} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="yearOfStudy" className={labelClass}>Year of study</label>
            <div className="relative">
              <select
                id="yearOfStudy" name="yearOfStudy" required
                value={form.yearOfStudy} onChange={handleChange}
                className={`${fieldClass} cursor-pointer appearance-none pr-14 [&>option]:bg-[#15110c] [&>option]:text-white ${form.yearOfStudy ? "text-white" : "text-white/40"}`}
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
                className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#f5a83c] sm:right-6"
              >
                <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div>
            <label htmlFor="major" className={labelClass}>Major</label>
            <input
              id="major" name="major" type="text" required maxLength={100}
              placeholder="Enter your major"
              value={form.major} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="studentId" className={labelClass}>Student ID</label>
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
              className="choice sm:min-h-14"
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
            <div className="mt-6 flex gap-3 rounded-[0.875rem] border border-[#f5a83c]/25 bg-[#f5a83c]/[0.06] p-4 text-sm leading-relaxed text-white/75">
              {/* Lucide "info" */}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a83c]">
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
              <label htmlFor="teamName" className={labelClass}>Team name</label>
              <input
                id="teamName" name="teamName" type="text" required minLength={2} maxLength={60}
                autoComplete="off" placeholder="Enter your team name"
                value={teamName} onChange={(e) => setTeamName(e.target.value)} className={inputClass}
              />
            </div>

            {/* 4 people max: you (Member 1, your own name from above) + up to 3 teammates. */}
            <p className="mt-6 ml-1 text-sm text-white/50">A team is 2 to 4 people, you included.</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 sm:gap-6">
              <div>
                <label htmlFor="member0" className={labelClass}>Member 1 (you)</label>
                <input
                  id="member0" type="text" readOnly tabIndex={-1}
                  placeholder="Your full name (filled from above)"
                  value={form.fullName} className={`${inputClass} cursor-default opacity-70`}
                />
              </div>
              {members.map((member, i) => (
                <div key={i}>
                  <label htmlFor={`member${i + 1}`} className={labelClass}>
                    Member {i + 2}{i > 0 && <span className="ml-1 font-normal text-white/40">(optional)</span>}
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

      <Section step="04" title="The night" className="relative mt-10 sm:mt-12">
        <p id="staying-label" className={`${labelClass} mt-6`}>Are you staying the night at the venue?</p>
        <div role="radiogroup" aria-labelledby="staying-label" className="grid grid-cols-2 gap-3 sm:max-w-md sm:gap-4">
          {(["yes", "no"] as const).map((value) => (
            <label key={value} className="choice sm:min-h-14">
              <input
                type="radio" name="stayingOvernight" value={value} required
                checked={staying === value} onChange={() => setStaying(value)}
                className="sr-only"
              />
              {value === "yes" ? "Yes" : "No"}
            </label>
          ))}
        </div>
      </Section>

      {error && (
        <p
          role="alert"
          className="relative mt-8 rounded-[0.875rem] border border-[#e31b0e]/40 bg-[#e31b0e]/[0.08] p-4 text-sm text-[#ffb4a6] sm:text-base"
        >
          {error}
        </p>
      )}

      <div className="relative mt-10 flex flex-col items-center gap-4 sm:mt-12">
        <p className="text-sm text-white/45">All fields are required unless marked optional.</p>
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full sm:w-auto sm:min-w-60"
        >
          {loading ? "Sending..." : "Register"}
        </button>
      </div>
    </form>
  );
}
