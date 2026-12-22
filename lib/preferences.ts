/**
 * Choices a player makes once and keeps: light or dark, and sound on or off.
 * Each lives as an attribute on <html>, which the CSS and the sounds read, and
 * in localStorage, which the inline script reads back before the first paint
 * so a returning player never sees the other theme flash past.
 */
export const PREFERENCES = {
  theme: { attribute: "data-theme", store: "stramash.theme", values: ["light", "dark"] },
  sound: { attribute: "data-sound", store: "stramash.sound", values: ["on", "off"] },
} as const;

export type Preference = keyof typeof PREFERENCES;
export type Theme = (typeof PREFERENCES.theme.values)[number];

/** Runs in <head> before anything is drawn; only accepts values it knows, so a stale store can't break the page. */
export const PREPAINT = `(function(){var p=${JSON.stringify(PREFERENCES)};for(var k in p){try{var v=localStorage.getItem(p[k].store);if(p[k].values.indexOf(v)>=0)document.documentElement.setAttribute(p[k].attribute,v)}catch(e){}}})()`;

export function choose(preference: Preference, value: string) {
  const { attribute, store } = PREFERENCES[preference];
  document.documentElement.setAttribute(attribute, value);
  try {
    window.localStorage.setItem(store, value);
  } catch {}
}
