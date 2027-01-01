import type { Metadata } from "next";

import { MAIN, PageHead } from "@/components/page-head";
import { TheWall } from "@/components/the-wall";

export const metadata: Metadata = {
  title: "The wall",
  description: "Find four groups. Then name the links.",
};

export default function WallPage() {
  return (
    <main className={MAIN}>
      <PageHead title="The wall" help="Find four groups. Then name the links." />
      <TheWall />
    </main>
  );
}
