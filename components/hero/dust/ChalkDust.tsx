"use client";

import React, { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import { createDust } from "./dust";

const FULL = 0.85; // the tray is ready for a gust
const GUST_GAP_MS = 45_000;
const GUST_DELAY_MS = 500; // lets him finish and look at the word first
const SWIPE_SPEED = 1.1; // px per ms
const SWIPE_REACH = 70; // how far above the tray a swipe still counts

/** What the stickman's stunts call. Both do nothing with reduced motion. */
export interface DustHandle {
  /** Chalk flying off something that was hit. The push is in px per second. */
  burst: (from: Element, specks: number, pushX?: number, pushY?: number) => void;
  /** Puffs at the stickman's feet. */
  land: () => void;
}

interface ChalkDustProps {
  ref: Ref<DustHandle>;
  board: RefObject<HTMLElement | null>;
  walker: RefObject<HTMLElement | null>;
  /** What his chalk hand is doing right now. */
  chalk: "write" | "rub" | null;
  /** He is standing still with a finished word: the only time a gust may start by itself. */
  calm: boolean;
  /** The wind started (1 blows right, -1 left) or stopped (0). */
  onGust: (dir: -1 | 0 | 1) => void;
}

/** Chalk dust over the hero board. Lies on top of its positioned parent, and lets every click through. */
export default function ChalkDust({ ref, board, walker, chalk, calm, onGust }: ChalkDustProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<{ dust: ReturnType<typeof createDust>; wake: () => void; gust: (dir: 1 | -1, start?: number) => void; lastGust: number } | null>(null);
  const hand = useRef(chalk);
  const tellGust = useRef(onGust);

  useEffect(() => {
    hand.current = chalk;
    tellGust.current = onGust;
    if (chalk) engine.current?.wake();
  }, [chalk, onGust]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = canvas.current!;
    const dust = createDust(el);
    let raf = 0;
    let last = 0;
    let onScreen = false;
    let blowing = false;

    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // the first frame's time can be just before `wake`
      last = now;
      if (hand.current) {
        const him = walker.current!.getBoundingClientRect();
        const origin = el.getBoundingClientRect();
        dust[hand.current](him.left + him.width * 0.16 - origin.left, him.top + him.height * 0.45 - origin.top, dt); // his chalk hand
      }
      const moving = dust.step(dt);
      dust.draw();
      if (blowing && !dust.blowing) {
        blowing = false;
        tellGust.current(0);
      }
      raf = moving || hand.current ? requestAnimationFrame(frame) : 0; // nothing in the air: stop until something happens
    };
    const wake = () => {
      if (raf || !onScreen) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const gust = (dir: 1 | -1, start?: number) => {
      blowing = true;
      engine.current!.lastGust = performance.now();
      dust.blow(dir, start);
      tellGust.current(dir);
      wake();
    };
    engine.current = { dust, wake, gust, lastGust: performance.now() };

    const measure = new ResizeObserver(() => {
      const box = el.getBoundingClientRect();
      const edge = board.current!.getBoundingClientRect();
      // The tray is 24px narrower than the board at each end
      dust.resize(box.width, box.height, Math.min(2, devicePixelRatio), { left: edge.left - box.left + 26, right: edge.right - box.left - 26, y: edge.bottom - box.top });
    });
    measure.observe(el);
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) return wake();
      cancelAnimationFrame(raf);
      raf = 0;
    });
    watch.observe(el);

    // A quick sideways swipe over the tray blows the dust away
    let before: { x: number; t: number; id: number } | null = null;
    const swipe = (e: PointerEvent) => {
      const from = before;
      before = { x: e.clientX, t: e.timeStamp, id: e.pointerId };
      if (!onScreen || !from || from.id !== e.pointerId || dust.blowing || dust.settledCount < 12) return;
      const [dx, ms] = [e.clientX - from.x, e.timeStamp - from.t];
      if (ms <= 0 || ms > 100 || Math.abs(dx) / ms < SWIPE_SPEED) return;
      const box = el.getBoundingClientRect();
      const above = board.current!.getBoundingClientRect().bottom - e.clientY;
      if (above > SWIPE_REACH || above < -30 || e.clientX < box.left || e.clientX > box.right) return;
      gust(dx > 0 ? 1 : -1, from.x - box.left);
    };
    const forget = () => (before = null);
    addEventListener("pointermove", swipe, { passive: true });
    addEventListener("pointercancel", forget);

    return () => {
      cancelAnimationFrame(raf);
      measure.disconnect();
      watch.disconnect();
      removeEventListener("pointermove", swipe);
      removeEventListener("pointercancel", forget);
      engine.current = null;
    };
  }, [board, walker]);

  // Every so often, once the tray has filled up and he is not busy, the wind clears it
  useEffect(() => {
    if (!calm) return;
    const timer = setTimeout(() => {
      const e = engine.current;
      if (e && e.dust.fullness >= FULL && !e.dust.blowing && performance.now() - e.lastGust > GUST_GAP_MS) e.gust(1);
    }, GUST_DELAY_MS);
    return () => clearTimeout(timer);
  }, [calm]);

  useImperativeHandle(
    ref,
    () => ({
      burst(from, specks, pushX, pushY) {
        const box = from.getBoundingClientRect();
        const origin = canvas.current!.getBoundingClientRect();
        engine.current?.dust.burst(box.left + box.width / 2 - origin.left, box.top + box.height / 2 - origin.top, specks, pushX, pushY);
        engine.current?.wake();
      },
      land() {
        const box = walker.current!.getBoundingClientRect();
        const origin = canvas.current!.getBoundingClientRect();
        engine.current?.dust.land(box.left + box.width / 2 - origin.left, box.top + (box.height * 57) / 64 - origin.top); // his feet are 57 units down his 64
        engine.current?.wake();
      },
    }),
    [walker]
  );

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />;
}
