import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { BOOKING_EVENT_TYPES } from "@/lib/forms/options";
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  PAGE_SIZE,
  buildBookingQuery,
  deleteConfirmMessage,
  filtersToQuery,
  formatIST,
  formatPlainDate,
  parseBookingParams,
} from "@/lib/leads";
import { BookingStatusBadge, SourceBadge } from "@/components/admin/leads/LeadBadge";
import { Pagination } from "@/components/admin/leads/Pagination";
import { ConfirmButton } from "@/components/admin/leads/ConfirmButton";
import { updateBookingStatus, deleteBooking } from "./actions";

export const metadata = { title: "Bookings" };

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const input =
  "rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export default async function AdminBookingsPage({ searchParams }: Props) {
  const p = parseBookingParams(await searchParams);
  const supabase = createSupabaseServerClient();

  const offset = (p.page - 1) * PAGE_SIZE;
  const { data: rows, count, error } = await buildBookingQuery(supabase, p).range(
    offset,
    offset + PAGE_SIZE - 1,
  );

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // PostgREST answers an out-of-range offset with an error (416), so a stale
  // or hand-edited ?page= lands here: send the admin back to page 1.
  if (p.page > 1 && (error || p.page > totalPages)) {
    const q = filtersToQuery(p);
    redirect(`/admin/bookings${q ? `?${q}` : ""}`);
  }

  const query = filtersToQuery(p);
  const filtered = Boolean(
    p.q || p.status || p.source || p.eventType || p.eventFrom || p.eventTo,
  );

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Bookings
        </h1>
        <a
          href={`/api/admin/export/bookings${query ? `?${query}` : ""}`}
          className="rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
        >
          Export CSV{filtered ? " (filtered)" : ""}
        </a>
      </div>

      <form
        method="GET"
        className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          name="q"
          defaultValue={p.q}
          maxLength={100}
          placeholder="Search name or phone…"
          aria-label="Search"
          className={`${input} sm:col-span-2`}
        />
        <select name="status" defaultValue={p.status ?? ""} aria-label="Status" className={input}>
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {BOOKING_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select name="event_type" defaultValue={p.eventType ?? ""} aria-label="Event type" className={input}>
          <option value="">All event types</option>
          {BOOKING_EVENT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Event from
          <input type="date" name="event_from" defaultValue={p.eventFrom} className={`${input} flex-1`} />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Event to
          <input type="date" name="event_to" defaultValue={p.eventTo} className={`${input} flex-1`} />
        </label>
        <select name="source" defaultValue={p.source ?? ""} aria-label="Lead source" className={input}>
          <option value="">All sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {LEAD_SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={p.sort} aria-label="Sort" className={input}>
          <option value="newest">Newest enquiry first</option>
          <option value="oldest">Oldest enquiry first</option>
          <option value="event_soon">Event date: earliest first</option>
          <option value="event_late">Event date: latest first</option>
        </select>
        <div className="flex gap-2 lg:col-span-4">
          <button
            type="submit"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            Apply
          </button>
          {filtered && (
            <Link
              href="/admin/bookings"
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      {error ? (
        <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
          Could not load bookings. Please refresh, or check that the lead-management database migration has been run.
        </p>
      ) : !rows || rows.length === 0 ? (
        <p className="rounded-2xl border border-border p-8 text-center text-muted-foreground">
          {filtered ? "No bookings match your filters." : "No bookings yet."}
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {rows.map((b) => (
              <li key={b.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {b.name}
                      </Link>
                      <BookingStatusBadge status={b.status} />
                      <SourceBadge source={b.lead_source} />
                      {b.event_type && (
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-foreground">
                          {EVENT_TYPE_LABELS[b.event_type] ?? b.event_type}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <a href={`tel:${b.phone}`} className="hover:text-primary">
                        {b.phone}
                      </a>
                    </p>
                    <p className="text-sm">
                      <span className="font-medium text-foreground">Event:</span>{" "}
                      {formatPlainDate(b.event_date)}
                      {b.location && (
                        <span className="text-muted-foreground"> · {b.location}</span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-xs text-muted-foreground">
                      Enquired {formatIST(b.created_at)}
                    </span>
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  {BOOKING_STATUSES.map((s) =>
                    s !== b.status ? (
                      <form key={s} action={updateBookingStatus.bind(null, b.id, s)}>
                        <button
                          type="submit"
                          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary"
                        >
                          Mark {s}
                        </button>
                      </form>
                    ) : null,
                  )}
                  <form action={deleteBooking.bind(null, b.id)}>
                    <ConfirmButton
                      message={deleteConfirmMessage("booking", b)}
                      className="rounded-lg px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10"
                    >
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={p.page}
            totalPages={totalPages}
            total={total}
            pageSize={PAGE_SIZE}
            basePath="/admin/bookings"
            query={query}
          />
        </>
      )}
    </div>
  );
}
