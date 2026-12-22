import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  CONTACT_STATUSES,
  CONTACT_STATUS_LABELS,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  PAGE_SIZE,
  buildContactQuery,
  deleteConfirmMessage,
  filtersToQuery,
  formatIST,
  parseContactParams,
} from "@/lib/leads";
import { ContactStatusBadge, SourceBadge } from "@/components/admin/leads/LeadBadge";
import { Pagination } from "@/components/admin/leads/Pagination";
import { ConfirmButton } from "@/components/admin/leads/ConfirmButton";
import { deleteMessage } from "./actions";

export const metadata = { title: "Enquiries" };

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const input =
  "rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export default async function AdminMessagesPage({ searchParams }: Props) {
  const p = parseContactParams(await searchParams);
  const supabase = createSupabaseServerClient();

  const offset = (p.page - 1) * PAGE_SIZE;
  const { data: rows, count, error } = await buildContactQuery(supabase, p).range(
    offset,
    offset + PAGE_SIZE - 1,
  );

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // PostgREST answers an out-of-range offset with an error (416), so a stale
  // or hand-edited ?page= lands here: send the admin back to page 1.
  if (p.page > 1 && (error || p.page > totalPages)) {
    const q = filtersToQuery(p);
    redirect(`/admin/messages${q ? `?${q}` : ""}`);
  }

  const query = filtersToQuery(p);
  const filtered = Boolean(p.q || p.status || p.source || p.from || p.to);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Enquiries
        </h1>
        <a
          href={`/api/admin/export/contacts${query ? `?${query}` : ""}`}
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
          placeholder="Search name, email or phone…"
          aria-label="Search"
          className={`${input} sm:col-span-2`}
        />
        <select name="status" defaultValue={p.status ?? ""} aria-label="Status" className={input}>
          <option value="">All statuses</option>
          {CONTACT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {CONTACT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select name="source" defaultValue={p.source ?? ""} aria-label="Lead source" className={input}>
          <option value="">All sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {LEAD_SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          From
          <input type="date" name="from" defaultValue={p.from} className={`${input} flex-1`} />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          To
          <input type="date" name="to" defaultValue={p.to} className={`${input} flex-1`} />
        </label>
        <select name="sort" defaultValue={p.sort} aria-label="Sort" className={input}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            Apply
          </button>
          {filtered && (
            <Link
              href="/admin/messages"
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              Clear
            </Link>
          )}
        </div>
        <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">
          Dates are submission dates in India time (IST).
        </p>
      </form>

      {error ? (
        <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
          Could not load enquiries. Please refresh, or check that the lead-management database migration has been run.
        </p>
      ) : !rows || rows.length === 0 ? (
        <p className="rounded-2xl border border-border p-8 text-center text-muted-foreground">
          {filtered ? "No enquiries match your filters." : "No enquiries yet."}
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-border bg-card p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/messages/${r.id}`}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {r.name}
                      </Link>
                      <ContactStatusBadge status={r.status} />
                      <SourceBadge source={r.lead_source} />
                    </div>
                    <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <a href={`tel:${r.phone}`} className="hover:text-primary">
                        {r.phone}
                      </a>
                      {r.email && (
                        <a href={`mailto:${r.email}`} className="break-all hover:text-primary">
                          {r.email}
                        </a>
                      )}
                    </p>
                    {(r.service || r.event_date) && (
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {r.service}
                        {r.service && r.event_date && " · "}
                        {r.event_date && `Event: ${r.event_date}`}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-xs text-muted-foreground">
                      {formatIST(r.created_at)}
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/messages/${r.id}`}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        View
                      </Link>
                      <form action={deleteMessage.bind(null, r.id)}>
                        <ConfirmButton
                          message={deleteConfirmMessage("enquiry", r)}
                          className="text-xs text-destructive hover:underline"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={p.page}
            totalPages={totalPages}
            total={total}
            pageSize={PAGE_SIZE}
            basePath="/admin/messages"
            query={query}
          />
        </>
      )}
    </div>
  );
}
