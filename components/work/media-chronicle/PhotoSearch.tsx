"use client";

import React, { useId, useState } from "react";
import { MotionConfig, motion } from "framer-motion";

type Thing = "mom" | "dad" | "dog" | "cat" | "beach" | "mountain" | "birthday" | "home" | "snow" | "sunset";

// Ten drawn photos: what is in each, and how it lies in the pile
const PHOTOS: { has: Thing[]; tilt: number }[] = [
  { has: ["mom", "beach", "sunset"], tilt: -9 },
  { has: ["mom", "birthday"], tilt: 6 },
  { has: ["dog", "beach"], tilt: -4 },
  { has: ["dog", "mountain", "snow"], tilt: 8 },
  { has: ["dad", "mountain"], tilt: -6 },
  { has: ["dad", "birthday"], tilt: 7 },
  { has: ["cat", "home"], tilt: -8 },
  { has: ["mom", "mountain", "snow"], tilt: 4 },
  { has: ["mom", "dog", "home"], tilt: -5 },
  { has: ["dad", "beach", "sunset"], tilt: 9 },
];

// Every word it understands, and what each one means
const WORDS = new Map<string, Thing>(
  Object.entries({
    mom: "mom mum mama mother mommy mummy",
    dad: "dad papa father daddy",
    dog: "dog dogs puppy",
    cat: "cat cats kitten",
    beach: "beach sea ocean sand",
    mountain: "mountain mountains hill hills",
    birthday: "birthday party cake",
    home: "home house sofa",
    snow: "snow snowy winter",
    sunset: "sunset sun sunny",
  }).flatMap(([thing, words]) => words.split(" ").map((word): [string, Thing] => [word, thing as Thing]))
);
const FILLER = new Set("a an the at in on of my our with and photo photos picture pictures show me find near by to".split(" "));
const TRY = ["Mom at the beach", "dog", "snow", "birthday"];
const MESSY = { hits: [] as number[], note: "Ten photos, no order. Go on, ask for one." };

/** Which photos have everything asked for. No hits means the pile stays as it is. */
function search(text: string) {
  const asked = (text.toLowerCase().match(/[a-z]+/g) ?? []).filter((word) => !FILLER.has(word));
  const unknown = asked.find((word) => !WORDS.has(word));
  if (!asked.length) return { hits: [], note: "Type someone, or somewhere. Try “mum at the beach”." };
  if (unknown) return { hits: [], note: `No idea what “${unknown}” looks like. Try mom, dog, beach or snow.` };
  const hits = PHOTOS.flatMap(({ has }, i) => (asked.every((word) => has.includes(WORDS.get(word)!)) ? [i] : []));
  return { hits, note: hits.length ? `Found ${hits.length} of 10. Photos uploaded: 0.` : "Nothing with all of that in one photo." };
}

/** One drawn photo. */
function Photo({ has }: { has: Thing[] }) {
  const there = (thing: Thing) => has.includes(thing);
  const person = there("mom") ? 22 : 24;
  const dog = there("mom") ? 46 : 34; // steps aside when Mom is in the photo
  return (
    <svg viewBox="0 0 80 52" className="block w-full" fill="none" stroke="#f4ede2" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      {there("beach") && <path d="M3 47 q6 -5 12 0 t12 0 12 0 12 0 12 0 12 0" stroke="#7fd4ff" />}
      {there("mountain") && <path d="M3 46 L24 18 L38 33 L50 22 L77 46" stroke="#9fe1a0" />}
      {there("birthday") && <path d="M54 46 V34 h20 v12 z M60 34 v-7 M68 34 v-7" stroke="#ff9db1" />}
      {there("home") && <path d="M4 46 H76 M56 46 V28 q0 -4 4 -4 h10 q4 0 4 4 v18" stroke="#c9a27c" />}
      {there("sunset") && <path d="M60 14 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M66 3 v-1 M55 8 l-2 -2 M77 8 l2 -2" stroke="#f59e0b" />}
      {there("snow") && <path d="M8 8 h0.01 M20 19 h0.01 M46 6 h0.01 M57 14 h0.01 M70 26 h0.01 M33 11 h0.01" stroke="#fff" strokeWidth="3.6" />}
      {(there("mom") || there("dad")) && (
        <>
          <circle cx={person} cy="19" r="7.5" />
          <path d={`M${person} 27 V43 M${person - 8} 37 L${person} 31 L${person + 8} 37`} />
        </>
      )}
      {there("mom") && <path d="M15 16 q-1 -10 7 -10 t7 10 M22 5 a3 3 0 1 1 1 -1" stroke="#ffd166" />}
      {there("dad") && <path d="M18 14 l3 -5 3 4 3 -4 3 5 M20.5 20.5 q3.5 3 7 0" strokeWidth="2" />}
      {there("dog") && <path d={`M${dog - 11} 43 V33 H${dog + 7} V43 M${dog + 7} 33 l2 -8 9 1 v6 l-9 1 M${dog + 10} 25 l-2 6 M${dog - 11} 33 l-5 -6`} stroke="#e0b080" />}
      {there("cat") && <path d="M22 43 q0 -13 8 -13 t8 13 z M25 24 a6 6 0 1 0 10 0 l1 -6 -4 3 h-4 l-4 -3 z M38 42 q9 -2 6 -10" stroke="#d8c6f0" />}
    </svg>
  );
}

/** Ask a pile of photos for something in plain words, and watch it sort itself. */
export default function PhotoSearch() {
  const id = useId();
  const [text, setText] = useState("");
  const [{ hits, note }, setResult] = useState(MESSY);
  const sorted = hits.length > 0;
  const missed = PHOTOS.map((_, i) => i).filter((i) => !hits.includes(i));

  const ask = (words: string) => {
    setText(words);
    setResult(search(words));
  };
  const pill = "cursor-pointer rounded-full border-2 border-dashed border-white/40 px-3 py-0.5 text-lg transition-colors hover:border-[#f59e0b] hover:text-[#f59e0b]";

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 160, damping: 20 }}>
      <div className="rounded-2xl border-4 border-[#8d6e52] bg-[#1a2220] p-4 font-chalk text-[#f4ede2]">
        <p className="text-center text-2xl">Search my photos</p>

        {/* Found photos come first and bigger, the rest shrink into a row below. The keys stay put, so each one glides */}
        <div aria-hidden="true" className="mx-auto flex min-h-[19rem] max-w-3xl flex-wrap content-center items-center justify-center gap-x-3 gap-y-4 py-3 sm:min-h-[17rem] sm:gap-x-5">
          {[...hits, ...missed].map((i) => {
            const hit = hits.includes(i);
            return (
              <React.Fragment key={i}>
                {sorted && i === missed[0] && <span className="h-0 basis-full" />}
                <motion.div
                  layout
                  animate={{ rotate: hit ? PHOTOS[i].tilt / 4 : PHOTOS[i].tilt, opacity: sorted && !hit ? 0.4 : 1 }}
                  initial={false}
                  className={`rounded-sm border-2 border-[#f4ede2] bg-[#28322e] p-1 ${hit ? "w-28 sm:w-40" : sorted ? "w-9 sm:w-14" : "w-16 sm:w-28"}`}
                >
                  <Photo has={PHOTOS[i].has} />
                </motion.div>
              </React.Fragment>
            );
          })}
        </div>

        <form
          className="mx-auto flex max-w-lg gap-2 text-lg"
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
          }}
        >
          <label htmlFor={id} className="sr-only">Search the photos</label>
          <input
            id={id}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={40}
            placeholder="dog in the snow"
            autoComplete="off"
            aria-describedby={`${id}-note`}
            className="min-w-0 flex-1 rounded-lg border-2 border-white/40 bg-[#25302d] px-3 py-1 text-[#f4ede2] placeholder:text-white/50"
          />
          <button type="submit" className={pill}>Find</button>
        </form>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {TRY.map((words) => (
            <button key={words} type="button" onClick={() => ask(words)} className={pill}>{words}</button>
          ))}
          <button
            type="button"
            onClick={() => {
              setText("");
              setResult(MESSY);
            }}
            className="cursor-pointer px-2 text-lg underline underline-offset-4 hover:text-[#f59e0b]"
          >
            mess it up
          </button>
        </div>
        <p id={`${id}-note`} aria-live="polite" className="mt-2 min-h-[3.5rem] text-center text-xl leading-snug sm:min-h-0">{note}</p>
        <p className="mt-1 text-center font-handwritten text-sm text-white/60">A demo with drawn photos. The real app searches your own.</p>
      </div>
    </MotionConfig>
  );
}
