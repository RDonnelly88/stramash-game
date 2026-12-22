import type { Metadata } from "next";
import { TheWall } from "@/components/the-wall";
import { MAIN, PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "The wall", description: "Find four groups. Then name the links." };

export default function WallPage() {
  return (
    <main className={MAIN}>
      <PageHead title="The wall" help="Find four groups. Then name the links." />
      <TheWall />
    </main>
  );
}
