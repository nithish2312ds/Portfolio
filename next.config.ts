import type { NextConfig } from "next";

/**
 * Fully static export so the site deploys unchanged to Vercel, Netlify,
 * Cloudflare Pages or GitHub Pages. No server features are used.
 *
 * For GitHub Pages project sites set NEXT_PUBLIC_BASE_PATH="/<repo-name>"
 * (the included workflow does this automatically).
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") || "";

const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: true,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  transpilePackages: ["three"],
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
