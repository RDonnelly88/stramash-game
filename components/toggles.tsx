"use client";

import { Moon, Sun, Volume2, VolumeX } from "lucide-react";

import { useSound, useTheme } from "@/hooks/use-preference";
import { choose } from "@/lib/preferences";

export const ICON_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15 aria-[current=page]:bg-pink aria-[current=page]:text-ink";

export function ThemeToggle() {
  const next = useTheme() === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => choose("theme", next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={ICON_BUTTON}
    >
      {next === "light" ? (
        <Sun className="size-5" aria-hidden />
      ) : (
        <Moon className="size-5" aria-hidden />
      )}
    </button>
  );
}

export function SoundToggle() {
  const on = useSound();
  const label = on ? "Turn sound off" : "Turn sound on";
  return (
    <button
      type="button"
      onClick={() => choose("sound", on ? "off" : "on")}
      aria-label={label}
      title={label}
      className={ICON_BUTTON}
    >
      {on ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
    </button>
  );
}
