# Stramash

Four Scottish football quizzes, covering every club that has been in the
Premiership since it began in 2013.

- **Who is it?** Guess the Premiership player from club, position, nation, age and shirt number.
- **Grid.** Name a player who has played for both clubs since 2013.
- **Wall.** Sort 16 names into four groups against the clock, then name the links.
- **Missing vowels.** Players, clubs, grounds, nicknames and managers.

It is a plain static site. Vercel serves `public/` as it stands, with no build step.
The player list goes to the browser, so anyone who looks for the answers can find them.

## Layout

| | |
|---|---|
| `public/` | The site. `index.html` and `players.json` are generated; `squads.json` is this season's squads |
| `src/page.html` | The page itself. Edit this, not `public/index.html` |
| `src/names.js` | The name box and name matching |
| `pipeline/` | Python that fetches, checks and builds the data |
| `data/` | Everything the pipeline has saved. `data/raw/` holds the fetched Wikipedia text, compressed |
| `tests/` | Browser tests, on a dark and a light phone |

## Rebuilding

```bash
./rebuild.sh
```

This needs Python 3 and `xz`, and no network. It rebuilds the player data, checks
that every wall has exactly one answer, and writes `public/`.

```bash
cd tests && npm install && npx playwright install chromium && npm test
```

## Refreshing the data

There is no one command for this yet. Each fetch script in `pipeline/` runs from
`work/`, which `rebuild.sh` fills. Roughly in order: `seasons.py`, `full.py`,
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
