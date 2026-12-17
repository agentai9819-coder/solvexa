import { NextResponse } from "next/server";
import { isAuthenticated, requireAdminMutation } from "../../../lib/auth";
import {
  computeDashboardStats,
  deleteDemoLeads,
  listLeads,
} from "../../../lib/leads-store";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const [leads, stats] = await Promise.all([listLeads(), computeDashboardStats()]);
    return NextResponse.json({ leads, stats }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/leads failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to load leads." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requireAdminMutation(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  try {
    const { searchParams } = new URL(request.url);
    if (searchParams.get("demo") !== "true") {
      return NextResponse.json(
        { error: "Specify ?demo=true to clear seeded demo leads." },
        { status: 400 }
      );
    }
    const deletedCount = await deleteDemoLeads();
    const [leads, stats] = await Promise.all([listLeads(), computeDashboardStats()]);
    return NextResponse.json({ ok: true, deletedCount, leads, stats });
  } catch (err) {
    console.error("DELETE /api/leads failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to clear demo leads." }, { status: 500 });
  }
}
