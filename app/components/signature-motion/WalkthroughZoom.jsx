"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/**
 * 10. Walkthrough Zoom
 * Spatial viewport where each room/stage button flies the camera smoothly to the next view.
 */
export function WalkthroughZoom({
  rooms = [],
  accent = "#d4af37",
  dark = true,
}) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const current = rooms[active] || rooms[0] || {};

  return (
    <div
      style={{
        borderRadius: "1.25rem",
        overflow: "hidden",
        border: `1px solid ${dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)"}`,
        background: dark ? "#0d0d12" : "#f8fafc",
        color: dark ? "#f5f2eb" : "#0f172a",
      }}
    >
      <div
        style={{
          position: "relative",
          minHeight: "340px",
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-end",
          padding: "2rem",
        }}
      >
        {rooms.map((room, idx) => (
          <img
            key={room.title || idx}
            src={room.image}
            alt={room.title || "Space view"}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: idx === active ? 1 : 0,
              transform: reduced
                ? "none"
                : idx === active
                  ? "scale(1.04)"
                  : "scale(1.22)",
              transition:
                "opacity 650ms cubic-bezier(0.22,1,0.36,1), transform 950ms cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        ))}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(8,8,12,0.15) 0%, rgba(8,8,12,0.86) 100%)",
          }}
        />
        <div style={{ position: "relative", zIndex: 2, maxWidth: "600px", color: "#f5f2eb" }}>
          <p
            style={{
              fontSize: "0.75rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: accent,
              margin: "0 0 0.45rem",
            }}
          >
            0{active + 1} / {current.zone || "Spatial Tour"}
          </p>
          <h3 style={{ fontSize: "1.65rem", fontWeight: 600, margin: "0 0 0.5rem" }}>
            {current.title}
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.6, color: "rgba(245,242,235,0.84)" }}>
            {current.description}
          </p>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.6rem",
          padding: "1rem 1.25rem",
          borderTop: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}`,
        }}
      >
        {rooms.map((room, idx) => {
          const isCurrent = idx === active;
          return (
            <button
              key={room.title || idx}
              type="button"
              onClick={() => setActive(idx)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.55rem 0.95rem",
                borderRadius: "999px",
                fontSize: "0.84rem",
                fontWeight: 500,
                cursor: "pointer",
                border: `1px solid ${isCurrent ? accent : dark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.14)"}`,
                background: isCurrent ? accent : "transparent",
                color: isCurrent ? "#09090b" : dark ? "#f5f2eb" : "#0f172a",
                transition: "all 220ms ease",
              }}
            >
              <span>{room.zone || room.title}</span>
              <ArrowRight size={14} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
