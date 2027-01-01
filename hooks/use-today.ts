import { useSyncExternalStore } from "react";

import { dayNumber, londonDate } from "@/lib/puzzle";

// Checked every minute, so a page left open overnight moves on to the new day
const everyMinute = (onChange: () => void) => {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
};

/** Today's puzzle number in the player's browser; null on the server, which can't know what day it is there. */
export function useToday() {
  return useSyncExternalStore(
    everyMinute,
    () => dayNumber(londonDate(new Date())),
    () => null,
  );
}
