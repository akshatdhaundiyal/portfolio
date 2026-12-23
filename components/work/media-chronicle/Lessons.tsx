import React from "react";

const LESSONS = [
  { rule: "Constraints are the best designer.", story: "A 6 GB card shaped the whole architecture." },
  { rule: "Write the non-goals first.", story: "Cutting the share link saved me a server." },
  { rule: "Measure before bragging.", story: "I haven't measured what GPU turn-taking saves, so I don't claim it." },
];

/** A chalk-yellow sticky note. */
export default function Lessons({ lessons = LESSONS }: { lessons?: typeof LESSONS }) {
  return (
    <ul className="mx-auto max-w-md -rotate-1 space-y-4 rounded-sm bg-amber-200 p-6 text-neutral-900 shadow-lg">
      {lessons.map((lesson) => (
        <li key={lesson.rule}>
          <p className="font-chalk text-xl font-bold">{lesson.rule}</p>
          <p className="font-handwritten text-xl">{lesson.story}</p>
        </li>
      ))}
    </ul>
  );
}
