"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CircleCheck,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Sparkles,
  Star,
} from "lucide-react";
import { parseServices, useLeadClaim } from "./useLeadClaim";

export default function EditorialHospitalityTemplate({ lead }) {
  const {
    selectedPlan,
    setSelectedPlan,
    name,
    setName,
    email,
    setEmail,
    status,
    submitClaim,
  } = useLeadClaim(lead, "Signature Launch");

  const [partyNote, setPartyNote] = useState("Evening Reservation / Inquiry");
  const [imgSrc, setImgSrc] = useState(lead.photo_url || "/service.webp");

  useEffect(() => {
    setImgSrc(lead.photo_url || "/service.webp");
  }, [lead.photo_url]);

  const offerings = parseServices(lead.services, [
    "Signature Seasonal Tasting",
    "Curated Private Experiences",
    "Artisanal House Specialties",
    "Bespoke Group Bookings",
  ]);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#231914]">
      {/* Warm Editorial Masthead */}
      <header className="border-b border-[#231914]/15 bg-[#FAF6F0]/95 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#7C5A3C] hidden sm:inline">
            {lead.city ? `${lead.city} · ` : ""}
            {lead.country}
          </span>

          <span
            style={{ fontFamily: "var(--serif)" }}
            className="text-2xl sm:text-3xl font-medium tracking-tight text-[#231914] truncate"
          >
            {lead.business_name}
          </span>

          <a
            href="#reserve"
            className="px-4 py-2 rounded-full bg-[#231914] text-[#FAF6F0] text-xs uppercase tracking-[0.16em] hover:bg-[#9A5B25] transition-colors shrink-0"
          >
            Reserve
          </a>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center border-b border-[#231914]/15">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9A5B25] font-semibold">
            <Sparkles size={14} />
            <span>{lead.category}</span>
          </span>

          <h1
            style={{ fontFamily: "var(--serif)" }}
            className="text-5xl sm:text-6xl font-medium leading-[1.03] tracking-tight text-[#231914]"
          >
            A Warm Gathering Place in{" "}
            <em className="italic text-[#9A5B25] font-normal">
              {lead.city || lead.country}.
            </em>
          </h1>

          <p className="text-base sm:text-lg text-[#5C4B41] leading-relaxed">
            Celebrated with {lead.rating} stars across {lead.review_count || 0} guest reviews. Guests discovering {lead.business_name} online deserve an atmosphere as memorable as walking through your doors.
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-[#231914]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2EAE0] border border-[#231914]/10">
              <Star size={14} className="text-[#9A5B25] fill-[#9A5B25]" />
              <strong>{lead.rating}</strong>
              <span className="text-[#6B5B50]">({lead.review_count || 0} reviews)</span>
            </span>

            {lead.phone && (
              <a
                href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2EAE0] border border-[#231914]/10 hover:border-[#9A5B25]"
              >
                <Phone size={14} className="text-[#9A5B25]" />
                <span>{lead.phone}</span>
              </a>
            )}

            {lead.google_maps_url && (
              <a
                href={lead.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#9A5B25] hover:underline"
              >
                <span>Directions</span>
                <ExternalLink size={12} />
              </a>
            )}
          </div>

          {lead.address && (
            <p className="inline-flex items-center gap-2 text-sm text-[#6B5B50]">
              <MapPin size={15} className="text-[#9A5B25] shrink-0" />
              <span>{lead.address}</span>
            </p>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="p-3 bg-[#F2EAE0] border border-[#231914]/15 rounded-t-[140px] rounded-b-2xl overflow-hidden">
            <img
              src={imgSrc}
              onError={() => {
                if (imgSrc !== "/service.webp") setImgSrc("/service.webp");
              }}
              alt={`${lead.business_name} atmosphere`}
              className="w-full h-[410px] object-cover rounded-t-[130px] rounded-b-xl"
            />
          </div>
        </div>
      </section>

      {/* Signature Offerings / Menu */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20 border-b border-[#231914]/15">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.22em] text-[#9A5B25] font-semibold">
            Signature Selections
          </span>
          <h2
            style={{ fontFamily: "var(--serif)" }}
            className="text-4xl font-medium text-[#231914] mt-2"
          >
            Crafted for {lead.business_name}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          {offerings.map((item, idx) => (
            <div
              key={item}
              className="pb-5 border-b border-[#231914]/15 flex items-start justify-between gap-4"
            >
              <div>
                <h3
                  style={{ fontFamily: "var(--serif)" }}
                  className="text-2xl font-medium text-[#231914]"
                >
                  {item}
                </h3>
                <p className="text-sm text-[#6B5B50] mt-1">
                  Curated signature experience available daily at our {lead.city || "flagship"} location.
                </p>
              </div>
              <span className="font-mono text-xs text-[#9A5B25] pt-1">0{idx + 1}</span>
            </div>
          ))}
        </div>

        <div className="mt-10 p-6 rounded-2xl bg-[#F2EAE0] border border-[#231914]/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Clock size={16} className="text-[#9A5B25] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#231914]">Hours</strong>
              <span className="text-[#6B5B50]">Tue – Sun · Open for Guests</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin size={16} className="text-[#9A5B25] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#231914]">Location</strong>
              <span className="text-[#6B5B50]">{lead.address || `${lead.city}, ${lead.country}`}</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone size={16} className="text-[#9A5B25] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#231914]">Concierge</strong>
              <span className="text-[#6B5B50]">{lead.phone || "Direct Online Booking"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Reservation / Concept Claim Form */}
      <section id="reserve" className="max-w-6xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 flex flex-col gap-5">
          <span className="text-xs uppercase tracking-[0.22em] text-[#9A5B25] font-semibold">
            Private Digital Flagship · 5 Days
          </span>
          <h2
            style={{ fontFamily: "var(--serif)" }}
            className="text-4xl font-medium text-[#231914]"
          >
            Bring {lead.business_name} Online With Effortless Style.
          </h2>
          <p className="text-base text-[#5C4B41] leading-relaxed">
            Designed by Solvexa so locals and travelers in {lead.city || lead.country} can browse your offerings, confirm hours, and reserve directly without third-party commission fees.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              ["Signature Launch", "$490", "3-page editorial site, menu & table requests"],
              ["Flagship Authority", "$890", "6 pages, lookbook & private event booking"],
            ].map(([planName, price, summary]) => {
              const active = selectedPlan === planName;
              return (
                <button
                  key={planName}
                  type="button"
                  onClick={() => setSelectedPlan(planName)}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? "bg-[#EFE4D6] border-[#9A5B25]"
                      : "bg-white border-[#231914]/15 hover:border-[#9A5B25]/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#231914]">{planName}</span>
                    {active && <Check size={16} className="text-[#9A5B25]" />}
                  </div>
                  <div className="text-2xl font-semibold text-[#9A5B25] mt-1">{price}</div>
                  <p className="text-xs text-[#6B5B50] mt-1">{summary}</p>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={submitClaim}
          className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-white border border-[#231914]/15 shadow-sm flex flex-col gap-4"
        >
          <h3
            style={{ fontFamily: "var(--serif)" }}
            className="text-3xl font-medium text-[#231914]"
          >
            Approve Concept for {lead.business_name}
          </h3>
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] font-semibold">
            Selected: {selectedPlan}
          </p>

          <label className="flex flex-col gap-1 text-sm text-[#231914]">
            <span>Inquiry Focus</span>
            <select
              value={partyNote}
              onChange={(e) => setPartyNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#231914]/20 text-[#231914] focus:border-[#9A5B25] focus:outline-none"
            >
              <option>Evening Reservation / Inquiry</option>
              <option>Online Menu &amp; Table Booking Setup</option>
              <option>Private Events &amp; Group Dining</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-[#231914]">
            <span>Your Name</span>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Claire Laurent"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#231914]/20 text-[#231914] focus:border-[#9A5B25] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-[#231914]">
            <span>Work Email</span>
            <input
              type="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@venue.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#231914]/20 text-[#231914] focus:border-[#9A5B25] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={status.stage === "sending"}
            className="mt-2 w-full py-3 rounded-full bg-[#231914] text-[#FAF6F0] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#9A5B25] transition-colors disabled:opacity-60"
          >
            {status.stage === "sending"
              ? "Confirming..."
              : `Launch ${lead.business_name} (${selectedPlan})`}
          </button>

          {status.stage === "success" && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
              <CircleCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              <span>{status.message}</span>
            </div>
          )}

          {status.stage === "error" && (
            <p className="text-sm text-red-700">{status.message}</p>
          )}
        </form>
      </section>
    </div>
  );
}
