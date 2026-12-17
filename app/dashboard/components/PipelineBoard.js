"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Search, Star } from "lucide-react";

const STAGES = [
  { id: "LEAD_DISCOVERED", title: "Lead Discovered", accent: "text-on-surface-variant", dot: "bg-outline" },
  { id: "PREVIEW_BUILT", title: "3D Preview Built", accent: "text-tertiary", dot: "bg-tertiary" },
  { id: "PITCHED", title: "Pitch Sent", accent: "text-primary", dot: "bg-primary" },
  { id: "CALL_BOOKED", title: "Call Booked", accent: "text-amber", dot: "bg-amber" },
  { id: "CLOSED_WON", title: "Closed Won", accent: "text-success", dot: "bg-success" },
];

function mapLeadToStage(status) {
  if (status === "REPLIED") return "CALL_BOOKED";
  if (status === "DISCOVERED") return "LEAD_DISCOVERED";
  if (STAGES.some((s) => s.id === status)) return status;
  return "LEAD_DISCOVERED";
}

function formatCurrency(val) {
  return "$" + Number(val || 0).toLocaleString("en-US");
}

export default function PipelineBoard({ leads, onAdvanceStage, onSelectLead }) {
  const [activeMarket, setActiveMarket] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (activeMarket !== "All" && lead.country !== activeMarket) return false;
      if (
        q &&
        !lead.business_name.toLowerCase().includes(q) &&
        !lead.city.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, activeMarket, searchQuery]);

  const { activeSum, closedSum, replyToClose } = useMemo(() => {
    let active = 0;
    let closed = 0;
    let positive = 0;
    let won = 0;
    for (const lead of filteredLeads) {
      const stage = mapLeadToStage(lead.status);
      const val = Number(lead.deal_value || 4800);
      if (stage === "CLOSED_WON") {
        closed += val;
        won++;
        positive++;
      } else {
        active += val;
        if (stage === "CALL_BOOKED" || lead.status === "REPLIED") positive++;
      }
    }
    return {
      activeSum: active,
      closedSum: closed,
      replyToClose: positive ? ((won / positive) * 100).toFixed(1) : "0.0",
    };
  }, [filteredLeads]);

  const markets = ["All", "US", "UK", "Germany", "France"];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section
        aria-label="Pipeline Overview"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg pb-gutter-lg border-b border-outline-variant"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Outreach Pipeline</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Track bespoke 3D website deals from scraped local lead to closed retainer across US and European markets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Active Pipeline</span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {formatCurrency(activeSum)}
            </span>
          </div>
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Closed This Month</span>
            <span className="font-headline text-headline-md text-success tabular-nums">
              {formatCurrency(closedSum)}
            </span>
          </div>
          <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/80 border border-outline-variant flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Reply-to-Close</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {replyToClose}%
            </span>
          </div>
        </div>
      </section>

      <section
        aria-label="Pipeline Filters"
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
            placeholder="Filter businesses..."
            aria-label="Filter businesses"
            className="w-full pl-9 pr-gutter-md py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </section>

      <section
        aria-label="Kanban Pipeline Board"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-gutter-md items-start"
      >
        {STAGES.map((stage, stageIdx) => {
          const stageLeads = filteredLeads.filter((l) => mapLeadToStage(l.status) === stage.id);
          const stageTotal = stageLeads.reduce((acc, l) => acc + Number(l.deal_value || 4800), 0);
          const nextStage = STAGES[stageIdx + 1];

          return (
            <div
              key={stage.id}
              className="flex flex-col gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low/70 backdrop-blur-md border border-outline-variant min-h-[540px]"
            >
              <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className={`w-2 h-2 rounded-full ${stage.dot}`} aria-hidden="true" />
                    <h2 className="font-label text-label-md text-on-surface">{stage.title}</h2>
                  </div>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {stageLeads.length}
                  </span>
                </div>
                <span className={`font-mono text-mono-sm tabular-nums ${stage.accent}`}>
                  {formatCurrency(stageTotal)}
                </span>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                {stageLeads.map((lead) => (
                  <article
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className="p-gutter-md rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary/50 transition-colors duration-state-change flex flex-col gap-gutter-sm cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-label text-label-lg text-on-surface leading-snug">
                          {lead.business_name}
                        </h3>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {lead.city || "Local"} · {lead.country}
                        </span>
                      </div>
                      <span className="font-mono text-mono-sm text-on-surface tabular-nums shrink-0">
                        {formatCurrency(lead.deal_value || 4800)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-gutter-xs">
                      {lead.website_status === "NO_WEBSITE" ? (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm">
                          No Website
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-amber-container text-on-amber-container border border-amber/30 font-label text-label-sm">
                          Outdated
                        </span>
                      )}
                      <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant tabular-nums">
                        <Star className="w-3.5 h-3.5 text-primary fill-primary" aria-hidden="true" />
                        {lead.rating}
                      </span>
                    </div>

                    <p className="font-mono text-mono-sm text-on-surface-variant truncate">
                      {lead.preview_slug
                        ? `solvexa.dpdns.org/preview/${lead.preview_slug}`
                        : `${lead.review_count || 0} Google reviews`}
                    </p>

                    <footer className="pt-gutter-xs border-t border-outline-variant flex items-center justify-end">
                      {nextStage ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAdvanceStage(lead, nextStage.id, nextStage.title);
                          }}
                          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant hover:border-primary text-primary font-label text-label-sm transition-colors duration-state-change"
                        >
                          <span>Move to {nextStage.title.split(" ")[0]}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-success">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Won
                        </span>
                      )}
                    </footer>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
