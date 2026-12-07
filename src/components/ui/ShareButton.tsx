"use client";

import { createContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buttonClass, ButtonSpinner } from "./Button";
import { useToast } from "./Toast";

export type SharePhoto = { url: string; name: string };

/**
 * The pictures an answer row shares (owner 2026-12-07: Share on the left of Request changes). The customer's mockup /
 * test print puts its pictures here; ArticleAnswer and ChangeRequestBox show Share when there are any.
 */
export const SharePhotos = createContext<SharePhoto[]>([]);

const isPic = (f: { mime?: string | null; name: string }) => !!f.mime?.startsWith("image/") || /\.(png|jpe?g|jfif|webp|gif|svg)$/i.test(f.name);
/** The pictures of a file list (with a link), ready for Share. */
export const sharePhotos = (files: { url: string | null; name: string; mime?: string | null }[]): SharePhoto[] =>
  files.filter((f) => f.url && isPic(f)).map((f) => ({ url: f.url!, name: f.name }));

/** Photos already fetched, by URL, so a tap on Share opens the menu at once (shared by every button on the page). */
const ready = new Map<string, Promise<File>>();

/** Fetches the picture as a File for the share menu, once per URL. A failed fetch is forgotten, so the next tap tries again. */
function prepare(url: string, name: string): Promise<File> {
  let p = ready.get(url);
  if (!p) {
    p = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        const type = blob.type || "image/jpeg";
        const ext = type.split("/")[1]?.replace("jpeg", "jpg").replace(/\+.*/, "") || "jpg";
        const base = name.replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_-]/g, "_") || "photo";
        return new File([blob], `${base}.${ext}`, { type });
      });
    p.catch(() => ready.delete(url));
    ready.set(url, p);
  }
  return p;
}

/**
 * Share pictures (and a text) through the phone / Windows share menu (WhatsApp → chat → Send), like the payment
 * proof's Share in EuropeanSports (owner 2026-12-07). Used by ShareButton and the chat's ⋯ → Share.
 * Nothing on the page may re-render while the menu is open (Windows closes it), so `busy` is cleared before share()
 * and the guard is a ref. `prepare` fetches the photos ahead, so the tap opens the menu straight away.
 */
export function useShare() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const sharing = useRef(false);
  const prepareAll = (photos: SharePhoto[]) => photos.forEach((p) => prepare(p.url, p.name).catch(() => {})); // made again on Share
  const share = async (photos: SharePhoto[], text = "") => {
    if (sharing.current) return;
    sharing.current = true;
    const what = photos.length > 1 ? "photos" : photos.length ? "photo" : "message";
    try {
      let files: File[] = [];
      if (photos.length) {
        setBusy(true);
        try {
          files = await Promise.all(photos.map((p) => prepare(p.url, p.name)));
        } finally {
          flushSync(() => setBusy(false));
        }
      }
      const data: ShareData = { ...(files.length ? { files } : {}), ...(text ? { text } : {}) };
      if (!navigator.share || !navigator.canShare?.(data)) {
        toast(files.length ? "This browser cannot share photos. Open the picture, Download it, then send it on WhatsApp."
          : "This browser cannot share. Use Copy text, then paste it on WhatsApp.");
        return;
      }
      await navigator.share(data);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // share menu closed
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        toast(`${what[0].toUpperCase()}${what.slice(1)} ready · tap Share again`); // fetching took too long for the browser; ready now
        return;
      }
      console.error("Share failed:", error);
      toast(`Could not share the ${what}`);
    } finally {
      sharing.current = false;
    }
  };
  return { share, prepare: prepareAll, busy };
}

/**
 * One Share button for a gallery's pictures (owner 2026-12-07: not one button per picture; icon and "Share" only).
 * The photos are fetched once the button comes into view.
 */
export function ShareButton({ photos }: { photos: SharePhoto[] }) {
  const { share: run, prepare: prepareAll, busy } = useShare();
  const el = useRef<HTMLButtonElement>(null);
  const share = () => run(photos);

  // Make the photos when the button is on screen (pictures in closed "Earlier revisions" wait until opened).
  const key = photos.map((p) => p.url).join("|");
  useEffect(() => {
    const node = el.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      prepareAll(photos);
    });
    io.observe(node);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for the photos
  }, [key]);

  return (
    <button ref={el} type="button" onClick={() => void share()} title="Share on WhatsApp" aria-label={photos.length > 1 ? `Share all ${photos.length} pictures` : "Share the picture"}
      className={buttonClass("default", true, "w-fit")}>
      {busy
        ? <ButtonSpinner />
        : <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.7 13.3l6.6 3.4M15.3 7.3l-6.6 3.4" /><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" />
          </svg>}
      Share
    </button>
  );
}
