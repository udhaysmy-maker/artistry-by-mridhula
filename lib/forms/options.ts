/** Shared option lists — used by the forms (client) and the API routes (server). */

export const CONTACT_SERVICES = [
  "Bridal Makeup",
  "Reception Makeup",
  "Engagement Makeup",
  "Party Makeup",
  "Hairstyling",
  "Saree Draping",
  "Photoshoot Makeup",
  "Other",
] as const;

export const BOOKING_EVENT_TYPES = [
  { value: "bridal", label: "Bridal" },
  { value: "engagement", label: "Engagement" },
  { value: "reception", label: "Reception" },
  { value: "party", label: "Party / Festive" },
  { value: "sangeet", label: "Sangeet / Mehendi" },
  { value: "editorial", label: "Editorial / Photoshoot" },
  { value: "other", label: "Other" },
] as const;

/** Name of the hidden honeypot input (deliberately not a guessable "website"/"url"). */
export const HONEYPOT_FIELD = "hp_extra_info";
