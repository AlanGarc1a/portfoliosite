import { availability } from "@/lib/platforms";
import type { Game } from "@/types/games";

/** "Android · Coming soon · Free with ads" */
const GameMeta = ({ game }: { game: Game }) => (
  <p className="font-mono text-xs tracking-wide text-blue">
    {[...availability(game), game.monetization].join(" · ")}
  </p>
);

export default GameMeta;
