/** Every game the server can mark, by the name it goes by in an address. */
import { readGrid } from "../grid";
import type { GameKey } from "../records";
import { readSequences } from "../sequences";
import { readVowels } from "../vowels";
import { readWall } from "../wall";
import { readWho } from "../who";
import { gridHistory, gridView } from "./grid";
import { sequencesHistory, sequencesView } from "./sequences";
import { vowelsHistory, vowelsView } from "./vowels";
import { wallHistory, wallView } from "./wall";
import { whoHistory, whoView } from "./who";

type Marker = {
  /** The day as a record leaves it, or null for one that couldn't have happened */
  view: (day: number, record: unknown) => object | null;
  /** What each finished day in a browser's records scored */
  history: (past: unknown) => Record<string, number | null>;
};

const marker = <R>(
  read: (value: unknown) => R | null,
  view: (day: number, record: R) => object | null,
  history: Marker["history"],
): Marker => ({
  view(day, value) {
    const record = read(value);
    return record && view(day, record);
  },
  history,
});

export const MARKERS: Record<GameKey, Marker> = {
  who: marker(readWho, whoView, whoHistory),
  grid: marker(readGrid, gridView, gridHistory),
  sequences: marker(readSequences, sequencesView, sequencesHistory),
  wall: marker(readWall, wallView, wallHistory),
  vowels: marker(readVowels, vowelsView, vowelsHistory),
};
