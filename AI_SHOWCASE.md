# AI Workflow Story — FearlessBoard

**Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 — Best AI-Powered Workflow Story**

FearlessBoard is a League of Legends Fearless Draft organizer: a 20-step
pick/ban simulator for a best-of-5 series, Fearless locking across games,
opponent tendency analysis, evidence-backed ban recommendations, and an
explainable draft score. It was built in a short, AI-assisted workflow with
JetBrains tooling as the verification environment. This is an honest account
of what the AI did, what it got wrong, and what a human kept control of.

## The workflow

1. **Rules before code.** The first prompt was not "build an app" but "model
   the Fearless Draft rules as pure functions." The AI drafted
   `src/draft.js` as dependency-free state transitions — legal-champion
   computation, action validation with human-readable rejection reasons, and
   series-level locking — so every rule could be unit-tested without a UI.
   The interface stayed a thin shell over that engine.

2. **Tests as the contract.** We wrote 9 unit tests with Node's built-in
   runner (zero dependencies) covering draft order, illegal picks, Fearless
   locking after a finished game, pool-shrink counts, and tendency
   aggregation. Every AI-generated change had to keep `npm test` green before
   it was accepted.

3. **JetBrains IDE as the proof environment.** The project was opened in
   **IntelliJ IDEA Community 2024.3.5**, reviewed there, and the full suite
   was run from the IDE terminal: **9/9 tests passing** (screenshot in
   `docs/evidence/intellij-idea-2024.3.5-tests-9pass.png`). **WebStorm
   2026.3.2** was also installed and opened the project; in this sandboxed
   environment its license-activation endpoint was unreachable through the
   network proxy, so the runnable IDE session was completed in IntelliJ IDEA
   Community instead. We documented that failure in the README rather than
   hiding it.

## Real moments

- **The prompt that worked:** "Recommendations must carry their evidence —
  sample size and win rate — and must skip banned, picked, and
  Fearless-locked champions." That single constraint produced the
  evidence-backed ban list ("3 picks, 66.7% win rate when picked") instead
  of an opaque ranking a coach cannot argue with.

- **The change we rejected:** an early draft scored drafts with a black-box
  win-probability number. We rejected it. The shipped score is a transparent
  heuristic — champion strength plus readable synergy rules (engage tools,
  peel for a scaling carry, role coverage) — and every point is listed as a
  reason. An AI number nobody can inspect does not help a coach decide.

- **The bug the process caught:** the first demo video showed screenshots
  and narration instead of the product actually running, and the organizers
  flagged it. The fix was to re-record by driving the real app end to end —
  a full 20-step draft, finishing a game to lock 10 champions, then starting
  Game 2 to prove the locked pool really shrank. The workflow lesson: verify
  the artifact the way a judge will, not the way the builder hopes.

- **Honesty about data:** the bundled opponent history is synthetic demo
  data and is labeled as such in the UI. Real GRID exports or scrim logs
  drop in with the same record shape. The AI was instructed never to present
  synthetic numbers as real scouting data.

## What we did not use

Junie and JetBrains Air were **not** used in this build, and we do not claim
otherwise. The AI assistance came from a general-purpose coding assistant
working under human direction, with JetBrains IDEs used for code review and
test verification as described above. The hackathon All Products Pack and AI
Ultimate codes were redeemed on the entrant's JetBrains account for continued
development.

## Why this workflow mattered

AI made it feasible to model a rules-heavy draft system, its scouting
analytics, and its test suite inside a hackathon window — but the quality
gates were human: rules-first design, evidence-carrying recommendations, a
transparent score instead of a black box, labeled synthetic data, and a demo
that shows the real product running. That combination — AI speed, human
judgment, IDE-verified tests — is the workflow this project is built on.

- Live app: https://xinahwoo.github.io/fearlessboard/
- Repository: https://github.com/xinahwoo/fearlessboard
- Demo: https://youtu.be/VDYlO-b1VEw
