export type PlatformId = "android" | "ios";

/**
 * Where a game stands on one platform. "planned" is internal: nothing on the site mentions
 * the platform until it is "coming-soon" or "released".
 */
export type PlatformState = "planned" | "coming-soon" | "released";

export type StoreListing = {
  url: string;
  /** The day someone opened the public listing at this address (YYYY-MM-DD). */
  verifiedOn: string;
};

export type PlatformRecord = {
  state: PlatformState;
  /** Shown only for a released platform. Without it there is no button. */
  store?: StoreListing;
  /** The game's privacy pages describe this platform. Their own scope must say the same. */
  inPolicy: boolean;
};

export type GameMedia = {
  /** Under /games/<slug>/ in public. */
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** A topic on the support page. */
export type HelpTopic = { topic: string; text: string };

export type Game = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  /** Each platform stands on its own: one never changes what is shown for the other. */
  platforms: Partial<Record<PlatformId, PlatformRecord>>;
  monetization: string;
  media: GameMedia[];
  help: HelpTopic[];
  /** The folder of its privacy pages in content/policies. One policy for every platform. */
  policy?: string;
};

export type DocumentKind = "privacy" | "privacy-choices";

export type DocumentBlock =
  | { type: "p"; text: string }
  | { type: "warning"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  /** The support address, in a box that one click selects. */
  | { type: "email" };

export type DocumentSection = {
  id: string;
  heading: string;
  /** Only for this platform. Refused unless the document's scope has it. */
  platform?: PlatformId;
  blocks: DocumentBlock[];
};

/** One platform a document covers, and when its text was checked against that build. */
export type DocumentScope = {
  platform: PlatformId;
  versions: string;
  reviewedOn: string | null;
};

/** A game's privacy policy, or its page of privacy choices. */
export type PrivacyDocument = {
  kind: DocumentKind;
  /** The slug of the one game it is for. */
  game: string;
  title: string;
  status: "draft" | "approved";
  version: string;
  effectiveDate: string | null;
  revisedDate: string | null;
  approval: { by: string; date: string } | null;
  scope: DocumentScope[];
  intro: string[];
  sections: DocumentSection[];
};
