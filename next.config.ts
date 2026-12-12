import type { NextConfig } from "next";

// Static export for GitHub Pages (dev.webhosting.coop, custom domain
// root, no basePath). trailingSlash stays false so routes export as
// extensionless-URL-friendly files (getting-started.html, served at
// /getting-started), matching webhosting.coop.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
};

export default nextConfig;
