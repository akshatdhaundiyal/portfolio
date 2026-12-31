// Chalk dust for the hero board, on a plain 2D canvas. Specks fly, fall and settle on the tray; a gust lifts them
// off again. To change how much there is, edit the counts in `write`, `rub`, `burst` and `land`.
// Settled dust is one picture, repainted only when it changes, so a full tray costs nothing per frame.

interface Speck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  amber: boolean;
  age: number;
  life: number;
  /** Picked up by the wind: it leaves instead of settling. */
  blown?: boolean;
}
interface Settled {
  x: number;
  y: number;
  r: number;
  amber: boolean;
}
/** Where dust lands, in the canvas's own pixels. */
interface Tray {
  left: number;
  right: number;
  y: number;
}

const COLORS = { chalk: "#f4ede2", amber: "#f8cf86" };
const GRAVITY = 95;
const WIND = 1500;
const FRONT_SPEED = 950; // how fast a gust crosses the board, px/s
const SMUDGE_SECONDS = 7;
const BIN = 4; // dust piles up in columns this wide
const HIGHEST = 7;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** A soft round puff, drawn once and stamped from then on. */
function puffSprite(rgb: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const c = sprite.getContext("2d")!;
  const fade = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, `rgba(${rgb},0.5)`);
  fade.addColorStop(0.5, `rgba(${rgb},0.18)`);
  fade.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = fade;
  c.fillRect(0, 0, 64, 64);
  return sprite;
}

export function createDust(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const pile = document.createElement("canvas");
  const pileCtx = pile.getContext("2d")!;
  const sprites = { chalk: puffSprite("244,237,226"), amber: puffSprite("245,190,90") };

  let [width, height, dpr] = [0, 0, 1];
  let tray: Tray = { left: 0, right: 0, y: 0 };
  let [maxFlying, maxSettled] = [900, 700];
  let specks: Speck[] = [];
  let clouds: Speck[] = [];
  let smudges: { x: number; y: number; age: number }[] = [];
  let settled: Settled[] = [];
  let columns = new Float32Array(0);
  let gust: { dir: 1 | -1; start: number; front: number } | null = null;

  /** Adds about n of something: 2.3 means two, and now and then three. */
  const some = (n: number, make: () => void) => {
    let count = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    while (count-- > 0 && specks.length + clouds.length < maxFlying) make();
  };
  const speck = (x: number, y: number, vx: number, vy: number, amber = false) => specks.push({ x, y, vx, vy, amber, r: rnd(0.5, 1.5), age: 0, life: rnd(1.6, 5) });
  const cloud = (x: number, y: number, vx: number, vy: number, r: number, amber = false) => clouds.push({ x, y, vx, vy, r, amber, age: 0, life: rnd(0.7, 1.5) });

  const paintSettled = (list: Settled[]) => {
    pileCtx.globalAlpha = 0.75;
    for (const s of list) {
      pileCtx.fillStyle = s.amber ? COLORS.amber : COLORS.chalk;
      pileCtx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
  };
  const column = (x: number) => Math.floor((x - tray.left) / BIN);
  const settle = (s: Speck) => {
    if (settled.length >= maxSettled) return;
    const i = column(s.x);
    columns[i] = Math.min(HIGHEST, columns[i] + s.r * 0.3);
    const grain = { x: s.x, y: tray.y - rnd(0, columns[i]) - s.r, r: s.r, amber: s.amber };
    settled.push(grain);
    paintSettled([grain]);
  };

  /** Lifts whatever settled dust the front of the gust has just reached. */
  const liftSettled = ({ dir, start, front }: NonNullable<typeof gust>) => {
    const reached = (x: number) => (dir > 0 ? x >= start && x < front : x <= start && x > front);
    const staying = settled.filter((s) => !reached(s.x));
    if (staying.length === settled.length) return;
    for (const s of settled) {
      if (!reached(s.x)) continue;
      columns[column(s.x)] = 0;
      some(1, () => specks.push({ ...s, vx: dir * rnd(60, 260), vy: rnd(-230, -40), age: 0, life: 3, blown: true }));
    }
    settled = staying;
    pileCtx.clearRect(0, 0, width, height);
    paintSettled(settled);
  };

  return {
    resize(w: number, h: number, ratio: number, floor: Tray) {
      [width, height, dpr, tray] = [w, h, ratio, floor];
      [maxFlying, maxSettled] = w < 480 ? [380, 300] : [900, 700];
      for (const el of [canvas, pile]) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      pileCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      settled = [];
      smudges = [];
      columns = new Float32Array(Math.ceil((floor.right - floor.left) / BIN) + 1);
    },

    /** Specks falling from the chalk as he writes. */
    write(x: number, y: number, dt: number) {
      some(dt * 80, () => speck(x + rnd(-1, 3), y + rnd(-9, 9), rnd(-9, 9), rnd(0, 16), true));
    },
    /** A cloud and a faint smudge as he rubs a word out. */
    rub(x: number, y: number, dt: number) {
      some(dt * 420, () => speck(x + rnd(-6, 6), y + rnd(-14, 14), rnd(-34, 12), rnd(-8, 26), true));
      some(dt * 60, () => cloud(x + rnd(-4, 4), y + rnd(-11, 9), rnd(-22, 8), rnd(-10, 8), rnd(12, 24), true));
      const last = smudges.at(-1);
      if (!last || last.age > 0.5 || Math.abs(last.x - x) > 7) smudges.push({ x, y: y + rnd(-3, 3), age: 0 });
    },
    /** Something hit hard: n specks in every direction, plus a push. */
    burst(x: number, y: number, n: number, pushX = 0, pushY = 0) {
      some(n, () => {
        const [a, v] = [rnd(0, 2 * Math.PI), rnd(12, 125)];
        speck(x, y, Math.cos(a) * v + pushX, Math.sin(a) * v + pushY - 20);
      });
      some(n / 4, () => cloud(x + rnd(-7, 7), y + rnd(-7, 7), rnd(-42, 42) + pushX / 2, rnd(-36, 16) + pushY / 2, rnd(10, 22)));
    },
    /** Two low puffs, one each side of his feet. */
    land(x: number, y: number) {
      for (const side of [-1, 1]) {
        some(18, () => speck(x + side * 4, y, side * rnd(15, 95), rnd(-52, -6)));
        some(6, () => cloud(x + side * 6, y - 2, side * rnd(14, 62), rnd(-12, -1), rnd(7, 15)));
      }
    },
    /** Wind across the board. By default it starts off one side; a swipe starts it at the finger. */
    blow(dir: 1 | -1, start = dir > 0 ? -60 : width + 60) {
      gust = { dir, start, front: start };
    },
    get blowing() {
      return gust !== null;
    },
    /** How full the tray is, 0 to 1. */
    get fullness() {
      return settled.length / maxSettled;
    },
    get settledCount() {
      return settled.length;
    },

    /** Moves everything on by dt seconds. False once nothing is moving, so the caller can stop drawing. */
    step(dt: number) {
      if (gust) {
        gust.front += gust.dir * FRONT_SPEED * dt;
        liftSettled(gust);
      }
      for (const s of specks) {
        if (gust && !s.blown && (gust.dir > 0 ? s.x >= gust.start && s.x < gust.front : s.x <= gust.start && s.x > gust.front)) s.blown = true;
        s.age += dt;
        if (s.blown && gust) {
          s.vx += gust.dir * WIND * dt;
          s.vy += Math.sin(s.age * 9 + s.r * 40) * 420 * dt; // swirls on the way
        }
        s.vx *= 1 - 1.5 * dt;
        s.vy = s.vy * (1 - 1.5 * dt) + GRAVITY * (s.blown ? 0.3 : 1) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (!s.blown && s.y > tray.y - 1 && s.x > tray.left && s.x < tray.right) {
          settle(s);
          s.age = s.life;
        }
      }
      for (const s of clouds) {
        s.age += dt;
        if (gust) s.vx += gust.dir * WIND * 0.5 * dt;
        s.vx *= 1 - 2.6 * dt;
        s.vy *= 1 - 2.6 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += 11 * dt;
      }
      for (const s of smudges) s.age += dt;
      specks = specks.filter((s) => s.age < s.life && s.x > -20 && s.x < width + 20 && s.y < height + 20);
      clouds = clouds.filter((s) => s.age < s.life);
      smudges = smudges.filter((s) => s.age < SMUDGE_SECONDS);
      if (gust && (gust.front > width + 60 || gust.front < -60) && !specks.some((s) => s.blown)) gust = null;
      return gust !== null || specks.length + clouds.length + smudges.length > 0;
    },

    draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, width, height);
      for (const s of smudges) {
        c.globalAlpha = 0.2 * (1 - s.age / SMUDGE_SECONDS);
        c.drawImage(sprites.amber, s.x - 26, s.y - 28, 52, 56);
      }
      for (const s of clouds) {
        c.globalAlpha = 0.5 * (1 - s.age / s.life);
        c.drawImage(s.amber ? sprites.amber : sprites.chalk, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
      c.globalAlpha = 0.85;
      // One colour at a time: switching colours is what makes a canvas slow
      for (const amber of [false, true]) {
        c.fillStyle = amber ? COLORS.amber : COLORS.chalk;
        for (const s of specks) {
          if (s.amber !== amber) continue;
          const r = s.r * Math.min(1, (1 - s.age / s.life) * 2.5);
          c.fillRect(s.x - r, s.y - r, r * 2, r * 2);
        }
      }
      c.globalAlpha = 1;
      c.drawImage(pile, 0, 0, width, height);
    },
  };
}
