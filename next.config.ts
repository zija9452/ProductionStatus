import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // pdfmake (reports PDF) reads its PDFKit font data from node_modules at run time: not bundled.
  // pdfmake is pinned to 0.3.14 (2026-12-03): 0.3.15 brings pdfkit 0.21, which require()s the ES-only fontkit 3, and
  // Vercel's Node refuses that (ERR_REQUIRE_ESM): every PDF report was a blank 500. tests/unit/pdfmake-load.test.ts.
  serverExternalPackages: ["pdfmake"],
  // Dev-only Next.js indicator: keep it away from the sidebar's Log out button (bottom-left).
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
  // Security headers on every response. Framing: only this site (the reports PDF viewer frames /api/reports/…); no
  // other site can show the app inside its page and trick a click (clickjacking).
  async headers() {
    return [{
      // The offline service worker (spec 019) must be checked for a new version on every visit.
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    }, {
      // The logo in emails (owner 2026-12-12: slow to show): Gmail's image server may keep it a year. A new logo gets a
      // new file name.
      source: "/email-logo.png",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }, {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        // The browser must not guess a file's type (an upload named .jpg run as a page).
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Other sites get only the domain, never a page address (order codes, reset tokens).
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // HTTPS only for 2 years (browsers ignore it on http://localhost).
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        // Camera for this site only (production tablets, shipment pictures); no microphone, location or payments.
        { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
      ],
    }];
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
