// One entry per chapter scene, in page order. This is the single place that says where he stands and
// what he does: ChapterScenes.tsx renders the marker for each stand point, and the walker hook visits
// them in order, using the pose and facing below at each one. Coordinates are in the scene's 440x280 viewBox.

export type Pose = "stand" | "tweak" | "type" | "point" | "raise" | "talk" | "scratch" | "bang" | "sing" | "sway" | "run" | "cheer" | "watch" | "read";

export interface Station {
  x: number;
  y: number;
  pose: Pose;
  /** Which way he faces while he is here, whichever way he walked in from. */
  facing: "left" | "right";
}

export interface SceneConfig {
  /** Truck only: where he waits in the cab before the truck has stopped. */
  cab?: [number, number];
  /** Stations he visits in turn (6s at each) while the scene is centred on screen. */
  stations: Station[];
}

export const SCENES: SceneConfig[] = [
  // Nomad kid: steps out of the truck onto the road
  { cab: [165, 228], stations: [{ x: 108, y: 240, pose: "stand", facing: "left" }] },
  // MIT Manipal: tweaks the oscilloscope (to his left)
  { stations: [{ x: 292, y: 238, pose: "tweak", facing: "left" }] },
  // Networth: types at the desk (to his right)
  { stations: [{ x: 125, y: 238, pose: "type", facing: "right" }] },
  // EXL: works at the laptop, then presents the pipeline (both to his left)
  {
    stations: [
      { x: 366, y: 238, pose: "type", facing: "left" },
      { x: 238, y: 238, pose: "point", facing: "left" },
    ],
  },
  // Masters' Union: classroom desk and front of the room (facing right), then the discussion circle
  {
    stations: [
      { x: 28, y: 238, pose: "raise", facing: "right" },
      { x: 212, y: 238, pose: "point", facing: "right" },
      { x: 381, y: 238, pose: "talk", facing: "left" },
    ],
  },
];

// Island scenes sit below the trail (the music and Strava rows). He reaches them by jumping from the heading
// perch, not by walking the trail. His loc.k for island i is ISLAND + i.
export const ISLAND = 100;

export interface IslandConfig {
  /** px/s while walking between this scene's stations (default: the usual walking speed). */
  speed?: number;
  /** Pose while moving between stations (default: the ordinary walk). */
  movePose?: Pose;
  /** The page picks his station through the island element's data-station (the tab chosen) instead of him cycling. */
  followTab?: boolean;
  /** Stations in visiting order. For a route scene (data-route path) the first station is the start of the
   *  route and the second its finish, and x/y are unused. */
  stations: Station[];
}

export const ISLANDS: IslandConfig[] = [
  // Music: follows the selected artist (headphones on): scratches at the turntable, headbangs in front of the
  // speakers, sings at the mic or sways at centre stage. The player picks the station by the artist's pose.
  {
    followTab: true,
    stations: [
      { x: 205, y: 238, pose: "scratch", facing: "left" },
      { x: 275, y: 238, pose: "bang", facing: "right" },
      { x: 262, y: 238, pose: "sing", facing: "left" },
      { x: 228, y: 238, pose: "sway", facing: "right" },
    ],
  },
  // Strava: runs the real route from its start to its finish, then cheers
  {
    speed: 230,
    movePose: "run",
    stations: [
      { x: 0, y: 0, pose: "stand", facing: "right" },
      { x: 0, y: 0, pose: "cheer", facing: "left" },
    ],
  },
  // Downtime room: follows what you use. On the couch watching the TV, or at the shelf reading. The stand points
  // are markers placed in the room itself (x and y here are unused), so the room can lay out however it likes.
  {
    followTab: true,
    stations: [
      { x: 0, y: 0, pose: "watch", facing: "right" },
      { x: 0, y: 0, pose: "read", facing: "left" },
    ],
  },
];

/** Stations for a location, whether it is a journey scene or an island. */
export const stationsOf = (k: number): Station[] | undefined => (k >= ISLAND ? ISLANDS[k - ISLAND]?.stations : SCENES[k]?.stations);
