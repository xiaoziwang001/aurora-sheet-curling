// Aurora Sheet: sheet geometry, teams, match state, generated sound, turn flow and the AI shot planner.
'use strict';
/* Aurora Sheet — an original top-down curling game. All art is drawn on canvas,
   all sound is generated with WebAudio. No external assets, no network. */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

// Sheet geometry (logical pixels). Stones are thrown left -> right.
const SHEET = { x: 56, y: 118, w: 972, h: 520 };
const HOUSE = { x: 884, y: 378, r: 112 };
const HACK = { x: 150, y: 378 };
const HOG_X = 668;            // stones stopping short of this (untouched) are removed
const BACK_X = HOUSE.x + 138; // stones fully past this are removed
const STONE_R = 16;
const STONES_PER_TEAM = 4;
const TOTAL_ENDS = 3;
const FRICTION = 52;          // px/s^2, plain ice
const SWEEP_FRICTION = 30;    // px/s^2 while sweeping: stone runs farther

const TEAMS = [
  { name: 'Coral',  short: 'COR', main: '#ff6b57', dark: '#c73e2e', light: '#ffb3a3', glow: 'rgba(255,107,87,.55)' },
  { name: 'Glacier', short: 'GLA', main: '#2fb7c9', dark: '#177e93', light: '#a5ecf5', glow: 'rgba(47,183,201,.55)' },
];
const DIFFS = [
  { name: 'Easy',   angleErr: 0.030, powerErr: 26 },
  { name: 'Normal', angleErr: 0.016, powerErr: 14 },
  { name: 'Hard',   angleErr: 0.007, powerErr: 7 },
];

const S = {
  phase: 'aim',          // aim | charge | moving | aiWait | endScore | matchOver
  mode: 'ai',            // ai | 2p
  diff: 1,
  end: 1,
  hammer: 1,             // team throwing last this end (Glacier starts with hammer)
  turn: 0,               // team to throw now
  thrown: [0, 0],
  score: [0, 0],
  endScores: [],         // [{a,b}] per finished end
  stones: [],            // {x,y,vx,vy,team,spin,moving,dead,touched,trail:[]}
  aimAngle: 0,
  spin: 1,               // -1 curls up-screen, +1 curls down-screen
  power: 0,
  powerDir: 1,
  charging: false,
  sweeping: false,
  brush: { x: 0, y: 0, active: false },
  brushTrail: [],        // {x,y,life,team}
  message: '',
  messageSub: '',
  aiTimer: 0,
  aiPlan: null,
  muted: false,
  time: 0,
  lastThrowTeam: 0,
  winner: -1,
  shake: 0,
  impacts: [],           // {x,y,life,strength} collision / scoring rings
  scoringStones: [],     // stones that counted at the end of the last end
};

const mouse = { x: HOUSE.x, y: HOUSE.y, down: false };
const keys = new Set();
let audioCtx = null;

function beep(freq, dur, type, gain, slideTo) {
  if (S.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* sound is optional */ }
}
const sndThrow = () => beep(220, 0.25, 'sine', 0.06, 90);
const sndHit = (v) => beep(1400 + Math.min(900, v * 3), 0.09, 'triangle', Math.min(0.16, 0.03 + v / 900));
const sndScore = () => { beep(660, 0.16, 'sine', 0.09); setTimeout(() => beep(880, 0.22, 'sine', 0.09), 130); };
const sndSweep = () => beep(320, 0.07, 'sawtooth', 0.012, 210);

function firstThrower() { return 1 - S.hammer; }
function isHumanTurn() { return S.mode === '2p' || S.turn === 0; }
function liveStones() { return S.stones.filter(s => !s.dead); }
function anyMoving() { return S.stones.some(s => !s.dead && s.moving); }

function resetMatch() {
  S.end = 1; S.hammer = 1; S.score = [0, 0]; S.endScores = []; S.winner = -1;
  resetEnd();
  S.message = 'End 1 — Coral throws first';
  S.messageSub = 'Aim with the mouse, hold to charge, release to throw.';
}
function resetEnd() {
  S.stones = []; S.thrown = [0, 0]; S.turn = firstThrower();
  S.brushTrail = []; S.impacts = []; S.scoringStones = [];
  S.power = 0; S.charging = false; S.sweeping = false;
  S.aimAngle = 0; S.spin = 1;
  beginTurn();
}
function beginTurn() {
  S.power = 0; S.powerDir = 1; S.charging = false; S.sweeping = false;
  if (S.thrown[0] >= STONES_PER_TEAM && S.thrown[1] >= STONES_PER_TEAM) { finishEnd(); return; }
  if (!isHumanTurn()) {
    S.phase = 'aiWait'; S.aiTimer = 1.15; S.aiPlan = planAiShot();
    S.aimAngle = S.aiPlan.angle; S.spin = S.aiPlan.spin;
  } else {
    S.phase = 'aim';
  }
}

function powerToSpeed(p) { return 130 + (p / 100) * 320; } // 130..450 px/s
function speedForDistance(d) { return Math.sqrt(2 * FRICTION * Math.max(40, d)); }

/* AI: pick a target. If the opponent sits shot, try to hit it; otherwise draw
   toward the button (or guard in front when already shot). Add difficulty error. */
function planAiShot() {
  const diff = DIFFS[S.diff];
  const mine = liveStones().filter(s => s.team === S.turn);
  const theirs = liveStones().filter(s => s.team !== S.turn);
  const distToButton = s => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y);
  const bestMine = mine.length ? Math.min(...mine.map(distToButton)) : 1e9;
  const bestTheirsStone = theirs.slice().sort((a, b) => distToButton(a) - distToButton(b))[0];
  const bestTheirs = bestTheirsStone ? distToButton(bestTheirsStone) : 1e9;

  let tx = HOUSE.x, ty = HOUSE.y, extra = 0;
  if (bestTheirsStone && bestTheirs < HOUSE.r && bestTheirs < bestMine) {
    tx = bestTheirsStone.x; ty = bestTheirsStone.y; extra = 95; // takeout weight
  } else if (bestMine < 46 && S.thrown[S.turn] < STONES_PER_TEAM - 1) {
    tx = HOUSE.x - 150; ty = HOUSE.y + (Math.random() < 0.5 ? -34 : 34); // guard
  } else {
    tx = HOUSE.x + (Math.random() * 36 - 18); ty = HOUSE.y + (Math.random() * 44 - 22);
  }
  const spin = ty >= HACK.y ? -1 : 1; // curl back toward the centre line
  const dx = tx - HACK.x, dy = ty - HACK.y;
  const dist = Math.hypot(dx, dy);
  // Aim a little wide of the target; curl brings the stone back in.
  const curlAllowance = 0.020;
  let angle = Math.atan2(dy, dx) - spin * curlAllowance;
  let speed = speedForDistance(dist + extra);
  angle += (Math.random() * 2 - 1) * diff.angleErr;
  speed += (Math.random() * 2 - 1) * diff.powerErr;
  const power = Math.max(4, Math.min(100, ((speed - 130) / 320) * 100));
  return { angle, spin, power };
}

