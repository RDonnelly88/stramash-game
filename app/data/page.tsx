import type { Metadata } from "next";
import { MAIN, PageHead } from "@/components/page-head";
import { GameCard } from "@/components/game-card";
import { pairs } from "@/lib/server/data";

const HELP = "17 clubs, 2013 to now.";

export const metadata: Metadata = { title: "The data", description: HELP };

const count = new Intl.NumberFormat("en-GB");

/** What was counted when the data was checked. The first two and the last come from the season tables, which are settled. */
const CHECKS = [
  { got: 225, of: 238, what: "club seasons with an appearance table" },
  { got: 574, of: 574, what: "Thistle Archive facts matched" },
  { got: pairs.backed, of: pairs.pairs, what: "player and club pairs backed by the player’s own career record" },
  { got: 171, of: 196, what: "club seasons not short of starts" },
];

const GAPS = [
  "25 club seasons are short of starts. Career records from each player’s own page fill in who played.",
  "Inverness since 2018 and Hamilton in 2013–14 have no table, so they come from career records alone.",
  `${count.format(pairs.tableOnly)} pairs rest on the club’s table alone, as the player has no page.`,
  `${count.format(pairs.unsure)} player and club pairs are uncertain. They never cost a shot.`,
  `The grid counts clubs from before 2013 too, from each player’s own career record. ${count.format(pairs.noRecord)} have none, so they never cost a shot.`,
  "Sequences only asks about careers where every club is backed up twice over.",
  "Falkirk, Livingston and St Johnstone have no table yet this season.",
  "Squads are checked against Wikipedia twice a week.",
  "Visits to the site are counted, without cookies.",
];

export default function DataPage() {
  return (
    <main className={MAIN}>
      <PageHead title="The data" help={HELP} />
      <GameCard
        board={
          <ul className="grid grid-cols-2 gap-x-3.5 gap-y-5 leading-snug font-medium">
            {CHECKS.map((c) => (
              <li key={c.what}>
                <b className="display mb-1 block text-[clamp(27px,8vw,42px)]">
                  {count.format(c.got)} <small className="text-[0.55em]">of {count.format(c.of)}</small>
                </b>
                {c.what}
              </li>
            ))}
          </ul>
        }
      >
        <ul className="list-disc space-y-2 pl-4.5">
          {GAPS.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </GameCard>
    </main>
  );
}
