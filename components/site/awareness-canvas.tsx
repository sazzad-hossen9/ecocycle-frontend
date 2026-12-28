"use client";

import { useEffect, useRef } from "react";

/**
 * Low-opacity generative organic flow backdrop for the Recycling Awareness section.
 * Draws deterministic circular wave contours; pauses offscreen and respects reduced motion.
 */
export function AwarenessCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 1;
    let height = 1;
    let phase = 0;

    const draw = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = isDark
        ? "rgba(45, 212, 191, 0.14)"
        : "rgba(12, 107, 71, 0.11)";
      ctx.lineWidth = 1.25;

      const rows = 9;
      for (let r = 0; r < rows; r++) {
        const baseY = (height / (rows + 1)) * (r + 1);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.008 + phase + r * 0.55) * 16 +
            Math.cos(x * 0.004 - phase * 0.6 + r) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(Math.floor(rect.width), 1);
      height = Math.max(Math.floor(rect.height), 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId: number | null = null;
    let inView = false;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      phase += dt * 0.45;
      draw();
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reducedMotion || rafId !== null || !inView || document.hidden) return;
      lastTime = performance.now();
      canvas.dataset.animationActive = "true";
      rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvas.dataset.animationActive = "false";
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const themeObserver = new MutationObserver(() => {
      draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      stop();
      observer.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-animation-active="false"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
