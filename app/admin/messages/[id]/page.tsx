import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  CONTACT_STATUSES,
  CONTACT_STATUS_LABELS,
  deleteConfirmMessage,
  formatIST,
  isUuid,
} from "@/lib/leads";
import { ContactStatusBadge, SourceBadge } from "@/components/admin/leads/LeadBadge";
import { LeadManageForm } from "@/components/admin/leads/LeadManageForm";
import { ConfirmButton } from "@/components/admin/leads/ConfirmButton";
import { deleteMessage } from "../actions";

export const metadata = { title: "Enquiry" };

export default async function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = createSupabaseServerClient();
  const { data: r, error } = await supabase
    .from("contact_messages")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="max-w-3xl space-y-4">
        <Link href="/admin/messages" className="text-sm text-primary hover:underline">
          &larr; All enquiries
        </Link>
        <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Could not load this enquiry. Please refresh and try again.
        </p>
      </div>
    );
  }
  if (!r) notFound();

  async function remove() {
    "use server";
    await deleteMessage(id);
    redirect("/admin/messages");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/messages" className="text-sm text-primary hover:underline">
        &larr; All enquiries
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-semibold text-foreground">{r.name}</h1>
        <ContactStatusBadge status={r.status} />
        <SourceBadge source={r.lead_source} />
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5 text-sm">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Phone</dt>
            <dd><a href={`tel:${r.phone}`} className="text-primary hover:underline">{r.phone}</a></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Email</dt>
            <dd><a href={`mailto:${r.email}`} className="break-all text-primary hover:underline">{r.email}</a></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Service</dt>
            <dd>{r.service ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Event date</dt>
            <dd>{r.event_date ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Received</dt>
            <dd>{formatIST(r.created_at)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Last updated</dt>
            <dd>{r.updated_at ? formatIST(r.updated_at) : "—"}</dd>
          </div>
        </dl>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Customer message</p>
          <p className="mt-1 whitespace-pre-wrap text-foreground/90">{r.message}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 font-semibold text-foreground">Manage lead</h2>
        <LeadManageForm
          kind="contact"
          id={r.id}
          status={r.status}
          source={r.lead_source}
          notes={r.admin_notes ?? ""}
          statuses={CONTACT_STATUSES.map((s) => ({ value: s, label: CONTACT_STATUS_LABELS[s] }))}
        />
      </section>

      <form action={remove}>
        <ConfirmButton
          message={deleteConfirmMessage("enquiry", r)}
          className="text-sm text-destructive hover:underline"
        >
          Delete this enquiry
        </ConfirmButton>
      </form>
    </div>
  );
}
