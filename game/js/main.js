// Aurora Sheet: staged demo scenes (?scene=sweep|score|ai) and the main loop.
// Optional staged scenes for screenshots / demos: ?scene=sweep|score|ai
function stageScene(name) {
  const put = (x, y, team) => S.stones.push({ x, y, vx: 0, vy: 0, team, spin: 1, moving: false, dead: false, touched: true, rot: x / 90, trail: [] });
  if (name === 'sweep' || name === 'score' || name === 'ai') {
    put(HOUSE.x - 18, HOUSE.y - 26, 0); put(HOUSE.x + 34, HOUSE.y + 30, 1);
    put(HOUSE.x - 86, HOUSE.y + 44, 1); put(HOUSE.x - 150, HOUSE.y - 60, 0);
    S.thrown = [3, 3]; S.score = [2, 0]; S.end = 2; S.endScores = [{ a: 2, b: 0 }];
  }
  if (name === 'sweep') {
    S.turn = 0; S.lastThrowTeam = 0; S.phase = 'moving'; S.sweeping = true;
    const s = { x: 560, y: 330, vx: 240, vy: 26, team: 0, spin: 1, moving: true, dead: false, touched: false, rot: 1, trail: [] };
    for (let i = 0; i < 26; i++) s.trail.push({ x: 560 - i * 9, y: 330 - i * 1.1, life: 1 - i / 30 });
    S.stones.push(s); S.thrown = [4, 3];
    for (let i = 0; i < 30; i++) S.brushTrail.push({ x: 586 - i * 8, y: 322 + Math.sin(i) * 13, life: 1 - i / 34, team: 0, ang: 0.1 });
    S.brush = { x: 592, y: 330, active: true };
    S.message = 'Coral throws — sweeping!';
    S.messageSub = 'Sweeping makes the stone run farther and curl less.';
    S.power = 68;
  } else if (name === 'score') {
    S.turn = 1; S.thrown = [4, 4];
    put(HOUSE.x + 6, HOUSE.y + 8, 0);
    finishEnd();
  } else if (name === 'ai') {
    S.turn = 1; S.phase = 'aiWait'; S.aiTimer = 0.62; S.aiPlan = { angle: 0.03, spin: -1, power: 64 };
    S.aimAngle = 0.03; S.spin = -1; S.power = 64;
    S.message = 'Glacier (AI) is lining up…';
    S.messageSub = 'Normal AI · it will try to take out the shot stone.';
  }
}

resetMatch();
const sceneParam = new URLSearchParams(location.search).get('scene');
if (sceneParam) stageScene(sceneParam);
window.__aurora = { S, throwStone, scoreEnd, resetMatch, nextEnd, stageScene };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
