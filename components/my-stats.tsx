"use client";

import Link from "next/link";
import { useState } from "react";

import { CardSkeleton } from "@/components/card-skeleton";
import { DayMark } from "@/components/day-mark";
import { NotLoaded } from "@/components/game-card";
import { Panel } from "@/components/panel";
import { ShareButton } from "@/components/share-buttons";
import { StatRow } from "@/components/stat-row";
import { lateDays } from "@/lib/late";
import { dateOfDay } from "@/lib/puzzle";
import { useMarked } from "@/lib/queries";
import { GAMES, GAME_KEYS, byDay, shareDay, shareLink, stats, type GameKey } from "@/lib/records";

/** How many days back the row under each game goes. */
const WEEK = 7;

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });
const nameOf = (day: number) => weekday.format(new Date(`${dateOfDay(day)}T00:00:00Z`));

/** Every game's record at once, and today's to share. */
export function MyStats() {
  const { data: marked, isError } = useMarked();
  if (isError) return <NotLoaded />;
  if (!marked) return <CardSkeleton />;
  const { day, games } = marked;
  const today = Object.fromEntries(
    GAME_KEYS.filter((k) => String(day) in games[k]).map((k) => [k, games[k][day]]),
  );
  const done = Object.keys(today).length;
  return (
    <div className="flex flex-col gap-6">
      {done > 0 && (
        <div className="flex items-center justify-between gap-3">
          <p className="display text-2xl">
            {done} of {GAME_KEYS.length} today
          </p>
          <ShareButton
            text={() => shareDay(day, today, shareLink(window.location.origin, "/", day))}
          />
        </div>
      )}
      {GAME_KEYS.map((k) => (
        <GameStats key={k} game={k} history={games[k]} today={day} />
      ))}
      <p className="text-sm font-medium">
        Kept in this browser only. Faint days were caught up on, so they don&rsquo;t count towards a
        streak.
      </p>
    </div>
  );
}

function GameStats({
  game,
  history,
  today,
}: {
  game: GameKey;
  history: Record<string, number | null>;
  today: number;
}) {
  const { title, href } = GAMES[game];
  // Read once: the record is as this page found it
  const [late] = useState(() => lateDays(game));
  const week = Array.from({ length: WEEK }, (_, i) => today - WEEK + 1 + i).filter((d) => d >= 1);
  return (
    <Panel
      title={title}
      aside={
        !(String(today) in history) && (
          <Link
            href={href}
            aria-label={`Play ${title}`}
            className="display grid min-h-11 place-items-center rounded-full border-2 border-ink bg-lime px-4 text-lg text-ink"
          >
            Play
          </Link>
        )
      }
    >
      <StatRow stats={stats(game, byDay(history), today, late)} />
      <ol aria-label="This week" className="mt-4 grid grid-cols-7 gap-1.5">
        {week.map((d) => (
          <li key={d} className="text-center">
            <DayMark game={game} day={d} score={history[d]} late={late.has(d)} />
            <span aria-hidden className="text-xs font-medium text-muted">
              {d === today ? "Today" : nameOf(d)}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
