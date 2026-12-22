/**
 * Contact helpers. Pure (no server/client-only imports) so they can be used in
 * both server and client components.
 *
 * The phone number itself is NEVER defined here: it always comes from the
 * business settings (`getSettings()` in lib/settings — admin → Settings).
 */

/** Phone used for WhatsApp/calls: the WhatsApp number if set, else the phone. */
export function pickContactPhone(s: { whatsapp?: string; phone?: string }): string {
  return (s.whatsapp || s.phone || "").trim();
}

/**
 * Digits-only international number for wa.me links (India default).
 * Returns "" when the value isn't a usable number.
 */
export function toWhatsAppNumber(raw: string | null | undefined): string {
  let digits = (raw ?? "").replace(/\D/g, "");
  if (digits.startsWith("0091")) digits = digits.slice(2);
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `91${digits.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  // Non-Indian / unusual number: pass through if it's a plausible E.164 length.
  return digits.length >= 8 && digits.length <= 15 ? digits : "";
}

/** wa.me link for the given phone, or null when there is no usable number. */
export function whatsappLink(phone: string | null | undefined, message?: string): string | null {
  const number = toWhatsAppNumber(phone);
  if (!number) return null;
  return message
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${number}`;
}

/** tel: link, or null. */
export function telLink(phone: string | null | undefined): string | null {
  const cleaned = (phone ?? "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : null;
}

// WhatsApp opening messages. They use the BRAND name only — the artist's
// personal name is intentionally not used anywhere here.
export const WHATSAPP_MESSAGES = {
  consultation:
    "Hi, I would like to book a consultation with Artistry by Mridhula.",
  bridal:
    "Hi, I would like to book a bridal makeup consultation with Artistry by Mridhula.",
  blog:
    "Hi, I read your blog and would like to book a bridal makeup consultation with Artistry by Mridhula.",
  customPackage:
    "Hi, I'd like to discuss a custom package with Artistry by Mridhula.",
} as const;
