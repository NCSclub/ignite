/*
 * PAGE: Organizer dashboard (app/dashboard/page.tsx), URL: "/dashboard"
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Private page for organizers: registrations, teams, check-in, who stays overnight, projects, CSV.
 *          Not linked anywhere on the site, and hidden from search engines.
 *          Login = the organizers' password, checked by Supabase (see AdminGate.tsx).
 *          Everything for this page lives in this folder (app/dashboard).
 */
import type { Metadata } from "next";
import { EVENT } from "@/lib/event";
import AdminGate from "./AdminGate";
import "./dashboard.css";

export const metadata: Metadata = {
  title: `Dashboard | ${EVENT.name}`,
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <AdminGate />;
}
