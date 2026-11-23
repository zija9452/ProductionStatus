/** 12-hour times with AM / PM in capitals (owner 2026-11-11): "3:02 pm" → "3:02 PM". */
export const ampm = (s: string) => s.replace(/\b(am|pm)\b/i, (m) => m.toUpperCase());
