# FearlessBoard — LoL Fearless Draft Organizer & Opponent Scouting

**Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 — Category 2 (LoL): Macro Scouting & Draft Management System**

Coaches preparing for a Fearless Draft series juggle three things at once: the
live pick/ban order, which champions are already locked out by earlier games,
and what the opponent actually likes to play. FearlessBoard puts all three on
one screen.

## What it does

- **Full Fearless Draft simulation** — standard 20-step tournament pick/ban
  order for a best-of-5. Finishing a game locks all 10 picked champions (both
  teams) for the rest of the series; illegal actions are rejected with a
  reason, not silently ignored.
- **Pool-shrink planning view** — shows how many champions are locked before
  each game and how large the legal pool remains, so Game 3–5 preparation
  starts from real numbers.
- **Opponent tendency analysis** — aggregates historical pick/ban records into
  pick counts, ban counts, share of tracked actions, early-series usage and
  pick win rate.
- **Evidence-backed ban recommendations** — ranked by a transparent priority
  score, each with its sample evidence ("3 picks, 66.7% win rate when
  picked"), automatically skipping banned/picked/Fearless-locked champions.
- **Explainable draft score & win probability** — champion strength plus
  readable synergy rules (engage tools, peel for a scaling carry, role
  coverage). Every point is listed as a reason a coach can argue with; this is
  a heuristic, not a black-box predictor.

## Run it

```bash
npm start          # serves http://localhost:8000
npm test           # 9 unit tests, Node's built-in runner, zero dependencies
```

Or open `index.html` through any static server / GitHub Pages. No build step,
no API keys, works offline at a booth or in a draft room.

## Data

Bundled history in `src/sample-data.js` is **synthetic demo data, labeled as
such in the UI**. Real GRID exports or scrim logs drop in with the same record
shape: `{ team, champion, action: "pick"|"ban", game, win }`. GRID data is
optional for Category 2; the tool is designed so the data source is
replaceable without touching the draft engine.

## Methodology

1. **Model the rules first.** The draft engine (`src/draft.js`) is pure,
   dependency-free functions: series state, legal-champion computation,
   action application with validation, Fearless locking. UI is a thin shell,
   so every rule is unit-testable.
2. **Tendencies before opinions.** Recommendations are computed from tracked
   records and always carry sample size and win rate, so a coach can see how
   strongly a pattern is supported before spending a ban on it.
3. **Transparent scoring.** Draft strength uses published, inspectable rules
   instead of a trained model we cannot validate on public data. Reasons are
   rendered next to the number.
4. **Fearless as a planning problem.** The pool-by-game view turns "the pool
   shrinks" into exact counts per game, which is the question coaches ask in
   Game 3, 4 and 5.

## JetBrains tooling

JetBrains tooling was genuinely used for the final pass:

- **IntelliJ IDEA Community 2024.3.5** (build 243.26053.27) — opened this
  project, reviewed the README/code in the IDE, and ran the full test suite
  from the IDE terminal: **9/9 tests passing** (`npm test`, Node test
  runner). Screenshot evidence:
  `docs/evidence/intellij-idea-2024.3.5-tests-9pass.png`.
- **WebStorm 2026.3.2** (build 263.9005.87) — installed and opened this
  project (`.idea/` config committed, ES modules, zero build tooling). In
  this sandboxed environment the IDE license/trial activation endpoint was
  unreachable through the network proxy (SSL error), so the runnable IDE
  session above was completed in IntelliJ IDEA Community instead. The
  hackathon All Products Pack / AI Ultimate codes were issued to the
  entrant by email for redemption on the JetBrains account.
- Junie / Air were **not** used; we do not claim AI-workflow usage that did
  not happen, see `AI_SHOWCASE.md` for the honest AI-workflow story (Junie/Air not used).

The zero-dependency structure means the IDE run/debug and test gutter
actions work out of the box in WebStorm or IntelliJ IDEA.

## License

MIT — see `LICENSE`. Champion names are used nominatively for draft
organization; no Riot Games assets are included.
