import React from "react";
import { Home, Layers } from "lucide-react";
import FallenFour from "@/components/FallenFour";
import ChalkButton from "@/components/chalk/ChalkButton";

export const metadata = { title: "Page not found | Akshat Dhaundiyal" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 pb-12 pt-10 text-center sm:px-6 sm:pb-16">
      <FallenFour />
      <h1 className="mt-8 font-chalk text-3xl font-bold text-neutral-900 dark:text-[#f4ede2] sm:text-4xl">This page isn&apos;t on the board.</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">The link may be old, or it has a typo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ChalkButton href="/" variant="primary" icon={<Home className="h-3.5 w-3.5" />}>Go home</ChalkButton>
        <ChalkButton href="/work" icon={<Layers className="h-3.5 w-3.5" />}>See what I&apos;ve built</ChalkButton>
      </div>
    </div>
  );
}
