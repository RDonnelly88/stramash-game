import { useEffect, useState } from "react";

import { untilTomorrow } from "@/lib/puzzle";

/** Counts down to midnight, UK time, a minute at a time. */
export function useCountdown() {
  const [left, setLeft] = useState(() => untilTomorrow(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setLeft(untilTomorrow(new Date())), 30_000);
    return () => clearInterval(timer);
  }, []);
  return left;
}
