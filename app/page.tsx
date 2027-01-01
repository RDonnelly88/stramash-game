import { MAIN, PageHead } from "@/components/page-head";
import { WhoIsIt } from "@/components/who-is-it";

// The home page as well as a game, so it goes by the site's own title and description
export default function WhoPage() {
  return (
    <main className={MAIN}>
      <PageHead title="Who is it?" help="In a Premiership squad now. Eight guesses." />
      <WhoIsIt />
    </main>
  );
}
