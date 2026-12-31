"use client";

import React, { useState } from "react";
import type { ProjectItem } from "@/lib/data/projects";
import SlateProjectCard from "@/components/chalk/SlateProjectCard";
import OtherWorkList from "@/components/OtherWorkList";
import ChalkSectionHeading from "@/components/chalk/ChalkSectionHeading";

interface WorkListClientProps {
  flagshipProjects: ProjectItem[];
  otherProjects: ProjectItem[];
}

// Label, and the word to look for in a project's category
const FILTERS = [
  ["Everything", ""],
  ["For companies", "enterprise"],
  ["For photos", "vision"],
];

export default function WorkListClient({
  flagshipProjects,
  otherProjects,
}: WorkListClientProps) {
  const [filter, setFilter] = useState("");
  const shown = flagshipProjects.filter((project) => project.category.toLowerCase().includes(filter));

  return (
    <div className="space-y-12">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-black/10 dark:border-white/[0.08] pb-4">
        {FILTERS.map(([label, word]) => {
          const isActive = filter === word;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setFilter(word)}
              className={`font-mono text-xs px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                isActive
                  ? "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold shadow-sm"
                  : "bg-black/[0.03] dark:bg-white/[0.04] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-black/10 dark:border-white/10"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* The main projects */}
      <section className="space-y-8">
        <ChalkSectionHeading
          title="The big ones"
          note="go on, poke them"
        />

        {shown.length > 0 ? (
          <div className="space-y-10">
            {shown.map((project) => (
              <SlateProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-neutral-500 font-mono text-xs border border-dashed border-black/10 dark:border-white/10 rounded-xl">
            Nothing here yet.
          </div>
        )}
      </section>

      {/* Exploratory Other Work Section */}
      {otherProjects.length > 0 && !filter && (
        <section className="pt-4">
          <OtherWorkList projects={otherProjects} />
        </section>
      )}
    </div>
  );
}
