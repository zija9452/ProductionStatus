/** Menu icons (SVG paths, 24px box, drawn with a stroke) for the staff and customer sidebars. */

const I = {
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  gear: "M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l2-1-1-3-2 .2-1.3-1.3.2-2-3-1-1 2h-1.8l-1-2-3 1 .2 2L6 7.2 4 7l-1 3 2 1v2l-2 1 1 3 2-.2 1.3 1.3-.2 2 3 1 1-2h1.8l1 2 3-1-.2-2 1.3-1.3 2 .2 1-3-2-1z",
  inbox: "M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  box: "M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10",
  alert: "M12 3l10 18H2L12 3zM12 10v5M12 18h.01",
  users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M17 11a3 3 0 100-6M22 21v-1a5 5 0 00-4-5",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  dot: "M12 10a2 2 0 100 4 2 2 0 000-4z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  check: "M4 4h16v16H4zM8 12l3 3 5-6",
  send: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  done: "M12 21a9 9 0 100-18 9 9 0 000 18zM8 12l3 3 5-6",
  wrench: "M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5z",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  tag: "M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01",
  ruler: "M3 17L17 3l4 4L7 21l-4-4zM7 13l2 2M10 10l2 2M13 7l2 2",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6M9 16h3",
  doc: "M7 3h7l5 5v13H7V3zM14 3v5h5M10 13h6M10 17h6",
  folder: "M3 6h6l2 2h10v11H3z",
  // Spec 020: samples (a garment).
  shirt: "M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01",
} as const;

/** Staff pages (`/app/<page>`) → icon; production stages share the small dot. */
export function staffIcon(page: string): string {
  if (page.startsWith("production/")) return I.dot;
  const map: Record<string, string> = {
    overview: I.grid, administration: I.gear, inbox: I.inbox, queue: I.inbox, mockups: I.pencil, orders: I.box, samples: I.shirt,
    shortfalls: I.alert, "with-customers": I.users, production: I.layers, designers: I.users, all: I.list,
    tasks: I.check, submitted: I.send, completed: I.done, "shortfall-fixes": I.wrench, "office-folder": I.folder, "after-approval": I.wrench, confirmations: I.help,
    reports: I.doc, saved: I.done, billing: I.receipt,
  };
  return map[page] ?? I.list;
}

/** Customer portal tabs → icon. */
export const PORTAL_ICON: Record<string, string> = {
  mockup: I.pencil, order: I.box, sample: I.shirt, status: I.pulse, price: I.tag, sizing: I.ruler, invoices: I.receipt, terms: I.doc, settings: I.gear,
};
