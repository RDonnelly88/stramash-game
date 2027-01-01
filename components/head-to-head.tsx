"use client";

import { motion } from "motion/react";

import { useChallenge } from "@/hooks/use-challenge";
import { verdict } from "@/lib/challenge";
import { cn } from "@/lib/cn";
import { POP } from "@/lib/motion";
import { GAMES, type GameKey } from "@/lib/records";

const SAYS = { won: "You win!", lost: "They win.", drew: "A draw." };

/** The player's score beside the one they were sent to beat. Nothing, if they weren't. */
export function HeadToHead({
  game,
  score,
  fresh,
}: {
  game: GameKey;
  score: number | null;
  fresh: boolean;
}) {
  const challenge = useChallenge(game);
  if (!challenge) return null;
  const { result } = GAMES[game];
  const how = verdict(game, score, challenge.score);
  const sides = [
    { name: "You", score, top: how !== "lost" },
    { name: "Them", score: challenge.score, top: how !== "won" },
  ];
  return (
    <section aria-label="Head to head" className="rounded-2xl bg-soft px-4 pt-3 pb-4">
      <h2 className="display text-2xl">{SAYS[how]}</h2>
      <dl className="mt-2.5 grid grid-cols-2 gap-2.5">
        {sides.map((side, i) => (
          <motion.div
            key={side.name}
            initial={fresh ? { scale: 0.6, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...POP, delay: 0.25 + i * 0.2 }}
            className={cn("tile flex flex-col px-3 py-2", side.top && "bg-lime")}
          >
            <dt className="font-medium">{side.name}</dt>
            <dd className="display text-3xl">{result(side.score)}</dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
