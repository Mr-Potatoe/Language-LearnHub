import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Without this, a lockfile in a parent folder can be mistaken for the project root.
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  serverExternalPackages: ['msedge-tts'],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;