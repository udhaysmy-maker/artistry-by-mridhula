"use client";

import { useRef, useState } from "react";
import { saveContactLead } from "@/app/admin/messages/actions";
import { saveBookingLead } from "@/app/admin/bookings/actions";
import {
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  NOTES_MAX,
  type LeadFormState,
} from "@/lib/leads";

interface Props {
  kind: "contact" | "booking";
  id: string;
  status: string;
  source: string;
  notes: string;
  statuses: ReadonlyArray<{ value: string; label: string }>;
}

const SAVE_TIMEOUT_MS = 20000;
const IDLE: LeadFormState = { error: null, success: false };

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function LeadManageForm({ kind, id, status, source, notes, statuses }: Props) {
  const save = kind === "contact" ? saveContactLead : saveBookingLead;
  const [state, setState] = useState<LeadFormState>(IDLE);
  // Pending state is owned here (not useTransition/useActionState): those tie
  // the button to the router's transition and it could stay on "Saving…" after
  // the server had already replied.
  const [isPending, setPending] = useState(false);
  // Synchronous guard: blocks a second submit before React has re-rendered
  // the disabled button (double-click / Enter held down).
  const inFlight = useRef(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const formData = new FormData(e.currentTarget);
    setState(IDLE);
    setPending(true);
    try {
      // Safety net: never leave the button disabled if the reply is lost.
      const result = await Promise.race([
        save(IDLE, formData),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), SAVE_TIMEOUT_MS),
        ),
      ]);
      setState({ ...result });
    } catch {
      setState({
        error: "Could not confirm the save. Check your connection, then reload to see the current values.",
        success: false,
      });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lm-status" className={labelClass}>
            Status
          </label>
          <select id="lm-status" name="status" defaultValue={status} className={fieldClass}>
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lm-source" className={labelClass}>
            Lead source
          </label>
          <select id="lm-source" name="lead_source" defaultValue={source} className={fieldClass}>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>
                {LEAD_SOURCE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="lm-notes" className={labelClass}>
          Internal notes
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            Only visible to admins
          </span>
        </label>
        <textarea
          id="lm-notes"
          name="admin_notes"
          rows={5}
          maxLength={NOTES_MAX}
          defaultValue={notes}
          className={fieldClass}
          placeholder="Call outcome, follow-up date, quote given…"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-emerald-600" aria-live="polite">
          Saved.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-primary px-7 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {isPending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
