import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // plain HTML/CSS/JS in out/: no server needed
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
