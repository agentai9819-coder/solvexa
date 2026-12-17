"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CircleCheck,
  Compass,
  ExternalLink,
  Hammer,
  MapPin,
  Phone,
  Shield,
  Star,
} from "lucide-react";
import { parseServices, useLeadClaim } from "./useLeadClaim";

export default function CraftIndustrialTemplate({ lead }) {
  const {
    selectedPlan,
    setSelectedPlan,
    name,
    setName,
    email,
    setEmail,
    status,
    submitClaim,
  } = useLeadClaim(lead, "Flagship Authority");

  const [imgSrc, setImgSrc] = useState(lead.photo_url || "/builder.webp");

  useEffect(() => {
    setImgSrc(lead.photo_url || "/builder.webp");
  }, [lead.photo_url]);

  const capabilities = parseServices(lead.services, [
    "Architectural Planning & Design-Build",
    "Structural Craftsmanship & Materials",
    "Turnkey Commercial & Residential Delivery",
  ]);

  return (
    <div className="min-h-screen bg-[#141517] text-[#F4F4F5]">
      {/* Architectural Grid Header */}
      <header className="sticky top-0 z-30 border-b border-white/15 bg-[#141517]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 bg-[#E07A2B] text-[#141517] font-mono font-bold text-sm shrink-0">
              <Hammer size={17} />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-bold tracking-tight text-base text-white truncate">
                {lead.business_name}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#E07A2B] truncate">
                {lead.city || lead.country} · {lead.category}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {lead.phone && (
              <a
                href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                className="hidden md:inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 hover:text-[#E07A2B]"
              >
                <Phone size={13} className="text-[#E07A2B]" />
                {lead.phone}
              </a>
            )}
            <a
              href="#quote"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E07A2B] text-[#141517] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#f18f43] transition-colors"
            >
              <span>Request Quote</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>

      {/* Bold Architectural Hero */}
      <section className="border-b border-white/15">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
              <span className="px-2.5 py-1 border border-[#E07A2B]/50 text-[#E07A2B] bg-[#E07A2B]/10">
                {lead.category}
              </span>
              <span>
                {lead.city ? `${lead.city}, ` : ""}
                {lead.country}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.03] text-white">
              Precision Built by{" "}
              <span className="text-[#E07A2B]">{lead.business_name}.</span>
            </h1>

            <p className="text-lg text-zinc-300 max-w-2xl leading-relaxed">
              Proven across {lead.review_count || 0} verified client reviews ({lead.rating}★) in{" "}
              {lead.city || lead.country}. High-ticket residential and commercial clients evaluate structural credibility before calling—this site converts local searches into qualified project briefs.
            </p>

            {/* Spec Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/15 bg-[#1D1F23]">
              <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/15">
                <div className="font-mono text-[11px] uppercase text-zinc-400">Verified Rating</div>
                <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-white">
                  <Star size={16} className="text-[#E07A2B] fill-[#E07A2B]" />
                  <span>{lead.rating}</span>
                  <span className="text-xs font-normal text-zinc-400">
                    ({lead.review_count || 0})
                  </span>
                </div>
              </div>

              <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/15">
                <div className="font-mono text-[11px] uppercase text-zinc-400">Direct Dispatch</div>
                <div className="mt-1 font-mono text-sm text-white truncate">
                  {lead.phone || "Available on Request"}
                </div>
              </div>

              <div className="p-4">
                <div className="font-mono text-[11px] uppercase text-zinc-400">Service Base</div>
                <div className="mt-1 text-sm text-white truncate">
                  {lead.address || `${lead.city || "Local"}, ${lead.country}`}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#quote"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#E07A2B] text-[#141517] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#f18f43] transition-colors"
              >
                <span>Start Project Estimate</span>
                <ArrowUpRight size={15} />
              </a>
              {lead.google_maps_url && (
                <a
                  href={lead.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/20 text-white font-mono text-xs uppercase tracking-wider hover:border-[#E07A2B]"
                >
                  <span>Google Maps Profile</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-white/15 bg-[#1D1F23] p-2">
              <img
                src={imgSrc}
                onError={() => {
                  if (imgSrc !== "/builder.webp") setImgSrc("/builder.webp");
                }}
                alt={`${lead.business_name} project showcase`}
                className="w-full h-[380px] object-cover"
              />
              <div className="p-3 flex items-center justify-between font-mono text-xs text-zinc-400 border-t border-white/10 mt-2">
                <span className="truncate text-white">{lead.business_name}</span>
                <span className="text-[#E07A2B] shrink-0">
                  {lead.photo_url ? "VERIFIED PHOTO" : "PORTFOLIO STUDY"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Service Area */}
      <section className="bg-[#F4F4F5] text-[#141517] border-b border-zinc-300">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#B85712] font-bold">
                Scope &amp; Service Matrix
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                Engineered for {lead.city || lead.country}
              </h2>
            </div>
            {lead.address && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700">
                <MapPin size={15} className="text-[#B85712]" />
                {lead.address}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-zinc-300 bg-white">
            {capabilities.map((cap, i) => (
              <article
                key={cap}
                className={`p-7 flex flex-col justify-between gap-4 ${
                  i < capabilities.length - 1 ? "border-b md:border-b-0 md:border-r border-zinc-300" : ""
                }`}
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#B85712]">
                    0{i + 1} // CAPABILITY
                  </span>
                  <h3 className="text-xl font-bold mt-2 text-zinc-900">{cap}</h3>
                  <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                    Dedicated project management, verified site standards, and clear milestone execution across {lead.city || "your region"}.
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 pt-2 border-t border-zinc-200">
                  <Shield size={14} className="text-[#B85712]" />
                  <span>Licensed &amp; Reviewed ({lead.rating}★)</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Instant Quote Request Form */}
      <section id="quote" className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-5">
          <span className="font-mono text-xs uppercase tracking-widest text-[#E07A2B]">
            Solvexa Build Launch · 5 Days
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Claim This Flagship Website for {lead.business_name}
          </h2>
          <p className="text-zinc-300 leading-relaxed">
            Built to capture high-value project inquiries in {lead.city || lead.country}. Choose a build tier and confirm your email to review the full multi-page deployment.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              ["Signature Launch", "$490", "3-page build, quote intake & local SEO"],
              ["Flagship Authority", "$890", "6 pages, project gallery & area pages"],
            ].map(([planName, price, summary]) => {
              const active = selectedPlan === planName;
              return (
                <button
                  key={planName}
                  type="button"
                  onClick={() => setSelectedPlan(planName)}
                  className={`text-left p-4 border transition-colors ${
                    active
                      ? "bg-[#22252A] border-[#E07A2B]"
                      : "bg-[#1D1F23] border-white/15 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs uppercase font-bold text-white">
                      {planName}
                    </span>
                    {active && <Check size={16} className="text-[#E07A2B]" />}
                  </div>
                  <div className="text-2xl font-bold text-[#E07A2B] mt-1">{price}</div>
                  <p className="text-xs text-zinc-400 mt-1">{summary}</p>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={submitClaim}
          className="lg:col-span-6 p-6 sm:p-8 bg-[#1D1F23] border border-white/15 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-xl font-bold text-white">Instant Quote &amp; Launch Brief</h3>
              <p className="font-mono text-xs text-[#E07A2B] uppercase mt-0.5">
                Selected: {selectedPlan}
              </p>
            </div>
            <Compass size={20} className="text-[#E07A2B]" />
          </div>

          <label className="flex flex-col gap-1.5 text-sm text-zinc-200">
            <span className="font-mono text-xs uppercase text-zinc-400">Your Name</span>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marcus Voss"
              className="w-full px-3.5 py-2.5 bg-[#141517] border border-white/15 text-white focus:border-[#E07A2B] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-zinc-200">
            <span className="font-mono text-xs uppercase text-zinc-400">Work Email</span>
            <input
              type="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="projects@yourcompany.com"
              className="w-full px-3.5 py-2.5 bg-[#141517] border border-white/15 text-white focus:border-[#E07A2B] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={status.stage === "sending"}
            className="mt-2 w-full py-3.5 bg-[#E07A2B] text-[#141517] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#f18f43] transition-colors disabled:opacity-60"
          >
            {status.stage === "sending"
              ? "Submitting..."
              : `Approve ${lead.business_name} Build (${selectedPlan})`}
          </button>

          {status.stage === "success" && (
            <div className="flex items-start gap-2 p-3 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-sm">
              <CircleCheck size={18} className="shrink-0 mt-0.5" />
              <span>{status.message}</span>
            </div>
          )}

          {status.stage === "error" && (
            <p className="text-sm text-red-400">{status.message}</p>
          )}
        </form>
      </section>
    </div>
  );
}
