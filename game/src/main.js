// Moonpetal Hollow — main.js
// Boot, the fixed-step loop, screen flow and every click: tools, market, calendar.

import { VIEW_W, VIEW_H, CROPS, CROP_ORDER, TOOL, TOOL_KEYS, BEDS, PLOTS_PER_BED, BED_X, BED_Y, BED_W, BED_H, BED_GAP } from './config.js';
import { GardenGame } from './garden.js';
import { GardenRenderer, plotIndexAt, plotRect } from './render.js';
import { GardenInput, pointInRect } from './input.js';
import { GardenAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = new GardenInput(canvas);
const audio = new GardenAudio();
const renderer = new GardenRenderer(canvas);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261201);
const game = new GardenGame(seed);
const shot = params.get('shot');
if (shot) applyShot(game, shot);

// Surface any runtime error into the DOM so a headless check can see it.
window.__errors = [];
window.addEventListener('error', (e) => window.__errors.push(String(e.message || e.error)));

let lastTime = performance.now();
let acc = 0;
const STEP = 1 / 60;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function toolRects() {
  const tools = [TOOL.TILL, TOOL.SEED, TOOL.WATER, TOOL.HARVEST, TOOL.COMPOST];
  const w = 92, h = 52, gap = 10;
  const total = tools.length * w + (tools.length - 1) * gap;
  const x0 = (VIEW_W - total) / 2;
  return tools.map((id, i) => ({ id, x: x0 + i * (w + gap), y: VIEW_H - 66, w, h }));
}

function seedRowRect(i) {
  return { x: 16, y: 84 + 54 + i * 42 - 4, w: 256, h: 38 };
}

function harvestRowRect(i) {
  return { x: 1008, y: 84 + 54 + i * 42 - 4, w: 256, h: 38 };
}

function sellAllRect() {
  return { x: 1020, y: 84 + 330 - 44, w: 232, h: 32 };
}

function endDayRect() {
  return { x: VIEW_W - 220, y: VIEW_H - 66, w: 200, h: 52 };
}

function actOnPlot(index, x, y) {
  const plot = game.plots[index];
  if (plot.pest) {
    if (game.shooPest(index)) {
      audio.pest();
      game.addFloater(x, y - 10, 'Aphids shooed! +2', '#ff8c42');
      return;
    }
  }
  let result;
  if (game.tool === TOOL.TILL) {
    result = game.tillPlot(index);
    if (result.ok) { audio.till(); game.addFloater(x, y - 10, 'Tilled', '#d9c08a'); }
  } else if (game.tool === TOOL.SEED) {
    result = game.plantSeed(index);
    if (result.ok) { audio.plant(); game.addFloater(x, y - 10, `Planted ${CROPS[game.selectedCrop].name}`, '#80ed99'); }
  } else if (game.tool === TOOL.WATER) {
    result = game.waterPlot(index);
    if (result.ok) { audio.water(); game.addFloater(x, y - 10, 'Watered 💧', '#4db2e8'); }
  } else if (game.tool === TOOL.HARVEST) {
    result = game.harvestPlot(index);
    if (result.ok) {
      audio.harvest();
      game.addFloater(x, y - 10, `+${result.yieldCount} ${CROPS[result.cropId].name}`, '#ffd23f');
    }
  } else if (game.tool === TOOL.COMPOST) {
    result = game.compostPlot(index);
    if (result.ok) { audio.plant(); game.addFloater(x, y - 10, 'Fertilised ✦ grows 2×', '#b892ff'); }
  }
  if (result && !result.ok) {
    audio.error();
    game.say(result.why);
  }
}

function handleClick(x, y) {
  audio.ensure();
  audio.startPad();
  if (game.screen === 'title') {
    audio.dawn();
    game.screen = 'play';
    announce('Moonpetal Hollow: plant seeds, water the soil, harvest at the right season.');
    return;
  }
  if (game.screen === 'festival') {
    game.reset();
    game.screen = 'play';
    return;
  }
  if (game.screen !== 'play') return;
  // toolbar tools
  for (const t of toolRects()) {
    if (pointInRect(x, y, t)) {
      game.tool = t.id;
      audio.click();
      return;
    }
  }
  // seed pouch: pick a crop to plant
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (pointInRect(x, y, seedRowRect(i))) {
      game.selectedCrop = CROP_ORDER[i];
      game.tool = TOOL.SEED;
      audio.click();
      return;
    }
  }
  // harvest basket: sell one of a crop (click the row) — buying seeds: shift-click buys
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (pointInRect(x, y, harvestRowRect(i))) {
      const cropId = CROP_ORDER[i];
      const sold = game.sellHarvest(cropId, 1);
      if (sold.ok) {
        audio.coin();
        game.addFloater(x, y - 10, `+${sold.price} 🪙`, '#ffd23f');
      } else {
        // nothing to sell: offer to buy a seed instead
        const bought = game.buySeeds(cropId, 1);
        if (bought.ok) { audio.coin(); game.addFloater(x, y - 10, `Bought ${CROPS[cropId].name} seed`, '#80ed99'); }
        else { audio.error(); game.say(sold.why); }
      }
      return;
    }
  }
  if (pointInRect(x, y, sellAllRect())) {
    const sold = game.sellAll();
    if (sold.ok) { audio.coin(); game.say(`Sold the whole basket for ${sold.price} coins (+1 compost)`); }
    else { audio.error(); game.say(sold.why); }
    return;
  }
  if (pointInRect(x, y, endDayRect())) {
    if (game.isNight) { audio.dawn(); game.skipToMorning(); }
    else { audio.night(); game.endDay(); }
    return;
  }
  // the garden beds
  const idx = plotIndexAt(x, y);
  if (idx >= 0) {
    const bed = Math.floor(idx / PLOTS_PER_BED);
    const slot = idx % PLOTS_PER_BED;
    const r = plotRect(bed, slot);
    actOnPlot(idx, r.x + r.w / 2, r.y + r.h / 2);
  }
}

function handleKeys() {
  if (input.wasPressed('enter')) {
    if (game.screen === 'title') { audio.ensure(); audio.dawn(); game.screen = 'play'; }
    else if (game.screen === 'festival') { game.reset(); game.screen = 'play'; }
  }
  if (game.screen !== 'play') return;
  if (input.wasPressed('p')) { game.paused = !game.paused; audio.click(); }
  if (input.wasPressed('m')) { audio.ensure(); const muted = audio.toggleMute(); game.say(muted ? 'Sound off' : 'Sound on'); }
  if (input.wasPressed(' ')) {
    if (game.isNight) { audio.dawn(); game.skipToMorning(); }
    else { audio.night(); game.endDay(); }
  }
  if (game.paused) return;
  for (const [key, tool] of Object.entries(TOOL_KEYS)) {
    if (input.wasPressed(key)) { game.tool = tool; audio.click(); }
  }
  CROP_ORDER.forEach((cropId) => {
    if (input.wasPressed(CROPS[cropId].key)) {
      game.selectedCrop = cropId;
      game.tool = TOOL.SEED;
      audio.click();
    }
  });
  // buy seeds quickly with shift+number
  CROP_ORDER.forEach((cropId) => {
    if (input.wasPressed(CROPS[cropId].key) && input.isDown('shift')) {
      const bought = game.buySeeds(cropId, 1);
      if (bought.ok) audio.coin();
    }
  });
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  handleKeys();
  if (input.clicked) handleClick(input.clickedX, input.clickedY);
  acc += dt;
  while (acc >= STEP) {
    game.update(STEP);
    acc -= STEP;
  }
  renderer.draw(game, input, game.time);
  input.endFrame();
  requestAnimationFrame(frame);
}

announce('Moonpetal Hollow: a garden that grows by day and blooms by moonlight.');
requestAnimationFrame(frame);
