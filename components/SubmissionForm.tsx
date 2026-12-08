/*
 * COMPONENT: SubmissionForm
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: The form a team uses to submit its ideathon project (page /submit).
 *          Same look as the registration form. Sends the data with submitProject() (lib/submissions.ts).
 */
"use client";

import Link from "next/link";
import { useState } from "react";
import { submitProject } from "@/lib/submissions";
import type { ProjectSubmission } from "@/types/submission";

const emptyForm: ProjectSubmission = {
  teamName: "",
  leadEmail: "",
  members: "",
  projectTitle: "",
  description: "",
  repoUrl: "",
  demoUrl: "",
  slidesUrl: "",
};

const fieldClass =
  "w-full border border-[#6b3a26]/60 bg-linear-to-r from-[#3d2118] to-[#2b1711] px-6 py-4 tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] placeholder:uppercase placeholder:text-[#bfa79c] focus:border-orange-500 focus:outline-none";
const inputClass = `${fieldClass} rounded-full`;
const labelClass = "mb-2 ml-6 block text-lg font-extrabold uppercase tracking-wide text-white";
const hintClass = "mt-1 ml-6 text-sm text-neutral-400";
const sectionClass = "border-b border-orange-700 pb-3 text-3xl font-black uppercase tracking-tight text-orange-600";
const urlPattern = "https?://.+";

export default function SubmissionForm() {
  const [form, setForm] = useState<ProjectSubmission>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await submitProject(form);
    setLoading(false);
    if (result.success) setDone(true);
    else setError(result.error);
  }

  if (done) {
    return (
      <div role="status" className="rounded-2xl border border-green-500/40 bg-green-950/50 p-8 text-green-300">
        <p className="text-2xl font-bold uppercase">Project submitted!</p>
        <p className="mt-2">
          &quot;{form.projectTitle}&quot; by {form.teamName} is in. Good luck with the demo!
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Submit your project"
      className="rounded-2xl border border-white/10 bg-linear-to-br from-[#222] via-[#1a1a1a] to-[#141414] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.6)] sm:p-10"
    >
      <h2 className={sectionClass}>Your team</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="teamName" className={labelClass}>Team name :</label>
          <input
            id="teamName" name="teamName" type="text" required minLength={2} maxLength={60}
            placeholder="Enter your team name" value={form.teamName} onChange={handleChange} className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="leadEmail" className={labelClass}>Team lead email :</label>
          <input
            id="leadEmail" name="leadEmail" type="email" required maxLength={254} autoComplete="email"
            placeholder="Email used to register" value={form.leadEmail} onChange={handleChange} className={inputClass}
          />
          <p className={hintClass}>
            Must be the email the lead used on the <Link href="/register" className="text-orange-500 underline">Register</Link> page.
          </p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="members" className={labelClass}>Team members :</label>
          <input
            id="members" name="members" type="text" required minLength={2} maxLength={500}
            placeholder="Up to 4 full names, separated by commas" value={form.members} onChange={handleChange} className={inputClass}
          />
        </div>
      </div>

      <h2 className={`${sectionClass} mt-10`}>Your project</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="projectTitle" className={labelClass}>Project name :</label>
          <input
            id="projectTitle" name="projectTitle" type="text" required minLength={2} maxLength={100}
            placeholder="Enter your project name" value={form.projectTitle} onChange={handleChange} className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="description" className={labelClass}>What does it do? :</label>
          <textarea
            id="description" name="description" required minLength={10} maxLength={2000} rows={5}
            placeholder="The problem, your solution, and the tech you used"
            value={form.description} onChange={handleChange} className={`${fieldClass} rounded-3xl`}
          />
          <p className={hintClass}>{form.description.length}/2000</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="repoUrl" className={labelClass}>Code link (GitHub / GitLab) :</label>
          <input
            id="repoUrl" name="repoUrl" type="url" required maxLength={300} pattern={urlPattern}
            placeholder="https://github.com/your-team/your-project" value={form.repoUrl} onChange={handleChange} className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="demoUrl" className={labelClass}>Demo link :</label>
          <input
            id="demoUrl" name="demoUrl" type="url" maxLength={300} pattern={urlPattern}
            placeholder="Optional" value={form.demoUrl} onChange={handleChange} className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="slidesUrl" className={labelClass}>Slides link :</label>
          <input
            id="slidesUrl" name="slidesUrl" type="url" maxLength={300} pattern={urlPattern}
            placeholder="Optional" value={form.slidesUrl} onChange={handleChange} className={inputClass}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-8 rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-red-300">
          {error}
        </p>
      )}

      <div className="mt-8 flex justify-center">
        <button
          type="submit"
          disabled={loading}
          className="min-h-14 w-full rounded-full border border-ignite bg-ignite/10 px-10 text-sm font-bold uppercase tracking-wider text-ignite transition-colors duration-150 hover:bg-ignite hover:text-[#0b0b0b] active:bg-[#cf5415] active:text-[#0b0b0b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:text-base disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-60"
        >
          {loading ? "Sending..." : "Submit project"}
        </button>
      </div>
    </form>
  );
}
