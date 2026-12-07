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

import { useState } from "react";
import type { RegistrationData } from "@/types/registration";
import { registerUser } from "@/lib/registration";

type RegistrationFormProps = {
  eventName: string;
};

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

// text-base (16px) on every field so iPhones don't zoom in when a field is tapped.
// The autofill: classes stop Chrome from painting saved values on a white/yellow box.
const fieldClass =
  "w-full min-h-[52px] rounded-full border border-[#6b3a26]/60 bg-linear-to-r from-[#3d2118] to-[#2b1711] px-5 py-3 text-base shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors placeholder:text-[#a8918a] hover:border-[#8a4a2e] focus:border-ignite focus:ring-2 focus:ring-ignite/30 focus:outline-none autofill:shadow-[inset_0_0_0_1000px_#2f1912] autofill:[-webkit-text-fill-color:#fff] sm:min-h-14 sm:px-6";
const inputClass = `${fieldClass} text-white`;
const labelClass =
  "mb-2 ml-5 block text-sm font-extrabold uppercase tracking-wide text-white sm:ml-6 sm:text-base";
const sectionClass =
  "display border-b border-ignite/50 pb-3 text-[1.75rem] text-ignite sm:text-4xl";

export default function RegistrationForm({ eventName }: RegistrationFormProps) {
  const [form, setForm] = useState<RegistrationData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await registerUser(form);

      if (result.success) {
        setSuccess(true);
        setForm(emptyForm);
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
      className="rounded-2xl border border-white/10 bg-linear-to-br from-[#222]/95 via-[#1a1a1a]/95 to-[#141414]/95 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.6)] sm:p-10"
    >
      <h2 className={sectionClass}>Personal information</h2>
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
            id="phone" name="phone" type="tel" required inputMode="tel"
            pattern="[+]?[0-9 ]{9,15}" title="Digits only, for example 0555 12 34 56 or +213 555 12 34 56"
            autoComplete="tel" placeholder="Enter your phone number"
            value={form.phone} onChange={handleChange} className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email :</label>
          <input
            id="email" name="email" type="email" required maxLength={254}
            pattern="[^@\s]+@[^@\s]+\.[^@\s]+" title="An email like name@example.com"
            autoComplete="email" placeholder="Enter your email"
            value={form.email} onChange={handleChange} className={inputClass}
          />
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

      <h2 className={`${sectionClass} mt-10 sm:mt-12`}>Academic information</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6">
        <div>
          <label htmlFor="university" className={labelClass}>University :</label>
          <input
            id="university" name="university" type="text" required minLength={2} maxLength={150}
            placeholder="Enter your uni"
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
            <svg
              aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2}
              className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ignite sm:right-6"
            >
              <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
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

      {error && (
        <p
          role="alert"
          className="mt-8 rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-sm text-red-300 sm:text-base"
        >
          {error}
        </p>
      )}

      <div className="mt-8 flex justify-center sm:mt-10">
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full border border-[#6b1a10] bg-[#3a0f0a] px-12 py-4 text-base font-bold uppercase tracking-wide text-[#ff4a1c] shadow-[0_0_30px_rgba(232,60,28,0.15)] transition hover:bg-[#4d140c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite disabled:cursor-wait disabled:opacity-50 sm:w-auto sm:min-w-60 sm:text-lg"
        >
          {loading ? "Sending..." : "Register"}
        </button>
      </div>
    </form>
  );
}
