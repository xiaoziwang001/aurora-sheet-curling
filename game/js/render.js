// Aurora Sheet: all canvas art — aurora rink, ice sheet, house, stones, brush, HUD and scoreboard.
const speckles = [];
{ let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 420; i++) speckles.push({ x: SHEET.x + rnd() * SHEET.w, y: SHEET.y + rnd() * SHEET.h, r: 0.8 + rnd() * 2.2, a: 0.05 + rnd() * 0.16 }); }

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || 600) + ' ' + size + 'px Inter, system-ui, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a2438'); g.addColorStop(0.55, '#081a2b'); g.addColorStop(1, '#06121f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Aurora ribbons
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = 26 + band * 17 + Math.sin(x / 210 + band * 1.7 + S.time * 0.35) * 13;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ['rgba(64,224,178,.20)', 'rgba(96,165,250,.16)', 'rgba(192,132,252,.13)'][band];
    ctx.lineWidth = 15 - band * 3; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function drawSheet() {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 22);
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#dceef7'); ice.addColorStop(0.5, '#c3dfef'); ice.addColorStop(1, '#a9cfe6');
  ctx.fillStyle = ice; ctx.fill();
  ctx.restore();
  ctx.save(); rr(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 22); ctx.clip();
  for (const p of speckles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
    ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')'; ctx.fill();
  }
  // Centre line and tee line
  ctx.strokeStyle = 'rgba(30,90,130,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(SHEET.x + 18, HOUSE.y); ctx.lineTo(SHEET.x + SHEET.w - 18, HOUSE.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(HOUSE.x, SHEET.y + 16); ctx.lineTo(HOUSE.x, SHEET.y + SHEET.h - 16); ctx.stroke();
  // Hog line + back line
  ctx.strokeStyle = 'rgba(220,60,50,.75)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(HOG_X, SHEET.y + 10); ctx.lineTo(HOG_X, SHEET.y + SHEET.h - 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,90,130,.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(BACK_X, SHEET.y + 10); ctx.lineTo(BACK_X, SHEET.y + SHEET.h - 10); ctx.stroke();
  text('HOG LINE', HOG_X - 8, SHEET.y + 26, 12, 'rgba(170,40,35,.85)', 'right', 800);
  // House rings
  const rings = [[HOUSE.r, '#2f6fb4'], [80, '#f4f9fc'], [50, '#d94f43'], [HOUSE.r * 0.18, '#f4f9fc']];
  for (const [r, c] of rings) {
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7); ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,95,.35)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, 7); ctx.fillStyle = '#123c5c'; ctx.fill();
  text('BUTTON', HOUSE.x, HOUSE.y + HOUSE.r + 22, 12, 'rgba(18,60,92,.8)', 'center', 800);
  // Hack
  ctx.fillStyle = '#274b63';
  rr(HACK.x - 26, HACK.y - 30, 12, 60, 5); ctx.fill();
  ctx.fillStyle = 'rgba(39,75,99,.5)';
  rr(HACK.x - 44, HACK.y - 6, 26, 12, 5); ctx.fill();
  text('HACK', HACK.x - 20, HACK.y + 52, 12, 'rgba(18,60,92,.8)', 'center', 800);
  ctx.restore();
  rr(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 22);
  ctx.strokeStyle = 'rgba(160,215,245,.7)'; ctx.lineWidth = 3; ctx.stroke();
}

function drawStone(x, y, team, rot, scale, alpha) {
  const t = TEAMS[team], r = STONE_R * (scale || 1);
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.beginPath(); ctx.ellipse(x + 3, y + 5, r, r * 0.82, 0, 0, 7);
  ctx.fillStyle = 'rgba(15,45,70,.30)'; ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  body.addColorStop(0, '#f2f6f9'); body.addColorStop(0.55, '#b9c8d2'); body.addColorStop(1, '#71879a');
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(30,55,75,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, 7);
  ctx.fillStyle = t.main; ctx.fill();
  ctx.strokeStyle = t.dark; ctx.lineWidth = 2; ctx.stroke();
  // Handle, rotated with the stone's spin
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  rr(-r * 0.52, -r * 0.20, r * 1.04, r * 0.40, r * 0.2);
  ctx.fillStyle = t.dark; ctx.fill();
  rr(-r * 0.52, -r * 0.20, r * 1.04, r * 0.16, r * 0.08);
  ctx.fillStyle = t.light; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x - r * 0.38, y - r * 0.42, r * 0.20, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  ctx.restore();
}

function predictedPath() {
  // Simulate a clean draw (no collisions) so the aim guide shows the curl.
  const power = S.phase === 'charge' ? Math.max(10, S.power) : 46; // preview at draw weight
  let x = HACK.x, y = HACK.y;
  let vx = Math.cos(S.aimAngle) * powerToSpeed(power);
  let vy = Math.sin(S.aimAngle) * powerToSpeed(power);
  const pts = [], h = 1 / 60;
  for (let i = 0; i < 560; i++) {
    const speed = Math.hypot(vx, vy);
    if (speed <= 3) break;
    const curl = S.spin * 12 * Math.max(0, 1 - speed / 430);
    vx += (-vy / speed) * curl * h; vy += (vx / speed) * curl * h;
    const ns = Math.max(0, Math.hypot(vx, vy) - FRICTION * h);
    const cur = Math.hypot(vx, vy) || 1;
    vx = vx / cur * ns; vy = vy / cur * ns;
    x += vx * h; y += vy * h;
    if (i % 9 === 0) pts.push({ x, y });
    if (x > BACK_X + 30 || y < SHEET.y || y > SHEET.y + SHEET.h) break;
  }
  return pts;
}

function drawAimGuide() {
  if (!(S.phase === 'aim' || S.phase === 'charge' || S.phase === 'aiWait')) return;
  const pts = predictedPath();
  pts.forEach((p, i) => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.2 - i * 0.045, 0, 7);
    ctx.fillStyle = 'rgba(18,70,110,' + Math.max(0.12, 0.62 - i * 0.016) + ')'; ctx.fill();
  });
  const end = pts[pts.length - 1];
  if (end) {
    ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, 7);
    ctx.strokeStyle = TEAMS[S.turn].glow; ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  }
  drawStone(HACK.x, HACK.y, S.turn, S.spin * 0.5, 1, 1);
  // Curl direction badge near the hack
  const label = S.spin < 0 ? 'CURL ↺ up' : 'CURL ↻ down';
  rr(HACK.x - 58, HACK.y - 96, 116, 30, 15);
  ctx.fillStyle = 'rgba(8,32,50,.82)'; ctx.fill();
  text(label, HACK.x, HACK.y - 80, 14, '#cfeeff', 'center', 800);
}

function drawBrush() {
  // Visible swept trail on the ice
  for (const p of S.brushTrail) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang || 0);
    ctx.globalAlpha = Math.max(0, p.life) * 0.32;
    rr(-17, -10, 34, 20, 10);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }
  if (!S.brush.active) return;
  const { x, y } = S.brush;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(S.time * 26) * 0.5);
  rr(-26, -9, 52, 18, 8); ctx.fillStyle = '#f5b942'; ctx.fill();
  ctx.strokeStyle = '#9a6a14'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * 5.4, 8); ctx.lineTo(i * 5.4 - 3, 19);
    ctx.strokeStyle = 'rgba(245,185,66,.9)'; ctx.lineWidth = 3; ctx.stroke();
  }
  rr(-4, -34, 8, 27, 4); ctx.fillStyle = '#7a4b21'; ctx.fill();
  ctx.restore();
  text('SWEEPING!', x, y - 52, 15, '#8a5a00', 'center', 900);
}

function drawHeader() {
  text('AURORA SHEET', 56, 42, 34, '#ffffff', 'left', 900);
  text('C U R L I N G', 58, 74, 15, '#8fd8e8', 'left', 800);
  // Message banner
  rr(360, 22, 560, 72, 16);
  ctx.fillStyle = 'rgba(8,32,50,.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(143,216,232,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(S.message || '', 640, 46, 21, '#ffffff', 'center', 800);
  text(S.messageSub || '', 640, 74, 14, '#b9dcee', 'center', 500);
  text('END ' + Math.min(S.end, TOTAL_ENDS) + ' / ' + TOTAL_ENDS, 1224, 40, 22, '#ffffff', 'right', 900);
  text('Hammer: ' + TEAMS[S.hammer].name, 1224, 70, 15, TEAMS[S.hammer].light, 'right', 700);
}

function drawPanel() {
  const x = 1046, w = 202;
  rr(x, SHEET.y, w, SHEET.h, 20);
  ctx.fillStyle = 'rgba(8,32,50,.78)'; ctx.fill();
  ctx.strokeStyle = 'rgba(143,216,232,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  text('SCOREBOARD', x + w / 2, SHEET.y + 30, 15, '#8fd8e8', 'center', 900);

  TEAMS.forEach((t, i) => {
    const y = SHEET.y + 78 + i * 86;
    rr(x + 14, y - 34, w - 28, 74, 14);
    ctx.fillStyle = S.turn === i && ['aim','charge','aiWait','moving'].includes(S.phase) ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.05)';
    ctx.fill();
    if (S.turn === i && ['aim','charge','aiWait','moving'].includes(S.phase)) { ctx.strokeStyle = t.main; ctx.lineWidth = 2.5; ctx.stroke(); }
    drawStone(x + 42, y, i, 0.4, 0.85);
    text(t.name.toUpperCase(), x + 68, y - 14, 16, '#ffffff', 'left', 900);
    text(String(S.score[i]), x + w - 30, y + 2, 36, t.light, 'center', 900);
    if (S.hammer === i) text('⚒ HAMMER', x + 68, y + 14, 12, '#ffd98a', 'left', 800);
    // Stones left to throw this end
    for (let k = 0; k < STONES_PER_TEAM; k++) {
      ctx.beginPath(); ctx.arc(x + 72 + k * 20, y + 28, 6.5, 0, 7);
      ctx.fillStyle = k < STONES_PER_TEAM - S.thrown[i] ? t.main : 'rgba(255,255,255,.16)';
      ctx.fill();
    }
  });

  // Per-end scores
  const ty = SHEET.y + 268;
  text('END', x + 34, ty, 12, '#8fb8cc', 'center', 800);
  text('COR', x + 96, ty, 12, TEAMS[0].light, 'center', 800);
  text('GLA', x + 152, ty, 12, TEAMS[1].light, 'center', 800);
  for (let e = 0; e < TOTAL_ENDS; e++) {
    const y = ty + 26 + e * 26, rec = S.endScores[e];
    text(String(e + 1), x + 34, y, 14, '#d7eefb', 'center', 700);
    text(rec ? String(rec.a) : '–', x + 96, y, 14, '#ffffff', 'center', 800);
    text(rec ? String(rec.b) : '–', x + 152, y, 14, '#ffffff', 'center', 800);
  }
  const shot = shotStone();
  text(shot ? 'Shot: ' + TEAMS[shot.team].name : 'Shot: nobody', x + w / 2, ty + 112, 14,
       shot ? TEAMS[shot.team].light : '#8fb8cc', 'center', 800);

  // Power meter
  const py = SHEET.y + 416;
  text('POWER', x + 16, py - 16, 12, '#8fb8cc', 'left', 800);
  text(Math.round(S.power) + '%', x + w - 16, py - 16, 13, '#ffffff', 'right', 800);
  rr(x + 16, py, w - 32, 18, 9); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
  if (S.power > 0) {
    const pg = ctx.createLinearGradient(x + 16, 0, x + w - 16, 0);
    pg.addColorStop(0, '#37d99a'); pg.addColorStop(0.62, '#f5b942'); pg.addColorStop(1, '#ff6b57');
    rr(x + 16, py, (w - 32) * S.power / 100, 18, 9); ctx.fillStyle = pg; ctx.fill();
  }
  // Sweet-spot marker for a draw to the button
  const drawPower = ((speedForDistance(HOUSE.x - HACK.x) - 130) / 320) * 100;
  const mx = x + 16 + (w - 32) * drawPower / 100;
  ctx.beginPath(); ctx.moveTo(mx, py - 4); ctx.lineTo(mx, py + 22);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
  text('draw weight', mx, py + 36, 11, '#b9dcee', 'center', 600);

  // Buttons
  buttons = [];
  // Two compact button rows at the panel foot
  const rows = [
    [{ label: S.mode === 'ai' ? 'vs AI' : '2 players', fn: () => { S.mode = S.mode === 'ai' ? '2p' : 'ai'; resetMatch(); } },
     { label: 'AI ' + DIFFS[S.diff].name, fn: () => { S.diff = (S.diff + 1) % DIFFS.length; } }],
    [{ label: S.muted ? 'Sound off' : 'Sound on', fn: () => { S.muted = !S.muted; } },
     { label: 'Restart (R)', fn: () => resetMatch() }],
  ];
  rows.forEach((row, r) => row.forEach((d, c) => {
    const bx = x + 14 + c * ((w - 34) / 2 + 6), by = SHEET.y + 462 + r * 30, bw = (w - 34) / 2, bh = 25;
    const hover = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= by && mouse.y <= by + bh;
    rr(bx, by, bw, bh, 8);
    ctx.fillStyle = hover ? 'rgba(143,216,232,.30)' : 'rgba(143,216,232,.14)'; ctx.fill();
    text(d.label, bx + bw / 2, by + bh / 2 + 1, 12.5, '#eaf6ff', 'center', 700);
    buttons.push({ x: bx, y: by, w: bw, h: bh, onClick: d.fn });
  }));
}

/* Plain-language how-to, on the sheet while a human is lining up a throw:
   move to aim, hold to charge, release to throw, hold to sweep. */
function drawGuide() {
  if (!(S.phase === 'aim' || S.phase === 'charge') || !isHumanTurn()) return;
  const steps = ['① Move to aim', '② Hold to charge', '③ Release to throw', '④ Hold S to sweep'];
  const w = 648, x = SHEET.x + (SHEET.w - w) / 2, y = SHEET.y + 14;
  rr(x, y, w, 38, 19);
  ctx.fillStyle = 'rgba(8,32,50,.86)'; ctx.fill();
  ctx.strokeStyle = 'rgba(143,216,232,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  steps.forEach((label, i) => {
    const active = (S.phase === 'aim' && i <= 1) || (S.phase === 'charge' && i === 2);
    text(label, x + 86 + i * 162, y + 20, 15.5, active ? '#ffd98a' : '#d7eefb', 'center', 800);
  });
}

function drawImpacts() {
  for (const p of S.impacts) {
    const t = Math.max(0, Math.min(1, p.life));
    const r = STONE_R + (1 - t) * (34 + p.strength * 46);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7);
    ctx.strokeStyle = p.gold
      ? 'rgba(255,196,64,' + (t * 0.95) + ')'
      : 'rgba(255,255,255,' + (t * 0.85) + ')';
    ctx.lineWidth = 2 + p.strength * 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.62, 0, 7);
    ctx.strokeStyle = p.gold
      ? 'rgba(255,230,160,' + (t * 0.7) + ')'
      : 'rgba(180,225,250,' + (t * 0.55) + ')';
    ctx.lineWidth = 2; ctx.stroke();
  }
}

/* Counting stones keep a pulsing gold halo and a +1 badge on the score
   screen, so it is obvious exactly which stones scored. */
function drawScoringStones() {
  if (S.phase !== 'endScore' && S.phase !== 'matchOver') return;
  for (const s of S.scoringStones) {
    if (s.dead) continue;
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 8 + Math.sin(S.time * 5) * 2.5, 0, 7);
    ctx.strokeStyle = '#ffc440'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(s.x + STONE_R, s.y - STONE_R, 13, 0, 7);
    ctx.fillStyle = '#ffc440'; ctx.fill();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.stroke();
    text('+1', s.x + STONE_R, s.y - STONE_R + 1, 13, '#4a2f00', 'center', 900);
  }
}

function drawFooter() {
  rr(56, 652, 1192, 54, 14);
  ctx.fillStyle = 'rgba(8,32,50,.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(143,216,232,.28)'; ctx.lineWidth = 1.5; ctx.stroke();
  const turnName = TEAMS[S.turn].name;
  const who = S.phase === 'matchOver' ? 'Match over'
    : S.phase === 'moving' ? 'Sweep! Hold S'
    : S.mode === 'ai' && S.turn === 1 ? 'Glacier (AI)…'
    : turnName + ' to throw';
  text(who, 80, 679, 16, TEAMS[S.turn].light, 'left', 900);
  text('Mouse aim · hold + release (or Space) throw · Q/E curl · hold S / mouse to SWEEP · ←/→ fine aim · 1/2/3 AI · P 2-player · M mute · R restart',
       1240, 679, 13.5, '#cfe7f5', 'right', 500);
}

function drawOverlay() {
  if (S.phase !== 'endScore' && S.phase !== 'matchOver') return;
  ctx.fillStyle = 'rgba(5,18,30,.30)'; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  const cx = SHEET.x + SHEET.w / 2, cy = HOUSE.y - 10;
  rr(cx - 300, cy - 118, 600, 236, 24);
  ctx.fillStyle = 'rgba(8,32,50,.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(143,216,232,.55)'; ctx.lineWidth = 2; ctx.stroke();
  text(S.phase === 'matchOver' ? '🏆 ' + S.message : S.message, cx, cy - 62, 34, '#ffffff', 'center', 900);
  text('Coral ' + S.score[0] + '  —  ' + S.score[1] + ' Glacier', cx, cy - 14, 26, '#b9dcee', 'center', 800);
  text(S.messageSub, cx, cy + 26, 15, '#8fb8cc', 'center', 500);
  const label = S.phase === 'matchOver' ? 'Play again' : 'Next end →';
  const bx = cx - 110, by = cy + 52, bw = 220, bh = 46;
  const hover = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= by && mouse.y <= by + bh;
  rr(bx, by, bw, bh, 23);
  ctx.fillStyle = hover ? '#37d99a' : '#22b57e'; ctx.fill();
  text(label, cx, by + bh / 2 + 1, 18, '#04241a', 'center', 900);
  buttons.push({ x: bx, y: by, w: bw, h: bh, onClick: () => S.phase === 'matchOver' ? resetMatch() : nextEnd() });
}

function render() {
  ctx.save();
  if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  drawBackground();
  drawHeader();
  drawSheet();
  // Stone trails under the stones
  for (const s of S.stones) {
    if (s.dead) continue;
    for (const p of s.trail) {
      ctx.beginPath(); ctx.arc(p.x, p.y, STONE_R * 0.55, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, p.life) * 0.20 + ')'; ctx.fill();
    }
  }
  drawAimGuide();
  drawBrush();
  const shot = shotStone();
  for (const s of S.stones) {
    if (s.dead) continue;
    if (shot && shot.stone === s) {
      ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 7 + Math.sin(S.time * 4) * 2, 0, 7);
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
    }
    drawStone(s.x, s.y, s.team, s.rot);
  }
  drawImpacts();
  drawGuide();
  drawPanel();
  drawFooter();
  drawOverlay();
  drawScoringStones();
  ctx.restore();
}

