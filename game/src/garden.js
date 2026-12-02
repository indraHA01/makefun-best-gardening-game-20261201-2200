// Moonpetal Hollow — garden.js
// The rules: plots, soil moisture, growth, seasons, pests, bees, compost and the market.

import {
  BEDS, PLOTS_PER_BED, CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  DAY_SECONDS, WATER_PER_CAN, MOISTURE_DRAIN, GROWTH_MOISTURE, COMPOST_BOOST,
  SEASON_BONUS, NIGHT_BONUS, START_COINS, START_SEEDS, TOOL,
} from './config.js';
import { mulberry32, rangeInt } from './random.js';

export function emptyPlot() {
  return { tilled: false, crop: null, growth: 0, moisture: 0, fertilised: false, pest: false, bee: false };
}

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { season: SEASONS[idx], seasonIndex: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

export function cropStage(cropId, growth) {
  const days = CROPS[cropId].days;
  if (growth <= 0) return 0;              // just sown
  if (growth < days * 0.34) return 1;     // sprout
  if (growth < days * 0.67) return 2;     // growing
  if (growth < days) return 3;            // nearly ripe
  return 4;                               // mature, ready to harvest
}

export function sellPrice(cropId, seasonId, isNight) {
  const crop = CROPS[cropId];
  let price = crop.sellPrice;
  const season = SEASONS.find((s) => s.id === seasonId);
  if (season && season.bonus === cropId) price = Math.round(price * SEASON_BONUS);
  if (isNight && cropId === 'moonberry') price = Math.round(price * NIGHT_BONUS);
  return price;
}

export class GardenGame {
  constructor(seed = 20261201) {
    this.rng = mulberry32(seed);
    this.reset();
  }

  reset() {
    this.screen = 'title'; // title | play | festival
    this.day = 1;
    this.phase = 'day';    // day | night
    this.dayClock = 0;     // seconds into the current day
    this.coins = START_COINS;
    this.seeds = { ...START_SEEDS };
    this.harvest = {};
    CROP_ORDER.forEach((c) => { this.harvest[c] = 0; });
    this.compost = 2;
    this.plots = [];
    for (let b = 0; b < BEDS; b++) {
      for (let p = 0; p < PLOTS_PER_BED; p++) this.plots.push(emptyPlot());
    }
    this.selectedCrop = 'sunpetal';
    this.tool = TOOL.SEED;
    this.paused = false;
    this.score = 0;
    this.totalHarvested = 0;
    this.totalEarned = 0;
    this.bees = [];
    this.fireflies = [];
    this.floaters = [];    // floating +coins / messages
    this.message = '';
    this.messageUntil = 0;
    this.dayReport = null; // summary shown at dawn
    this.beeTimer = 6;
    this.pestTimer = 14;
    this.time = 0;
  }

  get seasonInfo() { return seasonOf(this.day); }
  get isNight() { return this.phase === 'night'; }

  plotAt(index) { return this.plots[index]; }

  say(text, seconds = 2.5) {
    this.message = text;
    this.messageUntil = this.time + seconds;
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.4 });
  }

  // ---- actions the player takes on a plot ----
  tillPlot(index) {
    const plot = this.plots[index];
    if (plot.tilled) return { ok: false, why: 'Already tilled' };
    plot.tilled = true;
    plot.moisture = 25;
    return { ok: true };
  }

  plantSeed(index) {
    const plot = this.plots[index];
    if (!plot.tilled) return { ok: false, why: 'Till the soil first (Q)' };
    if (plot.crop) return { ok: false, why: 'Something already grows here' };
    if ((this.seeds[this.selectedCrop] ?? 0) <= 0) return { ok: false, why: `No ${CROPS[this.selectedCrop].name} seeds — buy more at the market` };
    this.seeds[this.selectedCrop] -= 1;
    plot.crop = this.selectedCrop;
    plot.growth = 0;
    return { ok: true };
  }

  waterPlot(index) {
    const plot = this.plots[index];
    if (!plot.tilled) return { ok: false, why: 'Till the soil first (Q)' };
    if (plot.moisture >= 100) return { ok: false, why: 'This soil is soaked already' };
    plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
    return { ok: true };
  }

  harvestPlot(index) {
    const plot = this.plots[index];
    if (!plot.crop) return { ok: false, why: 'Nothing to harvest here' };
    if (cropStage(plot.crop, plot.growth) < 4) return { ok: false, why: `${CROPS[plot.crop].name} is not ripe yet` };
    const cropId = plot.crop;
    let yieldCount = 1;
    if (plot.bee) { yieldCount = 2; plot.bee = false; } // a bee-visited plant gives double
    this.harvest[cropId] += yieldCount;
    this.totalHarvested += yieldCount;
    this.plots[index] = emptyPlot();
    this.plots[index].tilled = true;
    this.plots[index].moisture = 40;
    return { ok: true, cropId, yieldCount };
  }

  compostPlot(index) {
    const plot = this.plots[index];
    if (!plot.crop) return { ok: false, why: 'Compost feeds a growing plant' };
    if (plot.fertilised) return { ok: false, why: 'Already fertilised' };
    if (this.compost <= 0) return { ok: false, why: 'No compost left — sell harvests to earn more' };
    this.compost -= 1;
    plot.fertilised = true;
    return { ok: true };
  }

  shooPest(index) {
    const plot = this.plots[index];
    if (!plot.pest) return false;
    plot.pest = false;
    this.score += 2;
    return true;
  }

  buySeeds(cropId, count = 1) {
    const cost = CROPS[cropId].seedPrice * count;
    if (this.coins < cost) return { ok: false, why: 'Not enough coins' };
    this.coins -= cost;
    this.seeds[cropId] = (this.seeds[cropId] ?? 0) + count;
    return { ok: true };
  }

  sellHarvest(cropId, count = 1) {
    if ((this.harvest[cropId] ?? 0) < count) return { ok: false, why: 'Nothing to sell' };
    const price = sellPrice(cropId, this.seasonInfo.season.id, this.isNight) * count;
    this.harvest[cropId] -= count;
    this.coins += price;
    this.totalEarned += price;
    this.score += price;
    return { ok: true, price };
  }

  sellAll() {
    let earned = 0;
    CROP_ORDER.forEach((c) => {
      const n = this.harvest[c];
      if (n > 0) {
        earned += sellPrice(c, this.seasonInfo.season.id, this.isNight) * n;
        this.harvest[c] = 0;
      }
    });
    if (earned <= 0) return { ok: false, why: 'Harvest basket is empty' };
    this.coins += earned;
    this.totalEarned += earned;
    this.score += earned;
    this.compost += 1; // the market stall hands you a bag of compost with every sale
    return { ok: true, price: earned };
  }

  // ---- the day / night cycle ----
  update(dt) {
    this.time += dt;
    if (this.screen !== 'play' || this.paused) return;
    this.dayClock += dt;
    if (this.phase === 'day' && this.dayClock >= DAY_SECONDS) this.endDay();

    // bees drift in and visit a random growing plot
    this.beeTimer -= dt;
    if (this.beeTimer <= 0) {
      this.beeTimer = 6 + this.rng() * 8;
      const candidates = this.plots.map((p, i) => ({ p, i })).filter(({ p }) => p.crop && cropStage(p.crop, p.growth) >= 2 && !p.bee);
      if (candidates.length > 0) {
        const pickOne = candidates[rangeInt(this.rng, 0, candidates.length - 1)];
        pickOne.p.bee = true;
        this.bees.push({ plot: pickOne.i, t: 0 });
      }
    }
    // aphids attack a mature crop
    this.pestTimer -= dt;
    if (this.pestTimer <= 0) {
      this.pestTimer = 16 + this.rng() * 10;
      const candidates = this.plots.map((p, i) => ({ p, i })).filter(({ p }) => p.crop && cropStage(p.crop, p.growth) >= 3 && !p.pest);
      if (candidates.length > 0) {
        const pickOne = candidates[rangeInt(this.rng, 0, candidates.length - 1)];
        pickOne.p.pest = true;
      }
    }
    // fireflies at night
    if (this.isNight && this.fireflies.length < 14 && this.rng() < 0.05) {
      this.fireflies.push({ x: 320 + this.rng() * 640, y: 160 + this.rng() * 380, t: this.rng() * 6 });
    }
    this.bees = this.bees.filter((b) => (b.t += dt) < 5);
    this.fireflies = this.fireflies.filter((f) => (f.t += dt) < 9);
    this.floaters = this.floaters.filter((f) => (f.life -= dt) > 0);
  }

  endDay() {
    // Growth happens overnight: watered soil grows, dry soil stalls, pests eat.
    let grew = 0;
    let wilted = 0;
    this.plots.forEach((plot) => {
      if (!plot.crop) return;
      if (plot.pest) { plot.growth = Math.max(0, plot.growth - 0.5); wilted += 1; return; }
      if (plot.moisture >= GROWTH_MOISTURE) {
        plot.growth += plot.fertilised ? COMPOST_BOOST : 1;
        grew += 1;
      }
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN);
      plot.fertilised = false;
      plot.bee = false;
    });
    this.bees = [];
    if (this.phase === 'day') {
      this.phase = 'night';
      this.dayClock = 0;
      this.dayReport = { grew, wilted, day: this.day };
    } else {
      this.phase = 'day';
      this.dayClock = 0;
      this.day += 1;
      this.dayReport = { grew, wilted, day: this.day - 1 };
      if (this.day > TOTAL_DAYS) {
        this.screen = 'festival';
        this.score += this.coins + this.totalHarvested * 5;
      }
    }
  }

  skipToMorning() {
    if (this.phase === 'night') this.endDay();
  }

  gardenBeauty() {
    let beauty = 0;
    this.plots.forEach((plot) => {
      if (plot.crop) beauty += cropStage(plot.crop, plot.growth);
    });
    return beauty;
  }
}
