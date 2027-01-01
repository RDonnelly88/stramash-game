import { useEffect, useState } from "react";

import { post } from "@/lib/api";
import { markLate } from "@/lib/late";
import { dayNumber, londonDate } from "@/lib/puzzle";
import type { GameKey } from "@/lib/records";
import { STORES } from "@/lib/stores";
import { UNPLAYED, type Games } from "@/lib/views";

type Store<R> = {
  load: (day: number) => R | null;
  save: (day: number, record: R) => void;
  stored: () => Record<string, R>;
};

const today = () => dayNumber(londonDate(new Date()));

function ask<K extends GameKey>(game: K, day: number, record: Games[K]["record"]) {
  return post<Games[K]["view"]>(`/api/play/${game}`, {
    day,
    record,
    past: { ...STORES[game].stored(), [day]: record },
  });
}

/**
 * A day's game played against the server. The browser keeps only what the
 * player did, never anything about the answers, and sends it; the server
 * sends back how that leaves the day. A record is saved only once the server
 * has taken it, so a dropped connection never leaves a go stored that nobody
 * marked, and one the server hands back (`refused`) isn't kept at all.
 */
export function useDayGame<K extends GameKey>(key: K, day: number) {
  type R = Games[K]["record"];
  type V = Games[K]["view"];
  const [game, setGame] = useState<{ view: V; record: R } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const store = STORES[key] as unknown as Store<R>;
    const open = async (d: number) => {
      const record = store.load(d) ?? UNPLAYED[key];
      return { record, view: await ask(key, d, record) };
    };
    void (async () => {
      let opened = await open(day);
      // The server's day can be behind the browser's: a clock set forward gets today's game, not tomorrow's
      if (opened.view && opened.view.day !== day) opened = await open(opened.view.day);
      if (!live) return;
      if (opened.view) setGame({ view: opened.view, record: opened.record });
      else setFailed(true);
    })();
    return () => {
      live = false;
    };
  }, [key, day]);

  /** Sends the day as it now stands. Null if it didn't get through. */
  const send = async (record: R): Promise<V | null> => {
    if (!game) return null;
    const view = await ask(key, game.view.day, record);
    if (!view || view.day !== game.view.day) return null;
    if ("refused" in view && view.refused) {
      setGame({ view, record: game.record });
      return view;
    }
    (STORES[key] as unknown as Store<R>).save(view.day, record);
    // Played after its day, from Past days: it counts, but not towards a streak
    if (view.day < today()) markLate(key, view.day);
    setGame({ view, record });
    return view;
  };

  return { game, failed, send };
}
