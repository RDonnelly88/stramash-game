import type { Metadata } from "next";

import { MAIN, PageHead } from "@/components/page-head";
import { Sequences } from "@/components/sequences";

const HELP = "A player’s clubs in order, no loans. Name the fourth.";

export const metadata: Metadata = { title: "Sequences", description: HELP };

export default function SequencesPage() {
  return (
    <main className={MAIN}>
      <PageHead title="Sequences" help={HELP} />
      <Sequences />
    </main>
  );
}
