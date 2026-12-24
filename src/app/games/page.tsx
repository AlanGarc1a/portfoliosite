import type { Metadata } from "next";
import GameList from "@/components/games/GameList";
import PageShell from "@/components/games/PageShell";
import { games } from "@/data/games";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Games | Alan Garcia",
  description: "Games designed and built by Alan Garcia.",
  alternates: { canonical: `${SITE_URL}/games` },
};

export default function GamesPage() {
  return (
    <PageShell back={{ href: "/", label: "Home" }}>
      <h1 className="font-serif text-navy text-4xl font-bold mt-6 mb-8">
        Games
      </h1>
      {games.length > 0 ? (
        <GameList games={games} headingLevel="h2" />
      ) : (
        <p className="text-muted-gray">Nothing to show yet.</p>
      )}
    </PageShell>
  );
}
