"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  Check,
  Compass,
  Globe2,
  Layers,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";

import LeadForm from "./lead-form";
import LightBeamCanvas from "./components/LightBeamCanvas";
import {
  BookFlip,
  DotMatrixReveal,
  GridCollage,
  LiquidDistortion,
  ParticleMorph,
  WalkthroughZoom,
} from "./components/signature-motion";

const EMAIL = "hello@solvexa.dpdns.org";

const WORKSPACE_TEMPLATES = [
  {
    id: "clinical-trust",
    label: "Clinical Trust",
    vertical: "Dentists, Clinics & MedSpas",
    delivery: "5 Days",
    speed: "0.6s LCP",
    ownership: "100% Code",
    price: "$490 – $890",
    image: "/clinic.webp",
    motion: "dot",
    headline: "Mercer Dental Studio — Implant & Veneer Flagship",
    summary:
      "Replaces bare Google Maps listings with dot-matrix visual reveals, clear treatment education, and instant consultation routing.",
  },
  {
    id: "spatial-atelier",
    label: "Spatial Atelier",
    vertical: "Architects & Custom Builders",
    delivery: "5 Days",
    speed: "0.7s LCP",
    ownership: "100% Code",
    price: "$890",
    image: "/builder.webp",
    motion: "collage",
    headline: "Voss Architects — Spatial Walkthrough Portfolio",
    summary:
      "Interactive 3x3 material mosaic and spatial zoom tour designed to close six-figure residential and commercial commissions.",
  },
  {
    id: "kinetic-dossier",
    label: "Kinetic Dossier",
    vertical: "Boutique Agencies & Services",
    delivery: "5 Days",
    speed: "0.6s LCP",
    ownership: "100% Code",
    price: "$490 – $890",
    image: "/service.webp",
    motion: "liquid",
    headline: "Bergmann Advisory — Liquid Surface & Dossier",
    summary:
      "Pointer-reactive liquid imagery, tactile record sleeves, and a flippable two-page studio dossier.",
  },
  {
    id: "obsidian-flagship",
    label: "Obsidian Flagship",
    vertical: "Law Firms & Executive Advisors",
    delivery: "5 Days",
    speed: "0.5s LCP",
    ownership: "100% Code",
    price: "$890",
    image: "/service.webp",
    motion: "dot",
    headline: "Kensington Partners — Executive Authority Site",
    summary:
      "Dark obsidian aesthetic, gravity-well grid depth, and private partner-desk intake engineered for high-trust retainers.",
  },
];

const CAPABILITIES = [
  {
    icon: Zap,
    title: "Sub-0.8s Edge Performance",
    description:
      "Static-first Next.js delivery on global edge nodes so prospective clients never wait on bloated scripts.",
  },
  {
    icon: Compass,
    title: "Local SEO & AI Search Ready",
    description:
      "Schema.org JSON-LD, XML sitemaps, llms.txt, and service-area architecture baked into every build.",
  },
  {
    icon: Layers,
    title: "6 Bespoke Vertical Systems",
    description:
      "Zero generic templates. Each preview is engineered around your exact industry, city, and offer.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Retainer Lock-In",
    description:
      "One-time studio fee. Full domain, repository, and source code ownership handed to you at launch.",
  },
];

const PLANS = [
  {
    name: "Signature Launch",
    price: "490",
    badge: "3-Page Flagship",
    description:
      "Everything an established local business needs to command instant credibility.",
    features: [
      "Bespoke 3-page responsive flagship",
      "Custom copywriting & visual direction",
      "Click-to-call & instant lead routing",
      "Local Google SEO & Schema.org markup",
      "5-day delivery & 100% code ownership",
    ],
    featured: false,
  },
  {
    name: "Flagship Authority",
    price: "890",
    badge: "Most Selected",
    description:
      "Multi-page interactive flagship built to win high-ticket consultations.",
    features: [
      "Up to 6 bespoke pages with signature motion",
      "Interactive 3D / WebGL-inspired visual depth",
      "Dedicated service-area SEO & GEO pages",
      "Calendar or booking flow integration",
      "30-day priority white-glove launch support",
    ],
    featured: true,
  },
];

export default function Page() {
  const reduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(WORKSPACE_TEMPLATES[0].id);
  const [selectedPlan, setSelectedPlan] = useState("Flagship Authority");

  const active =
    WORKSPACE_TEMPLATES.find((t) => t.id === selectedId) || WORKSPACE_TEMPLATES[0];

  return (
    <div className="min-h-screen bg-[#030612] text-[#F1F5F9] antialiased selection:bg-[#F3D59B] selection:text-[#030612]">
      {/* Minimal Axon-Style Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#030612]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[0.18em] text-white no-underline"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#F3D59B]">
                <AudioLines size={15} />
              </span>
              SOLVEXA
            </a>

            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
              {[
                ["Workspace", "#workspace"],
                ["Capabilities", "#capabilities"],
                ["Walkthrough", "#walkthrough"],
                ["Pricing", "#pricing"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="text-sm text-slate-400 transition-colors hover:text-white no-underline"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/dashboard"
              className="hidden sm:inline-flex text-sm text-slate-300 hover:text-white transition-colors px-3 py-1.5 no-underline"
            >
              Operator CRM
            </a>
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#030612] transition hover:bg-[#F3D59B] no-underline"
            >
              <span>Claim Free Concept</span>
              <ArrowRight size={13} />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 md:hidden"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#050914] px-6 py-4 flex flex-col gap-3 md:hidden">
            {[
              ["Workspace", "#workspace"],
              ["Capabilities", "#capabilities"],
              ["Walkthrough", "#walkthrough"],
              ["Pricing", "#pricing"],
              ["Operator CRM", "/dashboard"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="text-sm text-slate-200 py-1 no-underline"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main id="top">
        {/* Axon-Inspired Hero with Volumetric Light Beam + Live Studio Workspace Frame */}
        <section className="relative overflow-hidden pt-20 pb-24">
          <LightBeamCanvas />

          <div className="relative z-10 mx-auto max-w-6xl px-6">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="mx-auto flex max-w-3xl flex-col items-center text-center"
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs text-slate-300 backdrop-blur-md">
                <span className="rounded bg-[#F3D59B]/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F3D59B]">
                  New
                </span>
                <span>Live 48-hour concept before you pay a dollar</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl md:text-[4.25rem] md:leading-[1.06]">
                The flagship studio for businesses{" "}
                <span className="bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  that command authority
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Solvexa designs, engineers, and deploys bespoke, conversion-ready websites for established businesses across the US and Europe in 5 days—with 100% ownership.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#030612] shadow-[0_0_30px_rgba(255,255,255,0.22)] transition hover:bg-[#F3D59B] no-underline"
                >
                  <span>Claim Your Free Concept</span>
                  <ArrowRight size={15} />
                </a>
                <a
                  href="#workspace"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10 no-underline"
                >
                  <span>Inspect Live Workspace</span>
                </a>
              </div>
            </motion.div>

            {/* Glowing Interactive Workspace Mockup Window (Axon Signature Centerpiece) */}
            <motion.div
              id="workspace"
              initial={reduced ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: "easeOut" }}
              className="mt-16 rounded-2xl border border-white/15 bg-[#070B18]/90 shadow-[0_24px_90px_rgba(0,0,0,0.75),0_0_60px_rgba(147,197,253,0.12)] backdrop-blur-xl overflow-hidden"
            >
              {/* Window Chrome */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0A1020] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="ml-3 font-mono text-xs text-slate-400">
                    solvexa-studio / preview-engine
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  <Sparkles size={11} />
                  LIVE PREVIEW
                </span>
              </div>

              {/* 3-Pane Workspace Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Sidebar */}
                <aside className="border-b border-white/10 bg-[#060914] p-4 lg:col-span-3 lg:border-b-0 lg:border-r">
                  <p className="mb-3 px-2 font-mono text-[11px] uppercase tracking-widest text-slate-500">
                    Vertical Systems
                  </p>
                  <div className="flex flex-col gap-1">
                    {WORKSPACE_TEMPLATES.map((tpl) => {
                      const isSelected = tpl.id === active.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setSelectedId(tpl.id)}
                          className={`flex flex-col items-start rounded-lg px-3 py-2.5 text-left transition cursor-pointer ${
                            isSelected
                              ? "bg-white/10 text-white border border-white/15"
                              : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent"
                          }`}
                        >
                          <span className="text-sm font-medium">{tpl.label}</span>
                          <span className="text-[11px] text-slate-500">{tpl.vertical}</span>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Center Viewport */}
                <div className="p-5 sm:p-6 lg:col-span-6 border-b border-white/10 lg:border-b-0 lg:border-r">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#F3D59B]">
                      {active.vertical}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      template://{active.id}
                    </span>
                  </div>

                  {active.motion === "dot" ? (
                    <DotMatrixReveal
                      src={active.image}
                      alt={active.headline}
                      accent="#F3D59B"
                      style={{
                        height: "240px",
                        borderRadius: "0.85rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    />
                  ) : active.motion === "liquid" ? (
                    <LiquidDistortion
                      src={active.image}
                      alt={active.headline}
                      style={{
                        height: "240px",
                        borderRadius: "0.85rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    />
                  ) : (
                    <GridCollage
                      images={["/builder.webp", "/clinic.webp", "/service.webp"]}
                      alt={active.headline}
                      height={240}
                    />
                  )}

                  <h2 className="mt-5 text-xl font-semibold text-white">
                    {active.headline}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {active.summary}
                  </p>
                </div>

                {/* Right Details Inspector */}
                <aside className="bg-[#060914] p-5 lg:col-span-3 flex flex-col justify-between gap-6">
                  <div>
                    <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-slate-500">
                      Build Specs
                    </p>
                    <dl className="space-y-3 text-sm">
                      {[
                        ["Turnaround", active.delivery],
                        ["Target Speed", active.speed],
                        ["Ownership", active.ownership],
                        ["Investment", active.price],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className="flex items-center justify-between border-b border-white/[0.06] pb-2"
                        >
                          <dt className="text-slate-400">{k}</dt>
                          <dd className="font-mono text-xs text-white">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <a
                    href="#contact"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F3D59B] px-4 py-2.5 text-xs font-semibold text-[#030612] transition hover:bg-[#FDDFA4] no-underline"
                  >
                    <Terminal size={13} />
                    <span>Build With {active.label}</span>
                  </a>
                </aside>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Capabilities Bento */}
        <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20 border-t border-white/[0.08]">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3D59B] mb-2">
              Architecture
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Built like a product team, priced for local leaders.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#070B18] p-7 lg:row-span-2 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#F3D59B] mb-3">
                  Interactive Motion Core
                </p>
                <h3 className="text-2xl font-semibold text-white mb-3">
                  Tactile experiences that hold attention.
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  Move your cursor across the particle field. Every Solvexa build ships with GPU-friendly motion and reduced-motion fallbacks.
                </p>
              </div>
              <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#030612]">
                <ParticleMorph color="#F3D59B" height={190} count={72} />
              </div>
            </div>

            {CAPABILITIES.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-white/10 bg-[#070B18] p-7 transition hover:border-white/25"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#F3D59B]">
                  <Icon size={18} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Spatial Walkthrough & Dossier */}
        <section id="walkthrough" className="mx-auto max-w-6xl px-6 pb-20">
          <WalkthroughZoom
            accent="#F3D59B"
            dark
            rooms={[
              {
                zone: "Clinical Flagship",
                title: "Aesthetic & Dental Concept",
                description:
                  "Dot-matrix reveal, treatment clarity, and high-ticket consultation booking.",
                image: "/clinic.webp",
              },
              {
                zone: "Spatial Atelier",
                title: "Custom Home Builder & Architect",
                description:
                  "Walkthrough zoom and tactile material studies engineered to close flagship projects.",
                image: "/builder.webp",
              },
              {
                zone: "Kinetic Service",
                title: "Premier Local Service Brand",
                description:
                  "Sub-second edge delivery, liquid surface polish, and automated lead routing.",
                image: "/service.webp",
              },
            ]}
          />

          <div className="mt-8">
            <BookFlip
              title="Solvexa Studio Dossier"
              subtitle="48-Hour Preview → 5-Day Launch"
              leftPage="01. We build a live homepage concept for your business in 48 hours—zero upfront cost. 02. Once approved, we engineer up to 6 pages with local SEO and fast edge hosting in 5 days."
              rightPage="03. You receive 100% ownership of your domain, repository, and source code with zero monthly agency retainers."
              accent="#F3D59B"
              dark
            />
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-5xl px-6 py-20 border-t border-white/[0.08]">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3D59B] mb-2">
              Transparent Investment
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              One-time build. Lifetime ownership.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PLANS.map((plan) => (
              <article
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-8 ${
                  plan.featured
                    ? "border-[#F3D59B]/60 bg-[#0A1020] shadow-[0_0_60px_rgba(243,213,155,0.08)]"
                    : "border-white/10 bg-[#070B18]"
                }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
                      {plan.name}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                        plan.featured
                          ? "bg-[#F3D59B] text-[#030612]"
                          : "border border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="mb-2 flex items-baseline gap-2">
                    <span className="text-4xl font-semibold text-white tabular-nums">
                      ${plan.price}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      USD / one-time
                    </span>
                  </div>
                  <p className="mb-6 text-sm text-slate-400">{plan.description}</p>

                  <ul className="mb-8 space-y-3 list-none p-0">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <Check size={16} className="mt-0.5 shrink-0 text-[#F3D59B]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contact"
                  onClick={() => setSelectedPlan(plan.name)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition no-underline ${
                    plan.featured
                      ? "bg-white text-[#030612] hover:bg-[#F3D59B]"
                      : "border border-white/15 bg-white/[0.06] text-white hover:bg-white/10"
                  }`}
                >
                  <span>Request {plan.name}</span>
                  <ArrowRight size={15} />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Contact / Claim Free Concept */}
        <section
          id="contact"
          className="mx-auto grid max-w-5xl grid-cols-1 gap-10 border-t border-white/[0.08] px-6 py-20 lg:grid-cols-12"
        >
          <div className="lg:col-span-5 flex flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3D59B]">
              Private Concierge
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Request Your Free Concept.
            </h2>
            <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
              Share your business details and we’ll build a live interactive homepage concept in 48 hours—before you spend a dollar.
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-[#F3D59B] hover:underline no-underline"
            >
              <Mail size={16} />
              {EMAIL}
            </a>
          </div>
          <div className="lg:col-span-7">
            <LeadForm plan={selectedPlan} />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
          <span className="font-semibold tracking-[0.18em] text-white">SOLVEXA</span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 size={14} className="text-[#F3D59B]" />
            Serving Premier Businesses Across the US &amp; Europe
          </span>
          <span>© 2026 Solvexa. All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
