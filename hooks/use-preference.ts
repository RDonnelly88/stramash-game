import { useSyncExternalStore } from "react";

import { PREFERENCES, type Theme } from "@/lib/preferences";

const DARK = "(prefers-color-scheme: dark)";

function watch(attribute: string, media?: string) {
  return (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
    const query = media ? window.matchMedia(media) : null;
    query?.addEventListener("change", onChange);
    return () => {
      observer.disconnect();
      query?.removeEventListener("change", onChange);
    };
  };
}

const watchTheme = watch(PREFERENCES.theme.attribute, DARK);
const watchSound = watch(PREFERENCES.sound.attribute);

/** The theme in force: the player's choice if they made one, else their system's. */
export function useTheme(): Theme {
  return useSyncExternalStore(
    watchTheme,
    () => {
      const chosen = document.documentElement.getAttribute(PREFERENCES.theme.attribute);
      if (chosen === "light" || chosen === "dark") return chosen;
      return window.matchMedia(DARK).matches ? "dark" : "light";
    },
    () => "dark",
  );
}

/** Sound is on unless the player has turned it off. */
export function useSound(): boolean {
  return useSyncExternalStore(
    watchSound,
    () => document.documentElement.getAttribute(PREFERENCES.sound.attribute) !== "off",
    () => true,
  );
}
