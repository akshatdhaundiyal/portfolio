// The music section's playlists. Add a genre or an artist here and the player window and the scene pick it up.
// An artist's `track` can list several songs separated by " / ": each becomes its own playlist row.

export type Genre = "rock" | "electronic";

/** What the stickman does while this artist is selected (poses of the music scene) */
export type MusicPose = "scratch" | "bang" | "sing" | "sway";
/** The prop that stands centre stage for this artist */
export type Prop = "guitar" | "mic" | "synth" | "none";
/** The chalk symbol on the artist's banner, used when there is no `logo` */
export type Motif = "crown" | "burst" | "eye" | "ring" | "bolt" | "spiral" | "mouse";

export interface Artist {
  artist: string;
  track: string;
  note: string;
  pose: MusicPose;
  prop: Prop;
  accent: string;
  /** Path of a logo image under public/ (shown chalk-white on the banner). Without one, the banner shows the motif and the name. */
  logo?: string;
  motif?: Motif;
}

export const PLAYLISTS: Record<Genre, { label: string; headline: string; artists: Artist[] }> = {
  rock: {
    label: "Heavy Rock & Riffs",
    headline: "Royal Blood & Linkin Park on repeat",
    artists: [
      { artist: "Royal Blood", track: "Figure It Out / Typhoons", note: "pure bass fuzz & heavy riffs", pose: "bang", prop: "guitar", accent: "#d94e34", motif: "crown" },
      { artist: "Linkin Park", track: "Papercut / Given Up", note: "teenage angst that never gets old", pose: "sing", prop: "mic", accent: "#94a3b8", motif: "burst" },
      { artist: "Tool", track: "Schism / Lateralus / 46 & 2", note: "polyrhythms that break your brain", pose: "sway", prop: "none", accent: "#a855f7", motif: "eye" },
      { artist: "Audioslave", track: "Cochise / Like a Stone", note: "Chris Cornell's unmatched vocal power", pose: "sing", prop: "mic", accent: "#f59e0b", motif: "ring" },
    ],
  },
  electronic: {
    label: "Midtempo & Dubstep",
    headline: "Rezz & Skrillex bass odyssey",
    artists: [
      { artist: "Skrillex", track: "Bangarang / Rumble / Quest For Fire", note: "dubstep pioneer & modern sonic wizard", pose: "scratch", prop: "none", accent: "#10b981", motif: "bolt" },
      { artist: "Rezz", track: "Someone Else / Orbit / Spiral", note: "hypnotic, dark midtempo wobble", pose: "sway", prop: "synth", accent: "#06b6d4", motif: "spiral" },
      { artist: "deadmau5", track: "Strobe / Ghosts 'n' Stuff", note: "timeless progressive synths", pose: "bang", prop: "synth", accent: "#ef4444", motif: "mouse" },
    ],
  },
};

/** A genre's playlist, one row per song, each carrying its artist's details */
export const songsOf = (genre: Genre) =>
  PLAYLISTS[genre].artists.flatMap(({ track, ...artist }) => track.split(" / ").map((title) => ({ ...artist, title })));
