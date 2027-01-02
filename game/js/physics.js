// Aurora Sheet: throwing, sliding friction, curl, sweeping effect and stone collisions.
function throwStone(team, angle, power, spin) {
  const speed = powerToSpeed(power);
  const stone = {
    x: HACK.x, y: HACK.y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    team, spin, moving: true, dead: false, touched: false,
    rot: Math.random() * Math.PI * 2, trail: [],
  };
  S.stones.push(stone);
  S.thrown[team]++;
  S.lastThrowTeam = team;
  S.phase = 'moving';
  S.charging = false;
  sndThrow();
  return stone;
}

function stepPhysics(dt) {
  const sub = 3, h = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (const s of S.stones) {
      if (s.dead || !s.moving) continue;
      const speed = Math.hypot(s.vx, s.vy);
      if (speed <= 0) { s.moving = false; continue; }
      const ux = s.vx / speed, uy = s.vy / speed;
      // Sweeping only helps the throwing team's stones, while they still run.
      const swept = S.sweeping && s.team === S.lastThrowTeam && speed > 18;
      const friction = swept ? SWEEP_FRICTION : FRICTION;
      // Curl: sideways pull that grows as the stone slows. Sweeping straightens it.
      const curlBase = 12 * Math.max(0, 1 - speed / 430);
      const curl = s.spin * curlBase * (swept ? 0.32 : 1);
      // Perpendicular to travel, rotated toward the spin side.
      const px = -uy, py = ux;
      let nvx = s.vx + px * curl * h;
      let nvy = s.vy + py * curl * h;
      const ns = Math.hypot(nvx, nvy);
      const slowed = Math.max(0, ns - friction * h);
      if (slowed <= 2.2) { s.vx = 0; s.vy = 0; s.moving = false; }
      else { s.vx = nvx / ns * slowed; s.vy = nvy / ns * slowed; }
      s.x += s.vx * h; s.y += s.vy * h;
      s.rot += s.spin * h * (0.5 + speed / 220);
      if (k === 0) {
        s.trail.push({ x: s.x, y: s.y, life: 1 });
        if (s.trail.length > 90) s.trail.shift();
      }
      // Out of play: side lines or through the back of the house.
      if (s.y < SHEET.y + 8 || s.y > SHEET.y + SHEET.h - 8 || s.x - STONE_R > BACK_X || s.x < SHEET.x + 4) {
        s.dead = true; s.moving = false;
      }
    }
    collide(h);
  }
  for (const s of S.stones) for (const p of s.trail) p.life -= dt * 0.55;
  for (const s of S.stones) s.trail = s.trail.filter(p => p.life > 0);
}

function collide() {
  const list = liveStones();
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy, min = STONE_R * 2;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
      const overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
      const along = rvx * nx + rvy * ny;
      if (along >= 0) continue;
      const restitution = 0.94;
      const impulse = -(1 + restitution) * along / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.moving = Math.hypot(a.vx, a.vy) > 2.2;
      b.moving = Math.hypot(b.vx, b.vy) > 2.2;
      a.touched = b.touched = true;
      // A struck stone keeps a little of the shooter's curl.
      b.spin = a.spin * 0.6; a.spin *= 0.7;
      sndHit(Math.abs(along));
      // Impact feedback: an expanding ring at the contact point, plus a
      // short screen shake scaled by how hard the stones met.
      const hit = Math.abs(along);
      if (hit > 35) {
        S.impacts.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, life: 1, strength: Math.min(1, hit / 320) });
        if (S.impacts.length > 14) S.impacts.shift();
      }
      if (hit > 90) S.shake = Math.min(6, hit / 55);
    }
  }
}

