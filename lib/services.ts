/**
 * Content for the individual service landing pages (/services/<slug>).
 *
 * Everything here is drawn from information the owner has already published
 * or verified (the existing /services page and the verified FAQ answers).
 * Deliberately NOT included anywhere: prices, package inclusions beyond the
 * existing service lists, cancellation/refund terms, availability guarantees,
 * durations for non-bridal services, or trial terms for non-bridal services.
 */

export type ServiceSlug =
  | "bridal-makeup-chennai"
  | "reception-makeup-chennai"
  | "engagement-makeup-chennai"
  | "party-makeup-chennai"
  | "hairstyling-chennai"
  | "saree-draping-chennai";

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceStep {
  title: string;
  text: string;
}

export interface ServiceContent {
  slug: ServiceSlug;
  /** Short name used in cards, breadcrumbs and links. */
  name: string;
  /** Page title WITHOUT the brand suffix (the root title template adds it). */
  title: string;
  /**
   * Optional search-result title (WITHOUT the brand suffix). Used only for the
   * page <title>/social title; `title` stays the Service schema name and the
   * label used in related-service cards.
   */
  metaTitle?: string;
  description: string;
  h1: string;
  eyebrow: string;
  /** Short hero paragraph. */
  lead: string;
  /** One line for the directory card. */
  cardSummary: string;
  /** Gallery category (as stored in gallery_items.category) for this service. */
  galleryCategory: string;
  /** Local fallback photo, used only if the gallery has no matching item. */
  fallbackImage: { src: string; alt: string } | null;
  introHeading: string;
  intro: string[];
  occasionsHeading: string;
  occasions: string[];
  includedHeading: string;
  included: string[];
  approachHeading: string;
  approachIntro: string;
  approach: ServiceStep[];
  areaNote: string;
  faqs: ServiceFaq[];
  related: ServiceSlug[];
  /** Pre-filled WhatsApp opening message (brand name only). */
  whatsappMessage: string;
  schemaServiceType: string;
  schemaDescription: string;
}

// ── Verified answers, reused word-for-word wherever they apply ──────────────
const RESPONSE_24H =
  "We respond to enquiries within 24 hours. The quickest way to reach us is WhatsApp, or you can send a booking request or use the contact form.";
const DEPOSIT =
  "An advance deposit is required to confirm your booking. If you need to cancel or reschedule, please let us know as early as possible so we can talk through the options.";
const AREAS =
  "We work on location in Chennai and across Tamil Nadu, and in Bangalore, Tirupati and other locations within about 400 km of Chennai. We come to your venue, hotel or home — we do not operate from physical branches.";

export const SERVICE_AREAS = [
  "Chennai",
  "Across Tamil Nadu",
  "Bangalore",
  "Tirupati",
  "Other locations within about 400 km of Chennai",
] as const;

export const SERVICES: ServiceContent[] = [
  // ── 1. Bridal ────────────────────────────────────────────────────────────
  {
    slug: "bridal-makeup-chennai",
    name: "Bridal Makeup",
    title: "Bridal Makeup Artist in Chennai",
    description:
      "Bridal makeup in Chennai by Artistry by Mridhula: HD, glossy and airbrush finishes, hairstyling and saree draping, with a trial at no extra charge.",
    h1: "Bridal Makeup Artist in Chennai",
    eyebrow: "Bridal Makeup",
    lead: "Your wedding look, planned with you from the first conversation — makeup, hair and saree draping handled together, on location at your venue.",
    cardSummary:
      "A complete bridal look — makeup, hairstyling and saree draping, with a trial at no additional charge.",
    galleryCategory: "Wedding",
    fallbackImage: {
      src: "/assets/gallery-1.jpeg",
      alt: "South Indian bridal makeup by Artistry by Mridhula in Chennai",
    },
    introHeading: "Bridal makeup designed around you",
    intro: [
      "A wedding is photographed, filmed and remembered, so the bridal look has to feel like you — only more radiant. Bridal makeup with Artistry by Mridhula starts with a conversation about your skin, your outfit and the way you want to feel on the day, and the look is built from there rather than from a fixed template.",
      "Bridal looks cover both traditional South Indian weddings and more contemporary styles. Makeup, hairstyling and saree draping can be planned as one coordinated look, so the base, the hair, the jewellery and the drape all work together.",
    ],
    occasionsHeading: "Weddings and bridal occasions",
    occasions: [
      "Wedding ceremonies, including traditional South Indian weddings",
      "Contemporary and modern bridal looks",
      "Wedding receptions — see our reception makeup for an evening look",
    ],
    includedHeading: "What bridal makeup includes",
    included: [
      "A personal consultation before your wedding",
      "A bridal makeup trial at no additional charge",
      "HD, glossy and airbrush makeup options",
      "Professional products from MAC, PAC, Estée Lauder, NARS and other professional-grade brands",
      "Premium lashes and contact lens assistance",
      "Customised hairstyling and expert saree draping",
      "On-location service at your preferred venue",
    ],
    approachHeading: "How we plan your bridal look",
    approachIntro:
      "Every bride has a different skin type, outfit and idea of what feels like her. The process is built to learn those things first.",
    approach: [
      {
        title: "Consultation",
        text: "A call to understand your vision, skin type and outfit, so the look is chosen for you rather than copied from a template.",
      },
      {
        title: "Bridal trial",
        text: "Bridal makeup trials are available without any additional charge. Please contact us to arrange a convenient date.",
      },
      {
        title: "Wedding day",
        text: "We arrive at your venue for skin preparation, base and the full look, with hairstyling and saree draping coordinated alongside.",
      },
      {
        title: "Final check",
        text: "A last review, photographs, and touch-up guidance for the rest of the day.",
      },
    ],
    areaNote:
      "Bridal bookings are taken for weddings in Chennai and well beyond it.",
    faqs: [
      {
        q: "Is there an extra charge for a bridal makeup trial?",
        a: "Bridal makeup trials are available without any additional charge. Please contact us to arrange a convenient date.",
      },
      {
        q: "How long does a full bridal makeover take?",
        a: "A full bridal makeover normally takes approximately 3 hours, covering hairstyling, makeup, and saree draping from start to finish.",
      },
      {
        q: "Which makeup finishes do you offer for brides?",
        a: "HD, glossy and airbrush finishes are available. During your consultation we talk through your skin type and outfit to decide which suits you best.",
      },
      {
        q: "Can hairstyling and saree draping be done together with bridal makeup?",
        a: "Yes. Customised hairstyling and expert saree draping can be planned together with your makeup so the whole look is coordinated. Mention it when you enquire.",
      },
      {
        q: "How do I confirm my bridal booking?",
        a: DEPOSIT,
      },
      {
        q: "Do you travel outside Chennai for weddings?",
        a: AREAS,
      },
    ],
    related: [
      "reception-makeup-chennai",
      "hairstyling-chennai",
      "saree-draping-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about bridal makeup with Artistry by Mridhula.",
    schemaServiceType: "Bridal makeup",
    schemaDescription:
      "Bridal makeup in Chennai with HD, glossy and airbrush options, coordinated hairstyling and saree draping, a trial available at no additional charge, and on-location service.",
  },

  // ── 2. Reception ─────────────────────────────────────────────────────────
  {
    slug: "reception-makeup-chennai",
    name: "Reception Makeup",
    title: "Reception Makeup in Chennai",
    description:
      "Reception makeup in Chennai by Artistry by Mridhula: bolder evening looks with smoky eyes, defined lips or a shimmer finish, plus hairstyling, on location.",
    h1: "Reception Makeup in Chennai",
    eyebrow: "Reception Makeup",
    lead: "An evening look with more drama than the ceremony — designed for event lighting and flash photography, with hairstyling to match.",
    cardSummary:
      "Bolder, evening-ready looks designed for event lighting and photography.",
    galleryCategory: "Reception",
    fallbackImage: {
      src: "/assets/gallery-2.png",
      alt: "Reception makeup with a smoky eye and nude lip by Artistry by Mridhula in Chennai",
    },
    introHeading: "A different look for a different evening",
    intro: [
      "The reception is a different occasion from the wedding ceremony. The lighting is warmer and more theatrical, the outfit is often different, and there is room for a bolder look. Reception makeup is planned for that setting rather than being a repeat of the morning's look.",
      "Depending on what you prefer, the look can lean towards sultry smoky eyes, a defined lip or a glamorous shimmer finish. We choose the direction with you after seeing your outfit and jewellery.",
    ],
    occasionsHeading: "Evenings this look suits",
    occasions: [
      "Wedding receptions",
      "Evening celebrations held indoors",
      "Events with indoor and event lighting, where photographs are taken",
    ],
    includedHeading: "What reception makeup includes",
    included: [
      "A dramatic, evening-appropriate look",
      "Long-wear formulas",
      "Lenses and lashes",
      "A look designed for event and indoor lighting",
      "Personalised hairstyling",
      "On-location service",
    ],
    approachHeading: "How we plan a reception look",
    approachIntro:
      "The brief is short but specific: your outfit, your jewellery and the mood you want for the evening.",
    approach: [
      {
        title: "Brief",
        text: "A short consultation on your outfit, jewellery and the vibe you want for the evening.",
      },
      {
        title: "Skin and base",
        text: "Skin preparation and a full base application suited to your skin and the venue's lighting.",
      },
      {
        title: "Eyes, cheeks and lips",
        text: "The statement features of the look — eyes, cheeks and lips — applied and set.",
      },
      {
        title: "Final styling",
        text: "Hairstyling to match, photographs, and touch-up guidance.",
      },
    ],
    areaNote:
      "Reception bookings are taken in Chennai and across the wider service area.",
    faqs: [
      {
        q: "How is reception makeup different from bridal makeup?",
        a: "Reception looks are usually bolder and more dramatic than a ceremony look — for example smoky eyes, defined lips or a shimmer finish — and are designed for evening and indoor event lighting.",
      },
      {
        q: "Can I choose between a subtle and a dramatic reception look?",
        a: "Yes. The look is customised in your consultation, based on your outfit, jewellery and how bold you want to go.",
      },
      {
        q: "Is hairstyling available with reception makeup?",
        a: "Yes. Personalised hairstyling is offered alongside reception makeup so the hair and makeup suit each other and your outfit.",
      },
      {
        q: "Can the wedding and reception looks be planned together?",
        a: "Please mention it when you enquire and we will talk through the options for both occasions.",
      },
      {
        q: "How do I confirm a reception booking?",
        a: DEPOSIT,
      },
      {
        q: "How quickly will you reply to my enquiry?",
        a: RESPONSE_24H,
      },
    ],
    related: [
      "bridal-makeup-chennai",
      "hairstyling-chennai",
      "party-makeup-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about reception makeup with Artistry by Mridhula.",
    schemaServiceType: "Reception makeup",
    schemaDescription:
      "Reception makeup in Chennai: bolder evening looks designed for event lighting and photography, with personalised hairstyling and on-location service.",
  },

  // ── 3. Engagement ────────────────────────────────────────────────────────
  {
    slug: "engagement-makeup-chennai",
    name: "Engagement Makeup",
    title: "Engagement Makeup in Chennai",
    description:
      "Engagement makeup in Chennai by Artistry by Mridhula: soft or full glam with a dewy, luminous finish, tailored hairstyling and saree draping, on location.",
    h1: "Engagement Makeup in Chennai",
    eyebrow: "Engagement Makeup",
    lead: "Soft, romantic and effortlessly radiant — a look that photographs beautifully and feels comfortable through a long ceremony.",
    cardSummary:
      "Soft or full glam with a dewy, luminous finish for your engagement ceremony.",
    galleryCategory: "Engagement",
    fallbackImage: {
      src: "/assets/gallery-3.png",
      alt: "Engagement makeup with dewy skin and a rose lip by Artistry by Mridhula in Chennai",
    },
    introHeading: "Glowing skin and timeless elegance",
    intro: [
      "An engagement is often the first big occasion you are photographed as a couple, and the makeup is about glowing skin and elegance rather than heavy drama. The finish is dewy and luminous, and the look is designed to feel comfortable through a ceremony that can run long.",
      "You can choose a soft look or a fuller glam depending on your outfit, the setting and your own taste. Hairstyling and saree draping can be tailored to the same look.",
    ],
    occasionsHeading: "Occasions for an engagement look",
    occasions: [
      "Engagement ceremonies",
      "Ring-exchange and betrothal functions",
    ],
    includedHeading: "What engagement makeup includes",
    included: [
      "Soft glam or full glam options",
      "A dewy, luminous skin finish",
      "Nails and lashes, optional",
      "A look designed to be comfortable through long ceremonies",
      "Tailored hairstyling and saree draping",
      "On-location service",
    ],
    approachHeading: "How we plan an engagement look",
    approachIntro:
      "The planning is light and quick, built around your outfit colour and the setting.",
    approach: [
      {
        title: "Quick consultation",
        text: "We talk through your outfit colour and the setting of the ceremony.",
      },
      {
        title: "Skin and base",
        text: "Skin preparation and a hydrating base application for a luminous finish.",
      },
      {
        title: "Soft colour",
        text: "A soft eye, blush and lip application, or fuller glam if you prefer.",
      },
      {
        title: "Finishing",
        text: "Final photographs and setting spray, with hairstyling and draping if you have chosen them.",
      },
    ],
    areaNote:
      "Engagement bookings are taken in Chennai and across the wider service area.",
    faqs: [
      {
        q: "Can I choose soft glam or full glam for my engagement?",
        a: "Yes. Both are offered, and we help you decide in a short consultation based on your outfit, the venue and your preference.",
      },
      {
        q: "What kind of finish do engagement looks have?",
        a: "Engagement makeup is built around a dewy, luminous skin finish, with soft eyes, blush and lips unless you prefer a fuller look.",
      },
      {
        q: "Are lashes and nails included?",
        a: "Nails and lashes are optional extras for engagement makeup — tell us if you would like them when you enquire.",
      },
      {
        q: "Can hairstyling and saree draping be arranged with the makeup?",
        a: "Yes. Tailored hairstyling and saree draping are available alongside engagement makeup.",
      },
      {
        q: "How do I confirm an engagement booking?",
        a: DEPOSIT,
      },
      {
        q: "Will you come to my venue?",
        a: AREAS,
      },
    ],
    related: [
      "bridal-makeup-chennai",
      "saree-draping-chennai",
      "hairstyling-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about engagement makeup with Artistry by Mridhula.",
    schemaServiceType: "Engagement makeup",
    schemaDescription:
      "Engagement makeup in Chennai: soft or full glam with a dewy, luminous finish, tailored hairstyling and saree draping, and on-location service.",
  },

  // ── 4. Party ─────────────────────────────────────────────────────────────
  {
    slug: "party-makeup-chennai",
    name: "Party Makeup",
    title: "Party Makeup Artist in Chennai",
    description:
      "Party makeup in Chennai by Artistry by Mridhula for sangeet, mehendi, family functions and birthdays: festive looks with hairstyling, on location.",
    h1: "Party Makeup Artist in Chennai",
    eyebrow: "Party Makeup",
    lead: "Festive, fun and personal — makeup for sangeets, mehendis, family functions and birthdays, with a little extra sparkle if you want it.",
    cardSummary:
      "Festive looks for sangeets, mehendis, family functions and birthdays.",
    galleryCategory: "Party",
    fallbackImage: {
      src: "/assets/gallery-2.png",
      alt: "Makeup look by Artistry by Mridhula in Chennai",
    },
    introHeading: "Makeup with personality",
    intro: [
      "Not every occasion needs a bridal look. Party makeup is about the occasion, your outfit and your personality — it can be fresh and festive for a family function or full-on glam for a celebration.",
      "Because the range of occasions is wide, the starting point is a quick brief: what the event is, what you are wearing, and how you like to look. The look is chosen from there.",
    ],
    occasionsHeading: "Occasions for party makeup",
    occasions: [
      "Sangeet nights",
      "Mehendi functions",
      "Family functions and festive gatherings",
      "Birthday celebrations",
    ],
    includedHeading: "What party makeup includes",
    included: [
      "Festive and fun looks",
      "A wide range of styles, from fresh to full glam",
      "Lenses and lashes, optional",
      "Hairstyling of your choice",
      "On-location service",
    ],
    approachHeading: "How party makeup is planned",
    approachIntro:
      "The process is deliberately simple so that it suits smaller occasions as well as big ones.",
    approach: [
      {
        title: "Quick brief",
        text: "You tell us about the occasion and what you are wearing.",
      },
      {
        title: "Look and application",
        text: "Base and look application in the style you choose, from fresh and festive to glam.",
      },
      {
        title: "Final review",
        text: "A final review and setting before you head out.",
      },
    ],
    areaNote:
      "Party makeup bookings are taken in Chennai and across the wider service area.",
    faqs: [
      {
        q: "Which occasions is party makeup for?",
        a: "Sangeets, mehendis, family functions and birthday celebrations are the most common, but if you have another occasion in mind just ask.",
      },
      {
        q: "Can I get a subtle look instead of full glam?",
        a: "Yes. Looks range from fresh and festive to full-on glam, and we agree the style with you before we begin.",
      },
      {
        q: "Is hairstyling available too?",
        a: "Yes. You can choose a hairstyle to go with your makeup.",
      },
      {
        q: "Are lashes and lenses available?",
        a: "They are optional for party makeup — let us know when you enquire if you would like them.",
      },
      {
        q: "How do I confirm a booking?",
        a: DEPOSIT,
      },
      {
        q: "How quickly will you reply to my enquiry?",
        a: RESPONSE_24H,
      },
    ],
    related: [
      "reception-makeup-chennai",
      "hairstyling-chennai",
      "saree-draping-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about party makeup with Artistry by Mridhula.",
    schemaServiceType: "Party makeup",
    schemaDescription:
      "Party makeup in Chennai for sangeet, mehendi, family functions and birthdays, with optional lashes and lenses, hairstyling of your choice and on-location service.",
  },

  // ── 5. Hairstyling ───────────────────────────────────────────────────────
  {
    slug: "hairstyling-chennai",
    name: "Hairstyling",
    title: "Hairstyling Services in Chennai",
    metaTitle: "Bridal Hairstyling in Chennai",
    description:
      "Bridal and occasion hairstyling in Chennai: jasmine braids, chignons and waterfall curls for all hair types. On location, with or without makeup.",
    h1: "Bridal & Occasion Hairstyling in Chennai",
    eyebrow: "Hairstyling",
    lead: "From traditional pleated braids with jasmine to sleek chignons and waterfall curls — hair styled to suit your outfit, your headwear and your face.",
    cardSummary:
      "Traditional braids, sleek chignons and modern curls for all hair types.",
    galleryCategory: "Hairstyle",
    fallbackImage: {
      src: "/assets/gallery-4.png",
      alt: "Bridal updo with fresh jasmine flowers and gold pins by Artistry by Mridhula in Chennai",
    },
    introHeading: "Hair that completes the look",
    intro: [
      "Hair frames everything else in a bridal or festive look, and it has to work with the headwear, jewellery and flowers you are wearing. Hairstyling is offered on its own or together with makeup, so you can book just the hair if that is what you need.",
      "Styles range from traditional pleated braids adorned with jasmine to contemporary waterfall curls and sleek chignons. The style is chosen to complement your face shape, outfit and headwear.",
    ],
    occasionsHeading: "When hairstyling is booked",
    occasions: [
      "Bridal hairstyling for weddings and receptions",
      "Engagement ceremonies",
      "Sangeet, mehendi and family functions",
      "Alongside makeup or on its own",
    ],
    includedHeading: "What hairstyling includes",
    included: [
      "Styling for all hair types — straight, wavy and curly",
      "Traditional and contemporary styles",
      "Placement of flowers, accessories and jewellery",
      "Heat protection products used",
      "Available on its own or as part of a package",
      "On-location service",
    ],
    approachHeading: "How we plan a hairstyle",
    approachIntro:
      "Hair planning starts with the things the style has to work with: the outfit, the headwear and your hair itself.",
    approach: [
      {
        title: "Consultation",
        text: "We discuss the style you want and any headwear you will be wearing.",
      },
      {
        title: "Preparation",
        text: "The hair is prepared first, with a blow-dry if needed.",
      },
      {
        title: "Styling",
        text: "The style is created and finished with the appropriate finishing products.",
      },
      {
        title: "Accessories and flowers",
        text: "Flowers, accessories and jewellery are placed to complete the look.",
      },
    ],
    areaNote:
      "Hairstyling bookings are taken in Chennai and across the wider service area.",
    faqs: [
      {
        q: "Can I book hairstyling without makeup?",
        a: "Yes. Hairstyling is available as a standalone service or as part of a package with makeup.",
      },
      {
        q: "Which hair types do you work with?",
        a: "All hair types — straight, wavy and curly.",
      },
      {
        q: "Can you style hair with jasmine and other flowers?",
        a: "Yes. Traditional braids adorned with jasmine are one of the styles offered, and flowers, accessories and jewellery are placed as part of the styling.",
      },
      {
        q: "Do you offer modern styles as well as traditional ones?",
        a: "Yes — alongside traditional braids we style contemporary waterfall curls and sleek chignons.",
      },
      {
        q: "How do I confirm a hairstyling booking?",
        a: DEPOSIT,
      },
      {
        q: "Do you come to the venue?",
        a: AREAS,
      },
    ],
    related: [
      "bridal-makeup-chennai",
      "saree-draping-chennai",
      "engagement-makeup-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about hairstyling with Artistry by Mridhula.",
    schemaServiceType: "Hairstyling",
    schemaDescription:
      "Bridal and occasion hairstyling in Chennai for all hair types, from traditional jasmine braids to chignons and waterfall curls, available standalone or with makeup.",
  },

  // ── 6. Saree draping ─────────────────────────────────────────────────────
  {
    slug: "saree-draping-chennai",
    name: "Saree Draping",
    title: "Saree Draping Service in Chennai",
    metaTitle: "Bridal Saree Draping in Chennai",
    description:
      "Bridal saree draping in Chennai: Madisar, Pattu saree, Koora Pudavai, Lehenga and more, with pleating and pinning. On location, with or without makeup.",
    h1: "Bridal Saree Draping in Chennai",
    eyebrow: "Saree Draping",
    lead: "Traditional South Indian drapes — Madisar, Pattu saree, Koora Pudavai and more — pleated, pinned and finished for your occasion.",
    cardSummary:
      "Madisar, Pattu, Koora Pudavai, Lehenga and other traditional drapes.",
    galleryCategory: "Saree Draping",
    fallbackImage: {
      src: "/assets/gallery-5.png",
      alt: "Kanjivaram saree in the Madisar draping style by Artistry by Mridhula in Chennai",
    },
    introHeading: "A drape chosen for the occasion",
    intro: [
      "A saree is the centrepiece of a South Indian bridal outfit, and how it is draped changes the whole silhouette. Saree draping is offered as a standalone service or combined with makeup and hairstyling, so the look is finished in one visit.",
      "The drape is chosen to suit your wedding style and the saree itself. Several traditional styles are offered, and pleating and pinning are done carefully so you can move through the ceremony comfortably.",
    ],
    occasionsHeading: "Where saree draping is booked",
    occasions: [
      "Weddings, with a traditional bridal drape",
      "Engagement ceremonies",
      "Receptions and festive functions",
      "Alongside bridal makeup and hairstyling",
    ],
    includedHeading: "Draping styles and what is included",
    included: [
      "Madisar",
      "Bridal Pattu Saree",
      "Koora Pudavai",
      "Lehenga Drape",
      "Can Can Drape",
      "Nattu Pura Saree",
      "Pre-pleating",
      "Petticoat pinning and blouse adjustment",
      "Pleat pressing, if required",
      "Standalone, or combined with makeup and hairstyling",
    ],
    approachHeading: "How the draping is done",
    approachIntro:
      "Draping is methodical: the saree and blouse are checked first, and each stage is finished before the next begins.",
    approach: [
      {
        title: "Inspection and preparation",
        text: "The saree and blouse are inspected and prepared.",
      },
      {
        title: "Petticoat pinning",
        text: "The petticoat is pinned and aligned as the foundation of the drape.",
      },
      {
        title: "Pallu and pleats",
        text: "The pallu is draped and the pleats set in the chosen style.",
      },
      {
        title: "Final comfort check",
        text: "A final tuck, pin and comfort check before you step out.",
      },
    ],
    areaNote:
      "Saree draping bookings are taken in Chennai and across the wider service area.",
    faqs: [
      {
        q: "Which saree draping styles do you offer?",
        a: "Madisar, Bridal Pattu Saree, Koora Pudavai, Lehenga Drape, Can Can Drape and Nattu Pura Saree, along with pre-pleating.",
      },
      {
        q: "Can I book saree draping on its own?",
        a: "Yes. It is offered as a standalone service or combined with makeup and hairstyling.",
      },
      {
        q: "Do you help with the blouse and petticoat?",
        a: "Petticoat pinning and blouse adjustment are part of the service, and pleats are pressed if required.",
      },
      {
        q: "Can the drape be matched with my hairstyle and makeup?",
        a: "Yes. Booking draping with makeup and hairstyling lets us plan the whole look together.",
      },
      {
        q: "How do I confirm a booking?",
        a: DEPOSIT,
      },
      {
        q: "How quickly will you reply to my enquiry?",
        a: RESPONSE_24H,
      },
    ],
    related: [
      "bridal-makeup-chennai",
      "hairstyling-chennai",
      "engagement-makeup-chennai",
    ],
    whatsappMessage:
      "Hi, I would like to enquire about saree draping with Artistry by Mridhula.",
    schemaServiceType: "Saree draping",
    schemaDescription:
      "Traditional South Indian saree draping in Chennai, including Madisar, Pattu saree, Koora Pudavai, Lehenga and Can Can drapes, available standalone or with makeup.",
  },
];

export const SERVICE_SLUGS = SERVICES.map((s) => s.slug);

export function getService(slug: string): ServiceContent | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function servicePath(slug: ServiceSlug): string {
  return `/services/${slug}`;
}
