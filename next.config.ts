import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app is auth-driven and renders per-request (Supabase session, RLS).
  // Next 16's component caching fights that, so we opt out and render dynamically.
  cacheComponents: false,
  // The ImageKit/Video.js player can't survive StrictMode's dev-only double-mount
  // (it disposes the DOM mid-init). Production never double-mounts; this makes dev
  // match that so the player initializes once, cleanly.
  reactStrictMode: false,
  images: {
    remotePatterns: [
      // ImageKit owns the media layer; thumbnails are served from here.
      { protocol: "https", hostname: "ik.imagekit.io" },
    ],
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
