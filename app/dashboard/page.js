import { isAuthenticated } from "../../lib/auth";
import { computeDashboardStats, listLeads } from "../../lib/leads-store";
import DashboardClient from "./components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const authed = await isAuthenticated();
  let initialLeads = [];
  let initialStats = null;

  if (authed) {
    [initialLeads, initialStats] = await Promise.all([
      listLeads(),
      computeDashboardStats(),
    ]);
  }

  return (
    <DashboardClient
      initialAuthenticated={authed}
      initialLeads={initialLeads}
      initialStats={initialStats}
    />
  );
}
