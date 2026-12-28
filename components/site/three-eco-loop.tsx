"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Focused, lightweight Three.js recycling-loop centerpiece.
 * - Pauses RAF when offscreen (IntersectionObserver) or when tab is hidden.
 * - Renders a single static frame when prefers-reduced-motion: reduce.
 * - Disposes all WebGL geometries, materials, and renderer cleanly on unmount.
 */
export function ThreeEcoLoop() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      queueMicrotask(() => {
        if (!disposed) setFallback(true);
      });
      return () => {
        disposed = true;
      };
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 5.1);

    const group = new THREE.Group();
    scene.add(group);

    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [];

    const palette = [0x0f5c41, 0x2c8a68, 0x6cb598];
    const arcGeo = new THREE.TorusGeometry(1.38, 0.17, 20, 48, Math.PI * 0.56);
    geometries.push(arcGeo);

    palette.forEach((color, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.36,
        metalness: 0.15,
      });
      materials.push(mat);

      const segment = new THREE.Mesh(arcGeo, mat);
      segment.rotation.z = idx * ((Math.PI * 2) / 3);
      group.add(segment);
    });

    const coreGeo = new THREE.IcosahedronGeometry(0.46, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xd5e6dc,
      roughness: 0.25,
      metalness: 0.1,
    });
    geometries.push(coreGeo);
    materials.push(coreMat);
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x8bd1b4, 0.55);
    rimLight.position.set(-4, -2, 2);
    scene.add(rimLight);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    container.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId: number | null = null;
    let inView = true;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      group.rotation.z -= dt * 0.32;
      group.rotation.x += (pointerY - group.rotation.x) * Math.min(dt * 4, 1);
      group.rotation.y += (pointerX - group.rotation.y) * Math.min(dt * 4, 1);
      core.rotation.y += dt * 0.55;
      core.rotation.x += dt * 0.3;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (reducedMotion || rafId !== null || !inView || document.hidden) return;
      lastTime = performance.now();
      container.dataset.animationActive = "true";
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      container.dataset.animationActive = "false";
    };

    if (reducedMotion) {
      group.rotation.x = 0.25;
      group.rotation.y = -0.2;
      container.dataset.animationActive = "false";
      renderer.render(scene, camera);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry?.isIntersecting);
        if (inView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-[var(--primary)]/30 bg-white/80"
      >
        <div className="h-12 w-12 rounded-full bg-[var(--primary)]/20" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-animation-active="false"
      className="h-32 w-32 sm:h-36 sm:w-36"
    />
  );
}
