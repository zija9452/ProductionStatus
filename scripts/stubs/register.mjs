// `--import ./scripts/stubs/register.mjs`: "next/cache" becomes the no-op stub (scripts only, never the app), for
// both ES modules (the hook) and CommonJS requires (tsx loads the app's .ts files that way).
import Module, { register } from "node:module";
import { fileURLToPath } from "node:url";
register(new URL("./hooks.mjs", import.meta.url));
const stub = fileURLToPath(new URL("./next-cache.cjs", import.meta.url));
const orig = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === "next/cache" || request === "next/cache.js") return stub;
  return orig.call(this, request, ...rest);
};
