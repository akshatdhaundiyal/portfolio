"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";

// Faint chalk specks behind the hero, on a plain canvas: they drift slowly and are pushed away by the pointer.
const COUNT_DESKTOP = 240;
const COUNT_MOBILE = 110;
const PUSH_RADIUS = 110;
const SIZE = 5;
const DRIFT_MS = 100; // they drift about 4px a second, so ten pictures a second is plenty
const PUSH_MS = 30; // smoother while the pointer is pushing them
const LOOK = { dark: { rgb: "254,243,199", alpha: 0.5 }, light: { rgb: "120,113,108", alpha: 0.35 } };

/** One soft round speck in a theme's colour, stamped for every dot. */
function speckSprite({ rgb, alpha }: { rgb: string; alpha: number }) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SIZE; // stamped as it is, since shrinking a bigger one costs more
  const c = sprite.getContext("2d")!;
  const fade = c.createRadialGradient(SIZE / 2, SIZE / 2, 0, SIZE / 2, SIZE / 2, SIZE / 2);
  fade.addColorStop(0, `rgba(${rgb},${alpha})`);
  fade.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = fade;
  c.fillRect(0, 0, SIZE, SIZE);
  return sprite;
}

export default function DustField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = canvas.current!;
    const c = el.getContext("2d")!;
    const sprites = { dark: speckSprite(LOOK.dark), light: speckSprite(LOOK.light) };
    let specks: { x: number; y: number; phase: number; pushX: number; pushY: number }[] = [];
    const pointer = { x: 1e9, y: 1e9 };
    let raf = 0;
    let last = 0;
    let moved = -1e9;

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < (t - moved < 800 ? PUSH_MS : DRIFT_MS)) return;
      last = t;
      c.clearRect(0, 0, el.width, el.height);
      const sprite = sprites[themeRef.current === "dark" ? "dark" : "light"];
      for (const s of specks) {
        const x = s.x + Math.sin(t * 0.0003 + s.phase) * 14 + s.pushX;
        const y = s.y + Math.cos(t * 0.00025 + s.phase * 1.3) * 10 + s.pushY;
        const [dx, dy] = [x - pointer.x, y - pointer.y];
        const far = Math.hypot(dx, dy);
        const force = far > 1 && far < PUSH_RADIUS ? (1 - far / PUSH_RADIUS) * 12 : 0;
        s.pushX = (s.pushX + (force && (dx / far) * force)) * 0.88;
        s.pushY = (s.pushY + (force && (dy / far) * force)) * 0.88;
        c.drawImage(sprite, x - SIZE / 2, y - SIZE / 2);
      }
    };

    const onMove = (e: PointerEvent) => {
      moved = performance.now();
      const box = el.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    // One canvas pixel per page pixel: the dots are soft anyway, and it is a quarter of the work on a sharp screen
    const resize = new ResizeObserver(() => {
      el.width = el.clientWidth;
      el.height = el.clientHeight;
      const count = el.width < 640 ? COUNT_MOBILE : COUNT_DESKTOP;
      specks = Array.from({ length: count }, () => ({ x: Math.random() * el.width, y: Math.random() * el.height, phase: Math.random() * 2 * Math.PI, pushX: 0, pushY: 0 }));
    });
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(draw);
    });

    const start = () => {
      addEventListener("pointermove", onMove, { passive: true });
      resize.observe(el);
      visible.observe(el);
    };
    // Nobody can see it behind the fight intro, so it waits for that to end (FightIntro sends the event)
    if (document.querySelector(".fight-intro")) addEventListener("intro:done", start, { once: true });
    else start();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("intro:done", start);
      removeEventListener("pointermove", onMove);
      resize.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-28 left-0 right-0 z-0 h-[920px] w-full select-none overflow-hidden sm:-top-36 sm:h-[1100px]"
      style={{
        // Fades out at the edges, so it blends into the desk and the header
        maskImage: "radial-gradient(ellipse 80% 65% at 50% 48%, black 25%, rgba(0, 0, 0, 0.4) 65%, transparent 95%)",
        WebkitMaskImage: "radial-gradient(ellipse 80% 65% at 50% 48%, black 25%, rgba(0, 0, 0, 0.4) 65%, transparent 95%)",
      }}
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f6f4ee] to-transparent opacity-80 dark:from-[#121316]" />
    </div>
  );
}
