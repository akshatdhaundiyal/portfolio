import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllBlogs, getBlogBySlug } from "@/lib/blogs";
import BlogContentRenderer from "@/components/BlogContentRenderer";
import ChalkCard from "@/components/chalk/ChalkCard";
import ChalkButton from "@/components/chalk/ChalkButton";
import { ArrowLeft, ArrowUpRight, Clock, FileText, Github, Layers, Sparkles } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

// Build the known posts ahead of time; anything new is built on first visit and then cached
export async function generateStaticParams() {
  const blogs = await getAllBlogs({ status: "published" });
  return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog || blog.status !== "published") {
    return { title: "Article Not Found" };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://akshatdhaundiyal.com";
  const canonicalUrl = `${siteUrl}/blog/${blog.slug}`;

  return {
    title: `${blog.title} | Akshat Dhaundiyal`,
    description: blog.summary,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: blog.title,
      description: blog.summary,
      type: "article",
      url: canonicalUrl,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog || blog.status !== "published") {
    notFound();
  }

  // An opening "In one line" box becomes the subtitle. Done here so stored database copies get it too.
  const oneLine = blog.content.match(/^> \*\*In one line:\*\* (.+)\r?\n?(>\r?\n)?/);
  const subtitle = oneLine ? oneLine[1][0].toUpperCase() + oneLine[1].slice(1) : blog.subtitle;
  const content = oneLine ? blog.content.slice(oneLine[0].length) : blog.content;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pt-6 sm:pb-16 space-y-12">
      {/* Top Back Navigation & Medium Link */}
      <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/[0.08] pb-6 font-mono text-xs">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Papers</span>
        </Link>

        {blog.mediumUrl && (
          <a
            href={blog.mediumUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00AB6C]/10 border border-[#00AB6C]/30 text-[#00AB6C] hover:bg-[#00AB6C]/20 transition-all font-semibold"
          >
            <span>Read on Medium</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Article Header */}
      <header className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="px-3 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold">
            {blog.category}
          </span>
          <span className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{blog.readTime}</span>
          </span>
          <span className="text-neutral-400 dark:text-neutral-600">•</span>
          <span className="text-neutral-600 dark:text-neutral-400">By Akshat Dhaundiyal</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
          {blog.title}
        </h1>

        {subtitle && (
          <p className="text-lg sm:text-xl text-neutral-700 dark:text-neutral-300 font-normal leading-relaxed border-l-2 border-[#d94e34] pl-4 py-1 font-serif italic">
            {subtitle}
          </p>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {blog.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs px-2.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08] text-neutral-600 dark:text-neutral-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      {/* Cover Image if present */}
      {blog.coverImage && (
        <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/[0.1] max-h-[480px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Main Rich Content */}
      <div className="border-t border-black/10 dark:border-white/[0.08] pt-8">
        <BlogContentRenderer content={content} />
      </div>

      {/* Next-Step Action Strip & Author Card */}
      <ChalkCard variant="slate" cornerTicks accentColor="#d94e34" className="mt-16">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 dark:border-white/[0.08] pb-4">
            <div className="flex items-center gap-4">
              <span className="traditional-seal text-sm font-bold">AD</span>
              <div>
                <h4 className="font-serif font-bold text-neutral-900 dark:text-white text-base">
                  Akshat Dhaundiyal
                </h4>
                <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                  Data Scientist · MBA Candidate · AI PM &amp; Systems Architect
                </p>
              </div>
            </div>

            <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              ● Open to Strategic AI Roles
            </span>
          </div>

          <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed font-sans">
            Notes on shipping ML and AI products.
          </p>

          {/* Deep-Dive Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ChalkButton href="/work" variant="secondary" icon={<Layers className="w-3.5 h-3.5" />}>
                Explore Systems &amp; Blueprints
              </ChalkButton>
              <ChalkButton href="/resume" variant="primary" icon={<FileText className="w-3.5 h-3.5" />}>
                Official CV
              </ChalkButton>
            </div>

            <ChalkButton
              href="https://github.com/akshatdhaundiyal"
              external
              variant="ghost"
              icon={<Github className="w-3.5 h-3.5" />}
            >
              GitHub Code
            </ChalkButton>
          </div>
        </div>
      </ChalkCard>
    </article>
  );
}
