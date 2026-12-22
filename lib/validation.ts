/**
 * Small reusable server-side validation helpers for the public forms.
 * Every helper accepts `unknown` and never throws.
 */

export type FieldResult<T> = { ok: true; value: T } | { ok: false; error: string };

const ok = <T>(value: T): FieldResult<T> => ({ ok: true, value });
const fail = (error: string): FieldResult<never> => ({ ok: false, error });

// Control characters (except tab/newline/CR, which are fine inside textareas).
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

interface TextOptions {
  label: string;
  min?: number;
  max: number;
  required?: boolean;
  /** Allow newlines (textareas). Default false: single-line field. */
  multiline?: boolean;
}

/**
 * Validates a text field. Missing/null/"" is treated as "not provided".
 * Non-string values (numbers, objects, arrays, booleans) are rejected.
 */
export function parseText(
  raw: unknown,
  { label, min = 0, max, required = false, multiline = false }: TextOptions,
): FieldResult<string | null> {
  if (raw === undefined || raw === null) {
    return required ? fail(`${label} is required`) : ok(null);
  }
  if (typeof raw !== "string") return fail(`${label} is invalid`);

  const value = raw.trim();
  if (value === "") return required ? fail(`${label} is required`) : ok(null);

  if (CONTROL_CHARS.test(value)) return fail(`${label} contains invalid characters`);
  if (!multiline && /[\r\n]/.test(value)) return fail(`${label} must be a single line`);
  if (value.length > max) return fail(`${label} must be at most ${max} characters`);
  if (value.length < min) return fail(`${label} must be at least ${min} characters`);
  return ok(value);
}

/** Pragmatic RFC-5322-subset email check, lower-cased on success. */
const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function parseEmail(raw: unknown, label = "Email address"): FieldResult<string> {
  if (typeof raw !== "string") return fail(`${label} is required`);
  const value = raw.trim();
  if (!value) return fail(`${label} is required`);
  if (value.length > 254) return fail(`${label} is too long`);
  const [local] = value.split("@");
  if (!EMAIL_RE.test(value) || local.length > 64 || value.includes("..")) {
    return fail(`Please enter a valid ${label.toLowerCase()}`);
  }
  return ok(value.toLowerCase());
}

/**
 * Indian mobile number. Accepts common formatting variants:
 *   98765 43210, 98765-43210, (98765) 43210, 098765 43210,
 *   +91 98765 43210, 91 98765 43210, 0091 98765 43210
 * Returns the canonical form "+91XXXXXXXXXX".
 */
export function parseIndianPhone(raw: unknown, label = "Phone number"): FieldResult<string> {
  if (typeof raw !== "string") return fail(`${label} is required`);
  const trimmed = raw.trim();
  if (!trimmed) return fail(`${label} is required`);
  if (trimmed.length > 25) return fail(`Please enter a valid ${label.toLowerCase()}`);
  // Only digits, spaces, + - ( ) . are allowed in the raw input.
  if (!/^[\d\s+\-().]+$/.test(trimmed)) {
    return fail(`Please enter a valid ${label.toLowerCase()}`);
  }
  // "+" is only valid as the first character.
  if (trimmed.lastIndexOf("+") > 0) return fail(`Please enter a valid ${label.toLowerCase()}`);

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("0091")) digits = digits.slice(4);
  else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return fail(`Please enter a valid 10-digit Indian mobile number`);
  }
  return ok(`+91${digits}`);
}

/** Today's calendar date in India (YYYY-MM-DD), independent of server timezone. */
function todayInIndia(now = Date.now()): string {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Event date: YYYY-MM-DD, a real calendar date, not in the past (India time)
 * and not more than `maxYearsAhead` years in the future. Optional by default.
 */
export function parseEventDate(
  raw: unknown,
  { required = false, maxYearsAhead = 3, label = "Event date" } = {},
): FieldResult<string | null> {
  if (raw === undefined || raw === null || raw === "") {
    return required ? fail(`${label} is required`) : ok(null);
  }
  if (typeof raw !== "string") return fail(`${label} is invalid`);
  const value = raw.trim();
  if (!value) return required ? fail(`${label} is required`) : ok(null);

  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return fail(`${label} must be a valid date`);

  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return fail(`${label} must be a valid date`);
  }

  const today = todayInIndia();
  if (value < today) return fail(`${label} cannot be in the past`);

  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCFullYear(limit.getUTCFullYear() + maxYearsAhead);
  if (dt.getTime() > limit.getTime()) return fail(`${label} is too far in the future`);

  return ok(value);
}

/** Value must be one of the allowed options (or be absent, if optional). */
export function parseOneOf<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  { label, required = false }: { label: string; required?: boolean },
): FieldResult<T | null> {
  if (raw === undefined || raw === null || raw === "") {
    return required ? fail(`${label} is required`) : ok(null);
  }
  if (typeof raw !== "string") return fail(`${label} is invalid`);
  const value = raw.trim() as T;
  if (!allowed.includes(value)) return fail(`${label} is invalid`);
  return ok(value);
}

/** Narrows a parsed JSON value to a plain object. */
export function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

/** Collects the first error of each failed field result. */
export function collectErrors(
  results: Record<string, FieldResult<unknown>>,
): string[] {
  const errors: string[] = [];
  for (const r of Object.values(results)) if (!r.ok) errors.push(r.error);
  return errors;
}

/**
 * Reads a request body as JSON with a hard size cap. Returns null on any
 * problem (too large, not JSON); never throws.
 */
export async function readJsonBody(
  request: Request,
  maxBytes = 16 * 1024,
): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return { ok: false, status: 413 };
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400 };
  }
  if (text.length > maxBytes) return { ok: false, status: 413 };
  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400 };
  }
}
