import React from "react";
import Link from "next/link";
import ProductsClient from "./ProductsClient";
import { Package } from "lucide-react";

export const metadata = {
  title: "Products & Software Lab | Akshat Dhaundiyal",
  description:
    "Early access to Media Chronicle, a private photo library for Windows, by Akshat Dhaundiyal.",
};

export default function ProductsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pt-6 sm:pb-16 space-y-12">
      {/* Editorial Header Banner */}
      <div className="space-y-4 border-b border-black/10 dark:border-white/[0.08] pb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d94e34]/10 border border-[#d94e34]/20 text-[#d94e34] font-mono text-xs">
          <Package className="w-3.5 h-3.5" />
          <span>EARLY ACCESS</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 dark:text-white tracking-tight">
          Products &amp; Software.
        </h1>

        <p className="font-sans text-sm sm:text-base text-neutral-600 dark:text-neutral-300 max-w-2xl leading-relaxed">
          Software I am building. One-time price, no subscription.
        </p>

        <p className="font-sans text-sm text-neutral-700 dark:text-neutral-300 max-w-2xl rounded-xl border border-dashed border-[#d94e34]/40 bg-[#d94e34]/[0.05] px-4 py-3">
          <strong>Early access.</strong> Media Chronicle is still being built. Buying now locks in the one-time price, and the installer arrives when v1 is ready.{" "}
          <Link href="/work/media-chronicle#road-ahead" className="underline decoration-[#d94e34] underline-offset-2">See what is built and what is next</Link>.
        </p>
      </div>

      {/* Interactive Products Grid & Razorpay Checkout */}
      <ProductsClient />
    </div>
  );
}
