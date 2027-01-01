"use client";

import Link from "next/link";
import { useState } from "react";

import { Go } from "@/components/button";
import { CardSkeleton } from "@/components/card-skeleton";
import { DayMark } from "@/components/day-mark";
import { NotLoaded } from "@/components/game-card";
import { Panel } from "@/components/panel";
import { cn } from "@/lib/cn";
import { lateDays } from "@/lib/late";
import { dateOfDay } from "@/lib/puzzle";
import { useMarked } from "@/lib/queries";
import { GAMES, GAME_KEYS, type GameKey } from "@/lib/records";

/** How many days show at once. */
const PAGE = 14;

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** Every day before today, newest first, with each game's mark or a way in to play it. */
export function PastDays() {
  const { data: marked, isError } = useMarked();
  const [shown, setShown] = useState(PAGE);
  if (isError) return <NotLoaded />;
  if (!marked) return <CardSkeleton />;
  const late = Object.fromEntries(GAME_KEYS.map((k) => [k, lateDays(k)])) as Record<
    GameKey,
    Set<number>
  >;
  const days = Array.from({ length: marked.day - 1 }, (_, i) => marked.day - 1 - i);
  if (days.length === 0) return <p className="font-semibold">None yet. Today&rsquo;s the first.</p>;
  return (
    <div className="flex flex-col gap-6">
      {days.slice(0, shown).map((day) => (
        <Panel
          key={day}
          title={longDate.format(new Date(`${dateOfDay(day)}T00:00:00Z`))}
          aside={<span className="display text-xl text-muted">#{day}</span>}
        >
          <ul className="grid grid-cols-2 gap-2">
            {GAME_KEYS.map((k) => {
              const score = marked.games[k][day];
              const finished = score !== undefined;
              return (
                <li key={k}>
                  <Link
                    href={`${GAMES[k].href}?day=${day}`}
                    className={cn(
                      "flex min-h-13 items-center gap-2.5 rounded-xl px-2.5 font-semibold",
                      finished ? "bg-soft" : "border-2 border-dashed border-edge hover:bg-soft",
                    )}
                  >
                    {finished && (
                      <DayMark
                        game={k}
                        day={day}
                        score={score}
                        late={late[k].has(day)}
                        className="w-11 shrink-0"
                      />
                    )}
                    {GAMES[k].title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
      {shown < days.length && (
        <Go onClick={() => setShown(shown + PAGE)} className="self-center">
          Older
        </Go>
      )}
    </div>
  );
}
