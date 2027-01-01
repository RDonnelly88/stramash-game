import Link from "next/link";

import { MAIN, PageHead } from "@/components/page-head";

export default function NotFound() {
  return (
    <main className={MAIN}>
      <PageHead title="Over the bar" help="Nothing at this address." />
      <Link
        href="/"
        className="display inline-grid min-h-12 place-items-center rounded-full border-2 border-ink bg-lime px-6 text-[23px] text-ink shadow-[0_4px_0_var(--ink)]"
      >
        Today&rsquo;s games
      </Link>
    </main>
  );
}
