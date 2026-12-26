// Emberfall Vale — HUD, minimap with route, full map, dialogue and banners.
// The minimap always shows landmarks, beacons and the dotted route to the task.

import { WORLD_W, WORLD_H, LANDMARKS, BEACONS } from './world.js';
import { QUEST_STAGES, questProgressText } from './quests.js';
import { roundRect } from './render.js';

export function drawHud(ctx, view, state, quest, target) {
  const { w } = view;
  // Quest tracker, top-left.
  ctx.fillStyle = 'rgba(18,22,36,0.78)';
  roundRect(ctx, 18, 16, 430, 86, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,102,0.65)'; ctx.lineWidth = 2;
  roundRect(ctx, 18, 16, 430, 86, 12); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffca66'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('✦ MAIN QUEST', 36, 42);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(QUEST_STAGES[quest.stage].title, 36, 68);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '16px system-ui, sans-serif';
  const prog = questProgressText(quest);
  ctx.fillText(prog || (target ? `Follow the dotted route to ${target.label}` : ''), 36, 92);

  // Hearts, stamina, counters under the tracker.
  for (let i = 0; i < 5; i++) {
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillStyle = i < state.hearts ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♥', 32 + i * 30, view.h - 62);
  }
  ctx.fillStyle = 'rgba(18,22,36,0.65)';
  roundRect(ctx, 190, view.h - 80, 150, 16, 8); ctx.fill();
  ctx.fillStyle = '#7ee2a8';
  roundRect(ctx, 192, view.h - 78, 146 * Math.max(0, state.stamina), 12, 6); ctx.fill();
  ctx.font = 'bold 18px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`🔥 ${quest.shardsHeld}   🌸 ${quest.petals}/24   🪙 ${quest.coins}`, 356, view.h - 64);

  // Controls hint, bottom-left.
  ctx.fillStyle = 'rgba(18,22,36,0.62)';
  roundRect(ctx, 18, view.h - 46, 640, 32, 9); ctx.fill();
  ctx.fillStyle = '#e8ecf6'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('WASD move · Shift sprint · F ride horse · E talk / light · Space lantern pulse · M map · Q journal', 32, view.h - 25);

  drawMinimap(ctx, view, state, quest, target);
}

function mapPoint(x, y, box) {
  return [box.x + (x / WORLD_W) * box.w, box.y + (y / WORLD_H) * box.h];
}

function drawRoute(ctx, box, from, target, time) {
  if (!target) return;
  const [x1, y1] = mapPoint(from.x, from.y, box);
  const [x2, y2] = mapPoint(target.x, target.y, box);
  ctx.save();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.setLineDash([2, 9]); ctx.lineDashOffset = -time * 26;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 18, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 6 + Math.sin(time * 5) * 2;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x2, y2, pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4d00'; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText('!', x2, y2 + 4);
  ctx.restore();
}

export function drawMinimap(ctx, view, state, quest, target) {
  const box = { x: view.w - 268, y: 16, w: 250, h: 182 };
  ctx.fillStyle = 'rgba(24,34,30,0.88)';
  roundRect(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 34, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,102,0.65)'; ctx.lineWidth = 2;
  roundRect(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 34, 12); ctx.stroke();
  // Biome tints so the map reads like the world.
  ctx.fillStyle = '#5d8a52'; ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = '#e9f1f8'; ctx.fillRect(box.x + box.w * 0.72, box.y, box.w * 0.28, box.h * 0.3);
  ctx.fillStyle = '#e8c582'; ctx.fillRect(box.x + box.w * 0.66, box.y + box.h * 0.6, box.w * 0.34, box.h * 0.4);
  ctx.fillStyle = '#4f9ec4';
  ctx.beginPath();
  ctx.ellipse(box.x + box.w * 0.17, box.y + box.h * 0.88, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
  drawRoute(ctx, box, state.player, target, state.time);
  for (const l of LANDMARKS) {
    const [x, y] = mapPoint(l.x, l.y, box);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of BEACONS) {
    const [x, y] = mapPoint(b.x, b.y, box);
    ctx.fillStyle = quest.beaconsLit.has(b.id) ? '#ffd94d' : '#8a93a6';
    ctx.beginPath();
    ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y + 5); ctx.lineTo(x - 5, y + 5);
    ctx.closePath(); ctx.fill();
  }
  const [px, py] = mapPoint(state.player.x, state.player.y, box);
  ctx.fillStyle = '#2ee6a8';
  ctx.strokeStyle = '#0c3b2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBERFALL VALE  ·  M = full map', box.x, box.y + box.h + 22);
}

export function drawFullMap(ctx, view, state, quest, target) {
  ctx.fillStyle = 'rgba(10,14,24,0.82)';
  ctx.fillRect(0, 0, view.w, view.h);
  const box = { x: 190, y: 70, w: 900, h: 540 };
  ctx.fillStyle = '#5d8a52';
  roundRect(ctx, box.x, box.y, box.w, box.h, 16); ctx.fill();
  ctx.fillStyle = '#e9f1f8'; ctx.fillRect(box.x + box.w * 0.72, box.y, box.w * 0.28, box.h * 0.3);
  ctx.fillStyle = '#e8c582'; ctx.fillRect(box.x + box.w * 0.66, box.y + box.h * 0.6, box.w * 0.34, box.h * 0.4);
  ctx.fillStyle = '#4f9ec4';
  ctx.beginPath();
  ctx.ellipse(box.x + box.w * 0.17, box.y + box.h * 0.88, 110, 54, 0, 0, Math.PI * 2); ctx.fill();
  drawRoute(ctx, box, state.player, target, state.time);
  ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    const [x, y] = mapPoint(l.x, l.y, box);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = '#14202a';
    ctx.fillText(l.name, x + 1, y - 13);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(l.name, x, y - 14);
  }
  for (const b of BEACONS) {
    const [x, y] = mapPoint(b.x, b.y, box);
    ctx.fillStyle = quest.beaconsLit.has(b.id) ? '#ffd94d' : '#5a6478';
    ctx.beginPath();
    ctx.moveTo(x, y - 13); ctx.lineTo(x + 9, y + 9); ctx.lineTo(x - 9, y + 9);
    ctx.closePath(); ctx.fill();
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.fillStyle = '#fff2c4';
    ctx.textAlign = 'left'; ctx.fillText(b.name, x + 14, y + 5); ctx.textAlign = 'center';
  }
  const [px, py] = mapPoint(state.player.x, state.player.y, box);
  ctx.fillStyle = '#2ee6a8'; ctx.strokeStyle = '#0c3b2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('🗺  EMBERFALL VALE — the whole open world', view.w / 2, 48);
  ctx.font = '17px system-ui, sans-serif'; ctx.fillStyle = '#cfe3ff';
  ctx.fillText('▲ beacon (gold = lit)   ● landmark   ● you   ┄ route to your task   ·   M / Esc to close', view.w / 2, view.h - 26);
}

export function drawDialogue(ctx, view, npc, lineIndex) {
  const box = { x: 240, y: view.h - 168, w: 800, h: 118 };
  ctx.fillStyle = 'rgba(16,20,34,0.92)';
  roundRect(ctx, box.x, box.y, box.w, box.h, 14); ctx.fill();
  ctx.strokeStyle = '#ffca66'; ctx.lineWidth = 2.5;
  roundRect(ctx, box.x, box.y, box.w, box.h, 14); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffca66'; ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(npc.name, box.x + 28, box.y + 38);
  ctx.fillStyle = '#ffffff'; ctx.font = '21px system-ui, sans-serif';
  wrapText(ctx, npc.lines[lineIndex], box.x + 28, box.y + 72, box.w - 56, 27);
  ctx.fillStyle = '#9fb4d8'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('E / click — next', box.x + box.w - 150, box.y + box.h - 16);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

export function drawBanner(ctx, view, text, sub) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(16,20,34,0.72)';
  roundRect(ctx, view.w / 2 - 360, 118, 720, sub ? 92 : 62, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,102,0.8)'; ctx.lineWidth = 2;
  roundRect(ctx, view.w / 2 - 360, 118, 720, sub ? 92 : 62, 14); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(text, view.w / 2, 160);
  if (sub) {
    ctx.fillStyle = '#e8ecf6'; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(sub, view.w / 2, 190);
  }
}
