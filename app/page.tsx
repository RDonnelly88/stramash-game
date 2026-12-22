import type { Metadata } from "next";
import { WhoIsIt } from "@/components/who-is-it";
import { MAIN, PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "Who is it?", description: "A Premiership player. Eight guesses." };

export default function WhoPage() {
  return (
    <main className={MAIN}>
      <PageHead title="Who is it?" help="A Premiership player. Eight guesses." />
      <WhoIsIt />
    </main>
  );
}
