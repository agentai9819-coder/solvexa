"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Volumetric vertical light beam + horizon arc inspired by Axon (21st.dev).
 */
export default function LightBeamCanvas() {
  const reduced = useReducedMotion();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 36 }, (_, i) => ({
      xOffset: ((i * 73) % 180) - 90,
      y: (i / 36) * 0.9,
      speed: 0.00012 + (i % 5) * 0.00004,
      size: 0.8 + (i % 3) * 0.6,
      alpha: 0.25 + (i % 4) * 0.15,
    }));

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const horizonY = Math.min(h * 0.62, 540);
      const pulse = reduced ? 1 : 0.92 + Math.sin(t * 0.0014) * 0.08;

      // Ambient upper atmospheric glow
      const sky = ctx.createRadialGradient(cx, horizonY * 0.55, 20, cx, horizonY, w * 0.58);
      sky.addColorStop(0, "rgba(120, 165, 255, 0.18)");
      sky.addColorStop(0.45, "rgba(56, 98, 195, 0.09)");
      sky.addColorStop(1, "rgba(3, 6, 18, 0)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Vertical volumetric light beam
      const beamW = 240 * pulse;
      const beam = ctx.createLinearGradient(cx - beamW * 0.5, 0, cx + beamW * 0.5, 0);
      beam.addColorStop(0, "rgba(147, 197, 253, 0)");
      beam.addColorStop(0.38, "rgba(147, 197, 253, 0.08)");
      beam.addColorStop(0.5, "rgba(255, 250, 235, 0.42)");
      beam.addColorStop(0.62, "rgba(147, 197, 253, 0.08)");
      beam.addColorStop(1, "rgba(147, 197, 253, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(cx - beamW * 0.5, 0, beamW, horizonY);

      // Crisp inner core line
      const core = ctx.createLinearGradient(0, 0, 0, horizonY);
      core.addColorStop(0, "rgba(255, 255, 255, 0.05)");
      core.addColorStop(0.75, "rgba(243, 213, 155, 0.55)");
      core.addColorStop(1, "rgba(255, 255, 255, 0.95)");
      ctx.fillStyle = core;
      ctx.fillRect(cx - 1.5, 0, 3, horizonY);

      // Horizon impact flare
      const flare = ctx.createRadialGradient(cx, horizonY, 2, cx, horizonY, 220 * pulse);
      flare.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      flare.addColorStop(0.18, "rgba(243, 213, 155, 0.38)");
      flare.addColorStop(0.45, "rgba(96, 165, 250, 0.16)");
      flare.addColorStop(1, "rgba(3, 6, 18, 0)");
      ctx.fillStyle = flare;
      ctx.fillRect(cx - 260, horizonY - 120, 520, 240);

      // Drifting light motes along the beam
      for (const m of motes) {
        const yFrac = reduced ? m.y : (m.y + t * m.speed) % 1;
        const my = yFrac * horizonY;
        const mx = cx + m.xOffset * (0.4 + yFrac * 0.6);
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 248, 230, ${m.alpha * (1 - yFrac * 0.4)})`;
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
