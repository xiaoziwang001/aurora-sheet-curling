# Aurora Sheet — Curling

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/xiaoziwang001/aurora-sheet-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/xiaoziwang001/aurora-sheet-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

An original top-down curling game that plays offline in a desktop browser.
All art is drawn in code on a canvas; all sound is generated in code with
WebAudio (mutable). No external assets, no network requests, no libraries.

## Play

Open `game/index.html` directly, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

You play **Coral** against the **Glacier** AI (Easy / Normal / Hard), or press
**P** for same-device two-player. A match is 3 ends, 4 stones per team per
end. The team with the hammer throws last; after an end, the hammer passes to
the team that did not score (a blank end keeps it).

### Controls

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Aim | Move mouse | ← / → (fine aim) |
| Throw | Hold to charge power, release | Hold + release Space |
| Curl direction | — | Q = curl up, E = curl down |
| Sweep | Hold mouse while the stone slides | Hold S while the stone slides |
| AI difficulty | Panel button | 1 / 2 / 3 |
| Two-player | Panel button | P |
| Mute / restart | Panel buttons | M / R |

Sweeping really matters: while you sweep, your stone's friction drops, so it
runs farther, and its curl is mostly straightened out. The brush and its
trail on the ice show exactly where you swept.

A plain-language guide sits on the sheet while you line up a throw:
move to aim, hold to charge, release to throw, hold S to sweep. Stone
collisions burst an impact ring with a short screen shake, and the stones
that counted keep a gold halo and +1 badge on the score screen.

The dotted aim guide previews a clean draw at the current power, including
curl, and the power meter marks the "draw weight" that stops at the button.

### Scoring

Only the team whose stone is closest to the button scores: one point for
every stone in the house that sits closer than the opponent's best stone.
Stones that stop short of the hog line untouched, slide off the side, or run
through the back of the house are removed. The scoreboard tracks the match
score, per-end scores, stones remaining, the hammer, and who holds shot.

## Build / hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` using the
vendored `vendor/makefun-game.ts`.

## Files

- `game/index.html` — page shell
- `game/style.css` — page layout
- `game/js/state.js` — geometry, match state, generated sound, AI planner
- `game/js/physics.js` — sliding, friction, curl, sweeping effect, collisions
- `game/js/rules.js` — hog line, shot stone, scoring, ends, hammer
- `game/js/input.js` — mouse and keyboard controls
- `game/js/update.js` — per-frame update and the sweeping brush
- `game/js/render.js` — all canvas art, HUD and scoreboard
- `game/js/main.js` — demo scenes and the main loop
- `screenshots/` — renders of the running game (first by name is the cover)
- `main.ts`, `serve.ts` — hand-in builder and local static server
- `LICENSE` — MIT
