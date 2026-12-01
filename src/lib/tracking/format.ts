const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * A courier time as the local time where it happened: "2023-05-19T19:03:00-04:00" → "Fri, 19 May 2023, 19:03"
 * (owner 2026-12-01). Read from the text itself, so a UTC server (Vercel), a Pakistan browser and the courier's own
 * site all show the same. A plain date ("2026-12-01") or `withTime` false gives the date only.
 */
export function localTime(iso: string, withTime = true): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso);
  if (!m) return iso;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const day = `${DAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]}, ${m[3]} ${MONTHS[mo - 1]} ${y}`;
  return withTime && m[4] ? `${day}, ${m[4]}:${m[5]}` : day;
}
