// The stickman's moves in the fight intro: one key pose per line, blended in between. To retime a move, change
// its seconds here (and the matching hit in scene.ts). Units are the scene's 680x400 space; the floor is y = 330.

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** How far t is through the span from a to b, 0 to 1. */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const settle = (k: number) => 1 - (1 - k) ** 3; // fast, then eases to a stop
const strike = (k: number) => k * k; // speeds up into the hit
const steady = (k: number) => k;

/** Feet and hips are relative to (x, y), hands to the shoulder. Angles are in radians, the staff's in degrees. */
export const STAND = {
  x: 300, y: 330, hipX: 0, hipY: -32, lean: 0, head: 0,
  footLX: -8, footLY: 0, footRX: 8, footRY: 0,
  handLX: -7, handLY: 22, handRX: 7, handRY: 22,
  staff: 0, grip: 0, // the staff's angle, and how far up it he holds
  face: 1, spin: 0, // 1 faces right and -1 left; spin turns the whole body
};
export type Pose = typeof STAND;

const ready = { x: 292, hipY: -23, lean: 0.05, footLX: -19, footRX: 17, handLX: 5, handLY: 8, handRX: 23, handRY: -1 };
const beckon = { ...ready, handRX: 16, handRY: -9 };
const leanBack = { x: 292, hipX: 5, hipY: -21, lean: -1.3, head: -0.1, footLX: -9, footRX: 13, handLX: -13, handLY: 19, handRX: -3 };
export const tuck = { footLX: -4, footLY: -14, footRX: 9, footRY: -14, lean: 0.4, handLX: 8, handLY: 16, handRX: 14, handRY: 14 };
const landed = { x: 224, hipY: -15, lean: 0.55, head: -0.3, footLX: -17, footRX: 15, handLX: -16, handLY: -6, handRX: 8, handRY: 20 };
const punch = { x: 298, hipY: -25, lean: 0.28, footLX: -24, footRX: 20, handLX: -9, handLY: 8, handRX: 26, handRY: 0 };
const roundhouse = { hipX: 2, lean: -0.65, head: 0.35, footLX: -3, footRX: 36, footRY: -46, handLX: -15, handLY: 12, handRX: 6, handRY: 18 };
const backKick = { hipX: -1, lean: 1, head: -0.5, footLX: -36, footLY: -36, footRX: 3, handLX: 8, handLY: 18, handRX: 18, handRY: 14, face: -1 };
const flyingKick = { hipY: -31, lean: -0.5, head: 0.35, footLX: -1, footLY: -16, footRX: 36, footRY: -27, handLX: -14, handLY: 8, handRX: 12, handRY: -6 };
const windUp = { hipY: -19, lean: -0.6, footLX: -17, footRX: 15, handLX: -19, handLY: 3, handRX: -18, handRY: -1, staff: -825 };
const swing = { x: 326, hipY: -28, lean: 0.35, footLX: -20, footRX: 17, handLX: 16, handLY: 7, handRX: 21, handRY: 3, staff: -990 };
const reachUp = { x: 280, y: 302, face: -1, hipY: -34, footLX: -7, footLY: -5, footRX: 9, footRY: -10, handLX: -12, handLY: 8, handRX: 10, handRY: -25, head: -0.3 };
const bow = { x: 286, hipX: -4, hipY: -31, lean: 1.15, head: 0.35, footLX: -5, footRX: 4, handLX: 4, handLY: 20, handRY: 20 };

const KEYS: [time: number, pose: Partial<Pose>, ease?: (k: number) => number][] = [
  // A ball bonks him; he rubs his head
  [0, {}], [0.68, {}],
  [0.72, { hipX: -5, hipY: -29, lean: -0.4, head: -0.5, handLX: -18, handLY: 6, handRX: 16, handRY: 4 }, settle],
  [0.84, { hipX: -6, hipY: -29, lean: -0.45, head: -0.6, handLX: -18, handLY: 4, handRX: 16, handRY: 2 }],
  [0.98, { x: 292, hipY: -29, lean: 0.2, head: 0.2, handRX: 5, handRY: -10 }],
  [1.18, { x: 292, lean: 0.05, head: 0.1, handRX: 3, handRY: -13 }],
  // Stance, and "come on"
  [1.32, ready, settle], [1.4, ready], [1.47, beckon], [1.54, ready], [1.61, beckon], [1.68, ready],
  // Leans back under the 7
  [1.8, leanBack, settle], [1.98, leanBack], [2.1, ready],
  // Two palm blocks: the 3, then the 5
  [2.17, { ...ready, handRX: 12, handRY: 2 }], [2.2, { ...ready, lean: 0.12, handRX: 25, handRY: 0 }], [2.27, { ...ready, handRX: 22, handRY: -3 }],
  [2.38, { ...ready, handLX: 10, handLY: 0, handRX: 8, handRY: 8 }], [2.42, { ...ready, lean: 0.22, handLX: 25, handLY: -3, handRX: 2, handRY: 12 }],
  [2.5, { ...ready, lean: 0.12, handLX: 22, handLY: -5, handRX: 2, handRY: 12 }], [2.64, { ...ready, handLX: 20, handLY: 4, handRX: 22, handRY: -2 }],
  // The big 8 knocks him back: a backflip
  [2.72, { x: 280, hipX: -6, hipY: -26, lean: -0.6, head: -0.4, footLX: -6, footRX: 20, footRY: -10, handLX: -14, handLY: -14, handRX: 14, handRY: -16 }, settle],
  [2.8, { ...tuck, x: 268, y: 300, spin: -1.6 }], [2.92, { ...tuck, x: 246, y: 276, spin: -3.8 }, steady],
  [3.06, { ...tuck, x: 226, y: 322, footLX: -8, footRX: 10, spin: -6.1 }, steady],
  [3.1, { ...landed, spin: -2 * Math.PI }, settle], [3.24, { ...landed, spin: -2 * Math.PI }], [3.241, landed],
  // Runs back in: punch, roundhouse, spinning back kick
  [3.34, { x: 262, hipY: -27, lean: 0.5, footLX: -22, footLY: -8, footRX: 18, footRY: -6, handLX: -14, handLY: 10, handRX: 10, handRY: 8 }],
  [3.44, { x: 290, hipY: -26, lean: -0.1, footLX: -18, footRX: 16, handLX: 14, handLY: 4, handRX: -8, handRY: 8 }],
  [3.5, punch, strike], [3.6, punch],
  [3.78, { x: 298, hipY: -31, lean: -0.2, footLX: -3, footRX: 14, footRY: -27, handLX: -12, handLY: 10, handRX: 10, handRY: 4 }],
  [3.88, roundhouse, strike], [3.99, roundhouse],
  [4.08, { hipY: -28, lean: 0.1, footRX: 9, footRY: -8, handLX: 8, handLY: 8, handRX: 8, handRY: 4, face: 0.15 }],
  [4.16, { x: 298, hipY: -30, lean: 0.35, footLY: -22, footRX: 3, handLX: 8, handLY: 10, handRX: 12, handRY: 8, face: -1 }],
  [4.26, backKick, strike], [4.37, backKick], [4.46, { hipY: -26, lean: 0.2, face: 0.2 }],
  // Flying kick through two balls
  [4.54, { x: 302, hipY: -17, lean: 0.45, footLX: -12, footRX: 12, handLX: -16, handLY: 4, handRX: -10, handRY: 10 }],
  [4.72, { ...flyingKick, x: 328, y: 290 }, settle], [4.76, { ...flyingKick, x: 334, y: 288 }],
  [4.9, { ...flyingKick, x: 372, y: 288 }, steady], [4.95, { ...flyingKick, x: 378, y: 291 }],
  [5.05, { x: 392, hipY: -15, lean: 0.5, footLX: -15, footRX: 15, handLX: -15, handLY: 0, handRX: 10, handRY: 18 }, strike],
  [5.12, { x: 392, hipY: -17, lean: 0.4, footLX: -15, footRX: 15, handRX: 12, handRY: 8 }],
  // Catches the 1, spins it like a staff, and hits the giant ball
  [5.22, { x: 380, hipY: -31, lean: -0.05, footLX: -12, footRX: 12, handLX: -12, handLY: 10, handRX: 14, handRY: -16 }, settle],
  [5.52, { x: 328, hipY: -29, lean: -0.05, footLX: -14, footRX: 12, handLX: -12, handLY: 10, handRX: 18, handRY: -4, staff: -720, grip: 22 }, steady],
  [5.64, { ...windUp, x: 318 }, settle], [5.74, { ...windUp, x: 316 }], [5.8, swing, strike], [5.93, swing],
  [6.04, { x: 328, y: 314, hipY: -31, footLX: -14, footLY: -3, footRX: 13, footRY: -8, handLX: 12, handLY: -10, handRX: 16, handRY: -14, staff: -1070 }, settle],
  [6.16, { x: 328, hipY: -27, handRX: 14, handRY: 4, staff: -1080 }], [6.17, { x: 328, hipY: -27, handRX: 14, handRY: 4 }],
  // Looks up at the chart, then hops up to circle and tick one point
  [6.3, { x: 328, head: -0.25 }], [6.5, { x: 328, head: -0.25 }],
  [6.58, { x: 312, face: -1, footLX: -14, footRX: 12, footRY: -4, hipY: -29, lean: 0.2 }], [6.66, { x: 294, face: -1, footLX: 12, footRX: -12, hipY: -29, lean: 0.2 }],
  [6.74, { x: 282, face: -1, hipY: -20, lean: 0.2, handRX: 10, handRY: 6 }],
  [6.82, reachUp, settle], [7.06, { ...reachUp, x: 281, y: 299 }], [7.18, { x: 284, hipY: -24, face: -1, handRX: 12, handRY: -8 }],
  // Bows, and jumps for the headline
  [7.26, { x: 286 }], [7.38, bow], [7.52, bow], [7.6, { x: 286 }],
  [7.68, { x: 286, hipY: -18, lean: 0.4, handLX: -14, handLY: 10, handRX: -10, handRY: 12 }],
  [7.75, { x: 286, hipY: -34, handLX: -9, handLY: -20, handRX: 10, handRY: -20 }, settle],
];
const FRAMES = KEYS.map(([time, pose, ease = smooth]) => ({ time, pose: { ...STAND, ...pose }, ease }));

/** Where every part of him is at time t. */
export function poseAt(t: number): Pose {
  const i = Math.max(1, FRAMES.findIndex((f, n) => n > 0 && (f.time > t || n === FRAMES.length - 1)));
  const [from, to] = [FRAMES[i - 1], FRAMES[i]];
  const k = to.ease(span(t, from.time, to.time));
  const pose = { ...from.pose };
  for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] = lerp(from.pose[key], to.pose[key], k);
  return pose;
}
