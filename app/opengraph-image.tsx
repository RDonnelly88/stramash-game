import { ImageResponse } from "next/og";

export const alt = "Stramash: daily Scottish football games.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Drawn outside the page, so the theme's colours are written out
const INK = "#1b1035";
const TILES = [
  "#c9f24b",
  "#ffffff",
  "#ffe14d",
  "#ffffff",
  "#d3bcff",
  "#ffffff",
  "#8ff0e4",
  "#ffffff",
];

/** The site's big round letters, fetched when the image is built. Without them it still draws, in the default face. */
async function displayFace(): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch("https://fonts.googleapis.com/css2?family=Lilita+One&display=swap")
    ).text();
    const url = css.match(/src: url\((.+?)\) format/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** The card a shared link shows. */
export default async function Image() {
  const font = await displayFace();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "#5b2a9d",
        color: "#ffffff",
        fontFamily: font ? "Lilita One" : undefined,
      }}
    >
      <div style={{ display: "flex", fontSize: 230, lineHeight: 1 }}>
        {"Stramash".split("").map((letter, i) => (
          <span
            key={i}
            style={{
              transform: `rotate(${i % 2 ? 4 : -5}deg) translateY(${i % 2 ? 10 : 0}px)`,
              textShadow: `9px 12px 0 ${INK}`,
            }}
          >
            {letter}
          </span>
        ))}
      </div>
      <div style={{ fontSize: 54, marginTop: 24, color: "#ff9ed2" }}>
        Daily Scottish football games
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 56 }}>
        {TILES.map((c, i) => (
          <div
            key={i}
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              background: c,
              border: `6px solid ${INK}`,
              boxShadow: `0 8px 0 ${INK}`,
            }}
          />
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: font ? [{ name: "Lilita One", data: font, weight: 400, style: "normal" }] : undefined,
    },
  );
}
