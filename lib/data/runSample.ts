import type { PinnedStravaActivity } from "@/lib/settings";

// The run shown in the "Out of the chair & moving" row of /about: its route shape, elevation and per-km pace.
// A RunRoute carries no real-world coordinates: the shape is projected and normalised, so a route built from a
// GPX file later (with its first and last 200 m trimmed for privacy) can be published without revealing where
// it is. SAMPLE_RUN_ROUTE is a made-up loop used until a real GPX route is uploaded.

export interface RunRoute {
  /** Route shape: x and y in 0..1, y downwards. The shape's width / height is `aspect`. */
  points: [number, number][];
  aspect: number;
  distanceKm: number;
  /** Elevation in metres, evenly spaced along the distance. */
  elevation: number[];
  elevationGain: number;
  /** One entry per full kilometre. */
  splits: { km: number; seconds: number }[];
}

export const SAMPLE_RUN_ROUTE: RunRoute = {
  points: [
    [0.06, 0.78], [0.12, 0.72], [0.19, 0.7], [0.26, 0.74], [0.33, 0.72], [0.38, 0.64], [0.37, 0.55], [0.42, 0.48],
    [0.5, 0.45], [0.57, 0.4], [0.6, 0.31], [0.67, 0.25], [0.75, 0.23], [0.83, 0.28], [0.89, 0.37], [0.91, 0.47],
    [0.86, 0.56], [0.79, 0.6], [0.74, 0.68], [0.76, 0.77], [0.7, 0.84], [0.61, 0.86], [0.53, 0.82], [0.46, 0.86],
    [0.38, 0.92], [0.29, 0.9], [0.22, 0.84], [0.15, 0.86], [0.09, 0.84],
  ],
  aspect: 2.1,
  distanceKm: 5.24,
  elevation: [214, 215, 217, 221, 226, 231, 236, 240, 243, 244, 241, 236, 230, 226, 222, 219, 217, 220, 225, 229, 232, 230, 226, 221, 218, 216, 215, 214],
  elevationGain: 45,
  splits: [
    { km: 1, seconds: 320 },
    { km: 2, seconds: 312 },
    { km: 3, seconds: 305 },
    { km: 4, seconds: 310 },
    { km: 5, seconds: 314 },
  ],
};

/** Shown when no run is pinned in the admin settings. */
export const SAMPLE_RUN_ACTIVITY: PinnedStravaActivity = {
  title: "Morning 5K Tempo Reset",
  sportType: "Run",
  distance: "5.24 km",
  pace: "5:12 /km",
  duration: "27m 18s",
  date: "Recent Outdoor Session",
  stravaUrl: "https://strava.com",
};
