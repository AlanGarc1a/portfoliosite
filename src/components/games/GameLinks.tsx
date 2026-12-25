import Link from "next/link";
import { loadDocument } from "@/lib/documents";
import { KINDS } from "@/lib/document-rules";
import type { DocumentKind, Game } from "@/types/games";

type GameLinksProps = { game: Game; support?: boolean };

/** A game's support and privacy pages, each only once it exists. */
const GameLinks = ({ game, support = false }: GameLinksProps) => {
  const links = (Object.keys(KINDS) as DocumentKind[])
    .filter((kind) => loadDocument(game, kind))
    .map((kind) => ({
      href: `/games/${game.slug}/${kind}`,
      label: KINDS[kind],
    }));
  if (support) links.unshift({ href: "/games/support", label: "Support" });
  if (links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-8 gap-y-1" role="list">
      {links.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            className="inline-block py-2 text-blue underline underline-offset-4"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default GameLinks;
