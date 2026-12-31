import React from "react";
import { getAllBlogs } from "@/lib/blogs";
import BlogListClient from "./BlogListClient";

export const metadata = {
  title: "Writing | Akshat Dhaundiyal",
  description:
    "Posts by Akshat Dhaundiyal about machine learning, design and building things.",
};

export default async function BlogPage() {
  const blogs = await getAllBlogs({ status: "published" });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-12 sm:pb-16 space-y-12">
      {/* Header Banner */}
      <div className="space-y-4 border-b border-black/10 dark:border-white/[0.08] pb-10">
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Things I&apos;ve written.
        </h1>

        <p className="text-base sm:text-lg text-neutral-700 dark:text-neutral-300 max-w-2xl leading-relaxed">
          Posts about machine learning, design and what I learned building things.
        </p>
      </div>

      {/* Interactive Blog List with Search & Category Filters */}
      <BlogListClient initialBlogs={blogs} />
    </div>
  );
}
