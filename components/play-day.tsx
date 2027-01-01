"use client";

import { History, Swords } from "lucide-react";
import { usePathname } from "next/navigation";
import { Fragment, Suspense, type ReactNode } from "react";

import { CardSkeleton } from "@/components/card-skeleton";
import { useChallenge } from "@/hooks/use-challenge";
import { usePlayDay } from "@/hooks/use-play-day";
import { dateOfDay } from "@/lib/puzzle";
import { GAMES, type GameKey } from "@/lib/records";

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const dateOf = (day: number) => longDate.format(new Date(`${dateOfDay(day)}T00:00:00Z`));

type Props = { game: GameKey; children: (day: number) => ReactNode };

/**
 * The day a game is played on, for every game alike: today, or an earlier day
 * from Past days or a challenge, with a note that it's a catch-up. `children` renders the game
 * for the day; it's keyed by the day, so a new one starts the game afresh.
 */
export function PlayDay({ game, children }: Props) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <Picked game={game}>{children}</Picked>
    </Suspense>
  );
}

function Picked({ game, children }: Props) {
  const { day, late } = usePlayDay();
  const challenge = useChallenge(game);
  if (day === null) return <CardSkeleton />;
  if (day < 1) return <p className="font-semibold">Kick-off is {dateOf(1)}.</p>;
  return (
    <>
      {challenge && <ToBeat game={game} score={challenge.score} />}
      {late && <CatchUp day={day} />}
      <Fragment key={day}>{children(day)}</Fragment>
    </>
  );
}

function ToBeat({ game, score }: { game: GameKey; score: number | null }) {
  return (
    <aside
      aria-label="Challenge"
      className="mb-3 flex items-center gap-3 rounded-2xl border-3 border-ink bg-lime px-4 py-2.5 text-ink"
    >
      <Swords className="size-6 shrink-0" aria-hidden />
      <p className="font-semibold">
        {score === null ? (
          "It beat them. Can you get it?"
        ) : (
          <>
            <span className="display text-xl">{GAMES[game].result(score)}</span> to beat. Think you
            can?
          </>
        )}
      </p>
    </aside>
  );
}

function CatchUp({ day }: { day: number }) {
  const path = usePathname();
  return (
    <aside
      aria-label="Catch-up"
      className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border-3 border-dashed border-pink px-4 py-2.5"
    >
      <p className="mr-auto flex items-center gap-2 font-semibold">
        <History className="size-5 shrink-0 text-pink" aria-hidden />
        {dateOf(day)}. No streak for this one.
      </p>
      {/* A full load, so the game starts again on today rather than carrying this day's state */}
      <a href={path} className="display py-1.5 text-lg text-pink hover:underline">
        Today&rsquo;s
      </a>
    </aside>
  );
}
