import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  deleteConfirmMessage,
  formatIST,
  formatPlainDate,
  isUuid,
} from "@/lib/leads";
import { BookingStatusBadge, SourceBadge } from "@/components/admin/leads/LeadBadge";
import { LeadManageForm } from "@/components/admin/leads/LeadManageForm";
import { ConfirmButton } from "@/components/admin/leads/ConfirmButton";
import { deleteBooking } from "../actions";

export const metadata = { title: "Booking" };

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = createSupabaseServerClient();
  const { data: b, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="max-w-3xl space-y-4">
        <Link href="/admin/bookings" className="text-sm text-primary hover:underline">
          &larr; All bookings
        </Link>
        <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Could not load this booking. Please refresh and try again.
        </p>
      </div>
    );
  }
  if (!b) notFound();

  async function remove() {
    "use server";
    await deleteBooking(id);
    redirect("/admin/bookings");
  }

  const dt = "text-xs uppercase tracking-wide text-muted-foreground";

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/bookings" className="text-sm text-primary hover:underline">
        &larr; All bookings
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-semibold text-foreground">{b.name}</h1>
        <BookingStatusBadge status={b.status} />
        <SourceBadge source={b.lead_source} />
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5 text-sm">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div>
            <dt className={dt}>Phone</dt>
            <dd><a href={`tel:${b.phone}`} className="text-primary hover:underline">{b.phone}</a></dd>
          </div>
          <div>
            <dt className={dt}>Service / event type</dt>
            <dd>{b.event_type ? (EVENT_TYPE_LABELS[b.event_type] ?? b.event_type) : "—"}</dd>
          </div>
          <div>
            <dt className={dt}>Event date</dt>
            <dd>{formatPlainDate(b.event_date)}</dd>
          </div>
          <div>
            <dt className={dt}>Venue / location</dt>
            <dd>{b.location ?? "—"}</dd>
          </div>
          <div>
            <dt className={dt}>Enquired</dt>
            <dd>{formatIST(b.created_at)}</dd>
          </div>
          <div>
            <dt className={dt}>Last updated</dt>
            <dd>{b.updated_at ? formatIST(b.updated_at) : "—"}</dd>
          </div>
        </dl>
        <div>
          <p className={dt}>Customer note</p>
          <p className="mt-1 whitespace-pre-wrap text-foreground/90">{b.notes || "—"}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 font-semibold text-foreground">Manage booking</h2>
        <LeadManageForm
          kind="booking"
          id={b.id}
          status={b.status}
          source={b.lead_source}
          notes={b.admin_notes ?? ""}
          statuses={BOOKING_STATUSES.map((s) => ({ value: s, label: BOOKING_STATUS_LABELS[s] }))}
        />
      </section>

      <form action={remove}>
        <ConfirmButton
          message={deleteConfirmMessage("booking", b)}
          className="text-sm text-destructive hover:underline"
        >
          Delete this booking
        </ConfirmButton>
      </form>
    </div>
  );
}
