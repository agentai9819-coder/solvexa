"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * 5. Rift Transition
 * Scroll-driven hairline seam that tears open into a luminous divider between sections.
 */
export function RiftTransition({ accent = "#d4af37" }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const width = useTransform(scrollYProgress, [0.1, 0.5, 0.9], ["12%", "100%", "28%"]);
  const glow = useTransform(scrollYProgress, [0.1, 0.5, 0.9], [0.25, 0.95, 0.3]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        padding: "1.5rem 0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <motion.div
        style={{
          height: "2px",
          width: reduced ? "100%" : width,
          opacity: reduced ? 0.65 : glow,
          background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          boxShadow: `0 0 18px ${accent}`,
        }}
      />
    </div>
  );
}
