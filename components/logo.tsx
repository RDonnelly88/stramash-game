"use client";

import { motion } from "motion/react";

const jump = (i: number) => ({ y: [0, -9, 0], transition: { delay: i * 0.035, duration: 0.32 } });

/** A football with a panel knocked loose, as on the icon in `app/icon.svg`. */
function Ball() {
  return (
    <svg viewBox="7 0 51 60" className="mr-2 h-10 shrink-0 overflow-visible" aria-hidden>
      <g stroke="#1b1035" strokeWidth="2.6" strokeLinejoin="round">
        <path
          d="M44.3 31L54.9 27.6A23.5 23.5 0 0 1 47.3 50.8L40.8 41.9Z"
          fill="#ff9ed2"
          transform="translate(0.4 0.1) rotate(-5 49.1 38.6)"
        />
        <path
          d="M37.7 44.1L44.2 53.1A23.5 23.5 0 0 1 19.8 53.1L26.3 44.1Z"
          fill="#ff9ed2"
          transform="translate(0 0.8) rotate(5 32 51)"
        />
        <path
          d="M23.2 41.9L16.7 50.8A23.5 23.5 0 0 1 9.1 27.6L19.7 31Z"
          fill="#ff9ed2"
          transform="translate(-0.2 0.1) rotate(-5 14.9 38.6)"
        />
        <path
          d="M20.8 27.4L10.3 24A23.5 23.5 0 0 1 30.1 9.6L30.1 20.6Z"
          fill="#ff9ed2"
          transform="translate(-0.2 -0.3) rotate(4 21.4 18.4)"
        />
        <path
          d="M32 23.5L41 30.1L37.6 40.7L26.4 40.7L23 30.1Z"
          fill="#fff"
          transform="rotate(10 32 33)"
        />
        <motion.g
          variants={{
            still: { x: 0, y: 0 },
            jump: { x: [0, 6, 0], y: [0, -8, 0], transition: { duration: 0.4 } },
          }}
        >
          <path
            d="M33.9 20.6L33.9 9.6A23.5 23.5 0 0 1 53.7 24L43.2 27.4Z"
            fill="#c9f24b"
            transform="translate(2.9 -4) rotate(14 42.6 18.4)"
          />
        </motion.g>
      </g>
    </svg>
  );
}

/** The ball, then the name with its letters all at odds. They jump when it's pointed at. */
export function Logo() {
  return (
    <motion.span
      initial="still"
      whileHover="jump"
      className="display flex items-center text-[34px] [text-shadow:2px_3px_0_var(--line)]"
      role="img"
      aria-label="Stramash"
    >
      <Ball />
      {"Stramash".split("").map((letter, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={
            i % 2 ? "inline-block translate-y-0.5 rotate-[4deg]" : "inline-block rotate-[-5deg]"
          }
          variants={{ still: { y: 0 }, jump: jump(i) }}
        >
          {letter}
        </motion.span>
      ))}
    </motion.span>
  );
}
