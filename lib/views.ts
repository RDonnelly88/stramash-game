import type { GridRecord, GridView } from "./grid";
import type { SequencesRecord, SequencesView } from "./sequences";
import type { VowelsRecord, VowelsView } from "./vowels";
import type { WallRecord, WallView } from "./wall";
import type { WhoRecord, WhoView } from "./who";

/** What each game keeps of a day, and what the server sends back for it. */
export type Games = {
  who: { record: WhoRecord; view: WhoView };
  grid: { record: GridRecord; view: GridView };
  sequences: { record: SequencesRecord; view: SequencesView };
  wall: { record: WallRecord; view: WallView };
  vowels: { record: VowelsRecord; view: VowelsView };
};

export const UNPLAYED: { [K in keyof Games]: Games[K]["record"] } = {
  who: { guesses: [] },
  grid: { shots: [] },
  sequences: { goes: [] },
  wall: { fours: [], links: [] },
  vowels: { said: [] },
};
