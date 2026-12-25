/**
 * Build and serve the site on this computer with draft privacy pages:
 *
 *   npm run preview:policy -- <folder with <name>/privacy.json and <name>/privacy-choices.json> [port]
 *
 * The drafts stay where they are: they are not copied into this repository. The build goes to
 * its own folder (.next-policy-preview, ignored by Git), and the server listens on this
 * computer only. A hosted build refuses the setting this uses (src/lib/documents.ts).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const [dir, port = "3100"] = process.argv.slice(2);
if (!dir || !existsSync(dir)) {
  console.error("Usage: npm run preview:policy -- <drafts folder> [port]");
  process.exit(2);
}
const env = {
  ...process.env,
  POLICY_PREVIEW_DIR: resolve(dir),
  // The contact route needs a key to be built. No message can be sent with this one.
  RESEND_API_KEY: "re_local_preview",
};
const next = (...args) =>
  spawnSync(process.execPath, ["node_modules/next/dist/bin/next", ...args], {
    env,
    stdio: "inherit",
  }).status;

// Next adds the preview's folder to tsconfig.json; the file is put back as it was.
const tsconfig = readFileSync("tsconfig.json", "utf8");
const built = next("build") === 0;
writeFileSync("tsconfig.json", tsconfig);
if (!built) process.exit(1);
process.exit(next("start", "--hostname", "127.0.0.1", "--port", port) ?? 1);
