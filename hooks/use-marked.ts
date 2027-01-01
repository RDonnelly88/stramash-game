import { useEffect, useState } from "react";

import { post } from "@/lib/api";
import { GAME_KEYS, type GameKey } from "@/lib/records";
import { STORES } from "@/lib/stores";

type Marked = { day: number; games: Record<GameKey, Record<string, number | null>> };

/** Every game's finished days at once, marked by the server from the days kept in this browser. */
export function useMarked() {
  const [marked, setMarked] = useState<Marked | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const past = Object.fromEntries(GAME_KEYS.map((k) => [k, STORES[k].stored()]));
    void post<Marked>("/api/stats", { past }).then((m) => {
      if (!live) return;
      if (m) setMarked(m);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);

  return { marked, failed };
}
