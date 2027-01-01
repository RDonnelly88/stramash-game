"use client";

import { Go } from "@/components/button";
import { MAIN, PageHead } from "@/components/page-head";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className={MAIN}>
      <PageHead title="Off the post" help="This page went wrong. What you’ve played is safe." />
      <Go onClick={() => retry()}>Hit the rebound</Go>
    </main>
  );
}
