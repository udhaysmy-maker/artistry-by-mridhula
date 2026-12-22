"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin/auth";
import {
  NOTES_MAX,
  isBookingStatus,
  isLeadSource,
  isUuid,
  type LeadFormState,
} from "@/lib/leads";

export async function updateBookingStatus(
  id: string,
  status: string,
): Promise<void> {
  await requireAdmin();
  if (!isUuid(id) || !isBookingStatus(status)) return;
  const supabase = createSupabaseServerClient();
  await supabase
    .from("bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin");
}

export async function deleteBooking(id: string): Promise<void> {
  await requireAdmin();
  if (!isUuid(id)) return;
  const supabase = createSupabaseServerClient();
  await supabase.from("bookings").delete().eq("id", id);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

/** Updates status, lead source and internal notes of one booking. */
export async function saveBookingLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  await requireAdmin();

  const id = formData.get("id");
  const status = formData.get("status");
  const source = formData.get("lead_source");
  const notesRaw = formData.get("admin_notes");

  if (!isUuid(id)) return { error: "Invalid booking.", success: false };
  if (!isBookingStatus(status))
    return { error: "Choose a valid status.", success: false };
  if (!isLeadSource(source))
    return { error: "Choose a valid lead source.", success: false };
  if (notesRaw !== null && typeof notesRaw !== "string")
    return { error: "Invalid notes.", success: false };
  const notes = (notesRaw ?? "").replace(/\r\n/g, "\n").trim();
  if (notes.length > NOTES_MAX)
    return {
      error: `Notes must be ${NOTES_MAX} characters or fewer.`,
      success: false,
    };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({
      status,
      lead_source: source,
      admin_notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("[admin] saveBookingLead failed:", error.code);
    return { error: "Could not save changes. Please try again.", success: false };
  }
  if (!data || data.length === 0)
    return { error: "This booking no longer exists.", success: false };

  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin");
  return { error: null, success: true };
}
