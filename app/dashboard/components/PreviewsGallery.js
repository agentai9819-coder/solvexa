"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  ExternalLink,
  Eye,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { TEMPLATE_OPTIONS, inferTemplateVariant } from "../../../lib/templates";

function pickFallbackImage(category) {
  const c = String(category || "").toLowerCase();
  if (c.includes("build") || c.includes("arch") || c.includes("home")) return "/builder.webp";
  if (c.includes("dent") || c.includes("clinic") || c.includes("aesthet") || c.includes("med")) {
    return "/clinic.webp";
  }
  return "/service.webp";
}

function formatViewedTime(iso) {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function PreviewsGallery({
  leads,
  onCopyLink,
  onToast,
  onTogglePreviewApproved,
}) {
  const [activeMarket, setActiveMarket] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const previewLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads
      .filter((l) => Boolean(l.preview_slug))
      .filter((item) => {
        if (activeMarket !== "All" && item.country !== activeMarket) return false;
        if (
          q &&
          !item.business_name.toLowerCase().includes(q) &&
          !item.city.toLowerCase().includes(q) &&
          !item.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [leads, activeMarket, searchQuery]);

  const verifiedCount = previewLeads.filter((l) => l.preview_approved).length;
  const totalViews = previewLeads.reduce((acc, l) => acc + Number(l.view_count || 0), 0);
  const viewedLeadsCount = previewLeads.filter((l) => Number(l.view_count || 0) > 0).length;
  const positiveLeadsCount = previewLeads.filter((l) =>
    ["REPLIED", "CALL_BOOKED", "CLOSED_WON"].includes(l.status)
  ).length;
  const previewToReply = viewedLeadsCount
    ? ((positiveLeadsCount / viewedLeadsCount) * 100).toFixed(1)
    : "0.0";

  const markets = ["All", "US", "UK", "Germany", "France"];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section
        aria-label="Client Previews Overview"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg pb-gutter-lg border-b border-outline-variant"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Client Previews</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Inspect each prospect’s authentic details, track live prospect opens, and verify previews before sending.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Live Concepts</span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {previewLeads.length}
            </span>
          </div>
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Prospect Opens</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {totalViews} ({verifiedCount} verified)
            </span>
          </div>
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">View-to-Reply</span>
            <span className="font-headline text-headline-md text-success tabular-nums">
              {previewToReply}%
            </span>
          </div>
        </div>
      </section>

      <section
        aria-label="Filter Client Previews"
        className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter by market">
          {markets.map((market) => {
            const selected = activeMarket === market;
            return (
              <button
                key={market}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveMarket(market)}
                className={
                  selected
                    ? "px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-md transition-colors duration-state-change"
                    : "px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
                }
              >
                {market === "All" ? "All Markets" : market}
              </button>
            );
          })}
        </div>

        <div className="relative flex items-center w-64">
          <Search
            className="w-4 h-4 text-outline absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search concepts..."
            aria-label="Search concepts"
            className="w-full pl-9 pr-gutter-md py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </section>

      <section
        aria-label="3D Concept Gallery"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {previewLeads.map((item) => {
          const previewPath = `/preview/${item.preview_slug}`;
          const displayUrl = `solvexa.dpdns.org${previewPath}`;
          const isVerified = Boolean(item.preview_approved);
          const fallbackSrc = pickFallbackImage(item.category);
          const tplId = item.template_variant || inferTemplateVariant(item.category);
          const tplLabel = TEMPLATE_OPTIONS.find((t) => t.id === tplId)?.label || "Obsidian Flagship";
          const views = Number(item.view_count || 0);
          const lastViewed = formatViewedTime(item.last_viewed_at);

          return (
            <article
              key={item.id}
              className="h-full flex flex-col justify-between rounded-md bg-surface-container-low/80 backdrop-blur-md border border-outline-variant overflow-hidden hover:border-primary/50 transition-colors duration-state-change"
            >
              <div className="flex flex-col">
                <div className="relative w-full h-48 bg-surface-container-lowest border-b border-outline-variant overflow-hidden">
                  <img
                    src={item.photo_url || fallbackSrc}
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + fallbackSrc) {
                        e.currentTarget.src = fallbackSrc;
                      }
                    }}
                    alt={`Website concept for ${item.business_name}`}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent flex items-end justify-between p-gutter-md gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary truncate">
                      {tplLabel} · {item.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-sm shrink-0 border ${
                        isVerified
                          ? "bg-success-container/80 text-on-success-container border-success/40"
                          : "bg-amber-container/80 text-on-amber-container border-amber/40"
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                </div>

                <div className="p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <h2 className="font-title text-title-md text-on-surface">
                        {item.business_name}
                      </h2>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.city || "Local"} · {item.country}
                      </span>
                    </div>
                    {item.website_status === "NO_WEBSITE" ? (
                      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm shrink-0">
                        No Website
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-amber-container text-on-amber-container border border-amber/30 font-label text-label-sm shrink-0">
                        Outdated
                      </span>
                    )}
                  </header>

                  <div className="flex items-center justify-between gap-gutter-sm text-body-sm">
                    <span className="truncate text-on-surface-variant">
                      {item.address || item.services || item.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-mono-sm whitespace-nowrap shrink-0 ${
                        views > 0 ? "text-success" : "text-on-surface-variant"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      {views > 0
                        ? `Viewed ${views}x${lastViewed ? ` · ${lastViewed}` : ""}`
                        : "0 opens"}
                    </span>
                  </div>

                  <div className="p-gutter-sm rounded bg-surface-container-lowest border border-outline-variant flex items-center justify-between gap-gutter-sm">
                    <a
                      href={previewPath}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-mono-sm text-primary hover:underline truncate"
                    >
                      {displayUrl}
                    </a>
                    <button
                      type="button"
                      onClick={() => onCopyLink(`https://${displayUrl}`)}
                      aria-label={`Copy link for ${item.business_name}`}
                      className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <footer className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <a
                    href={previewPath}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary font-label text-label-md transition-colors duration-state-change"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Live Preview</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onCopyLink(`https://${displayUrl}`);
                      onToast(`Share link copied for ${item.business_name}`);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-md transition-colors duration-state-change"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Share Concept</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onTogglePreviewApproved(item)}
                  className={`w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border font-label text-label-sm transition-colors ${
                    isVerified
                      ? "bg-success-container/40 border-success/40 text-success hover:bg-success-container/60"
                      : "bg-surface-container-lowest border-outline-variant text-amber hover:border-primary"
                  }`}
                >
                  {isVerified ? (
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {isVerified ? "Preview Verified ✓ (Click to Lock)" : "Mark Preview Verified"}
                  </span>
                </button>
              </footer>
            </article>
          );
        })}
      </section>
    </div>
  );
}
