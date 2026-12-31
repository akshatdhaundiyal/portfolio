import { ProductConfig } from "./types";

/**
 * Centralized Commercial Offerings Catalog
 * Decouples pricing and product specifications from frontend presentation.
 * Easily extended for future products and services without modifying payment logic.
 */
export const PRODUCT_CATALOG: Record<string, ProductConfig> = {
  "media-chronicle": {
    slug: "media-chronicle",
    title: "Media Chronicle",
    subtitle: "A private photo library for Windows",
    tagline: "Find your photos by who, where and what. Everything stays on your PC, and nothing is uploaded.",
    badge: "Early access",
    priceInr: 6499, // ₹6,499 INR
    priceUsd: 79,   // $79 USD
    deliverableType: "license_key",
    highlights: [
      "Yours for good, on up to 3 Windows PCs",
      "Runs entirely on your PC. No photo is ever uploaded",
      "Finds photos on external drives, even while they are unplugged",
      "Free minor updates, and a 30-day money-back guarantee"
    ],
    accentColor: "#f43f5e",
    active: true,
    metadata: {
      platform: "Windows x64",
      version: "early-access",
      installerName: "MediaChronicle-Setup-x64.exe",
    }
  }
};

/**
 * Helper to fetch an active product by slug.
 */
export function getProductBySlug(slug: string): ProductConfig | null {
  const product = PRODUCT_CATALOG[slug];
  if (!product || !product.active) {
    return null;
  }
  return product;
}

/**
 * Exchange rate fallback ratio for display conversions if needed.
 */
export const DEFAULT_CURRENCY = "INR" as const;
