# Games

`/games`, `/games/<slug>`, `/games/<slug>/privacy`, `/games/<slug>/privacy-choices` and
`/games/support` are built from data. Adding a game, a platform or a policy touches no route
or component.

## Add a game

1. Add a record to `src/data/games.ts`. With a second game the homepage and `/games` switch
   from one wide card to a grid, and support lists both.
2. Put approved captures in `public/games/<slug>/` and list them in `media` with their real
   width and height and alt text. With none, the pages are text only.
3. Write its `help` topics for the support page.
4. Add its privacy pages (below) before any platform is `released`; the build refuses a
   released platform whose policy does not cover it.

`support` is reserved. Duplicate and malformed slugs stop the build.

## Platforms

Each platform has its own `state`, and changing one changes nothing for the other:

| `state` | On the site |
|---|---|
| `planned` | Nothing. A game with only planned platforms has no page at all (404) |
| `coming-soon` | The platform's name and "Coming soon" |
| `released` | "Out now", and a store button if there is a `store` link |

Add a `store` link only after opening the public listing, with the day you did
(`verifiedOn`). Without one there is no button. The record is readable in this public
repository whatever its state.

`inPolicy` says that the game's privacy pages describe the platform. It must match the
`scope` of both pages, so a platform cannot be added to one and forgotten in the other. One
policy address serves every platform.

## Publish the privacy pages

Drafts never go in this repository: it is public. Keep them elsewhere and preview them on
your own computer, from a folder that holds `<name>/privacy.json` and
`<name>/privacy-choices.json` (`<name>` is the game's `policy`):

    npm run preview:policy -- <that folder>     # http://127.0.0.1:3100

To publish, on the day the site is deployed:

    npm run publish:policy -- <that folder> --approved=<day> --reviewed=<day>

It copies the two files to `content/policies/<name>/` with `status: "approved"`, the approval,
**today as the effective and revision date of both**, and `reviewedOn` for each platform: the
day the text was checked against the build that ships. The words are not touched. If the
deployment slips to another day, delete the copies and run it again.

**The site and the privacy pages go out together:** a production build on Vercel stops while a
visible game's pages are missing, and the site that is up stays up. The pages and the links to them appear with the next build, together. The
addresses never change: later revisions edit the same files, with a new version and
revision date.

A section with a `platform` is refused until the scope has that platform. Text may contain
`[label](https://…)`, `[label](mailto:…)` and `[label](/path)` links. Blocks are `p`, `list`,
`steps`, `warning` and `email` (the support address).

## Checks

    npm run lint
    npm test                 # includes: the contact form logs nothing a visitor wrote
    npm run build
    npm run check:public     # no draft, ad ID, key or unannounced platform; app-ads.txt readable
