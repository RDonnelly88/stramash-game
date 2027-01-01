import type { Metadata } from "next";

import { MAIN, PageHead } from "@/components/page-head";
import { PastDays } from "@/components/past-days";

export const metadata: Metadata = { title: "Past days", description: "Missed one? Play it now." };

export default function PastPage() {
  return (
    <main className={MAIN}>
      <PageHead title="Past days" help="Missed one? Play it now." />
      <PastDays />
    </main>
  );
}
