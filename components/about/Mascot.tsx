import React from "react";

const STROKES: { d: string; delay: number; color?: string }[] = [
  // Face (hair is a separate solid shape below), ears
  { d: "M 38,52 C 36,78 46,92 60,92 C 74,92 84,78 82,52", delay: 0 },
  { d: "M 37,60 C 31,60 31,70 37,70", delay: 1 },
  { d: "M 83,60 C 89,60 89,70 83,70", delay: 1 },
  // Neck, shoulders, collar, placket
  { d: "M 52,92 L 52,100", delay: 1.6 },
  { d: "M 68,92 L 68,100", delay: 1.6 },
  { d: "M 10,128 L 12,114 C 14,106 30,102 52,100", delay: 1.7 },
  { d: "M 110,128 L 108,114 C 106,106 90,102 68,100", delay: 1.7 },
  { d: "M 52,100 L 42,110 L 57,116 L 60,106", delay: 2 },
  { d: "M 68,100 L 78,110 L 63,116 L 60,106", delay: 2 },
  { d: "M 60,114 L 60,128", delay: 2.2 },
  // Sunburst rays
  { d: "M 32,20 L 24,11", delay: 2.4, color: "#d94e34" },
  { d: "M 60,17 L 60,6", delay: 2.5, color: "#d94e34" },
  { d: "M 88,20 L 96,11", delay: 2.6, color: "#d94e34" },
];

const HAIR =
  "M 37,54 C 31,44 34,35 44,31 C 46,25 54,24.5 58,28 C 60,22 70,21.6 73,26.6 C 78,23.4 86,28 84,34 C 90,38 88,46.8 83,54 C 80,48 74,45 66,43.9 C 60,47 52,44.6 46,45 C 42,48 39,51 37,54 Z";

export type Mood = "smile" | "surprised" | "wink" | "grin";
const MOUTHS: Record<Mood, string> = {
  smile: "M 53,76 Q 60,82 67,76",
  surprised: "M 56,79 A 4,4 0 1 0 64,79 A 4,4 0 1 0 56,79",
  wink: "M 51,75 Q 60,85 69,75",
  grin: "M 51,75 Q 60,85 69,75",
};

interface MascotProps {
  className?: string;
  mood?: Mood;
  /** How far his eyes are turned, in drawing units. About 2.5 is as far as they go. */
  look?: [x: number, y: number];
  waving?: boolean;
}

// Head-and-shoulders mascot. Draws itself stroke by stroke, then blinks, bobs and waves on loop.
export default function Mascot({ className = "", mood = "smile", look = [0, 0], waving = true }: MascotProps) {
  return (
    <svg
      viewBox="-4 -6 128 140"
      role="img"
      aria-label="Hand-drawn doodle of Akshat waving"
      className={`overflow-visible text-neutral-800 dark:text-[#ece5d8] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="mascot-bob">
        {STROKES.map((s) => (
          <path
            key={s.d}
            d={s.d}
            pathLength={1}
            stroke={s.color}
            className="mascot-draw"
            style={{ "--d": `${s.delay}s` } as React.CSSProperties}
          />
        ))}
        {/* One path for every mood, so changing it does not draw it from scratch again */}
        <path d={MOUTHS[mood]} pathLength={1} className="mascot-draw" style={{ "--d": "1.4s" } as React.CSSProperties} />
        {mood === "surprised" && <path d="M 45,53 q 5,-4 10,0 M 65,53 q 5,-4 10,0" strokeWidth="2" />}

        {/* Hair: swept-up outline, faint fill and chalk hatching */}
        <path d={HAIR} fill="currentColor" fillOpacity={0.2} stroke="none" className="mascot-hair" />
        <path d={HAIR} pathLength={1} className="mascot-draw" style={{ "--d": "0.2s" } as React.CSSProperties} />
        <path
          d="M 48,38 C 54,40 62,36 66,31 M 64,39 C 70,41 78,39 82,35"
          pathLength={1}
          className="mascot-draw"
          style={{ "--d": "0.6s" } as React.CSSProperties}
        />

        {/* Eyes: pop in, then blink every few seconds */}
        <g fill="currentColor" stroke="none" transform={`translate(${look[0]} ${look[1]})`}>
          <circle cx="50" cy="62" r="2.6" className="mascot-eye" style={{ "--d": "1.3s" } as React.CSSProperties} />
          <circle cx="70" cy="62" r="2.6" className="mascot-eye" style={{ "--d": "1.3s" } as React.CSSProperties} visibility={mood === "wink" ? "hidden" : undefined} />
        </g>
        {mood === "wink" && <path d="M 66,62 q 4,-3 8,0" />}

        {/* Waving arm with rolled cuff and watch */}
        <g className="mascot-wave" visibility={waving ? undefined : "hidden"}>
          <path d="M 98,112 C 104,106 107,100 109,92" pathLength={1} className="mascot-draw" style={{ "--d": "2.7s" } as React.CSSProperties} />
          <path d="M 104,97 L 113,94" pathLength={1} className="mascot-draw" style={{ "--d": "3s" } as React.CSSProperties} />
          {/* Open hand: small palm, four fanned fingers, thumb */}
          <path d="M 103,90 C 101,85 102,80 104,78 L 116,78 C 118,81 119,85 115,90 Z" fill="currentColor" fillOpacity={0.2} pathLength={1} className="mascot-draw" style={{ "--d": "3.1s" } as React.CSSProperties} />
          <path d="M 105,78 L 103.5,68 M 108.5,77 L 108.5,65 M 112,77 L 113.5,66 M 115.5,79 L 118.5,70 M 103,85 L 97,80" strokeWidth={3.2} pathLength={1} className="mascot-draw" style={{ "--d": "3.4s" } as React.CSSProperties} />
        </g>
      </g>
    </svg>
  );
}

const swing = (origin: string): React.CSSProperties => ({ transformOrigin: origin, transformBox: "view-box" });

// Full-body walker for the journey path. Limbs swing while the parent has the `walking` class.
export function WalkerMascot({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 64"
      aria-hidden="true"
      className={`text-neutral-800 dark:text-[#ece5d8] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="mascot-bob">
        <circle cx="20" cy="10" r="7" />
        <path d="M 13,9 C 12,1 28,1 27,9 C 24,5 17,5 13,9 Z" fill="currentColor" fillOpacity={0.35} />
        {/* Headphones: only drawn in the music poses (see about-motion.css) */}
        <g className="walker-phones" fill="currentColor">
          <path d="M 12.5,9 C 12,-1.5 28,-1.5 27.5,9" fill="none" />
          <rect x="10.5" y="7" width="3.6" height="7" rx="1.6" stroke="none" />
          <rect x="25.9" y="7" width="3.6" height="7" rx="1.6" stroke="none" />
        </g>
        {/* A little book, shown only while reading at the shelf */}
        <g className="walker-book" fill="currentColor" fillOpacity={0.25}>
          <path d="M 29,15 L 37,14 V 25 L 29,26 Z M 33,14.5 V 25.5" />
        </g>
        <g fill="currentColor" stroke="none">
          <circle cx="21.5" cy="10.5" r="1.1" className="mascot-eye" />
          <circle cx="25" cy="10.5" r="1.1" className="mascot-eye" />
        </g>
        <path d="M 20,17 L 20,38" />
        <path d="M 15,20 L 11,21 L 11,34 L 15,35 Z" fill="currentColor" fillOpacity={0.2} />
        <path d="M 20,21 L 14,33" className="walker-limb swing-a arm-l" style={swing("20px 21px")} />
        <path d="M 20,21 L 27,32" className="walker-limb swing-b arm-r" style={swing("20px 21px")} />
        <path d="M 20,38 L 14,57" className="walker-limb swing-b leg-l" style={swing("20px 38px")} />
        <path d="M 20,38 L 27,57" className="walker-limb swing-a leg-r" style={swing("20px 38px")} />
      </g>
    </svg>
  );
}
