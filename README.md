[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/indraHA01/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/indraHA01/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Moonpetal Hollow — a garden that grows by day and blooms by moonlight

A complete gardening game for [make.fun](https://make.fun/c/best-gardening-game-20261201-2200), built for the **best-gardening-game-20261201-2200** bounty. You are the keeper of a moonlit hollow: till four beds, plant six original crops, keep the soil wet, and sell your harvest at the market stall — across four seasons and twenty days, ending in the Harvest Festival. Original setting, characters, art, sounds and names; nothing copied from any commercial game.

## Play it

Serve `game/` with any static server and open it in desktop Chrome — it plays with no network request:

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

| | Key |
| --- | --- |
| Pick a seed | 1 – 6 (or click the seed pouch) |
| Till a plot | Q (or click the Till tool) |
| Plant | Click a tilled plot |
| Water | E (or click the Water tool) — the watering can is always in hand |
| Harvest | R (or click the Harvest tool) |
| Compost (2× growth) | F |
| End the day / sleep till morning | Space |
| Pause | P |
| Mute | M |

**Water is the whole game.** Soil moisture carries between days: watered soil grows overnight, dry soil stalls. A day lasts 90 seconds, or ends early on Space.

**Seasons reward planning.** Each season favours one crop (Spring: Sunpetal, Summer: Dew Carrot, Autumn: Ember Pumpkin, Winter: Frost Mint) with a 1.5× sell price. Ember Pumpkins take five days but pay a fortune — plant them early in Autumn.

**Moonberries bloom only at night** and pay double when harvested under the moon. End the day, watch the night card, then harvest before sleeping.

**Bees and aphids.** A bee that visits a plant doubles its harvest. Aphids nibble ripe crops — click them away for +2 score.

**The market.** Click a crop in the harvest basket to sell one, or sell everything at once (and get a free bag of compost). Compost makes a plant grow twice as fast for a day.

**The Festival.** Survive all 20 days and the Harvest Festival scores your garden: coins earned, crops harvested, and coins in pocket.

## The game

- Six crops on different schedules, each drawn procedurally at five growth stages — no image or audio files, everything is canvas and WebAudio.
- A living day/night cycle: drifting clouds and a travelling sun by day; moon, stars and fireflies by night.
- A season calendar on screen at all times, with the current day marked.
- Five screens: title, play, night card, paused, and the Harvest Festival ending. Best score kept in your browser.
- Screenshots in `screenshots/` are real renders of the game's own code: `1-cover.jpg` (Spring, mixed growth, watering can in hand), `2-growth.jpg` (Summer, beds full at every stage), `3-harvest.jpg` (Autumn, ripe pumpkins and a full basket), `4-night.jpg` (moonberries glowing under the moon).

## Source layout

```
game/
  index.html        the page: one canvas, one status line
  src/
    config.js       every tuning number, crop, season and colour
    random.js       seeded RNG (same seed, same garden)
    audio.js        all sound, synthesised with WebAudio
    input.js        keyboard + mouse, one-shot action flags
    garden.js       the rules: plots, moisture, growth, seasons, market
    render.js       all drawing: beds, plants, HUD, calendar, gardener
    shots.js        the four staged screenshot scenes
    main.js         boot, the fixed-step loop, screens, every click
main.ts             hands game/ + screenshots/ in, writes dossier.json
serve.ts            tiny static server for local play
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
