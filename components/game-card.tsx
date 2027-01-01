import type { ReactNode } from "react";

/** Every game's card: the board on top, and what you do about it underneath. */
export function GameCard({ board, children }: { board: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-[20px] border-3 border-line bg-card text-text shadow-[6px_7px_0_var(--line)]">
      <div className="rounded-t-[16px] bg-board px-3 pt-3.5 pb-4 text-ink">{board}</div>
      <div className="px-4 pt-4 pb-5">{children}</div>
    </div>
  );
}

/** The one line a game says back, read out as it changes. */
export function Say({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="min-h-6 font-semibold">
      {children}
    </p>
  );
}

/** A game that didn't come through. */
export const NotLoaded = () => (
  <p className="font-semibold">That didn&rsquo;t load. Refresh to try again.</p>
);

export const LOST = "That didn’t get through. Try again.";
