"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { Quiet } from "@/components/button";
import { CardSkeleton } from "@/components/card-skeleton";
import { FullTime } from "@/components/full-time";
import { GameCard, LOST, NotLoaded, Say } from "@/components/game-card";
import { NameBox } from "@/components/name-box";
import { PlayDay } from "@/components/play-day";
import { useDayGame } from "@/hooks/use-day-game";
import { useNames } from "@/hooks/use-names";
import { cn } from "@/lib/cn";
import { inSquadOn, notInSquadOn } from "@/lib/names";
import { playEnd, playFlips, playWin } from "@/lib/sound";
import { whoSquares, type Clue, type WhoRecord } from "@/lib/who";

/** Seconds between one clue turning over and the next. */
const FLIP = 0.13;

export function WhoIsIt() {
  return <PlayDay>{(day) => <Loaded day={day} />}</PlayDay>;
}

function Loaded({ day }: { day: number }) {
  const { game, failed, send } = useDayGame("who", day);
  const squads = useNames("now");
  const names = squads.filter(inSquadOn(day));
  const everyone = useNames("all");
  // The guess made on this visit, whose clues turn over; earlier ones are just there
  const [turned, setTurned] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);

  if (failed) return <NotLoaded />;
  if (!game) return <CardSkeleton />;
  const { view, record } = game;

  const go = async (next: WhoRecord, guess?: string) => {
    setBusy(true);
    const after = await send(next);
    setBusy(false);
    setLost(!after);
    if (!after) return;
    if (guess) {
      setTurned(guess);
      playFlips(5, FLIP);
    }
    if (after.over) {
      setEnded(true);
      setTimeout(after.found ? playWin : playEnd, guess ? FLIP * 5000 : 0);
    }
  };

  return (
    <GameCard
      board={
        view.lines.length === 0 ? (
          <motion.p
            aria-hidden
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="display grid min-h-32 place-items-center text-8xl text-white [text-shadow:4px_5px_0_var(--ink)]"
          >
            ?
          </motion.p>
        ) : (
          <ol className="flex flex-col gap-4">
            {view.lines.toReversed().map((line) => (
              <motion.li
                layout
                key={line.id}
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              >
                <p className="display mb-1.5 text-xl">{line.id}</p>
                <Clues clues={line.clues} turning={line.id === turned} />
              </motion.li>
            ))}
          </ol>
        )
      }
    >
      {view.over ? (
        <FullTime
          game="who"
          day={view.day}
          score={view.found ? view.lines.length : null}
          rows={whoSquares(view)}
          history={view.history}
          fresh={ended}
          perfect={view.found}
        >
          <p className="text-lg font-semibold">
            {view.answer!.name}, {view.answer!.club}.
          </p>
        </FullTime>
      ) : (
        <>
          <NameBox
            names={names}
            taken={new Set(record.guesses)}
            others={{
              names: squads.length ? notInSquadOn(day, everyone, squads) : [],
              why: "Not in a Premiership squad now.",
            }}
            least={2}
            label="Name a player"
            placeholder="Name a player"
            // Left on while a guess is marked, so a phone's keyboard stays up between guesses
            onPick={(id) => !busy && go({ guesses: [...record.guesses, id] }, id)}
          />
          <div className="flex items-center justify-between gap-3">
            <Say>{lost ? LOST : `${view.left} ${view.left === 1 ? "guess" : "guesses"} left`}</Say>
            <Quiet disabled={busy} onClick={() => go({ ...record, ended: true })}>
              Give up
            </Quiet>
          </div>
        </>
      )}
    </GameCard>
  );
}

const FACE = { right: "bg-right text-white", near: "bg-near", wrong: "" };
const ARROW = { up: "↑", down: "↓" };

function Clues({ clues, turning }: { clues: Clue[]; turning: boolean }) {
  return (
    <ul className="grid grid-cols-[1.6fr_.75fr_1.5fr_.8fr_.8fr] gap-[5px] [perspective:600px]">
      {clues.map((c, i) => (
        <motion.li
          key={c.label}
          initial={turning ? { rotateX: -100, opacity: 0 } : false}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ delay: i * FLIP, type: "spring", stiffness: 260, damping: 16 }}
          className={cn(
            "tile display grid min-h-[54px] content-center px-px py-1 text-center text-[clamp(13px,3.6vw,18px)] break-words",
            FACE[c.state],
          )}
        >
          <span>
            {c.value}
            {c.arrow && (
              <>
                {" "}
                <span aria-hidden>{ARROW[c.arrow]}</span>
                <span className="sr-only">, go {c.arrow === "up" ? "higher" : "lower"}</span>
              </>
            )}
          </span>
          <small className="mt-[3px] font-sans text-[13px] leading-tight font-medium">
            {c.label}
            {c.state === "right" && <span className="sr-only">, right</span>}
          </small>
        </motion.li>
      ))}
    </ul>
  );
}
