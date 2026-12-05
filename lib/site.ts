/**
 * VERIFY: booking link. The live site's form (app.funnels.co.in) no longer resolves in DNS.
 * Paste the replacement booking URL here (Calendly, Cal.com, a new form…).
 * Until then every booking action lands on the footer's close.
 */
export const BOOKING_URL = "";
export const BOOKING_HREF = BOOKING_URL || "#book";

export const VIMEO = { sample: "1010611107" } as const;

/** Header and footer navigation (DESIGN.md › Navigation), in page order so the scroll-spy only ever moves forward. */
export const NAV = [
  { id: "top", label: "What we do" },
  { id: "proof", label: "Clients" },
  { id: "who", label: "Who it's for" },
  { id: "faq", label: "FAQ" },
] as const;
