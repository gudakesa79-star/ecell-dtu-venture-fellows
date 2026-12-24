import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep built-in node:sqlite external to webpack/server bundles
  serverExternalPackages: ["node:sqlite"],
  images: {
    unoptimized: false
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/fellows", destination: "/", permanent: false },
      { source: "/portal.html", destination: "/portal", permanent: false },
      { source: "/ca", destination: "/portal", permanent: false },
      { source: "/leaderboard.html", destination: "/leaderboard", permanent: false },
      { source: "/admin.html", destination: "/admin", permanent: false },
      { source: "/verify.html", destination: "/verify", permanent: false }
    ];
  }
};

export default nextConfig;
