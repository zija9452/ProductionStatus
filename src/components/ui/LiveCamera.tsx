"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A camera inside the page (owner 2026-12-01): a full-screen live view with "Take photo", no file chooser, so staff
 * can't pick old or edited pictures from the gallery. The kiosk browser ignores `capture` and always offers Files,
 * so a file input can't do this. Each photo is handed over as a JPEG as soon as it is taken; the view stays open
 * for the next one until Done.
 */
export function LiveCamera({ onPhoto, onClose }: { onPhoto: (f: File) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setError] = useState<string | null>(null);
  // Opened only after a tap, so `navigator` is there.
  const noApi = !navigator.mediaDevices?.getUserMedia;
  const error = failed ?? (noApi ? "This browser has no camera access. Open the app over https in the kiosk or Chrome." : null);
  const [ready, setReady] = useState(false);
  const [taken, setTaken] = useState(0);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null, stopped = false;
    if (!navigator.mediaDevices?.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then((s) => {
        if (stopped) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => {}); }
      })
      .catch((e: unknown) => {
        const name = e instanceof DOMException ? e.name : "";
        setError(name === "NotAllowedError" ? "Camera is blocked. Allow the camera for this site (kiosk settings), then try again."
          : name === "NotFoundError" ? "No camera found on this device."
          : name === "NotReadableError" ? "The camera is busy in another app. Close it and try again."
          : "The camera could not start. Try again.");
      });
    return () => { stopped = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const shoot = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((b) => {
      if (!b) return;
      onPhoto(new File([b], `photo-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`, { type: "image/jpeg" }));
      setTaken((n) => n + 1);
      setFlash(true); setTimeout(() => setFlash(false), 150);
    }, "image/jpeg", 0.9);
  };

  return createPortal(
    <div className="fixed inset-0 z-[95] flex flex-col bg-black text-white" role="dialog" aria-modal aria-label="Camera">
      <div className="relative min-h-0 flex-1">
        <video ref={video} playsInline muted onLoadedMetadata={() => setReady(true)} className="size-full object-contain" />
        {flash && <div className="absolute inset-0 bg-white/70" />}
        {error && <p className="absolute inset-x-4 top-1/3 m-0 rounded-md bg-black/80 p-4 text-center text-sm">{error}</p>}
      </div>
      <div className="flex items-center justify-between gap-4 p-4">
        <span className="w-24 text-sm">{taken ? `${taken} taken` : ""}</span>
        <button type="button" aria-label="Take photo" disabled={!ready || !!error} onClick={shoot}
          className="size-18 rounded-full border-4 border-white bg-white/30 active:bg-white disabled:opacity-40" />
        <button type="button" onClick={onClose} className="w-24 rounded-md bg-white/15 px-4 py-2.5 text-sm font-semibold">
          {taken ? "Done" : "Close"}
        </button>
      </div>
    </div>,
    document.body,
  );
}
