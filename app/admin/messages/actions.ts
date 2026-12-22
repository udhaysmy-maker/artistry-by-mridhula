"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin/auth";
import {
  NOTES_MAX,
  isContactStatus,
  isLeadSource,
  isUuid,
  type LeadFormState,
} from "@/lib/leads";

export async function deleteMessage(id: string): Promise<void> {
  await requireAdmin();
  if (!isUuid(id)) return;
  const supabase = createSupabaseServerClient();
  await supabase.from("contact_messages").delete().eq("id", id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/** Updates status, lead source and internal notes of one contact enquiry. */
export async function saveContactLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  await requireAdmin();

  const id = formData.get("id");
  const status = formData.get("status");
  const source = formData.get("lead_source");
  const notesRaw = formData.get("admin_notes");

  if (!isUuid(id)) return { error: "Invalid enquiry.", success: false };
  if (!isContactStatus(status))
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
    .from("contact_messages")
    .update({
      status,
      lead_source: source,
      admin_notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("[admin] saveContactLead failed:", error.code);
    return { error: "Could not save changes. Please try again.", success: false };
  }
  if (!data || data.length === 0)
    return { error: "This enquiry no longer exists.", success: false };

  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
  revalidatePath("/admin");
  return { error: null, success: true };
}
