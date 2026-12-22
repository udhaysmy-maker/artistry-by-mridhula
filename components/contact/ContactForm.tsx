"use client";

import { useState, useId, useRef } from "react";
import { CONTACT_SERVICES as SERVICES, HONEYPOT_FIELD } from "@/lib/forms/options";
import { TurnstileWidget, type TurnstileHandle } from "@/components/forms/TurnstileWidget";
import { allowlisted, trackEvent } from "@/lib/analytics";

interface FormState {
  name: string;
  phone: string;
  email: string;
  eventDate: string;
  service: string;
  message: string;
  /** Honeypot — hidden from real users; must stay empty. */
  hp: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  phone: "",
  email: "",
  eventDate: "",
  service: "",
  message: "",
  hp: "",
};

type Status = "idle" | "submitting" | "success" | "error"| "rate-limited";

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function ContactForm({ whatsappUrl }: { whatsappUrl?: string | null }) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const id = useId();

  function field(name: keyof FormState) {
    return {
      id: `${id}-${name}`,
      name,
      value: form[name],
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        setForm((prev) => ({ ...prev, [name]: e.target.value }));
        if (status === "error" || status === "rate-limited") setStatus("idle");
      },
    };
  }

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (form.message.trim().length < 10) return;
    if (!token) {
      setErrorMessage("Please complete the security check below before sending.");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          eventDate: form.eventDate || undefined,
          service: form.service || undefined,
          message: form.message,
          [HONEYPOT_FIELD]: form.hp,
          turnstileToken: token,
        }),
      });
      if (res.status === 429) {
        setStatus("rate-limited");
        turnstileRef.current?.reset();
        return;
      }
      if (!res.ok) {
        // 422/400/503 carry safe, user-facing strings from our own API.
        let message: string | null = null;
        if (res.status === 422 || res.status === 400 || res.status === 503) {
          try {
            const json = (await res.json()) as { message?: unknown };
            if (typeof json.message === "string") message = json.message;
          } catch {
            /* fall back to the generic message */
          }
        }
        setErrorMessage(message);
        setStatus("error");
        turnstileRef.current?.reset(); // tokens are single-use
        return;
      }
      // GA4: only after the API confirmed success. Skipped if the hidden honeypot
      // was filled (the server silently discards those, e.g. browser autofill).
      // Only the fixed-list service is sent — never any personal data.
      if (!form.hp) {
        const service = allowlisted(form.service, SERVICES);
        trackEvent("generate_lead", { form_name: "contact_enquiry", ...(service && { service }) });
      }
      setStatus("success");
      setForm(EMPTY_FORM);
      setToken(null);
    } catch {
      setErrorMessage(null);
      setStatus("error");
      turnstileRef.current?.reset();
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="font-serif text-2xl font-semibold text-foreground">
          Thank you!
        </h3>
        <p className="max-w-xs text-sm text-muted-foreground">
          Your message has been received. I&apos;ll get back to you within 24
          hours to confirm your booking.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-2 text-sm font-medium text-primary hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-border bg-card p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Full Name <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            {...field("name")}
            id={`${id}-name`}
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Priya Ramesh"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={labelClass}>
            Phone Number <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            {...field("phone")}
            id={`${id}-phone`}
            type="tel"
            required
            maxLength={20}
            autoComplete="tel"
            placeholder="+91 98765 43210"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-email`} className={labelClass}>
          Email Address <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <input
          {...field("email")}
          id={`${id}-email`}
          type="email"
          required
          maxLength={255}
          autoComplete="email"
          placeholder="priya@example.com"
          className={fieldClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-eventDate`} className={labelClass}>
            Event Date
          </label>
          <input
            {...field("eventDate")}
            id={`${id}-eventDate`}
            type="date"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${id}-service`} className={labelClass}>
            Service Required
          </label>
          <select
            {...field("service")}
            id={`${id}-service`}
            className={fieldClass}
          >
            <option value="">Select a service</option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-message`} className={labelClass}>
          Message <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <textarea
          {...field("message")}
          id={`${id}-message`}
          required
          rows={5}
          maxLength={2000}
          placeholder="Tell me about your event, the look you have in mind, and any other details..."
          className={`${fieldClass} resize-none`}
        />
        {form.message.length > 0 && form.message.length < 10 && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Please write at least{" "}
            <span className="font-medium text-primary">
              {10 - form.message.length} more character{10 - form.message.length !== 1 ? "s" : ""}
            </span>
          </p>
        )}
      </div>

      {/* Honeypot: invisible to people, tempting to bots. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor={`${id}-hp`}>Leave this field empty</label>
        <input
          {...field("hp")}
          id={`${id}-hp`}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <TurnstileWidget ref={turnstileRef} action="contact" onToken={setToken} />

      {status === "error" && (
        <p role="alert" className="text-sm text-amber-600">
          {errorMessage ?? (
            <>
              Something went wrong. Please try again
              {whatsappUrl && (
                <>
                  {" "}or{" "}
                  <a href={whatsappUrl} className="underline underline-offset-2">
                    reach out on WhatsApp
                  </a>
                </>
              )}
              .
            </>
          )}
        </p>
      )}
      {status === "rate-limited" && (
        <p role="alert" className="text-sm text-amber-600">
          We already received your message and will get back to you soon. Please wait a while before sending again.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}
