import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Workers / OpenNext & Vercel safe configuration — no Vercel-only features or PPR
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  experimental: {
    cpus: 2,
  },
};

export default nextConfig;
