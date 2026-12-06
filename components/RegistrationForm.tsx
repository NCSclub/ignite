/*
 * COMPONENT: RegistrationForm
 * OWNER: Wassim
 * BRANCH: feature/register-page   (same branch as app/register/page.tsx)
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
"use client"; // Forms need state and click handlers, which only work in the browser.

import { useState } from "react";
import type { RegistrationData } from "@/types/registration";
import { registerUser } from "@/lib/registration";

type RegistrationFormProps = {
  eventName: string;
};

const emptyForm: RegistrationData = {
  fullName: "",
  email: "",
  studentId: "",
  major: "",
  yearOfStudy: "",
};

export default function RegistrationForm({ eventName }: RegistrationFormProps) {
  const [form, setForm] = useState<RegistrationData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // One handler for every input
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the page from reloading
    setLoading(true);
    setError(null);

    try {
      const result = await registerUser(form);

      if (result.success) {
        setSuccess(true);
        setForm(emptyForm);
      } else {
        // keep what the user typed, just show the message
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
        className="rounded border border-green-400 bg-green-50 p-6 text-green-900"
      >
        <p className="text-lg font-bold">You&apos;re registered!</p>
        <p>See you at {eventName}.</p>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded border border-gray-300 p-2 focus:border-orange-500 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold">Register for {eventName}</h2>

      <div>
        <label htmlFor="fullName" className="font-medium">Full name</label>
        <input
          id="fullName" name="fullName" type="text" required minLength={2}
          value={form.fullName} onChange={handleChange} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="email" className="font-medium">Email</label>
        <input
          id="email" name="email" type="email" required
          value={form.email} onChange={handleChange} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="studentId" className="font-medium">Student ID</label>
        <input
          id="studentId" name="studentId" type="text" required
          value={form.studentId} onChange={handleChange} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="major" className="font-medium">Major</label>
        <input
          id="major" name="major" type="text" required
          value={form.major} onChange={handleChange} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="yearOfStudy" className="font-medium">Year of study</label>
        <select
          id="yearOfStudy" name="yearOfStudy" required
          value={form.yearOfStudy} onChange={handleChange} className={inputClass}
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
      </div>

      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-orange-500 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Sending..." : "Register"}
      </button>
    </form>
  );
}