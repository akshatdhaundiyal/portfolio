import React from "react";
import WorkListClient from "./WorkListClient";
import { getAllProjects } from "@/lib/projects";

export const revalidate = 60;

export const metadata = {
  title: "Work | Akshat Dhaundiyal",
  description:
    "Things Akshat Dhaundiyal has built. Most of them you can play with on the page.",
};

export default async function WorkPage() {
  const allProjects = await getAllProjects();

  const flagshipProjects = allProjects.filter(
    (p) => p.section === "recently-made" || p.section === "currently-cooking"
  );
  const otherProjects = allProjects.filter((p) => p.section === "other-work");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-12 sm:pb-16 space-y-16">
      {/* Top Banner */}
      <div className="space-y-4 border-b border-black/10 dark:border-white/[0.08] pb-10">
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 dark:text-white tracking-tight">
          Things I&apos;ve built.
        </h1>

        <p className="font-sans text-sm sm:text-base text-neutral-600 dark:text-neutral-300 max-w-2xl leading-relaxed">
          Most of them you can play with right here.
        </p>
      </div>

      {/* Interactive Category-Filtered List */}
      <WorkListClient
        flagshipProjects={flagshipProjects}
        otherProjects={otherProjects}
      />
    </div>
  );
}
