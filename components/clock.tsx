import { motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Time left, as numbers and as a bar running down. Turns red near the end. */
export function Clock({
  left,
  seconds,
  low,
  children,
}: {
  left: number;
  seconds: number;
  low: number;
  children?: ReactNode;
}) {
  return (
    <div className="display mb-3 flex items-center gap-2.5 text-3xl tabular-nums">
      <span role="timer">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </span>
      <div
        aria-hidden
        className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white"
      >
        <motion.div
          className={cn("h-full", left <= low ? "bg-low" : "bg-ink")}
          initial={false}
          animate={{ width: `${(left / seconds) * 100}%` }}
          transition={{ duration: 0.3, ease: "linear" }}
        />
      </div>
      {children}
    </div>
  );
}
