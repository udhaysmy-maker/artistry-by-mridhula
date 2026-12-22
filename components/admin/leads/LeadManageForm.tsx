"use client";

import { useActionState } from "react";
import { saveContactLead } from "@/app/admin/messages/actions";
import { saveBookingLead } from "@/app/admin/bookings/actions";
import {
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  NOTES_MAX,
} from "@/lib/leads";

interface Props {
  kind: "contact" | "booking";
  id: string;
  status: string;
  source: string;
  notes: string;
  statuses: ReadonlyArray<{ value: string; label: string }>;
}

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function LeadManageForm({ kind, id, status, source, notes, statuses }: Props) {
  const [state, formAction, isPending] = useActionState(
    kind === "contact" ? saveContactLead : saveBookingLead,
    { error: null, success: false },
  );

  return (
    <form action={formAction} className="space-y-5">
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
