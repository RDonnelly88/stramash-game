"use client";

import { Suspense } from "react";

import { usePlayDay } from "@/hooks/use-play-day";
import { wholeCareers } from "@/lib/grid";

const GRID_HELP = "Played for both, any time. Still playing in 2013 or later.";

/** What counts on the grid being played, which an earlier day can differ on. */
export function GridHelp() {
  return (
    <Suspense fallback={GRID_HELP}>
      <Rule />
    </Suspense>
  );
}

function Rule() {
  const { day } = usePlayDay();
  return day === null || wholeCareers(day)
    ? GRID_HELP
    : "Played for both since the 2013–14 season. Nine shots.";
}
