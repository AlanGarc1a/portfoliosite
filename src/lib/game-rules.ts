import type { Game } from "@/types/games";
// The extension lets Node's own test runner load this file as it is.
import { PLATFORMS, PLATFORM_IDS } from "./platforms.ts";

/** Paths under /games that are pages of their own. */
export const RESERVED_SLUGS: readonly string[] = ["support"];

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** What is wrong with these records. Empty when they can be published. */
export function gameProblems(games: readonly Game[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const g of games) {
    const say = (what: string) => out.push(`${g.slug || "(no slug)"}: ${what}`);
    if (!SLUG.test(g.slug)) say("the slug must be lowercase words and hyphens");
    if (RESERVED_SLUGS.includes(g.slug)) say("this slug is reserved");
    if (seen.has(g.slug)) say("another game has this slug");
    seen.add(g.slug);
    if (!g.title.trim() || !g.shortTitle.trim() || !g.summary.trim())
      say("title, shortTitle and summary are required");
    if (Object.keys(g.platforms).length === 0)
      say("name at least one platform");
    for (const m of g.media) {
      if (!m.src.startsWith(`/games/${g.slug}/`))
        say(`${m.src} is not in public/games/${g.slug}`);
      if (!(m.width > 0) || !(m.height > 0)) say(`${m.src} needs its size`);
      if (!m.alt.trim()) say(`${m.src} needs alt text`);
    }
    for (const id of PLATFORM_IDS) {
      const p = g.platforms[id];
      if (!p) continue;
      const { name, store, host } = PLATFORMS[id];
      if (p.store) {
        const url = URL.canParse(p.store.url) ? new URL(p.store.url) : null;
        if (url?.protocol !== "https:" || url.host !== host)
          say(`${p.store.url} is not a page of ${host}`);
        if (!DAY.test(p.store.verifiedOn))
          say(`the ${store} link has not been verified`);
        if (p.state !== "released")
          say(`has a ${store} link but is not released for ${name}`);
      }
      if (p.state === "released" && (!g.policy || !p.inPolicy))
        say(`released for ${name} without a privacy policy that covers it`);
    }
  }
  return out;
}

/** Stop the build rather than publish a broken record. */
export function checkGames(games: readonly Game[]): void {
  const problems = gameProblems(games);
  if (problems.length)
    throw new Error(`src/data/games.ts:\n  ${problems.join("\n  ")}`);
}
