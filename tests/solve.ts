import { SQUARES } from "@/lib/grid";
import { fits } from "@/lib/server/grid";

/** A different player for each square of a day's grid, or throws if nine can't be found. */
export function solveGrid(day: number): string[] {
  const options = Array.from({ length: SQUARES }, (_, i) => fits(day, i).map((p) => p.id));
  const square = new Map<string, number>();
  const place = (i: number, seen: Set<string>): boolean =>
    options[i].some((p) => {
      if (seen.has(p)) return false;
      seen.add(p);
      const held = square.get(p);
      if (held !== undefined && !place(held, seen)) return false;
      square.set(p, i);
      return true;
    });
  options.forEach((_, i) => {
    if (!place(i, new Set())) throw new Error(`Day ${day}: no nine players fill the grid`);
  });
  const by = new Map([...square].map(([p, i]) => [i, p]));
  return options.map((_, i) => by.get(i)!);
}
