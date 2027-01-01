/**
 * A game show's noises, synthesised so there are no files to load. Each plays
 * only in answer to something the player did or a clock they started, and none
 * once sound is off.
 */

let context: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return null;
  if (document.documentElement.getAttribute("data-sound") === "off") return null;
  context ??= new AudioContext();
  // Browsers start it suspended until the page has been interacted with
  if (context.state === "suspended") void context.resume();
  return context;
}

type Note = {
  at?: number;
  from: number;
  to?: number;
  seconds: number;
  peak?: number;
  type?: OscillatorType;
};

function play(notes: Note[]) {
  const ctx = audio();
  if (!ctx) return;
  for (const { at = 0, from, to = from, seconds, peak = 0.12, type = "triangle" } of notes) {
    const start = ctx.currentTime + 0.01 + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }
}

/** A tile picked up or put down. */
export const playPick = (down = false) =>
  play([{ from: down ? 420 : 560, to: down ? 360 : 700, seconds: 0.07, peak: 0.08 }]);

/** Tiles turning over, one after another. */
export const playFlips = (count: number, gap: number) =>
  play(
    Array.from({ length: count }, (_, i) => ({
      at: i * gap,
      from: 300 + i * 40,
      to: 520 + i * 40,
      seconds: 0.06,
      peak: 0.07,
    })),
  );

/** Right: two notes up. */
export const playRight = () =>
  play([
    { from: 660, seconds: 0.12 },
    { at: 0.09, from: 990, seconds: 0.22 },
  ]);

/** Wrong: a low buzz, twice. */
export const playWrong = () =>
  play([
    { from: 150, to: 130, seconds: 0.13, type: "square", peak: 0.05 },
    { at: 0.15, from: 130, to: 105, seconds: 0.2, type: "square", peak: 0.05 },
  ]);

/** The last few seconds going by. */
export const playTick = () => play([{ from: 1100, to: 900, seconds: 0.04, peak: 0.06 }]);

/** The day done, whatever the score. */
export const playEnd = () =>
  play([
    { from: 520, seconds: 0.16 },
    { at: 0.15, from: 440, seconds: 0.16 },
    { at: 0.3, from: 350, seconds: 0.4 },
  ]);

/** The whole lot right: a run up the scale and a chord to finish. */
export const playWin = () =>
  play([
    ...[523, 659, 784].map((from, i) => ({ at: i * 0.09, from, seconds: 0.14 })),
    ...[1047, 1319, 1568].map((from) => ({ at: 0.28, from, seconds: 0.7, peak: 0.09 })),
  ]);
