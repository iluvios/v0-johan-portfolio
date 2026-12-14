// Single source for public contact details used across both sites.
export const CONTACT_EMAIL = "contact@asjohan.com";
export const AGENCY_EMAIL =
  process.env.NEXT_PUBLIC_AGENCY_EMAIL || "contact@energymedia.com.co";
export const LINKEDIN_URL = "https://linkedin.com/in/johanalvarez";


// Optional contact methods. The plan opens a draft at /contact. The booking
// and WhatsApp links are available there when configured (country code + digits).
export const AGENCY_BOOKING_URL = process.env.NEXT_PUBLIC_AGENCY_BOOKING_URL || "";
export const AGENCY_WHATSAPP = (process.env.NEXT_PUBLIC_AGENCY_WHATSAPP || "").replace(/\D/g, "");
export const AGENCY_CTA_HREF = AGENCY_BOOKING_URL || "/contact";
