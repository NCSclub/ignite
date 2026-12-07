/*
 * PAGE: Project submission (app/submit/page.tsx), URL: "/submit"
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Where each team submits its hackathon project. The form is components/SubmissionForm.tsx.
 */
import type { Metadata } from "next";
import SubmissionForm from "@/components/SubmissionForm";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = {
  title: `Submit your project | ${EVENT.name}`,
  description: `Submit your team's project for ${EVENT.name}.`,
};

export default function SubmitPage() {
  return (
    <div className="px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-center text-5xl font-black uppercase tracking-tight text-white sm:text-6xl">
          <span className="text-orange-500">Project</span> Submission
        </h1>
        <p className="mt-3 mb-10 text-center text-neutral-400">
          One submission per team · The team lead must be registered · Code link required
        </p>
        <SubmissionForm />
      </div>
    </div>
  );
}
