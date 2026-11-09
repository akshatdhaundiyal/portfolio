// The music section's playlists. Add a genre or an artist here and the player window and the scene pick it up.
// An artist's `track` can list several songs separated by " / ": each becomes its own playlist row.

export type Genre = "rock" | "electronic";

export interface Artist {
  artist: string;
  track: string;
  note: string;
}

export const PLAYLISTS: Record<Genre, { label: string; headline: string; artists: Artist[] }> = {
  rock: {
    label: "Heavy Rock & Riffs",
    headline: "Royal Blood & Linkin Park on repeat",
    artists: [
      { artist: "Royal Blood", track: "Figure It Out / Typhoons", note: "pure bass fuzz & heavy riffs" },
      { artist: "Linkin Park", track: "Papercut / Given Up", note: "teenage angst that never gets old" },
      { artist: "Tool", track: "Schism / Lateralus / 46 & 2", note: "polyrhythms that break your brain" },
      { artist: "Audioslave", track: "Cochise / Like a Stone", note: "Chris Cornell's unmatched vocal power" },
    ],
  },
  electronic: {
    label: "Midtempo & Dubstep",
    headline: "Rezz & Skrillex bass odyssey",
    artists: [
      { artist: "Skrillex", track: "Bangarang / Rumble / Quest For Fire", note: "dubstep pioneer & modern sonic wizard" },
      { artist: "Rezz", track: "Someone Else / Orbit / Spiral", note: "hypnotic, dark midtempo wobble" },
      { artist: "deadmau5", track: "Strobe / Ghosts 'n' Stuff", note: "timeless progressive synths" },
    ],
  },
};

/** A genre's playlist, one row per song */
export const songsOf = (genre: Genre) =>
  PLAYLISTS[genre].artists.flatMap(({ artist, track, note }) => track.split(" / ").map((title) => ({ artist, title, note })));
