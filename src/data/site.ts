/** The public address of this site. Canonical URLs are built from it. */
export const SITE_URL = "https://www.alanxgarcia.dev";

/** The one support address for every game. */
export const SUPPORT_EMAIL = "alangarcia2096@gmail.com";

/** A mailto link with an encoded subject. */
export const mailto = (subject: string) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
