export async function resolve(specifier, context, next) {
  if (specifier === "next/cache" || specifier === "next/cache.js") return { url: new URL("./next-cache.mjs", import.meta.url).href, shortCircuit: true };
  return next(specifier, context);
}
