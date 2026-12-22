import { dayStore } from "./day-store";
import { readGrid } from "./grid";
import type { GameKey } from "./records";
import { readSequences } from "./sequences";
import { readVowels } from "./vowels";
import { readWall } from "./wall";
import { readWho } from "./who";

/** Where each game keeps its days in the player's browser. */
export const STORES = {
  who: dayStore("stramash.who.", readWho),
  grid: dayStore("stramash.grid.", readGrid),
  sequences: dayStore("stramash.sequences.", readSequences),
  wall: dayStore("stramash.wall.", readWall),
  vowels: dayStore("stramash.vowels.", readVowels),
} satisfies Record<GameKey, unknown>;
