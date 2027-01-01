import type { Metadata } from "next";

import { MyStats } from "@/components/my-stats";
import { MAIN, PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "My stats", description: "How you’re getting on." };

export default function StatsPage() {
  return (
    <main className={MAIN}>
      <PageHead title="My stats" help="How you’re getting on." />
      <MyStats />
    </main>
  );
}
