"use client";

import { useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 2. Liquid Distortion
 * Cursor drags/warps the photo around like liquid, then settles back into place.
 */
export function LiquidDistortion({
  src,
  alt = "Interactive visual",
  className = "",
  style = {},
}) {
  const reduced = useReducedMotion();
  const filterId = useId().replace(/:/g, "");
  const [scale, setScale] = useState(0);
  const [freq, setFreq] = useState("0.015 0.025");
  const timerRef = useRef(null);

  const handleMove = (e) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const fx = (0.012 + Math.abs(nx - 0.5) * 0.03).toFixed(4);
    const fy = (0.016 + Math.abs(ny - 0.5) * 0.03).toFixed(4);
    setFreq(`${fx} ${fy}`);
    setScale(28);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setScale(0), 220);
  };

  return (
    <div
      className={className}
      onPointerMove={handleMove}
      onPointerLeave={() => setScale(0)}
      style={{ position: "relative", overflow: "hidden", ...style }}
    >
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={freq}
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          filter: scale > 0 ? `url(#${filterId})` : "none",
          transition: "transform 450ms cubic-bezier(0.22,1,0.36,1)",
          transform: scale > 0 ? "scale(1.03)" : "scale(1)",
        }}
      />
    </div>
  );
}
