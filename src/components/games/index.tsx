import GameList from "@/components/games/GameList";
import { games } from "@/data/games";

/** The homepage's Games section, between Projects and Skills. */
const Games = () => {
  if (games.length === 0) return null;
  return (
    <section id="games" className="bg-cream pb-20">
      <div className="flex flex-col gap-10 px-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <h2 className="font-mono uppercase text-gold text-xs tracking-widest whitespace-nowrap">
            Games
          </h2>
          <div className="flex-1 h-px bg-light-blue" />
        </div>
        <GameList games={games} />
      </div>
    </section>
  );
};

export default Games;
