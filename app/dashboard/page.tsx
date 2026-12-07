/*
 * PAGE: Organizer dashboard (app/dashboard/page.tsx), URL: "/dashboard"
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Private page for organizers: every registration and project, search, CSV download.
 *          Not linked in the navbar. Login = email link, only for emails in the "admins" table.
 */
import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = {
  title: `Dashboard | ${EVENT.name}`,
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <div className="px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-center text-4xl font-black sm:text-5xl uppercase tracking-tight text-white">
          <span className="text-orange-500">Ignite</span> Dashboard
        </h1>
        <AdminDashboard />
      </div>
    </div>
  );
}
