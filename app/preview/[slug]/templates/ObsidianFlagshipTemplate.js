"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CircleCheck,
  Compass,
  ExternalLink,
  Globe2,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { parseServices, useLeadClaim } from "./useLeadClaim";
import { RiftTransition, WarpedGrid } from "../../../components/signature-motion";

const Sculpture = dynamic(() => import("../../../sculpture"), {
  ssr: false,
  loading: () => <Fallback />,
});

function Fallback() {
  return (
    <div className="fallback" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}

export default function ObsidianFlagshipTemplate({ lead }) {
  const pointer = useRef({ x: 0, y: 0 });
  const [webgl, setWebgl] = useState(false);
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

  const [imgSrc, setImgSrc] = useState(lead.photo_url || "/service.webp");

  useEffect(() => {
    setImgSrc(lead.photo_url || "/service.webp");
  }, [lead.photo_url]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (gl) {
      setWebgl(true);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }, []);

  const serviceItems = parseServices(lead.services, []);
  const pillars = [
    ["Sub-0.8s Edge Delivery", "Engineered on global edge infrastructure so executive visitors never wait."],
    ["Bespoke Conversion Flow", "Private consultation intake routed directly to your partner desk."],
    ["100% Code Ownership", "One-time studio build—zero recurring agency retainers or lock-in."],
  ];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-[#DFE2EE]">
      {/* Sticky Bespoke Concept Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0F17]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#3F2E03] border border-[#F3D59B]/40 text-[#F3D59B] shrink-0">
              <Sparkles size={16} />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm text-[#DFE2EE] truncate">
                {lead.business_name}
              </span>
              <span className="text-[11px] font-mono text-[#F3D59B] uppercase tracking-wider truncate">
                Private 3D Flagship · Solvexa
              </span>
            </div>
          </div>

          <a
            href="#claim-concept"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F3D59B] text-[#3F2E03] font-semibold text-xs sm:text-sm hover:bg-[#FDDFA4] transition-colors shrink-0"
          >
            <span>Claim This Site</span>
            <ArrowRight size={15} />
          </a>
        </div>
      </header>

      {/* Hero with Interactive 3D Sculpture */}
      <section
        className="relative overflow-hidden border-b border-white/10"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: ((e.clientX - b.left) / b.width) * 2 - 1,
            y: ((e.clientY - b.top) / b.height) * 2 - 1,
          };
        }}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
        }}
      >
        <WarpedGrid stroke="rgba(243, 213, 155, 0.14)" highlight="rgba(243, 213, 155, 0.28)" />
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6 relative z-10">
            <div className="inline-flex flex-wrap items-center gap-2 self-start px-3 py-1.5 rounded-full bg-[#181C24] border border-[#F3D59B]/30 text-xs font-mono text-[#F3D59B]">
              <MapPin size={13} />
              <span>
                {lead.city ? `${lead.city}, ` : ""}
                {lead.country}
              </span>
              <span>•</span>
              <span>{lead.category}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.06] text-[#F8FAFC]">
              {lead.business_name}{" "}
              <span className="block text-[#F3D59B] mt-1">
                Engineered for Instant Authority.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#A8ABB6] max-w-xl leading-relaxed">
              High-value clients in {lead.city || lead.country} choose the firm that commands clear digital authority. This bespoke 3D flagship elevates {lead.business_name} ahead of every regional competitor.
            </p>

            <div className="flex flex-wrap items-center gap-3 text-sm text-[#DFE2EE]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141821] border border-white/10">
                <Star size={15} className="text-[#F3D59B] fill-[#F3D59B]" />
                <strong>{lead.rating}</strong>
                <span className="text-[#A8ABB6]">({lead.review_count || 0} Google reviews)</span>
              </span>

              {lead.phone && (
                <a
                  href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141821] border border-white/10 hover:border-[#F3D59B]/50 font-mono text-xs text-[#DFE2EE]"
                >
                  <Phone size={14} className="text-[#F3D59B]" />
                  {lead.phone}
                </a>
              )}

              {lead.google_maps_url && (
                <a
                  href={lead.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141821] border border-white/10 hover:border-[#F3D59B]/50 font-mono text-xs text-[#F3D59B]"
                >
                  <span>Google Profile</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            {lead.address && (
              <div className="inline-flex items-start gap-2 text-sm text-[#A8ABB6]">
                <MapPin size={16} className="text-[#F3D59B] shrink-0 mt-0.5" />
                <span>{lead.address}</span>
              </div>
            )}

            {serviceItems.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {serviceItems.map((srv) => (
                  <span
                    key={srv}
                    className="px-3 py-1 rounded-full bg-[#141821] border border-[#F3D59B]/20 text-xs text-[#DFE2EE]"
                  >
                    {srv}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#claim-concept"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F3D59B] text-[#3F2E03] font-semibold text-sm hover:bg-[#FDDFA4] transition-colors"
              >
                <span>Launch {lead.business_name} Online</span>
                <ArrowRight size={16} />
              </a>
              <a
                href="#architecture"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141821] border border-white/15 text-[#DFE2EE] font-semibold text-sm hover:border-[#F3D59B]/60 transition-colors"
              >
                Inspect Concept Specs
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-[360px] md:h-[440px] flex items-center justify-center">
            <div className="absolute inset-4 rounded-full bg-radial from-[#405370]/35 via-transparent to-transparent border border-[#F3D59B]/15 pointer-events-none" />
            <div className="w-full h-full">
              {webgl ? (
                <SceneBoundary>
                  <Sculpture
                    pointer={pointer}
                    active={true}
                    onContextLost={() => setWebgl(false)}
                  />
                </SceneBoundary>
              ) : (
                <Fallback />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Niche Visual & Value Architecture */}
      <section id="architecture" className="max-w-6xl mx-auto px-6 py-16 md:py-20 flex flex-col gap-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/10 bg-[#141821] relative">
            <img
              src={imgSrc}
              onError={() => {
                if (imgSrc !== "/service.webp") setImgSrc("/service.webp");
              }}
              alt={`${lead.business_name} ${lead.photo_url ? "Google Business photo" : "concept direction"}`}
              className="w-full h-72 object-cover"
            />
            <div className="px-4 py-2.5 bg-[#0A0E16]/90 border-t border-white/10 flex items-center justify-between text-xs text-[#A8ABB6]">
              <span className="truncate font-medium text-[#DFE2EE]">{lead.business_name}</span>
              <span className="font-mono text-[#F3D59B] shrink-0">
                {lead.photo_url ? "Verified Business Photo" : lead.category}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {pillars.map(([title, desc], idx) => {
              const Icon = idx === 0 ? Zap : idx === 1 ? Compass : ShieldCheck;
              return (
                <article
                  key={title}
                  className="p-5 rounded-xl bg-[#141821] border border-white/10 flex flex-col gap-3"
                >
                  <Icon size={20} className="text-[#F3D59B]" />
                  <h2 className="text-base font-semibold text-[#F8FAFC]">{title}</h2>
                  <p className="text-sm text-[#A8ABB6] leading-relaxed">{desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Claim / CTA Section wired directly to POST /api/lead */}
      <section id="claim-concept" className="border-t border-white/10 bg-[#111621]">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-mono text-xs uppercase tracking-widest text-[#F3D59B]">
              5-Day Turnkey Launch
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-[#F8FAFC]">
              Ready to take {lead.business_name} live?
            </h2>
            <p className="text-base text-[#A8ABB6] leading-relaxed">
              We have already drafted the 3D flagship direction for {lead.business_name}
              {lead.city ? ` in ${lead.city}` : ""}. Confirm your preferred launch tier and email below—zero upfront commitment until you review your full multi-page build.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                ["Signature Launch", "$490", "3-page bespoke site, SEO schema & edge hosting"],
                ["Flagship Authority", "$890", "Up to 6 pages, interactive 3D hero & booking flow"],
              ].map(([planName, price, summary]) => {
                const active = selectedPlan === planName;
                return (
                  <button
                    key={planName}
                    type="button"
                    onClick={() => setSelectedPlan(planName)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? "bg-[#1C2333] border-[#F3D59B]"
                        : "bg-[#141821] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#F8FAFC]">{planName}</span>
                      {active && <Check size={16} className="text-[#F3D59B]" />}
                    </div>
                    <div className="text-2xl font-semibold text-[#F3D59B] mt-1">{price}</div>
                    <p className="text-xs text-[#A8ABB6] mt-1">{summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={submitClaim}
            className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#141821] border border-white/10 flex flex-col gap-4"
          >
            <h3 className="text-xl font-semibold text-[#F8FAFC]">
              Approve Concept for {lead.business_name}
            </h3>
            <p className="text-xs font-mono text-[#F3D59B] uppercase tracking-wider">
              Selected Package: {selectedPlan}
            </p>

            <label className="flex flex-col gap-1.5 text-sm text-[#DFE2EE]">
              <span>Your Name</span>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Elena Mercer"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0E16] border border-white/15 text-[#DFE2EE] focus:border-[#F3D59B] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-[#DFE2EE]">
              <span>Work Email</span>
              <input
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourbusiness.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0E16] border border-white/15 text-[#DFE2EE] focus:border-[#F3D59B] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={status.stage === "sending"}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F3D59B] text-[#3F2E03] font-semibold text-sm hover:bg-[#FDDFA4] transition-colors disabled:opacity-60"
            >
              <span>
                {status.stage === "sending"
                  ? "Submitting Request..."
                  : `Request ${selectedPlan} Build`}
              </span>
              <ArrowRight size={16} />
            </button>

            {status.stage === "success" && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#003825]/60 border border-[#45DFA4]/40 text-[#68FCBF] text-sm">
                <CircleCheck size={18} className="shrink-0 mt-0.5" />
                <span>{status.message}</span>
              </div>
            )}

            {status.stage === "error" && (
              <p className="text-sm text-[#FFB4AB]">{status.message}</p>
            )}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-[#A8ABB6]">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 size={14} className="text-[#F3D59B]" />
                Powered by Solvexa Studio
              </span>
              <a href="mailto:hello@solvexa.dpdns.org" className="hover:text-[#F3D59B]">
                hello@solvexa.dpdns.org
              </a>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
