"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";

import { Go, Quiet } from "@/components/button";
import { CardSkeleton } from "@/components/card-skeleton";
import { Clock } from "@/components/clock";
import { FullTime } from "@/components/full-time";
import { GameCard, LOST, NotLoaded, Say } from "@/components/game-card";
import { PlayDay } from "@/components/play-day";
import { useClock } from "@/hooks/use-clock";
import { useDayGame } from "@/hooks/use-day-game";
import { cn } from "@/lib/cn";
import { playEnd, playPick, playRight, playTick, playWin, playWrong } from "@/lib/sound";
import { SECONDS, vowelsSquares, type VowelsRecord, type VowelsView } from "@/lib/vowels";

const LOW = 20;
const TICKS = 10;

export function MissingVowels() {
  return <PlayDay>{(day) => <Loaded day={day} />}</PlayDay>;
}

function Loaded({ day }: { day: number }) {
  const { game, failed, send } = useDayGame("vowels", day);
  if (failed) return <NotLoaded />;
  if (!game) return <CardSkeleton />;
  return <Vowels view={game.view} record={game.record} send={send} />;
}

const inFull = ({ answer, note }: { answer: string; note?: string }) =>
  note ? `${answer} (${note})` : answer;

function Vowels({
  view,
  record,
  send,
}: {
  view: VowelsView;
  record: VowelsRecord;
  send: (record: VowelsRecord) => Promise<VowelsView | null>;
}) {
  const [text, setText] = useState("");
  const [said, setSaid] = useState("");
  const [ended, setEnded] = useState(false);
  const busy = useRef(false);
  const box = useRef<HTMLInputElement>(null);
  const { phase } = view;

  const go = async (next: VowelsRecord) => {
    if (busy.current) return null;
    busy.current = true;
    const after = await send(next);
    busy.current = false;
    if (!after) setSaid(LOST);
    else if (after.phase === "end") {
      setEnded(true);
      if (after.done.every((d) => d.right)) playWin();
      else playEnd();
    }
    return after;
  };

  const left = useClock(record.started, SECONDS, phase === "play", (now) => {
    if (now === 0) void go({ ...record, stopped: true });
    else if (now <= TICKS) playTick();
  });

  const answer = async (said: string | null) => {
    const after = await go({ ...record, said: [...record.said, said] });
    box.current?.focus({ preventScroll: true });
    if (!after || after.phase === "end") return;
    if (after.refused) {
      setSaid("No.");
      playWrong();
      box.current?.select();
      return;
    }
    setText("");
    const gone = after.done.at(-1)!;
    setSaid(gone.right ? `${inFull(gone)}. In.` : `It was ${inFull(gone)}.`);
    if (gone.right) playRight();
    else playPick(true);
  };

  if (phase === "end") {
    return (
      <GameCard
        board={
          <ul className="flex flex-col gap-[7px]">
            {view.done.map((d, i) => (
              <motion.li
                key={i}
                initial={ended ? { x: -24, opacity: 0 } : false}
                animate={{ x: 0, opacity: 1 }}
                transition={{
                  delay: Math.min(i, 12) * 0.05,
                  type: "spring",
                  stiffness: 380,
                  damping: 26,
                }}
                className={cn(
                  "tile grid grid-cols-[1fr_1.15fr] items-center gap-2.5 px-3 py-2 leading-tight font-semibold shadow-none",
                  d.right && "bg-lime",
                )}
              >
                <span className="display">{d.text}</span>
                <span>
                  {d.answer}
                  {d.note && <small className="block text-[13px] font-medium">{d.note}</small>}
                  <span className="sr-only">{d.right ? ", right" : ", missed"}</span>
                </span>
              </motion.li>
            ))}
          </ul>
        }
      >
        <FullTime
          game="vowels"
          day={view.day}
          score={view.right}
          rows={vowelsSquares(view)}
          history={view.history}
          fresh={ended}
          perfect={view.done.length > 0 && view.right === view.done.length}
        />
      </GameCard>
    );
  }

  return (
    <GameCard
      board={
        <>
          <Clock left={left} seconds={SECONDS} low={LOW}>
            {phase === "play" && (
              <motion.span
                key={view.right}
                initial={{ scale: 1.7 }}
                animate={{ scale: 1 }}
                aria-label={`${view.right} right`}
              >
                {view.right}
              </motion.span>
            )}
          </Clock>
          <div aria-live="polite">
            {view.clue ? (
              <>
                <p className="display text-center text-xl">{view.clue.theme}</p>
                <Letters key={view.done.length} text={view.clue.text} />
              </>
            ) : (
              <Letters text="GTT NGS TC HDN" />
            )}
          </div>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) void answer(text);
        }}
      >
        {phase === "play" && (
          <input
            ref={box}
            // The clock's running from the moment this shows
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="go"
            aria-label="Your answer"
            placeholder="Your answer"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mb-3 min-h-13 w-full rounded-xl border-2 border-edge bg-soft px-4 py-2 text-[17px] font-semibold text-text placeholder:font-normal placeholder:text-muted placeholder:opacity-100"
          />
        )}
        <Say>{said}</Say>
        <div className="mt-3 flex items-center justify-end gap-1.5">
          {phase === "ready" ? (
            <Go onClick={() => go({ ...record, started: Date.now() })}>Start</Go>
          ) : (
            <>
              <Quiet onClick={() => go({ ...record, stopped: true })}>Give up</Quiet>
              <Quiet onClick={() => answer(null)}>Pass</Quiet>
              <Go type="submit">Go</Go>
            </>
          )}
        </div>
      </form>
    </GameCard>
  );
}

/** The consonants, dropping in one at a time. Each block of them stays in one piece at the end of a line. */
function Letters({ text }: { text: string }) {
  const blocks = text.split(" ");
  return (
    <p className="display my-3 flex min-h-[2.3em] flex-wrap items-center justify-center gap-x-[0.32em] text-[clamp(34px,10.5vw,56px)] leading-[1.15] tracking-[0.03em]">
      <span className="sr-only">{text}</span>
      {blocks.map((block, b) => (
        <span key={b} aria-hidden className="inline-flex">
          {block.split("").map((letter, i) => (
            <motion.span
              key={i}
              initial={{ y: -18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: (blocks.slice(0, b).join("").length + i) * 0.02,
                type: "spring",
                stiffness: 520,
                damping: 22,
              }}
            >
              {letter}
            </motion.span>
          ))}
        </span>
      ))}
    </p>
  );
}
