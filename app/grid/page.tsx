import type { Metadata } from "next";
import { TheGrid } from "@/components/the-grid";
import { MAIN, PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "The grid", description: "Played for both since 2013. Nine shots." };

export default function GridPage() {
  return (
    <main className={MAIN}>
      <PageHead title="The grid" help="Played for both since 2013. Nine shots." />
      <TheGrid />
    </main>
  );
}
