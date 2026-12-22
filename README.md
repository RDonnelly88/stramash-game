# Stramash

Four Scottish football games a day, covering every club that has been in the
Premiership since it began in 2013. Everyone gets the same games, and they turn
over at midnight in Scotland.

- **Who is it?** Guess the Premiership player from club, position, nation, age and shirt number.
- **Grid.** Name a player who has played for both clubs since 2013.
- **Wall.** Sort sixteen names into four groups against the clock, then name the links.
- **Missing vowels.** Players, clubs, grounds, nicknames and managers.

The answers stay on the server. The browser keeps what the player did each day and
sends it, and the server sends back how that leaves things. Stats and streaks are
worked out from those days each time; nothing is kept as a running tally.

## Running it

```bash
npm install
npm run dev
```

```bash
npm run check       # typecheck, lint, knip, unit tests
npm run e2e         # browser tests, on a desktop and a phone
npm run e2e:shots   # screenshots of every screen, into e2e/screenshots/
```

## Layout

| | |
|---|---|
| `app/`, `components/`, `hooks/` | The site |
| `lib/` | Each game's rules, shared by the browser and the server |
| `lib/server/` | Marking. Only this code reads the answers |
| `data/game/` | What the games are drawn from: players, squads, walls and the year's schedule |
| `public/names/` | The names the boxes suggest. No clubs, as these go to the browser |
| `scripts/schedule.ts` | Deals the year |
| `pipeline/` | Python that fetches, checks and builds the data |
| `data/` | Everything the pipeline has saved. `data/raw/` holds the fetched Wikipedia text, compressed |

## Changing the data

```bash
./rebuild.sh         # rebuilds data/game/ and public/names/ from what's saved
npm run schedule     # deals the days still to come again
```

`rebuild.sh` needs Python 3 and `xz`, and no network. It fails if any wall doesn't
have exactly one answer. `npm run schedule` keeps the days already played as they
were. The first day is set in `lib/puzzle.ts`.

To find new walls, run `python3 ../pipeline/walls.py find 355` from `work/`. That
writes every wall again in a new order, days already played included, so once people
are playing keep those at the top of `data/game/walls.json`.

There is no one command to fetch fresh data yet. Each fetch script in `pipeline/` runs
from `work/`, which `rebuild.sh` fills. Roughly in order: `seasons.py`, `full.py`,
`cats.py`, `cand.py`, `build2_run.py`, `allbox.py`, `newbox.py`, `careers.py`, then
`build3.py`. They were run by hand, some more than once, so expect to
read them first. `wp.py` makes one Wikipedia request at a time and waits when told to; keep it that way.

## How the data is checked

- Each club season's starts should come to eleven a game.
- Every player and club pair is compared with the player's own career record.
- Thistle players are compared with The Thistle Archive.
- Two men with the same name are split by hand in `build3.py`.
- Pairs that can't be settled are marked unsure, and never cost a shot.

Inverness since 2018 and Hamilton in 2013–14 have no appearance tables, so they
rest on career records. A player there with no Wikipedia page could be missing.

## Credit

Player data is adapted from [Wikipedia](https://en.wikipedia.org/) under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The credit in the
footer has to stay, and any data shared on has to carry the same licence.
