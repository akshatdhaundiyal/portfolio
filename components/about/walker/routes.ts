// Geometry for the walker. Everything is in stage pixels (the page-level wrapper).
// The chalk trail is the main route; each scene adds a ground route that branches off it. Two perches
// (one in the hero, one at the next section) are reached by jumping rather than walking.

export interface Point {
  x: number;
  y: number;
}

export interface Route {
  el: HTMLElement;
  /** Trail length at the junction where this route leaves the trail. */
  js: number;
  /** Junction, then each station, then (truck only) the cab. */
  pts: Point[];
  lens: number[];
  /** Distance along the route to each station. */
  stops: number[];
  total: number;
}

export interface Geometry {
  /** Point on the trail at trail-length s. */
  spine: (s: number) => Point;
  /** One per scene; null while the scene is hidden (below the desktop layout). */
  routes: (Route | null)[];
  /** Stage pixels per trail viewBox unit (vertical). */
  px: number;
  /** One per island scene (below the trail); null while hidden. Routes here start at the first station. */
  islands: (Route | null)[];
  /** [hero perch, next-section perch]; null if the page has no such anchor. */
  perches: [Point | null, Point | null];
}

export function measureGeometry(
  stage: HTMLElement,
  trail: HTMLElement,
  path: SVGPathElement,
  scenes: HTMLElement[],
  islandEls: HTMLElement[]
): Geometry {
  const len = path.getTotalLength();
  const c = stage.getBoundingClientRect();
  const t = trail.getBoundingClientRect();
  const px = t.height / 1000;

  const spine = (s: number): Point => {
    const q = path.getPointAtLength(s);
    return { x: t.left - c.left + (q.x / 100) * t.width, y: t.top - c.top + q.y * px };
  };
  const at = (el: Element): Point => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top };
  };

  const routes = scenes.map((el): Route | null => {
    if (!el.offsetWidth) return null;
    // stations in visiting order: act, act2, act3, act4
    const stands = ["act", "act2", "act3", "act4"].flatMap((name) => {
      const marker = el.querySelector(`[data-stand="${name}"]`);
      return marker ? [at(marker)] : [];
    });
    const cab = el.querySelector('[data-stand="cab"]');

    // the junction is where the trail is level with the first station's ground line
    let js = 0;
    let best = Infinity;
    for (let s = 0; s <= len; s += 6) {
      const e = Math.abs(spine(s).y - stands[0].y);
      if (e < best) {
        best = e;
        js = s;
      }
    }

    const pts = [spine(js), ...stands, ...(cab ? [at(cab)] : [])];
    const lens = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
    let acc = 0;
    const stops = lens.slice(0, stands.length).map((l) => (acc += l));
    return { el, js, pts, lens, stops, total: lens.reduce((a, b) => a + b, 0) };
  });

  // Island scenes: stations from the data-stand markers, or the start and finish of a data-route path.
  // Their routes begin at the first station (there is no trail junction), so d = 0 is that station.
  const islands = islandEls.map((el): Route | null => {
    if (!el.offsetWidth) return null;
    const routePath = el.querySelector<SVGPathElement>("[data-route]");
    let stands: Point[];
    let pts: Point[];
    if (routePath) {
      const ctm = routePath.getScreenCTM()!;
      const plen = routePath.getTotalLength();
      const N = 48;
      pts = Array.from({ length: N + 1 }, (_, i) => {
        const q = routePath.getPointAtLength((plen * i) / N);
        const p = new DOMPoint(q.x, q.y).matrixTransform(ctm);
        return { x: p.x - c.left, y: p.y - c.top };
      });
      stands = [pts[0], pts[N]];
    } else {
      stands = ["act", "act2", "act3", "act4"].flatMap((name) => {
        const marker = el.querySelector(`[data-stand="${name}"]`);
        return marker ? [at(marker)] : [];
      });
      pts = [stands[0], ...stands];
    }
    const lens = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
    const total = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    const stops = routePath ? [0, total] : lens.slice(0, stands.length).map((l) => (acc += l));
    return { el, js: 0, pts, lens, stops, total };
  });

  const perch = (name: string) => {
    const marker = stage.querySelector(`[data-anchor="${name}"]`);
    return marker ? at(marker) : null;
  };

  return { spine, routes, islands, px, perches: [perch("perch-hero"), perch("perch-next")] };
}

/** Point at distance d along a route. */
export function along(r: Route, d: number): Point {
  let rem = d;
  let i = 0;
  while (i < r.lens.length - 1 && rem > r.lens[i]) rem -= r.lens[i++];
  const f = r.lens[i] ? Math.min(1, rem / r.lens[i]) : 0;
  return { x: r.pts[i].x + (r.pts[i + 1].x - r.pts[i].x) * f, y: r.pts[i].y + (r.pts[i + 1].y - r.pts[i].y) * f };
}

/** A jump from one point to another: how long it takes and how high the arc peaks, scaled to the distance. */
export function jumpArc(from: Point, to: Point) {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return { dur: 450 + dist * 0.7, peak: Math.min(220, Math.max(24, dist * 0.35)) };
}

/** Position partway (x = 0..1) through a jump: a straight line lifted by a parabola. */
export function arcAt(from: Point, to: Point, peak: number, x: number): Point {
  return { x: from.x + (to.x - from.x) * x, y: from.y + (to.y - from.y) * x - peak * 4 * x * (1 - x) };
}
