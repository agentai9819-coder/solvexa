"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 6. Orbital / Element Scramble
 * Layered motifs around a headline that scatter away from the cursor and spring back.
 */
export function OrbitalScramble({
  items = ["01", "CRAFT", "SPEED", "TRUST"],
  accent = "#d4af37",
  children,
}) {
  const reduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  return (
    <div
      onPointerMove={(e) => {
        if (reduced) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setOffset({ x: nx * 28, y: ny * 22 });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      style={{ position: "relative" }}
    >
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.6rem",
          marginBottom: "1rem",
        }}
      >
        {items.map((label, i) => {
          const sign = i % 2 === 0 ? 1 : -1;
          return (
            <span
              key={label}
              style={{
                fontSize: "0.72rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                padding: "0.3rem 0.7rem",
                borderRadius: "999px",
                border: `1px solid ${accent}44`,
                color: accent,
                transform: reduced
                  ? "none"
                  : `translate(${offset.x * sign * (0.4 + i * 0.15)}px, ${offset.y * -sign * 0.6}px)`,
                transition: "transform 420ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              {label}
            </span>
          );
        })}
      </div>
      {children}
    </div>
  );
}
