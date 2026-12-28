"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  angle: number;
  spin: number;
  opacity: number;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Bounded, restrained ambient leaf layer for one section.
 * Pauses offscreen and on hidden tabs; renders static arrangement under reduced motion.
 */
export function AmbientLeaves({ className = "" }: { className?: string }) {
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
    let particles: Particle[] = [];

    const buildParticles = () => {
      const rand = seeded(4219);
      const areaCount = Math.round((width * height) / 48000);
      const count = Math.max(8, Math.min(24, areaCount));
      particles = Array.from({ length: count }, () => ({
        x: rand() * width,
        y: rand() * height,
        size: 5 + rand() * 7,
        speedY: 10 + rand() * 14,
        swayAmp: 12 + rand() * 16,
        swayFreq: 0.4 + rand() * 0.5,
        phase: rand() * Math.PI * 2,
        angle: rand() * Math.PI * 2,
        spin: (rand() - 0.5) * 0.65,
        opacity: 0.14 + rand() * 0.24,
      }));
    };

    const draw = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = isDark ? p.opacity * 0.75 : p.opacity;
        ctx.fillStyle = isDark ? "#2dd4bf" : "#0c6b47";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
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
      buildParticles();
      draw();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let rafId: number | null = null;
    let inView = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      for (const p of particles) {
        p.y += p.speedY * dt;
        p.x += Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp * dt * 0.35;
        p.angle += p.spin * dt;
        if (p.y > height + 16) {
          p.y = -16;
          p.x = ((p.x % width) + width) % width;
        }
      }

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
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-animation-active="false"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
