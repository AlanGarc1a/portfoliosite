/**
 * What a production build must not contain, checked after `npm run build`:
 * a draft, an ad unit or app ID, a key, a preview setting, or a word about iOS while no game
 * is public there; and that app-ads.txt, when there is one, is a file AdMob can read.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { sellerProblems } from "./app-ads.mjs";

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
      )
    : [];

const problems = [];
if (!existsSync(".next/BUILD_ID")) problems.push("no build in .next");
// What visitors can be sent: pages, their data, scripts and public files.
const served = [
  ...walk(".next/server/app").filter((f) => /\.(html|rsc|body|meta)$/.test(f)),
  ...walk(".next/static"),
  ...walk("public"),
];
const NEVER = [
  [/Draft for review on this computer only/, "a draft policy"],
  [/set on approval/, "a policy without dates"],
  [/ca-app-pub-\d/, "an ad ID"],
  [/POLICY_PREVIEW_DIR/, "the preview setting"],
  [/RESEND_API_KEY|\bre_[A-Za-z0-9]{8,}_/, "a mail key"],
];
for (const f of served) {
  if (!/\.(html|rsc|body|meta|js|css|txt|json|xml)$/.test(f)) continue;
  const text = readFileSync(f, "utf8");
  for (const [re, what] of NEVER)
    if (re.test(text)) problems.push(`${f}: ${what}`);
}
const iosPublic = /ios:\s*\{\s*state:\s*"(coming-soon|released)"/.test(
  readFileSync("src/data/games.ts", "utf8"),
);
if (!iosPublic)
  for (const f of served.filter((x) => x.startsWith(join(".next", "server"))))
    if (
      /\biOS\b|\biPadOS\b|\biPhone\b|\biPad\b|App Store|apps\.apple|TestFlight/.test(
        readFileSync(f, "utf8"),
      )
    )
      problems.push(`${f}: mentions Apple's platforms`);
if (existsSync("public/app-ads.txt"))
  problems.push(
    ...sellerProblems(readFileSync("public/app-ads.txt")).map(
      (p) => `public/app-ads.txt: ${p}`,
    ),
  );

if (problems.length) {
  console.error(`Public build check failed:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.info(
  `OK: ${served.length} public files, no drafts, ad IDs, keys or unannounced platforms; app-ads.txt ${
    existsSync("public/app-ads.txt") ? "valid" : "not present"
  }`,
);
