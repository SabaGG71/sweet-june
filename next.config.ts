import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  images: {
    // Photos come in ready-made widths (scripts/images/photos.mjs), so pages
    // never call Vercel's image optimizer: the Hobby team's quota is used up
    // and /_next/image answers 402 there.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [384, 640, 828, 1200, 1600, 2048, 2560],
    imageSizes: [64, 128, 256],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
