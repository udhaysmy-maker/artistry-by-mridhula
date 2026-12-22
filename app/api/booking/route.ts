import type { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  checkIpRateLimit,
  checkRateLimit,
  getClientIp,
} from "@/lib/rate-limit";
import { BOOKING_EVENT_TYPES, HONEYPOT_FIELD } from "@/lib/forms/options";
import { turnstileFailureResponse, verifyTurnstile } from "@/lib/turnstile";
import {
  asRecord,
  collectErrors,
  parseEventDate,
  parseIndianPhone,
  parseOneOf,
  parseText,
  readJsonBody,
} from "@/lib/validation";

const EVENT_TYPE_VALUES = BOOKING_EVENT_TYPES.map((t) => t.value);
const IP_MAX_PER_HOUR = 5;
const PHONE_MAX_PER_HOUR = 2;

function failure(error: string, status: number, errors?: string[]) {
  return Response.json(errors ? { error, errors } : { error }, { status });
}

export async function POST(request: NextRequest) {
  // 1. Parse (size-capped) JSON body — never throws.
  const parsed = await readJsonBody(request);
  if (!parsed.ok) {
    return failure(
      parsed.status === 413 ? "Request is too large" : "Invalid request",
      parsed.status,
    );
  }
  const body = asRecord(parsed.body);
  if (!body) return failure("Invalid request", 400);

  // 2. Honeypot — silent success for bots, nothing stored.
  const honeypot = body[HONEYPOT_FIELD];
  if (honeypot !== undefined && honeypot !== null && honeypot !== "") {
    return Response.json({ ok: true }, { status: 201 });
  }

  // 3. Field validation.
  const fields = {
    name: parseText(body.name, { label: "Name", required: true, max: 100 }),
    phone: parseIndianPhone(body.phone),
    eventDate: parseEventDate(body.event_date),
    eventType: parseOneOf(body.event_type, EVENT_TYPE_VALUES, { label: "Event type" }),
    location: parseText(body.location, { label: "Location", max: 200 }),
    notes: parseText(body.notes, { label: "Notes", max: 2000, multiline: true }),
  };
  const errors = collectErrors(fields);
  if (errors.length > 0) return failure(errors[0], 422, errors);

  if (
    !fields.name.ok || !fields.phone.ok || !fields.eventDate.ok ||
    !fields.eventType.ok || !fields.location.ok || !fields.notes.ok
  ) {
    return failure("Invalid request", 422);
  }
  const data = {
    name: fields.name.value as string,
    phone: fields.phone.value,
    eventDate: fields.eventDate.value,
    eventType: fields.eventType.value,
    location: fields.location.value,
    notes: fields.notes.value,
  };

  // 4. IP rate limit (cheap, before the external Turnstile call).
  const ip = getClientIp(request);
  const ipLimit = await checkIpRateLimit({ scope: "booking", ip, maxPerHour: IP_MAX_PER_HOUR });
  if (ipLimit.limited) {
    return failure("Too many booking requests. Please try again later.", 429);
  }

  // 5. Turnstile — verified server-side before anything is written.
  const turnstile = await verifyTurnstile({
    token: body.turnstileToken,
    action: "booking",
    remoteIp: ip && ip !== "dev-local" ? ip : null,
  });
  if (!turnstile.ok) {
    const { status, message } = turnstileFailureResponse(turnstile.reason);
    return failure(message, status);
  }

  // 6. Per-phone rate limit (existing layer, now on the normalised number so
  //    formatting tricks like "98765 43210" vs "+919876543210" don't bypass it).
  const { limited } = await checkRateLimit({
    table: "bookings",
    field: "phone",
    value: data.phone,
    maxPerHour: PHONE_MAX_PER_HOUR,
  });
  if (limited) {
    return failure("Too many booking requests. Please try again later.", 429);
  }

  // 7. Save. Database errors are logged, never returned to the browser.
  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from("bookings").insert({
      name: data.name,
      phone: data.phone,
      event_date: data.eventDate,
      event_type: data.eventType,
      location: data.location,
      notes: data.notes,
      status: "pending",
    });
    if (error) {
      console.error("[booking] insert failed:", error.code, error.message);
      return failure("Unable to submit your booking request. Please try again.", 500);
    }
  } catch (err) {
    console.error("[booking] insert threw:", err instanceof Error ? err.message : err);
    return failure("Unable to submit your booking request. Please try again.", 500);
  }

  return Response.json({ ok: true }, { status: 201 });
}
