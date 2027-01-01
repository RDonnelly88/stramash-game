/** Sequences, on the server: a club goes out only when it's been earned or asked for. */
import {
  POINTS,
  readSequences,
  type Question,
  type SequencesRecord,
  type SequencesView,
} from "../sequences";
import { pastDays } from "./day";
import { sequencesOn, type Career } from "./schedule";

/** How many clubs can be seen before the one to name. */
const CLUES = 3;

const years = ([, from, to]: Career["c"][number]) =>
  to === null
    ? `${from}–`
    : to === from
      ? String(from)
      : `${from}–${String(to).slice(from < 2000 && to >= 2000 ? 0 : 2)}`;

/** One question as its goes leave it, and how many of the goes it used. */
function question({ p, c }: Career, goes: (string | null)[]): Question {
  const answer = c[CLUES][0];
  const at = goes.slice(0, POINTS.length).indexOf(answer);
  const used = at >= 0 ? at + 1 : Math.min(goes.length, POINTS.length);
  const state = at >= 0 ? "right" : used === POINTS.length ? "missed" : "open";
  return {
    clubs: c.map((spell, i) => {
      if (i === CLUES) return { years: years(spell), ...(state !== "open" && { name: answer }) };
      return state !== "open" || i <= used ? { name: spell[0], years: years(spell) } : {};
    }),
    goes: used,
    state,
    points: state === "right" ? POINTS[at] : state === "missed" ? 0 : POINTS[used],
    ...((state !== "open" || used >= CLUES) && { player: p }),
  };
}

export function sequencesView(day: number, record: SequencesRecord): SequencesView | null {
  const careers = sequencesOn(day);
  const questions: Question[] = [];
  let left = record.goes;
  for (const career of careers) {
    const q = question(career, left);
    questions.push(q);
    left = left.slice(q.goes);
    if (q.state === "open") break;
  }
  // Goes made after it was over
  if (left.length > 0) return null;
  return {
    day,
    questions,
    score: questions.reduce((sum, q) => sum + (q.state === "right" ? q.points : 0), 0),
    over: questions.length === careers.length && questions.at(-1)!.state !== "open",
  };
}

/** What each finished day scored. */
export function sequencesHistory(past: unknown) {
  const history: Record<string, number> = {};
  for (const [day, record] of pastDays(past, readSequences)) {
    const view = sequencesView(day, record);
    if (view?.over) history[day] = view.score;
  }
  return history;
}
