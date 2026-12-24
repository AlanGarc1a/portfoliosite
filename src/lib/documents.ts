import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { SUPPORT_EMAIL } from "@/data/site";
import {
  KINDS,
  needsItsPages,
  publishProblems,
  shapeProblems,
} from "@/lib/document-rules";
import type { DocumentKind, Game, PrivacyDocument } from "@/types/games";

const PUBLISHED = join(process.cwd(), "content", "policies");

/**
 * A game's privacy policy or privacy choices page, or null while it has none. They are read
 * when the site is built.
 *
 * content/policies holds published ones only: a file there that is not approved, dated,
 * reviewed for each platform and finished stops the build, so a draft cannot reach the
 * site by being committed. The two pages link to each other, so they are published together.
 *
 * The live site's build stops while a game's pages are missing (the owner's decision: the
 * website and the privacy pages go out together). The deployment that is up stays up.
 *
 * Drafts are previewed from a folder outside the repository (`npm run preview:policy`),
 * which sets POLICY_PREVIEW_DIR for a local build in its own folder. A hosted build refuses
 * that setting.
 */
export function loadDocument(
  game: Game,
  kind: DocumentKind,
): PrivacyDocument | null {
  if (!game.policy) return null;
  const preview = process.env.POLICY_PREVIEW_DIR;
  if (preview && (process.env.VERCEL || process.env.CI))
    throw new Error("POLICY_PREVIEW_DIR is for a local preview only.");
  const folder = join(preview ? resolve(preview) : PUBLISHED, game.policy);
  const files = Object.keys(KINDS).map((k) => join(folder, `${k}.json`));
  const present = files.filter((f) => existsSync(f));
  if (present.length === 0) {
    if (
      process.env.VERCEL &&
      process.env.VERCEL_ENV !== "preview" &&
      needsItsPages(game)
    )
      throw new Error(
        `${game.title}: its privacy pages are not in content/policies/${game.policy}. The live site is not published without them (npm run publish:policy).`,
      );
    return null;
  }
  if (present.length !== files.length)
    throw new Error(`${folder}: the policy and the choices page go together`);

  const file = join(folder, `${kind}.json`);
  const doc = JSON.parse(readFileSync(file, "utf8")) as PrivacyDocument;
  const problems = preview
    ? shapeProblems(doc, kind, game)
    : publishProblems(doc, kind, game, SUPPORT_EMAIL);
  if (problems.length)
    throw new Error(
      `${file} cannot be ${preview ? "previewed" : "published"}:\n  ${problems.join("\n  ")}`,
    );
  return doc;
}
