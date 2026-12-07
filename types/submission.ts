/*
 * TYPES: submission.ts
 * OWNER: Fadi
 * PURPOSE: The data a team sends on the /submit page.
 *          Must match the "submissions" table in supabase/schema.sql:
 *
 *          TypeScript (here)   →   database column
 *          teamName            →   team_name
 *          leadEmail           →   lead_email      (must be an email that registered on /register)
 *          members             →   members         (names of all team members, one text)
 *          projectTitle        →   project_title
 *          description         →   description
 *          repoUrl             →   repo_url        (GitHub / GitLab link, starts with https://)
 *          demoUrl             →   demo_url        (optional)
 *          slidesUrl           →   slides_url      (optional)
 */

export type ProjectSubmission = {
  teamName: string;
  leadEmail: string;
  members: string;
  projectTitle: string;
  description: string;
  repoUrl: string;
  demoUrl: string;
  slidesUrl: string;
};

export type SubmitResult = { success: true } | { success: false; error: string };
