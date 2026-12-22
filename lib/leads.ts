import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { BOOKING_EVENT_TYPES } from "@/lib/forms/options";

/**
 * Lead-management helpers shared by the admin list pages, detail pages,
 * server actions and the CSV export route.
 */

// ─── Vocabulary ───────────────────────────────────────────────

export const CONTACT_STATUSES = [
  "new",
  "contacted",
  "follow_up",
  "converted",
  "not_interested",
] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const LEAD_SOURCES = [
  "website",
  "instagram",
  "google",
  "whatsapp",
  "referral",
  "other",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  new: "New",
  contacted: "Contacted",
  follow_up: "Follow-up",
  converted: "Converted",
  not_interested: "Not interested",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: "Website",
  instagram: "Instagram",
  google: "Google",
  whatsapp: "WhatsApp",
  referral: "Referral",
  other: "Other",
};

export const EVENT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  BOOKING_EVENT_TYPES.map((t) => [t.value, t.label]),
);

export const NOTES_MAX = 5000;
export const PAGE_SIZE = 25;
/** Hard ceiling on rows in one CSV export. */
export const EXPORT_MAX_ROWS = 10000;

export function isContactStatus(v: unknown): v is ContactStatus {
  return typeof v === "string" && (CONTACT_STATUSES as readonly string[]).includes(v);
}
export function isBookingStatus(v: unknown): v is BookingStatus {
  return typeof v === "string" && (BOOKING_STATUSES as readonly string[]).includes(v);
}
export function isLeadSource(v: unknown): v is LeadSource {
  return typeof v === "string" && (LEAD_SOURCES as readonly string[]).includes(v);
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID_RE.test(v);
}

// ─── Dates (India Standard Time) ──────────────────────────────

const IST = "Asia/Kolkata";

export function formatIST(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST"
  );
}

/** YYYY-MM-DD of an instant, in IST (used for CSV file names). */
export function istDateStamp(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Formats a plain YYYY-MM-DD date (no timezone shift). */
export function formatPlainDate(ymd: string | null | undefined): string {
  if (!ymd) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!m) return ymd; // free-text (contact form event_date is TEXT)
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Strict YYYY-MM-DD → string if it is a real calendar date, else undefined. */
export function parseYmd(v: string | undefined): string | undefined {
  if (!v) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return undefined;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (
    d.getUTCFullYear() !== +m[1] ||
    d.getUTCMonth() !== +m[2] - 1 ||
    d.getUTCDate() !== +m[3]
  ) {
    return undefined;
  }
  return v;
}

function nextDay(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/** [start, endExclusive) instants for an IST calendar-day range. */
function istRange(from?: string, to?: string) {
  return {
    start: from ? `${from}T00:00:00+05:30` : undefined,
    endExclusive: to ? `${nextDay(to)}T00:00:00+05:30` : undefined,
  };
}

/**
 * Text of the browser confirm() dialog for a permanent lead delete. Shows
 * enough to identify the exact record (name, phone, enquiry date).
 */
export function deleteConfirmMessage(
  kind: "enquiry" | "booking",
  r: { name: string; phone: string | null; created_at: string },
): string {
  return [
    `Permanently delete this ${kind}?`,
    "",
    `Name: ${r.name}`,
    `Phone: ${r.phone || "—"}`,
    `Enquiry date: ${formatIST(r.created_at)}`,
    "",
    "Deletion is permanent and cannot be undone.",
  ].join("\n");
}

// ─── List parameters ──────────────────────────────────────────

type RawParams = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s === undefined ? undefined : s;
}

function parseSearch(v: string | undefined): string | undefined {
  const s = v?.trim().slice(0, 100);
  return s ? s : undefined;
}

function parsePage(v: string | undefined): number {
  const n = Number.parseInt(v ?? "1", 10);
  return Number.isFinite(n) && n >= 1 && n <= 100000 ? n : 1;
}

export type ContactSort = "newest" | "oldest";
export type BookingSort = "newest" | "oldest" | "event_soon" | "event_late";

export interface ContactParams {
  q?: string;
  status?: ContactStatus;
  source?: LeadSource;
  from?: string; // submission date, IST, YYYY-MM-DD
  to?: string;
  sort: ContactSort;
  page: number;
}

export interface BookingParams {
  q?: string;
  status?: BookingStatus;
  source?: LeadSource;
  eventType?: string;
  eventFrom?: string; // event date, YYYY-MM-DD
  eventTo?: string;
  sort: BookingSort;
  page: number;
}

export function parseContactParams(sp: RawParams): ContactParams {
  const status = one(sp.status);
  const source = one(sp.source);
  const sort = one(sp.sort);
  return {
    q: parseSearch(one(sp.q)),
    status: isContactStatus(status) ? status : undefined,
    source: isLeadSource(source) ? source : undefined,
    from: parseYmd(one(sp.from)),
    to: parseYmd(one(sp.to)),
    sort: sort === "oldest" ? "oldest" : "newest",
    page: parsePage(one(sp.page)),
  };
}

export function parseBookingParams(sp: RawParams): BookingParams {
  const status = one(sp.status);
  const source = one(sp.source);
  const sort = one(sp.sort);
  const eventType = one(sp.event_type);
  return {
    q: parseSearch(one(sp.q)),
    status: isBookingStatus(status) ? status : undefined,
    source: isLeadSource(source) ? source : undefined,
    eventType:
      eventType && eventType in EVENT_TYPE_LABELS ? eventType : undefined,
    eventFrom: parseYmd(one(sp.event_from)),
    eventTo: parseYmd(one(sp.event_to)),
    sort:
      sort === "oldest" || sort === "event_soon" || sort === "event_late"
        ? sort
        : "newest",
    page: parsePage(one(sp.page)),
  };
}

function isBookingParams(p: ContactParams | BookingParams): p is BookingParams {
  return "eventFrom" in p;
}

/** Query-string for the current filters (without page), for links/exports. */
export function filtersToQuery(
  p: ContactParams | BookingParams,
  extra: Record<string, string | number | undefined> = {},
): string {
  const u = new URLSearchParams();
  const put = (k: string, v: string | number | undefined) => {
    if (v !== undefined && v !== "") u.set(k, String(v));
  };
  put("q", p.q);
  put("status", p.status);
  put("source", p.source);
  put("sort", p.sort === "newest" ? undefined : p.sort);
  if (isBookingParams(p)) {
    put("event_type", p.eventType);
    put("event_from", p.eventFrom);
    put("event_to", p.eventTo);
  } else {
    put("from", p.from);
    put("to", p.to);
  }
  for (const [k, v] of Object.entries(extra)) put(k, v);
  return u.toString();
}

// ─── Search escaping ──────────────────────────────────────────

/**
 * Builds a PostgREST-safe `col.ilike."%term%"` list for `.or()`.
 * 1. escapes LIKE wildcards in the user's text so `%`/`_` are literals,
 * 2. quotes the value and escapes `\` and `"` so commas, parentheses and
 *    dots in the input cannot inject extra filter conditions.
 */
function likeClauses(term: string, columns: string[], phoneColumn?: string) {
  const quote = (raw: string) => {
    const like = raw.replace(/[\\%_]/g, (c) => `\\${c}`);
    const quoted = like.replace(/[\\"]/g, (c) => `\\${c}`);
    return `"%${quoted}%"`;
  };
  const clauses = columns.map((c) => `${c}.ilike.${quote(term)}`);
  if (phoneColumn) {
    // Stored phones are +91XXXXXXXXXX; let "98765 43210" match too.
    // Only when the whole term looks like a phone number — otherwise a name
    // such as "Room 327" would match every phone containing "327".
    const digits = term.replace(/\D/g, "");
    const looksLikePhone = /^[\d\s+()-]+$/.test(term);
    if (looksLikePhone && digits.length >= 3) clauses.push(`${phoneColumn}.ilike.${quote(digits)}`);
  }
  return clauses.join(",");
}

// ─── Query builders (shared by list pages and CSV export) ─────

type Db = SupabaseClient<Database>;

export const CONTACT_LIST_COLUMNS =
  "id, name, phone, email, event_date, service, status, lead_source, created_at" as const;

export const BOOKING_LIST_COLUMNS =
  "id, name, phone, event_date, event_type, location, status, lead_source, created_at" as const;

export function buildContactQuery(db: Db, p: ContactParams) {
  let q = db
    .from("contact_messages")
    .select(CONTACT_LIST_COLUMNS, { count: "exact" });
  if (p.q) q = q.or(likeClauses(p.q, ["name", "email", "phone"], "phone"));
  if (p.status) q = q.eq("status", p.status);
  if (p.source) q = q.eq("lead_source", p.source);
  const { start, endExclusive } = istRange(p.from, p.to);
  if (start) q = q.gte("created_at", start);
  if (endExclusive) q = q.lt("created_at", endExclusive);
  return q
    .order("created_at", { ascending: p.sort === "oldest" })
    .order("id", { ascending: true });
}

export function buildBookingQuery(db: Db, p: BookingParams) {
  let q = db
    .from("bookings")
    .select(BOOKING_LIST_COLUMNS, { count: "exact" });
  if (p.q) q = q.or(likeClauses(p.q, ["name", "phone"], "phone"));
  if (p.status) q = q.eq("status", p.status);
  if (p.source) q = q.eq("lead_source", p.source);
  if (p.eventType) q = q.eq("event_type", p.eventType);
  if (p.eventFrom) q = q.gte("event_date", p.eventFrom);
  if (p.eventTo) q = q.lte("event_date", p.eventTo);
  if (p.sort === "event_soon" || p.sort === "event_late") {
    q = q.order("event_date", {
      ascending: p.sort === "event_soon",
      nullsFirst: false,
    });
    return q
      .order("created_at", { ascending: false })
      .order("id", { ascending: true });
  }
  return q
    .order("created_at", { ascending: p.sort === "oldest" })
    .order("id", { ascending: true });
}

// ─── Action state ─────────────────────────────────────────────

export interface LeadFormState {
  error: string | null;
  success: boolean;
}
