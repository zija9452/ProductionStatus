/**
 * SweetAlert pop-ups like the EuropeanSports app (owner 2026-10-29): ask before deleting, then "Deleted!". Loaded on
 * first use only; follows the light/dark setting of the device.
 */
const swal = () => import("sweetalert2").then((m) => m.default.mixin({
  // The icon and the loader stay round (owner 2026-11-14); the app's no-rounding rule made them squares and dashes.
  customClass: { icon: "keep-round", loader: "keep-round" },
}));

/**
 * "Are you sure?" before a delete. On "Yes" it runs `action` with a loader on the button (the pop-up stays until it
 * is done); a refusal shows inside the pop-up. True once deleted.
 */
export async function confirmDelete(what: string, action: () => Promise<{ ok: boolean; error?: string }>): Promise<boolean> {
  const Swal = await swal();
  let failed: string | null = null;
  let offline = false;
  const r = await Swal.fire({
    title: "Are you sure?",
    text: `${what} will be deleted. You won't be able to revert this!`,
    icon: "warning",
    theme: "auto",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    focusCancel: true,
    showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(),
    allowEscapeKey: () => !Swal.isLoading(),
    // A refusal (owner 2026-11-28: "used on orders… Hide it instead") closes this and shows it with only OK.
    preConfirm: async () => {
      const res = await action().catch(() => null);
      if (!res) offline = true;
      else if (!res.ok) failed = res.error ?? "Could not delete.";
      return true;
    },
  });
  if (!r.isConfirmed) return false;
  // The request never reached the server: its own message, not the "Can't delete" one (owner 2026-11-28).
  if (offline) {
    await Swal.fire({ title: "No internet", text: "Could not reach the server, so nothing was deleted. Check the internet and try again.", icon: "warning", theme: "auto", confirmButtonText: "OK" });
    return false;
  }
  if (failed) {
    await Swal.fire({ title: "Can't delete", text: failed, icon: "error", theme: "auto", confirmButtonText: "OK" });
    return false;
  }
  return true;
}

/** "Deleted!" for two seconds. */
export async function deletedAlert(what: string) {
  const Swal = await swal();
  await Swal.fire({
    title: "Deleted!",
    text: `${what} has been deleted.`,
    icon: "success",
    theme: "auto",
    timer: 2000,
    timerProgressBar: true,
    showConfirmButton: false,
  });
}

/**
 * Asks for a note before an action that needs one (014: cancel a held part), with a loader on the button; a refusal
 * shows inside the pop-up. True once done.
 */
export async function confirmWithNote(title: string, text: string, confirm: string, action: (note: string) => Promise<{ ok: boolean; error?: string }>): Promise<boolean> {
  const Swal = await swal();
  const r = await Swal.fire({
    title, text, icon: "warning", theme: "auto",
    input: "textarea", inputPlaceholder: "Why? (required)", inputAttributes: { "aria-label": "Note" },
    showCancelButton: true, confirmButtonColor: "#d33", cancelButtonColor: "#3085d6", confirmButtonText: confirm, cancelButtonText: "Back",
    focusCancel: true, showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(), allowEscapeKey: () => !Swal.isLoading(),
    inputValidator: (v) => (String(v ?? "").trim() ? null : "Write a note."),
    preConfirm: async (note: string) => {
      const res = await action(note.trim()).catch(() => ({ ok: false, error: "Could not save. Check the internet and try again." }));
      if (!res.ok) Swal.showValidationMessage(res.error ?? "Could not save.");
      return res.ok || false;
    },
  });
  return r.isConfirmed;
}

/**
 * "Are you sure?" before an action that changes saved data (spec 018: take an order's sizes again), with a loader on
 * the button; a refusal shows inside the pop-up. The action's result, or null when cancelled.
 */
export async function confirmAction<T extends { ok: boolean; error?: string }>(title: string, text: string, confirm: string, action: () => Promise<T>): Promise<T | null> {
  const Swal = await swal();
  const r = await Swal.fire({
    title, text, icon: "warning", theme: "auto",
    showCancelButton: true, confirmButtonColor: "#d33", cancelButtonColor: "#3085d6", confirmButtonText: confirm, cancelButtonText: "Cancel",
    focusCancel: true, showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(), allowEscapeKey: () => !Swal.isLoading(),
    preConfirm: async () => {
      const res = await action().catch(() => ({ ok: false, error: "Could not save. Check the internet and try again." }) as T);
      if (!res.ok) Swal.showValidationMessage(res.error ?? "Could not save.");
      return res.ok ? res : false;
    },
  });
  return r.isConfirmed ? (r.value as T) : null;
}

/** A short success pop-up (two seconds). */
export async function doneAlert(title: string, text: string) {
  const Swal = await swal();
  await Swal.fire({ title, text, icon: "success", theme: "auto", timer: 2000, timerProgressBar: true, showConfirmButton: false });
}

/**
 * Spec 019: before signing out with actions still waiting on this device. True = sign out anyway (they are dropped).
 */
export async function confirmSignOutWithWaiting(n: number): Promise<boolean> {
  const Swal = await swal();
  const r = await Swal.fire({
    title: `${n} action${n === 1 ? "" : "s"} not sent yet`,
    text: "They are saved on this device and will be sent when the internet is back. If you log out now they are lost.",
    icon: "warning",
    theme: "auto",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Log out anyway",
    cancelButtonText: "Stay",
    focusCancel: true,
  });
  return r.isConfirmed;
}

/** Owner 2026-12-02: logging out always asks first ("sweet alert aye, again confirmation le kr logout kro"). */
export async function confirmSignOut(): Promise<boolean> {
  const Swal = await swal();
  const r = await Swal.fire({
    title: "Log out?",
    text: "You will need to sign in again to use the app.",
    icon: "question",
    theme: "auto",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Yes, log out",
    cancelButtonText: "Cancel",
    focusCancel: true,
  });
  return r.isConfirmed;
}
