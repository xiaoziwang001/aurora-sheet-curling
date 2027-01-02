// Aurora Sheet: per-frame update — charging, AI turn timing, sweeping brush and its trail.
let sweepSndTimer = 0;
function update(dt) {
  S.time += dt;
  S.shake = Math.max(0, S.shake - dt * 14);
  if (S.phase === 'charge') {
    S.power += S.powerDir * dt * 95;
    if (S.power >= 100) { S.power = 100; S.powerDir = -1; }
    if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
  }
  if (S.phase === 'aiWait') {
    S.aiTimer -= dt;
    // Show the AI lining up: power bar fills toward its chosen weight.
    S.power = Math.max(0, Math.min(S.aiPlan.power, S.aiPlan.power * (1.15 - S.aiTimer) / 0.9));
    if (S.aiTimer <= 0) {
      S.message = 'Glacier throws…';
      S.messageSub = 'Watch the curl — then plan your reply.';
      throwStone(S.turn, S.aiPlan.angle, S.aiPlan.power, S.aiPlan.spin);
    }
  }
  if (S.phase === 'moving') {
    // AI sweeps its own stone when it looks like stopping short of the house.
    if (S.mode === 'ai' && S.lastThrowTeam === 1) {
      const s = S.stones[S.stones.length - 1];
      if (s && !s.dead && s.moving) {
        const speed = Math.hypot(s.vx, s.vy);
        const stopX = s.x + (speed * speed) / (2 * FRICTION) * (s.vx / (speed || 1));
        S.sweeping = stopX < HOUSE.x - 70 && speed > 40;
      } else S.sweeping = false;
    }
    stepPhysics(dt);
    updateBrush(dt);
    if (!anyMoving()) settleTurn();
  }
  // Brush trail fades even after the stone stops.
  for (const p of S.brushTrail) p.life -= dt * 1.1;
  S.brushTrail = S.brushTrail.filter(p => p.life > 0);
  // Impact rings expand and fade.
  for (const p of S.impacts) p.life -= dt * 1.5;
  S.impacts = S.impacts.filter(p => p.life > 0);
}

function updateBrush(dt) {
  const s = [...S.stones].reverse().find(st => !st.dead && st.moving && st.team === S.lastThrowTeam);
  S.brush.active = !!(S.sweeping && s);
  if (!S.brush.active) return;
  const speed = Math.hypot(s.vx, s.vy) || 1;
  const ux = s.vx / speed, uy = s.vy / speed;
  const wiggle = Math.sin(S.time * 26) * 17;
  S.brush.x = s.x + ux * (STONE_R + 13) - uy * wiggle;
  S.brush.y = s.y + uy * (STONE_R + 13) + ux * wiggle;
  S.brushTrail.push({ x: S.brush.x, y: S.brush.y, life: 1, team: s.team, ang: Math.atan2(uy, ux) });
  if (S.brushTrail.length > 130) S.brushTrail.shift();
  sweepSndTimer -= dt;
  if (sweepSndTimer <= 0) { sndSweep(); sweepSndTimer = 0.11; }
}

