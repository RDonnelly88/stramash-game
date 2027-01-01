import type { Metadata } from "next";

import { GridHelp } from "@/components/grid-help";
import { MAIN, PageHead } from "@/components/page-head";
import { TheGrid } from "@/components/the-grid";

export const metadata: Metadata = {
  title: "The grid",
  description: "Played for both clubs. Nine shots.",
};

export default function GridPage() {
  return (
    <main className={MAIN}>
      <PageHead title="The grid" help={<GridHelp />} />
      <TheGrid />
    </main>
  );
}
