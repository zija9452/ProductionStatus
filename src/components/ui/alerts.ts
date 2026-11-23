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
    preConfirm: async () => {
      const res = await action().catch(() => ({ ok: false, error: "Could not delete. Check the internet and try again." }));
      if (!res.ok) Swal.showValidationMessage(res.error ?? "Could not delete.");
      return res.ok || false;
    },
  });
  return r.isConfirmed;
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
