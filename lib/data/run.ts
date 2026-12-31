import type { PinnedStravaActivity } from "@/lib/settings";

// The run shown in the "Out of the chair & moving" row of /about: its route shape, heights and per-km pace.
// It carries no real-world coordinates. The shape is projected, scaled to 0..1 and turned on its side, its first
// and last 200 m are trimmed, and heights are measured from the lowest point. Keep it that way for any run, above
// all one that starts from home.

export interface RunRoute {
  /** Route shape: x and y in 0..1, y downwards. The shape's width / height is `aspect`. */
  points: [number, number][];
  aspect: number;
  distanceKm: number;
  /** Height above the lowest point in metres, evenly spaced along the distance. */
  elevation: number[];
  elevationGain: number;
  /** Seconds taken for each full kilometre, in order. */
  splits: number[];
}

/** The New Delhi Half Marathon, February 2026, from a watch's GPX file. */
export const RUN_ROUTE: RunRoute = {
  points: [
    [0.0, 0.643], [0.006, 0.619], [0.222, 0.582], [0.233, 0.568], [0.229, 0.487], [0.19, 0.024], [0.241, 0.573], [0.262, 0.681],
    [0.272, 0.771], [0.298, 0.753], [0.354, 0.7], [0.567, 0.696], [0.552, 0.7], [0.356, 0.698], [0.317, 0.73], [0.283, 0.766],
    [0.273, 0.786], [0.286, 0.924], [0.293, 0.953], [0.311, 0.966], [0.425, 0.996], [0.673, 0.974], [0.696, 0.968], [0.7, 0.96],
    [0.698, 0.949], [0.647, 0.831], [0.645, 0.818], [0.669, 0.796], [0.789, 0.716], [0.789, 0.702], [0.777, 0.65], [0.813, 0.565],
    [0.836, 0.534], [0.881, 0.53], [0.903, 0.0], [0.898, 0.204], [0.986, 0.211], [0.99, 0.194], [0.996, 0.066], [1.0, 0.093],
    [0.996, 0.114], [0.992, 0.208], [0.985, 0.218], [0.897, 0.215], [0.882, 0.535], [0.832, 0.538], [0.803, 0.589], [0.779, 0.648],
    [0.794, 0.703], [0.79, 0.719], [0.664, 0.805], [0.655, 0.819], [0.654, 0.832], [0.66, 0.852], [0.71, 0.969], [0.686, 0.977],
    [0.54, 0.987], [0.436, 1.0], [0.414, 0.999], [0.29, 0.962], [0.283, 0.951], [0.259, 0.694], [0.251, 0.638], [0.234, 0.592],
    [0.216, 0.586], [0.102, 0.602], [0.008, 0.626],
  ],
  aspect: 1.37,
  distanceKm: 21.28,
  elevation: [
    13.2, 12.1, 12.1, 12.6, 14.2, 14.7, 14.9, 15.1, 14.9, 14.5, 13.8, 12.8, 11.3, 9.4, 8.8, 9.0, 9.1, 9.3, 8.5, 7.9,
    7.4, 8.5, 9.0, 10.9, 11.1, 11.1, 10.6, 9.3, 9.0, 9.3, 9.1, 8.9, 9.2, 8.9, 8.6, 8.4, 8.3, 8.2, 8.4, 8.2,
    7.8, 7.4, 6.8, 6.1, 5.6, 5.1, 5.0, 3.9, 3.5, 4.8, 5.5, 5.6, 5.2, 3.8, 2.4, 1.7, 1.0, 2.0, 0.8, 0.0,
    0.8,
  ],
  elevationGain: 16,
  splits: [382, 364, 350, 347, 358, 377, 362, 383, 393, 400, 422, 423, 439, 488, 494, 495, 567, 556, 567, 532, 480],
};

/** Shown when no run is pinned in the admin settings. */
export const RUN_ACTIVITY: PinnedStravaActivity = {
  title: "New Delhi Half Marathon",
  sportType: "Run",
  distance: "21.28 km",
  pace: "7:12 /km",
  duration: "2h 33m",
  date: "February 2026",
  stravaUrl: "",
};
