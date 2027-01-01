import { useSearchParams } from "next/navigation";

import { usePlayDay } from "@/hooks/use-play-day";
import { readChallenge } from "@/lib/challenge";
import type { GameKey } from "@/lib/records";

/** The score somebody's sent to be beaten on the day being played, if that's how the player got here. */
export function useChallenge(game: GameKey) {
  const query = useSearchParams();
  const { day } = usePlayDay();
  return day === null ? null : readChallenge(game, day, query);
}
