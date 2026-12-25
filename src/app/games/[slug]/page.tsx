import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import GameLinks from "@/components/games/GameLinks";
import GameMeta from "@/components/games/GameMeta";
import PageShell from "@/components/games/PageShell";
import { findGame, games } from "@/data/games";
import { SITE_URL } from "@/data/site";
import { storeButtons } from "@/lib/platforms";

// Only the games in src/data/games.ts have a page. Anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => games.map(({ slug }) => ({ slug }));

export async function generateMetadata({
  params,
}: PageProps<"/games/[slug]">): Promise<Metadata> {
  const game = findGame((await params).slug);
  if (!game) return {};
  return {
    title: `${game.title} | Alan Garcia`,
    description: game.summary,
    alternates: { canonical: `${SITE_URL}/games/${game.slug}` },
  };
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const game = findGame((await params).slug);
  if (!game) notFound();
  const stores = storeButtons(game);
  return (
    <PageShell back={{ href: "/games", label: "All games" }}>
      <div className="mt-6 flex flex-col gap-5">
        <GameMeta game={game} />
        <h1 className="font-serif text-navy text-4xl font-bold leading-tight">
          {game.title}
        </h1>
        <p className="text-muted-gray text-lg leading-relaxed max-w-2xl">
          {game.summary}
        </p>

        {stores.length > 0 && (
          <ul className="flex flex-wrap gap-3" role="list">
            {stores.map((l) => (
              <li key={l.id}>
                <a
                  href={l.url}
                  className="inline-block bg-gold text-navy font-semibold font-mono text-sm px-6 py-3 rounded-sm hover:opacity-90 transition-opacity"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        {game.media.map((m, i) => (
          <Image
            key={m.src}
            src={m.src}
            width={m.width}
            height={m.height}
            alt={m.alt}
            priority={i === 0}
            sizes="(min-width: 896px) 832px, 100vw"
            className="w-full h-auto rounded-md border border-light-blue"
          />
        ))}

        <div className="border-t border-light-blue pt-4 mt-3">
          <GameLinks game={game} support />
        </div>
      </div>
    </PageShell>
  );
}
