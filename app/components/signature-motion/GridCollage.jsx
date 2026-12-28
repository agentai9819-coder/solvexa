"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 7. Grid Collage
 * Visual cut into a 3x3 grid of tiles that flip sequentially between curated views.
 */
export function GridCollage({
  images = ["/builder.webp", "/clinic.webp", "/service.webp"],
  alt = "Portfolio mosaic",
  height = 320,
}) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduced || images.length < 2) return;
    const id = setInterval(() => setTick((n) => n + 1), 2200);
    return () => clearInterval(id);
  }, [reduced, images.length]);

  return (
    <div
      role="img"
      aria-label={alt}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
        gap: "4px",
        height: `${height}px`,
        borderRadius: "1rem",
        overflow: "hidden",
        background: "#09090b",
      }}
    >
      {Array.from({ length: 9 }, (_, i) => {
        const src = images[(i + tick) % images.length];
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <div
            key={i}
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: "300% 300%",
              backgroundPosition: `${col * 50}% ${row * 50}%`,
              transition: reduced ? "none" : "background-image 500ms ease, transform 400ms ease",
            }}
          />
        );
      })}
    </div>
  );
}
