import { useEffect, useEffectEvent, useState } from "react";

const secondsLeft = (started: number | undefined, seconds: number) =>
  started === undefined
    ? seconds
    : Math.min(seconds, Math.max(0, Math.ceil((started + seconds * 1000 - Date.now()) / 1000)));

/**
 * A countdown from when the player started, so leaving the page and coming
 * back doesn't stop it. `onSecond` hears each new number of seconds left,
 * nought included.
 */
export function useClock(
  started: number | undefined,
  seconds: number,
  running: boolean,
  onSecond: (left: number) => void,
) {
  const [left, setLeft] = useState(() => secondsLeft(started, seconds));
  const tick = useEffectEvent(() => {
    const now = secondsLeft(started, seconds);
    if (now !== left) setLeft(now);
    if (now !== left || now === 0) onSecond(now);
  });
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick(), 200);
    return () => clearInterval(timer);
  }, [running]);
  return left;
}
