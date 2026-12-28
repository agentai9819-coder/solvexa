"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 4. Record Wall & 8. Book Flip
 * Hovering lifts a card/sleeve off the shelf; clicking slides the inner plate out.
 */
export function RecordWall({
  items = [],
  accent = "#d4af37",
  dark = true,
}) {
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "1.25rem",
      }}
    >
      {items.map((item, idx) => {
        const isOpen = activeIdx === idx;
        return (
          <button
            key={item.title || idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            style={{
              textAlign: "left",
              position: "relative",
              padding: "1.4rem",
              borderRadius: "1rem",
              cursor: "pointer",
              border: `1px solid ${isOpen ? accent : dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)"}`,
              background: dark
                ? isOpen
                  ? "linear-gradient(145deg, rgba(212,175,55,0.14), rgba(16,16,22,0.95))"
                  : "rgba(255,255,255,0.03)"
                : isOpen
                  ? "linear-gradient(145deg, rgba(212,175,55,0.14), #ffffff)"
                  : "#ffffff",
              color: dark ? "#f5f2eb" : "#0f172a",
              transform: reduced
                ? "none"
                : isOpen
                  ? "translateY(-8px)"
                  : "translateY(0px)",
              transition: "transform 320ms cubic-bezier(0.22,1,0.36,1), border-color 250ms ease, background 250ms ease",
              overflow: "hidden",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                width: "44px",
                height: "44px",
                borderRadius: "999px",
                background: `radial-gradient(circle at center, ${accent} 0%, ${accent} 22%, #111 23%, #18181f 68%, ${accent} 70%, #111 72%)`,
                transform: reduced
                  ? "none"
                  : isOpen
                    ? "translateX(4px) rotate(120deg)"
                    : "translateX(14px) rotate(0deg)",
                opacity: isOpen ? 0.95 : 0.45,
                transition: "transform 520ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease",
              }}
            />
            <span
              style={{
                fontSize: "0.7rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: accent,
                display: "block",
                marginBottom: "0.6rem",
              }}
            >
              0{idx + 1} / {item.tag || "Chapter"}
            </span>
            <h3 style={{ fontSize: "1.12rem", fontWeight: 600, margin: "0 0 0.5rem", paddingRight: "2.5rem" }}>
              {item.title}
            </h3>
            <p
              style={{
                fontSize: "0.9rem",
                lineHeight: 1.55,
                margin: 0,
                opacity: isOpen ? 0.92 : 0.72,
              }}
            >
              {item.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
