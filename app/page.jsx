"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  Check,
  Compass,
  Gem,
  Globe2,
  Layers,
  Mail,
  Menu,
  MonitorSmartphone,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import LeadForm from "./lead-form";
import {
  BookFlip,
  DotMatrixReveal,
  GridCollage,
  LiquidDistortion,
  ParticleMorph,
  RiftTransition,
  WalkthroughZoom,
  WarpedGrid,
} from "./components/signature-motion";

const Sculpture = dynamic(() => import("./sculpture"), {
  ssr: false,
  loading: () => <Fallback />,
});

const EMAIL = "hello@solvexa.dpdns.org";

const NAV_LINKS = [
  ["Templates", "templates"],
  ["Showcase", "showcase"],
  ["Craft", "craft"],
  ["Investment", "investment"],
];

const TEMPLATE_SHOWCASE = [
  {
    id: "clinical-trust",
    name: "Clinical Trust",
    vertical: "Dentists, Clinics & MedSpas",
    motion: "dot",
    image: "/clinic.webp",
    headline: "From Generic Directory Listing to $4,500+ Implant Inquiries",
    summary:
      "Dot-matrix visual reveal, treatment clarity, and high-trust consultation booking tailored for private practices.",
    highlights: ["Dot Matrix Reveal", "Care & Services Index", "Instant Patient Booking"],
  },
  {
    id: "spatial-atelier",
    name: "Spatial Atelier",
    vertical: "Architects, Builders & Luxury Estates",
    motion: "collage",
    image: "/builder.webp",
    headline: "Interactive Portfolio Experience Built to Close High-Ticket Builds",
    summary:
      "Walkthrough spatial zoom, warped wireframe depth, and a 3x3 material mosaic built for custom homes.",
    highlights: ["Walkthrough Zoom", "Warped Wireframe Grid", "3x3 Material Collage"],
  },
  {
    id: "kinetic-dossier",
    name: "Kinetic Dossier",
    vertical: "Creative Studios & Premier Service Brands",
    motion: "liquid",
    image: "/service.webp",
    headline: "Instant Trust, Sub-Second Load Speed, Automated Lead Capture",
    summary:
      "Liquid cursor distortion, interactive record sleeves, and a flippable studio dossier that converts local traffic.",
    highlights: ["Liquid Distortion", "Interactive Record Wall", "2-Page Book Flip"],
  },
  {
    id: "obsidian-flagship",
    name: "Obsidian Flagship",
    vertical: "Law Firms, Advisors & Executive Studios",
    motion: "dot",
    image: "/service.webp",
    headline: "Executive Authority Engineered on Global Edge Infrastructure",
    summary:
      "Dark obsidian typography, live 3D sculpture depth, and direct partner-desk inquiry routing.",
    highlights: ["Live 3D Sculpture", "Gravity-Well Grid", "Sub-0.8s Edge Delivery"],
  },
];

const FEATURES = [
  [
    Zap,
    "Sub-0.8s Edge Delivery",
    "Lean Next.js architecture and global edge caching so high-intent visitors never bounce.",
  ],
  [
    MonitorSmartphone,
    "Mobile-First Luxury UI",
    "Crafted for the phone your client reaches for first—zero generic template clutter.",
  ],
  [
    Compass,
    "Local Google & AI Visibility",
    "Schema.org JSON-LD, sitemap, and service-area structure built for Google and AI search.",
  ],
  [
    Gem,
    "Zero Monthly Retainer Trap",
    "One-time studio investment with 100% ownership of your domain and source code.",
  ],
];

const STEPS = [
  [
    "Bespoke Concept in 48h",
    "We design and ship a live interactive preview tailored to your business before you pay a single dollar.",
  ],
  [
    "Precision 5-Day Build",
    "Full multi-page engineering, copywriting, local SEO schema, mobile polish, and instant lead routing.",
  ],
  [
    "Turnkey Launch & Ownership",
    "Deployed on global edge infrastructure with 100% source code and domain ownership handed to you.",
  ],
];

const PLANS = [
  {
    title: "Signature Launch",
    price: "490",
    tag: "Essential",
    subtitle: "For local businesses ready to replace outdated listings fast.",
    items: [
      "Bespoke 3-page luxury responsive website",
      "Custom visual direction & copywriting",
      "Click-to-call & lead capture routing",
      "Local Google SEO & Schema foundation",
      "SSL & global edge hosting setup (5-day delivery)",
    ],
    featured: false,
  },
  {
    title: "Flagship Authority",
    price: "890",
    tag: "Most Selected",
    subtitle: "For category leaders closing high-ticket projects and retainers.",
    items: [
      "Up to 6 bespoke pages with interactive motion",
      "Signature 21st-grade UI & 3D depth accents",
      "Dedicated service-area SEO & GEO pages",
      "Booking or calendar integration",
      "Priority 30-day white-glove launch support",
    ],
    featured: true,
  },
];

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

export default function Page() {
  const pointer = useRef({ x: 0, y: 0 });
  const [webgl, setWebgl] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(true);
  const [menu, setMenu] = useState(false);
  const [plan, setPlan] = useState("");
  const [activeTemplateIdx, setActiveTemplateIdx] = useState(0);
  const reduced = useReducedMotion();
  const heroRef = useRef(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (gl) {
      setWebgl(true);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) =>
      setSceneVisible(entry.isIntersecting)
    );
    if (heroRef.current) observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress: readingProgress } = useScroll();
  const progress = useSpring(readingProgress, { stiffness: 105, damping: 25, mass: 0.3 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.06 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  const activeTemplate = TEMPLATE_SHOWCASE[activeTemplateIdx];

  return (
    <div className="min-h-screen bg-[#07080a] text-[#DFE2EE] selection:bg-[#F3D59B] selection:text-[#3F2E03]">
      {!reduced && (
        <motion.div
          className="reading-progress"
          style={{ scaleX: progress }}
          aria-hidden="true"
        />
      )}
      <a href="#main" className="skip">
        Skip to content
      </a>

      {/* Floating Glass Pill Navigation */}
      <header className="sticky top-4 z-40 px-4">
        <div className="max-w-5xl mx-auto h-14 px-5 rounded-full bg-[#0F131C]/80 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.45)] flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[0.18em] text-[#F5F2EB] no-underline"
          >
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F3D59B]/15 border border-[#F3D59B]/40 text-[#F3D59B]"
              aria-hidden="true"
            >
              <AudioLines size={15} />
            </span>
            SOLVEXA
          </a>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-sm text-[#A8ABB6] hover:text-[#F5F2EB] transition-colors no-underline"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3D59B] text-[#3F2E03] text-xs font-semibold hover:bg-[#FDDFA4] transition-colors no-underline"
            >
              <span>Request Preview</span>
              <ArrowRight size={13} />
            </a>
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 text-[#F5F2EB]"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {menu && (
          <div className="md:hidden max-w-5xl mx-auto mt-2 p-4 rounded-2xl bg-[#0F131C]/95 backdrop-blur-xl border border-white/10 flex flex-col gap-3">
            {NAV_LINKS.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenu(false)}
                className="text-sm text-[#DFE2EE] py-1.5 no-underline"
              >
                {label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMenu(false)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F3D59B] text-[#3F2E03] text-sm font-semibold no-underline"
            >
              Request Free Preview
            </a>
          </div>
        )}
      </header>

      <main id="main">
        {/* 21st.dev Staggered Authority Hero + WarpedGrid + 3D Sculpture */}
        <section
          id="top"
          ref={heroRef}
          className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 border-b border-white/10"
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            const y = (event.clientY - bounds.top) / bounds.height;
            pointer.current = { x: x * 2 - 1, y: y * 2 - 1 };
          }}
          onPointerLeave={() => {
            pointer.current = { x: 0, y: 0 };
          }}
        >
          <WarpedGrid
            stroke="rgba(243, 213, 155, 0.12)"
            highlight="rgba(243, 213, 155, 0.24)"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            aria-hidden="true"
          >
            {webgl && !reduced ? (
              <SceneBoundary>
                <Sculpture
                  pointer={pointer}
                  active={sceneVisible}
                  onContextLost={() => setWebgl(false)}
                />
              </SceneBoundary>
            ) : (
              <Fallback />
            )}
          </div>

          <motion.div
            variants={reduced ? undefined : containerVariants}
            initial={reduced ? false : "hidden"}
            animate={reduced ? undefined : "visible"}
            className="relative z-10 max-w-5xl mx-auto px-6 flex flex-col items-center text-center"
          >
            <motion.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F3D59B]/30 bg-[#141821]/85 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[#F3D59B]">
                <Sparkles size={13} />
                US &amp; Europe • 5-Day Bespoke Delivery
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.04] max-w-4xl mb-6"
            >
              We Engineer Digital Flagships{" "}
              <span className="bg-gradient-to-r from-[#F3D59B] via-[#FFF1D0] to-[#B89B5E] bg-clip-text text-transparent">
                That Command Instant Authority.
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="max-w-2xl text-base sm:text-lg text-[#A8ABB6] leading-relaxed mb-9"
            >
              Most local businesses lose their highest-paying clients to competitors with a sharper online presence. We craft bespoke, 3D-interactive, conversion-engineered websites in 5 days—before you pay a single dollar.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center justify-center gap-3.5"
            >
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F3D59B] text-[#3F2E03] text-sm font-semibold hover:bg-[#FDDFA4] transition-colors no-underline shadow-[0_0_32px_rgba(243,213,155,0.22)]"
              >
                <span>Claim Your Free Homepage Concept</span>
                <ArrowRight size={15} />
              </a>
              <a
                href="#templates"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 bg-white/5 text-[#F5F2EB] text-sm font-medium hover:bg-white/10 transition-colors no-underline"
              >
                <Layers size={15} className="text-[#F3D59B]" />
                <span>Explore Live Templates</span>
              </a>
            </motion.div>

            {/* Trust Metrics Strip (21st.dev Hero 10630 pattern) */}
            <motion.div
              variants={itemVariants}
              className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-sm text-[#A8ABB6]"
            >
              <div>
                <div className="text-2xl font-semibold text-[#F5F2EB] tabular-nums">48h</div>
                <div>Free Live Concept</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-white/15" />
              <div>
                <div className="text-2xl font-semibold text-[#F3D59B] tabular-nums">5 Days</div>
                <div>Turnkey Delivery</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-white/15" />
              <div>
                <div className="text-2xl font-semibold text-[#F5F2EB] tabular-nums">100%</div>
                <div>Code &amp; Domain Ownership</div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Interactive 6-Template Studio Switcher */}
        <section id="templates" className="max-w-6xl mx-auto px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#F3D59B] mb-2">
                Interactive Template Engine
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F2EB]">
                Zero AI Slop.{" "}
                <span className="text-[#A8ABB6]">Built for Your Exact Industry.</span>
              </h2>
            </div>
            <p className="text-sm text-[#A8ABB6] max-w-md">
              Select a vertical below to test the live motion system we deploy inside every client preview.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-8">
            {TEMPLATE_SHOWCASE.map((tpl, idx) => {
              const active = idx === activeTemplateIdx;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setActiveTemplateIdx(idx)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                    active
                      ? "bg-[#F3D59B] text-[#3F2E03] border-[#F3D59B]"
                      : "bg-[#11141C] text-[#A8ABB6] border-white/10 hover:border-white/25 hover:text-[#F5F2EB]"
                  }`}
                >
                  {tpl.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 rounded-2xl bg-[#0F131C]/90 border border-white/10 items-center">
            <div className="lg:col-span-6">
              {activeTemplate.motion === "dot" ? (
                <DotMatrixReveal
                  src={activeTemplate.image}
                  alt={activeTemplate.name}
                  accent="#F3D59B"
                  style={{ height: "320px", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.1)" }}
                />
              ) : activeTemplate.motion === "liquid" ? (
                <LiquidDistortion
                  src={activeTemplate.image}
                  alt={activeTemplate.name}
                  style={{ height: "320px", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.1)" }}
                />
              ) : (
                <GridCollage
                  images={["/builder.webp", "/clinic.webp", "/service.webp"]}
                  alt={activeTemplate.name}
                  height={320}
                />
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#F3D59B]">
                {activeTemplate.vertical}
              </span>
              <h3 className="text-2xl sm:text-3xl font-semibold leading-tight text-[#F5F2EB]">
                {activeTemplate.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#A8ABB6] leading-relaxed">
                {activeTemplate.summary}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeTemplate.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[#DFE2EE]"
                  >
                    <Check size={12} className="text-[#F3D59B]" />
                    {h}
                  </span>
                ))}
              </div>
              <div className="pt-2">
                <a
                  href="#contact"
                  onClick={() => setPlan("Flagship Authority")}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#F3D59B] hover:underline no-underline"
                >
                  <span>Request a {activeTemplate.name} concept for your business</span>
                  <ArrowRight size={15} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Spatial Walkthrough Showcase */}
        <section id="showcase" className="max-w-6xl mx-auto px-6 pb-20">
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
        </section>

        <RiftTransition accent="#F3D59B" />

        {/* Bento Craft Grid */}
        <section id="craft" className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#F3D59B] mb-2">
              The Craft
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F2EB]">
              Why High-End Presence Wins.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <article className="relative overflow-hidden p-7 rounded-2xl bg-[#0F131C] border border-white/10 lg:row-span-2 flex flex-col justify-between">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3D59B]/50 to-transparent"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#F3D59B] mb-3">
                  Interactive Particle Field
                </p>
                <h3 className="text-2xl font-semibold text-[#F5F2EB] mb-3">
                  Hard to Ignore. Built to Convert.
                </h3>
                <p className="text-sm text-[#A8ABB6] leading-relaxed">
                  Generic directory pages and slow templates leak high-ticket clients. Move your cursor across the field below to feel the difference.
                </p>
              </div>
              <div className="mt-6 rounded-xl bg-[#07080a] border border-white/10 overflow-hidden">
                <ParticleMorph color="#F3D59B" height={190} count={76} />
              </div>
            </article>

            {FEATURES.map(([Icon, title, body]) => (
              <article
                key={title}
                className="relative overflow-hidden p-7 rounded-2xl bg-[#0F131C] border border-white/10 hover:border-[#F3D59B]/40 transition-colors"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  aria-hidden="true"
                />
                <Icon size={20} className="text-[#F3D59B] mb-4" />
                <h3 className="text-lg font-semibold text-[#F5F2EB] mb-2">{title}</h3>
                <p className="text-sm text-[#A8ABB6] leading-relaxed">{body}</p>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <BookFlip
              title="Solvexa Studio Dossier"
              subtitle="3-Step Private Client Process"
              leftPage={STEPS.map(([t, b], i) => `0${i + 1}. ${t}: ${b}`).join("  ")}
              rightPage="Zero upfront risk: inspect your live homepage concept in 48 hours, approve the 5-day build, and take 100% ownership of your code and domain."
              accent="#F3D59B"
              dark
            />
          </div>
        </section>

        {/* 21st.dev Dark Glass Pricing Section */}
        <section id="investment" className="max-w-5xl mx-auto px-6 py-20 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#F3D59B] mb-2">
              Transparent Investment
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F2EB] mb-3">
              Built to Be Yours.
            </h2>
            <p className="text-sm sm:text-base text-[#A8ABB6]">
              One-time investment. No recurring agency retainers. Start with a complimentary live homepage concept.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PLANS.map((p) => (
              <article
                key={p.title}
                className={`relative overflow-hidden p-8 rounded-2xl border flex flex-col justify-between ${
                  p.featured
                    ? "bg-[#121622] border-[#F3D59B]/60 shadow-[0_0_50px_rgba(243,213,155,0.08)]"
                    : "bg-[#0F131C] border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-white/5 border border-white/10 text-[#F5F2EB]">
                      {p.title}
                    </span>
                    {p.featured && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3D59B] text-[#3F2E03]">
                        {p.tag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-semibold text-[#F5F2EB] tabular-nums">
                      ${p.price}
                    </span>
                    <span className="text-xs font-mono text-[#A8ABB6]">USD / one-time</span>
                  </div>
                  <p className="text-sm text-[#A8ABB6] mb-6">{p.subtitle}</p>

                  <ul className="space-y-3 mb-8 list-none p-0">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#DFE2EE]">
                        <Check size={16} className="text-[#F3D59B] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contact"
                  onClick={() => setPlan(p.title)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold transition-colors no-underline ${
                    p.featured
                      ? "bg-[#F3D59B] text-[#3F2E03] hover:bg-[#FDDFA4]"
                      : "bg-white/10 text-[#F5F2EB] hover:bg-white/15 border border-white/10"
                  }`}
                >
                  <span>Request {p.title}</span>
                  <ArrowRight size={15} />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Private Concierge Contact */}
        <section
          className="max-w-5xl mx-auto px-6 py-20 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          id="contact"
        >
          <div className="lg:col-span-5 flex flex-col gap-4">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#F3D59B]">
              Private Concierge
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F2EB]">
              Request Your Free Concept.
            </h2>
            <p className="text-sm sm:text-base text-[#A8ABB6] leading-relaxed">
              “Zero risk. See your custom homepage design live before deciding.”
            </p>
            <a
              className="inline-flex items-center gap-2 text-sm font-mono text-[#F3D59B] hover:underline no-underline mt-2"
              href={`mailto:${EMAIL}`}
            >
              <Mail size={16} />
              {EMAIL}
            </a>
          </div>
          <div className="lg:col-span-7">
            <LeadForm plan={plan} />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8ABB6]">
          <span className="font-semibold tracking-[0.18em] text-[#F5F2EB]">SOLVEXA</span>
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
