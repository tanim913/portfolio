import type { NextConfig } from "next";

// Server-rendered on Vercel (not a static export) so the hobby page can refresh books from treader.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
};

export default nextConfig;
