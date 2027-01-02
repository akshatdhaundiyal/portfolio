"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WalkerMascot } from "@/components/about/Mascot";
import "@/components/about/about-motion.css"; // the stickman's poses

const EMAIL = "akshatdhaundiyal@gmail.com";
const PLATFORM = process.env.NEXT_PUBLIC_PLATFORM_URL || "https://platform.akshatdhaundiyal.com";

// The same names as the menu at the top
const PAGES = [
  ["home", "/"],
  ["about", "/about"],
  ["work", "/work"],
  ["products", "/products"],
  ["writing", "/blog"],
  ["experience", "/resume"],
];

const ELSEWHERE = [
  ["GitHub", "https://github.com/akshatdhaundiyal"],
  ["LinkedIn", "https://linkedin.com/in/akshatdhaundiyal"],
  ["start a project", `${PLATFORM}/inquiry`],
  ["client login", `${PLATFORM}/portal`],
];

const link = "underline-offset-4 hover:text-[#d94e34] hover:underline";

/** The bottom of every page: a chalk ledge with the stickman sitting on it. Poke him and he cheers. */
export default function Footer() {
  const [copied, setCopied] = useState(false);
  const [cheering, setCheering] = useState(false);

  const cheer = () => {
    setCheering(true);
    setTimeout(() => setCheering(false), 1500);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    cheer();
    setTimeout(() => setCopied(false), 2500);
  };

  // content-visibility: the browser skips the footer, swinging legs included, until it is near the screen
  return (
    <footer id="connect-footer" className="mx-auto mt-16 w-full max-w-6xl px-4 pb-10 pt-8 [contain-intrinsic-size:auto_18rem] [content-visibility:auto] font-chalk text-neutral-800 dark:text-[#f4ede2] sm:px-6 lg:px-8">
      <div className="relative">
        <button
          type="button"
          onClick={cheer}
          aria-label="Poke the stickman"
          className={`walker absolute left-8 cursor-pointer sm:left-16 ${cheering ? "bottom-0" : "-bottom-6"}`}
          data-pose={cheering ? "cheer" : "sit"}
        >
          <WalkerMascot className="h-16 w-10" />
        </button>
        <p className="pb-3 pl-24 text-2xl leading-tight sm:pl-36 sm:text-3xl">That&apos;s the whole board.</p>
        <svg aria-hidden="true" viewBox="0 0 100 6" preserveAspectRatio="none" className="block h-1.5 w-full overflow-visible" fill="none" stroke="#8d6e53" strokeWidth="3" strokeLinecap="round">
          <path vectorEffect="non-scaling-stroke" d="M 0,3 C 18,1.5 34,4.5 52,2.6 S 84,4 100,2.4 M 1,4.6 C 30,3.6 62,5.4 99,4" />
        </svg>
      </div>

      <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <a href={`mailto:${EMAIL}`} className={`text-xl ${link}`}>{EMAIL}</a>
          <button type="button" onClick={copy} aria-live="polite" className="block cursor-pointer font-handwritten text-base text-[#d94e34] underline decoration-dashed underline-offset-4">
            {copied ? "copied!" : "copy it"}
          </button>
        </div>
        <div className="space-y-2 text-lg sm:text-right">
          <nav aria-label="Pages" className="grid grid-cols-3 gap-x-5 gap-y-1 sm:flex sm:flex-wrap sm:justify-end">
            {PAGES.map(([name, href]) => (
              <Link key={href} href={href} className={link}>{name}</Link>
            ))}
          </nav>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-base text-neutral-600 dark:text-neutral-400 sm:justify-end">
            {ELSEWHERE.map(([name, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={link}>{name}</a>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-8 font-handwritten text-sm text-neutral-500 dark:text-neutral-400">
        © {new Date().getFullYear()} Akshat Dhaundiyal. Drawn by hand, more or less.
      </p>
    </footer>
  );
}
