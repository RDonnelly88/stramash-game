"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Confetti } from "@/components/confetti";
import { HeadToHead } from "@/components/head-to-head";
import { CardButton, ChallengeButton, ShareButton } from "@/components/share-buttons";
import { StatRow } from "@/components/stat-row";
import { useCountdown } from "@/hooks/use-countdown";
import { usePlayDay } from "@/hooks/use-play-day";
import { shareChallenge } from "@/lib/challenge";
import { cn } from "@/lib/cn";
import { lateDays } from "@/lib/late";
import { POP } from "@/lib/motion";
import { dayNumber, londonDate } from "@/lib/puzzle";
import { GAMES, GAME_KEYS, byDay, shareGame, shareLink, stats, type GameKey } from "@/lib/records";
import { emoji, type Square } from "@/lib/squares";

/** Under a finished day, the same for every game: how it went, sharing it, the player's numbers and the next game. */
export function FullTime({
  game,
  day,
  score,
  rows,
  history,
  fresh,
  perfect,
  children,
}: {
  game: GameKey;
  day: number;
  score: number | null;
  rows: Square[][];
  history?: Record<string, number | null>;
  /** Whether it ended just now, rather than on an earlier visit: only a fresh one celebrates */
  fresh: boolean;
  perfect: boolean;
  children?: ReactNode;
}) {
  const { title, href, result } = GAMES[game];
  const { late } = usePlayDay();
  const left = useCountdown();
  // Taken as it ended: counted to today, whichever day was played
  const [record] = useState(() =>
    stats(game, byDay(history), dayNumber(londonDate(new Date())), lateDays(game)),
  );
  const next = GAMES[GAME_KEYS[(GAME_KEYS.indexOf(game) + 1) % GAME_KEYS.length]];
  const query = late ? `?day=${day}` : "";
  return (
    <div className="flex flex-col gap-5">
      <motion.p
        aria-live="polite"
        initial={fresh ? { scale: 1.5, rotate: -8, opacity: 0 } : false}
        animate={{ scale: 1, rotate: -2, opacity: 1 }}
        transition={POP}
        className={cn(
          "display self-start rounded-2xl border-3 border-ink px-5 pt-2.5 pb-3 text-5xl text-ink shadow-[4px_5px_0_var(--ink)]",
          perfect ? "bg-lime" : "bg-pink",
        )}
      >
        {result(score)}
      </motion.p>
      {children}
      <HeadToHead game={game} score={score} fresh={fresh} />
      <div className="flex flex-wrap items-center gap-1">
        <ShareButton
          text={() =>
            shareGame(game, day, score, emoji(rows), shareLink(window.location.origin, href, day))
          }
        />
        <ChallengeButton text={() => shareChallenge(game, day, score, window.location.origin)} />
        <CardButton card={{ day, title, result: result(score), rows }} />
      </div>
      <StatRow stats={record} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href={`${next.href}${query}` as Route}
          className="display group inline-flex min-h-11 items-center gap-1.5 text-[19px]"
        >
          {next.title}{" "}
          <ArrowRight
            className="size-5 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </Link>
        {!late && (
          <p className="text-sm font-medium text-muted">
            New one in <span className="font-bold text-text tabular-nums">{left}</span>
          </p>
        )}
      </div>
      {fresh && perfect && <Confetti />}
    </div>
  );
}
