"use client";

import React, { useState } from "react";
import { BOOKS, activeStatus, shelvesInUse, type Book } from "@/lib/data/interests";

const PALETTE = ["#a855f7", "#f97316", "#06b6d4", "#10b981", "#ef4444", "#eab308", "#6366f1"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// A spine's look comes from its title, so a new book needs no artwork
const spine = (b: Book) => {
  const h = hash(b.title);
  return { color: PALETTE[h % PALETTE.length], width: 22 + (h % 11), height: 72 + ((h >> 3) % 26) };
};

/**
 * The downtime bookshelf: one shelf per `shelf` name in the data. Hover lifts a book, a bookmark marks the one you
 * are reading, and clicking opens it to show your blurb. `onInteract` tells the room you went to the shelf.
 */
export default function Bookshelf({ onInteract }: { onInteract?: () => void }) {
  const [open, setOpen] = useState<Book | null>(null);
  const openStatus = open && activeStatus(open.status);

  return (
    <div className="relative rounded-md border-[3px] border-neutral-700/60 px-2.5 pt-2 dark:border-[#ece5d8]/60">
      {shelvesInUse().map((shelf) => (
        <div key={shelf} className="mb-1">
          <span className="block pl-1 font-handwritten text-[11px] font-bold text-neutral-500 dark:text-neutral-400">{shelf}</span>
          <div className="flex min-h-[104px] items-end gap-[3px] border-b-[3px] border-neutral-700/60 px-1 dark:border-[#ece5d8]/60">
            {BOOKS.filter((b) => b.shelf === shelf).map((book) => {
              const s = spine(book);
              const reading = !!activeStatus(book.status);
              return (
                <button
                  key={book.title}
                  type="button"
                  aria-label={`${book.title} by ${book.author}`}
                  onClick={() => {
                    onInteract?.();
                    setOpen(book);
                  }}
                  style={{ width: s.width, height: s.height, borderColor: s.color, background: `${s.color}33` }}
                  className="group relative shrink-0 rounded-t-sm border-2 transition-transform duration-200 hover:-translate-y-2 hover:-rotate-3 focus-visible:-translate-y-2"
                >
                  <span className="block max-h-full overflow-hidden px-0.5 font-chalk text-[10px] leading-tight text-neutral-800 [text-orientation:mixed] [writing-mode:vertical-rl] dark:text-[#ece5d8]">
                    {book.title}
                  </span>
                  {reading && (
                    <span aria-hidden="true" className="absolute -bottom-1.5 right-1 h-3 w-1.5 animate-pulse bg-[#d94e34]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%)" }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* The opened book */}
      {open && (
        <div
          role="dialog"
          aria-label={open.title}
          className="book-open absolute inset-x-2 bottom-2 z-10 space-y-1.5 rounded-lg border-2 border-neutral-700/70 bg-[#fcfbf9] p-3 shadow-xl dark:border-[#ece5d8]/70 dark:bg-[#1a1d28]"
        >
          <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-2 top-1 font-chalk text-lg text-neutral-500 hover:text-[#d94e34]">
            ×
          </button>
          <div className="flex items-center gap-2 font-handwritten text-xs font-bold text-[#d94e34] dark:text-[#ff7860]">
            <span>{open.shelf}</span>
            {openStatus && <span className="rounded-full bg-[#d94e34]/15 px-2 py-0.5">{openStatus.state === "reading" ? "reading now" : openStatus.state}</span>}
          </div>
          <h4 className="pr-5 font-chalk text-xl font-bold leading-tight text-neutral-900 dark:text-white">{open.title}</h4>
          <div className="flex items-center justify-between font-handwritten text-sm text-neutral-500 dark:text-neutral-400">
            <span>by {open.author}</span>
            {open.rating && <span className="font-chalk text-amber-500">{"★".repeat(open.rating)}</span>}
          </div>
          <p className="font-sans text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">{open.blurb}</p>
        </div>
      )}
    </div>
  );
}
