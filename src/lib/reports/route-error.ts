/**
 * A report that failed to build: logged with its stack, and answered as plain text. In development the text carries
 * the error (the PDF viewer or the downloaded file shows it), so a broken report says why instead of a bare 500.
 */
export function reportError(where: string, e: unknown): Response {
  const err = e instanceof Error ? e : new Error(String(e));
  console.error(`[report ${where}]`, err.stack ?? err.message);
  const body = process.env.NODE_ENV === "development"
    ? `The report could not be made.\n\n${err.stack ?? err.message}`
    : "The report could not be made. Try again, or tell the developer.";
  return new Response(body, { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
