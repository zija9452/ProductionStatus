/**
 * How strong a new password looks (owner 2026-11-25: the customer sign-up). A hint only: the server's rule stays
 * "at least 8 characters". Pure, so it is tested.
 */
export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: "" | "Too short" | "Weak" | "Fair" | "Good" | "Strong" };

export function passwordStrength(pw: string): Strength {
  if (!pw) return { score: 0, label: "" };
  if (pw.length < 8) return { score: 1, label: "Too short" };
  let points = 0;
  if (pw.length >= 12) points++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points++;
  if (/\d/.test(pw)) points++;
  if (/[^A-Za-z0-9]/.test(pw)) points++;
  // The same character over and over, or a common run or word anywhere in it, is weak however long.
  if (/^(.)\1+$/.test(pw) || /12345678|abcdefgh|password|qwerty|iloveyou|letmein/i.test(pw)) points = 0;
  return points <= 1 ? { score: 1, label: "Weak" } : points === 2 ? { score: 2, label: "Fair" } : points === 3 ? { score: 3, label: "Good" } : { score: 4, label: "Strong" };
}
