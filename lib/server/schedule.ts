/**
 * Which puzzle each day gets. The days are written down in
 * `data/game/schedule.json` by `npm run schedule` rather than drawn afresh, so
 * new player data can't change a day that's been played. After the last day it
 * starts again from the first.
 */
import SCHEDULE from "../../data/game/schedule.json" with { type: "json" };
import { walls } from "./data";

/** A missing vowels clue: the answer, the letters shown, and what's said beside the answer. */
export type VowelsClue = { a: string; c: string; n?: string };
/** `surname` is set where the surname alone will do. */
export type Theme = { t: string; surname?: boolean; q: VowelsClue[] };
export type Schedule = { who: string[]; grid: { rows: number[]; cols: number[] }[]; vowels: Theme[][] };

const days = SCHEDULE as Schedule;
const on = <T>(list: T[], day: number) => list[(day - 1) % list.length];

export const whoOn = (day: number) => on(days.who, day);
export const gridOn = (day: number) => on(days.grid, day);
export const vowelsOn = (day: number) => on(days.vowels, day);
export const wallOn = (day: number) => on(walls, day);
