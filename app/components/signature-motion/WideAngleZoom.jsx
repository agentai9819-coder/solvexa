"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Bonus: Wide-Angle Zoom
 * 0.5x lens shot: scrolling scales the focal frame up while offerings slide into view.
 */
export function WideAngleZoom({ children, className = "", style = {} }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [26, 0]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        scale: reduced ? 1 : scale,
        y: reduced ? 0 : y,
        transformOrigin: "center center",
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}
