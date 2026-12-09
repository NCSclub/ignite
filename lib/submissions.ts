/*
 * LIB: submissions.ts
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Sends a team's project to Supabase (table "submissions") and turns
 *          database errors into messages a participant understands.
 *          The database itself checks that the team lead registered first.
 */
import { supabase } from "@/lib/supabase";
import type { ProjectSubmission, SubmitResult } from "@/types/submission";

/** "" → null, so optional links are stored as empty, not as an empty string. */
const optional = (value: string) => (value.trim() === "" ? null : value.trim());

export async function submitProject(data: ProjectSubmission): Promise<SubmitResult> {
  if (!supabase) {
    return { success: false, error: "Submissions are not open yet (the website is not connected to the database)." };
  }

  const { error } = await supabase.from("submissions").insert({
    team_name: data.teamName.trim(),
    lead_email: data.leadEmail.trim(),
    members: data.members.trim(),
    project_title: data.projectTitle.trim(),
    description: data.description.trim(),
    repo_url: data.repoUrl.trim(),
    demo_url: optional(data.demoUrl),
    slides_url: optional(data.slidesUrl),
  });

  if (!error) return { success: true };

  if (error.message.includes("lead_not_registered")) {
    return {
      success: false,
      error: "This email is not registered. The team lead must register first on the Register page, with the same email.",
    };
  }
  if (error.code === "23505") {
    return {
      success: false,
      error: "A project with this team name was already submitted. To change it, contact the organizers.",
    };
  }
  if (error.message.includes("submissions_members_max_4")) {
    return { success: false, error: "A team is 4 people max: list at most 4 names, separated by commas." };
  }
  if (error.code === "23514") {
    return {
      success: false,
      error: "Something doesn't look right: links must start with https://, and the description needs at least 10 characters.",
    };
  }
  return { success: false, error: "Could not send your project. Check your internet and try again." };
}
