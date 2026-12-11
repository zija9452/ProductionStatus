/**
 * Computers (owner 2026-12-10): sets the element's height to the rest of the screen, from where it starts to the
 * screen's bottom, so a list reaches the bottom and scrolls inside; phones and tablets keep the page scrolling.
 * Use as a ref callback: `ref={fillScreen}`.
 */
export function fillScreen(el: HTMLElement | null) {
  if (!el) return;
  const wide = window.matchMedia("(min-width: 1100px)");
  const size = () => {
    if (!el.isConnected) return cleanup();
    el.style.height = wide.matches ? `${Math.max(360, window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - 22)}px` : "";
  };
  const cleanup = () => { window.removeEventListener("resize", size); wide.removeEventListener("change", size); };
  size();
  window.addEventListener("resize", size);
  wide.addEventListener("change", size);
  return cleanup;
}
