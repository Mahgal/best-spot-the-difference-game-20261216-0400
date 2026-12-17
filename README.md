# Second Glance: The Clockmaker's Arcade

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Mahgal/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Mahgal/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game for the make.fun competition
`best-spot-the-difference-game-20261216-0400`. Four illustrated rooms —
the Clockmaker's Window, the Greenhouse of Brass & Ferns, the Map
Library and the Rooftop Observatory Arcade — each painted twice from
one scene definition, so the twins differ only exactly where the
differences hide (7, 8, 9 and 10 of them).

![Cover](screenshots/1-cover.jpg)
![Greenhouse](screenshots/2-greenhouse.jpg)
![Library](screenshots/3-library.jpg)
![Complete](screenshots/4-complete.jpg)

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Click either picture where it differs from its
twin: a brass ring marks the find on both panels and the big counter
ticks down. Wrong clicks cost 5 seconds and break your streak; streaks
multiply each find up to ×4. The hint button glows a quadrant first,
then tightens to a halo — it costs 15 seconds and never marks the spot
for you. Hold the loupe (M) for a 2× magnifier with a synced marker on
the twin, or hunt by keyboard: arrows move the mirrored crosshair,
Enter marks, H hints, P pauses. Under 30 seconds the frame itself
warms red. Finish all four scenes for stars and a campaign grade.

## Structure

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (deterministic, self-tested).
- `game/index.html` — frame, HUD and toolbar.
- `game/src/scenes.js` — the four scene painters (pure draw functions;
  panel B applies the mutation set).
- `game/src/differences.js` — difference definitions and hit testing.
- `game/src/render.js` — twin panels, found rings, hint, loupe, effects.
- `game/src/main.js` — state machine, timer, scoring, cards.
- `game/src/config.js`, `input.js`, `hud.js`, `audio.js`, `shots.js`,
  `random.js` — tuning, geometry, HUD text, WebAudio sounds,
  screenshot states, seeded RNG.
- `vendor/makefun-game.ts` — make.fun kit library, unchanged.
- `screenshots/` — four real renders via `?shot=` states.

No network, no build step, no audio files: every scene is drawn by
code and every sound is synthesised. MIT licensed.
