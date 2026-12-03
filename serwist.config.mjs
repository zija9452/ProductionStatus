// Service worker build (spec 019, research R3): runs after `next build` ("configurator mode"), so it can list every
// /_next/static file in the precache manifest. Output public/sw.js is generated, never committed.
import { randomUUID } from "node:crypto";
import { serwist } from "@serwist/next/config";

// One revision per build: the offline fallback page is fetched again after every deploy.
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? randomUUID();

export default serwist({
  swSrc: "src/sw/sw.ts",
  swDest: "public/sw.js",
  // Staff pages are cached per user at run time (R8/R9), never at build time.
  precachePrerendered: false,
  globIgnores: ["public/Standard_Order_Template.xlsx", "public/camera-test.html"],
  additionalPrecacheEntries: [{ url: "/~offline", revision }],
});
