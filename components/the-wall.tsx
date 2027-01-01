"use client";

import { Heart } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useAnimate, useReducedMotion } from "motion/react";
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
import { longest, split } from "@/lib/names";
import { playEnd, playPick, playRight, playTick, playWin, playWrong } from "@/lib/sound";
import {
  GROUPS,
  LIVES,
  MAX,
  SECONDS,
  TILES,
  wallSquares,
  type WallGroup,
  type WallRecord,
  type WallView,
} from "@/lib/wall";

/** When the bar turns red and the seconds start to be heard. */
const LOW = 30;
const TICKS = 10;

const FILL = ["bg-one", "bg-two", "bg-three", "bg-four"];

export function TheWall() {
  return <PlayDay>{(day) => <Loaded day={day} />}</PlayDay>;
}

function Loaded({ day }: { day: number }) {
  const { game, failed, send } = useDayGame("wall", day);
  if (failed) return <NotLoaded />;
  if (!game) return <CardSkeleton />;
  return <Wall view={game.view} record={game.record} send={send} />;
}

/** How close the last four were. It stays up while the next four are picked. */
function verdict({ last, found }: WallView) {
  if (last === undefined) return "Pick four.";
  if (last === 4) return found === 2 ? "In. Three lives now." : "In.";
  return { 3: "One away.", 2: "Two away." }[last] ?? "Miles off.";
}

function Wall({
  view,
  record,
  send,
}: {
  view: WallView;
  record: WallRecord;
  send: (record: WallRecord) => Promise<WallView | null>;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [ended, setEnded] = useState(false);
  // A ref as well as a state: the clock asks between renders
  const busy = useRef(false);
  const [waiting, setWaiting] = useState(false);
  const [board, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const { phase } = view;

  const go = async (next: WallRecord) => {
    if (busy.current) return null;
    busy.current = true;
    setWaiting(true);
    const after = await send(next);
    busy.current = false;
    setWaiting(false);
    setNote(after ? "" : LOST);
    return after;
  };

  /** Seconds on the clock so far. */
  const took = () =>
    Math.min(SECONDS, Math.round((Date.now() - (record.started ?? Date.now())) / 1000));

  const stop = async () => {
    if (await go({ ...record, stopped: true, took: took() })) {
      setPicked([]);
      playEnd();
    }
  };

  const left = useClock(record.started, SECONDS, phase === "play", (now) => {
    if (now === 0) void stop();
    else if (now <= TICKS) playTick();
  });

  const pick = async (tile: number) => {
    if (phase !== "play" || busy.current || view.groups.some((g) => g.tiles.includes(tile))) return;
    const has = picked.includes(tile);
    playPick(has);
    const four = has ? picked.filter((t) => t !== tile) : [...picked, tile];
    setPicked(four);
    setNote("");
    if (four.length < 4) return;
    if (record.fours.some((f) => four.every((t) => f.includes(t)))) {
      setPicked([]);
      setNote("Tried those.");
      return;
    }
    const after = await go({ ...record, fours: [...record.fours, four], took: took() });
    setPicked([]);
    if (!after) return;
    if (after.last === 4) (after.found === GROUPS.length ? playWin : playRight)();
    else {
      (after.phase === "play" ? playWrong : playEnd)();
      if (!reduce && board.current) {
        animate(board.current, { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.36 });
      }
    }
  };

  const mark = async (had: boolean) => {
    const { shown: _, ...rest } = record;
    const after = await go({ ...rest, links: [...record.links, had] });
    if (after?.phase !== "end") return;
    setEnded(true);
    if (after.score === MAX) playWin();
  };

  const asked = record.links.length;
  const playing = phase === "ready" || phase === "play";

  return (
    <GameCard
      board={
        <>
          {playing && (
            <Clock left={left} seconds={SECONDS} low={LOW}>
              {phase === "play" && view.found > 1 && <Lives left={view.lives} />}
            </Clock>
          )}
          {phase === "end" ? (
            <ol className="flex flex-col gap-2">
              {view.groups.map((g, i) => (
                <Answer
                  key={i}
                  group={g}
                  names={g.tiles.map((t) => view.tiles[t])}
                  fill={FILL[i]}
                  delay={ended ? i * 0.12 : null}
                />
              ))}
            </ol>
          ) : (
            <LayoutGroup>
              <div ref={board} className="grid grid-cols-4 gap-x-[5px] gap-y-2">
                {phase === "ready"
                  ? Array.from({ length: TILES }, (_, i) => <Hidden key={i} at={i} />)
                  : order(view).map(({ tile, row }) => (
                      <Tile
                        key={tile}
                        name={view.tiles[tile]}
                        whole={view.clubs}
                        fill={row === null ? null : FILL[row]}
                        faded={phase === "link" && row !== asked}
                        picked={picked.includes(tile)}
                        waiting={waiting && picked.length === 4 && picked.includes(tile)}
                        still={phase !== "play" || row !== null}
                        onPick={() => pick(tile)}
                      />
                    ))}
              </div>
            </LayoutGroup>
          )}
        </>
      }
    >
      {phase === "end" ? (
        <FullTime
          game="wall"
          day={view.day}
          score={view.score}
          rows={wallSquares(view)}
          history={view.history}
          fresh={ended}
          perfect={view.score === MAX}
        >
          <p className="font-semibold">{tally(view)}</p>
        </FullTime>
      ) : (
        <>
          <Say>
            {note ||
              (phase === "ready"
                ? `${MAX} points up for grabs.`
                : phase === "play"
                  ? verdict(view)
                  : `${view.found} of ${GROUPS.length} found. What links these?`)}
          </Say>
          <AnimatePresence mode="popLayout">
            {phase === "link" && record.shown && (
              <motion.p
                key={asked}
                aria-live="polite"
                initial={{ rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className={cn(
                  "display mt-2 rounded-xl border-2 border-ink px-4 py-3 text-2xl text-ink",
                  FILL[asked],
                )}
              >
                {view.groups[asked].link}
              </motion.p>
            )}
          </AnimatePresence>
          <div className="mt-3 flex items-center justify-end gap-1.5">
            {phase === "ready" && (
              <Go disabled={waiting} onClick={() => go({ ...record, started: Date.now() })}>
                Start
              </Go>
            )}
            {phase === "play" && (
              <Quiet disabled={waiting} onClick={stop}>
                Give up
              </Quiet>
            )}
            {phase === "link" && !record.shown && (
              <Go disabled={waiting} onClick={() => go({ ...record, shown: true })}>
                Show link
              </Go>
            )}
            {phase === "link" && record.shown && (
              <>
                <Quiet disabled={waiting} onClick={() => mark(false)}>
                  Missed it
                </Quiet>
                <Go disabled={waiting} onClick={() => mark(true)}>
                  Got it
                </Go>
              </>
            )}
          </div>
        </>
      )}
    </GameCard>
  );
}

const counted = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

/** What the points were for, and how long the lot took if they found it all. */
function tally(view: WallView) {
  const parts = [
    counted(view.found, "group"),
    counted(view.groups.filter((g) => g.had).length, "link"),
  ];
  if (view.found === GROUPS.length && view.took) parts.push(counted(view.took, "second"));
  return `${parts.join(", ")}.`;
}

/** Groups that are in go to the top, a row each; the rest stay as they were laid out. */
function order(view: WallView) {
  const placed = view.groups.flatMap((g, row) =>
    g.tiles.map((tile) => ({ tile, row: row as number | null })),
  );
  const rest = view.tiles.flatMap((_, tile) =>
    placed.some((p) => p.tile === tile) ? [] : { tile, row: null },
  );
  return [...placed, ...rest];
}

function Lives({ left }: { left: number }) {
  return (
    <span role="img" aria-label={`${left} ${left === 1 ? "life" : "lives"} left`} className="flex">
      {Array.from({ length: LIVES }, (_, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0 }}
          animate={{ scale: i < left ? 1 : 0.8 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
        >
          <Heart className={cn("size-6", i < left ? "fill-ink" : "opacity-35")} aria-hidden />
        </motion.span>
      ))}
    </span>
  );
}

const TILE =
  "tile display min-h-[74px] min-w-0 px-0 py-1 text-center text-[clamp(11px,min(4.3vw,32vw/var(--l)),21px)]";

function Hidden({ at }: { at: number }) {
  return (
    <motion.div
      aria-hidden
      exit={{ opacity: 0 }}
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: at * 0.025, type: "spring", stiffness: 420, damping: 20 }}
      className={cn(TILE, "grid place-items-center text-2xl")}
    >
      ?
    </motion.div>
  );
}

function Tile({
  name,
  whole,
  fill,
  faded,
  picked,
  waiting,
  still,
  onPick,
}: {
  name: string;
  /** A club's name, which isn't a first name and a surname */
  whole: boolean;
  fill: string | null;
  faded: boolean;
  picked: boolean;
  waiting: boolean;
  /** Can't be picked: it's in, or the picking's over */
  still: boolean;
  onPick: () => void;
}) {
  const { first, last } = whole ? { first: "", last: name } : split(name);
  return (
    <motion.button
      type="button"
      layout
      // Off, but still where the keyboard was: a disabled button would lose its place
      aria-disabled={still || undefined}
      aria-pressed={picked}
      onClick={onPick}
      initial={{ rotateY: 90 }}
      animate={{ rotateY: 0, opacity: faded ? 0.35 : 1, scale: waiting ? 0.94 : 1 }}
      whileTap={still ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      style={{ "--l": longest(last), zIndex: fill ? 1 : 0 } as React.CSSProperties}
      className={cn(TILE, fill, picked && "translate-y-[3px] bg-ink text-white shadow-none")}
    >
      {first && (
        <small className="mb-[3px] block font-sans text-[13px] leading-tight font-medium">
          {first}{" "}
        </small>
      )}
      {last}
    </motion.button>
  );
}

/** A group at the end: its link, its four, and where the link was hiding. */
function Answer({
  group,
  names,
  fill,
  delay,
}: {
  group: WallGroup;
  names: string[];
  fill: string;
  delay: number | null;
}) {
  return (
    <motion.li
      initial={delay === null ? false : { x: -30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: delay ?? 0, type: "spring", stiffness: 380, damping: 24 }}
      className={cn(
        "rounded-[9px] border-2 border-ink px-2.5 pt-2.5 pb-3 text-center text-[15px] leading-snug text-ink shadow-[0_3px_0_var(--ink)]",
        fill,
      )}
    >
      <b className="display mb-1 block text-xl">{group.link}</b>
      {names.map((name, i) => (
        <span key={name}>
          {i > 0 && ", "}
          <span className="whitespace-nowrap">
            <Marked name={name} part={group.hidden?.[i]} />
          </span>
        </span>
      ))}
    </motion.li>
  );
}

const PLAIN = (text: string) => text.normalize("NFKD").replaceAll(/\p{M}/gu, "").toLowerCase();

function Marked({ name, part }: { name: string; part?: string }) {
  const at = part ? PLAIN(name).lastIndexOf(part) : -1;
  if (at < 0) return name;
  return (
    <>
      {name.slice(0, at)}
      <u className="font-extrabold underline-offset-[3px]">{name.slice(at, at + part!.length)}</u>
      {name.slice(at + part!.length)}
    </>
  );
}
