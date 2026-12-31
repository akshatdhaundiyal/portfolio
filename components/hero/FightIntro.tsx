"use client";

import React, { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SLATE, stickman } from "./intro/drawing";
import { STAND, lerp, poseAt, smooth, span, tuck } from "./intro/moves";
import { CHART_ORIGIN, CHART_SCALE, END, LEAP, PULL_BACK, drawScene, shakeAt } from "./intro/scene";

interface Word {
  text: string;
  x: number;
  y: number;
  font: string;
  color: string;
}

/** Every headline word (inside data-intro-text) and where it sits on the board, so the canvas can draw the same ones. */
function readWords(c: CanvasRenderingContext2D, board: HTMLElement): Word[] {
  const origin = board.getBoundingClientRect();
  const texts = document.createTreeWalker(board.querySelector("[data-intro-text]")!, NodeFilter.SHOW_TEXT);
  const words: Word[] = [];
  while (texts.nextNode()) {
    const node = texts.currentNode as Text;
    if (node.parentElement!.closest("[data-intro-skip]")) continue;
    const style = getComputedStyle(node.parentElement!);
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    for (const match of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const box = range.getBoundingClientRect();
      c.font = font;
      words.push({ text: match[0], x: box.left - origin.left, y: box.top - origin.top + c.measureText(match[0]).fontBoundingBoxAscent, font, color: style.color });
    }
  }
  return words;
}

/** The camera for the fight: its zoom, the scene point in the middle of the screen, and where things fly in from. */
function frameFight(t: number, w: number, h: number) {
  if (h < w * 1.5) {
    // Close at first, wider from the flying kick on so the balls have room to land
    const close = 1 - smooth(span(t, 4.5, 5.05));
    const zoom = Math.min(w / 600, h / 400) * (1 + 0.4 * close);
    const x = 340 - 10 * close;
    return { zoom, x, y: 200 + 15 * close, edge: Math.max(740, x + w / 2 / zoom + 40) };
  }
  // A phone: stay close and follow him, a little ahead and smoothed over half a second, then widen for the chart
  const wide = smooth(span(t, 5.95, 6.35));
  const around = [-0.24, -0.12, 0, 0.12, 0.24];
  const follow = around.reduce((sum, dt) => sum + poseAt(t + dt).x, 0) / around.length + 35;
  const zoom = w / lerp(300, 600, wide);
  const x = lerp(follow, 340, wide);
  return { zoom, x, y: lerp(265, 190, wide), edge: x + w / 2 / zoom + 60 };
}

/**
 * The fight that opens the home page, drawn on a canvas over everything. It ends by pulling back until its chart
 * sits exactly on the board's real one, and he leaps to where the real stickman stands: then `onDone`, and the page
 * takes over. The board marks those two with data-intro-chart and data-intro-walker.
 *
 * It plays once per visit (per browser tab), and any click, key or scroll skips it.
 */
export default function FightIntro({ board, onDone }: { board: RefObject<HTMLElement | null>; onDone: () => void }) {
  const [playing, setPlaying] = useState(true);
  const cover = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP((_, contextSafe) => {
    const coverEl = cover.current!;
    const canvasEl = canvas.current!;
    const boardEl = board.current!;
    const chartEl = boardEl.querySelector("[data-intro-chart]")!;
    const walkerEl = boardEl.querySelector("[data-intro-walker]")!;

    // Not when already seen or with reduced motion (both hide the cover, see about-motion.css), not when the page took so long that the cover gave up, and
    // not when a reload lands further down the page
    const { display, visibility } = getComputedStyle(coverEl);
    if (display === "none" || visibility === "hidden" || boardEl.getBoundingClientRect().bottom < 0) {
      setPlaying(false);
      onDone();
      return;
    }

    const c = canvasEl.getContext("2d")!;
    const font = getComputedStyle(boardEl.querySelector("[data-intro-text]")!).fontFamily;
    let words: Word[] | null = null;

    const draw = (t: number) => {
      const [w, h, dpr] = [innerWidth, innerHeight, Math.min(2, devicePixelRatio)];
      if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
        canvasEl.width = Math.round(w * dpr);
        canvasEl.height = Math.round(h * dpr);
        words = null;
      }

      // Two cameras, each a zoom and the scene point at the screen's top left: `now` frames the fight, `home` puts
      // the scene's chart on the real one. Pulling back goes from the first to the second.
      const back = smooth(span(t, ...PULL_BACK));
      const fight = frameFight(t, w, h);
      const chart = chartEl.getBoundingClientRect();
      const home = (CHART_SCALE * chart.width) / 240;
      const homeX = CHART_ORIGIN[0] - chart.left / home;
      const homeY = CHART_ORIGIN[1] - chart.top / home;
      const zoom = w / lerp(w / fight.zoom, w / home, back);
      const left = lerp(fight.x - w / 2 / fight.zoom, homeX, back);
      const top = lerp(fight.y - h / 2 / fight.zoom, homeY, back);
      const [shakeX, shakeY] = shakeAt(t);

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      if (back === 0) {
        c.fillStyle = SLATE;
        c.fillRect(0, 0, w, h);
      } else {
        // The board as this camera sees it. Its edges start off screen, whatever the screen's shape
        const k = zoom / home;
        const box = boardEl.getBoundingClientRect();
        const x = (homeX - left) * zoom;
        const y = (homeY - top) * zoom;
        const x1 = Math.min(x + box.left * k, lerp(-40, x + box.left * k, back));
        const y1 = Math.min(y + box.top * k, lerp(-40, y + box.top * k, back));
        const x2 = Math.max(x + box.right * k, lerp(w + 40, x + box.right * k, back));
        const y2 = Math.max(y + box.bottom * k, lerp(h + 40, y + box.bottom * k, back));
        c.beginPath();
        c.roundRect(x1 + 3 * k, y1 + 3 * k, x2 - x1 - 6 * k, y2 - y1 - 6 * k, 13 * k);
        c.fillStyle = SLATE;
        c.fill();
        c.strokeStyle = "#8d6e53";
        c.lineWidth = 6 * k;
        c.stroke();

        words ??= readWords(c, boardEl);
        c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (x + box.left * k), dpr * (y + box.top * k));
        for (const word of words) {
          c.font = word.font;
          c.fillStyle = word.color;
          c.fillText(word.text, word.x, word.y);
        }
      }

      c.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * zoom * (shakeX - left), dpr * zoom * (shakeY - top));
      drawScene(c, t, fight.edge, back, font);

      if (t >= LEAP[0]) {
        const k = span(t, ...LEAP);
        const to = walkerEl.getBoundingClientRect();
        const landX = homeX + (to.left + to.width / 2) / home;
        const landY = homeY + (to.top + (to.height * 57) / 64) / home; // the walker's feet are 57 units down his 64
        c.translate(lerp(286, landX, smooth(k)), lerp(330, landY, smooth(k)) - Math.sin(k * Math.PI) * 115);
        const size = lerp(1, (to.height * 54) / 64 / 77 / home, smooth(k));
        c.scale(-size, size);
        stickman(c, k < 1 ? { ...STAND, ...tuck, lean: 0.1, handLX: -14, handLY: -16, handRY: -14 } : STAND);
      }
    };

    draw(0);
    coverEl.dataset.live = ""; // from here the canvas does the covering
    const clock = { t: 0 };
    const film = gsap.to(clock, { t: END, duration: END, ease: "none", onUpdate: () => draw(clock.t), onComplete: () => leave() });

    // The end of the film, or a skip: fade to the page
    const listening = new AbortController();
    const leave = contextSafe!(() => {
      listening.abort();
      film.kill();
      onDone();
      gsap.to(coverEl, {
        opacity: 0,
        duration: 0.15,
        onComplete: () => {
          document.documentElement.dataset.introSeen = "";
          setPlaying(false);
        },
      });
    });
    const { signal } = listening;
    for (const event of ["click", "wheel", "touchmove"]) addEventListener(event, leave, { signal, passive: true });
    addEventListener("keydown", (e) => !["Shift", "Control", "Alt", "Meta"].includes(e.key) && leave(), { signal });

    // Read back before the first paint by the script in app/layout.tsx
    try {
      sessionStorage.setItem("introSeen", "1");
    } catch {
      // Storage is blocked: it plays again on the next load
    }
    return () => listening.abort();
  });

  // For whatever was waiting behind it (see DustField)
  useEffect(() => {
    if (!playing) dispatchEvent(new Event("intro:done"));
  }, [playing]);

  if (!playing) return null;
  return (
    <div ref={cover} className="fight-intro fixed inset-0 z-50">
      <canvas ref={canvas} aria-hidden="true" className="block h-full w-full" />
      {/* No handler of its own: a click anywhere skips */}
      <button type="button" className="absolute bottom-6 right-6 cursor-pointer px-3 py-2 font-handwritten text-base text-[#f4ede2]/70 underline decoration-dashed underline-offset-4 hover:text-[#f59e0b]">
        skip intro
      </button>
      <noscript>
        <style>{`.fight-intro { display: none; } .chalk-wait { clip-path: none; }`}</style>
      </noscript>
    </div>
  );
}
