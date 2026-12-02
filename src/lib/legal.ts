/** Single source for legal/company facts used by footer, policies, consent. */
export const COMPANY = {
  name: "Rascal Dev Labs LLC",
  url: "https://rascaldevlabs.com",
  contactUrl: "https://rascaldevlabs.com/contact",
  country: "United States",
  /** State of organization; governs the Terms of Service. */
  state: "Georgia",
} as const;

/**
 * Version of Terms + Privacy a user agrees to at sign-up; stored on the page
 * as `consent.version`. Bump it (and LEGAL_UPDATED) when the texts change.
 */
export const TERMS_VERSION = "2026-12-01";
export const LEGAL_UPDATED = "December 1, 2026";

/** Minimum age to create an account (COPPA; GDPR allows up to 16). */
export const MIN_AGE = 16;
