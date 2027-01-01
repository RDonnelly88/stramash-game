import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { get, post } from "@/lib/api";
import { markLate } from "@/lib/late";
import type { SquadName } from "@/lib/names";
import { dayNumber, londonDate } from "@/lib/puzzle";
import { GAME_KEYS, type GameKey } from "@/lib/records";
import { STORES } from "@/lib/stores";
import { UNPLAYED, type Games } from "@/lib/views";

/*
 * Everything the site asks for or sends. Components use these and never fetch for themselves, so each thing's
 * asked for once, tried again if it fails, and kept.
 */

const NOBODY: SquadName[] = [];

/** The names a box can suggest: everyone since 2013, or the squads. Nobody until they arrive. */
export const useNames = (list: "all" | "now") =>
  useQuery({
    queryKey: ["names", list],
    queryFn: () => get<SquadName[]>(`/names/${list}.json`),
  }).data ?? NOBODY;

type Marked = { day: number; games: Record<GameKey, Record<string, number | null>> };

/** Every game's finished days at once, marked by the server from the days kept in this browser. */
export const useMarked = () =>
  useQuery({
    queryKey: ["marked"],
    queryFn: () => {
      const past = Object.fromEntries(GAME_KEYS.map((k) => [k, STORES[k].stored()]));
      return post<Marked>("/api/stats", { past });
    },
    // Another game may have been played by the next time anyone looks
    gcTime: 0,
  });

type Store<R> = {
  load: (day: number) => R | null;
  save: (day: number, record: R) => void;
  stored: () => Record<string, R>;
};

const today = () => dayNumber(londonDate(new Date()));

const ask = <K extends GameKey>(game: K, day: number, record: Games[K]["record"]) =>
  post<Games[K]["view"]>(`/api/play/${game}`, {
    day,
    record,
    past: { ...STORES[game].stored(), [day]: record },
  });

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
  const client = useQueryClient();
  const store = STORES[key] as unknown as Store<R>;
  const queryKey = ["day", key, day];

  const { data: game, isError: failed } = useQuery({
    queryKey,
    queryFn: async (): Promise<{ view: V; record: R }> => {
      const open = async (d: number) => {
        const record = store.load(d) ?? UNPLAYED[key];
        return { record, view: await ask(key, d, record) };
      };
      const opened = await open(day);
      // The server's day can be behind the browser's: a clock set forward gets today's game, not tomorrow's
      return opened.view.day === day ? opened : open(opened.view.day);
    },
    // What's stored is what counts, so each visit opens it again from there
    gcTime: 0,
  });

  const { mutateAsync, isPending: sending } = useMutation({
    mutationFn: async ({ on, record }: { on: number; record: R }) => {
      const view = await ask(key, on, record);
      if (view.day !== on) throw new Error(`Sent day ${on}, and got day ${view.day} back`);
      return view;
    },
  });

  /** Sends the day as it now stands. Null if it didn't get through. */
  const send = async (record: R): Promise<V | null> => {
    if (!game) return null;
    const view = await mutateAsync({ on: game.view.day, record }).catch(() => null);
    if (!view) return null;
    if ("refused" in view && view.refused) {
      client.setQueryData(queryKey, { view, record: game.record });
      return view;
    }
    store.save(view.day, record);
    // Played after its day, from Past days: it counts, but not towards a streak
    if (view.day < today()) markLate(key, view.day);
    client.setQueryData(queryKey, { view, record });
    return view;
  };

  return { game, failed, send, sending };
}
