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
import { players, squad } from "../lib/server/data";
import type { Career, Schedule, Theme, VowelsClue } from "../lib/server/schedule";
import { QUESTIONS } from "../lib/sequences";
import { consonants } from "../lib/vowels";

const FILE = "data/game/schedule.json";
const DAYS = 365;
const before: Schedule = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { who: [], grid: [], vowels: [], sequences: [] };
const only = process.argv.slice(2).filter((a) => a in before || a === "sequences");
const played = process.argv.includes("--afresh") ? 0 : Math.max(0, dayNumber(londonDate(new Date())));
/** The days of a game that stay as they are: those played, or all of them if it isn't one being dealt. */
const keep = <K extends keyof Schedule>(game: K) => (before[game] ?? []).slice(0, only.length > 0 && !only.includes(game) ? DAYS : played) as Schedule[K];

const appearances = new Map<string, number>();
for (const p of players) appearances.set(p.name, Math.max(p.apps, appearances.get(p.name) ?? 0));

/** Who is it? asks for players who've been about: enough games that a fan has a fair chance. */
const KNOWN = 40;
const who = keep("who");
const faces = squad.filter((p) => (appearances.get(p.id) ?? 0) >= KNOWN).map((p) => p.id);
for (const id of rounds(faces, "who")) {
  if (who.length >= DAYS) break;
  // Nobody comes up again within three months, across the join between one round and the next
  if (!who.slice(-90).includes(id)) who.push(id);
}

/** Every square has at least this many who fit. */
const FIT = 6;
const fit = (a: number, b: number) => players.filter((p) => p.clubs.includes(a) && p.clubs.includes(b)).length;
const shared = CLUBS.map((_, a) => CLUBS.map((__, b) => (a === b ? 0 : fit(a, b))));
const grid = keep("grid");
const squaresOf = (g: { rows: number[]; cols: number[] }) => g.rows.flatMap((r) => g.cols.map((c) => [r, c].toSorted((a, b) => a - b).join()));
for (let deal = 0; grid.length < DAYS; deal++) {
  const picked = shuffled([...CLUBS.keys()], `${deal}:grid`).slice(0, 6);
  const next = { rows: picked.slice(0, 3), cols: picked.slice(3) };
  if (!next.rows.every((r) => next.cols.every((c) => shared[r][c] >= FIT))) continue;
  const recent = new Set(grid.slice(-4).flatMap(squaresOf));
  const yesterday = grid.at(-1);
  if (squaresOf(next).some((s) => recent.has(s))) continue;
  if (yesterday && picked.filter((c) => [...yesterday.rows, ...yesterday.cols].includes(c)).length > 3) continue;
  grid.push(next);
}

/** The consonants with the gaps moved: twos, threes and fours, never where the words really break. */
function gaps(answer: string) {
  const all = consonants(answer);
  const real = fold(answer).split(" ").map(consonants).filter(Boolean).join(" ");
  for (let go = 0; go < 60; go++) {
    const bits: string[] = [];
    for (let i = 0; i < all.length; ) {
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
const LISTS = JSON.parse(readFileSync("data/vowels.json", "utf8")) as Record<"grounds" | "nick" | "clubs" | "man" | "sco" | "goals", string>;
const pairs = (list: string): Clue[] => list.split(";").map((x) => ({ a: x.split("|")[0], n: x.split("|")[1] }));
const plain = (list: string): Clue[] => list.split("|").map((a) => ({ a }));
const known = players.filter((p) => p.apps >= 170 && !p.hint && p.name.includes(" "));
const knownNames = new Set(known.map((p) => p.name));

const clubThemes = CLUBS.map((club, i) => ({ t: `Played for ${club}`, surname: true, q: known.filter((p) => p.clubs.includes(i)).map((p): Clue => ({ a: p.name })) }));
/** How often each theme is in the hat: the longer its list, the more it can stand. */
const others: { t: string; hat: number; q: Clue[] }[] = [
  { t: "Scottish clubs", hat: 3, q: plain(LISTS.clubs) },
  { t: "Grounds", hat: 2, q: pairs(LISTS.grounds) },
  { t: "Ground and club", hat: 2, q: pairs(LISTS.grounds).map((g) => ({ a: `${g.a} and ${g.n}` })) },
  { t: "Player and club, autumn 2026", hat: 4, q: squad.filter((p) => knownNames.has(p.id)).map((p) => ({ a: `${p.id} and ${p.club}` })) },
  { t: "Club nicknames", hat: 1, q: pairs(LISTS.nick) },
  { t: "Managers, December 2026", hat: 1, q: pairs(LISTS.man) },
  { t: "Managed Scotland", hat: 1, q: plain(LISTS.sco) },
  { t: "20 league goals in a season", hat: 1, q: plain(LISTS.goals) },
];

/** Takes the next few from an endless deal, passing over any that won't do today. */
function take(deal: Iterator<string>, count: number, ok: (key: string) => boolean) {
  const got: string[] = [];
  while (got.length < count) {
    const key = deal.next().value!;
    if (ok(key) && !got.includes(key)) got.push(key);
  }
  return got;
}

const byTheme = new Map([...clubThemes, ...others].map((t) => [t.t, t]));
const clubDeal = rounds(clubThemes.map((t) => t.t), "club themes");
const otherDeal = rounds(others.flatMap((t) => Array.from({ length: t.hat }, (_, i) => `${t.t}#${i}`)), "other themes");
const clueDeals = new Map([...byTheme].map(([t, { q }]) => [t, rounds(q.map((c) => c.a).filter((a) => consonants(a).length > 3), t)]));
/** Eight themes a day, three clues to each: more than two minutes' worth. */
const HALF = 4;
const CLUES = 3;
const vowels = keep("vowels");
while (vowels.length < DAYS) {
  const otherToday = new Set<string>();
  while (otherToday.size < HALF) otherToday.add(otherDeal.next().value!.split("#")[0]);
  const names = shuffled([...take(clubDeal, HALF, () => true), ...otherToday], `${vowels.length}:themes`);
  const said = new Set<string>();
  vowels.push(
    names.map((t): Theme => {
      const theme = byTheme.get(t)!;
      const q = take(clueDeals.get(t)!, CLUES, (a) => !said.has(a)).map((a): VowelsClue => {
        said.add(a);
        const note = theme.q.find((c) => c.a === a)!.n;
        return { a, c: gaps(a), ...(note && { n: note }) };
      });
      return { t, ...("surname" in theme && { surname: true }), q };
    }),
  );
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
    const next = waiting.findIndex(([p, , c]) => !lately.has(p) && !today.some((t) => t[0] === p || t[2][3][0] === c[3][0]));
    if (next < 0) waiting.push(byKey.get(careerDeal.next().value!)!);
    else today.push(...waiting.splice(next, 1));
  }
  sequences.push(today.toSorted((a, b) => b[1] - a[1]).map(([p, , c]) => ({ p, c })));
}

const lines = (list: unknown[]) => `[\n${list.map((x) => JSON.stringify(x)).join(",\n")}\n]`;
writeFileSync(FILE, `{\n"who": ${lines(who)},\n"grid": ${lines(grid)},\n"vowels": ${lines(vowels)},\n"sequences": ${lines(sequences)}\n}\n`);
console.log(`${DAYS} days written${only.length > 0 ? `, only ${only.join(" and ")} dealt again` : ""}, the first ${played} kept. ${faces.length} players to guess, ${careers.length} careers.`);
