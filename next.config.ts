import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // pdfmake (reports PDF) reads its PDFKit font data from node_modules at run time: not bundled.
  serverExternalPackages: ["pdfmake"],
  // Dev-only Next.js indicator: keep it away from the sidebar's Log out button (bottom-left).
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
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
