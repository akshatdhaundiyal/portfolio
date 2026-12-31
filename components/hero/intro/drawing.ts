// What the fight intro draws with: chalk lines, balls, numbers and the stickman, on a 2D canvas.
import { settle, type Pose } from "./moves";

export const CHALK = "#f4ede2";
export const AMBER = "#f59e0b";
export const GREEN = "#10b981";
export const CORAL = "#d94e34";
export const SLATE = "#1a2220";
export type Point = [number, number];
type Ctx = CanvasRenderingContext2D;

export function stroke(c: Ctx, points: Point[], color = CHALK, width = 3.4) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
}

export function ball(c: Ctx, x: number, y: number, r: number, stretch = 0, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(1 + stretch, 1 - stretch * 0.6);
  c.fillStyle = AMBER;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  c.restore();
}

export function numeral(c: Ctx, text: string, font: string, x: number, y: number, size: number, angle: number, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(angle);
  c.font = `${size}px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = CHALK;
  c.fillText(text, 0, 0);
  c.restore();
}

/** The 1 he uses as a staff. Drawn rather than typed, so it can be held `grip` units up. */
export function staff(c: Ctx, x: number, y: number, angle: number, grip = 0, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(angle);
  c.translate(0, grip);
  stroke(c, [[-8, -38], [0, -48], [0, 4]], CHALK, 5.5);
  stroke(c, [[-7, 4], [7, 4]], CHALK, 5.5);
  c.restore();
}

/** Chalk marks flying out of a hit, `age` seconds after it. */
export function burst(c: Ctx, age: number, x: number, y: number, marks: number, reach: number) {
  if (age < 0 || age > 0.34) return;
  const k = settle(age / 0.34);
  c.globalAlpha = 1 - k;
  for (let i = 0; i < marks; i++) {
    const a = (i / marks) * 2 * Math.PI + x;
    const r = reach * (0.7 + ((i * 7) % 5) * 0.1) * k;
    stroke(c, [[x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75], [x + Math.cos(a) * r, y + Math.sin(a) * r]], CHALK, 2.4);
  }
  c.globalAlpha = 1;
}

/** An arm or leg: two bones of the same length, bent so the end reaches as near (tx, ty) as it can. */
function limb(c: Ctx, x: number, y: number, tx: number, ty: number, bone: number, bend: 1 | -1) {
  const far = Math.hypot(tx - x, ty - y) || 1;
  const d = Math.min(far, 2 * bone - 0.1);
  const [ux, uy] = [(tx - x) / far, (ty - y) / far];
  const h = Math.sqrt(bone * bone - (d * d) / 4) * bend;
  stroke(c, [[x, y], [x + (ux * d) / 2 - uy * h, y + (uy * d) / 2 + ux * h], [x + ux * d, y + uy * d]]);
}

export const shoulderOf = (p: Pose): Point => [p.hipX + Math.sin(p.lean) * 24, p.hipY - Math.cos(p.lean) * 24];

// The same hair as WalkerMascot, which draws his head at (20, 10) with a radius of 7
const HAIR = "M 13,9 C 12,1 28,1 27,9 C 24,5 17,5 13,9 Z";

/** The stickman with his feet at (0, 0). `dizzy` crosses his eyes out. */
export function stickman(c: Ctx, p: Pose, dizzy = false) {
  c.save();
  c.scale(Math.abs(p.face) < 0.12 ? 0.12 : p.face, 1);
  c.translate(0, -32);
  c.rotate(p.spin);
  c.translate(0, 32);
  const [sx, sy] = shoulderOf(p);
  limb(c, p.hipX, p.hipY, p.footLX, p.footLY, 17.5, -1);
  limb(c, p.hipX, p.hipY, p.footRX, p.footRY, 17.5, -1);
  stroke(c, [[p.hipX, p.hipY], [sx, sy]]);

  // Backpack, hanging off the back
  c.save();
  c.translate(sx, sy);
  c.rotate(p.lean);
  c.beginPath();
  ([[-2, 3], [-8, 5], [-8, 18], [-2, 19]] as Point[]).forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fillStyle = "#69736d";
  c.fill();
  c.restore();

  limb(c, sx, sy + 3, sx + p.handLX, sy + p.handLY, 13, 1);
  limb(c, sx, sy + 3, sx + p.handRX, sy + p.handRY, 13, 1);

  // Head: drawn in WalkerMascot's own coordinates
  c.translate(sx, sy);
  c.rotate(p.lean + p.head);
  c.scale(1.35, 1.35);
  c.translate(-20, -19);
  c.beginPath();
  c.arc(20, 10, 7, 0, 7);
  c.fillStyle = SLATE;
  c.fill();
  c.strokeStyle = CHALK;
  c.lineWidth = 2.5;
  c.stroke();
  const hair = new Path2D(HAIR);
  c.fillStyle = "#69736d";
  c.fill(hair);
  c.stroke(hair);
  for (const x of [21.5, 25]) {
    if (dizzy) {
      stroke(c, [[x - 1.2, 9.5], [x + 1.2, 12]], CHALK, 1.1);
      stroke(c, [[x + 1.2, 9.5], [x - 1.2, 12]], CHALK, 1.1);
    } else {
      c.beginPath();
      c.arc(x, 10.5, 1.1, 0, 7);
      c.fillStyle = CHALK;
      c.fill();
    }
  }
  c.restore();
}
