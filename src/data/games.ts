import { checkGames } from "@/lib/game-rules";
import { isPublic } from "@/lib/platforms";
import type { Game } from "@/types/games";

/**
 * Every game on the site. A record here is all a game needs: the homepage card, /games,
 * /games/<slug>, support and the privacy routes are built from it. See docs/games.md.
 */
const records: Game[] = [
  {
    slug: "flak-tide",
    title: "Flak Tide: Naval Air Defense",
    shortTitle: "Flak Tide",
    summary:
      "Take command of a destroyer’s turret. Track incoming aircraft, shoot falling supply crates and time your upgrades to survive the next wave. Earn Naval Credits and stock your arsenal between runs.",
    platforms: {
      android: { state: "coming-soon", inPolicy: true },
      // Internal until its own release work confirms it. Nothing on the site says so.
      ios: { state: "planned", inPolicy: false },
    },
    monetization: "Free with ads",
    // Approved gameplay captures go here. Until then the pages are text only.
    media: [],
    help: [
      {
        topic: "Playing the game",
        text: "If the joystick is on the wrong side or hard to see, change its position and opacity in Settings. For anything else, describe what you were trying to do.",
      },
      {
        topic: "Lost progress",
        text: "Naval Credits, items, records and settings are saved only on your device. Uninstalling the game, clearing its storage or changing devices can erase them. Support has no copy and can’t restore them. If your device’s backup was on, your Naval Credits, items and records may return when you reinstall the game, but this isn’t certain. Your settings won’t.",
      },
      {
        topic: "Ads and continuing a run",
        text: "The video that continues a run is offered after your first defeat, when one is available. It needs an internet connection, and you have to watch it to the end. If you did and the run didn’t continue, say what you saw and roughly when. The game also works without ads, for example when you are offline.",
      },
      {
        topic: "Suggestions",
        text: "Ideas for the game are welcome at the same address.",
      },
    ],
    policy: "flak-tide",
  },
];

checkGames(records);

/** Games with public pages, in display order. */
export const games: readonly Game[] = records.filter(isPublic);

export const findGame = (slug: string): Game | undefined =>
  games.find((g) => g.slug === slug);
