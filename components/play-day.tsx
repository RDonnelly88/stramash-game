"use client";

import { History } from "lucide-react";
import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { Fragment, Suspense, type ReactNode } from "react";

import { CardSkeleton } from "@/components/card-skeleton";
import { usePlayDay } from "@/hooks/use-play-day";
import { dateOfDay } from "@/lib/puzzle";

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const dateOf = (day: number) => longDate.format(new Date(`${dateOfDay(day)}T00:00:00Z`));

/**
 * The day a game is played on, for every game alike: today, or an earlier day
 * from Past days with a note that it's a catch-up. `children` renders the game
 * for the day; it's keyed by the day, so a new one starts the game afresh.
 */
export function PlayDay({ children }: { children: (day: number) => ReactNode }) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <Picked>{children}</Picked>
    </Suspense>
  );
}

function Picked({ children }: { children: (day: number) => ReactNode }) {
  const { day, late } = usePlayDay();
  if (day === null) return <CardSkeleton />;
  if (day < 1) return <p className="font-semibold">Kick-off is {dateOf(1)}.</p>;
  return (
    // Animations follow the player's motion setting: with it reduced, things appear rather than fly in
    <MotionConfig reducedMotion="user">
      {late && <CatchUp day={day} />}
      <Fragment key={day}>{children(day)}</Fragment>
    </MotionConfig>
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
