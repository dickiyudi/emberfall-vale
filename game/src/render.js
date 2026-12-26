// Emberfall Vale — drawing every entity: courier, horse, NPCs, beacons,
// landmarks, props and particles. All procedural canvas art, no images.

export function shadow(ctx, x, y, rx, ry = rx * 0.35) {
  ctx.fillStyle = 'rgba(30,40,30,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawTree(ctx, t, pine) {
  shadow(ctx, t.x, t.y + 6, 22 * t.s);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(t.x - 4 * t.s, t.y - 14 * t.s, 8 * t.s, 20 * t.s);
  if (pine) {
    for (let i = 0; i < 3; i++) {
      const w = (34 - i * 8) * t.s, top = t.y - (30 + i * 24) * t.s;
      ctx.fillStyle = ['#2e6b45', '#35794e', '#3f8a58'][i];
      ctx.beginPath();
      ctx.moveTo(t.x - w / 2, top + 30 * t.s); ctx.lineTo(t.x, top);
      ctx.lineTo(t.x + w / 2, top + 30 * t.s); ctx.closePath(); ctx.fill();
    }
  } else {
    for (const [dx, dy, r, col] of [[-14,-30,20,'#4d8f4a'],[14,-32,19,'#57a04f'],
                                    [0,-48,23,'#63b357'],[0,-30,18,'#74c166']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(t.x + dx * t.s, t.y + dy * t.s, r * t.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,180,0.5)';
    ctx.beginPath(); ctx.arc(t.x - 8 * t.s, t.y - 52 * t.s, 7 * t.s, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawRock(ctx, r) {
  shadow(ctx, r.x, r.y + 4, 18 * r.s);
  ctx.fillStyle = '#8d949c';
  ctx.beginPath();
  ctx.moveTo(r.x - 20 * r.s, r.y + 6 * r.s); ctx.lineTo(r.x - 8 * r.s, r.y - 16 * r.s);
  ctx.lineTo(r.x + 10 * r.s, r.y - 20 * r.s); ctx.lineTo(r.x + 21 * r.s, r.y + 6 * r.s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aab2ba';
  ctx.beginPath();
  ctx.moveTo(r.x - 8 * r.s, r.y - 16 * r.s); ctx.lineTo(r.x + 10 * r.s, r.y - 20 * r.s);
  ctx.lineTo(r.x + 4 * r.s, r.y - 2 * r.s); ctx.closePath(); ctx.fill();
}

export function drawHouse(ctx, h) {
  const w = 92 * h.s, wallH = 56 * h.s;
  shadow(ctx, h.x, h.y + 8, w * 0.62);
  ctx.fillStyle = ['#f3e2c2', '#eed9b8', '#f7ead0'][Math.floor(h.hue * 3) % 3];
  ctx.fillRect(h.x - w / 2, h.y - wallH, w, wallH);
  ctx.fillStyle = ['#b5523c', '#a34a38', '#c05f42'][Math.floor(h.hue * 3) % 3];
  ctx.beginPath();
  ctx.moveTo(h.x - w / 2 - 10, h.y - wallH); ctx.lineTo(h.x, h.y - wallH - 42 * h.s);
  ctx.lineTo(h.x + w / 2 + 10, h.y - wallH); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(h.x - 11 * h.s, h.y - 34 * h.s, 22 * h.s, 34 * h.s);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(h.x - w / 2 + 12 * h.s, h.y - wallH + 14 * h.s, 16 * h.s, 16 * h.s);
  ctx.fillRect(h.x + w / 2 - 28 * h.s, h.y - wallH + 14 * h.s, 16 * h.s, 16 * h.s);
  // Lantern by the door — this is Lantern Village after all.
  ctx.fillStyle = '#ffca55';
  ctx.beginPath(); ctx.arc(h.x + 20 * h.s, h.y - 30 * h.s, 5 * h.s, 0, Math.PI * 2); ctx.fill();
}

export function drawBeacon(ctx, b, lit, time) {
  shadow(ctx, b.x, b.y + 8, 34);
  ctx.fillStyle = '#7d7468';
  ctx.beginPath();
  ctx.moveTo(b.x - 26, b.y + 6); ctx.lineTo(b.x - 13, b.y - 118);
  ctx.lineTo(b.x + 13, b.y - 118); ctx.lineTo(b.x + 26, b.y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#948a7a';
  ctx.fillRect(b.x - 17, b.y - 132, 34, 16);
  const flick = 0.85 + Math.sin(time * 7 + b.x) * 0.15;
  if (lit) {
    const glow = ctx.createRadialGradient(b.x, b.y - 152, 4, b.x, b.y - 152, 130);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(b.x, b.y - 152, 130, 0, Math.PI * 2); ctx.fill();
    // Light beam sweeping the vale.
    ctx.save();
    ctx.translate(b.x, b.y - 152); ctx.rotate(Math.sin(time * 0.35 + b.x) * 0.9);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, 'rgba(255,214,120,0.30)');
    beam.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(420, -46); ctx.lineTo(420, 46);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lit ? '#ffb84d' : '#5a5348';
  ctx.beginPath(); ctx.arc(b.x, b.y - 152, 17 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : '#6e665a';
  ctx.beginPath(); ctx.arc(b.x, b.y - 152, 9 * flick, 0, Math.PI * 2); ctx.fill();
  label(ctx, b.name + (lit ? ' ✓' : ''), b.x, b.y - 190, lit ? '#ffe9a8' : '#e8e4da');
}

export function label(ctx, text, x, y, color = '#ffffff') {
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(20,24,38,0.62)';
  roundRect(ctx, x - w / 2, y - 15, w, 26, 8); ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 4);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawLandmark(ctx, l, time) {
  if (l.kind === 'windmill') {
    shadow(ctx, l.x, l.y + 8, 40);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(l.x - 30, l.y + 6); ctx.lineTo(l.x - 16, l.y - 130);
    ctx.lineTo(l.x + 16, l.y - 130); ctx.lineTo(l.x + 30, l.y + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5523c';
    ctx.beginPath();
    ctx.moveTo(l.x - 24, l.y - 130); ctx.lineTo(l.x, l.y - 168);
    ctx.lineTo(l.x + 24, l.y - 130); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(l.x, l.y - 138); ctx.rotate(time * 0.55);
    ctx.fillStyle = 'rgba(250,246,230,0.95)';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -14); ctx.lineTo(9, -84);
      ctx.lineTo(-3, -84); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath(); ctx.arc(l.x, l.y - 138, 8, 0, Math.PI * 2); ctx.fill();
  } else if (l.kind === 'mine') {
    shadow(ctx, l.x, l.y + 10, 90);
    ctx.fillStyle = '#7a6a5e';
    ctx.beginPath();
    ctx.moveTo(l.x - 110, l.y + 10); ctx.lineTo(l.x - 40, l.y - 120);
    ctx.lineTo(l.x + 50, l.y - 140); ctx.lineTo(l.x + 115, l.y + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241d18';
    ctx.beginPath(); ctx.ellipse(l.x, l.y - 34, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(l.x, l.y - 34, 40, 50, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffb84d';
    for (const [dx, dy] of [[-70,-30],[66,-46],[88,-14],[-92,-8]]) {
      ctx.beginPath(); ctx.arc(l.x + dx, l.y + dy, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (l.kind === 'shrine') {
    shadow(ctx, l.x, l.y + 8, 60);
    ctx.fillStyle = '#cfd8e2';
    ctx.fillRect(l.x - 64, l.y - 16, 128, 18);
    ctx.fillRect(l.x - 48, l.y - 34, 96, 18);
    for (const dx of [-38, 38]) ctx.fillRect(l.x + dx - 7, l.y - 104, 14, 72);
    ctx.fillStyle = '#7a4a8c';
    ctx.beginPath();
    ctx.moveTo(l.x - 66, l.y - 104); ctx.lineTo(l.x, l.y - 146);
    ctx.lineTo(l.x + 66, l.y - 104); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(l.x, l.y - 70, 2, l.x, l.y - 70, 60);
    glow.addColorStop(0, 'rgba(190,160,255,0.7)'); glow.addColorStop(1, 'rgba(190,160,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(l.x, l.y - 70, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9c2ff';
    ctx.beginPath(); ctx.arc(l.x, l.y - 70, 10 + Math.sin(time * 3) * 2, 0, Math.PI * 2); ctx.fill();
  } else if (l.kind === 'bridge') {
    ctx.fillStyle = '#9a7a52';
    ctx.fillRect(l.x - 170, l.y - 26, 340, 52);
    ctx.fillStyle = '#b08c5e';
    for (let i = -160; i < 170; i += 26) ctx.fillRect(l.x + i, l.y - 26, 20, 52);
    ctx.fillStyle = '#7d5f3c';
    ctx.fillRect(l.x - 170, l.y - 34, 340, 9); ctx.fillRect(l.x - 170, l.y + 25, 340, 9);
    for (const dx of [-150, -50, 50, 150]) {
      ctx.fillStyle = '#ffca55';
      ctx.beginPath(); ctx.arc(l.x + dx, l.y - 44, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (l.kind === 'lake') {
    // The Sunken Bell, half above the water.
    const bob = Math.sin(time * 1.4) * 4;
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.moveTo(l.x - 26, l.y + 8 + bob); ctx.quadraticCurveTo(l.x - 20, l.y - 44 + bob, l.x, l.y - 48 + bob);
    ctx.quadraticCurveTo(l.x + 20, l.y - 44 + bob, l.x + 26, l.y + 8 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(l.x, l.y + 14 + bob, 44 + i * 26 + Math.sin(time * 2 + i) * 6, 10 + i * 5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  } else if (l.kind === 'camp') {
    for (const [dx, dy, col] of [[-70,0,'#c96f4a'],[40,-30,'#b5523c'],[90,26,'#d98a5a']]) {
      shadow(ctx, l.x + dx, l.y + dy + 6, 44);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(l.x + dx - 46, l.y + dy + 6); ctx.lineTo(l.x + dx, l.y + dy - 66);
      ctx.lineTo(l.x + dx + 46, l.y + dy + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a3226';
      ctx.beginPath();
      ctx.moveTo(l.x + dx - 13, l.y + dy + 6); ctx.lineTo(l.x + dx, l.y + dy - 34);
      ctx.lineTo(l.x + dx + 13, l.y + dy + 6); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'grove') {
    const glow = ctx.createRadialGradient(l.x, l.y - 60, 6, l.x, l.y - 60, 190);
    glow.addColorStop(0, 'rgba(150,255,190,0.28)'); glow.addColorStop(1, 'rgba(150,255,190,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(l.x, l.y - 60, 190, 0, Math.PI * 2); ctx.fill();
    drawTree(ctx, { x: l.x, y: l.y, s: 2.6 }, false);
  } else if (l.kind === 'village') {
    // Well at the plaza centre.
    shadow(ctx, l.x, l.y + 6, 34);
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath(); ctx.ellipse(l.x, l.y, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d6e8c';
    ctx.beginPath(); ctx.ellipse(l.x, l.y - 3, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(l.x - 30, l.y - 58, 7, 56); ctx.fillRect(l.x + 23, l.y - 58, 7, 56);
    ctx.fillStyle = '#b5523c';
    ctx.beginPath();
    ctx.moveTo(l.x - 40, l.y - 56); ctx.lineTo(l.x, l.y - 84);
    ctx.lineTo(l.x + 40, l.y - 56); ctx.closePath(); ctx.fill();
  }
  label(ctx, l.name, l.x, l.y - (l.kind === 'windmill' ? 248 : l.kind === 'grove' ? 196 : 172));
}

export function drawPerson(ctx, x, y, color, facing, walkPhase, isPlayer) {
  shadow(ctx, x, y + 4, 17);
  const bob = Math.abs(Math.sin(walkPhase)) * 3;
  const legSwing = Math.sin(walkPhase) * 8;
  ctx.strokeStyle = '#3c4454'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 22 - bob); ctx.lineTo(x - 6 + legSwing * facing, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 22 - bob); ctx.lineTo(x + 6 - legSwing * facing, y); ctx.stroke();
  // Cloak / tunic
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 16 - bob); ctx.quadraticCurveTo(x - 17, y - 52 - bob, x, y - 56 - bob);
  ctx.quadraticCurveTo(x + 17, y - 52 - bob, x + 15, y - 16 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(x - 15, y - 24 - bob, 30, 6);
  // Head + hood
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x, y - 66 - bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isPlayer ? '#2e7d6b' : color;
  ctx.beginPath(); ctx.arc(x, y - 70 - bob, 13.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.arc(x + 4 * facing, y - 65 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  if (isPlayer) {
    // The courier's lantern, swinging from one hand.
    const lx = x + 22 * facing, ly = y - 34 - bob + Math.sin(walkPhase * 0.7) * 3;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74);
    glow.addColorStop(0, 'rgba(255,196,86,0.5)'); glow.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 12 * facing, y - 44 - bob); ctx.lineTo(lx, ly - 10); ctx.stroke();
    ctx.fillStyle = '#3c4454'; ctx.fillRect(lx - 7, ly - 11, 14, 20);
    ctx.fillStyle = '#ffd97a'; ctx.fillRect(lx - 4.5, ly - 8, 9, 14);
  }
}

export function drawHorse(ctx, x, y, facing, gallop) {
  shadow(ctx, x, y + 6, 46, 14);
  const bob = Math.abs(Math.sin(gallop)) * 4;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing, 1);
  ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-30, 0], [-18, Math.PI], [24, Math.PI], [36, 0]]) {
    const swing = Math.sin(gallop + ph) * 16;
    ctx.beginPath(); ctx.moveTo(lx, -34); ctx.lineTo(lx + swing, 0); ctx.stroke();
  }
  ctx.fillStyle = '#7a5240';
  ctx.beginPath(); ctx.ellipse(0, -48, 48, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); // neck + head
  ctx.moveTo(34, -62); ctx.lineTo(62, -92); ctx.lineTo(84, -84);
  ctx.lineTo(70, -66); ctx.lineTo(46, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3226'; // mane + tail
  ctx.beginPath();
  ctx.moveTo(30, -66); ctx.lineTo(58, -98); ctx.lineTo(66, -92); ctx.lineTo(42, -52);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-46, -58); ctx.quadraticCurveTo(-70, -34, -62, -6);
  ctx.quadraticCurveTo(-52, -30, -40, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e7d6b'; // saddle blanket
  ctx.fillRect(-18, -72, 38, 20);
  ctx.fillStyle = '#8a6238'; ctx.fillRect(-12, -78, 26, 10);
  ctx.fillStyle = '#1e1e26';
  ctx.beginPath(); ctx.arc(68, -84, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSprite(ctx, s, time) {
  const bob = Math.sin(time * 4 + s.phase) * 7;
  const glow = ctx.createRadialGradient(s.x, s.y - 30 + bob, 2, s.x, s.y - 30 + bob, 52);
  glow.addColorStop(0, 'rgba(255,120,60,0.55)'); glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(s.x, s.y - 30 + bob, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.stun > 0 ? '#9a8a7a' : '#ff7a3c';
  ctx.beginPath(); ctx.arc(s.x, s.y - 30 + bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(s.x, s.y - 34 + bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a1e10';
  ctx.beginPath(); ctx.arc(s.x - 4, s.y - 32 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s.x + 4, s.y - 32 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
}
