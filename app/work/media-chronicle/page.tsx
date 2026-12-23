import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import PhotoGame from "@/components/work/media-chronicle/PhotoGame";

export const metadata: Metadata = {
  title: "Media Chronicle | Akshat Dhaundiyal",
  description: "A private photo library for Windows. Find photos by who and what, with nothing uploaded.",
};

export default function MediaChroniclePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <h1 className="text-center font-chalk text-4xl font-bold sm:text-5xl">Media Chronicle</h1>
      <p className="mb-6 mt-1 text-center font-handwritten text-xl text-neutral-600 dark:text-neutral-400">
        Ask your photos. Nothing leaves your PC. Still being built.
      </p>
      <PhotoGame />
      <p className="mt-8 text-center font-chalk text-lg">
        <Link href="/blog/media-chronicle-prd" className="underline">Read the one-page story</Link>
      </p>
    </div>
  );
}
