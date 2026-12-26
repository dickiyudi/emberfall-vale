// Emberfall Vale — Lantern Courier of the Five Beacons.
// A complete open world in the browser: one seamless vale with a village,
// windmill, mine, shrine, lake, skybridge, dunes and grove; a quest chain
// across all of it; a horse to cross it; a map, a route and five beacons.

import { WORLD_W, WORLD_H, LANDMARKS, BEACONS, NPCS, buildWorld, makeRng } from './world.js';
import { makeQuestState, questTarget } from './quests.js';
import { paintTerrain } from './terrain.js';
import { drawTree, drawRock, drawHouse, drawBeacon, drawLandmark,
         drawPerson, drawHorse, drawSprite, label, roundRect } from './render.js';
import { drawHud, drawFullMap, drawDialogue, drawBanner } from './hud.js';
import { initAudio, sfx, updateMusic, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 720 };
const world = buildWorld();
const terrain = paintTerrain();
const rng = makeRng(4242);
const quest = makeQuestState();

const state = {
  mode: 'title', // title | play | map | journal | win
  time: 0,
  dayT: 0.32, // 0..1, slow day cycle
  player: { x: 820, y: 1560, vx: 0, vy: 0, facing: 1, walk: 0, mounted: false },
  horse: { x: 760, y: 1660, facing: 1, gallop: 0 },
  hearts: 5, stamina: 1, hurtCd: 0, pulseCd: 0, pulseFx: 0,
  cam: { x: 820, y: 1500 },
  keys: new Set(),
  dialogue: null, // {npc, line}
  banner: null,   // {text, sub, until}
  toast: null,
  particles: [],
  discovered: new Set(['village']),
  waypoint: null,
};

function banner(text, sub = '', secs = 3.4) {
  state.banner = { text, sub, until: state.time + secs };
}
function toast(text) { state.toast = { text, until: state.time + 2.6 }; }
function burst(x, y, color, n = 22, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.35 + rng());
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
                           life: 0.9 + rng() * 0.7, color, r: 2.5 + rng() * 3.5 });
  }
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------- input ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  initAudio();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) return startGame();
  if (k === 'm') state.mode = state.mode === 'map' ? 'play' : 'map';
  else if (k === 'q') state.mode = state.mode === 'journal' ? 'play' : 'journal';
  else if (k === 'escape') state.mode = 'play';
  else if (k === 'n') toast(toggleMute() ? 'Sound off' : 'Sound on');
  else if (k === 'e') interact();
  else if (k === 'f') toggleHorse();
  else if (k === ' ') lanternPulse();
  state.keys.add(k);
});
addEventListener('keyup', e => state.keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  initAudio();
  if (state.mode === 'title') return startGame();
  if (state.dialogue) return interact();
  const r = canvas.getBoundingClientRect();
  const sx = (e.clientX - r.left) * (view.w / r.width);
  const sy = (e.clientY - r.top) * (view.h / r.height);
  state.waypoint = { x: state.cam.x + sx - view.w / 2, y: state.cam.y + sy - view.h / 2 };
  toast('Waypoint set — follow the green marker');
});

function startGame() {
  state.mode = 'play';
  quest.startedAt = state.time;
  banner('EMBERFALL VALE', 'Speak with Elder Mira — follow the dotted route on your map');
}

function toggleHorse() {
  const p = state.player;
  if (p.mounted) {
    p.mounted = false;
    state.horse.x = p.x - 40 * p.facing; state.horse.y = p.y + 10;
    toast('You dismount Cinder');
  } else if (dist(p, state.horse) < 110) {
    p.mounted = true;
    toast('Riding Cinder — Shift to gallop');
    sfx.hoof();
  } else {
    toast('Cinder is too far — the green dot on the map is you, find your horse');
  }
}

function lanternPulse() {
  if (state.mode !== 'play' || state.pulseCd > 0) return;
  state.pulseCd = 1.6; state.pulseFx = 0.45;
  sfx.pulse();
  for (const s of world.sprites) {
    if (dist(s, state.player) < 230) {
      s.stun = 3;
      const a = Math.atan2(s.y - state.player.y, s.x - state.player.x);
      s.vx = Math.cos(a) * 340; s.vy = Math.sin(a) * 340;
      burst(s.x, s.y - 30, '#ffb84d', 10, 90);
    }
  }
}

function nearestInteractable() {
  const p = state.player;
  for (const npc of NPCS) if (dist(p, npc) < 95) return { kind: 'npc', npc };
  for (const b of BEACONS)
    if (!quest.beaconsLit.has(b.id) && dist(p, b) < 105) return { kind: 'beacon', beacon: b };
  for (const c of world.chests)
    if (!c.opened && dist(p, c) < 80) return { kind: 'chest', chest: c };
  if (!p.mounted && dist(p, state.horse) < 110) return { kind: 'horse' };
  return null;
}

function interact() {
  if (state.mode !== 'play') return;
  if (state.dialogue) {
    state.dialogue.line++;
    sfx.talk();
    if (state.dialogue.line >= state.dialogue.npc.lines.length) {
      const npc = state.dialogue.npc;
      state.dialogue = null;
      if (npc.role === 'elder' && quest.stage === 0) {
        quest.stage = 1;
        banner('QUEST UPDATED', 'Gather 5 ember shards — the Ember Mine glows with them');
      } else if (npc.role === 'elder' && quest.stage === 3) {
        quest.stage = 4; quest.finishedAt = state.time;
        state.mode = 'win'; sfx.win();
      }
    }
    return;
  }
  const hit = nearestInteractable();
  if (!hit) return;
  if (hit.kind === 'npc') { state.dialogue = { npc: hit.npc, line: 0 }; sfx.talk(); }
  else if (hit.kind === 'horse') toggleHorse();
  else if (hit.kind === 'chest') {
    hit.chest.opened = true; quest.coins += 25; sfx.chest();
    burst(hit.chest.x, hit.chest.y - 20, '#ffd94d', 30, 150);
    banner('TREASURE CHEST', '+25 coins');
  } else if (hit.kind === 'beacon') {
    if (quest.shardsHeld < 1) {
      toast(`${hit.beacon.name} needs 1 ember shard — gather more first`);
      return;
    }
    quest.shardsHeld--;
    quest.beaconsLit.add(hit.beacon.id);
    sfx.beacon();
    burst(hit.beacon.x, hit.beacon.y - 150, '#ffb84d', 60, 220);
    if (quest.beaconsLit.size >= 5) {
      quest.stage = 3;
      banner('ALL FIVE BEACONS LIT!', 'Return to Elder Mira in Lantern Village');
    } else {
      if (quest.stage < 2) quest.stage = 2;
      banner(`${hit.beacon.name.toUpperCase()} RELIT`, `${quest.beaconsLit.size} of 5 beacons burn again`);
    }
  }
}

// ---------- simulation ----------
function update(dt) {
  state.time += dt;
  state.dayT = (state.dayT + dt / 240) % 1;
  state.hurtCd = Math.max(0, state.hurtCd - dt);
  state.pulseCd = Math.max(0, state.pulseCd - dt);
  state.pulseFx = Math.max(0, state.pulseFx - dt);
  updateMusic(dt, rng);

  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter(p => p.life > 0);

  if (state.mode !== 'play' || state.dialogue) return;
  const p = state.player;
  let mx = 0, my = 0;
  if (state.keys.has('a') || state.keys.has('arrowleft')) mx -= 1;
  if (state.keys.has('d') || state.keys.has('arrowright')) mx += 1;
  if (state.keys.has('w') || state.keys.has('arrowup')) my -= 1;
  if (state.keys.has('s') || state.keys.has('arrowdown')) my += 1;
  const len = Math.hypot(mx, my) || 1;
  const sprinting = state.keys.has('shift') && state.stamina > 0.02 && (mx || my);
  const base = p.mounted ? 330 : 215;
  const speed = base * (sprinting ? 1.55 : 1);
  state.stamina = Math.max(0, Math.min(1,
    state.stamina + (sprinting ? -dt * 0.32 : dt * 0.22)));
  const accel = 9;
  p.vx += ((mx / len) * (mx || my ? speed : 0) - p.vx) * Math.min(1, accel * dt);
  p.vy += ((my / len) * (mx || my ? speed : 0) - p.vy) * Math.min(1, accel * dt);
  p.x = Math.max(70, Math.min(WORLD_W - 70, p.x + p.vx * dt));
  p.y = Math.max(90, Math.min(WORLD_H - 60, p.y + p.vy * dt));
  const moving = Math.hypot(p.vx, p.vy);
  if (Math.abs(p.vx) > 12) p.facing = Math.sign(p.vx);
  if (moving > 20) {
    p.walk += dt * (p.mounted ? 11 : 9) * (moving / 215);
    if (p.mounted) {
      state.horse.gallop += dt * 10 * (moving / 330);
      if (rng() < dt * 14) burst(p.x - p.facing * 30, p.y + 4, 'rgba(210,190,150,0.8)', 2, 40);
      if (rng() < dt * 3.2) sfx.hoof();
    } else if (rng() < dt * 2.4) sfx.step();
  }
  if (p.mounted) { state.horse.x = p.x; state.horse.y = p.y; state.horse.facing = p.facing; }

  // Camera eases after the courier and looks a little ahead.
  const tx = p.x + p.vx * 0.35, ty = p.y + p.vy * 0.35;
  state.cam.x += (tx - state.cam.x) * Math.min(1, 4.5 * dt);
  state.cam.y += (ty - state.cam.y) * Math.min(1, 4.5 * dt);
  state.cam.x = Math.max(view.w / 2 - 60, Math.min(WORLD_W - view.w / 2 + 60, state.cam.x));
  state.cam.y = Math.max(view.h / 2 - 40, Math.min(WORLD_H - view.h / 2 + 60, state.cam.y));

  // Pickups.
  for (const s of world.shards) {
    if (!s.taken && dist(p, s) < 52) {
      s.taken = true; quest.shardsHeld++; quest.shardsGathered++;
      sfx.pickup(); burst(s.x, s.y - 16, '#ffb84d', 18, 110);
      toast(`Ember shard gathered (${quest.shardsHeld} held)`);
      if (quest.stage === 1 && quest.shardsGathered >= 5) {
        quest.stage = 2;
        banner('QUEST UPDATED', 'Relight the five beacons — nearest is marked on your map');
      }
    }
  }
  for (const pt of world.petals) {
    if (!pt.taken && dist(p, pt) < 48) {
      pt.taken = true; quest.petals++;
      sfx.petal(); burst(pt.x, pt.y - 14, '#ffb7d9', 16, 100);
      toast(`Starpetal ${quest.petals}/24`);
    }
  }

  // Landmark discovery.
  for (const l of LANDMARKS) {
    if (!state.discovered.has(l.id) && dist(p, l) < 330) {
      state.discovered.add(l.id);
      banner('DISCOVERED', `${l.name}  ·  ${state.discovered.size}/${LANDMARKS.length} landmarks found`, 2.8);
      sfx.petal();
    }
  }

  // Ember sprites drift, chase when close, and bump the courier.
  for (const s of world.sprites) {
    s.stun = Math.max(0, s.stun - dt);
    const d = dist(s, p);
    if (s.stun <= 0) {
      const tx2 = d < 430 ? p.x : s.x + Math.sin(state.time * 0.4 + s.phase) * 60;
      const ty2 = d < 430 ? p.y - 20 : s.y + Math.cos(state.time * 0.33 + s.phase) * 46;
      const a = Math.atan2(ty2 - s.y, tx2 - s.x);
      const sp = d < 430 ? 118 : 42;
      s.vx += (Math.cos(a) * sp - s.vx) * Math.min(1, 2.2 * dt);
      s.vy += (Math.sin(a) * sp - s.vy) * Math.min(1, 2.2 * dt);
    } else { s.vx *= 0.92; s.vy *= 0.92; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (d < 46 && s.stun <= 0 && state.hurtCd <= 0) {
      state.hurtCd = 1.1;
      state.hearts--;
      sfx.hurt();
      burst(p.x, p.y - 40, '#ff5a6e', 18, 130);
      const a = Math.atan2(p.y - s.y, p.x - s.x);
      p.vx += Math.cos(a) * 300; p.vy += Math.sin(a) * 300;
      if (state.hearts <= 0) {
        state.hearts = 5; p.x = 820; p.y = 1560; p.mounted = false;
        state.horse.x = 760; state.horse.y = 1660;
        banner('THE LANTERN DIMS…', 'You wake in Lantern Village. The quest continues.');
      } else toast('An ember sprite singed you! Space pulses your lantern');
    }
  }
  if (state.hearts < 5 && rng() < dt * 0.02) state.hearts++;
}

// ---------- drawing ----------
function draw() {
  const camX = state.cam.x - view.w / 2, camY = state.cam.y - view.h / 2;
  ctx.fillStyle = '#3f5a3a'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.drawImage(terrain, camX, camY, view.w, view.h, 0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(-camX, -camY);

  // Dotted route in the world, from courier to the quest target.
  const target = questTarget(quest, state.player);
  if (target && state.mode !== 'title') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,77,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.setLineDash([2, 22]); ctx.lineDashOffset = -state.time * 60;
    ctx.beginPath(); ctx.moveTo(state.player.x, state.player.y - 10);
    ctx.quadraticCurveTo((state.player.x + target.x) / 2,
                         Math.min(state.player.y, target.y) - 160,
                         target.x, target.y - 10);
    ctx.stroke(); ctx.restore();
    const bobY = Math.sin(state.time * 4) * 8;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 96 + bobY);
    ctx.lineTo(target.x - 15, target.y - 126 + bobY);
    ctx.lineTo(target.x + 15, target.y - 126 + bobY);
    ctx.closePath(); ctx.fill();
    label(ctx, target.label, target.x, target.y - 142 + bobY, '#ffe9a8');
  }
  if (state.waypoint) {
    ctx.fillStyle = '#2ee6a8';
    ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 10, 0, Math.PI * 2); ctx.fill();
    label(ctx, 'Waypoint', state.waypoint.x, state.waypoint.y - 30, '#b8ffe4');
  }

  // Y-sorted entities so the world has depth.
  const drawables = [];
  const onScreen = (x, y, m = 220) =>
    x > camX - m && x < camX + view.w + m && y > camY - m && y < camY + view.h + m;
  for (const t of world.pines) if (onScreen(t.x, t.y)) drawables.push([t.y, () => drawTree(ctx, t, true)]);
  for (const t of world.snowPines) if (onScreen(t.x, t.y)) drawables.push([t.y, () => drawTree(ctx, t, true)]);
  for (const t of world.oaks) if (onScreen(t.x, t.y)) drawables.push([t.y, () => drawTree(ctx, t, false)]);
  for (const r of world.rocks) if (onScreen(r.x, r.y)) drawables.push([r.y, () => drawRock(ctx, r)]);
  for (const h of world.houses) if (onScreen(h.x, h.y, 320)) drawables.push([h.y, () => drawHouse(ctx, h)]);
  for (const l of LANDMARKS) if (onScreen(l.x, l.y, 460)) drawables.push([l.y + 4, () => drawLandmark(ctx, l, state.time)]);
  for (const b of BEACONS) if (onScreen(b.x, b.y, 420))
    drawables.push([b.y + 6, () => drawBeacon(ctx, b, quest.beaconsLit.has(b.id), state.time)]);
  for (const npc of NPCS) if (onScreen(npc.x, npc.y))
    drawables.push([npc.y, () => {
      drawPerson(ctx, npc.x, npc.y + Math.sin(state.time * 2 + npc.x) * 2,
                 npc.color, 1, state.time * 2 + npc.x, false);
      label(ctx, npc.name, npc.x, npc.y - 104);
    }]);
  for (const c of world.chests) if (onScreen(c.x, c.y))
    drawables.push([c.y, () => {
      ctx.fillStyle = c.opened ? '#8a6a48' : '#a8742c';
      roundRect(ctx, c.x - 24, c.y - 26, 48, 30, 6); ctx.fill();
      ctx.fillStyle = '#ffd94d'; ctx.fillRect(c.x - 5, c.y - 20, 10, 14);
      if (!c.opened) label(ctx, 'Treasure', c.x, c.y - 52, '#ffe9a8');
    }]);
  if (!state.player.mounted && onScreen(state.horse.x, state.horse.y, 300))
    drawables.push([state.horse.y, () => {
      drawHorse(ctx, state.horse.x, state.horse.y, state.horse.facing, state.time * 2);
      label(ctx, 'Cinder · F to ride', state.horse.x, state.horse.y - 122, '#ffe9a8');
    }]);
  for (const s of world.sprites) if (onScreen(s.x, s.y))
    drawables.push([s.y, () => drawSprite(ctx, s, state.time)]);
  drawables.push([state.player.y + 2, () => {
    if (state.player.mounted)
      drawHorse(ctx, state.player.x, state.player.y, state.player.facing, state.horse.gallop);
    drawPerson(ctx, state.player.x,
               state.player.y - (state.player.mounted ? 62 : 0),
               '#2e7d6b', state.player.facing, state.player.walk, true);
    label(ctx, 'You · Lantern Courier', state.player.x,
          state.player.y + 40, '#b8ffe4');
  }]);
  drawables.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());

  // Flowers, shards, petals sparkle on top of the ground.
  for (const f of world.flowers) if (onScreen(f.x, f.y, 40)) {
    ctx.fillStyle = ['#ffd7e8', '#fff3b0', '#d7c8ff'][Math.floor(f.r * 10) % 3];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.4 * f.s, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of world.shards) if (!s.taken && onScreen(s.x, s.y)) {
    const bob = Math.sin(state.time * 3.4 + s.x) * 5;
    const glow = ctx.createRadialGradient(s.x, s.y - 18 + bob, 2, s.x, s.y - 18 + bob, 46);
    glow.addColorStop(0, 'rgba(255,160,60,0.55)'); glow.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(s.x, s.y - 18 + bob, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 38 + bob); ctx.lineTo(s.x + 11, s.y - 16 + bob);
    ctx.lineTo(s.x, s.y - 2 + bob); ctx.lineTo(s.x - 11, s.y - 16 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(s.x, s.y - 19 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  for (const pt of world.petals) if (!pt.taken && onScreen(pt.x, pt.y)) {
    ctx.fillStyle = '#ff9fd0';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + state.time;
      ctx.beginPath();
      ctx.arc(pt.x + Math.cos(a) * 7, pt.y - 12 + Math.sin(a) * 7, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(pt.x, pt.y - 12, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (state.pulseFx > 0) {
    ctx.strokeStyle = `rgba(255,214,120,${state.pulseFx})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(state.player.x, state.player.y - 34, (0.45 - state.pulseFx) * 520, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Day-cycle tint + vignette.
  const dusk = Math.max(0, Math.sin(state.dayT * Math.PI * 2 - 1.2)) * 0.16;
  if (dusk > 0.01) { ctx.fillStyle = `rgba(255,140,70,${dusk})`; ctx.fillRect(0, 0, view.w, view.h); }
  const vg = ctx.createRadialGradient(view.w/2, view.h/2, view.h * 0.55, view.w/2, view.h/2, view.h * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,14,26,0.32)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, view.w, view.h);

  if (state.mode === 'title') return drawTitle();
  drawHud(ctx, view, state, quest, target);

  const hit = state.mode === 'play' && !state.dialogue ? nearestInteractable() : null;
  if (hit) {
    const text = hit.kind === 'npc' ? `E — talk to ${hit.npc.name}`
      : hit.kind === 'beacon' ? `E — relight ${hit.beacon.name} (1 shard)`
      : hit.kind === 'chest' ? 'E — open treasure chest' : 'F — ride Cinder';
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 36;
    ctx.fillStyle = 'rgba(16,20,34,0.85)';
    roundRect(ctx, view.w / 2 - w / 2, view.h - 104, w, 40, 11); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(text, view.w / 2, view.h - 78);
  }
  if (state.dialogue) drawDialogue(ctx, view, state.dialogue.npc, state.dialogue.line);
  if (state.banner && state.time < state.banner.until)
    drawBanner(ctx, view, state.banner.text, state.banner.sub);
  if (state.toast && state.time < state.toast.until) {
    ctx.textAlign = 'center'; ctx.font = 'bold 18px system-ui, sans-serif';
    const w = ctx.measureText(state.toast.text).width + 36;
    ctx.fillStyle = 'rgba(16,20,34,0.82)';
    roundRect(ctx, view.w / 2 - w / 2, view.h - 150, w, 38, 11); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.toast.text, view.w / 2, view.h - 125);
  }
  if (state.mode === 'map') drawFullMap(ctx, view, state, quest, target);
  if (state.mode === 'journal') drawJournal();
  if (state.mode === 'win') drawWin();
}

function drawTitle() {
  ctx.fillStyle = 'rgba(12,16,30,0.45)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('EMBERFALL VALE', view.w / 2, 210);
  ctx.fillStyle = '#ffffff'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('Lantern Courier of the Five Beacons', view.w / 2, 258);
  ctx.font = '20px system-ui, sans-serif'; ctx.fillStyle = '#dbe7ff';
  ctx.fillText('One open vale to cross on foot or horseback: village, windmill, mine,', view.w / 2, 330);
  ctx.fillText('shrine, lake, skybridge, dunes and grove. Gather ember shards,', view.w / 2, 360);
  ctx.fillText('relight the five beacons, and bring the light back home.', view.w / 2, 390);
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.fillStyle = `rgba(255,217,77,${pulse})`;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('▶  Click or press Enter to play', view.w / 2, 478);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('WASD move · Shift sprint · F ride · E talk / light · Space pulse · M map', view.w / 2, 530);
}

function drawJournal() {
  ctx.fillStyle = 'rgba(10,14,24,0.78)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = '#f7ecd2';
  roundRect(ctx, 340, 90, 600, 540, 16); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#4a3826';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('📖 Courier Journal', 386, 152);
  ctx.font = '20px system-ui, sans-serif';
  const lines = [
    `Beacons lit: ${quest.beaconsLit.size} / 5`,
    `Ember shards held: ${quest.shardsHeld}  (gathered ${quest.shardsGathered})`,
    `Starpetals found: ${quest.petals} / 24`,
    `Coins: ${quest.coins}`,
    `Landmarks discovered: ${state.discovered.size} / ${LANDMARKS.length}`,
    '',
    'Places of the Vale:',
    ...LANDMARKS.map(l => `${state.discovered.has(l.id) ? '✓' : '·'}  ${l.name}`),
    '',
    'Q / Esc to close',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 386, 202 + i * 31));
}

function drawWin() {
  ctx.fillStyle = 'rgba(12,16,30,0.55)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('✦ THE VALE SHINES AGAIN ✦', view.w / 2, 240);
  const secs = Math.max(1, Math.round(quest.finishedAt - quest.startedAt));
  ctx.fillStyle = '#ffffff'; ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`All five beacons relit in ${Math.floor(secs / 60)}m ${secs % 60}s`, view.w / 2, 310);
  ctx.fillText(`Starpetals ${quest.petals}/24 · Coins ${quest.coins} · Landmarks ${state.discovered.size}/${LANDMARKS.length}`, view.w / 2, 352);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('The vale stays open — keep exploring, or reload to courier again.', view.w / 2, 420);
}

// ---------- screenshot staging (?shot=cover|route|map|win) ----------
function stageShot(name) {
  state.mode = 'play';
  quest.startedAt = 0;
  if (name === 'cover') {
    // Village plaza: courier on horseback, elder, houses, beacon + route.
    quest.stage = 1; quest.shardsHeld = 2; quest.shardsGathered = 2; quest.petals = 3;
    state.player.x = 905; state.player.y = 1570; state.player.mounted = true;
    state.player.facing = 1; state.horse.gallop = 1.2;
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    state.cam.x = 925; state.cam.y = 1410;
    banner('EMBERFALL VALE', 'Relight the five beacons — follow the dotted route');
  } else if (name === 'route') {
    quest.stage = 2; quest.shardsHeld = 3; quest.shardsGathered = 5; quest.petals = 7;
    quest.beaconsLit.add('b2');
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    state.player.x = 1560; state.player.y = 1010; state.player.mounted = true;
    state.cam.x = 1620; state.cam.y = 960;
    banner('WINDMILL BEACON RELIT', '1 of 5 beacons burn again — the mine is next');
  } else if (name === 'map') {
    quest.stage = 2; quest.shardsHeld = 2; quest.beaconsLit.add('b1'); quest.beaconsLit.add('b2');
    state.player.x = 2050; state.player.y = 1560;
    state.cam.x = 2050; state.cam.y = 1560;
    state.mode = 'map';
  } else if (name === 'win') {
    quest.stage = 4; quest.petals = 18; quest.coins = 75;
    for (const b of BEACONS) quest.beaconsLit.add(b.id);
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    quest.finishedAt = 754;
    state.player.x = 980; state.player.y = 1400;
    state.cam.x = 980; state.cam.y = 1330;
    state.mode = 'win';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
