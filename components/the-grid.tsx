"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";

import { Quiet } from "@/components/button";
import { CardSkeleton } from "@/components/card-skeleton";
import { FullTime } from "@/components/full-time";
import { GameCard, LOST, NotLoaded, Say } from "@/components/game-card";
import { NameBox } from "@/components/name-box";
import { PlayDay } from "@/components/play-day";
import { useDayGame } from "@/hooks/use-day-game";
import { useNames } from "@/hooks/use-names";
import { cn } from "@/lib/cn";
import { SIZE, SQUARES, gridSquares, type GridRecord, type GridView } from "@/lib/grid";
import { longest, split } from "@/lib/names";
import { playEnd, playRight, playWin, playWrong } from "@/lib/sound";

export function TheGrid() {
  return <PlayDay>{(day) => <Loaded day={day} />}</PlayDay>;
}

const firstEmpty = (view: GridView) => view.squares.findIndex((s) => !s.player);

/** How the last shot went, in a line. */
function verdict({ last }: GridView) {
  if (!last) return "";
  if (last.verdict === "in") return `${last.name}. In.`;
  if (last.verdict === "unsure") return `Not sure about ${last.name}. Free shot.`;
  return `${last.name}: only ${last.clubs.join(", ") || "games we can’t place"}.`;
}

function Loaded({ day }: { day: number }) {
  const { game, failed, send } = useDayGame("grid", day);
  const names = useNames("all");
  const box = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  // The square just shot at: a hit drops in, a miss shakes. `go` starts the shake again for a second miss
  const [shot, setShot] = useState<{ square: number; hit: boolean; go: number } | null>(null);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);

  if (failed) return <NotLoaded />;
  if (!game) return <CardSkeleton />;
  const { view, record } = game;
  const at = view.over
    ? -1
    : picked !== null && !view.squares[picked].player
      ? picked
      : firstEmpty(view);
  const clubs = (i: number) => `${view.rows[Math.floor(i / SIZE)]} and ${view.cols[i % SIZE]}`;

  const go = async (next: GridRecord) => {
    setBusy(true);
    const after = await send(next);
    setBusy(false);
    if (!after) {
      setSaid(LOST);
      return null;
    }
    if (after.over) {
      setEnded(true);
      if (after.score === SQUARES) playWin();
      else playEnd();
    }
    return after;
  };

  const shoot = async (player: string) => {
    const after = await go({ shots: [...record.shots, { square: at, player }] });
    if (!after) return;
    const hit = after.last?.verdict === "in";
    setShot({ square: at, hit, go: (shot?.go ?? 0) + 1 });
    setSaid(verdict(after));
    if (hit) setPicked(null);
    if (!after.over) {
      if (hit) playRight();
      else playWrong();
      box.current?.focus({ preventScroll: true });
    }
  };

  return (
    <GameCard
      board={
        <Board
          view={view}
          at={at}
          shot={shot}
          onPick={(i) => {
            setPicked(i);
            box.current?.focus();
          }}
        />
      }
    >
      {view.over ? (
        <>
          <FullTime
            game="grid"
            day={view.day}
            score={view.score}
            rows={gridSquares(view)}
            history={view.history}
            fresh={ended}
            perfect={view.score === SQUARES}
          >
            {said && <Say>{said}</Say>}
          </FullTime>
          <div className="mt-5 flex flex-col gap-1">
            {view.squares.map((s, i) => (
              <details key={i} className="group rounded-xl border-2 border-edge open:bg-soft">
                <summary className="display flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-[17px]">
                  {clubs(i)} <span className="text-muted">{s.fit}</span>
                </summary>
                <p className="px-3 pb-3 text-[15px]">{s.who!.join(", ")}</p>
              </details>
            ))}
          </div>
        </>
      ) : (
        <>
          <NameBox
            ref={box}
            names={names}
            taken={new Set(view.squares.flatMap((s) => s.player ?? []))}
            least={3}
            label={`Name a player for ${clubs(at)}`}
            placeholder={clubs(at)}
            // Left on while a shot's marked, so a phone's keyboard stays up between shots
            onPick={(id) => !busy && shoot(id)}
          />
          <Say>{said}</Say>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">
              {view.left} {view.left === 1 ? "shot" : "shots"} left
            </p>
            <Quiet
              disabled={busy}
              onClick={() => {
                setSaid("");
                void go({ ...record, ended: true });
              }}
            >
              Give up
            </Quiet>
          </div>
        </>
      )}
    </GameCard>
  );
}

function Board({
  view,
  at,
  shot,
  onPick,
}: {
  view: GridView;
  at: number;
  shot: { square: number; hit: boolean; go: number } | null;
  onPick: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-[1.02fr_repeat(3,1fr)] gap-x-[7px] gap-y-2">
      <span aria-hidden />
      {view.cols.map((c) => (
        <span
          key={c}
          className="display grid items-end pb-[3px] text-center text-[clamp(13px,3.7vw,20px)]"
        >
          {c}
        </span>
      ))}
      {view.rows.map((row, r) => (
        <div key={row} className="contents">
          <span className="display grid items-center text-[clamp(13px,3.7vw,20px)]">{row}</span>
          {view.cols.map((col, c) => {
            const i = r * SIZE + c;
            const { name, fit } = view.squares[i];
            const short = name ? split(name).last : "";
            const mine = shot?.square === i;
            return (
              <motion.button
                // A shot at the square mounts it again, so the drop or the shake plays from the start
                key={mine ? `${i}:${shot.go}` : i}
                type="button"
                aria-label={`${row} and ${col}${name ? `, ${name}` : ""}`}
                aria-pressed={i === at}
                disabled={!!name || view.over}
                onClick={() => onPick(i)}
                initial={mine && shot.hit ? { scale: 1.6, rotate: 10, opacity: 0 } : false}
                animate={
                  mine && !shot.hit
                    ? { x: [0, -7, 7, -5, 5, 0] }
                    : { scale: 1, rotate: 0, opacity: 1, x: 0 }
                }
                transition={
                  mine && shot.hit
                    ? { type: "spring", stiffness: 460, damping: 17 }
                    : { duration: 0.35 }
                }
                style={{ "--l": short ? longest(short) : 9 } as React.CSSProperties}
                className={cn(
                  "tile display aspect-square min-w-0 p-0 text-[clamp(11px,min(4vw,30vw/var(--l)),20px)] break-words",
                  name && "bg-right text-white",
                  !name && view.over && "bg-white/45",
                  i === at && "translate-y-[3px] bg-ink text-white shadow-none",
                )}
              >
                {short || <small className="font-sans text-[13px] font-medium">{fit} fit</small>}
              </motion.button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
