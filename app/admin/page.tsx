import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatIST } from "@/lib/leads";
import { ContactStatusBadge, BookingStatusBadge } from "@/components/admin/leads/LeadBadge";

type Count = number | null; // null = query failed (shown as "—", never a fake 0)

async function countOf(
  q: PromiseLike<{ count: number | null; error: unknown }>,
): Promise<Count> {
  try {
    const { count, error } = await q;
    return error ? null : (count ?? 0);
  } catch {
    return null;
  }
}

async function getLeadMetrics() {
  const supabase = createSupabaseServerClient();
  const head = { count: "exact", head: true } as const;
  const c = (status?: string) => {
    const q = supabase.from("contact_messages").select("id", head);
    return countOf(status ? q.eq("status", status) : q);
  };
  const b = (status?: string) => {
    const q = supabase.from("bookings").select("id", head);
    return countOf(status ? q.eq("status", status) : q);
  };
  const [total, fresh, contacted, followUp, converted, bTotal, pending, confirmed, recentC, recentB] =
    await Promise.all([
      c(), c("new"), c("contacted"), c("follow_up"), c("converted"),
      b(), b("pending"), b("confirmed"),
      supabase
        .from("contact_messages")
        .select("id, name, service, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("bookings")
        .select("id, name, event_type, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
  return {
    contacts: { total, new: fresh, contacted, follow_up: followUp, converted },
    bookings: { total: bTotal, pending, confirmed },
    recentContacts: recentC.error ? null : (recentC.data ?? []),
    recentBookings: recentB.error ? null : (recentB.data ?? []),
  };
}

async function getStats() {
  const supabase = createSupabaseServerClient();
  const [blogs, gallery, products, bookings, messages] = await Promise.all([
    supabase.from("blogs").select("id", { count: "exact", head: true }),
    supabase.from("gallery_items").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("bookings").select("id", { count: "exact", head: true }),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }),
  ]);
  return {
    blogs: blogs.count ?? 0,
    gallery: gallery.count ?? 0,
    products: products.count ?? 0,
    bookings: bookings.count ?? 0,
    messages: messages.count ?? 0,
  };
}

export default async function AdminDashboard() {
  let stats = { blogs: 0, gallery: 0, products: 0, bookings: 0, messages: 0 };
  try {
    stats = await getStats();
  } catch {
    // Supabase not available
  }

  let leads: Awaited<ReturnType<typeof getLeadMetrics>> | null = null;
  try {
    leads = await getLeadMetrics();
  } catch {
    // leave null → "—"
  }
  const n = (v: Count | undefined) => (v === null || v === undefined ? "—" : v);

  const cards = [
    { label: "Blog Posts", value: stats.blogs, href: "/admin/blogs", action: "Manage Blogs" },
    { label: "Gallery Items", value: stats.gallery, href: "/admin/gallery", action: "Manage Gallery" },
    { label: "Products", value: stats.products, href: "/admin/products", action: "Manage Products" },
    { label: "Bookings", value: stats.bookings, href: "/admin/bookings", action: "View Bookings" },
    { label: "Enquiries", value: stats.messages, href: "/admin/messages", action: "View Messages" },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your content and enquiries
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
          >
            <div className="font-serif text-4xl font-semibold text-primary">
              {card.value}
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {card.label}
            </div>
            <div className="mt-3 text-xs text-muted-foreground group-hover:text-primary">
              {card.action} &rarr;
            </div>
          </Link>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="font-semibold text-foreground">Lead overview</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[
            { label: "Enquiries (total)", v: leads?.contacts.total, href: "/admin/messages" },
            { label: "New", v: leads?.contacts.new, href: "/admin/messages?status=new" },
            { label: "Contacted", v: leads?.contacts.contacted, href: "/admin/messages?status=contacted" },
            { label: "Follow-up", v: leads?.contacts.follow_up, href: "/admin/messages?status=follow_up" },
            { label: "Converted", v: leads?.contacts.converted, href: "/admin/messages?status=converted" },
            { label: "Bookings (total)", v: leads?.bookings.total, href: "/admin/bookings" },
            { label: "Pending bookings", v: leads?.bookings.pending, href: "/admin/bookings?status=pending" },
            { label: "Confirmed bookings", v: leads?.bookings.confirmed, href: "/admin/bookings?status=confirmed" },
          ].map((m) => (
            <Link
              key={m.label}
              href={m.href}
              className="rounded-xl border border-border bg-card p-4 hover:shadow-md"
            >
              <div className="font-serif text-2xl font-semibold text-primary">{n(m.v)}</div>
              <div className="mt-1 text-xs text-muted-foreground">{m.label}</div>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Recent enquiries</h3>
            {leads?.recentContacts == null ? (
              <p className="text-sm text-muted-foreground">Could not load.</p>
            ) : leads.recentContacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No enquiries yet.</p>
            ) : (
              <ul className="space-y-3">
                {leads.recentContacts.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <Link href={`/admin/messages/${r.id}`} className="font-medium text-foreground hover:text-primary">
                        {r.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {r.service ?? "Enquiry"} · {formatIST(r.created_at)}
                      </p>
                    </div>
                    <ContactStatusBadge status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Recent bookings</h3>
            {leads?.recentBookings == null ? (
              <p className="text-sm text-muted-foreground">Could not load.</p>
            ) : leads.recentBookings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            ) : (
              <ul className="space-y-3">
                {leads.recentBookings.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <Link href={`/admin/bookings/${r.id}`} className="font-medium text-foreground hover:text-primary">
                        {r.name}
                      </Link>
                      <p className="truncate text-xs capitalize text-muted-foreground">
                        {r.event_type ?? "Booking"} · {formatIST(r.created_at)}
                      </p>
                    </div>
                    <BookingStatusBadge status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/blogs/new"
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            + New Blog Post
          </Link>
          <Link
            href="/admin/gallery"
            className="rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            + Upload Gallery Image
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            + Add Product
          </Link>
        </div>
      </div>
    </div>
  );
}
