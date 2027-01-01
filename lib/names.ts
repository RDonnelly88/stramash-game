/** Someone who can be named in a game. Nothing here says which clubs they had. */
export type Named = { n: string; h?: string; k?: string };

/** Someone in the squads now or since the first day: suggested from day `f`, or always, until the day before `u`, or still. */
export type SquadName = Named & { f?: number; u?: number };

export const inSquadOn = (day: number) => (p: SquadName) =>
  (p.f ?? 1) <= day && day < (p.u ?? Infinity);

/** What a player is called in a record: the name, and what tells two men of the same name apart. */
export const idOf = (p: { n: string; h?: string }) => (p.h ? `${p.n} (${p.h})` : p.n);

/** Names as typed on a phone: no accents, no apostrophes, hyphens as spaces, any case. */
export function fold(text: string) {
  return text
    .replaceAll(/[øØ]/g, "o")
    .replaceAll(/[łŁ]/g, "l")
    .replaceAll(/[đĐ]/g, "d")
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("-", " ")
    .replaceAll(/[^a-z ]/g, "");
}

/** First names small, surnames large: what fits on a tile. A one-word name is all surname. */
export function split(name: string) {
  const i = name.indexOf(" ");
  return i < 0 ? { first: "", last: name } : { first: name.slice(0, i), last: name.slice(i + 1) };
}

/** The longest unbroken run of letters, which decides how big a name can be set. */
export const longest = (name: string) => Math.max(6, ...name.split(/[ -]/).map((w) => w.length));

/** The first few whose name, or any word of it, starts with what's been typed. */
export function suggest(
  people: Named[],
  typed: string,
  least: number,
  taken: ReadonlySet<string>,
  most = 8,
) {
  const q = fold(typed).trim();
  if (q.length < least) return [];
  const hits: Named[] = [];
  for (const p of people) {
    if (hits.length === most) break;
    const said = [fold(p.n), p.k].some((k) => k && (k.startsWith(q) || k.includes(` ${q}`)));
    if (said && !taken.has(idOf(p))) hits.push(p);
  }
  return hits;
}

/** Everyone who isn't in a squad on a day, for saying so when they're typed. Someone about to join one isn't told he's in none. */
export function notInSquadOn(day: number, everyone: Named[], squads: SquadName[]) {
  const here = new Set(
    squads.flatMap((p) => (day < (p.u ?? Infinity) ? [fold(p.n), ...(p.k ? [p.k] : [])] : [])),
  );
  return everyone.filter((p) => !here.has(fold(p.n)));
}

/** How many letters apart two strings are: wrong, missing or extra. Gives up past `limit`. */
export function slips(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}
