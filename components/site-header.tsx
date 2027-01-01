"use client";

import { ChartColumn } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/logo";
import { ICON_BUTTON, SoundToggle, ThemeToggle } from "@/components/toggles";
import { cn } from "@/lib/cn";
import { GAMES, GAME_KEYS } from "@/lib/records";

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b-3 border-line bg-bg">
      <div className="mx-auto max-w-[640px] px-4">
        <div className="flex h-14 items-center">
          <Link href="/" className="mr-auto rounded-lg">
            <Logo />
          </Link>
          <Link
            href="/stats"
            aria-label="My stats"
            title="My stats"
            aria-current={path === "/stats" ? "page" : undefined}
            className={ICON_BUTTON}
          >
            <ChartColumn className="size-5" aria-hidden />
          </Link>
          <SoundToggle />
          <ThemeToggle />
        </div>
        <nav aria-label="Games" className="-ml-1 flex gap-0.5 pb-2">
          {GAME_KEYS.map((k) => {
            const { short, href } = GAMES[k];
            const here = path === href;
            return (
              <Link
                key={k}
                href={href}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "display relative grid min-h-11 place-items-center rounded-full px-[clamp(6px,2.1vw,14px)] text-[clamp(14.5px,4.25vw,20px)]",
                  here ? "text-ink" : "hover:bg-white/15",
                )}
              >
                {/* One pill for them all, so it slides from game to game */}
                {here && (
                  <motion.span
                    layoutId="here"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-pink"
                    transition={{ type: "spring", stiffness: 480, damping: 34 }}
                  />
                )}
                <span className="relative">{short}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
