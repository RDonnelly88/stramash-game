/** Who is it?, on the server: the player stays here until the day is over. */
import { dateOfDay } from "../puzzle";
import { GUESSES, readWho, type Clue, type WhoRecord, type WhoView } from "../who";
import { squadPlayer, type SquadPlayer } from "./data";
import { pastDays } from "./day";
import { whoOn } from "./schedule";

/** Years old on the day of the puzzle, so a birthday doesn't change a day already played. */
export function ageOn(born: string, date: string) {
  const [y, m, d] = born.split("-").map(Number);
  const [ty, tm, td] = date.split("-").map(Number);
  return ty - y - (tm * 100 + td < m * 100 + d ? 1 : 0);
}

function clues(guess: SquadPlayer, answer: SquadPlayer, date: string): Clue[] {
  const word = (label: Clue["label"], a: string, b: string): Clue => ({
    label,
    value: a,
    state: a === b ? "right" : "wrong",
  });
  const number = (label: Clue["label"], a: number, b: number, close: number): Clue => ({
    label,
    value: String(a),
    state: a === b ? "right" : Math.abs(a - b) <= close ? "near" : "wrong",
    ...(a !== b && { arrow: b > a ? "up" : "down" }),
  });
  return [
    word("club", guess.club, answer.club),
    word("role", guess.role, answer.role),
    word("nation", guess.nation, answer.nation),
    guess.born
      ? number("age", ageOn(guess.born, date), ageOn(answer.born, date), 2)
      : { label: "age", value: "?", state: "wrong" },
    number("no.", guess.shirt, answer.shirt, 5),
  ];
}

export function whoView(day: number, record: WhoRecord): WhoView | null {
  const answer = squadPlayer(whoOn(day), day)!;
  const guesses = record.guesses.map((id) => squadPlayer(id, day));
  if (guesses.includes(undefined) || new Set(record.guesses).size < guesses.length) return null;
  const date = dateOfDay(day);
  const found = guesses.includes(answer);
  const over = found || record.ended === true || guesses.length === GUESSES;
  return {
    day,
    lines: guesses.map((g) => ({ id: g!.id, clues: clues(g!, answer, date) })),
    left: GUESSES - guesses.length,
    over,
    found,
    ...(over && { answer: { name: answer.id, club: answer.club } }),
  };
}

/** The guess each finished day was found on, or null for never. */
export function whoHistory(past: unknown) {
  const history: Record<string, number | null> = {};
  for (const [day, record] of pastDays(past, readWho)) {
    const view = whoView(day, record);
    if (view?.over) history[day] = view.found ? view.lines.length : null;
  }
  return history;
}
