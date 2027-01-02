import React from "react";
import Link from "next/link";
import ChalkAnnotation from "@/components/chalk/ChalkAnnotation";
import { WalkerMascot } from "@/components/about/Mascot";
import { getAllExperiences } from "@/lib/experience";
import { getWorkspaceSettings } from "@/lib/settings";
import "@/components/about/about-motion.css"; // the stickman's poses

export const metadata = {
  title: "Experience | Akshat Dhaundiyal",
  description: "Where Akshat Dhaundiyal has worked and studied, in short. Ask for the full resume by email.",
};

export const revalidate = 60;

const STUDIES = [
  { id: "mu", company: "Masters' Union", role: "PGP in Technology & Business Management", period: "2026 — Present", description: "On a merit scholarship. Won Startup Weekend." },
  { id: "mit", company: "MIT Manipal", role: "B.Tech in Electronics & Communication", period: "2015 — 2019", description: "With a minor in digital signal processing." },
];

type Stop = { id: string; company: string; role: string; period: string; description?: string | null };

function Stops({ title, stops }: { title: string; stops: Stop[] }) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-[#f59e0b]">{title}</h2>
      <ol className="mt-4 space-y-7 border-l-2 border-dashed border-[#f4ede2]/30 pl-6">
        {stops.map((stop) => (
          <li key={stop.id} className="relative">
            <span aria-hidden="true" className="absolute -left-[31px] top-2.5 h-3 w-3 rounded-full bg-[#f4ede2]" />
            <h3 className="text-2xl font-bold leading-tight sm:text-3xl">{stop.company}</h3>
            <p className="mt-0.5 text-lg text-[#ff8a70]">
              {stop.role}, <span className="whitespace-nowrap">{stop.period}</span>
            </p>
            {stop.description && <p className="mt-1 max-w-xl font-sans text-base text-[#f4ede2]/80">{stop.description}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Where he has worked, in short. The full resume is sent on request, so there is no second copy here to go stale. */
export default async function ExperiencePage() {
  const [jobs, settings] = await Promise.all([getAllExperiences(), getWorkspaceSettings()]);
  const ask = `mailto:${settings.contactEmail}?subject=${encodeURIComponent("Could I see your resume?")}&body=${encodeURIComponent("Hi Akshat,\n\nCould you send me your resume? It's for: ")}`;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 font-chalk sm:px-6 sm:pb-16 sm:pt-12">
      <h1 className="text-4xl font-bold text-neutral-900 dark:text-white sm:text-6xl">Where I&apos;ve worked.</h1>
      <p className="mt-2 font-sans text-neutral-600 dark:text-neutral-300">
        The short version. <Link href="/about" className="underline decoration-[#d94e34] underline-offset-4">The long one has a truck in it</Link>.
      </p>

      <div className="mt-8 space-y-10 rounded-2xl border-[6px] border-[#8d6e53] bg-[#1a2220] px-6 py-8 text-[#f4ede2] sm:px-10">
        <Stops title="Work" stops={jobs} />
        <Stops title="School" stops={STUDIES} />
      </div>

      <section className="mt-12 flex items-end justify-center gap-5">
        <span aria-hidden="true" className="walker shrink-0" data-pose="point">
          <WalkerMascot className="h-24 w-[3.75rem]" />
        </span>
        <div>
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-[#f4ede2] sm:text-4xl">Want the full resume?</h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 text-xl">
            <a href={ask} className="px-3 py-1 font-bold text-[#d94e34] dark:text-[#ff7860]">
              <ChalkAnnotation type="circle" color="#d94e34" trigger="inView" strokeWidth={2.4} padding={8}>
                <span>Ask me for it</span>
              </ChalkAnnotation>
            </a>
            <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-neutral-700 underline decoration-dashed underline-offset-4 dark:text-neutral-300">
              or see my LinkedIn
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
