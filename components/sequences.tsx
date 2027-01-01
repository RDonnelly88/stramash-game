"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { Go, Quiet } from "@/components/button";
import { CardSkeleton } from "@/components/card-skeleton";
import { FullTime } from "@/components/full-time";
import { GameCard, LOST, NotLoaded, Say } from "@/components/game-card";
import { NameBox } from "@/components/name-box";
import { PlayDay } from "@/components/play-day";
import { useDayGame } from "@/hooks/use-day-game";
import { SCOTTISH } from "@/lib/clubs";
import { cn } from "@/lib/cn";
import { MAX, QUESTIONS, sequencesSquares, type Question } from "@/lib/sequences";
import { playEnd, playFlips, playRight, playWin, playWrong } from "@/lib/sound";

const points = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

/** What there is to ask for next, by how many goes have gone. */
const MORE = ["Next club", "Next club", "Show the player", "Give up"];

export function Sequences() {
  return <PlayDay>{(day) => <Loaded day={day} />}</PlayDay>;
}

function Loaded({ day }: { day: number }) {
  const { game, failed, send } = useDayGame("sequences", day);
  // The question just finished, which stays up until they move on
  const [held, setHeld] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [moved, setMoved] = useState(false);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);

  if (failed) return <NotLoaded />;
  if (!game) return <CardSkeleton />;
  const { view, record } = game;

  if (view.over) {
    return (
      <GameCard
        board={
          <ol className="flex flex-col gap-5">
            {view.questions.map((q, i) => (
              <li key={i}>
                <p className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="display text-xl">{q.player}</span>
                  <span className="font-semibold">
                    {q.state === "right" ? points(q.points) : "Missed"}
                  </span>
                </p>
                <Clubs question={q} turning={ended && i === view.questions.length - 1} small />
              </li>
            ))}
          </ol>
        }
      >
        <FullTime
          game="sequences"
          day={view.day}
          score={view.score}
          rows={sequencesSquares(view)}
          history={view.history}
          fresh={ended}
          perfect={view.score === MAX}
        />
      </GameCard>
    );
  }

  const at = held ?? view.questions.length - 1;
  const q = view.questions[at];

  const go = async (club: string | null) => {
    if (busy) return;
    setBusy(true);
    const after = await send({ goes: [...record.goes, club] });
    setBusy(false);
    if (!after) {
      setSaid(LOST);
      return;
    }
    setMoved(true);
    const now = after.questions[at];
    if (now.state === "open") {
      setSaid(club ? `Not ${club}.` : "");
    } else {
      setHeld(at);
      setSaid(now.state === "right" ? `In. ${points(now.points)}.` : "Missed.");
    }
    if (after.over) {
      setEnded(true);
      if (after.score === MAX) playWin();
      else playEnd();
    } else if (now.state === "right") playRight();
    else if (club) playWrong();
    else playFlips(1, 0);
  };

  return (
    <GameCard
      board={
        <>
          <p className="mb-3 flex items-center justify-between gap-3">
            <span className="display text-xl">
              {at + 1} of {QUESTIONS}
            </span>
            <motion.span
              key={`${at} ${q.points}`}
              initial={moved ? { scale: 1.35 } : false}
              animate={{ scale: 1 }}
              className="display rounded-full border-2 border-ink bg-lime px-3.5 py-1 text-lg"
            >
              {points(q.points)}
            </motion.span>
          </p>
          <Clubs key={at} question={q} turning={moved} />
        </>
      }
    >
      {q.player && <p className="display mb-3 text-2xl">{q.player}</p>}
      {q.state === "open" ? (
        <>
          <NameBox
            // A new box for each question, so nothing's left in it
            key={at}
            names={SCOTTISH}
            // Those on the board, and those already tried
            taken={
              new Set([
                ...q.clubs.flatMap((c) => c.name ?? []),
                ...record.goes.slice(record.goes.length - q.goes).flatMap((g) => g ?? []),
              ])
            }
            least={2}
            label="Which Scottish club?"
            placeholder="Which Scottish club?"
            list="Clubs"
            onPick={go}
          />
          <div className="flex items-center justify-between gap-3">
            <Say>{said}</Say>
            {/* Not disabled while a go is marked, which would drop the keyboard's place. The focus only moves here from the button it replaces */}
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus */}
            <Quiet autoFocus={moved} onClick={() => go(null)}>
              {MORE[q.goes]}
            </Quiet>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <Say>{said}</Say>
          <Go
            // Takes over from the box, so Enter carries on
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            onClick={() => {
              setHeld(null);
              setSaid("");
            }}
          >
            Next
          </Go>
        </div>
      )}
    </GameCard>
  );
}

/** A career from the top down, the club to name last. A club turns over as it's shown. */
function Clubs({
  question,
  turning,
  small,
}: {
  question: Question;
  turning: boolean;
  small?: boolean;
}) {
  const last = question.clubs.length - 1;
  return (
    <ol className="flex flex-col gap-2 [perspective:700px]">
      {question.clubs.map((c, i) => (
        <motion.li
          key={`${i} ${c.name ?? ""}`}
          initial={turning && c.name ? { rotateX: -90, opacity: 0 } : false}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className={cn(
            "tile flex items-center justify-between gap-3 px-3.5",
            small ? "min-h-10 py-1.5" : "min-h-14 py-2",
            !c.name && i !== last && "border-dashed bg-white/35 shadow-none",
            i === last &&
              (question.state === "right"
                ? "bg-lime"
                : question.state === "open" && "bg-ink text-white"),
          )}
        >
          <span className={cn("display", small ? "text-lg" : "text-[clamp(20px,5.8vw,25px)]")}>
            {c.name ?? (i === last ? "?" : <span className="sr-only">Not shown yet</span>)}
          </span>
          {c.years && <span className="shrink-0 font-semibold tabular-nums">{c.years}</span>}
        </motion.li>
      ))}
    </ol>
  );
}
