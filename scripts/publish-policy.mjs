/**
 * Put the approved privacy pages where the site publishes them, on the day it is deployed:
 *
 *   npm run publish:policy -- <folder with <name>/privacy.json and <name>/privacy-choices.json>
 *                             --approved=YYYY-MM-DD --reviewed=YYYY-MM-DD
 *
 * --approved: the day the owner approved the final texts. --reviewed: the day they were
 * checked against the build that ships. The effective and revision dates of both pages are
 * today, the day of publication. The words are copied as they are. It commits and deploys
 * nothing, and never writes over pages that are published.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const stop = (why) => {
  console.error(why);
  process.exit(1);
};
const [dir] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flag = (name) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

const two = (n) => String(n).padStart(2, "0");
const now = new Date();
const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
const day = (name) => {
  const v = flag(name) ?? "";
  const real =
    /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00Z`));
  if (!real || v > today)
    stop(`--${name}=YYYY-MM-DD is needed, today or earlier.`);
  return v;
};
if (!dir || !existsSync(dir))
  stop("Usage: npm run publish:policy -- <folder> --approved=… --reviewed=…");
const approved = day("approved");
const reviewed = day("reviewed");

const KINDS = ["privacy", "privacy-choices"];
const names = readdirSync(dir).filter((n) =>
  KINDS.every((k) => existsSync(join(dir, n, `${k}.json`))),
);
if (names.length === 0) stop(`No pair of privacy pages in ${dir}.`);
for (const name of names)
  if (existsSync(join("content", "policies", name)))
    stop(`content/policies/${name} is there already. Nothing was written.`);

for (const name of names) {
  const to = join("content", "policies", name);
  mkdirSync(to, { recursive: true });
  for (const kind of KINDS) {
    const page = JSON.parse(
      readFileSync(join(dir, name, `${kind}.json`), "utf8"),
    );
    page.status = "approved";
    page.effectiveDate = today;
    page.revisedDate = today;
    page.approval = { by: "Alan Garcia", date: approved };
    for (const s of page.scope) s.reviewedOn = reviewed;
    writeFileSync(
      join(to, `${kind}.json`),
      `${JSON.stringify(page, null, 2)}\n`,
    );
  }
  console.info(`content/policies/${name}: both pages, effective ${today}.`);
}
console.info(
  "Next: npm run build && npm run check:public. The build checks both pages.",
);
