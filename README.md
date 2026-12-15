[![Twinlight Tales on make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Play Twinlight Tales](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/play.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qsc985/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qsc985/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# 🔍 Twinlight Tales

Two pictures, side by side — nearly twins. Somewhere between them a few
details quietly changed: a sail swapped its colour, a gull slipped away,
the pier renumbered itself, a cat changed its coat. Ring every difference
on both panels to turn the page.

Three hand-drawn-by-canvas storybook scenes, each richer and sneakier than
the last:

1. **Harbor Dawn** — 7 differences among the fishing fleet, the lighthouse
   and one very smug harbour cat.
2. **The Wren Café Garden** — 9 differences around the terrace: the clock,
   the menu, the dog's bandana, a cat asleep in the window.
3. **Lantern Night Market** — 11 differences under the lanterns, fireworks
   and a crescent moon that fills itself in.

Built for the make.fun bounty **"Make the best spot the difference game"**.
Original idea, art, names and synthesized sound; no libraries, no assets,
no network — the twin pictures are drawn twice from the same code, differing
only where a difference is planted.

## How to play

- **Click either picture** — ring a difference on both twins (+100)
- **Arrow keys + Enter** — steer the mirrored magnifier and guess
  (Tab switches the active panel; the magnifier always shows on both)
- The big counter at the top says how many differences are **still hiding**;
  the gutter dots tick off each find
- **H** hint (−50, three per picture — one difference glows on both twins)
- A wrong guess costs −25 points and +5 seconds; finishing a picture pays
  a bonus for speed and spare hints
- **P** pause · **?** help · **M** sound · **R** restart picture ·
  **1 / 2 / 3** jump to a picture from the title screen

A gentle music-box loop and soft chimes (all WebAudio-synthesised) rise in
pitch as you ring each find.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser — it plays fully offline
from its own files.

Hand in the entry (copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with `?shot=title|play|cafe|win&seed=7`
(see `shots.json`); each is a real render of the game code.

## License

MIT — see [LICENSE](LICENSE).
