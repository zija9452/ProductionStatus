"use client";

import { isOffline, onConnectivity } from "./connectivity";

/**
 * Spec 019 (FR-005a, research R11a): pictures are kept as links only. A picture that cannot load with no internet shows
 * a calm "No internet connection" picture in its place (never a broken image), and loads by itself when the internet is
 * back. One listener for the whole staff app, so every picture gets it.
 */
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#f2f0ec"/><g fill="none" stroke="#9a948c" stroke-width="6" stroke-linecap="round"><path d="M128 78a50 50 0 0 1 64 0M140 92a30 30 0 0 1 40 0"/><circle cx="160" cy="106" r="3" fill="#9a948c"/><path d="M120 60l80 60"/></g><text x="160" y="148" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" fill="#6b655e">No internet connection</text><text x="160" y="170" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#8a847c">Picture will show when online</text></svg>`,
)}`;

export function watchPictures(): () => void {
  const onError = (e: Event) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.offlineSrc || !isOffline()) return;
    img.dataset.offlineSrc = img.getAttribute("src") ?? "";
    if (img.srcset) { img.dataset.offlineSrcset = img.srcset; img.removeAttribute("srcset"); }
    img.src = PLACEHOLDER;
  };
  // Capture: image errors do not bubble.
  document.addEventListener("error", onError, true);
  const back = onConnectivity(() => {
    if (isOffline()) return;
    document.querySelectorAll<HTMLImageElement>("img[data-offline-src]").forEach((img) => {
      if (img.dataset.offlineSrcset) img.srcset = img.dataset.offlineSrcset;
      img.src = img.dataset.offlineSrc!;
      delete img.dataset.offlineSrc; delete img.dataset.offlineSrcset;
    });
  });
  return () => { document.removeEventListener("error", onError, true); back(); };
}
