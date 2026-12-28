"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 1. Dot Matrix Reveal
 * Starts as a grid of glowing dots, then sharpens into the real visual.
 */
export function DotMatrixReveal({
  src,
  alt = "Visual",
  accent = "#d4af37",
  className = "",
  style = {},
}) {
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState(Boolean(reduced));
  const ref = useRef(null);

  useEffect(() => {
    if (reduced) {
      setRevealed(true);
      return;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const timer = setTimeout(() => setRevealed(true), 280);
          observer.disconnect();
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={className}
      onMouseEnter={() => setRevealed(true)}
      style={{
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0a0a0d",
        ...style,
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          filter: revealed ? "blur(0px) contrast(1)" : "blur(10px) contrast(1.25)",
          transform: revealed ? "scale(1)" : "scale(1.06)",
          opacity: revealed ? 1 : 0.35,
          transition: reduced
            ? "none"
            : "filter 950ms cubic-bezier(0.22,1,0.36,1), transform 950ms cubic-bezier(0.22,1,0.36,1), opacity 750ms ease",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage: `radial-gradient(${accent} 1.4px, transparent 1.4px)`,
          backgroundSize: "12px 12px",
          opacity: revealed ? 0 : 0.85,
          transform: revealed ? "scale(1.18)" : "scale(1)",
          transition: reduced
            ? "none"
            : "opacity 850ms ease, transform 950ms cubic-bezier(0.22,1,0.36,1)",
        }}
      />
    </div>
  );
}
