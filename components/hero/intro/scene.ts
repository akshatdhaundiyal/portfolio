// The fight, second by second: what flies in, what he hits, and how the balls he hits turn into the chart.
// Everything is a function of time, so any moment can be drawn on its own.
import { HOME, PICKED, fitLine } from "../HeroChart";
import { AMBER, CHALK, CORAL, GREEN, ball, burst, numeral, shoulderOf, staff, stickman, stroke, type Point } from "./drawing";
import { lerp, poseAt, settle, smooth, span } from "./moves";

type Ctx = CanvasRenderingContext2D;

export const PULL_BACK = [7.6, 8.1] as const; // the camera pulls back to the board
export const LEAP = [7.74, 8.08] as const; // he jumps from the chart to the headline
export const END = 8.12;

/** The chart is drawn where the fight happens: this maps its 240x120 viewBox into the scene. */
export const CHART_SCALE = 0.4;
export const CHART_ORIGIN: Point = [40, 20];
const toScene = ([x, y]: readonly [number, number]): Point => [x / CHART_SCALE + CHART_ORIGIN[0], y / CHART_SCALE + CHART_ORIGIN[1]];
const SPOTS = HOME.map(toScene);
const FIRST = SPOTS[0]; // where the ball that bonks him ends up

// Balls he hits: when, where, how long the hit freezes, the height each comes in at, and the spot it flies to.
// The spots are out of order on purpose, so the chart stays a surprise.
const HITS = [
  { t: 3.5, x: 341, y: 283, hold: 0.07, from: 150, r: 8, spot: SPOTS[4] },
  { t: 3.88, x: 346, y: 282, hold: 0.07, from: 300, r: 8, spot: SPOTS[1] },
  { t: 4.26, x: 346, y: 293, hold: 0.07, from: 90, r: 8, spot: SPOTS[5] },
  { t: 4.72, x: 374, y: 261, hold: 0.03, from: 230, r: 8, spot: SPOTS[2] },
  { t: 4.9, x: 418, y: 259, hold: 0.03, from: 130, r: 8, spot: SPOTS[3] },
  { t: 5.8, x: 384, y: 277, hold: 0.13, from: 120, r: 21, spot: SPOTS[6] },
];

// Numbers he blocks, and the 8 that gets through
const NUMBERS = [
  { text: "3", t: 2.2, x: 338, from: 130, size: 54, away: 582, up: 420 },
  { text: "5", t: 2.42, x: 340, from: 60, size: 54, away: 204, up: 420 },
  { text: "8", t: 2.68, x: 334, from: 190, size: 98, away: 578, up: 120 },
];

// Chalk marks and camera shake
const IMPACTS = [
  { t: 0.7, x: 302, y: 254, marks: 9, reach: 24, shake: 3 },
  { t: 1.18, x: FIRST[0], y: FIRST[1], marks: 5, reach: 24, shake: 0 },
  { t: 2.2, x: 326, y: 280, marks: 7, reach: 24, shake: 2 },
  { t: 2.42, x: 328, y: 276, marks: 7, reach: 24, shake: 2 },
  { t: 2.68, x: 318, y: 280, marks: 13, reach: 42, shake: 8 },
  { t: 3.1, x: 224, y: 328, marks: 7, reach: 24, shake: 3 },
  ...HITS.map(({ t, x, y, r }) => ({ t, x, y, marks: r > 8 ? 20 : 10, reach: r > 8 ? 64 : 42, shake: r > 8 ? 13 : 5 })),
  ...HITS.map(({ t, hold, spot }) => ({ t: t + hold + 0.2, x: spot[0], y: spot[1], marks: 6, reach: 24, shake: 0 })),
];

const FAST: [number, number][] = [[2.74, 3.08], [3.45, 3.52], [3.79, 3.9], [4.17, 4.28], [4.56, 4.94]]; // moves that leave a ghost

export function shakeAt(t: number): Point {
  let [x, y] = [0, 0];
  for (const hit of IMPACTS) {
    const age = t - hit.t;
    if (age <= 0 || age > 0.35) continue;
    const force = hit.shake * Math.exp(-age * 11);
    x += force * Math.sin(age * 95);
    y += force * Math.cos(age * 80);
  }
  return [x, y];
}

function drawChart(c: Ctx, t: number, settled: number) {
  const axes = settle(span(t, 6.12, 6.38));
  if (axes > 0) {
    const width = lerp(3.4, 5.5, settled); // ends up as thick as the real chart's
    stroke(c, [[60, 310], [60, 310 - 275 * axes]], CHALK, width);
    stroke(c, [[60, 310], [60 + 570 * axes, 310]], CHALK, width);
  }
  const drawn = smooth(span(t, 6.2, 6.48));
  if (drawn > 0) {
    const line = fitLine(HOME);
    const x = lerp(18, 230, drawn);
    stroke(c, [toScene([18, line(18)]), toScene([x, line(x)])], GREEN, lerp(5.5, 7, settled));
  }
  const [x, y] = SPOTS[PICKED];
  const circled = smooth(span(t, 6.84, 7.02));
  if (circled > 0) {
    c.strokeStyle = CORAL;
    c.lineWidth = 4.5;
    c.beginPath();
    c.ellipse(x, y, 20, 18, -0.2, 1.9, 1.9 + circled * 6.6);
    c.stroke();
  }
  const ticked = span(t, 7.02, 7.14);
  if (ticked > 0) {
    const [down, up] = [span(ticked, 0, 0.4), span(ticked, 0.4, 1)];
    stroke(c, [[x + 27, y - 10], [x + 27 + 8 * down, y - 10 + 10 * down], [x + 27 + 8 * down + 17 * up, y - 10 + 10 * down - 30 * up]], GREEN, 5.5);
  }
}

function drawBalls(c: Ctx, t: number, edge: number, settled: number) {
  const resting = lerp(8, 11.5, settled);
  if (t > 0.2 && t < 0.7) {
    const k = span(t, 0.2, 0.7);
    ball(c, lerp(edge, 308, k), lerp(180, 250, k) - Math.sin(k * Math.PI) * 70, 8);
  } else if (t >= 0.7) {
    const k = span(t, 0.74, 1.18);
    ball(c, lerp(306, FIRST[0], k), lerp(248, FIRST[1], k) - Math.sin(k * Math.PI) * 110, resting, t < 0.74 ? -0.35 : 0);
  }
  for (const { t: at, x, y, hold, from, r, spot } of HITS) {
    if (t < at - 0.5) continue;
    if (t < at) {
      const k = span(t, at - 0.5, at);
      ball(c, lerp(edge, x, k), lerp(from, y, k) - Math.sin(k * Math.PI) * 50, r);
    } else if (t < at + hold) {
      ball(c, x + 2, y, r, -0.35);
    } else {
      const k = settle(span(t, at + hold, at + hold + 0.2));
      const now: Point = [lerp(x, spot[0], k), lerp(y, spot[1], k)];
      const tail = Math.max(0, k - 0.35);
      if (k < 1) stroke(c, [[lerp(x, spot[0], tail), lerp(y, spot[1], tail)], now], AMBER, 3);
      ball(c, ...now, lerp(r, resting, k), k < 1 ? 0.4 : 0, Math.atan2(spot[1] - y, spot[0] - x));
    }
  }
}

function drawNumbers(c: Ctx, t: number, edge: number, font: string) {
  if (t > 1.58 && t < 2.16) numeral(c, "7", font, lerp(edge, Math.min(-60, 680 - edge), span(t, 1.58, 2.16)), 266, 62, -t * 26);
  for (const n of NUMBERS) {
    if (t > n.t - 0.42 && t < n.t) {
      const k = span(t, n.t - 0.42, n.t);
      numeral(c, n.text, font, lerp(edge, n.x, k), lerp(n.from, 278, k), n.size, (1 - k) * 5);
    } else if (t >= n.t && t < n.t + 0.45) {
      const k = span(t, n.t + 0.03, n.t + 0.45);
      numeral(c, n.text, font, lerp(n.x, n.away, k), 278 - n.up * k, n.size, k * 8, 1 - k * k);
    }
  }
  if (t > 4.86 && t < 5.22) {
    const k = span(t, 4.86, 5.22);
    staff(c, lerp(edge, 394, k), lerp(110, 258, k) - Math.sin(k * Math.PI) * 40, (1 - k) * 13);
  }
  // Thrown over his shoulder, where it becomes the chart's upright axis
  if (t > 6.16 && t < 6.42) {
    const k = span(t, 6.16, 6.42);
    staff(c, lerp(342, 60, k), lerp(278, 210, k) - Math.sin(k * Math.PI) * 60, -k * 2 * Math.PI, 0, 1 - k * k);
  }
}

function drawFighter(c: Ctx, t: number) {
  const p = poseAt(t);
  if (FAST.some(([a, b]) => t > a && t < b)) {
    const ghost = poseAt(t - 0.035);
    c.save();
    c.globalAlpha = 0.22;
    c.translate(ghost.x, ghost.y);
    stickman(c, ghost);
    c.restore();
  }
  c.save();
  c.translate(p.x, p.y);
  if (t >= 5.22 && t < 6.16) {
    const [sx, sy] = shoulderOf(p);
    const [x, y] = [sx + p.handRX, sy + 3 + p.handRY];
    const rad = Math.PI / 180;
    const sweep = Math.min(200, poseAt(t - 0.045).staff - p.staff);
    const spinning = p.grip > 10;
    if (sweep > 35) {
      c.strokeStyle = "rgba(244,237,226,0.25)";
      c.lineWidth = spinning ? 10 : 26;
      c.lineCap = "butt";
      c.beginPath();
      c.arc(x, y, spinning ? 24 : 34, (p.staff - 90) * rad, (p.staff + sweep - 90) * rad);
      c.stroke();
    }
    staff(c, x, y, p.staff * rad, p.grip);
  }
  stickman(c, p, t > 0.7 && t < 0.98);
  c.restore();
}

/** Draws the fight at time t. `edge` is just off the right of the screen; `settled` goes 0 to 1 as the camera pulls back. */
export function drawScene(c: Ctx, t: number, edge: number, settled: number, font: string) {
  stroke(c, [[-900, 331], [180, 330], [420, 332], [1600, 331]], `rgba(244,237,226,${0.35 * (1 - span(t, 7.6, 7.9))})`, 2.5);
  drawChart(c, t, settled);
  drawBalls(c, t, edge, settled);
  drawNumbers(c, t, edge, font);
  if (t < LEAP[0]) drawFighter(c, t);
  for (const { t: at, x, y, marks, reach } of IMPACTS) burst(c, t - at, x, y, marks, reach);
}
