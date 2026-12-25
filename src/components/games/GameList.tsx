import GameCard from "@/components/games/GameCard";
import type { Game } from "@/types/games";

type GameListProps = { games: readonly Game[]; headingLevel?: "h2" | "h3" };

/** One wide card for a single game, a grid from two on. */
const GameList = ({ games, headingLevel }: GameListProps) =>
  games.length === 1 ? (
    <GameCard game={games[0]} featured headingLevel={headingLevel} />
  ) : (
    <ul className="grid sm:grid-cols-2 gap-4" role="list">
      {games.map((g) => (
        <li key={g.slug}>
          <GameCard game={g} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );

export default GameList;
