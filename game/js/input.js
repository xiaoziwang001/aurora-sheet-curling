// Aurora Sheet: mouse and keyboard controls (aim, charge, curl choice, sweeping, shortcuts).
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
// Clickable HUD buttons, rebuilt each frame with their hit boxes.
let buttons = [];
function buttonAt(x, y) { return buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); }

canvas.addEventListener('pointermove', e => {
  const p = toLogical(e); mouse.x = p.x; mouse.y = p.y;
  if (S.phase === 'aim' && isHumanTurn()) {
    const a = Math.atan2(p.y - HACK.y, Math.max(60, p.x - HACK.x));
    S.aimAngle = Math.max(-0.32, Math.min(0.32, a));
  }
});
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e); mouse.x = p.x; mouse.y = p.y; mouse.down = true;
  const b = buttonAt(p.x, p.y);
  if (b) { b.onClick(); return; }
  if (S.phase === 'endScore') { nextEnd(); return; }
  if (S.phase === 'matchOver') { resetMatch(); return; }
  if (S.phase === 'aim' && isHumanTurn()) startCharge();
  else if (S.phase === 'moving') S.sweeping = true;
});
window.addEventListener('pointerup', () => {
  mouse.down = false;
  if (S.phase === 'charge' && isHumanTurn()) releaseThrow();
  if (S.phase === 'moving' && !keys.has('s')) S.sweeping = false;
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  keys.add(k);
  if (k === 'm') S.muted = !S.muted;
  if (k === 'r') resetMatch();
  if (k === 'p') { S.mode = S.mode === 'ai' ? '2p' : 'ai'; resetMatch(); }
  if (k === '1' || k === '2' || k === '3') S.diff = Number(k) - 1;
  if (k === 'q' || k === 'a') S.spin = -1;
  if (k === 'e' || k === 'd') S.spin = 1;
  if (k === 'arrowleft') S.aimAngle = Math.max(-0.32, S.aimAngle - 0.006);
  if (k === 'arrowright') S.aimAngle = Math.min(0.32, S.aimAngle + 0.006);
  if (k === 'arrowup') S.aimAngle = Math.max(-0.32, S.aimAngle - 0.006);
  if (k === 'arrowdown') S.aimAngle = Math.min(0.32, S.aimAngle + 0.006);
  if (k === 'enter' && S.phase === 'endScore') nextEnd();
  if (k === 'enter' && S.phase === 'matchOver') resetMatch();
  if (k === ' ' && S.phase === 'aim' && isHumanTurn()) startCharge();
  if (k === 's' && S.phase === 'moving') S.sweeping = true;
});
window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === ' ' && S.phase === 'charge' && isHumanTurn()) releaseThrow();
  if (k === 's' && !mouse.down) S.sweeping = false;
});

function startCharge() { S.phase = 'charge'; S.power = 0; S.powerDir = 1; S.charging = true; }
function releaseThrow() {
  const power = Math.max(6, S.power);
  S.message = TEAMS[S.turn].name + ' throws — sweep with S or hold mouse!';
  S.messageSub = 'Sweeping makes the stone run farther and curl less.';
  throwStone(S.turn, S.aimAngle, power, S.spin);
}

