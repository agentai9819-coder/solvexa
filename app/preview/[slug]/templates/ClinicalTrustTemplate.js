"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Calendar,
  Check,
  CircleCheck,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  Star,
} from "lucide-react";
import { parseServices, useLeadClaim } from "./useLeadClaim";

export default function ClinicalTrustTemplate({ lead }) {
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

  const [preferredSlot, setPreferredSlot] = useState("Morning (9:00 AM – 12:00 PM)");
  const [imgSrc, setImgSrc] = useState(lead.photo_url || "/clinic.webp");

  useEffect(() => {
    setImgSrc(lead.photo_url || "/clinic.webp");
  }, [lead.photo_url]);

  const treatments = parseServices(lead.services, [
    "Comprehensive Diagnostics & Consultation",
    "Restorative & Aesthetic Care",
    "Preventive Specialist Programs",
  ]);

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#0F172A] font-sans">
      {/* Clinical Top Care Strip */}
      <div className="bg-[#0F172A] text-[#E2E8F0] text-xs py-2.5 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {lead.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-[#2DD4BF]" />
                <span>{lead.address}</span>
              </span>
            )}
            {lead.phone && (
              <a
                href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-[#2DD4BF]"
              >
                <Phone size={13} className="text-[#2DD4BF]" />
                <span>{lead.phone}</span>
              </a>
            )}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#99F6E4]">
            Accepting New Patients · {lead.city || lead.country}
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 shrink-0">
              <Stethoscope size={18} />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-base text-slate-900 truncate">
                {lead.business_name}
              </span>
              <span className="text-xs text-slate-500 truncate">{lead.category}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#treatments"
              className="hidden sm:inline-block text-sm font-medium text-slate-600 hover:text-teal-700"
            >
              Treatments
            </a>
            <a
              href="#schedule"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors"
            >
              <Calendar size={15} />
              <span>Book Consultation</span>
            </a>
          </div>
        </div>
      </header>

      {/* Split Clinical Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <ShieldCheck size={14} className="text-teal-600" />
              <span>Trusted Care in {lead.city || lead.country}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-slate-900">
              Modern, Patient-First Care at{" "}
              <span className="text-teal-700">{lead.business_name}.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Rated {lead.rating} stars across {lead.review_count || 0} verified Google reviews. Experience unhurried consultations, transparent treatment plans, and effortless online booking in {lead.city || lead.country}.
            </p>

            {/* Verified Trust Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                <Star size={16} className="text-amber-500 fill-amber-500" />
                <strong className="text-slate-900">{lead.rating} / 5.0</strong>
                <span className="text-slate-500">({lead.review_count || 0} reviews)</span>
              </div>

              {lead.google_maps_url && (
                <a
                  href={lead.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-teal-700 hover:border-teal-400"
                >
                  <span>Verified Google Profile</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#schedule"
                className="px-6 py-3 rounded-lg bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors"
              >
                Schedule Your Visit
              </a>
              {lead.phone && (
                <a
                  href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold text-sm hover:border-teal-600"
                >
                  <Phone size={15} className="text-teal-600" />
                  <span>{lead.phone}</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100">
              <img
                src={imgSrc}
                onError={() => {
                  if (imgSrc !== "/clinic.webp") setImgSrc("/clinic.webp");
                }}
                alt={`${lead.business_name} clinic environment`}
                className="w-full h-[360px] object-cover"
              />
            </div>
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 bg-white rounded-xl border border-slate-200 shadow-md px-5 py-3.5 flex items-center gap-3">
              <Award size={20} className="text-teal-600 shrink-0" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Patient Satisfaction
                </div>
                <div className="text-sm font-semibold text-slate-900">
                  {lead.rating}★ Average · {lead.city || lead.country}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Treatment Menu */}
      <section id="treatments" className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Specialized Treatments
            </span>
            <h2 className="text-3xl font-semibold text-slate-900 mt-1">
              Care Designed Around Long-Term Outcomes
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Every treatment pathway at {lead.business_name} begins with clear diagnostics and transparent scheduling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {treatments.map((item, idx) => (
            <article
              key={item}
              className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono text-teal-700 font-semibold">
                  0{idx + 1} / CLINICAL FOCUS
                </span>
                <h3 className="text-lg font-semibold text-slate-900">{item}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Precision-led care in {lead.city || "our clinic"} backed by modern comfort protocols and thorough follow-up.
                </p>
              </div>
              <a
                href="#schedule"
                className="text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                Inquire about {item} →
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Instant Appointment Scheduler / Launch Claim */}
      <section id="schedule" className="bg-slate-900 text-white py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="text-xs font-mono uppercase tracking-widest text-teal-300">
              Solvexa Clinical Concept · 5-Day Delivery
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-white">
              Launch This Patient-Booking Website for {lead.business_name}
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              This interactive clinical preview was custom-prepared for {lead.business_name}
              {lead.address ? ` (${lead.address})` : ""}. Select your launch package below to take it live on your domain.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                ["Signature Launch", "$490", "3-page clinical site, booking form & local SEO"],
                ["Flagship Authority", "$890", "6 pages, treatment guides & calendar sync"],
              ].map(([planName, price, desc]) => {
                const active = selectedPlan === planName;
                return (
                  <button
                    key={planName}
                    type="button"
                    onClick={() => setSelectedPlan(planName)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? "bg-teal-950/70 border-teal-400"
                        : "bg-slate-800/70 border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-white">{planName}</span>
                      {active && <Check size={16} className="text-teal-400" />}
                    </div>
                    <div className="text-2xl font-bold text-teal-300 mt-1">{price}</div>
                    <p className="text-xs text-slate-300 mt-1">{desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={submitClaim}
            className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-white text-slate-900 shadow-xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">
                  Instant Concept &amp; Appointment Setup
                </h3>
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  Package: {selectedPlan}
                </p>
              </div>
              <Clock size={20} className="text-teal-600" />
            </div>

            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              <span>Preferred Walkthrough Window</span>
              <select
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option>Morning (9:00 AM – 12:00 PM)</option>
                <option>Afternoon (1:00 PM – 4:30 PM)</option>
                <option>Late Afternoon (4:30 PM – 6:30 PM)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              <span>Your Name</span>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Sarah Mercer"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              <span>Practice / Work Email</span>
              <input
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="practice@clinic.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={status.stage === "sending"}
              className="mt-2 w-full py-3 rounded-lg bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors disabled:opacity-60"
            >
              {status.stage === "sending"
                ? "Confirming..."
                : `Activate ${lead.business_name} Site (${selectedPlan})`}
            </button>

            {status.stage === "success" && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-sm">
                <CircleCheck size={18} className="text-teal-600 shrink-0 mt-0.5" />
                <span>{status.message}</span>
              </div>
            )}

            {status.stage === "error" && (
              <p className="text-sm text-red-600">{status.message}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
