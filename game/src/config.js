// Moonpetal Hollow — config.js
// Every tuning number, crop, season and colour in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The garden: 4 beds of 6 plots, centred on the canvas.
export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const BED_X = 300;
export const BED_Y = 150;
export const BED_W = 680;
export const BED_H = 96;
export const BED_GAP = 22;
export const PLOT_W = 104;
export const PLOT_H = 80;
export const PLOT_GAP = 8;

export const DAYS_PER_SEASON = 5;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#bfe8ff', soil: '#6b4a2f', bonus: 'sunpetal' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: '#ffe9a8', soil: '#7a5230', bonus: 'dewcarrot' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: '#ffd9b0', soil: '#5d3f27', bonus: 'emberpumpkin' },
  { id: 'winter', name: 'Winter', color: '#7fb2e5', sky: '#dfeefc', soil: '#4e3a2c', bonus: 'frostmint' },
];

// Crops: days to mature, water need, base sell price, season bonus multiplier.
export const CROPS = {
  sunpetal:    { name: 'Sunpetal',    key: '1', seedPrice: 3,  sellPrice: 9,  days: 2, water: 30, color: '#ffd23f', petal: '#ff9f1c', desc: 'Fast and cheerful. Loves Spring.' },
  dewcarrot:   { name: 'Dew Carrot',  key: '2', seedPrice: 5,  sellPrice: 14, days: 3, water: 45, color: '#ff8c42', petal: '#e85d04', desc: 'Crisp roots. Loves Summer.' },
  starlettuce: { name: 'Star Lettuce',key: '3', seedPrice: 4,  sellPrice: 12, days: 2, water: 40, color: '#80ed99', petal: '#38b000', desc: 'Leafy stars. Grows anywhere.' },
  emberpumpkin:{ name: 'Ember Pumpkin',key:'4', seedPrice: 12, sellPrice: 42, days: 5, water: 60, color: '#ff6d00', petal: '#9d0208', desc: 'Slow, heavy, worth a fortune. Loves Autumn.' },
  moonberry:   { name: 'Moonberry',   key: '5', seedPrice: 10, sellPrice: 30, days: 4, water: 50, color: '#b892ff', petal: '#7b2fbe', desc: 'Blooms only under moonlight. Worth double at night.' },
  frostmint:   { name: 'Frost Mint',  key: '6', seedPrice: 6,  sellPrice: 18, days: 3, water: 35, color: '#a8dadc', petal: '#457b9d', desc: 'Cool and hardy. Loves Winter.' },
};
export const CROP_ORDER = ['sunpetal', 'dewcarrot', 'starlettuce', 'emberpumpkin', 'moonberry', 'frostmint'];

export const DAY_SECONDS = 90;          // real seconds per day before auto-advance
export const WATER_PER_CAN = 45;        // moisture added by one watering
export const MOISTURE_DRAIN = 18;       // moisture lost each dawn
export const GROWTH_MOISTURE = 25;      // growth stalls below this
export const COMPOST_BOOST = 2;         // growth multiplier while fertilised
export const SEASON_BONUS = 1.5;        // sell multiplier in a crop's favourite season
export const NIGHT_BONUS = 2;           // moonberry sell multiplier when harvested at night
export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 4, dewcarrot: 3, starlettuce: 3, emberpumpkin: 1, moonberry: 2, frostmint: 2 };
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 20 days, then the Harvest Festival

export const PALETTE = {
  panel: '#2c2118',
  panelEdge: '#4a3524',
  cream: '#fff6e5',
  ink: '#241a12',
  grass: '#5da24a',
  grassDark: '#4a7f3a',
  path: '#d9c08a',
  fence: '#8a6b45',
  water: '#4db2e8',
  gold: '#ffd23f',
  night: '#1b2340',
  nightSky: '#232c52',
};

export const TOOL = { TILL: 'till', SEED: 'seed', WATER: 'water', HARVEST: 'harvest', COMPOST: 'compost' };
export const TOOL_KEYS = { q: TOOL.TILL, e: TOOL.WATER, r: TOOL.HARVEST, f: TOOL.COMPOST };
