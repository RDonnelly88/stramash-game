import type { ReactNode } from "react";

/** What a page is, and what to do on it, in as few words as will do. */
export function PageHead({ title, help }: { title: string; help: ReactNode }) {
  return (
    <header className="mb-5">
      <h1 className="display text-[clamp(46px,13.5vw,80px)] text-balance [text-shadow:3px_4px_0_var(--line)]">
        {title}
      </h1>
      <p className="mt-2.5 text-[17px] font-semibold">{help}</p>
    </header>
  );
}

export const MAIN = "mx-auto max-w-[640px] px-4 pt-6 pb-12";
