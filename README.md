<p align="center">
  <img src="app/icon.svg" width="112" alt="Stramash's icon: a pink football with one lime panel knocked loose" />
</p>

<h1 align="center">Stramash</h1>

<p align="center"><strong>Five Scottish football games a day.</strong></p>

<p align="center">
  <a href="https://playstramash.vercel.app"><img alt="Play at playstramash.vercel.app" src="https://img.shields.io/badge/play-playstramash.vercel.app-5b2a9d?style=for-the-badge&logo=vercel&logoColor=white" /></a>
</p>

<p align="center">
  <a href="https://github.com/RDonnelly88/stramash-game/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/RDonnelly88/stramash-game/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-1b1035?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-1b1035?logo=react&logoColor=61dafb" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-1b1035?logo=typescript&logoColor=3178c6" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-1b1035?logo=tailwindcss&logoColor=38bdf8" />
  <img alt="Tested with Vitest and Playwright" src="https://img.shields.io/badge/tested_with-Vitest_%26_Playwright-c9f24b?logo=vitest&logoColor=1b1035" />
  <a href="https://en.wikipedia.org/"><img alt="Data: Wikipedia" src="https://img.shields.io/badge/data-Wikipedia-ff9ed2" /></a>
</p>

<p align="center">
  <a href="https://playstramash.vercel.app"><img src="https://playstramash.vercel.app/opengraph-image" width="720" alt="The picture a shared link to Stramash shows" /></a>
</p>

---

The games cover every club that has been in the Premiership since it began in 2013. Everyone gets the same
ones, and they turn over at midnight in Scotland.

- **Who is it?** Guess the Premiership player from club, position, nation, age and shirt number.
- **Grid.** Name a player who has played for both clubs, at any time. Only players still playing in 2013 or later count.
- **Sequences.** Three clubs from a player's career, in order. Name the fourth, for more points the fewer you
  see.
- **Wall.** Sort sixteen names into four groups against the clock, then name the links.
- **Missing vowels.** Players, clubs, grounds, nicknames and managers.

Days gone by can still be played, and every game's record is on one stats page. **Beat my score** sends
somebody the same day, with the score to beat in the link.

The answers stay on the server. The browser keeps what the player did each day and sends it, and the server
sends back how that leaves things. Stats and streaks are worked out from those days each time; nothing is kept
as a running tally.

## Running it

```bash
npm install
npm run dev
```

```bash
npm run check       # types, lint, formatting, dead code, unit tests
npm run e2e         # browser tests, on a desktop and a phone
npm run e2e:shots   # screenshots of every screen, into e2e/screenshots/
```

## Layout

|                                 |                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `app/`, `components/`, `hooks/` | The site                                                                                    |
| `lib/`                          | Each game's rules, shared by the browser and the server                                     |
| `lib/server/`                   | Marking. Only this code reads the answers                                                   |
| `lib/queries.ts`, `lib/api.ts`  | Everything the site asks for or sends, through React Query                                  |
| `lib/challenge.ts`              | Beat my score. The score to beat travels in the link, so none are kept                      |
| `lib/motion.ts`                 | How things move, with Motion                                                                |
| `data/game/`                    | What the games are drawn from: players, squads, careers, walls and the year's schedule      |
| `public/names/`                 | The names the boxes suggest. No clubs, as these go to the browser                           |
| `scripts/schedule.ts`           | Deals the year                                                                              |
| `pipeline/`                     | Python that fetches, checks and builds the data                                             |
| `data/`                         | Everything the pipeline has saved. `data/raw/` holds the fetched Wikipedia text, compressed |

## Changing the data

```bash
./rebuild.sh         # rebuilds data/game/ and public/names/ from what's saved
npm run schedule     # deals the days still to come again; name a game to deal only that one
```

`rebuild.sh` needs Python 3 and `xz`, and no network. It fails if any wall doesn't have exactly one answer.
`npm run schedule` keeps the days already played as they were. The first day is set in `lib/puzzle.ts`.

To deal the walls again, run `python3 ../pipeline/walls.py find 7` from `work/`, with the number of days to
leave as they are: at least every day already played. It searches for about a minute, then builds the year a
day at a time. No player comes back within five days, and no link has the same four twice.

The squads keep themselves up to date. Every Monday and Friday `.github/workflows/squads.yml` runs
`pipeline/refresh_squads.py`, which takes any moves from Wikipedia from the next day on, deals again the days
whose answer has left, and merges it through a pull request if every check passes. It needs "Allow GitHub
Actions to create and approve pull requests" ticked in the repository's Actions settings. A club whose list
looks wrong keeps the one it had. Someone whose birthday isn't on Wikipedia can be guessed, with "?" for his
age, but is never the answer. Add `--dry-run` to see what would change. The clubs in it need changing each
summer.

The rest of the data is fetched by hand. Each fetch script in `pipeline/` runs from `work/`, which
`rebuild.sh` fills. Roughly in order: `seasons.py`, `full.py`, `cats.py`, `cand.py`, `build2_run.py`,
`allbox.py`, `newbox.py`, `careers.py`, then `build3.py`. Some were run more than once, so read them first.
`wp.py` makes one Wikipedia request at a time and waits when told to; keep it that way.

## How the data is checked

- Each club season's starts should come to eleven a game.
- Every player and club pair is compared with the player's own career record.
- Thistle players are compared with The Thistle Archive.
- Two men with the same name are split by hand in `build3.py`.
- Every club in a Sequences question is backed by the club's own season pages or the player's career table,
  and no other player on file went from the same three to a different fourth.
- A player's clubs from before 2013–14 come from his own career record and count only on the grid. With no
  record to go by, he never costs a shot there.
- Pairs that can't be settled are marked unsure, and never cost a shot.

Inverness since 2018 and Hamilton in 2013–14 have no appearance tables, so they rest on career records. A
player there with no Wikipedia page could be missing.

## Deploying

Vercel deploys `main`, with no environment variables. `vercel.json` names every build step, and the Vercel
project relies on it. Visits are counted with Web Analytics, which uses no cookies.

## Credit

Player data is adapted from [Wikipedia](https://en.wikipedia.org/) under [CC BY-SA
4.0](https://creativecommons.org/licenses/by-sa/4.0/). The credit in the footer has to stay, and any data
shared on has to carry the same licence.
