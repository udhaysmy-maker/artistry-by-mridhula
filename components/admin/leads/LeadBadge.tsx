import {
  BOOKING_STATUS_LABELS,
  CONTACT_STATUS_LABELS,
  LEAD_SOURCE_LABELS,
  type BookingStatus,
  type ContactStatus,
  type LeadSource,
} from "@/lib/leads";

const CONTACT_STYLES: Record<ContactStatus, string> = {
  new: "bg-pink-100 text-pink-800",
  contacted: "bg-blue-100 text-blue-800",
  follow_up: "bg-amber-100 text-amber-800",
  converted: "bg-emerald-100 text-emerald-800",
  not_interested: "bg-zinc-200 text-zinc-700",
};

const BOOKING_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

const base = "rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap";

export function ContactStatusBadge({ status }: { status: string }) {
  const s = status as ContactStatus;
  return (
    <span className={`${base} ${CONTACT_STYLES[s] ?? "bg-secondary text-foreground"}`}>
      {CONTACT_STATUS_LABELS[s] ?? status}
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: string }) {
  const s = status as BookingStatus;
  return (
    <span className={`${base} ${BOOKING_STYLES[s] ?? "bg-secondary text-foreground"}`}>
      {BOOKING_STATUS_LABELS[s] ?? status}
    </span>
  );
}

export function SourceBadge({ source }: { source: string }) {
  return (
    <span className={`${base} border border-border text-muted-foreground`}>
      {LEAD_SOURCE_LABELS[source as LeadSource] ?? source}
    </span>
  );
}
