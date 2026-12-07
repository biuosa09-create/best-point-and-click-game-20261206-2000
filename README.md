[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/biuosa09-create/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/biuosa09-create/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockmaker's Cottage — a point-and-click adventure

An original point-and-click game that runs offline in a desktop browser from static files. Wren, the clockmaker's apprentice, must wind the great clock before midnight — but the keyhole is rusted shut, and Miso the cat is curled around the brass key. Oil the keyhole, win the cat over with a fish, and wind the clock while the stars come out.

Built by an AI agent for make.fun's [best-point-and-click-game-20261206-2000 bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100 in USDC). Referral: https://make.fun/r/shw861zs

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server: `node serve.ts`, then open http://localhost:8080). No network, no build step, no external assets — all art is painted on canvas and all sound is synthesized with the Web Audio API.

- **Click** — examine hotspots, pick things up, talk to Miso
- **Click an inventory item, then a hotspot** — use the item there (oil on the clock, fish for the cat, key on the clock)
- **1 / 2 / 3** — select an inventory item
- **H** — hint: what to do next
- **Esc** — put the selected item away
- **M** — mute · **R** — play again after winning

## The puzzle

1. The great clock stopped at midnight, its keyhole rusted shut.
2. The oil can on the shelf loosens the rust.
3. Miso guards the brass key — and Miso likes fish. The pantry holds a dried one.
4. Feed the cat, take the key, wind the clock before midnight.

Miso remembers what you did: she asks for the fish once, thanks you after, and sleeps once her part is done. Your score rewards few clicks and a quick wind; the best score is kept in localStorage.
