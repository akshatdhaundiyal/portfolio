import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import Hero3DBackground from "@/components/background/Hero3DBackground";
import SlateProjectCard from "@/components/chalk/SlateProjectCard";
import OtherWorkList from "@/components/OtherWorkList";
import BlogCard from "@/components/BlogCard";
import ChalkSectionHeading from "@/components/chalk/ChalkSectionHeading";
import ChalkButton from "@/components/chalk/ChalkButton";
import { getAllProjects } from "@/lib/projects";
import { getAllBlogs } from "@/lib/blogs";
import { getWorkspaceSettings } from "@/lib/settings";
import Doodle, { type DoodleName } from "@/components/about/Doodle";
import { Sketch } from "@/components/about/downtime/Bookshelf";
import Mascot from "@/components/about/Mascot";
import { BOOKS, SHOWS, activeStatus } from "@/lib/data/interests";
import { PLAYLISTS } from "@/lib/data/music";
import "@/components/about/about-motion.css"; // the hero stickman and its sketch

export const metadata: Metadata = {
  title: "Akshat Dhaundiyal | AI Product Strategy & Applied ML Systems",
  description:
    "Executive portfolio of Akshat Dhaundiyal: Lead Data Scientist & MBA Candidate. Bridging commercial strategy, unit economics, and deep machine learning architectures.",
};

export const revalidate = 60; // Enable ISR caching with 60s revalidation

export default async function HomePage() {
  const [projects, latestBlogs, settings] = await Promise.all([
    getAllProjects(),
    getAllBlogs({ status: "published" }),
    getWorkspaceSettings(),
  ]);

  // Flagships: Media Chronicle takes the wide slot, the other two sit side by side
  const flagshipProjects = [
    projects.find((p) => p.slug === "media-chronicle"),
    projects.find((p) => p.slug === "nowsentinel"),
    projects.find((p) => p.slug === "frequency-severity-pricing-model"),
  ].filter(Boolean) as typeof projects;

  const otherWorkProjects = projects.filter((p) => p.section === "other-work");

  // Right now: read from the same data files as the About page, so there is nothing extra to keep up to date
  const watching = SHOWS.find((s) => activeStatus(s.status));
  const reading = BOOKS.find((b) => activeStatus(b.status));
  const now: { icon: DoodleName; verb: string; title: string; note: string }[] = [
    ...(watching ? [{ icon: "tv" as const, verb: "watching", title: watching.title, note: watching.note }] : []),
    ...(reading ? [{ icon: "book" as const, verb: "reading", title: reading.title, note: `by ${reading.author}` }] : []),
    { icon: "headphones", verb: "listening to", title: PLAYLISTS.rock.headline, note: "heavy rock & bass, loud" },
  ];

  // Three ways in: whoever you are, one of these is yours
  const paths: { icon: DoodleName; title: string; line: string; href: string; accent: string }[] = [
    { icon: "briefcase", title: "Hire me", line: "The CV, and the road that got me here", href: "/resume", accent: "#d94e34" },
    { icon: "chip", title: "Work with me", line: "Have a messy data problem? Say hi", href: `mailto:${settings.contactEmail || "akshatdhaundiyal@gmail.com"}`, accent: "#10b981" },
    { icon: "book", title: "Read my thinking", line: "Papers and dispatches on shipping ML", href: "/blog", accent: "#06b6d4" },
  ];

  return (
    <div className="relative space-y-20 sm:space-y-28 pb-24">
      {/* 3D Neural-Terrain & Chalk Dust Background */}
      <Hero3DBackground />

      {/* 1. Punchy Hero Section */}
      {/* !mt-0: space-y counts the absolutely positioned dust layer above as a sibling and would add 5rem here.
          While the fight intro is playing the hero sits above the navbar, so it can cover the whole screen */}
      <div className="relative z-10 has-[.fight-intro]:z-[60] !mt-0">
        <HeroSection />
      </div>

      {/* 2. Three ways in */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-5 sm:grid-cols-3">
        {paths.map((path, i) => (
          <Link key={path.title} href={path.href} className="group relative block p-5 transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-1">
            <Sketch vw={100} vh={100} shapes={[{ rect: [2, 2, 96, 96] }]} stroke={path.accent} seed={i * 13 + 5} stretch className="pointer-events-none absolute inset-0 h-full w-full" />
            <Doodle name={path.icon} className="h-8 w-8" />
            <span className="mt-2 block font-chalk text-xl font-bold text-neutral-900 dark:text-[#f4ede2]">{path.title}</span>
            <span className="mt-1 block font-handwritten text-sm text-neutral-600 dark:text-neutral-400">{path.line}</span>
            <ArrowRight className="mt-2 h-4 w-4 transition-transform group-hover:translate-x-1" style={{ color: path.accent }} />
          </Link>
        ))}
      </section>

      {/* 3. Featured Systems: one flagship across the full width, the other two side by side */}
      <section className="reveal max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ChalkSectionHeading
          title="Featured Systems"
          symbol="▶"
          symbolColor="#d94e34"
          note="things I have built"
          actionLink={{ href: "/work", label: "All Works" }}
        />

        {flagshipProjects[0] && <SlateProjectCard project={flagshipProjects[0]} variant="featured" />}
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {flagshipProjects.slice(1).map((project) => (
            <SlateProjectCard key={project.id} project={project} variant="compact" />
          ))}
        </div>
      </section>

      {/* 4. Exploratory Works (Curated 2 items) */}
      {otherWorkProjects.length > 0 && (
        <section className="reveal max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <OtherWorkList projects={otherWorkProjects} limit={2} />
        </section>
      )}

      {/* 5. Selected Technical Papers & System Dispatches */}
      <section className="reveal max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ChalkSectionHeading
          title="Writing & Papers"
          symbol="✎"
          symbolColor="#06b6d4"
          note="short, practical write-ups"
          actionLink={{ href: "/blog", label: "Read All" }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {latestBlogs.slice(0, 2).map((blog) => (
            <BlogCard key={blog.slug} blog={blog} />
          ))}
        </div>
      </section>

      {/* 6. Right now */}
      <section className="reveal max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ChalkSectionHeading title="Right now" symbol="✦" symbolColor="#f59e0b" note="what's on my screen, shelf and headphones" actionLink={{ href: "/about", label: "The full story" }} />
        <div className="grid gap-5 sm:grid-cols-3">
          {now.map((item, i) => (
            <div key={item.verb} className="relative p-5" style={{ transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
              <Sketch vw={100} vh={100} shapes={[{ rect: [2, 2, 96, 96] }]} stroke="#f59e0b" seed={i * 7 + 3} stretch className="pointer-events-none absolute inset-0 h-full w-full" />
              <Doodle name={item.icon} className="h-7 w-7" />
              <span className="mt-2 block font-handwritten text-sm font-bold text-[#d94e34]">{item.verb}</span>
              <span className="block font-chalk text-lg font-bold leading-tight text-neutral-900 dark:text-[#f4ede2]">{item.title}</span>
              <span className="mt-1 line-clamp-2 block font-sans text-xs text-neutral-600 dark:text-neutral-400">{item.note}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Closing */}
      <section className="reveal max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Mascot className="mx-auto h-28 w-28 sm:h-36 sm:w-36" />
        <h2 className="mt-4 font-chalk text-3xl font-bold text-neutral-900 dark:text-[#f4ede2] sm:text-5xl">Got a messy data problem?</h2>
        <p className="mt-2 font-handwritten text-xl text-[#d94e34]">say hi, the footer has my email &darr;</p>
        <div className="mt-6 flex justify-center">
          <ChalkButton href="/about" variant="secondary" icon={<Compass className="w-3.5 h-3.5" />}>
            Full Story &amp; Toolchain
          </ChalkButton>
        </div>
      </section>
    </div>
  );
}
