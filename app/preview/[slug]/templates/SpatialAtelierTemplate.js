"use client";

import { useState } from "react";
import { ArrowRight, Check, MapPin, Phone, ShieldCheck, Sparkles } from "lucide-react";
import {
  GridCollage,
  RiftTransition,
  WalkthroughZoom,
  WarpedGrid,
  WideAngleZoom,
} from "../../../components/signature-motion";
import { parseServices, useLeadClaim } from "./useLeadClaim";

export default function SpatialAtelierTemplate({ lead }) {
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

  const [heroImg] = useState(lead.photo_url || "/builder.webp");
  const services = parseServices(lead.services, [
    "Architectural Concept & Spatial Planning",
    "Custom Materiality & Structural Engineering",
    "Turnkey Private Residence Delivery",
  ]);

  const rooms = [
    {
      zone: "01 / Exterior",
      title: `${lead.business_name} — Threshold & Proportion`,
      description: `A tailored digital entrance for ${lead.business_name} in ${lead.city || lead.country}, framing craft before the first conversation.`,
      image: heroImg,
    },
    {
      zone: "02 / Materiality",
      title: "Tactile Detail & Specification",
      description: "Visitors explore finishes, structural rigor, and completed commissions without generic template clutter.",
      image: "/builder.webp",
    },
    {
      zone: "03 / Private Inquiry",
      title: "Qualified Consultation Routing",
      description: "High-intent clients move directly from spatial walkthrough into a private project brief.",
      image: "/service.webp",
    },
  ];

  const plans = [
    {
      name: "Signature Launch",
      price: "$490",
      features: ["3-page spatial showcase", "Interactive walkthrough gallery", "Local SEO & schema", "5-day delivery"],
    },
    {
      name: "Flagship Authority",
      price: "$890",
      features: ["Up to 6 bespoke pages", "Warped grid & walkthrough motion", "Service-area SEO pages", "100% code ownership"],
    },
  ];

  return (
    <div style={{ background: "#09090c", color: "#f5f2eb", minHeight: "100vh", fontFamily: "var(--font-inter, sans-serif)" }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          backdropFilter: "blur(14px)",
          background: "rgba(9,9,12,0.8)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "1rem 1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong style={{ letterSpacing: "0.14em", fontSize: "0.9rem", textTransform: "uppercase" }}>
          {lead.business_name}
        </strong>
        <a
          href="#claim"
          style={{
            padding: "0.55rem 1.1rem",
            borderRadius: "999px",
            background: "#d4af37",
            color: "#09090c",
            fontSize: "0.85rem",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Claim This Build
        </a>
      </header>

      <section style={{ position: "relative", padding: "5.5rem 1.5rem 4rem", overflow: "hidden" }}>
        <WarpedGrid />
        <div style={{ position: "relative", zIndex: 2, maxWidth: "1100px", margin: "0 auto" }}>
          <p style={{ color: "#d4af37", letterSpacing: "0.22em", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "1rem" }}>
            Spatial Atelier Preview • {lead.city || lead.country}
          </p>
          <h1 style={{ fontSize: "clamp(2.3rem, 5vw, 4.3rem)", lineHeight: 1.06, fontWeight: 600, maxWidth: "820px", margin: "0 0 1.25rem" }}>
            {lead.business_name}, Framed With Architectural Authority.
          </h1>
          <p style={{ fontSize: "1.1rem", lineHeight: 1.65, color: "rgba(245,242,235,0.78)", maxWidth: "640px", marginBottom: "2.25rem" }}>
            {lead.tagline || `A bespoke interactive flagship engineered for ${lead.business_name} to convert high-ticket ${lead.category || "architecture & design"} inquiries.`}
          </p>

          <WalkthroughZoom rooms={rooms} accent="#d4af37" dark />
        </div>
      </section>

      <RiftTransition accent="#d4af37" />

      <section style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 1.5rem" }}>
        <WideAngleZoom>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "2rem", alignItems: "center" }}>
            <div>
              <p style={{ color: "#d4af37", letterSpacing: "0.18em", fontSize: "0.75rem", textTransform: "uppercase" }}>
                Curated Capabilities
              </p>
              <h2 style={{ fontSize: "2.1rem", margin: "0.5rem 0 1rem" }}>Built Around Your Craft.</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.85rem" }}>
                {services.map((s) => (
                  <li key={s} style={{ display: "flex", alignItems: "center", gap: "0.65rem", color: "rgba(245,242,235,0.88)" }}>
                    <Check size={17} color="#d4af37" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: "1.5rem", display: "flex", gap: "1.25rem", flexWrap: "wrap", fontSize: "0.9rem", color: "rgba(245,242,235,0.72)" }}>
                {lead.phone && <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}><Phone size={15} color="#d4af37" />{lead.phone}</span>}
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}><MapPin size={15} color="#d4af37" />{lead.city || lead.country}</span>
              </div>
            </div>
            <GridCollage images={[heroImg, "/builder.webp", "/service.webp"]} alt={`${lead.business_name} project mosaic`} />
          </div>
        </WideAngleZoom>
      </section>

      <section id="claim" style={{ maxWidth: "1100px", margin: "0 auto", padding: "3.5rem 1.5rem 5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1.5rem" }}>
          <div style={{ display: "grid", gap: "1rem" }}>
            {plans.map((p) => {
              const active = selectedPlan === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setSelectedPlan(p.name)}
                  style={{
                    textAlign: "left",
                    padding: "1.4rem",
                    borderRadius: "1rem",
                    cursor: "pointer",
                    border: `1px solid ${active ? "#d4af37" : "rgba(255,255,255,0.12)"}`,
                    background: active ? "rgba(212,175,55,0.1)" : "rgba(255,255,255,0.03)",
                    color: "#f5f2eb",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <strong style={{ fontSize: "1.15rem" }}>{p.name}</strong>
                    <span style={{ color: "#d4af37", fontSize: "1.25rem", fontWeight: 700 }}>{p.price}</span>
                  </div>
                  <p style={{ margin: "0.5rem 0 0", fontSize: "0.88rem", color: "rgba(245,242,235,0.72)" }}>
                    {p.features.join(" • ")}
                  </p>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={submitClaim}
            style={{
              padding: "1.75rem",
              borderRadius: "1rem",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.03)",
              display: "grid",
              gap: "0.9rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#d4af37", fontSize: "0.82rem", letterSpacing: "0.14em", textTransform: "uppercase" }}>
              <Sparkles size={15} />
              <span>Claim {selectedPlan}</span>
            </div>
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ padding: "0.85rem 1rem", borderRadius: "0.6rem", border: "1px solid rgba(255,255,255,0.15)", background: "#09090c", color: "#fff" }}
            />
            <input
              type="email"
              required
              placeholder="Work Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: "0.85rem 1rem", borderRadius: "0.6rem", border: "1px solid rgba(255,255,255,0.15)", background: "#09090c", color: "#fff" }}
            />
            <button
              type="submit"
              disabled={status.loading}
              style={{
                padding: "0.95rem 1.25rem",
                borderRadius: "0.6rem",
                border: "none",
                background: "#d4af37",
                color: "#09090c",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span>{status.loading ? "Submitting..." : "Launch My Bespoke Build"}</span>
              <ArrowRight size={16} />
            </button>
            {status.message && (
              <p style={{ margin: 0, fontSize: "0.88rem", color: status.error ? "#f87171" : "#4ade80", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <ShieldCheck size={15} />
                <span>{status.message}</span>
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
