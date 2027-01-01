import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** The thing to press: lime, outlined, with a shadow it sinks into. */
export function Go({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "display inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink bg-lime px-6 text-[23px] whitespace-nowrap text-ink shadow-[0_4px_0_var(--ink)] transition hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--ink)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--ink)]",
        "disabled:translate-y-0 disabled:border-transparent disabled:bg-soft disabled:text-muted disabled:shadow-none",
        className,
      )}
    />
  );
}

/** The other thing to press. */
export function Quiet({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "display inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-[19px] whitespace-nowrap hover:bg-soft disabled:text-muted disabled:hover:bg-transparent",
        className,
      )}
    />
  );
}
