"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 3. Particle Morph
 * Interactive particle field that bursts apart on pointer/scroll and re-forms into a ring/monolith.
 */
export function ParticleMorph({
  color = "#d4af37",
  count = 90,
  height = 240,
  className = "",
}) {
  const reduced = useReducedMotion();
  const canvasRef = useRef(null);
  const scatterRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = height;

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent ? parent.clientWidth : 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const ring = 44 + (i % 3) * 20;
      return {
        angle,
        ring,
        vx: (Math.random() - 0.5) * 140,
        vy: (Math.random() - 0.5) * 100,
        size: 1.5 + (i % 3) * 0.9,
      };
    });

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = scatterRef.current;
      scatterRef.current *= 0.92;

      for (const p of particles) {
        const a = p.angle + (reduced ? 0 : t * 0.0005);
        const tx = cx + Math.cos(a) * p.ring;
        const ty = cy + Math.sin(a) * p.ring;
        const x = tx + p.vx * s;
        const y = ty + p.vy * s;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.78 - s * 0.35;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [color, count, height, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      onPointerMove={() => {
        if (!reduced) scatterRef.current = 1;
      }}
      style={{ width: "100%", height: `${height}px`, display: "block", cursor: "crosshair" }}
    />
  );
}
