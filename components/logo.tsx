"use client";

import { motion } from "motion/react";

/** The name, its letters all at odds with each other. They jump when it's pointed at. */
export function Logo() {
  return (
    <motion.span initial="still" whileHover="jump" className="display flex items-center text-[34px] [text-shadow:2px_3px_0_var(--line)]" role="img" aria-label="Stramash">
      {"Stramash".split("").map((letter, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={i % 2 ? "inline-block translate-y-0.5 rotate-[4deg]" : "inline-block rotate-[-5deg]"}
          variants={{ still: { y: 0 }, jump: { y: [0, -9, 0], transition: { delay: i * 0.035, duration: 0.32 } } }}
        >
          {letter}
        </motion.span>
      ))}
    </motion.span>
  );
}
