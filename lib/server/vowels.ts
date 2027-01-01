/** Missing vowels, on the server: one clue goes out at a time, and its answer once it's been and gone. */
import { readVowels, says, type VowelsRecord, type VowelsView } from "../vowels";
import { pastDays } from "./day";
import { vowelsOn } from "./schedule";

const surname = (name: string) => name.slice(name.indexOf(" ") + 1);

/** The day's clues in order, each with its theme. */
export const cluesOn = (day: number) =>
  vowelsOn(day).flatMap((theme) =>
    theme.q.map((q) => ({
      ...q,
      theme: theme.t,
      surname: theme.surname ? surname(q.a) : undefined,
    })),
  );

export function vowelsView(day: number, record: VowelsRecord): VowelsView | null {
  if (record.started === undefined) return { day, phase: "ready", done: [], right: 0 };
  const clues = cluesOn(day);
  if (record.said.length > clues.length) return null;
  const done = record.said.map((said, i) => {
    const { c, a, n, surname } = clues[i];
    return {
      text: c,
      answer: a,
      ...(n && { note: n }),
      right: said !== null && (says(said, a) || (surname !== undefined && says(said, surname))),
    };
  });
  // A wrong answer is handed back unmarked, and the clue stands
  const refused = record.said.length > 0 && record.said.at(-1) !== null && !done.at(-1)!.right;
  if (refused) done.pop();
  const next = clues[done.length];
  const over = record.stopped === true || !next;
  // The clue on the board when time ran out counts as missed, so its answer is told too
  if (over && next) {
    done.push({ text: next.c, answer: next.a, ...(next.n && { note: next.n }), right: false });
  }
  return {
    day,
    phase: over ? "end" : "play",
    ...(!over && { clue: { theme: next.theme, text: next.c } }),
    done,
    right: done.filter((d) => d.right).length,
    ...(refused && { refused }),
  };
}

/** How many were right on each finished day. */
export function vowelsHistory(past: unknown) {
  const history: Record<string, number> = {};
  for (const [day, record] of pastDays(past, readVowels)) {
    const view = vowelsView(day, record);
    if (view?.phase === "end") history[day] = view.right;
  }
  return history;
}
