import type { ReactNode } from "react";

/** A plain card, for the pages that aren't games. */
export function Panel({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="rounded-[20px] border-3 border-line bg-card px-4 pt-3.5 pb-4 text-text shadow-[6px_7px_0_var(--line)]"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="display text-2xl">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
