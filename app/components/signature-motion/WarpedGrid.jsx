"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 9. Warped Grid
 * Wireframe grid that bends like a gravity well around the cursor and pulses behind the hero.
 */
export function WarpedGrid({
  stroke = "rgba(212, 175, 55, 0.22)",
  highlight = "rgba(212, 175, 55, 0.55)",
  className = "",
  style = {},
}) {
  const reduced = useReducedMotion();
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height);
      const spacing = 44;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;
      const px = pointerRef.current.active ? pointerRef.current.x : width * 0.5;
      const py = pointerRef.current.active ? pointerRef.current.y : height * 0.45;
      const pulse = reduced ? 0 : Math.sin(t * 0.0015) * 14;

      const project = (gx, gy) => {
        const dx = gx - px;
        const dy = gy - py;
        const dist = Math.hypot(dx, dy) || 1;
        const radius = 210 + pulse;
        if (dist < radius) {
          const pull = (1 - dist / radius) ** 2 * 34;
          return [gx - (dx / dist) * pull, gy - (dy / dist) * pull];
        }
        return [gx, gy];
      };

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const [x, y] = project(c * spacing, r * spacing);
          if (c === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }

      for (let c = 0; c < cols; c++) {
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const [x, y] = project(c * spacing, r * spacing);
          if (r === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }

      if (pointerRef.current.active) {
        const grad = ctx.createRadialGradient(px, py, 0, px, py, 160);
        grad.addColorStop(0, highlight);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    const parent = canvas.parentElement;
    parent?.addEventListener("pointermove", onMove);
    parent?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      parent?.removeEventListener("pointermove", onMove);
      parent?.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced, stroke, highlight]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
