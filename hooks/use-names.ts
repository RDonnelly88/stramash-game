import { useEffect, useState } from "react";

import type { SquadName } from "@/lib/names";

const fetched = new Map<string, Promise<SquadName[]>>();

/** The names a box can suggest: everyone since 2013, or the squads. Fetched once and kept for the visit. */
export function useNames(list: "all" | "now") {
  const [names, setNames] = useState<SquadName[]>([]);
  useEffect(() => {
    let live = true;
    let names = fetched.get(list);
    if (!names) {
      names = fetch(`/names/${list}.json`).then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      );
      // One that failed is forgotten, so the next game to open asks again
      names.catch(() => fetched.delete(list));
      fetched.set(list, names);
    }
    names.then(
      (n) => live && setNames(n),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [list]);
  return names;
}
