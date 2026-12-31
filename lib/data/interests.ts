// What you watch, play and read, shown on the downtime TV and bookshelf of /about.
// To add something, add an entry to ALL_SHOWS or ALL_BOOKS: that is all. Categories and shelves appear on their own.
// Entries marked `sample: true` are placeholders and stay hidden. Write your own line and remove the mark to show one.

export type StatusState = "watching" | "rewatching" | "playing" | "reading" | "queued";

/** A manual "now" badge. It fades by itself STATUS_TTL_DAYS after `asOf`, so it never goes stale. */
export interface Status {
  state: StatusState;
  asOf: string; // ISO date, e.g. "2026-11-01"
}

/** Poster artwork: an animated doodle (see components/about/downtime/posters.tsx). Omit for a generated one. */
export type Motif = "pulse" | "sword" | "orb" | "ship" | "circle" | "cards" | "controller" | "play" | "film" | "planet";

export interface Show {
  title: string;
  /** Any word: a new category simply appears as a new chip. */
  category: string;
  /** Your one-line take, shown on the TV's hero banner. */
  note: string;
  motif?: Motif;
  /** Poster colour; falls back to the category's accent. */
  accent?: string;
  /** Rotates through the hero banner of the "For you" tab. */
  featured?: boolean;
  status?: Status;
  /** Shows a small "on Steam" badge: for games bought and played there. */
  platform?: "steam";
  sample?: true;
}

export interface Book {
  title: string;
  author: string;
  /** Any word: each shelf name becomes a shelf on the bookshelf. */
  shelf: string;
  blurb: string;
  /** Your own take, shown on the second page of the opened book. Optional. */
  note?: string;
  rating?: number; // 1-5
  status?: Status;
  sample?: true;
}

/** Order and accent of the TV's categories. A category not listed here is added after these, with a default accent. */
export const CATEGORIES: { name: string; accent: string }[] = [
  { name: "Medical Mystery", accent: "#a855f7" },
  { name: "Anime", accent: "#f97316" },
  { name: "Comedy", accent: "#eab308" },
  { name: "Movies", accent: "#06b6d4" },
  { name: "Games", accent: "#10b981" },
  { name: "YouTube", accent: "#ef4444" },
];

export const STATUS_TTL_DAYS = 60;

const ALL_SHOWS: Show[] = [
  {
    title: "House M.D.",
    category: "Medical Mystery",
    note: "“Everybody lies. The only variable is about what.” Differential diagnosis as an engineering masterclass. (It's never lupus!)",
    motif: "pulse",
    featured: true,
    status: { state: "rewatching", asOf: "2026-12-31" },
  },
  { title: "Bleach", category: "Anime", note: "Soul Society arc, iconic drip, and legendary soundtracks.", motif: "sword", featured: true },
  { title: "Dragon Ball Z", category: "Anime", note: "Pure childhood grit, Saiyan screams, and unmatched nostalgia.", motif: "orb" },
  { title: "Cowboy Bebop", category: "Anime", note: "Yoko Kanno's jazz score and cool bounty hunter philosophy.", motif: "ship" },
  { title: "Fullmetal Alchemist: Brotherhood", category: "Anime", note: "Probably the most flawless magic system & story in all of anime.", motif: "circle", featured: true },
  { title: "Hunter x Hunter", category: "Anime", note: "Complex strategic battles and the psychological depth of Chimera Ant.", motif: "cards" },
  { title: "Rick and Morty", category: "Comedy", note: "A reckless genius, his nervous grandson, and infinite dimensions to wreck.", motif: "planet", featured: true },
  { title: "Silicon Valley", category: "Comedy", note: "A shy coder's compression startup against big tech, its investors and itself." },
  { title: "The Big Short", category: "Movies", note: "A few outsiders read the data, see the 2008 crash coming, and bet on it.", motif: "film", featured: true },
  { title: "Interstellar", category: "Movies", note: "Sample: replace with a favourite movie.", motif: "planet", sample: true },
  { title: "Inception", category: "Movies", note: "Sample: replace with a favourite movie.", motif: "film", sample: true },
  { title: "Hades", category: "Games", note: "Sample: replace with a favourite game.", motif: "controller", platform: "steam", sample: true },
  { title: "Stardew Valley", category: "Games", note: "Sample: replace with a favourite game.", motif: "controller", platform: "steam", sample: true },
  { title: "Veritasium", category: "YouTube", note: "Science and engineering questions, answered by going and testing them.", motif: "play" },
  { title: "Kurzgesagt", category: "YouTube", note: "Sample: replace with a favourite channel.", motif: "play", sample: true },
];

const ALL_BOOKS: Book[] = [
  {
    title: "The Three-Body Problem",
    author: "Cixin Liu",
    shelf: "Sci-Fi",
    blurb: "Interstellar dread, cosmic sociology, and what happens when humanity sends a message into the dark forest of space.",
    rating: 5,
    status: { state: "reading", asOf: "2026-12-31" },
  },
  {
    title: "Deception Point",
    author: "Dan Brown",
    shelf: "Thrillers",
    blurb: "NASA meteorite discovery in the Arctic Circle entangled with brutal White House political warfare.",
    rating: 5,
  },
  {
    title: "Tribulations of Myriad Realms",
    author: "Eagle Eats The Chick",
    shelf: "Manga & Web Novels",
    blurb: "Binge-worthy translated Chinese web novel: scheming scholars, multi-realm battlefields, and endless progression.",
    rating: 5,
  },
  { title: "Dune", author: "Frank Herbert", shelf: "Sci-Fi", blurb: "Sample: replace with a favourite book.", rating: 5, sample: true },
  { title: "Neuromancer", author: "William Gibson", shelf: "Sci-Fi", blurb: "Sample: replace with a favourite book.", rating: 4, sample: true },
  { title: "Project Hail Mary", author: "Andy Weir", shelf: "Sci-Fi", blurb: "Sample: replace with a favourite book.", rating: 5, sample: true },
  { title: "The Da Vinci Code", author: "Dan Brown", shelf: "Thrillers", blurb: "A murder in the Louvre, clues hidden in Leonardo's work, and a chase across Europe to solve them." },
  { title: "Nano", author: "Robin Cook", shelf: "Thrillers", blurb: "A medical student joins a nanotech company in Colorado, and starts asking what it is hiding." },
  { title: "One Piece", author: "Eiichiro Oda", shelf: "Manga & Web Novels", blurb: "Luffy and his crew sail after a legendary treasure, so he can become King of the Pirates." },
  { title: "Bleach", author: "Tite Kubo", shelf: "Manga & Web Novels", blurb: "A teenager who can see ghosts gains the powers of a Soul Reaper, and the job that comes with them." },
  { title: "Gone Girl", author: "Gillian Flynn", shelf: "Thrillers", blurb: "Sample: replace with a favourite book.", rating: 4, sample: true },
  { title: "Reverend Insanity", author: "Gu Zhen Ren", shelf: "Manga & Web Novels", blurb: "Sample: replace with a favourite book.", rating: 5, sample: true },
  { title: "Lord of the Mysteries", author: "Cuttlefish That Loves Diving", shelf: "Manga & Web Novels", blurb: "Sample: replace with a favourite book.", rating: 5, sample: true },
];

export const SHOWS = ALL_SHOWS.filter((show) => !show.sample);
export const BOOKS = ALL_BOOKS.filter((book) => !book.sample);

const DEFAULT_ACCENT = "#6366f1";

/** The status, unless it has expired (older than STATUS_TTL_DAYS). */
export function activeStatus(status: Status | undefined, now = new Date()): Status | undefined {
  if (!status) return undefined;
  const ageDays = (now.getTime() - new Date(status.asOf).getTime()) / 86_400_000;
  return ageDays <= STATUS_TTL_DAYS ? status : undefined;
}

/** Categories that have at least one show, in the configured order, then any others alphabetically. */
export function categoriesInUse(shows: Show[] = SHOWS) {
  const used = new Set(shows.map((s) => s.category));
  const listed = CATEGORIES.filter((c) => used.has(c.name));
  const extra = [...used].filter((n) => !CATEGORIES.some((c) => c.name === n)).sort();
  return [...listed, ...extra.map((name) => ({ name, accent: DEFAULT_ACCENT }))];
}

export const accentOf = (show: Show) => show.accent ?? categoriesInUse().find((c) => c.name === show.category)?.accent ?? DEFAULT_ACCENT;

/** Shelves that have at least one book, in the order they first appear. */
export const shelvesInUse = (books: Book[] = BOOKS) => [...new Set(books.map((b) => b.shelf))];
