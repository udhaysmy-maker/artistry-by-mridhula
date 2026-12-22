import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CSV_BOM, csvRow } from "@/lib/csv";
import {
  BOOKING_STATUS_LABELS,
  CONTACT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  EXPORT_MAX_ROWS,
  LEAD_SOURCE_LABELS,
  buildBookingQuery,
  buildContactQuery,
  formatIST,
  istDateStamp,
  parseBookingParams,
  parseContactParams,
  type BookingStatus,
  type ContactStatus,
  type LeadSource,
} from "@/lib/leads";

export const dynamic = "force-dynamic";

const CHUNK = 1000;

const headers = {
  "Content-Type": "text/csv; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

/**
 * Admin-only CSV export. Deliberately omits customer messages, notes,
 * venue and any auth information.
 */
export async function GET(
  request: Request,
  ctx: { params: Promise<{ type: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type } = await ctx.params;
  if (type !== "contacts" && type !== "bookings") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const supabase = createSupabaseServerClient();
  let out = CSV_BOM;

  try {
    if (type === "contacts") {
      const p = parseContactParams(sp);
      out += csvRow([
        "Name", "Phone", "Email", "Event date", "Service", "Status", "Lead source", "Created (IST)",
      ]);
      for (let from = 0; from < EXPORT_MAX_ROWS; from += CHUNK) {
        const { data, error } = await buildContactQuery(supabase, p).range(from, from + CHUNK - 1);
        if (error) throw error;
        for (const r of data ?? []) {
          out += csvRow([
            r.name, r.phone, r.email, r.event_date, r.service,
            CONTACT_STATUS_LABELS[r.status as ContactStatus] ?? r.status,
            LEAD_SOURCE_LABELS[r.lead_source as LeadSource] ?? r.lead_source,
            formatIST(r.created_at),
          ]);
        }
        if (!data || data.length < CHUNK) break;
      }
    } else {
      const p = parseBookingParams(sp);
      out += csvRow([
        "Name", "Phone", "Event date", "Service / event type", "Status", "Lead source", "Created (IST)",
      ]);
      for (let from = 0; from < EXPORT_MAX_ROWS; from += CHUNK) {
        const { data, error } = await buildBookingQuery(supabase, p).range(from, from + CHUNK - 1);
        if (error) throw error;
        for (const r of data ?? []) {
          out += csvRow([
            r.name, r.phone, r.event_date,
            r.event_type ? (EVENT_TYPE_LABELS[r.event_type] ?? r.event_type) : "",
            BOOKING_STATUS_LABELS[r.status as BookingStatus] ?? r.status,
            LEAD_SOURCE_LABELS[r.lead_source as LeadSource] ?? r.lead_source,
            formatIST(r.created_at),
          ]);
        }
        if (!data || data.length < CHUNK) break;
      }
    }
  } catch (err) {
    console.error("[admin] export failed:", (err as { code?: string })?.code);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }

  return new NextResponse(out, {
    headers: {
      ...headers,
      "Content-Disposition": `attachment; filename="${type}-${istDateStamp()}.csv"`,
    },
  });
}
