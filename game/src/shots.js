// Moonpetal Hollow — shots.js
// Staged screenshot scenes for the dossier: each ?shot= name builds a fixed,
// seeded garden state so the screenshots show the game at its best and most complete.
// Real renders of the game's own code — no borrowed images, nothing edited.

import { CROP_ORDER, TOOL } from './config.js';
import { emptyPlot } from './garden.js';

// Lay a crop into a plot at a given growth, with optional moisture/pest/bee.
function setPlot(game, index, cropId, growth, moisture = 80, extra = {}) {
  const plot = emptyPlot();
  plot.tilled = true;
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  Object.assign(plot, extra);
  game.plots[index] = plot;
}

// A spread of crops at several stages of growth across the beds.
function mixedGarden(game) {
  const stages = [
    ['sunpetal', 0.2], ['sunpetal', 1.6], ['dewcarrot', 2.4], ['dewcarrot', 3.0],
    ['starlettuce', 0.6], ['starlettuce', 2.0], ['moonberry', 1.2], ['moonberry', 3.6],
    ['emberpumpkin', 0.4], ['emberpumpkin', 2.8], ['frostmint', 1.4], ['frostmint', 3.0],
  ];
  stages.forEach(([crop, growth], i) => setPlot(game, i, crop, growth));
  // a few mature, ready-to-harvest plants
  setPlot(game, 12, 'sunpetal', 2.0);
  setPlot(game, 13, 'dewcarrot', 3.0);
  setPlot(game, 14, 'starlettuce', 2.0);
  // one aphid to shoo, one bee visiting
  setPlot(game, 18, 'moonberry', 4.0, 70, { pest: true });
  setPlot(game, 19, 'sunpetal', 2.0, 85, { bee: true });
  game.bees.push({ plot: 19, t: 1 });
}

export function applyShot(game, shot) {
  game.screen = 'play';
  game.paused = false;
  game.tool = TOOL.WATER; // the watering can is in hand in every shot
  game.selectedCrop = 'moonberry';
  if (shot === 'cover') {
    // Spring, Day 2: a young garden, mixed stages, full HUD, gardener with can.
    game.day = 2;
    game.phase = 'day';
    game.dayClock = 38;
    game.coins = 57;
    game.score = 84;
    game.seeds = { sunpetal: 3, dewcarrot: 2, starlettuce: 4, emberpumpkin: 1, moonberry: 2, frostmint: 1 };
    game.harvest = { sunpetal: 2, dewcarrot: 1, starlettuce: 0, emberpumpkin: 0, moonberry: 0, frostmint: 1 };
    game.compost = 3;
    mixedGarden(game);
  } else if (shot === 'growth') {
    // Summer, Day 7: beds full of crops at every stage, some nearly ripe.
    game.day = 7;
    game.phase = 'day';
    game.dayClock = 55;
    game.coins = 123;
    game.score = 210;
    game.seeds = { sunpetal: 5, dewcarrot: 4, starlettuce: 2, emberpumpkin: 2, moonberry: 3, frostmint: 0 };
    game.harvest = { sunpetal: 4, dewcarrot: 3, starlettuce: 2, emberpumpkin: 1, moonberry: 1, frostmint: 0 };
    game.compost = 4;
    mixedGarden(game);
    setPlot(game, 20, 'emberpumpkin', 4.6, 90, { fertilised: true });
    setPlot(game, 21, 'dewcarrot', 3.0, 95);
    setPlot(game, 22, 'moonberry', 2.2, 60);
    setPlot(game, 23, 'starlettuce', 2.0, 75);
  } else if (shot === 'harvest') {
    // Autumn, Day 13: ripe pumpkins and a full harvest basket, market prices up.
    game.day = 13;
    game.phase = 'day';
    game.dayClock = 20;
    game.coins = 240;
    game.score = 486;
    game.seeds = { sunpetal: 2, dewcarrot: 1, starlettuce: 3, emberpumpkin: 0, moonberry: 4, frostmint: 2 };
    game.harvest = { sunpetal: 6, dewcarrot: 5, starlettuce: 4, emberpumpkin: 3, moonberry: 2, frostmint: 3 };
    game.compost = 5;
    game.totalHarvested = 31;
    game.totalEarned = 402;
    mixedGarden(game);
    setPlot(game, 15, 'emberpumpkin', 5.0, 88);
    setPlot(game, 16, 'emberpumpkin', 5.0, 92);
    setPlot(game, 17, 'dewcarrot', 3.0, 80);
    setPlot(game, 20, 'sunpetal', 2.0, 70);
    setPlot(game, 21, 'moonberry', 4.0, 65);
    setPlot(game, 22, 'starlettuce', 2.0, 85);
    setPlot(game, 23, 'frostmint', 3.0, 78);
  } else if (shot === 'night') {
    // Night of Day 16: moonberries glowing under the moon, fireflies, calendar on Winter's edge.
    game.day = 16;
    game.phase = 'night';
    game.dayClock = 2;
    game.coins = 310;
    game.score = 620;
    game.seeds = { sunpetal: 1, dewcarrot: 2, starlettuce: 1, emberpumpkin: 1, moonberry: 5, frostmint: 3 };
    game.harvest = { sunpetal: 3, dewcarrot: 2, starlettuce: 1, emberpumpkin: 2, moonberry: 6, frostmint: 2 };
    game.compost = 2;
    game.totalHarvested = 44;
    game.totalEarned = 588;
    mixedGarden(game);
    setPlot(game, 15, 'moonberry', 4.0, 55);
    setPlot(game, 16, 'moonberry', 4.0, 60);
    setPlot(game, 17, 'moonberry', 4.0, 58);
    setPlot(game, 20, 'moonberry', 4.0, 62);
    setPlot(game, 21, 'moonberry', 3.4, 50);
    setPlot(game, 22, 'frostmint', 3.0, 70);
    setPlot(game, 23, 'emberpumpkin', 4.2, 66);
    game.fireflies = Array.from({ length: 12 }, (_, i) => ({
      x: 340 + i * 55, y: 180 + ((i * 67) % 320), t: i * 0.7,
    }));
    game.dayReport = { grew: 9, wilted: 1, day: 16 };
  }
  // keep the seed pouch ordering stable for the screenshots
  CROP_ORDER.forEach((c) => {
    if (game.seeds[c] === undefined) game.seeds[c] = 0;
    if (game.harvest[c] === undefined) game.harvest[c] = 0;
  });
}
