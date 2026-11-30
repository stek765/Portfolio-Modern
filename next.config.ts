import type { NextConfig } from "next";

// Sito statico: GitHub Pages lo serve da /Portfolio-Modern (BASE_PATH impostato solo nel build di pubblicazione).
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.BASE_PATH || "",
  images: { unoptimized: true },
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH || "" },
};

export default nextConfig;
