# Thornvault — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/brendley224der/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/brendley224der/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder that plays offline in a desktop browser
from static files — no network requests, no libraries, keyboard and mouse.

## The game

You are the Keeper of the Thornvault. Climb a **branching map of 12 floors**
— combat, elites, rests, shops, events and relic caches — drafting a deck
as you go, and destroy **the Thornvault Heart** on floor 12. Die, and the
vault keeps your cards; every run is a fresh map from its seed.

- **Real deckbuilding** — 34 cards across common/uncommon/rare (attacks,
  skills, powers), drafted 1-of-3 after every fight, upgraded at rests,
  pruned or bought in shops. Poison, Vulnerable, Weak, Strength, Thorns,
  Regen, multi-hit, AoE, exhaust and energy engines all interact.
- **Enemies with intents** — 13 original creatures (Moss Slime to the Ash
  Knight to the Heart itself) telegraph attack/defend/empower/hex above
  their heads, so every turn is a planning puzzle: Block the 17, kill the
  bat before its 9, Weak the elite.
- **A map that ends a run** — route choice is strategy: elites guard
  relics, rests heal 30% or upgrade a card forever, the Root Merchant
  sells cards/relics/removal, events gamble HP for power.
- **Relics & potions** — 10 relics (Phoenix Egg revive, Sun Censer energy,
  Owl Feather draw…) and a 3-potion belt you can spend mid-fight.
- **Feel** — fanned hand that lifts on hover, damage numbers, screen
  shake, intent pulses, synthesised WebAudio, seeded runs, run score and
  stats on the victory/defeat screen.

## Controls

| Input | Action |
| --- | --- |
| Click a glowing room | Travel there |
| Click a card (then an enemy) | Play it / choose target |
| 1–9 | Play card in hand |
| E or Space | End turn |
| D | View deck |
| Esc | Close / deselect |

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Add `?seed=123` for a
specific run. Screenshots are staged deterministically with
`?shot=cover|map|reward|boss` (see `shots.json`); `?selftest=1` runs the
logic checks (map reachability, a greedy-bot combat simulation).
