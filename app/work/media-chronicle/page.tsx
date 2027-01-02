import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import PhotoGame from "@/components/work/media-chronicle/PhotoGame";
import WhyItExists from "@/components/work/media-chronicle/WhyItExists";
import FollowPhoto from "@/components/work/media-chronicle/FollowPhoto";
import Race from "@/components/work/media-chronicle/Race";
import Roadmap from "@/components/work/media-chronicle/Roadmap";
import GoalsBoard from "@/components/work/media-chronicle/GoalsBoard";
import HowItWorks from "@/components/work/media-chronicle/HowItWorks";
import RiskCards from "@/components/work/media-chronicle/RiskCards";
import Lessons from "@/components/work/media-chronicle/Lessons";
import HoodRoad from "@/components/work/media-chronicle/HoodRoad";
import "@/components/about/about-motion.css"; // the stickman's walk
import Seesaw from "@/components/chalk/Seesaw";
import { mediaChronicleTradeOffs } from "@/lib/data/mediaChronicle";

export const metadata: Metadata = {
  title: "Media Chronicle | Akshat Dhaundiyal",
  description: "A private photo library for Windows. Find photos by who and what, with nothing uploaded.",
};

export default function MediaChroniclePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-12 pt-1 sm:px-6 sm:pb-16">
      <h1 className="text-center font-chalk text-4xl font-bold">Media Chronicle</h1>
      <p className="mb-3 text-center font-handwritten text-xl text-neutral-600 dark:text-neutral-400">
        Ask your photos. Nothing leaves your PC. Still being built.
      </p>
      <PhotoGame />
      <HoodRoad href="/work/media-chronicle/under-the-hood" />
      {[
        { title: "Why it exists", body: <WhyItExists /> },
        { title: "Goals and non-goals", body: <GoalsBoard /> },
        { title: "Follow one photo", body: <FollowPhoto /> },
        { title: "How it works", body: <HowItWorks /> },
        { title: "What each choice cost", body: <Seesaw items={mediaChronicleTradeOffs} /> },
        { title: "The race", body: <Race /> },
        { title: "Risks", body: <RiskCards /> },
        { title: "The road ahead", id: "road-ahead", body: <Roadmap /> },
        { title: "What I learned", body: <Lessons /> },
      ].map((section) => (
        <section key={section.title} id={section.id} className="mt-20 scroll-mt-24">
          <h2 className="mb-6 text-center font-chalk text-3xl font-bold">{section.title}</h2>
          {section.body}
        </section>
      ))}

      <p className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-2 font-chalk text-lg">
        <Link href="/work/media-chronicle/under-the-hood" className="underline">Under the hood</Link>
      </p>
    </div>
  );
}
