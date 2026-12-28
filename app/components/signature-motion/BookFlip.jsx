"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { BookOpen } from "lucide-react";

/**
 * 8. Book Flip
 * Hovering pulls a dossier off the shelf; clicking flips it open into a full two-page spread.
 */
export function BookFlip({
  title = "Private Client Dossier",
  subtitle = "Strategy & Architecture",
  leftPage = "Discovery, positioning, and conversion architecture tailored for high-ticket clients.",
  rightPage = "Full ownership of source code, local SEO schema, and sub-second edge delivery.",
  accent = "#d4af37",
  dark = true,
}) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{
        borderRadius: "1.1rem",
        border: `1px solid ${dark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.14)"}`,
        background: dark ? "#111117" : "#ffffff",
        color: dark ? "#f5f2eb" : "#0f172a",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: "0.72rem", letterSpacing: "0.18em", textTransform: "uppercase", color: accent }}>
            {subtitle}
          </p>
          <h3 style={{ margin: "0.35rem 0 0", fontSize: "1.25rem", fontWeight: 600 }}>{title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.55rem 1rem",
            borderRadius: "999px",
            border: `1px solid ${accent}`,
            background: open ? accent : "transparent",
            color: open ? "#09090b" : accent,
            fontSize: "0.84rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <BookOpen size={15} />
          <span>{open ? "Close Dossier" : "Flip Open Dossier"}</span>
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: open ? "repeat(auto-fit, minmax(220px, 1fr))" : "1fr",
          gap: "1rem",
          marginTop: open ? "1.25rem" : "0",
          maxHeight: open ? "420px" : "0px",
          opacity: open ? 1 : 0,
          overflow: "hidden",
          transform: reduced ? "none" : open ? "perspective(900px) rotateX(0deg)" : "perspective(900px) rotateX(-12deg)",
          transition: "all 420ms cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        <div
          style={{
            padding: "1.1rem",
            borderRadius: "0.75rem",
            background: dark ? "rgba(255,255,255,0.04)" : "#f8fafc",
            borderLeft: `3px solid ${accent}`,
          }}
        >
          <strong style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.85rem", color: accent }}>
            01 / Diagnosis
          </strong>
          <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.6 }}>{leftPage}</p>
        </div>
        <div
          style={{
            padding: "1.1rem",
            borderRadius: "0.75rem",
            background: dark ? "rgba(255,255,255,0.04)" : "#f8fafc",
            borderLeft: `3px solid ${accent}`,
          }}
        >
          <strong style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.85rem", color: accent }}>
            02 / Execution
          </strong>
          <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.6 }}>{rightPage}</p>
        </div>
      </div>
    </div>
  );
}
