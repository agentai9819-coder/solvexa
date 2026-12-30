"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarCheck,
  Compass,
  Lock,
  LogOut,
  MapPin,
  Radar,
  Search,
  Send,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import PitchDrawer from "./PitchDrawer";
import PipelineBoard from "./PipelineBoard";
import PreviewsGallery from "./PreviewsGallery";
import ScraperModal from "./ScraperModal";

function SolvexaLogo() {
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary-container border border-primary/40 text-primary">
      <svg
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 2L20 7V17L12 22L4 17V7L12 2Z" />
        <path d="M12 22V12M12 12L20 7M12 12L4 7" />
      </svg>
    </span>
  );
}

function formatPitchStatus(lead) {
  switch (lead.status) {
    case "PITCHED":
      return { label: "Sent · Pitched", cls: "text-primary" };
    case "REPLIED":
      return { label: "Replied", cls: "text-success" };
    case "CALL_BOOKED":
      return { label: "Call Booked", cls: "text-amber" };
    case "CLOSED_WON":
      return { label: "Closed Won", cls: "text-success" };
    case "PREVIEW_BUILT":
      return { label: "Pitch Ready", cls: "text-on-surface-variant" };
    default:
      return { label: "Needs Pitch", cls: "text-outline" };
  }
}

export default function DashboardClient({
  initialAuthenticated,
  initialLeads = [],
  initialStats = null,
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [leads, setLeads] = useState(initialLeads);
  const [stats, setStats] = useState(
    initialStats || {
      totalLeads: initialLeads.length,
      noWebsiteCount: 0,
      matchRate: "0.0",
      sentToday: 0,
      dailyCap: 25,
      repliedCount: 0,
      bookedCount: 0,
      replyRate: "0.0",
      storageMode: "local-json",
    }
  );

  const [activeTab, setActiveTab] = useState("discovery");
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeads[0]?.id || null);

  const [nicheFilter, setNicheFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");
  const [onlyNoWebsite, setOnlyNoWebsite] = useState(false);

  const [scraperOpen, setScraperOpen] = useState(false);
  const [busyAction, setBusyAction] = useState("");
  const [drawerFeedback, setDrawerFeedback] = useState(null);
  const [toast, setToast] = useState("");

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? "" : curr));
    }, 3200);
  }

  async function refreshLeads() {
    const res = await fetch("/api/leads", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    const data = await res.json();
    if (res.ok) {
      setLeads(data.leads || []);
      if (data.stats) setStats(data.stats);
      if (!selectedLeadId && data.leads?.length) {
        setSelectedLeadId(data.leads[0].id);
      }
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await refreshLeads();
    } catch {
      setAuthError("Unable to verify credentials right now.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
    setLeads([]);
  }

  const filteredLeads = useMemo(() => {
    const nicheQ = nicheFilter.trim().toLowerCase();
    const cityQ = cityFilter.trim().toLowerCase();
    return leads.filter((lead) => {
      if (onlyNoWebsite && lead.website_status !== "NO_WEBSITE") return false;
      if (countryFilter !== "All" && lead.country !== countryFilter) return false;
      if (
        nicheQ &&
        !lead.category.toLowerCase().includes(nicheQ) &&
        !lead.business_name.toLowerCase().includes(nicheQ)
      ) {
        return false;
      }
      if (cityQ && !lead.city.toLowerCase().includes(cityQ)) return false;
      return true;
    });
  }, [leads, onlyNoWebsite, countryFilter, nicheFilter, cityFilter]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || null,
    [leads, selectedLeadId, filteredLeads]
  );

  function mergeLead(updatedLead, newStats) {
    setLeads((prev) => prev.map((l) => (l.id === updatedLead.id ? updatedLead : l)));
    if (newStats) setStats(newStats);
  }

  async function handleGeneratePitch(lead) {
    setBusyAction("generate");
    setDrawerFeedback(null);
    try {
      const res = await fetch("/api/leads/generate-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDrawerFeedback({ type: "error", message: data.error || "Failed to generate pitch." });
        return;
      }
      mergeLead(data.lead, data.stats);
      showToast(
        `Generated ${data.generator === "gemini" ? "Gemini AI" : "personalized"} pitch for ${lead.business_name}`
      );
    } catch {
      setDrawerFeedback({ type: "error", message: "Network error generating pitch." });
    } finally {
      setBusyAction("");
    }
  }

  async function handleSaveEdits(leadId, patch) {
    setBusyAction("save");
    setDrawerFeedback(null);
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setDrawerFeedback({ type: "error", message: data.error || "Failed to save draft." });
        return;
      }
      mergeLead(data.lead, data.stats);
      setDrawerFeedback({ type: "success", message: "Draft saved to database." });
    } catch {
      setDrawerFeedback({ type: "error", message: "Network error saving draft." });
    } finally {
      setBusyAction("");
    }
  }

  const demoCount = useMemo(
    () => leads.filter((l) => l.is_demo).length,
    [leads]
  );

  async function handleClearDemoLeads() {
    setBusyAction("clear-demo");
    try {
      const res = await fetch("/api/leads?demo=true", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to clear demo leads");
        return;
      }
      setLeads(data.leads || []);
      if (data.stats) setStats(data.stats);
      if (selectedLeadId && !(data.leads || []).some((l) => l.id === selectedLeadId)) {
        setSelectedLeadId(data.leads?.[0]?.id || null);
      }
      showToast(`Cleared ${data.deletedCount} demo lead${data.deletedCount === 1 ? "" : "s"}`);
    } catch {
      showToast("Network error clearing demo leads");
    } finally {
      setBusyAction("");
    }
  }

  async function handleTemplateChange(lead, templateVariant) {
    setBusyAction("template");
    setDrawerFeedback(null);
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_variant: templateVariant }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDrawerFeedback({ type: "error", message: data.error || "Failed to switch template." });
        return;
      }
      mergeLead(data.lead, data.stats);
      showToast(`Switched ${lead.business_name} to ${templateVariant}`);
    } catch {
      setDrawerFeedback({ type: "error", message: "Network error switching template." });
    } finally {
      setBusyAction("");
    }
  }

  async function handleTogglePreviewApproved(lead) {
    const nextValue = !Boolean(lead.preview_approved);
    setBusyAction("verify");
    setDrawerFeedback(null);
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preview_approved: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDrawerFeedback({ type: "error", message: data.error || "Failed to update verification." });
        return;
      }
      mergeLead(data.lead, data.stats);
      showToast(
        nextValue
          ? `Preview verified for ${lead.business_name}`
          : `Preview locked for ${lead.business_name}`
      );
    } catch {
      setDrawerFeedback({ type: "error", message: "Network error updating verification." });
    } finally {
      setBusyAction("");
    }
  }

  async function handleSendEmail(leadId, toEmail, subject, pitchBody) {
    setBusyAction("send");
    setDrawerFeedback(null);
    try {
      const res = await fetch("/api/leads/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, toEmail, subject, pitchBody }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDrawerFeedback({ type: "error", message: data.error || "Email dispatch failed." });
        return;
      }
      mergeLead(data.lead, data.stats);
      setDrawerFeedback({
        type: "success",
        message: `Dispatched via hello@solvexa.dpdns.org to ${data.lead.email}`,
      });
      showToast(`Pitch sent to ${data.lead.business_name}`);
    } catch {
      setDrawerFeedback({ type: "error", message: "Network error sending pitch." });
    } finally {
      setBusyAction("");
    }
  }

  async function handleAdvanceStage(lead, nextStatus, nextTitle) {
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        mergeLead(data.lead, data.stats);
        showToast(`Moved ${lead.business_name} to ${nextTitle}`);
      }
    } catch {
      showToast("Failed to update stage");
    }
  }

  function handleCopyLink(text) {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`Copied ${text}`);
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-gutter-xl bg-obsidian">
        <div className="w-full max-w-md rounded-lg bg-surface-container/90 backdrop-blur-md border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl">
          <div className="flex items-center gap-gutter-sm">
            <SolvexaLogo />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface">Solvexa</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                Obsidian Outreach CRM
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">Operator Sign In</h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Enter your admin dashboard password to access lead discovery, AI Pitch Studio, and SMTP dispatch.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface-variant">
                Admin Password
              </span>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_DASHBOARD_PASSWORD"
                className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            {authError && (
              <p className="font-body text-body-sm text-error">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors disabled:opacity-60"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{authLoading ? "Verifying..." : "Unlock CRM"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const capPct = Math.min(100, Math.round(((stats.sentToday || 0) / (stats.dailyCap || 25)) * 100));

  return (
    <div className="min-h-screen flex flex-col bg-obsidian">
      {/* 1. Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-obsidian/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-page-margin h-16 flex items-center justify-between gap-gutter-xl">
          <div className="flex items-center gap-gutter-xl">
            <a
              href="/"
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <SolvexaLogo />
              <span className="font-headline text-title-md text-on-surface tracking-tight">
                Solvexa
              </span>
            </a>

            <nav
              aria-label="Primary CRM views"
              className="flex items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-md border border-outline-variant"
            >
              {[
                ["discovery", "Lead Discovery"],
                ["pipeline", "Outreach Pipeline"],
                ["previews", "Client Previews"],
              ].map(([id, label]) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTab(id)}
                    className={
                      active
                        ? "px-gutter-md py-gutter-xs rounded bg-surface-container-high text-primary font-label text-label-md transition-colors duration-state-change ease-state-change"
                        : "px-gutter-md py-gutter-xs rounded text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change"
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-md">
            <div className="hidden lg:flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant">
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-on-surface-variant">
                hello@solvexa.dpdns.org
              </span>
              <span className="text-outline-variant">·</span>
              <span className="font-mono text-mono-sm text-primary">
                {stats.storageMode === "supabase" ? "Supabase" : "Local JSON"}
              </span>
            </div>

            {demoCount > 0 && (
              <button
                type="button"
                disabled={busyAction === "clear-demo"}
                onClick={handleClearDemoLeads}
                className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/50 font-label text-label-md transition-colors disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {busyAction === "clear-demo"
                    ? "Clearing..."
                    : `Clear Demo Leads (${demoCount})`}
                </span>
              </button>
            )}

            <button
              id="run-scraper-btn"
              type="button"
              onClick={() => setScraperOpen(true)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Radar className="w-4 h-4" aria-hidden="true" />
              <span>Run Scraper</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Lock Dashboard"
              aria-label="Lock Dashboard"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 1440px Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-page-margin py-section flex flex-col gap-section">
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-40 px-gutter-lg py-gutter-sm rounded-md bg-surface-container-high border border-primary/40 text-primary font-label text-label-md shadow-xl"
          >
            {toast}
          </div>
        )}

        {activeTab === "discovery" && (
          <>
            {/* 2. Top KPI Row (4 Metric Cards) */}
            <section
              aria-label="Outreach KPIs"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
            >
              <article className="group relative overflow-hidden h-full flex flex-col justify-between p-gutter-xl rounded-xl bg-[#0b0d12]/90 backdrop-blur-md border border-white/10 hover:border-primary/40 transition-colors">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" aria-hidden="true" />
                <header className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
                  <h2 className="font-label text-label-md text-on-surface-variant">
                    Total Scraped Leads
                  </h2>
                  <Compass className="w-4 h-4 text-primary" aria-hidden="true" />
                </header>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {Number(stats.totalLeads || 0).toLocaleString("en-US")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success/10 border border-success/25 font-label text-label-sm text-success tabular-nums">
                    Active DB
                  </span>
                </div>
              </article>

              <article className="group relative overflow-hidden h-full flex flex-col justify-between p-gutter-xl rounded-xl bg-[#0b0d12]/90 backdrop-blur-md border border-white/10 hover:border-primary/40 transition-colors">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" aria-hidden="true" />
                <header className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
                  <h2 className="font-label text-label-md text-on-surface-variant">
                    No-Website Qualified Leads
                  </h2>
                  <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                </header>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg text-primary tabular-nums">
                    {Number(stats.noWebsiteCount || 0).toLocaleString("en-US")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/25 font-label text-label-sm text-primary tabular-nums">
                    {stats.matchRate}% match
                  </span>
                </div>
              </article>

              <article className="group relative overflow-hidden h-full flex flex-col justify-between p-gutter-xl rounded-xl bg-[#0b0d12]/90 backdrop-blur-md border border-white/10 hover:border-primary/40 transition-colors">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" aria-hidden="true" />
                <header className="flex items-center justify-between gap-gutter-sm mb-gutter-sm">
                  <h2 className="font-label text-label-md text-on-surface-variant">
                    Pitches Sent Today
                  </h2>
                  <Send className="w-4 h-4 text-primary" aria-hidden="true" />
                </header>
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                      {stats.sentToday} / {stats.dailyCap}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Daily safety cap
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden"
                    role="progressbar"
                    aria-valuenow={stats.sentToday}
                    aria-valuemin={0}
                    aria-valuemax={stats.dailyCap}
                    aria-label="Daily outreach safety cap"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-surface-enter ease-surface-enter"
                      style={{ width: `${capPct}%` }}
                    />
                  </div>
                </div>
              </article>

              <article className="group relative overflow-hidden h-full flex flex-col justify-between p-gutter-xl rounded-xl bg-[#0b0d12]/90 backdrop-blur-md border border-white/10 hover:border-primary/40 transition-colors">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-success/45 to-transparent" aria-hidden="true" />
                <header className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
                  <h2 className="font-label text-label-md text-on-surface-variant">
                    Replies / Calls Booked
                  </h2>
                  <CalendarCheck className="w-4 h-4 text-success" aria-hidden="true" />
                </header>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {stats.repliedCount} / {stats.bookedCount}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success/10 border border-success/25 font-label text-label-sm text-success tabular-nums">
                    {stats.replyRate}% reply
                  </span>
                </div>
              </article>
            </section>

            {/* 3. Lead Discovery Search Bar */}
            <section
              aria-label="Lead Discovery Search"
              className="p-gutter-lg rounded-md bg-surface-container/80 backdrop-blur-md border border-outline-variant"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast(
                    `Showing ${filteredLeads.length} matching lead${filteredLeads.length === 1 ? "" : "s"}`
                  );
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
              >
                <div className="md:col-span-3">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Industry / Niche
                    </span>
                    <input
                      type="text"
                      value={nicheFilter}
                      onChange={(e) => setNicheFilter(e.target.value)}
                      placeholder="e.g. Private Dentists"
                      className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="md:col-span-3">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">City</span>
                    <div className="relative flex items-center">
                      <MapPin
                        className="w-4 h-4 text-outline absolute left-3 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                        placeholder="e.g. Austin, TX"
                        className="w-full pl-9 pr-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <div className="md:col-span-2">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Country
                    </span>
                    <select
                      value={countryFilter}
                      onChange={(e) => setCountryFilter(e.target.value)}
                      className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    >
                      <option value="All">All Markets</option>
                      <option value="US">US</option>
                      <option value="UK">UK</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                    </select>
                  </label>
                </div>

                <div className="md:col-span-2 flex items-center h-10">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={onlyNoWebsite}
                    onClick={() => setOnlyNoWebsite((v) => !v)}
                    className="w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant hover:border-outline transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="font-label text-label-sm text-on-surface text-left leading-tight">
                      Only Businesses Without Website
                    </span>
                    <span
                      className={`relative inline-flex shrink-0 w-9 h-5 rounded-full transition-colors duration-state-change ${
                        onlyNoWebsite ? "bg-primary" : "bg-surface-container-highest"
                      }`}
                    >
                      <span
                        className={`inline-block w-4 h-4 rounded-full transform translate-y-0.5 transition-transform duration-state-change ${
                          onlyNoWebsite
                            ? "bg-on-primary translate-x-4"
                            : "bg-on-surface-variant translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Find Leads</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Split Workspace: Main Leads Table + Right Slide-Over Drawer */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
              <section aria-label="Qualified Leads Table" className="xl:col-span-8 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <h1 className="font-headline text-headline-md text-on-surface">
                      Discovered Businesses
                    </h1>
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {filteredLeads.length} {filteredLeads.length === 1 ? "lead" : "leads"}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto rounded-lg bg-surface-container-low/80 backdrop-blur-md border border-outline-variant">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container/60">
                        <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-md text-on-surface-variant">
                          Business Name
                        </th>
                        <th scope="col" className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface-variant">
                          City &amp; Country
                        </th>
                        <th scope="col" className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface-variant">
                          Rating &amp; Reviews
                        </th>
                        <th scope="col" className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface-variant">
                          Website Status
                        </th>
                        <th scope="col" className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface-variant">
                          AI Pitch Status
                        </th>
                        <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-md text-on-surface-variant text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {filteredLeads.map((lead) => {
                        const isSelected = selectedLead?.id === lead.id;
                        const pitchBadge = formatPitchStatus(lead);
                        return (
                          <tr
                            key={lead.id}
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedLeadId(lead.id);
                              setDrawerFeedback(null);
                            }}
                            className={
                              isSelected
                                ? "bg-surface-container-high/80 transition-colors duration-state-change ease-state-change cursor-pointer"
                                : "hover:bg-surface-container/60 transition-colors duration-state-change ease-state-change cursor-pointer"
                            }
                          >
                            <td className="px-gutter-md py-gutter-md">
                              <div className="flex flex-col gap-gutter-xs">
                                <div className="flex items-center gap-gutter-xs">
                                  <span className="font-label text-label-lg text-on-surface">
                                    {lead.business_name}
                                  </span>
                                  {lead.preview_approved && (
                                    <ShieldCheck
                                      className="w-3.5 h-3.5 text-success shrink-0"
                                      title="Preview Verified"
                                      aria-label="Preview Verified"
                                    />
                                  )}
                                </div>
                                <span className="font-body text-body-sm text-on-surface-variant">
                                  {lead.category}
                                </span>
                              </div>
                            </td>
                            <td className="px-gutter-sm py-gutter-md font-body text-body-md text-on-surface-variant whitespace-nowrap">
                              {lead.city || "Local"} · {lead.country}
                            </td>
                            <td className="px-gutter-sm py-gutter-md font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                              <span className="inline-flex items-center gap-gutter-xs">
                                <Star className="w-3.5 h-3.5 text-primary fill-primary" aria-hidden="true" />
                                <span>
                                  {lead.rating} ({lead.review_count})
                                </span>
                              </span>
                            </td>
                            <td className="px-gutter-sm py-gutter-md">
                              {lead.website_status === "NO_WEBSITE" ? (
                                <span
                                  role="status"
                                  className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm whitespace-nowrap"
                                >
                                  No Website
                                </span>
                              ) : (
                                <span
                                  role="status"
                                  className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-amber-container text-on-amber-container border border-amber/30 font-label text-label-sm whitespace-nowrap"
                                >
                                  Outdated
                                </span>
                              )}
                            </td>
                            <td className={`px-gutter-sm py-gutter-md font-label text-label-md whitespace-nowrap ${pitchBadge.cls}`}>
                              {pitchBadge.label}
                            </td>
                            <td className="px-gutter-md py-gutter-md text-right">
                              <div className="inline-flex items-center justify-end gap-gutter-xs">
                                <a
                                  href={`/preview/${lead.preview_slug || lead.id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                                >
                                  Preview Site
                                </a>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedLeadId(lead.id);
                                    if (!lead.pitch_subject) {
                                      handleGeneratePitch(lead);
                                    } else {
                                      document.getElementById("drawer-subject")?.focus();
                                    }
                                  }}
                                  className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                                >
                                  Edit Pitch
                                </button>
                                <button
                                  type="button"
                                  disabled={!lead.preview_approved}
                                  title={
                                    lead.preview_approved
                                      ? "Send pitch email"
                                      : "Verify preview first before sending"
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedLeadId(lead.id);
                                    if (lead.email && lead.pitch_subject && lead.pitch_body) {
                                      handleSendEmail(
                                        lead.id,
                                        lead.email,
                                        lead.pitch_subject,
                                        lead.pitch_body
                                      );
                                    } else {
                                      setDrawerFeedback({
                                        type: "error",
                                        message: !lead.pitch_subject
                                          ? "Generate an AI pitch first, then enter prospect email."
                                          : "Enter prospect email in the drawer to send.",
                                      });
                                    }
                                  }}
                                  className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-sm whitespace-nowrap transition-colors duration-state-change disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  Send Email
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {!filteredLeads.length && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-gutter-xl py-gutter-xl text-center font-body text-body-md text-on-surface-variant"
                          >
                            No leads match these filters. Click <strong>Run Scraper</strong> to discover or import new prospects.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <PitchDrawer
                lead={selectedLead}
                onClose={() => setSelectedLeadId(null)}
                onGeneratePitch={handleGeneratePitch}
                onSaveEdits={handleSaveEdits}
                onTogglePreviewApproved={handleTogglePreviewApproved}
                onTemplateChange={handleTemplateChange}
                onSendEmail={handleSendEmail}
                onCopyLink={handleCopyLink}
                busyAction={busyAction}
                feedback={drawerFeedback}
              />
            </div>
          </>
        )}

        {activeTab === "pipeline" && (
          <PipelineBoard
            leads={leads}
            onAdvanceStage={handleAdvanceStage}
            onSelectLead={(lead) => {
              setSelectedLeadId(lead.id);
              setActiveTab("discovery");
            }}
          />
        )}

        {activeTab === "previews" && (
          <PreviewsGallery
            leads={leads}
            onCopyLink={handleCopyLink}
            onToast={showToast}
            onTogglePreviewApproved={handleTogglePreviewApproved}
          />
        )}
      </main>

      <ScraperModal
        open={scraperOpen}
        onClose={() => setScraperOpen(false)}
        initialFilters={{
          industry: nicheFilter || "Private Dentists",
          city: cityFilter || "Austin, TX",
          country: countryFilter,
        }}
        onDiscovered={(data) => {
          if (data.leads?.length) {
            setLeads((prev) => [...data.leads, ...prev]);
            setSelectedLeadId(data.leads[0].id);
          }
          if (data.stats) setStats(data.stats);
          showToast(
            `Imported ${data.insertedCount} new lead${data.insertedCount === 1 ? "" : "s"} (${data.source})`
          );
        }}
      />
    </div>
  );
}
