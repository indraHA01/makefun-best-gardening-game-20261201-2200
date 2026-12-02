// Moonpetal Hollow — render.js
// All drawing: the moonlit garden, the plants at every stage, the HUD, the calendar,
// the seed and harvest inventories, and the watering can in the gardener's hand.

import { VIEW_W, VIEW_H, BEDS, PLOTS_PER_BED, BED_X, BED_Y, BED_W, BED_H, BED_GAP,
  PLOT_W, PLOT_H, PLOT_GAP, CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, PALETTE, TOOL } from './config.js';
import { cropStage, seasonOf } from './garden.js';
import { pointInRect } from './input.js';

export function plotRect(bed, slot) {
  return {
    x: BED_X + 8 + slot * (PLOT_W + PLOT_GAP),
    y: BED_Y + bed * (BED_H + BED_GAP) + 8,
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotIndexAt(x, y) {
  for (let b = 0; b < BEDS; b++) {
    for (let s = 0; s < PLOTS_PER_BED; s++) {
      const r = plotRect(b, s);
      if (pointInRect(x, y, r)) return b * PLOTS_PER_BED + s;
    }
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn procedurally, recognisable at every stage of growth.
export function drawPlant(ctx, cropId, stage, cx, baseY, scale, night) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  if (stage === 0) {
    // two tiny seed leaves
    drawLeaf(ctx, cx - 4 * s, baseY - 4 * s, 10 * s, -0.7, '#7ec850');
    drawLeaf(ctx, cx + 4 * s, baseY - 4 * s, 10 * s, 0.7, '#8fd45f');
    return;
  }
  const stemH = [0, 14, 26, 36, 40][stage] * s;
  ctx.strokeStyle = '#3e7d32';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 3 * s, baseY - stemH * 0.6, cx, baseY - stemH);
  ctx.stroke();
  const leafN = [0, 2, 3, 4, 5][stage];
  for (let i = 0; i < leafN; i++) {
    const ly = baseY - (stemH * (0.35 + 0.55 * (i / leafN)));
    drawLeaf(ctx, cx, ly, 14 * s, (i % 2 === 0 ? -0.9 : 0.9) + (i * 0.2), i % 2 ? '#5da24a' : '#6fb457');
  }
  if (stage >= 2) {
    if (cropId === 'dewcarrot') {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(cx - 7 * s, baseY - 2 * s);
      ctx.lineTo(cx + 7 * s, baseY - 2 * s);
      ctx.lineTo(cx, baseY + 12 * s);
      ctx.closePath();
      ctx.fill();
    } else if (cropId === 'emberpumpkin' && stage >= 3) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 8 * s, 16 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c1440e';
      ctx.lineWidth = 1.5 * s;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, baseY - 8 * s, (10 + Math.abs(i) * 3) * s, 11 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // flower head: petals around a glowing centre
      const petals = stage >= 4 ? 7 : 5;
      const pr = (stage >= 4 ? 11 : 8) * s;
      const hy = baseY - stemH - 4 * s;
      ctx.fillStyle = crop.petal;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * pr * 0.7, hy + Math.sin(a) * pr * 0.7, pr * 0.55, pr * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(cx, hy, pr * 0.55, 0, Math.PI * 2);
      ctx.fill();
      if (night && cropId === 'moonberry') {
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.25 * Math.sin(Date.now() / 300);
        ctx.fillStyle = '#e9d5ff';
        ctx.beginPath();
        ctx.arc(cx, hy, pr * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // body
  ctx.fillStyle = '#5b8c5a';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(14, 8);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a7a49';
  ctx.fillRect(-14, -6, 24, 4);
  // spout
  ctx.strokeStyle = '#5b8c5a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(26, -12);
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.arc(28, -13, 5, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#3e6b3d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-4, -8, 10, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  // water drops
  ctx.fillStyle = '#4db2e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(30 + i * 4, -4 + i * 7, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export class GardenRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(game, input, time) {
    const ctx = this.ctx;
    const night = game.isNight;
    const season = game.seasonInfo.season;
    this.drawSky(ctx, game, season, night, time);
    this.drawGarden(ctx, game, season, night, time);
    this.drawHud(ctx, game, input, time);
    if (game.screen === 'title') this.drawTitle(ctx, game, time);
    if (game.screen === 'festival') this.drawFestival(ctx, game, time);
    if (game.paused && game.screen === 'play') this.drawPaused(ctx);
    if (game.dayReport && game.screen === 'play' && game.phase === 'night' && game.dayClock < 4) {
      this.drawNightCard(ctx, game);
    }
    if (game.message && time < game.messageUntil) this.drawToast(ctx, game);
    this.drawFloaters(ctx, game);
    this.drawCursor(ctx, game, input);
  }

  drawSky(ctx, game, season, night, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (night) {
      grad.addColorStop(0, '#141a33');
      grad.addColorStop(0.6, '#232c52');
      grad.addColorStop(1, '#2c3a5e');
    } else {
      grad.addColorStop(0, season.sky);
      grad.addColorStop(0.7, '#eaf7d8');
      grad.addColorStop(1, '#cfe8a8');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // sun or moon — kept just left of the market panel so it is never hidden
    if (night) {
      ctx.fillStyle = '#f4ead5';
      ctx.beginPath();
      ctx.arc(968, 86, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9cba8';
      ctx.beginPath();
      ctx.arc(956, 78, 7, 0, Math.PI * 2);
      ctx.arc(980, 96, 5, 0, Math.PI * 2);
      ctx.fill();
      // stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        const sx = (i * 173) % VIEW_W;
        const sy = (i * 97) % 200 + 10;
        ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time * 0.7 + i));
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else {
      const sx = 968 - game.dayClock * 2.2;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(Math.max(90, sx), 84, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath();
      ctx.arc(Math.max(90, sx), 84, 22, 0, Math.PI * 2);
      ctx.fill();
      // drifting clouds
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 3; i++) {
        const cx = ((time * 6 + i * 420) % (VIEW_W + 240)) - 120;
        const cy = 56 + i * 34;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 34, cy + 5, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // rolling hills
    ctx.fillStyle = night ? '#1d2b4a' : '#8fc97a';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(320, 420, 640, 462);
    ctx.quadraticCurveTo(960, 500, VIEW_W, 452);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }

  drawGarden(ctx, game, season, night, time) {
    // fence + path
    ctx.fillStyle = PALETTE.path;
    ctx.fillRect(BED_X - 30, BED_Y - 46, BED_W + 60, 30);
    ctx.fillStyle = PALETTE.fence;
    for (let x = BED_X - 30; x < BED_X + BED_W + 30; x += 46) {
      ctx.fillRect(x, BED_Y - 58, 8, 40);
    }
    ctx.fillRect(BED_X - 30, BED_Y - 58, BED_W + 60, 6);
    // beds
    for (let b = 0; b < BEDS; b++) {
      const bedY = BED_Y + b * (BED_H + BED_GAP);
      ctx.fillStyle = night ? '#3a2c22' : season.soil;
      roundRect(ctx, BED_X, bedY, BED_W, BED_H, 12);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      roundRect(ctx, BED_X, bedY + BED_H - 12, BED_W, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#d9c08a';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Bed ${b + 1}`, BED_X + 6, bedY - 6);
      for (let s = 0; s < PLOTS_PER_BED; s++) {
        const idx = b * PLOTS_PER_BED + s;
        const plot = game.plots[idx];
        const r = plotRect(b, s);
        // soil
        ctx.fillStyle = plot.tilled ? (night ? '#4a382a' : '#5d3f27') : (night ? '#2f3a2a' : '#6f8f4f');
        roundRect(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fill();
        if (plot.tilled) {
          ctx.strokeStyle = 'rgba(0,0,0,0.25)';
          ctx.lineWidth = 2;
          for (let i = 1; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(r.x + 6, r.y + (r.h / 4) * i);
            ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 4) * i);
            ctx.stroke();
          }
          // moisture: darker + blue tint when wet
          const wet = plot.moisture / 100;
          ctx.fillStyle = `rgba(40,110,180,${(wet * 0.45).toFixed(2)})`;
          roundRect(ctx, r.x, r.y, r.w, r.h, 8);
          ctx.fill();
          // moisture bar
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fillRect(r.x + 6, r.y + r.h - 10, r.w - 12, 4);
          ctx.fillStyle = PALETTE.water;
          ctx.fillRect(r.x + 6, r.y + r.h - 10, (r.w - 12) * wet, 4);
        } else {
          // grass tufts on untilled soil
          ctx.strokeStyle = '#4a7f3a';
          ctx.lineWidth = 2;
          for (let t = 0; t < 3; t++) {
            const tx = r.x + 18 + t * 34;
            ctx.beginPath();
            ctx.moveTo(tx, r.y + r.h - 8);
            ctx.lineTo(tx - 4, r.y + r.h - 22);
            ctx.moveTo(tx, r.y + r.h - 8);
            ctx.lineTo(tx + 4, r.y + r.h - 22);
            ctx.stroke();
          }
        }
        if (plot.crop) {
          const stage = cropStage(plot.crop, plot.growth);
          drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 14, 1, night);
          if (stage === 4) {
            ctx.fillStyle = '#ffd23f';
            ctx.font = 'bold 11px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('READY', r.x + r.w / 2, r.y + 14);
          }
          if (plot.fertilised) {
            ctx.fillStyle = '#8b5e3c';
            ctx.font = '11px Georgia, serif';
            ctx.textAlign = 'left';
            ctx.fillText('✦ fed', r.x + 6, r.y + 14);
          }
        }
        if (plot.pest) {
          // aphid cluster
          ctx.fillStyle = '#2b2b2b';
          const px = r.x + r.w - 22;
          const py = r.y + 16;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(px + i * 7, py + (i % 2) * 6, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ff5d5d';
          ctx.font = 'bold 11px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('APHIDS! click to shoo', r.x + r.w / 2, r.y + r.h - 16);
        }
        if (plot.bee) {
          const bx = r.x + r.w / 2 + Math.sin(time * 6 + idx) * 8;
          const by = r.y + 22 + Math.cos(time * 8 + idx) * 4;
          ctx.fillStyle = '#ffd23f';
          ctx.beginPath();
          ctx.ellipse(bx, by, 7, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#241a12';
          ctx.fillRect(bx - 2, by - 5, 2, 10);
          ctx.fillRect(bx + 2, by - 5, 2, 10);
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.beginPath();
          ctx.ellipse(bx - 3, by - 8, 5, 3, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // fireflies
    if (night) {
      game.fireflies.forEach((f) => {
        ctx.save();
        ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(f.t * 2));
        ctx.fillStyle = '#d8f79a';
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.t) * 12, f.y + Math.cos(f.t * 0.7) * 8, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
    // the gardener, watering can in hand, standing on the grass below the seed pouch
    this.drawGardener(ctx, 116, 516, game, time);
  }

  drawGardener(ctx, x, y, game, time) {
    const bob = Math.sin(time * 2) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 52 - bob, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // boots + overalls
    ctx.fillStyle = '#5b4a35';
    ctx.fillRect(-9, 34, 8, 16);
    ctx.fillRect(2, 34, 8, 16);
    ctx.fillStyle = '#4a7c59';
    ctx.fillRect(-11, 6, 22, 30);
    // apron
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(-8, 8, 16, 24);
    // arms: one holds the can out front
    ctx.strokeStyle = '#f2c89b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(-20, 26);
    ctx.moveTo(8, 14);
    ctx.lineTo(22, 24);
    ctx.stroke();
    // head + straw hat
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(0, -8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.ellipse(0, -14, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-11, -26, 22, 12);
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(-11, -16, 22, 3);
    // the watering can, in hand
    drawWateringCan(ctx, 34, 26, 1.05, game.tool === TOOL.WATER ? -0.5 : -0.15);
    ctx.restore();
  }

  drawHud(ctx, game, input, time) {
    const night = game.isNight;
    const season = game.seasonInfo.season;
    // top bar
    ctx.fillStyle = night ? 'rgba(20,26,51,0.92)' : 'rgba(44,33,24,0.92)';
    ctx.fillRect(0, 0, VIEW_W, 64);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌙 Moonpetal Hollow', 16, 30);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#d9c08a';
    ctx.fillText(night ? 'Night — moonberries are blooming' : 'A garden that grows by day and blooms by moonlight', 16, 50);
    // season calendar strip
    this.drawCalendar(ctx, game, 420, 8);
    // coins + score + day clock
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`🪙 ${game.coins}`, 1264, 28);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`Score ${game.score}  •  Harvest ${game.totalHarvested}`, 1264, 50);
    const clockW = 150;
    const frac = game.phase === 'day' ? game.dayClock / 90 : 1;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 1110 - clockW, 8, clockW, 10, 5);
    ctx.fill();
    ctx.fillStyle = night ? '#b892ff' : '#ffd23f';
    roundRect(ctx, 1110 - clockW, 8, clockW * (1 - frac), 10, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'left';
    // left panel: seed inventory
    this.drawSeedPanel(ctx, game, input);
    // right panel: harvest basket + market
    this.drawMarketPanel(ctx, game, input);
    // bottom toolbar
    this.drawToolbar(ctx, game, input);
  }

  drawCalendar(ctx, game, x, y) {
    const { season, dayInSeason } = game.seasonInfo;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d9c08a';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('SEASON CALENDAR', x, y + 10);
    SEASONS.forEach((s, si) => {
      const sx = x + si * 108;
      ctx.fillStyle = s.color;
      roundRect(ctx, sx, y + 12, 100, 26, 6);
      ctx.fill();
      ctx.fillStyle = si === game.seasonInfo.seasonIndex ? '#241a12' : 'rgba(36,26,18,0.75)';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(s.name, sx + 6, y + 25);
      for (let d = 1; d <= DAYS_PER_SEASON; d++) {
        const dx = sx + 6 + (d - 1) * 18;
        const isCurrent = si === game.seasonInfo.seasonIndex && d === dayInSeason;
        const isPast = si < game.seasonInfo.seasonIndex || (si === game.seasonInfo.seasonIndex && d < dayInSeason);
        ctx.fillStyle = isCurrent ? '#ffffff' : isPast ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(dx + 5, y + 34, isCurrent ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        if (isCurrent) {
          ctx.fillStyle = '#241a12';
          ctx.font = 'bold 8px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(d), dx + 5, y + 37);
          ctx.textAlign = 'left';
        }
      }
    });
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`${season.name} · Day ${dayInSeason} of ${DAYS_PER_SEASON}  (Year day ${game.day}/20)`, x, y + 52);
  }

  drawSeedPanel(ctx, game, input) {
    const x = 16, y = 84, w = 256, h = 330;
    ctx.fillStyle = 'rgba(44,33,24,0.92)';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌱 Seed Pouch', x + 12, y + 24);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#d9c08a';
    ctx.fillText('Click a seed, then a tilled plot', x + 12, y + 42);
    CROP_ORDER.forEach((cropId, i) => {
      const crop = CROPS[cropId];
      const ry = y + 54 + i * 42;
      const selected = game.selectedCrop === cropId && game.tool === TOOL.SEED;
      if (selected) {
        ctx.fillStyle = 'rgba(255,210,63,0.25)';
        roundRect(ctx, x + 6, ry - 4, w - 12, 38, 8);
        ctx.fill();
      }
      drawPlant(ctx, cropId, 4, x + 30, ry + 24, 0.55, false);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(crop.name, x + 52, ry + 12);
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#d9c08a';
      ctx.fillText(`${crop.days}d · ${crop.sellPrice}🪙 · ${crop.key}`, x + 52, ry + 28);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`×${game.seeds[cropId] ?? 0}`, x + w - 14, ry + 20);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#d9c08a';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Buy more seeds at the market →', x + 12, y + h - 12);
  }

  drawMarketPanel(ctx, game, input) {
    const x = 1008, y = 84, w = 256, h = 330;
    ctx.fillStyle = 'rgba(44,33,24,0.92)';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('🧺 Harvest Basket', x + 12, y + 24);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#d9c08a';
    ctx.fillText(`Click a crop to sell one · Compost: ${game.compost}`, x + 12, y + 42);
    CROP_ORDER.forEach((cropId, i) => {
      const crop = CROPS[cropId];
      const ry = y + 54 + i * 42;
      drawPlant(ctx, cropId, 4, x + 30, ry + 24, 0.55, false);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(crop.name, x + 52, ry + 12);
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#d9c08a';
      const price = crop.sellPrice;
      const bonus = game.seasonInfo.season.bonus === cropId ? ' ★season' : '';
      const nightBonus = game.isNight && cropId === 'moonberry' ? ' 🌙×2' : '';
      ctx.fillText(`${price}🪙 each${bonus}${nightBonus}`, x + 52, ry + 28);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`×${game.harvest[cropId] ?? 0}`, x + w - 14, ry + 20);
      ctx.textAlign = 'left';
    });
    // sell-all button
    ctx.fillStyle = '#7fb069';
    roundRect(ctx, x + 12, y + h - 44, w - 24, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#1d2b1a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sell everything  (+1 compost)', x + w / 2, y + h - 23);
    ctx.textAlign = 'left';
  }

  drawToolbar(ctx, game, input) {
    const tools = [
      { id: TOOL.TILL, label: 'Till', key: 'Q', icon: '⛏' },
      { id: TOOL.SEED, label: 'Plant', key: '1–6', icon: '🌱' },
      { id: TOOL.WATER, label: 'Water', key: 'E', icon: '💧' },
      { id: TOOL.HARVEST, label: 'Harvest', key: 'R', icon: '🧺' },
      { id: TOOL.COMPOST, label: 'Compost', key: 'F', icon: '✦' },
    ];
    const w = 92, h = 52, gap = 10;
    const total = tools.length * w + (tools.length - 1) * gap;
    const x0 = (VIEW_W - total) / 2;
    const y = VIEW_H - 66;
    tools.forEach((t, i) => {
      const x = x0 + i * (w + gap);
      const active = game.tool === t.id;
      ctx.fillStyle = active ? '#ffd23f' : 'rgba(44,33,24,0.92)';
      roundRect(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.strokeStyle = active ? '#8a6b45' : PALETTE.panelEdge;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, w, h, 10);
      ctx.stroke();
      ctx.fillStyle = active ? '#241a12' : PALETTE.cream;
      ctx.font = '18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.icon, x + w / 2, y + 22);
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(t.label, x + w / 2, y + 40);
      ctx.font = '10px Georgia, serif';
      ctx.fillStyle = active ? '#5b4a35' : '#d9c08a';
      ctx.fillText(`[${t.key}]`, x + w / 2, y + 52 - 4);
      ctx.textAlign = 'left';
    });
    // end day / end night button
    const bx = VIEW_W - 220, by = VIEW_H - 66;
    ctx.fillStyle = game.isNight ? '#b892ff' : '#e07b39';
    roundRect(ctx, bx, by, 200, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.isNight ? '🌙 Sleep till morning' : '☀ End the day  [Space]', bx + 100, by + 32);
    ctx.textAlign = 'left';
    // hint line, in the clear grass between the beds and the toolbar
    ctx.fillStyle = 'rgba(36,26,18,0.85)';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Watered soil grows overnight · Bees double a harvest · Aphids nibble ripe crops — click them away', VIEW_W / 2, 632);
    ctx.textAlign = 'left';
  }

  drawToast(ctx, game) {
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(game.message).width + 32;
    const x = (VIEW_W - w) / 2;
    const y = 74;
    ctx.fillStyle = 'rgba(36,26,18,0.92)';
    roundRect(ctx, x, y, w, 32, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText(game.message, VIEW_W / 2, y + 21);
    ctx.restore();
  }

  drawFloaters(ctx, game) {
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    game.floaters.forEach((f) => {
      ctx.globalAlpha = Math.max(0, f.life / 1.4);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - (1.4 - f.life) * 30);
    });
    ctx.restore();
  }

  drawNightCard(ctx, game) {
    const r = game.dayReport;
    ctx.save();
    ctx.fillStyle = 'rgba(20,26,51,0.88)';
    roundRect(ctx, VIEW_W / 2 - 220, 200, 440, 150, 14);
    ctx.fill();
    ctx.strokeStyle = '#b892ff';
    ctx.lineWidth = 2;
    roundRect(ctx, VIEW_W / 2 - 220, 200, 440, 150, 14);
    ctx.stroke();
    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Night falls on Day ${r.day}`, VIEW_W / 2, 238);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`${r.grew} plants grew in the watered soil`, VIEW_W / 2, 272);
    if (r.wilted > 0) ctx.fillText(`${r.wilted} plants were nibbled by aphids`, VIEW_W / 2, 296);
    ctx.fillText('Moonberries are blooming — harvest them now for double coins!', VIEW_W / 2, 320);
    ctx.restore();
  }

  drawCursor(ctx, game, input) {
    if (game.screen !== 'play' || game.paused) return;
    const { mouseX, mouseY } = input;
    if (mouseX < BED_X || mouseX > BED_X + BED_W || mouseY < BED_Y || mouseY > BED_Y + BEDS * (BED_H + BED_GAP)) return;
    // a soft highlight on the hovered plot + the tool in hand
    const idx = plotIndexAt(mouseX, mouseY);
    if (idx >= 0) {
      const bed = Math.floor(idx / PLOTS_PER_BED);
      const slot = idx % PLOTS_PER_BED;
      const r = plotRect(bed, slot);
      ctx.strokeStyle = game.tool === TOOL.WATER ? '#4db2e8' : '#ffd23f';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
      ctx.stroke();
    }
    if (game.tool === TOOL.WATER) {
      drawWateringCan(ctx, mouseX + 18, mouseY + 8, 0.9, -0.45);
    }
  }

  drawTitle(ctx, game, time) {
    ctx.fillStyle = 'rgba(20,26,51,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e5';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('Moonpetal Hollow', VIEW_W / 2, 210);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('A garden that grows by day and blooms by moonlight', VIEW_W / 2, 252);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#fff6e5';
    const lines = [
      'Till the beds, plant your seeds, and keep the soil wet — watered soil grows overnight.',
      'Each season favours one crop. Moonberries bloom only at night, and pay double then.',
      'Bees double a harvest. Aphids nibble ripe crops — click them away.',
      'Sell at the market, buy more seeds, and reach the Harvest Festival on Day 20.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 310 + i * 28));
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px Georgia, serif';
    const pulse = 0.7 + 0.3 * Math.sin(time * 3);
    ctx.globalAlpha = pulse;
    ctx.fillText('Click or press Enter to start digging', VIEW_W / 2, 470);
    ctx.globalAlpha = 1;
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#d9c08a';
    ctx.fillText('Mouse + keyboard · 1–6 seeds · Q till · E water · R harvest · F compost · Space end day · P pause · M mute', VIEW_W / 2, 510);
    ctx.restore();
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(20,26,51,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff6e5';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused — press P to keep gardening', VIEW_W / 2, VIEW_H / 2);
    ctx.textAlign = 'left';
  }

  drawFestival(ctx, game, time) {
    ctx.fillStyle = 'rgba(20,26,51,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('🎉 The Harvest Festival!', VIEW_W / 2, 190);
    ctx.fillStyle = '#fff6e5';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Twenty days of digging, watering and moonlight — and the garden sang.`, VIEW_W / 2, 240);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`Final score: ${game.score}`, VIEW_W / 2, 300);
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`Coins earned: ${game.totalEarned}  •  Crops harvested: ${game.totalHarvested}  •  Coins in pocket: ${game.coins}`, VIEW_W / 2, 336);
    const best = Number(localStorage.getItem('moonpetal-best') || 0);
    if (game.score > best) {
      localStorage.setItem('moonpetal-best', String(game.score));
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('★ A new best garden! ★', VIEW_W / 2, 376);
    } else {
      ctx.fillText(`Best garden so far: ${best}`, VIEW_W / 2, 376);
    }
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 20px Georgia, serif';
    const pulse = 0.7 + 0.3 * Math.sin(time * 3);
    ctx.globalAlpha = pulse;
    ctx.fillText('Press Enter to plant a new garden', VIEW_W / 2, 440);
    ctx.restore();
  }
}
