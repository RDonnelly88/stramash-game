import { useSearchParams } from "next/navigation";

import { useToday } from "@/hooks/use-today";

/**
 * The day a game page plays: today, or an earlier day asked for with `?day=`
 * from Past days. Null on the server, which can't know what day it is in the
 * player's browser. A day still to come isn't asked for; it's today.
 *
 * Reads the address, so whatever calls it must sit inside a Suspense boundary.
 */
export function usePlayDay() {
  const today = useToday();
  const asked = Number(useSearchParams().get("day"));
  if (today === null) return { day: null, today: null, late: false };
  const late = Number.isInteger(asked) && asked >= 1 && asked < today;
  return { day: late ? asked : today, today, late };
}
