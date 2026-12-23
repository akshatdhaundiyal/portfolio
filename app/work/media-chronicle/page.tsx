import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import PhotoGame from "@/components/work/media-chronicle/PhotoGame";
import WhyItExists from "@/components/work/media-chronicle/WhyItExists";
import FollowPhoto from "@/components/work/media-chronicle/FollowPhoto";
import Race from "@/components/work/media-chronicle/Race";
import Roadmap from "@/components/work/media-chronicle/Roadmap";
import Seesaw from "@/components/chalk/Seesaw";
import { mediaChronicleTradeOffs } from "@/lib/data/mediaChronicle";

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
      {[
        { title: "Why it exists", body: <WhyItExists /> },
        { title: "Follow one photo", body: <FollowPhoto /> },
        { title: "What each choice cost", body: <Seesaw items={mediaChronicleTradeOffs} /> },
        { title: "The race", body: <Race /> },
        { title: "The road ahead", body: <Roadmap /> },
      ].map((section) => (
        <section key={section.title} className="mt-20">
          <h2 className="mb-6 text-center font-chalk text-3xl font-bold">{section.title}</h2>
          {section.body}
        </section>
      ))}

      <p className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-2 font-chalk text-lg">
        <Link href="/blog/media-chronicle-prd" className="underline">Read the one-page story</Link>
        <Link href="/blog/media-chronicle-under-the-hood" className="underline">Under the hood</Link>
      </p>
    </div>
  );
}
