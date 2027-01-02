import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogContentRenderer from "@/components/BlogContentRenderer";
import HoodRoad from "@/components/work/media-chronicle/HoodRoad";
import { getBlogBySlug } from "@/lib/blogs";
import { headingId } from "@/lib/headingId";
import "@/components/about/about-motion.css"; // the stickman's walk

// Each project's technical page. Its text is the "<project>-under-the-hood" post, still editable in the studio.
const PROJECTS: Record<string, string> = { "media-chronicle": "Media Chronicle", nowsentinel: "NowSentinel" };

interface Props {
  params: Promise<{ project: string }>;
}

export const revalidate = 60;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PROJECTS).map((project) => ({ project }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params;
  return { title: `${PROJECTS[project]} under the hood | Akshat Dhaundiyal` };
}

export default async function UnderTheHoodPage({ params }: Props) {
  const { project } = await params;
  const post = await getBlogBySlug(`${project}-under-the-hood`);
  if (!post || post.status !== "published") notFound();

  // The opening "In one line" box is the intro here
  const oneLine = post.content.match(/^> \*\*In one line:\*\* (.+)\r?\n?(>\r?\n)?/);
  const intro = oneLine ? oneLine[1][0].toUpperCase() + oneLine[1].slice(1) : post.subtitle;
  const content = oneLine ? post.content.slice(oneLine[0].length) : post.content;
  const headings = Array.from(content.matchAll(/^## (.+?)\r?$/gm), (m) => m[1]);
  const home = `/work/${project}`;

  return (
    <article className="mx-auto max-w-5xl px-4 pb-12 pt-2 sm:px-6 sm:pb-16 lg:px-8">
      <Link href={home} className="font-chalk text-lg underline">Back to {PROJECTS[project]}</Link>
      <h1 className="mt-3 font-chalk text-4xl font-bold sm:text-5xl">Under the hood</h1>
      {intro && <p className="mt-2 max-w-2xl font-handwritten text-lg text-neutral-600 dark:text-neutral-400">{intro}</p>}

      <nav aria-label="Jump to a section" className="my-6 flex flex-wrap gap-2">
        {headings.map((heading) => (
          <a key={heading} href={`#${headingId(heading)}`} className="rounded-full border-2 border-dashed border-current/30 px-3 py-1 font-chalk text-base hover:border-amber-500">
            {/* Drop the emoji, and whatever follows a comma or colon */}
            {heading.replace(/^[^A-Za-z]+/, "").split(/[,:]/)[0]}
          </a>
        ))}
      </nav>

      <BlogContentRenderer content={content} />
      <HoodRoad href={home} back={`Back to ${PROJECTS[project]}`} />
    </article>
  );
}
