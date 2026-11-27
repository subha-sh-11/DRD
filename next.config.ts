import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This folder is the project root, even if a package.json exists in a parent folder
  // (otherwise Next.js guesses the parent and Turbopack's CSS step fails).
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
  // Let the dev server be previewed through an ngrok tunnel (dev only; ignored by `next start`).
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok.app", "*.ngrok.io"],
  // The film page moved under Upcoming
  async redirects() {
    return [{ source: "/films/markandeya", destination: "/upcoming", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 90],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560, 3840],
  },
};

export default nextConfig;
