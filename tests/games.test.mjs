import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { sellerProblems } from "../scripts/app-ads.mjs";
import { gameProblems } from "../src/lib/game-rules.ts";
import {
  needsItsPages,
  publishProblems,
  shapeProblems,
} from "../src/lib/document-rules.ts";
import { availability, isPublic, storeButtons } from "../src/lib/platforms.ts";

const android = { state: "coming-soon", inPolicy: true };
const planned = { state: "planned", inPolicy: false };
const game = (o = {}) => ({
  slug: "sample-game",
  title: "Sample Game: The Long Name",
  shortTitle: "Sample Game",
  summary: "A sample.",
  platforms: { android, ios: planned },
  monetization: "Free",
  media: [],
  help: [],
  policy: "sample-game",
  ...o,
});
const CONTACT = "help@example.com";
const page = (o = {}) => ({
  kind: "privacy",
  game: "sample-game",
  title: "Sample Game: The Long Name — Privacy Policy",
  status: "approved",
  version: "1.0",
  effectiveDate: "2027-01-10",
  revisedDate: "2027-01-02",
  approval: { by: "Owner", date: "2027-01-02" },
  scope: [
    { platform: "android", versions: "version 1.0", reviewedOn: "2027-01-02" },
  ],
  intro: ["Hello."],
  sections: [
    {
      id: "contact",
      heading: "Contact",
      blocks: [{ type: "p", text: `[${CONTACT}](mailto:${CONTACT})` }],
    },
  ],
  ...o,
});
const says = (list, re) =>
  assert.ok(
    list.some((p) => re.test(p)),
    list.join("; ") || "no problems",
  );
const play = {
  url: "https://play.google.com/store/apps/details?id=a.b",
  verifiedOn: "2027-01-02",
};
const appStore = {
  url: "https://apps.apple.com/app/id1234567890",
  verifiedOn: "2027-06-01",
};

test("a complete record passes, and so does a second game beside it", () => {
  assert.deepEqual(gameProblems([game(), game({ slug: "second-game" })]), []);
});

test("duplicate, reserved and malformed slugs are refused", () => {
  says(gameProblems([game(), game()]), /another game has this slug/);
  says(gameProblems([game({ slug: "support" })]), /reserved/);
  for (const slug of ["", "Sample", "a b", "../x", "a--b", "-a"])
    says(gameProblems([game({ slug })]), /slug must be/);
});

test("a platform is released only with a policy that covers it", () => {
  const released = { state: "released", inPolicy: true };
  assert.deepEqual(
    gameProblems([game({ platforms: { android: released } })]),
    [],
  );
  says(
    gameProblems([
      game({ platforms: { android: released }, policy: undefined }),
    ]),
    /without a privacy policy/,
  );
  says(
    gameProblems([
      game({
        platforms: { android, ios: { state: "released", inPolicy: false } },
      }),
    ]),
    /released for iPhone and iPad without/,
  );
});

test("store links: each platform's own store, checked, and only once released", () => {
  const p = (id, store, state = "released") =>
    gameProblems([
      game({ platforms: { [id]: { state, inPolicy: true, store } } }),
    ]);
  assert.deepEqual(p("android", play), []);
  assert.deepEqual(p("ios", appStore), []);
  says(p("android", play, "coming-soon"), /not released for Android/);
  says(p("ios", play), /not a page of apps.apple.com/);
  says(p("android", appStore), /not a page of play.google.com/);
  says(p("android", { ...play, verifiedOn: "" }), /not been verified/);
});

test("a planned platform is mentioned nowhere, and a game with only that has no page", () => {
  assert.deepEqual(availability(game()), ["Android", "Coming soon"]);
  assert.deepEqual(
    storeButtons(
      game({ platforms: { android, ios: { ...planned, store: appStore } } }),
    ),
    [],
  );
  assert.equal(isPublic(game({ platforms: { ios: planned } })), false);
});

test("a missing link shows no button, released or not", () => {
  assert.deepEqual(
    storeButtons(
      game({ platforms: { android: { state: "released", inPolicy: true } } }),
    ),
    [],
  );
});

test("a synthetic App Store release changes nothing for Android", () => {
  const live = { state: "released", inPolicy: true, store: play };
  const before = game({ platforms: { android: live, ios: planned } });
  const after = game({
    platforms: {
      android: live,
      ios: { state: "released", inPolicy: true, store: appStore },
    },
  });
  assert.deepEqual(gameProblems([after]), []);
  assert.deepEqual(storeButtons(before), [
    { id: "android", label: "Get it on Google Play", url: play.url },
  ]);
  assert.deepEqual(storeButtons(after)[0], storeButtons(before)[0]);
  assert.deepEqual(storeButtons(after)[1], {
    id: "ios",
    label: "Download on the App Store",
    url: appStore.url,
  });
  assert.deepEqual(availability(after), [
    "Android, iPhone and iPad",
    "Out now",
  ]);
  assert.deepEqual(
    availability(
      game({
        platforms: {
          android: live,
          ios: { state: "coming-soon", inPolicy: true },
        },
      }),
    ),
    ["Android: Out now", "iPhone and iPad: Coming soon"],
  );
  assert.equal(after.policy, before.policy);
});

test("artwork needs its size, alt text and its own folder", () => {
  const list = gameProblems([
    game({
      media: [{ src: "/games/other/a.png", width: 0, height: 9, alt: " " }],
    }),
  ]);
  says(list, /not in public/);
  says(list, /needs its size/);
  says(list, /needs alt text/);
});

test("only an approved, dated, reviewed and finished page for this very game is published", () => {
  const p = (o) => publishProblems(page(o), "privacy", game(), CONTACT);
  assert.deepEqual(p(), []);
  says(p({ status: "draft" }), /not "approved"/);
  says(p({ approval: null }), /approval needs/);
  says(p({ effectiveDate: null }), /no effective date/);
  says(p({ effectiveDate: "2027-02-31" }), /no effective date/);
  says(p({ revisedDate: "soon" }), /no revision date/);
  says(p({ game: "flak-tide" }), /is for "flak-tide"/);
  says(p({ title: "Privacy" }), /title must be/);
  says(p({ intro: ["Kept for [[period]]."] }), /unfinished/);
  says(p({ intro: ["TBD"] }), /unfinished/);
  says(p({ intro: ["[x](javascript:alert(1))"] }), /bad link/);
  says(
    publishProblems(page(), "privacy", game(), "other@example.com"),
    /is not in it/,
  );
  says(
    publishProblems(page(), "privacy-choices", game(), CONTACT),
    /not "privacy-choices"/,
  );
});

test("a page covers exactly the platforms the record says, each one reviewed", () => {
  const both = { android, ios: { state: "coming-soon", inPolicy: true } };
  says(
    shapeProblems(page(), "privacy", game({ platforms: both })),
    /disagree about ios/,
  );
  const scope = [
    ...page().scope,
    { platform: "ios", versions: "version 1.0", reviewedOn: null },
  ];
  says(shapeProblems(page({ scope }), "privacy", game()), /disagree about ios/);
  says(
    publishProblems(
      page({ scope }),
      "privacy",
      game({ platforms: both }),
      CONTACT,
    ),
    /text for ios has not been reviewed/,
  );
  const section = {
    id: "x",
    heading: "Apple",
    platform: "ios",
    blocks: [{ type: "p", text: "Text." }],
  };
  says(
    shapeProblems(page({ sections: [section] }), "privacy", game()),
    /is for ios, which it does not cover/,
  );
  says(
    publishProblems(
      page({ scope: [] }),
      "privacy",
      game({ platforms: { ios: planned } }),
      CONTACT,
    ),
    /covers no platform/,
  );
});

test("app-ads.txt: readable sellers, no repeats, plain text with a last newline", () => {
  const f = (s) => sellerProblems(new TextEncoder().encode(s));
  const line = "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0";
  assert.deepEqual(f(`${line}\n`), []);
  says(f(line), /no newline/);
  says(f(`${line}\n${line}\n`), /repeats/);
  says(f(`\ufeff${line}\n`), /byte order mark/);
  says(f("<!DOCTYPE html>\n"), /cannot read/);
  says(
    f("google.com, ca-app-pub-1234567890123456~1, DIRECT\n"),
    /publisher ID/,
  );
  says(f("# nobody\n"), /names no seller/);
});

test("app-ads.txt: the published file is the one line the owner compared with AdMob", () => {
  const bytes = readFileSync("public/app-ads.txt");
  assert.deepEqual(sellerProblems(bytes), []);
  assert.equal(
    bytes.toString("utf8"),
    "google.com, pub-9177934628990241, DIRECT, f08c47fec0942fa0\n",
  );
});

test("a visible game that its pages cover needs them; a hidden or uncovered one does not", () => {
  assert.equal(needsItsPages(game()), true);
  assert.equal(needsItsPages(game({ policy: undefined })), false);
  assert.equal(
    needsItsPages(
      game({ platforms: { android: { ...android, inPolicy: false } } }),
    ),
    false,
  );
  assert.equal(needsItsPages(game({ platforms: { ios: planned } })), false);
});

test("publish:policy: both pages get today's date, and not a word changes", () => {
  const work = mkdtempSync(join(tmpdir(), "publish "));
  try {
    const drafts = join(work, "drafts", "sample-game");
    mkdirSync(drafts, { recursive: true });
    const draft = (kind) =>
      page({
        kind,
        status: "draft",
        approval: null,
        effectiveDate: null,
        revisedDate: null,
        scope: [{ platform: "android", versions: "1.0", reviewedOn: null }],
      });
    for (const kind of ["privacy", "privacy-choices"])
      writeFileSync(join(drafts, `${kind}.json`), JSON.stringify(draft(kind)));
    const run = (...args) =>
      spawnSync(
        process.execPath,
        [resolve("scripts/publish-policy.mjs"), join(work, "drafts"), ...args],
        { cwd: work, encoding: "utf8" },
      );
    const out = join(work, "content", "policies", "sample-game");

    for (const bad of [
      [],
      ["--approved=2026-12-24"],
      ["--approved=2026-12-24", "--reviewed=soon"],
      ["--approved=2999-01-01", "--reviewed=2026-12-25"],
    ]) {
      assert.notEqual(run(...bad).status, 0, bad.join(" "));
      assert.equal(existsSync(out), false);
    }
    const good = ["--approved=2026-12-24", "--reviewed=2026-12-24"];
    assert.equal(run(...good).status, 0);
    const d = new Date();
    const two = (n) => String(n).padStart(2, "0");
    const today = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
    for (const kind of ["privacy", "privacy-choices"]) {
      const now = JSON.parse(readFileSync(join(out, `${kind}.json`), "utf8"));
      assert.equal(now.status, "approved");
      assert.equal(now.effectiveDate, today);
      assert.equal(now.revisedDate, today);
      assert.deepEqual(now.approval, { by: "Alan Garcia", date: "2026-12-24" });
      assert.equal(now.scope[0].reviewedOn, "2026-12-24");
      const { title, intro, sections } = draft(kind);
      assert.deepEqual(
        [now.title, now.intro, now.sections],
        [title, intro, sections],
      );
    }
    // published pages are never written over
    assert.notEqual(run(...good).status, 0);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
