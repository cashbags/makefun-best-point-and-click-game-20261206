[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/cashbags/makefun-best-point-and-click-game-20261206/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/cashbags/makefun-best-point-and-click-game-20261206/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# MOTHWICK — relight the great lantern

A complete, original point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **3 rooms, 6 puzzles, 8 items, 2 endings**. No network, no build step — open `game/index.html` in desktop Chrome and play.

## The story

Mothwick's Great Lantern went dark at dusk, and the night moths are gathering. Wren, the young lanternkeeper, has one night to relight it before the Moth Queen arrives. Old Bram, the retired keeper, remembers every step you take — and his advice changes as you do.

## The puzzle chain

Find the brass key in the coal scuttle → unlock the wall cabinet → cut the moonpetal with the brass shears → ready the Great Lantern (clean the sooty glass, fit the wick, pour the oil) → strike the lantern → confront the Moth Queen: offer her the moonpetal, or ring the bell. Strike a sooty lantern and the flame gutters out — clean the glass first.

## How to play

Click a glowing thing to use it; click an inventory item, then click where it goes. Hovering shows what answers back. Keys: `1–8` select satchel slots, `Esc` deselects, `M` mutes the synth drone, chimes and bell (all sound is generated in the browser — no audio files).

## Files

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the game as static files: `index.html` plus `src/` split by job (`world`, `dialogue`, `inventory`, `input`, `render`, `audio`, `main`, `shots`, `config`, `random`).
- `screenshots/` — four real Chromium renders: the workshop cover, the readied lantern, Bram remembering the light, and the good ending.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

All art, sounds, music and names are original, drawn and synthesised in code for this game.
