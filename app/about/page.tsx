import React from "react";
import Link from "next/link";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import ChalkAnnotation from "@/components/chalk/ChalkAnnotation";
import Doodle from "@/components/about/Doodle";
import Mascot from "@/components/about/Mascot";
import PersonalTrajectory from "@/components/about/PersonalTrajectory";
import MusicRow from "@/components/about/MusicRow";
import StravaRow from "@/components/about/StravaRow";
import { SAMPLE_RUN_ACTIVITY, SAMPLE_RUN_ROUTE } from "@/lib/data/runSample";
import DowntimeRoom from "@/components/about/downtime/DowntimeRoom";
import PolaroidRoll from "@/components/about/PolaroidRoll";
import { getWorkspaceSettings } from "@/lib/settings";
import WalkerStage from "@/components/about/walker/WalkerStage";
import "@/components/about/about-motion.css";
import { FileText, Layers } from "lucide-react";

export const metadata = {
  title: "About & Dossier | Akshat Dhaundiyal",
  description: "Personal origin story, life trajectory from nomad roots and MIT Manipal to Masters' Union, music, sports, and life outside the terminal.",
};

export const revalidate = 60; // cached for a minute instead of rendered on every visit

export default async function AboutPage() {
  const settings = await getWorkspaceSettings();

  return (
    <WalkerStage className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-6 sm:pb-14 space-y-16">
      
      {/* 1. Playful Chalkboard Hero */}
      <section className="relative space-y-6 text-center sm:text-left select-none">
        <Mascot className="w-28 mx-auto sm:absolute sm:right-0 sm:top-0 sm:w-36 lg:w-44" />

        {/* Playful Pill */}
        <div style={{ "--d": "0s" } as React.CSSProperties} className="hero-rise inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] font-chalk text-sm text-neutral-700 dark:text-neutral-300">
          <Doodle name="pin" className="w-4 h-4 text-[#d94e34]" />
          <span>Gurugram, India (GMT +5:30) • Masters&apos; Union</span>
        </div>

        {/* Main Heading with Hand-Drawn Oval & Chalk Underline */}
        <div style={{ "--d": "0.3s" } as React.CSSProperties} className="hero-rise space-y-3">
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-neutral-900 dark:text-white leading-[1.15]">
            <span>Hi, I am </span>
            <span className="relative inline-block group cursor-pointer">
              <ChalkAnnotation
                type="underline"
                color="#d94e34"
                trigger="inView"
                strokeWidth={3.2}
                duration={0.65}
                delay={1.1}
                padding={6}
              >
                <span className="relative z-10 text-neutral-900 dark:text-[#f4ede2] group-hover:text-[#d94e34] transition-colors">
                  Akshat
                </span>
              </ChalkAnnotation>

              {/* Where the walker perches, level with the chalk underline (desktop walker only) */}
              <span data-anchor="perch-hero" className="absolute left-[62%] top-full mt-[22px] h-0 w-0" />

              {/* Playful Floating Hand-Drawn Annotation */}
              <span className="absolute -top-7 sm:-top-8 -right-8 font-handwritten text-sm sm:text-base text-[#d94e34] font-bold rotate-6 opacity-90 whitespace-nowrap pointer-events-none">
                (yes, that&apos;s me! ☻)
              </span>
            </span>
            <span className="text-[#d94e34]">.</span>
          </h1>

          <p className="font-chalk text-2xl sm:text-3xl text-[#d94e34] dark:text-[#ff7860] pt-1">
            army kid roots · engineer &amp; strategist · heavy rock &amp; badminton addict.
          </p>
        </div>

        {/* Short, Friendly Human Narrative */}
        <div style={{ "--d": "0.7s" } as React.CSSProperties} className="hero-rise font-sans text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed space-y-3 max-w-3xl pt-2">
          <p>
            I grew up as an army kid moving across <strong>Haryana, West Bengal, Maharashtra, and Delhi</strong> before finishing high school at <strong>Army Public School Shankar Vihar</strong>. That nomad rhythm taught me to adapt fast, make friends anywhere, and constantly explore how things work under the hood.
          </p>
          <p>
            After completing my <strong>B.Tech in Electronics and Communication</strong> at <strong>MIT Manipal</strong> and building analytics solutions at <strong>Networth Corp</strong> (an analytics services startup) and <strong>EXL Service</strong>, I&apos;m currently at <strong>Masters&apos; Union</strong> in Gurugram, bridging deep engineering with venture building and commercial strategy.
          </p>
        </div>
      </section>

      {/* 2. Personal Trajectory: 5 Life Chapters */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="font-chalk text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-[#ece5d8]">
            The Journey So Far
          </h2>
          <span className="font-handwritten text-xl text-[#d94e34] rotate-[-2deg]">
            ~ nomad roots to business school 〰
          </span>
        </div>
        <PersonalTrajectory />
      </section>

      {/* 3. Daily Orbit: Sonic Stream & Physical Movement */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="relative font-chalk text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-[#ece5d8]">
            {/* Where the walker perches after the journey */}
            <span data-anchor="perch-next" className="absolute left-12 top-[10px] h-0 w-0" />
            Daily Fuel &amp; Movement
          </h2>
          <span className="font-handwritten text-xl text-emerald-600 dark:text-emerald-400 rotate-1">
            ~ sound on, shoes tied
          </span>
        </div>
        {/* Rows alternate like the journey: the music card on the left with its scene on the right, then the Strava
            route scene on the left with its card on the right */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-x-24 lg:gap-y-10">
          <MusicRow />
          <StravaRow activity={settings.pinnedStrava ?? SAMPLE_RUN_ACTIVITY} route={SAMPLE_RUN_ROUTE} />
        </div>
      </section>

      {/* 4. Downtime Cassette: Screen & Print */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="font-chalk text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-[#ece5d8]">
            Downtime &amp; Brain Diet
          </h2>
          <span className="font-handwritten text-xl text-purple-600 dark:text-purple-400 rotate-[-1deg]">
            ~ House M.D., anime &amp; page-turners
          </span>
        </div>
        <DowntimeRoom />
      </section>

      {/* 5. Tactile Polaroid Photo Roll */}
      <PolaroidRoll
        polaroids={settings.aboutPolaroids}
        instagramUrl="https://instagram.com"
      />

      {/* 6. Friendly Footer Strip */}
      <section className="pt-8 border-t-2 border-dashed border-black/15 dark:border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-chalk text-xl font-bold text-neutral-900 dark:text-white block">
            Looking for formal engineering architectures &amp; impact metrics?
          </span>
          <span className="font-handwritten text-base text-neutral-500 dark:text-neutral-400">
            Check out systems in Work or the official executive CV.
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0 font-chalk text-base">
          <Link
            href="/work"
            className="relative px-4 py-1.5 text-neutral-800 dark:text-neutral-200 font-bold hover:scale-105 transition-transform"
          >
            <span>View Systems ↗</span>
            <HandDrawnOvalSvg variant="word" />
          </Link>
          <Link
            href="/resume"
            className="relative px-4 py-1.5 text-[#d94e34] font-bold hover:scale-105 transition-transform"
          >
            <span>Official CV ↗</span>
            <HandDrawnOvalSvg variant="word" />
          </Link>
        </div>
      </section>

    </WalkerStage>
  );
}
