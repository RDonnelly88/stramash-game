import type { Metadata } from "next";

import { MissingVowels } from "@/components/missing-vowels";
import { MAIN, PageHead } from "@/components/page-head";

export const metadata: Metadata = {
  title: "Missing vowels",
  description: "Vowels gone, spaces moved. Two minutes.",
};

export default function VowelsPage() {
  return (
    <main className={MAIN}>
      <PageHead title="Missing vowels" help="Vowels gone, spaces moved. Two minutes." />
      <MissingVowels />
    </main>
  );
}
