import Image from "next/image";
import Link from "next/link";
import GameMeta from "@/components/games/GameMeta";
import type { Game } from "@/types/games";

type GameCardProps = {
  game: Game;
  /** One wide card with its artwork beside the text, for a game shown on its own. */
  featured?: boolean;
  headingLevel?: "h2" | "h3";
};

const GameCard = ({
  game,
  featured = false,
  headingLevel: Heading = "h3",
}: GameCardProps) => {
  const art = game.media[0];
  return (
    <article
      className={`relative bg-white border border-light-blue rounded-md overflow-hidden flex flex-col h-full transition-colors hover:border-mid-blue focus-within:border-mid-blue ${
        featured && art ? "md:grid md:grid-cols-2" : ""
      }`}
    >
      {art ? (
        <Image
          src={art.src}
          width={art.width}
          height={art.height}
          alt={art.alt}
          sizes={featured ? "(min-width: 768px) 448px, 100vw" : "448px"}
          className="w-full h-auto"
        />
      ) : (
        <div className="h-1 bg-navy" />
      )}
      <div
        className={`flex flex-col gap-3 flex-1 ${featured ? "p-6 md:p-8" : "p-4"}`}
      >
        <GameMeta game={game} />
        <Heading
          className={
            featured
              ? "font-serif text-navy text-2xl font-bold leading-snug"
              : "text-navy font-semibold text-base"
          }
        >
          {/* The link covers the whole card. */}
          <Link
            href={`/games/${game.slug}`}
            className="after:absolute after:inset-0"
          >
            {game.title}
          </Link>
        </Heading>
        <p
          className={`text-muted-gray leading-relaxed flex-1 ${featured ? "text-base max-w-2xl" : "text-sm"}`}
        >
          {game.summary}
        </p>
        <span aria-hidden="true" className="font-mono text-xs text-blue pt-1">
          View game →
        </span>
      </div>
    </article>
  );
};

export default GameCard;
