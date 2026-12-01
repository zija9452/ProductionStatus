"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A camera inside the page (owner 2026-12-01): a full-screen live view with "Take photo", no file chooser, so staff
 * can't pick old or edited pictures from the gallery. The kiosk browser ignores `capture` and always offers Files,
 * so a file input can't do this. Like the phone's camera (owner 2026-12-01): take a photo, see it, ✓ keeps it and
 * closes the camera, ✕ throws it away to take it again. One photo each time the camera box is tapped.
 */
export function LiveCamera({ onPhoto, onClose }: { onPhoto: (f: File) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setError] = useState<string | null>(null);
  // Opened only after a tap, so `navigator` is there.
  const noApi = !navigator.mediaDevices?.getUserMedia;
  const error = failed ?? (noApi ? "This browser has no camera access. Open the app over https in the kiosk or Chrome." : null);
  const [ready, setReady] = useState(false);
  // The photo just taken, waiting for ✓ or ✕.
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);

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
      const file = new File([b], `photo-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`, { type: "image/jpeg" });
      setShot({ file, url: URL.createObjectURL(b) });
    }, "image/jpeg", 0.9);
  };
  const retake = () => { if (shot) URL.revokeObjectURL(shot.url); setShot(null); };
  const keep = () => { if (!shot) return; URL.revokeObjectURL(shot.url); onPhoto(shot.file); onClose(); };
  const close = () => { if (shot) URL.revokeObjectURL(shot.url); onClose(); };

  const round = "grid size-18 place-items-center rounded-full";
  return createPortal(
    <div className="fixed inset-0 z-[95] flex flex-col bg-black text-white" role="dialog" aria-modal aria-label="Camera">
      <div className="relative min-h-0 flex-1">
        <video ref={video} playsInline muted onLoadedMetadata={() => setReady(true)} className="size-full object-cover" />
        {/* eslint-disable-next-line @next/next/no-img-element -- a local blob preview */}
        {shot && <img src={shot.url} alt="Photo taken" className="absolute inset-0 size-full bg-black object-contain" />}
        {error && <p className="absolute inset-x-4 top-1/3 m-0 rounded-md bg-black/80 p-4 text-center text-sm">{error}</p>}
        {!shot && (
          <button type="button" aria-label="Close camera" onClick={close}
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/50 text-2xl leading-none">×</button>
        )}
      </div>
      <div className="flex items-center justify-center gap-16 p-4">
        {shot ? (
          <>
            <button type="button" aria-label="Take again" onClick={retake} className={`${round} bg-white/15`}>
              <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
            <button type="button" aria-label="Use this photo" onClick={keep} className={`${round} bg-accent`}>
              <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            </button>
          </>
        ) : (
          <button type="button" aria-label="Take photo" disabled={!ready || !!error} onClick={shoot}
            className={`${round} border-4 border-white bg-white/30 active:bg-white disabled:opacity-40`} />
        )}
      </div>
    </div>,
    document.body,
  );
}
