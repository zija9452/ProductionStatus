import { parsePhoneNumberFromString } from "libphonenumber-js";

/** Normalizes a phone/WhatsApp number to E.164 (default country Pakistan). Returns null when invalid. */
export function normalizePhone(input: string): string | null {
  const phone = parsePhoneNumberFromString(input.trim(), "PK");
  return phone?.isValid() ? phone.number : null;
}
