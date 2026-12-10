// Site-wide links and contact details. Change them here only.

/** Steven Davison's Microsoft Bookings page (same as the 365SAMPulse landing page).
 *  `?anonymous` lets visitors book as a guest: never drop it. Link out, never embed. */
export const BOOKINGS_URL =
  'https://outlook.office.com/bookwithme/user/818960d84834420eaa6246afeb96cfe4@appstrato.com?anonymous&ep=signature';

export const CONTACT_EMAIL = 'contact@appstrato.com';

/** 365SAMPulse product site (trial, sign-in). Stays separate from this site. */
export const PRODUCT_URL = 'https://www.sampulse365.com';

/** 365SAMPulse product tour (video, poster, chapter thumbnails), hosted on the product site so
 *  there is one copy to maintain. No crossorigin on the <video>: plain src plays and seeks cross-origin.
 *  A future Content-Security-Policy must allow media-src and img-src https://www.sampulse365.com. */
export const TOUR_URL = `${PRODUCT_URL}/tour`;

/** 365SAMPulse on the Microsoft Marketplace (copied from the app's src/config/marketplace.ts). */
export const MARKETPLACE_URL =
  'https://marketplace.microsoft.com/en-us/product/appstratolimited1740411476044.365sampulse?tab=Overview';

export const LINKEDIN_COMPANY_URL = 'https://uk.linkedin.com/company/appstrato';
export const LINKEDIN_STEVEN_URL = 'https://uk.linkedin.com/in/davisonsteven';
