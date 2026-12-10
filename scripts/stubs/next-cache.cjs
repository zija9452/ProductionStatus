// CommonJS twin of next-cache.mjs.
const noop = () => {};
module.exports = { cacheTag: noop, cacheLife: noop, updateTag: noop, revalidateTag: noop, revalidatePath: noop, refresh: noop };
