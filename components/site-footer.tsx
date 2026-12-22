import Link from "next/link";

const LINK = "inline-block py-1 underline underline-offset-2";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[640px] px-4 pb-8 text-sm">
      <p className="flex gap-x-4">
        <Link href="/stats" className={LINK}>
          My stats
        </Link>
        <Link href="/past" className={LINK}>
          Past days
        </Link>
        <Link href="/data" className={LINK}>
          How good is the data?
        </Link>
      </p>
      {/* The licence asks for this credit wherever the data's used */}
      <p>
        Player data adapted from{" "}
        <a href="https://en.wikipedia.org/" className={LINK}>
          Wikipedia
        </a>
        ,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" className={LINK}>
          CC BY-SA 4.0
        </a>
        .
      </p>
    </footer>
  );
}
