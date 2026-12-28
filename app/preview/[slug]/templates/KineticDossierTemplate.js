"use client";

import { useState } from "react";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import {
  BookFlip,
  DotMatrixReveal,
  LiquidDistortion,
  OrbitalScramble,
  ParticleMorph,
  RecordWall,
  RiftTransition,
} from "../../../components/signature-motion";
import { parseServices, useLeadClaim } from "./useLeadClaim";

export default function KineticDossierTemplate({ lead }) {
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

  const [heroImg] = useState(lead.photo_url || "/service.webp");
  const services = parseServices(lead.services, [
    "Signature Brand Positioning",
    "Interactive Conversion Experience",
    "Local Search & Authority Engineering",
  ]);

  const records = services.slice(0, 4).map((service, idx) => ({
    tag: idx === 0 ? "Core Pillar" : "Deliverable",
    title: service,
    description: `Engineered specifically for ${lead.business_name} to elevate client trust in ${lead.city || lead.country}.`,
  }));

  return (
    <div style={{ background: "#07080b", color: "#f5f2eb", minHeight: "100vh", fontFamily: "var(--font-inter, sans-serif)" }}>
      <header
        style={{
          padding: "1.1rem 1.5rem",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong style={{ letterSpacing: "0.16em", fontSize: "0.88rem", textTransform: "uppercase" }}>
          {lead.business_name}
        </strong>
        <a
          href="#claim"
          style={{
            padding: "0.55rem 1.15rem",
            borderRadius: "999px",
            background: "#e2b857",
            color: "#07080b",
            fontWeight: 600,
            fontSize: "0.84rem",
            textDecoration: "none",
          }}
        >
          Request Full Build
        </a>
      </header>

      <section style={{ maxWidth: "1120px", margin: "0 auto", padding: "4.5rem 1.5rem 3rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2.5rem", alignItems: "center" }}>
          <OrbitalScramble items={["KINETIC", lead.city || "GLOBAL", "5-DAY BUILD", "ZERO RETAINER"]} accent="#e2b857">
            <h1 style={{ fontSize: "clamp(2.2rem, 4.6vw, 3.9rem)", lineHeight: 1.07, fontWeight: 600, margin: "0 0 1rem" }}>
              {lead.business_name} — Reimagined Without Templates.
            </h1>
            <p style={{ fontSize: "1.06rem", lineHeight: 1.65, color: "rgba(245,242,235,0.78)", margin: "0 0 1.5rem" }}>
              {lead.tagline || `Tactile motion, instant load speed, and bespoke conversion architecture built for ${lead.business_name}.`}
            </p>
            <ParticleMorph color="#e2b857" height={150} count={70} />
          </OrbitalScramble>

          <div style={{ display: "grid", gap: "1rem" }}>
            <DotMatrixReveal
              src={heroImg}
              alt={`${lead.business_name} dot matrix reveal`}
              accent="#e2b857"
              style={{ height: "250px", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.12)" }}
            />
            <LiquidDistortion
              src="/builder.webp"
              alt={`${lead.business_name} interactive surface`}
              style={{ height: "170px", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.12)" }}
            />
          </div>
        </div>
      </section>

      <RiftTransition accent="#e2b857" />

      <section style={{ maxWidth: "1120px", margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        <p style={{ color: "#e2b857", letterSpacing: "0.18em", fontSize: "0.74rem", textTransform: "uppercase", marginBottom: "0.5rem" }}>
          Interactive Sleeve Archive
        </p>
        <h2 style={{ fontSize: "2rem", margin: "0 0 1.5rem" }}>Select a Deliverable to Inspect.</h2>
        <RecordWall items={records} accent="#e2b857" dark />
      </section>

      <section style={{ maxWidth: "1120px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <BookFlip
          title={`${lead.business_name} — Private Conversion Dossier`}
          subtitle="Interactive Dossier"
          leftPage={`Current directory listings hide ${lead.business_name}'s authority. This kinetic flagship establishes immediate trust on mobile and desktop.`}
          rightPage="Includes full source code ownership, Schema.org local SEO, sub-second edge hosting, and direct consultation routing in 5 days."
          accent="#e2b857"
          dark
        />
      </section>

      <section id="claim" style={{ maxWidth: "760px", margin: "0 auto", padding: "3rem 1.5rem 5rem" }}>
        <form
          onSubmit={submitClaim}
          style={{
            padding: "2rem",
            borderRadius: "1.1rem",
            border: "1px solid rgba(226,184,87,0.3)",
            background: "rgba(255,255,255,0.03)",
            display: "grid",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", color: "#e2b857", fontSize: "0.84rem", textTransform: "uppercase", letterSpacing: "0.14em" }}>
              <Sparkles size={15} />
              Claim This Kinetic Flagship
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {["Signature Launch", "Flagship Authority"].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPlan(p)}
                  style={{
                    padding: "0.4rem 0.85rem",
                    borderRadius: "999px",
                    border: `1px solid ${selectedPlan === p ? "#e2b857" : "rgba(255,255,255,0.16)"}`,
                    background: selectedPlan === p ? "#e2b857" : "transparent",
                    color: selectedPlan === p ? "#07080b" : "#f5f2eb",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            required
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: "0.85rem 1rem", borderRadius: "0.6rem", border: "1px solid rgba(255,255,255,0.15)", background: "#07080b", color: "#fff" }}
          />
          <input
            type="email"
            required
            placeholder="Work Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: "0.85rem 1rem", borderRadius: "0.6rem", border: "1px solid rgba(255,255,255,0.15)", background: "#07080b", color: "#fff" }}
          />
          <button
            type="submit"
            disabled={status.loading}
            style={{
              padding: "0.95rem 1.25rem",
              borderRadius: "0.6rem",
              border: "none",
              background: "#e2b857",
              color: "#07080b",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Check size={16} />
            <span>{status.loading ? "Submitting..." : `Request ${selectedPlan}`}</span>
            <ArrowRight size={16} />
          </button>
          {status.message && (
            <p style={{ margin: 0, fontSize: "0.88rem", color: status.error ? "#f87171" : "#4ade80", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <ShieldCheck size={15} />
              <span>{status.message}</span>
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
