// Emberfall Vale — terrain painting: biomes, lake, river, roads, village ground.
// Painted once to an offscreen canvas; the frame loop only blits the camera view.

import { WORLD_W, WORLD_H, LANDMARKS, ROADS, makeRng } from './world.js';

function blob(ctx, rng, cx, cy, r, color, wobble = 0.35) {
  ctx.fillStyle = color;
  ctx.beginPath();
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = r * (1 + (rng() - 0.5) * wobble);
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.78;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
}

export function paintTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD_W; c.height = WORLD_H;
  const ctx = c.getContext('2d');
  const rng = makeRng(777);

  // Base meadow with large soft patches so the ground never looks flat.
  const grad = ctx.createLinearGradient(0, 0, WORLD_W, WORLD_H);
  grad.addColorStop(0, '#7fb069'); grad.addColorStop(0.55, '#8fbc6a');
  grad.addColorStop(1, '#a9c46b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  for (let i = 0; i < 260; i++)
    blob(ctx, rng, rng() * WORLD_W, rng() * WORLD_H, 90 + rng() * 240,
         rng() < 0.5 ? 'rgba(255,255,210,0.06)' : 'rgba(40,90,40,0.07)');

  // Whisper Grove forest floor (north-west).
  for (let i = 0; i < 46; i++)
    blob(ctx, rng, 150 + rng() * 1300, 80 + rng() * 1050, 150 + rng() * 260,
         'rgba(46,104,62,0.35)');
  // Frostpeak snowfield (north-east).
  for (let i = 0; i < 40; i++)
    blob(ctx, rng, 2620 + rng() * 900, 40 + rng() * 680, 170 + rng() * 280,
         'rgba(240,246,252,0.85)');
  // Amber Dunes (south-east).
  for (let i = 0; i < 44; i++)
    blob(ctx, rng, 2380 + rng() * 1150, 1580 + rng() * 950, 180 + rng() * 300,
         'rgba(232,197,130,0.75)');
  // Ember Mine scorched ground.
  blob(ctx, rng, 2620, 760, 330, 'rgba(120,96,84,0.55)');
  blob(ctx, rng, 2620, 760, 210, 'rgba(96,74,66,0.5)');

  // River from Frostpeak down through Skybridge to the lake.
  ctx.lineCap = 'round';
  const river = [[3120,300],[2850,700],[2500,1050],[2180,1400],[2050,1560],
                 [1650,1850],[1150,2080],[820,2200]];
  for (const [w, col] of [[64,'rgba(214,196,150,0.9)'],[48,'#5aa9c9'],[30,'#79c2dd']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath();
    river.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
  }
  // Sunken Bell Lake.
  blob(ctx, rng, 620, 2280, 470, 'rgba(214,196,150,0.95)', 0.18);
  blob(ctx, rng, 620, 2280, 430, '#4f9ec4', 0.16);
  blob(ctx, rng, 620, 2280, 350, '#67b4d6', 0.16);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 40; i++) {
    const x = 300 + rng() * 640, y = 2080 + rng() * 380;
    ctx.fillRect(x, y, 16 + rng() * 26, 3);
  }

  // Roads: pale packed earth with a darker edge, drawn under everything.
  const byId = Object.fromEntries(LANDMARKS.map(l => [l.id, l]));
  for (const [w, col] of [[30,'rgba(150,120,84,0.55)'],[22,'#d9c39a'],[4,'rgba(170,140,100,0.5)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const [a, b] of ROADS) {
      const A = byId[a], B = byId[b];
      const mx = (A.x + B.x) / 2 + (rng() - 0.5) * 160;
      const my = (A.y + B.y) / 2 + (rng() - 0.5) * 160;
      ctx.beginPath(); ctx.moveTo(A.x, A.y);
      ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    }
  }

  // Village plaza and camp ground.
  blob(ctx, rng, 820, 1500, 260, 'rgba(222,203,160,0.8)', 0.2);
  blob(ctx, rng, 2980, 2050, 190, 'rgba(214,178,120,0.8)', 0.2);

  // World edge: a ring of dark hills so the border reads as mountains.
  ctx.fillStyle = '#4a5d4f';
  for (let x = 0; x < WORLD_W; x += 90) {
    hill(ctx, x, 26, 70 + rng() * 50); hill(ctx, x, WORLD_H - 26, 70 + rng() * 50);
  }
  for (let y = 0; y < WORLD_H; y += 90) {
    hill(ctx, 26, y, 70 + rng() * 50); hill(ctx, WORLD_W - 26, y, 70 + rng() * 50);
  }
  return c;
}

function hill(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x - r, y + r * 0.5); ctx.lineTo(x, y - r * 0.7);
  ctx.lineTo(x + r, y + r * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.22, y - r * 0.42); ctx.lineTo(x, y - r * 0.7);
  ctx.lineTo(x + r * 0.22, y - r * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a5d4f';
}
