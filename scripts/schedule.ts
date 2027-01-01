/**
 * Deals a year of puzzles into data/game/schedule.json. Days up to today are
 * kept as they were played; everything after is dealt again from the data as
 * it now stands. Name a game (`npm run schedule sequences`) to deal only that one again. Walls aren't dealt here: they're played in the order
 * `pipeline/walls.py` writes them.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { CLUBS } from "../lib/clubs";
import { fold } from "../lib/names";
import { dayNumber, hash, londonDate, rounds, shuffled } from "../lib/puzzle";
import { QUESTIONS } from "../lib/sequences";
import { players, squadOn } from "../lib/server/data";
import type { Career, Schedule, Theme, VowelsClue } from "../lib/server/schedule";
import { consonants, subject } from "../lib/vowels";

const FILE = "data/game/schedule.json";
const DAYS = 365;
const before: Schedule = existsSync(FILE)
  ? JSON.parse(readFileSync(FILE, "utf8"))
  : { who: [], grid: [], vowels: [], sequences: [] };
const only = process.argv.slice(2).filter((a) => a in before || a === "sequences");
const played = process.argv.includes("--afresh")
  ? 0
  : Math.max(0, dayNumber(londonDate(new Date())));
const dealing = (game: string) => only.length === 0 || only.includes(game);
/** The days of a game that stay as they are: those played, or all of them if it isn't one being dealt. */
const keep = <K extends keyof Schedule>(game: K) =>
  (before[game] ?? []).slice(0, dealing(game) ? played : DAYS) as Schedule[K];

const appearances = new Map<string, number>();
for (const p of players) appearances.set(p.name, Math.max(p.apps, appearances.get(p.name) ?? 0));

/** Who is it? asks for players who've been about: enough games that a fan has a fair chance. */
const KNOWN = 40;
/** Days before anyone can be the answer again. */
const AGAIN = 90;
const squad = squadOn(played + 1);
const faces = squad.filter((p) => p.born && (appearances.get(p.id) ?? 0) >= KNOWN).map((p) => p.id);
const here = new Set(squad.filter((p) => p.born).map((p) => p.id));
const who = keep("who");
const were = process.argv.includes("--afresh") ? [] : before.who;
while (who.length < DAYS) {
  const day = who.length;
  const recent = new Set(who.slice(-AGAIN));
  // Days to come keep who they had, unless he's left, so a move doesn't turn over the year
  if (here.has(were[day]) && !recent.has(were[day])) {
    who.push(were[day]);
    continue;
  }
  // Otherwise whoever isn't due for longest, and of those whoever's been the answer least
  const due = (id: string) => (were.indexOf(id, day) + DAYS + 1) % (DAYS + 1);
  const times = (id: string) => who.filter((w) => w === id).length;
  const [next] = shuffled(faces, `who:${day}`)
    .filter((id) => !recent.has(id))
    .toSorted((x, y) => due(y) - due(x) || times(x) - times(y));
  if (!next) throw new Error(`Nobody's free to be the answer on day ${day + 1}`);
  who.push(next);
}

/** Every square has at least this many who fit. */
const FIT = 6;
const fit = (a: number, b: number) =>
  players.filter((p) => p.clubs.includes(a) && p.clubs.includes(b)).length;
const shared = CLUBS.map((_, a) => CLUBS.map((__, b) => (a === b ? 0 : fit(a, b))));
const grid = keep("grid");
/** A grid whichever way round it's written: the same six clubs split the same way are the same nine squares. */
const sideways = (g: { rows: number[]; cols: number[] }) =>
  [g.rows, g.cols]
    .map((side) => side.toSorted((a, b) => a - b).join())
    .toSorted()
    .join("|");
const used = new Set(grid.map(sideways));
const squaresOf = (g: { rows: number[]; cols: number[] }) =>
  g.rows.flatMap((r) => g.cols.map((c) => [r, c].toSorted((a, b) => a - b).join()));
for (let deal = 0; grid.length < DAYS; deal++) {
  const picked = shuffled([...CLUBS.keys()], `${deal}:grid`).slice(0, 6);
  const next = { rows: picked.slice(0, 3), cols: picked.slice(3) };
  if (!next.rows.every((r) => next.cols.every((c) => shared[r][c] >= FIT))) continue;
  if (used.has(sideways(next))) continue;
  const recent = new Set(grid.slice(-4).flatMap(squaresOf));
  const yesterday = grid.at(-1);
  if (squaresOf(next).some((s) => recent.has(s))) continue;
  if (
    yesterday &&
    picked.filter((c) => [...yesterday.rows, ...yesterday.cols].includes(c)).length > 3
  ) {
    continue;
  }
  grid.push(next);
  used.add(sideways(next));
}

/** The consonants with the gaps moved: twos, threes and fours, never where the words really break. */
function gaps(answer: string) {
  const all = consonants(answer);
  const real = fold(answer).split(" ").map(consonants).filter(Boolean).join(" ");
  for (let go = 0; go < 60; go++) {
    const bits: string[] = [];
    for (let i = 0; i < all.length;) {
      const size = 2 + (hash(`${answer}:${go}:${bits.length}`) % 3);
      bits.push(all.slice(i, i + size));
      i += size;
    }
    if (bits.length > 1 && bits.at(-1)!.length < 2) bits.push(bits.splice(-2).join(""));
    if (bits.join(" ") !== real && (bits.length > 1 || all.length < 5)) return bits.join(" ");
  }
  return all;
}

type Clue = { a: string; n?: string };
const LISTS = JSON.parse(readFileSync("data/vowels.json", "utf8")) as Record<
  "grounds" | "nick" | "clubs" | "man" | "sco" | "goals",
  string
>;
const pairs = (list: string): Clue[] =>
  list.split(";").map((x) => ({ a: x.split("|")[0], n: x.split("|")[1] }));
const plain = (list: string): Clue[] => list.split("|").map((a) => ({ a }));
/** Games for the clubs since 2013. Two or three seasons' worth, and the clue says which club. */
const REGULAR = 80;
const known = players.filter((p) => p.apps >= REGULAR && !p.hint && p.name.includes(" "));
const knownNames = new Set(known.map((p) => p.name));

const clubThemes = CLUBS.map((club, i) => ({
  t: `Played for ${club}`,
  surname: true,
  q: known.filter((p) => p.clubs.includes(i)).map((p): Clue => ({ a: p.name })),
}));
/** How often each theme is in the hat: the longer its list, the more it can stand. */
const others: { t: string; hat: number; q: Clue[] }[] = [
  { t: "Scottish clubs", hat: 3, q: plain(LISTS.clubs) },
  { t: "Grounds", hat: 2, q: pairs(LISTS.grounds) },
  {
    t: "Ground and club",
    hat: 2,
    q: pairs(LISTS.grounds).map((g) => ({ a: `${g.a} and ${g.n}` })),
  },
  {
    t: "Player and club, 2026–27",
    hat: 4,
    q: squad.filter((p) => knownNames.has(p.id)).map((p) => ({ a: `${p.id} and ${p.club}` })),
  },
  { t: "Club nicknames", hat: 1, q: pairs(LISTS.nick) },
  { t: "Managers, 2026–27", hat: 1, q: pairs(LISTS.man) },
  { t: "Managed Scotland", hat: 1, q: plain(LISTS.sco) },
  { t: "20 league goals in a season", hat: 1, q: plain(LISTS.goals) },
];

const byTheme = new Map([...clubThemes, ...others].map((t) => [t.t, t]));
const clubDeal = rounds(
  clubThemes.map((t) => t.t),
  "club themes",
);
const otherDeal = rounds(
  others.flatMap((t) => Array.from({ length: t.hat }, (_, i) => `${t.t}#${i}`)),
  "other themes",
);
/** Eight themes a day, three clues to each: more than two minutes' worth. Mostly players, as there are hundreds of them and only so many grounds. */
const CLUB_THEMES = 6;
const OTHER_THEMES = 2;
const CLUES = 3;
/** Days before an answer can come back, whichever theme it was under. */
const GAP = 21;
const vowels = keep("vowels");
const lastDay = new Map<string, number>();
const rememberDay = (themes: Theme[], day: number) =>
  themes.forEach((t) => t.q.forEach((c) => lastDay.set(subject(t.t, c.a), day)));
vowels.forEach(rememberDay);
while (vowels.length < DAYS) {
  const day = vowels.length;
  const today: Theme[] = [];
  const said = new Set<string>();
  const add = (name: string) => {
    if (today.some((t) => t.t === name)) return;
    const theme = byTheme.get(name)!;
    const rest = (c: Clue) => day - (lastDay.get(subject(name, c.a)) ?? -DAYS);
    const rested = theme.q
      .filter((c) => consonants(c.a).length > 3 && rest(c) > GAP && !said.has(subject(name, c.a)))
      .toSorted((a, b) => rest(b) - rest(a));
    if (rested.length < CLUES) return;
    // Any of the half that's been away longest, so none is overused and no three go round together
    const q = shuffled(
      rested.slice(0, Math.max(CLUES, Math.ceil(rested.length / 2))),
      `${day}:${name}`,
    ).slice(0, CLUES);
    for (const c of q) said.add(subject(name, c.a));
    today.push({
      t: name,
      ...("surname" in theme && { surname: true }),
      q: q.map((c): VowelsClue => ({ a: c.a, c: gaps(c.a), ...(c.n && { n: c.n }) })),
    });
  };
  const deal = (from: Iterator<string>, until: number) => {
    for (let go = 0; today.length < until; go++) {
      if (go > 500) throw new Error(`Not enough rested answers for day ${day + 1}`);
      add(from.next().value!.split("#")[0]);
    }
  };
  // The others first: their lists are shorter, and some share players with the clubs
  deal(otherDeal, OTHER_THEMES);
  deal(clubDeal, OTHER_THEMES + CLUB_THEMES);
  vowels.push(shuffled(today, `${day}:themes`));
  rememberDay(today, day);
}

/** Three careers a day, the best-known player first. Nobody comes up twice in a fortnight, nor an answer twice in a day. */
type CareerRow = [name: string, apps: number, clubs: Career["c"]];
const careers = JSON.parse(readFileSync("data/game/careers.json", "utf8")) as CareerRow[];
const keyOf = ([p, , c]: CareerRow) => [p, ...c.map(([club]) => club)].join("|");
const byKey = new Map(careers.map((r) => [keyOf(r), r]));
const careerDeal = rounds([...byKey.keys()], "careers");
const REST = 14;
const sequences = keep("sequences");
const waiting: CareerRow[] = [];
while (sequences.length < DAYS) {
  const lately = new Set(sequences.slice(-REST).flatMap((day) => day.map((q) => q.p)));
  const today: CareerRow[] = [];
  while (today.length < QUESTIONS) {
    const next = waiting.findIndex(
      ([p, , c]) => !lately.has(p) && !today.some((t) => t[0] === p || t[2][3][0] === c[3][0]),
    );
    if (next < 0) waiting.push(byKey.get(careerDeal.next().value!)!);
    else today.push(...waiting.splice(next, 1));
  }
  sequences.push(today.toSorted((a, b) => b[1] - a[1]).map(([p, , c]) => ({ p, c })));
}

const lines = (list: unknown[]) => `[\n${list.map((x) => JSON.stringify(x)).join(",\n")}\n]`;
writeFileSync(
  FILE,
  `{\n"who": ${lines(who)},\n"grid": ${lines(grid)},\n"vowels": ${lines(vowels)},\n"sequences": ${lines(sequences)}\n}\n`,
);
console.log(
  `${DAYS} days written${only.length > 0 ? `, only ${only.join(" and ")} dealt again` : ""}, the first ${played} kept. ${faces.length} players to guess, ${careers.length} careers.`,
);
