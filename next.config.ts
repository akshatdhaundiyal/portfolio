import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // A second dev server (the preview one) needs its own build folder, or it corrupts the first one's
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async redirects() {
    // The one-page PRD post was folded into the project page
    return [{ source: "/blog/media-chronicle-prd", destination: "/work/media-chronicle", permanent: true }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
};

export default nextConfig;
