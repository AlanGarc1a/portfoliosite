import type { Game, PlatformId, PlatformRecord } from "@/types/games";

export const PLATFORMS = {
  android: {
    name: "Android",
    store: "Google Play",
    button: "Get it on Google Play",
    host: "play.google.com",
    version: "Android version",
  },
  ios: {
    name: "iPhone and iPad",
    store: "App Store",
    button: "Download on the App Store",
    host: "apps.apple.com",
    version: "iOS or iPadOS version",
  },
} as const satisfies Record<PlatformId, unknown>;

export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];

const STATE = { "coming-soon": "Coming soon", released: "Out now" } as const;

type PublicPlatform = PlatformRecord & {
  id: PlatformId;
  state: keyof typeof STATE;
};

/** The platforms the site may mention. */
export const publicPlatforms = (
  game: Pick<Game, "platforms">,
): PublicPlatform[] =>
  PLATFORM_IDS.flatMap((id) => {
    const p = game.platforms[id];
    return p && p.state !== "planned" ? [{ ...p, id, state: p.state }] : [];
  });

/** A game has public pages as soon as one of its platforms is public. */
export const isPublic = (game: Pick<Game, "platforms">) =>
  publicPlatforms(game).length > 0;

/** Verified listings of released platforms, each with its own store. */
export const storeButtons = (game: Pick<Game, "platforms">) =>
  publicPlatforms(game).flatMap((p) =>
    p.state === "released" && p.store
      ? [{ id: p.id, label: PLATFORMS[p.id].button, url: p.store.url }]
      : [],
  );

/** "Android · Coming soon", or one part for each platform when they differ. */
export function availability(game: Pick<Game, "platforms">): string[] {
  const list = publicPlatforms(game);
  if (new Set(list.map((p) => p.state)).size === 1)
    return [
      list.map((p) => PLATFORMS[p.id].name).join(", "),
      STATE[list[0].state],
    ];
  return list.map((p) => `${PLATFORMS[p.id].name}: ${STATE[p.state]}`);
}
