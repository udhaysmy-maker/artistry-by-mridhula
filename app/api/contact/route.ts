import type { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  checkIpRateLimit,
  checkRateLimit,
  getClientIp,
} from "@/lib/rate-limit";
import type { InsertPayload } from "@/lib/supabase/types";
import { CONTACT_SERVICES, HONEYPOT_FIELD } from "@/lib/forms/options";
import { turnstileFailureResponse, verifyTurnstile } from "@/lib/turnstile";
import {
  asRecord,
  collectErrors,
  parseEmail,
  parseEventDate,
  parseIndianPhone,
  parseOneOf,
  parseText,
  readJsonBody,
} from "@/lib/validation";

const IP_MAX_PER_HOUR = 5;
const EMAIL_MAX_PER_HOUR = 3;

function failure(message: string, status: number, errors?: string[]) {
  return Response.json(errors ? { message, errors } : { message }, { status });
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

  // 2. Honeypot. Real users never see/fill this field. Bots get a normal-looking
  //    success response (so they don't adapt) but nothing is stored.
  const honeypot = body[HONEYPOT_FIELD];
  if (honeypot !== undefined && honeypot !== null && honeypot !== "") {
    return Response.json(
      { message: "Message received. We'll be in touch within 24 hours." },
      { status: 201 },
    );
  }

  // 3. Field validation.
  const fields = {
    name: parseText(body.name, { label: "Name", required: true, max: 100 }),
    phone: parseIndianPhone(body.phone),
    email: parseEmail(body.email),
    message: parseText(body.message, {
      label: "Message",
      required: true,
      min: 10,
      max: 2000,
      multiline: true,
    }),
    eventDate: parseEventDate(body.eventDate),
    service: parseOneOf(body.service, CONTACT_SERVICES, { label: "Service" }),
  };
  const errors = collectErrors(fields);
  if (errors.length > 0) return failure(errors[0], 422, errors);

  // TypeScript can't narrow the object of results, so re-check individually.
  if (
    !fields.name.ok || !fields.phone.ok || !fields.email.ok ||
    !fields.message.ok || !fields.eventDate.ok || !fields.service.ok
  ) {
    return failure("Invalid request", 422);
  }
  const data = {
    name: fields.name.value as string,
    phone: fields.phone.value,
    email: fields.email.value,
    message: fields.message.value as string,
    eventDate: fields.eventDate.value,
    service: fields.service.value,
  };

  // 4. IP rate limit (cheap, before the external Turnstile call).
  const ip = getClientIp(request);
  const ipLimit = await checkIpRateLimit({ scope: "contact", ip, maxPerHour: IP_MAX_PER_HOUR });
  if (ipLimit.limited) {
    return failure("Too many submissions. Please try again later.", 429);
  }

  // 5. Turnstile — verified server-side before anything is written.
  const turnstile = await verifyTurnstile({
    token: body.turnstileToken,
    action: "contact",
    remoteIp: ip && ip !== "dev-local" ? ip : null,
  });
  if (!turnstile.ok) {
    const { status, message } = turnstileFailureResponse(turnstile.reason);
    return failure(message, status);
  }

  // 6. Per-email rate limit (existing layer).
  const { limited } = await checkRateLimit({
    table: "contact_messages",
    field: "email",
    value: data.email,
    maxPerHour: EMAIL_MAX_PER_HOUR,
  });
  if (limited) {
    return failure("Too many submissions. Please try again later.", 429);
  }

  // 7. Save.
  const payload: InsertPayload<"contact_messages"> = {
    name: data.name,
    phone: data.phone,
    email: data.email,
    message: data.message,
    event_date: data.eventDate,
    service: data.service,
  };

  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from("contact_messages").insert(payload);
    if (error) {
      console.error("[contact] insert failed:", error.code, error.message);
      return failure("Unable to send your message. Please try again.", 500);
    }
  } catch (err) {
    console.error("[contact] insert threw:", err instanceof Error ? err.message : err);
    return failure("Unable to send your message. Please try again.", 500);
  }

  return Response.json(
    { message: "Message received. We'll be in touch within 24 hours." },
    { status: 201 },
  );
}
