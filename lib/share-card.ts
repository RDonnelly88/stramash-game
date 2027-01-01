import type { Square } from "./squares";

const SIZE = 1080;
const INK = "#1b1035";
const FILL: Record<Square, string> = {
  right: "#c9f24b",
  near: "#ffb300",
  wrong: "#ffffff",
  one: "#c9f24b",
  two: "#ffe14d",
  three: "#d3bcff",
  four: "#8ff0e4",
};

export type Card = { day: number; title: string; result: string; rows: Square[][] };

/** A box with the page's thick outline and hard shadow. */
function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string,
  drop: number,
) {
  for (const [dx, dy, colour] of [
    [drop, drop, INK],
    [0, 0, fill],
  ] as const) {
    ctx.beginPath();
    ctx.roundRect(x + dx, y + dy, w, h, radius);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.stroke();
  }
}

/** Draws a result as a square picture for a group chat. It names nobody, so it gives nothing away. */
export async function drawCard({ day, title, result, rows }: Card): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const face =
    getComputedStyle(document.documentElement).getPropertyValue("--font-display-face").trim() ||
    "sans-serif";
  await document.fonts.load(`100px ${face}`).catch(() => {});

  const glow = ctx.createRadialGradient(SIZE / 2, 0, 0, SIZE / 2, 0, SIZE * 0.9);
  glow.addColorStop(0, "#8b4bb4");
  glow.addColorStop(1, "#5b2a9d");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineJoin = "round";

  ctx.textBaseline = "alphabetic";
  const text = (words: string, x: number, y: number, size: number, colour: string, drop = 0) => {
    ctx.font = `${size}px ${face}`;
    if (drop) {
      ctx.fillStyle = INK;
      ctx.fillText(words, x + drop * 0.7, y + drop);
    }
    ctx.fillStyle = colour;
    ctx.fillText(words, x, y);
  };

  text("Stramash", 80, 160, 104, "#ffffff", 9);
  ctx.textAlign = "right";
  text(`#${day}`, SIZE - 80, 160, 72, "#ff9ed2", 7);
  ctx.textAlign = "left";

  box(ctx, 80, 220, SIZE - 176, 764, 46, "#ff9ed2", 18);
  text(title, 130, 330, 76, INK);
  text(result, 130, 500, 168, INK);

  // The squares fill what's left of the card, whatever shape they make
  const across = Math.max(...rows.map((r) => r.length), 1);
  const room = { w: SIZE - 276, h: 400 };
  const gap = 14;
  const side = Math.min(
    120,
    (room.w - gap * (across - 1)) / across,
    (room.h - gap * (rows.length - 1)) / Math.max(rows.length, 1),
  );
  ctx.lineWidth = Math.max(4, side / 16);
  rows.forEach((row, r) =>
    row.forEach((s, c) =>
      box(
        ctx,
        130 + c * (side + gap),
        550 + r * (side + gap),
        side,
        side,
        side / 5,
        FILL[s],
        side / 14,
      ),
    ),
  );

  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
