import type { DocumentKind, Game, PrivacyDocument } from "@/types/games";
import { PLATFORM_IDS } from "./platforms.ts";

export const KINDS: Record<DocumentKind, string> = {
  privacy: "Privacy Policy",
  "privacy-choices": "Privacy Choices",
};

/** [label](address) inside a text: https, mailto or a path on this site. */
export const LINK =
  /\[([^\]]+)\]\((https:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g;

/** Words that mean a text is not finished. */
const UNFINISHED =
  /\[\[|\]\]|\bTODO\b|\bTBD\b|\bTBC\b|\bDRAFT\b|\bplaceholder\b|\bunverified\b/i;

const isDay = (v: string | null | undefined): boolean => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};

const documentText = (d: PrivacyDocument): string[] => [
  d.title,
  ...d.intro,
  ...d.sections.flatMap((s) => [
    s.heading,
    ...s.blocks.flatMap((b) =>
      b.type === "email" ? [] : "items" in b ? b.items : [b.text],
    ),
  ]),
];

/** The rules every document keeps, a local draft included. */
export function shapeProblems(
  d: PrivacyDocument,
  kind: DocumentKind,
  game: Game,
): string[] {
  const out: string[] = [];
  if (d.kind !== kind) out.push(`it is a "${d.kind}" page, not "${kind}"`);
  if (d.game !== game.slug)
    out.push(`it is for "${d.game}", not "${game.slug}"`);
  const title = `${game.title} — ${KINDS[kind]}`;
  if (d.title !== title) out.push(`the title must be "${title}"`);
  if (d.sections.length === 0) out.push("it has no sections");
  const ids = d.sections.map((s) => s.id);
  if (new Set(ids).size !== ids.length) out.push("two sections share an id");
  const covered = d.scope.map((s) => s.platform);
  if (new Set(covered).size !== covered.length)
    out.push("its scope names a platform twice");
  // What the page covers and what the game's record says it covers are the same thing.
  for (const id of PLATFORM_IDS)
    if (covered.includes(id) !== (game.platforms[id]?.inPolicy ?? false))
      out.push(`its scope and src/data/games.ts disagree about ${id}`);
  for (const s of d.sections)
    if (s.platform && !covered.includes(s.platform))
      out.push(`"${s.heading}" is for ${s.platform}, which it does not cover`);
  for (const t of documentText(d))
    if (/\]\(/.test(t.replace(LINK, "")))
      out.push(`bad link in "${t.slice(0, 60)}…"`);
  return out;
}

/**
 * A game that visitors can see, whose record says that its privacy pages cover it, does not go
 * to the live site without them.
 */
export const needsItsPages = (game: Game): boolean =>
  Boolean(game.policy) &&
  PLATFORM_IDS.some((id) => {
    const p = game.platforms[id];
    return p !== undefined && p.inPolicy && p.state !== "planned";
  });

/** What still keeps it from being published. Empty: it may be. */
export function publishProblems(
  d: PrivacyDocument,
  kind: DocumentKind,
  game: Game,
  contact: string,
): string[] {
  const out = shapeProblems(d, kind, game);
  if (d.status !== "approved") out.push('its status is not "approved"');
  if (!d.approval?.by.trim() || !isDay(d.approval?.date))
    out.push("approval needs a name and a date");
  if (!isDay(d.effectiveDate)) out.push("it has no effective date");
  if (!isDay(d.revisedDate)) out.push("it has no revision date");
  if (!d.version.trim()) out.push("it has no version");
  if (d.scope.length === 0) out.push("it covers no platform");
  for (const s of d.scope) {
    if (!isDay(s.reviewedOn))
      out.push(`its text for ${s.platform} has not been reviewed`);
    if (!s.versions.trim()) out.push(`it names no ${s.platform} version`);
  }
  const text = documentText(d);
  if (!text.some((t) => t.includes(contact)))
    out.push(`${contact} is not in it`);
  for (const t of text)
    if (UNFINISHED.test(t)) out.push(`unfinished text: "${t.slice(0, 60)}…"`);
  return out;
}
