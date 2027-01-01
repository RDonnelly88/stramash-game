"use client";

import { useId, useState, type Ref } from "react";

import { cn } from "@/lib/cn";
import { idOf, suggest, type Named } from "@/lib/names";

const NOBODY: ReadonlySet<string> = new Set();

/**
 * Types a name, a player's or a club's, and picks it from the few it could be. It
 * never says which clubs anyone had: two men of one name are told apart some other way.
 */
export function NameBox({
  ref,
  names,
  taken = NOBODY,
  least,
  label,
  placeholder,
  list = "Players",
  others,
  onPick,
}: {
  ref?: Ref<HTMLInputElement>;
  names: Named[];
  /** Who can't be picked again */
  taken?: ReadonlySet<string>;
  /** Letters to type before anyone's suggested */
  least: number;
  label: string;
  placeholder: string;
  /** What the suggestions are */
  list?: string;
  /** Who can't be picked at all, and why: named when nobody else fits what's typed */
  others?: { names: Named[]; why: string };
  onPick: (id: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [at, setAt] = useState(-1);
  const [open, setOpen] = useState(false);
  const hits = open ? suggest(names, text, least, taken) : [];
  // From four letters, so a name half typed isn't turned away
  const out = open && others && hits.length === 0 ? suggest(others.names, text, 4, taken, 3) : [];

  const pick = (p: Named) => {
    setText("");
    setAt(-1);
    setOpen(false);
    onPick(idOf(p));
  };

  return (
    <div className="relative mb-3">
      <input
        ref={ref}
        type="text"
        role="combobox"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        aria-label={label}
        aria-expanded={hits.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={at >= 0 && hits[at] ? `${id}-${at}` : undefined}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setAt(-1);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && hits.length) {
            e.preventDefault();
            setAt((at + 1) % hits.length);
          } else if (e.key === "ArrowUp" && hits.length) {
            e.preventDefault();
            setAt(at <= 0 ? hits.length - 1 : at - 1);
          } else if (e.key === "Enter") {
            e.preventDefault();
            // Enter alone takes a name only when there's no doubt whose
            const hit = hits[at] ?? (hits.length === 1 ? hits[0] : undefined);
            if (hit) pick(hit);
          } else if (e.key === "Escape") setOpen(false);
        }}
        className="min-h-13 w-full rounded-xl border-2 border-edge bg-soft px-4 py-2 text-[17px] font-semibold text-text placeholder:font-normal placeholder:text-muted placeholder:opacity-100"
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={list}
        className={cn(
          "absolute inset-x-0 top-[58px] z-10 max-h-72 overflow-auto rounded-xl border-2 border-edge bg-card p-1 shadow-[0_4px_0_var(--line)]",
          hits.length === 0 && "hidden",
        )}
      >
        {hits.map((p, i) => (
          // Keyboard use goes through the input, which says which option is current
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={idOf(p)}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === at}
            // Before the input's blur closes the list
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(p)}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2.5 font-semibold hover:bg-soft",
              i === at && "bg-soft",
            )}
          >
            {p.n} {p.h && <small className="ml-0.5 font-normal text-muted">{p.h}</small>}
          </li>
        ))}
      </ul>
      <div
        role="status"
        className={cn(
          "absolute inset-x-0 top-[58px] z-10 rounded-xl border-2 border-edge bg-card px-4 py-2.5 shadow-[0_4px_0_var(--line)]",
          out.length === 0 && "hidden",
        )}
      >
        {out.length > 0 && (
          <>
            <p className="font-semibold text-muted">{out.map((p) => p.n).join(", ")}</p>
            <p className="text-sm">{others!.why}</p>
          </>
        )}
      </div>
    </div>
  );
}
