import type { Geometry } from "./routes";
import { ISLAND } from "./sceneConfig";

// Where he is, or wants to be. `k` says which kind of place:
//   k >= 0       on scene k's ground route, d = distance along it
//   AT.TRAIL     on the chalk trail, s = trail length
//   AT.HERO      perched on the hero's "Akshat" underline
//   AT.NEXT      perched on the next section's heading
//   k >= ISLAND  in island scene k - ISLAND (the music and Strava rows below the trail), d = distance along it
//   AT.UNPLACED  not placed yet
export const AT = { UNPLACED: -2, TRAIL: -1, HERO: -3, NEXT: -4 } as const;

export type Loc = { k: number; d: number; s: number };

/**
 * Where he should be for the current scroll position:
 *  - a scene's zone once its centre reaches the scroll line (60% down the viewport);
 *  - above that: perched in the hero, or in the truck's cab once the truck scene starts to appear;
 *  - past the journey: perched on the next section's heading, then in the island scenes below it (the last one
 *    whose centre has reached the scroll line; between two islands he stays at the earlier one);
 *  - otherwise at the chalk tip.
 * Below the desktop layout there are no scenes and no perches, so he just follows the trail.
 */
export function getTarget(geo: Geometry, progress: number, trailLen: number, stationFor: (k: number) => number): Loc {
  const line = innerHeight * 0.6;
  const rs = geo.routes;
  const roaming = !!rs[0] && !!geo.perches[0] && !!geo.perches[1];

  const hit = rs.findIndex((r) => {
    if (!r) return false;
    const b = r.el.getBoundingClientRect();
    return line >= b.top + b.height / 2 && line <= b.bottom + 40;
  });
  if (hit >= 0) return { k: hit, d: rs[hit]!.stops[stationFor(hit)], s: 0 };

  if (rs[0]) {
    const b = rs[0].el.getBoundingClientRect();
    if (line < b.top + b.height / 2) {
      const truckAppearing = b.top < innerHeight * 0.92;
      return roaming && !truckAppearing ? { k: AT.HERO, d: 0, s: 0 } : { k: 0, d: rs[0].total, s: 0 };
    }
  }

  // island scenes below the trail: the last one whose centre has reached the scroll line
  let island = -1;
  geo.islands.forEach((r, i) => {
    if (r && line >= r.el.getBoundingClientRect().top + r.el.getBoundingClientRect().height / 2) island = i;
  });
  if (roaming && island >= 0) return { k: ISLAND + island, d: geo.islands[island]!.stops[stationFor(ISLAND + island)], s: 0 };

  if (roaming && progress >= 0.999) return { k: AT.NEXT, d: 0, s: trailLen };
  return { k: AT.TRAIL, d: 0, s: trailLen * progress };
}
