"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const COLOURS = ["var(--lime)", "var(--pink)", "var(--two)", "var(--four)", "#ffffff"];

/** Thrown up from the middle of the screen when the lot is right. Nothing at all under reduced motion. */
export function Confetti() {
  const reduce = useReducedMotion();
  // Each piece's flight is fixed for the life of the burst
  const [pieces] = useState(() =>
    Array.from({ length: 80 }, (_, i) => ({
      x: (Math.random() - 0.5) * Math.min(window.innerWidth, 900),
      up: 180 + Math.random() * 280,
      spin: (Math.random() - 0.5) * 1080,
      width: 8 + Math.random() * 8,
      delay: Math.random() * 0.14,
      colour: COLOURS[i % COLOURS.length],
    })),
  );
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed top-[40%] left-1/2 z-50">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block h-4 rounded-[3px] border-2 border-ink"
          style={{ width: p.width, background: p.colour }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: p.x, y: [0, -p.up, -p.up + 700], rotate: p.spin, opacity: [1, 1, 0] }}
          transition={{ duration: 2.2, delay: p.delay, ease: "easeOut", times: [0, 0.3, 1] }}
        />
      ))}
    </div>
  );
}
