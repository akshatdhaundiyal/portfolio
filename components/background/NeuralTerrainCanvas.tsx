"use client";

import React, { useEffect, useRef } from "react";
import { BufferAttribute, BufferGeometry, CanvasTexture, OrthographicCamera, Points, PointsMaterial, Scene, WebGLRenderer } from "three";
import { useTheme } from "@/components/ThemeProvider";

// Chalk dust: soft specks that drift slowly and are pushed away by the pointer. (The file keeps the name of the
// neural-terrain background it replaced, so Hero3DBackground does not change.)
const COUNT_DESKTOP = 240;
const COUNT_MOBILE = 110;
const PUSH_RADIUS = 110;

export default function NeuralTerrainCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = container.clientWidth;
    let h = container.clientHeight;
    const renderer = new WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);
    const scene = new Scene();
    const camera = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -10, 10);

    // A soft round speck
    const speck = document.createElement("canvas");
    speck.width = speck.height = 32;
    const ctx = speck.getContext("2d")!;
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const texture = new CanvasTexture(speck);

    const count = w < 640 ? COUNT_MOBILE : COUNT_DESKTOP;
    const home = new Float32Array(count * 2); // where each speck drifts around
    const phase = new Float32Array(count);
    const push = new Float32Array(count * 2); // how far the pointer has shoved it
    const positions = new Float32Array(count * 3);
    const layout = () => {
      for (let i = 0; i < count; i++) {
        home[i * 2] = (Math.random() - 0.5) * w;
        home[i * 2 + 1] = (Math.random() - 0.5) * h;
        phase[i] = Math.random() * Math.PI * 2;
      }
    };
    layout();

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    const material = new PointsMaterial({ size: 5, map: texture, transparent: true, depthWrite: false, sizeAttenuation: false });
    scene.add(new Points(geometry, material));

    const pointer = { x: 1e9, y: 1e9 };
    const onMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      pointer.x = e.clientX - r.left - w / 2;
      pointer.y = -(e.clientY - r.top - h / 2);
    };
    window.addEventListener("pointermove", onMove);

    const draw = (t: number) => {
      for (let i = 0; i < count; i++) {
        const bx = home[i * 2] + Math.sin(t * 0.0003 + phase[i]) * 14;
        const by = home[i * 2 + 1] + Math.cos(t * 0.00025 + phase[i] * 1.3) * 10;
        let ox = push[i * 2];
        let oy = push[i * 2 + 1];
        const dx = bx + ox - pointer.x;
        const dy = by + oy - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < PUSH_RADIUS * PUSH_RADIUS && d2 > 1) {
          const d = Math.sqrt(d2);
          const f = (1 - d / PUSH_RADIUS) * 6;
          ox += (dx / d) * f;
          oy += (dy / d) * f;
        }
        ox *= 0.94;
        oy *= 0.94;
        push[i * 2] = ox;
        push[i * 2 + 1] = oy;
        positions[i * 3] = bx + ox;
        positions[i * 3 + 1] = by + oy;
      }
      geometry.attributes.position.needsUpdate = true;
      const dark = themeRef.current === "dark";
      material.color.set(dark ? "#fef3c7" : "#78716c");
      material.opacity = dark ? 0.5 : 0.35;
      renderer.render(scene, camera);
    };

    // Animate only while it is on screen; with reduced motion, draw one still frame
    let raf = 0;
    const frame = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    draw(0);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !reducedMotion) raf = requestAnimationFrame(frame);
    });
    visible.observe(container);

    const resize = new ResizeObserver(() => {
      w = container.clientWidth;
      h = container.clientHeight;
      renderer.setSize(w, h);
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
      layout();
      draw(0);
    });
    resize.observe(container);

    return () => {
      cancelAnimationFrame(raf);
      visible.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" />;
}
