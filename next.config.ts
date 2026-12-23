import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // A second dev server (the preview one) needs its own build folder, or it corrupts the first one's
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async redirects() {
    // The one-page PRD posts were folded into their project pages
    // The technical posts are now subpages of their projects
    return ["media-chronicle", "nowsentinel"].flatMap((name) => [
      { source: `/blog/${name}-prd`, destination: `/work/${name}`, permanent: true },
      { source: `/blog/${name}-under-the-hood`, destination: `/work/${name}/under-the-hood`, permanent: true },
    ]);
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
