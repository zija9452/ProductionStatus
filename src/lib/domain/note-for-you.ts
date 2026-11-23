import { teamTarget } from "./notifications";

/**
 * A hand-over note without the words it quoted (owner 2026-11-12: no "Admin: Customer: …" twice): paragraphs that are
 * only a quote ("Customer: …", "Admin: Customer: …") of one of `quoted` are left out.
 */
export function ownWords(note: string, quoted: string[]): string {
  const known = new Set(quoted.map((q) => q.trim()).filter(Boolean));
  return note.split(/\n{2,}/)
    .filter((p) => p.trim() && !known.has(p.trim().replace(/^(?:(?:Admin|Customer): )+/, "").trim()))
    .join("\n\n").trim();
}

type NoteRow = { at: Date | string; fromLabel: string; toLabel: string; note: string; peerId?: string | null };

/**
 * "Note for you" in the staff panel (owner 2026-11-12): the latest note a hand-over sent to the viewer (Admin → Incharge,
 * Incharge / Admin → designer, …), so it is read in the details, not only in the chats. Customer's words are not here
 * (they are the Customer notes). Null when nobody sent the viewer a note.
 */
export function noteForYou(history: NoteRow[], viewer: { role: string; meId: string; myName?: string | null }, customerNotes = ""): NoteRow | null {
  const forMe = (h: NoteRow) => {
    if (h.fromLabel === "Customer") return false;
    if (viewer.role === "admin") return h.toLabel === "Admin";
    const t = teamTarget(h.toLabel);
    if (viewer.role === "incharge") return t?.role === "incharge";
    if (viewer.role === "designer") return t?.role === "designer" && (h.peerId === viewer.meId || (!!viewer.myName && h.toLabel.endsWith(` · ${viewer.myName}`)));
    return false;
  };
  // Assign quotes the customer's notes ("Customer: …"); they already show as Customer notes, so not twice (owner 2026-11-12).
  const rows = history.map((h) => ({ ...h, note: ownWords(h.note ?? "", [customerNotes]) })).filter((h) => h.note && forMe(h));
  return rows.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())[0] ?? null;
}
