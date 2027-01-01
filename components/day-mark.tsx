import { cn } from "@/lib/cn";
import { GAMES, type GameKey } from "@/lib/records";

const TONE = { top: "bg-lime text-ink", done: "bg-pink text-ink", miss: "bg-white text-ink" };

/** One game's day as a mark: how it went, or an empty box. One caught up on later is fainter, as it's left out of the streak. */
export function DayMark({
  game,
  day,
  score,
  late,
  className,
}: {
  game: GameKey;
  day: number;
  score?: number | null;
  late?: boolean;
  className?: string;
}) {
  const m = score === undefined ? null : GAMES[game].mark(score);
  return (
    <span
      role="img"
      aria-label={`Day ${day}: ${m ? m.text : "not played"}${m && late ? ", caught up" : ""}`}
      className={cn(
        "display grid h-9 place-items-center rounded-lg border-2 text-base",
        m ? `border-ink ${TONE[m.tone]}` : "border-dashed border-edge/50",
        late && "opacity-55",
        className,
      )}
    >
      {m?.text}
    </span>
  );
}
