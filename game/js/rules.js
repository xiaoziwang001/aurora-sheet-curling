// Aurora Sheet: hog-line rule, shot stone, closest-to-the-button scoring, ends and the hammer.
function settleTurn() {
  // Hog-line rule: an untouched stone stopping short of the hog line is removed.
  for (const s of S.stones) {
    if (!s.dead && !s.touched && s.x + STONE_R < HOG_X) s.dead = true;
  }
  S.sweeping = false; S.brush.active = false;
  const shot = shotStone();
  if (shot) {
    S.message = TEAMS[shot.team].name + ' holds shot';
    S.messageSub = 'Closest stone to the button: ' + Math.round(shot.dist) + ' px away.';
  } else {
    S.message = 'No stone in the house yet';
    S.messageSub = 'Draw one into the rings to take shot.';
  }
  S.turn = 1 - S.turn;
  // Skip a team that has thrown all its stones (can happen after hammer order).
  if (S.thrown[S.turn] >= STONES_PER_TEAM && S.thrown[1 - S.turn] < STONES_PER_TEAM) S.turn = 1 - S.turn;
  beginTurn();
}

function shotStone() {
  let best = null;
  for (const s of liveStones()) {
    const dist = Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y);
    if (dist <= HOUSE.r + STONE_R && (!best || dist < best.dist)) best = { team: s.team, dist, stone: s };
  }
  return best;
}

/* Curling scoring: only the team with the closest stone scores, one point per
   stone in the house that is closer than the opponent's best. */
function scoreEnd() {
  const inHouse = liveStones()
    .map(s => ({ team: s.team, stone: s, dist: Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) }))
    .filter(o => o.dist <= HOUSE.r + STONE_R)
    .sort((a, b) => a.dist - b.dist);
  if (!inHouse.length) return { team: -1, points: 0, stones: [] };
  const team = inHouse[0].team;
  const oppBest = (inHouse.find(o => o.team !== team) || { dist: 1e9 }).dist;
  const counting = inHouse.filter(o => o.team === team && o.dist < oppBest);
  return { team, points: counting.length, stones: counting.map(o => o.stone) };
}

function finishEnd() {
  const { team, points, stones } = scoreEnd();
  const rec = { a: 0, b: 0 };
  if (team === 0) rec.a = points; else if (team === 1) rec.b = points;
  S.endScores.push(rec);
  S.scoringStones = stones;
  if (team >= 0) {
    S.score[team] += points; sndScore();
    // Scoring feedback: gold rings burst from every counting stone.
    S.shake = Math.max(S.shake, 3);
    for (const s of stones) S.impacts.push({ x: s.x, y: s.y, life: 1.6, strength: 1, gold: true });
  }
  if (S.end >= TOTAL_ENDS) {
    S.phase = 'matchOver';
    S.winner = S.score[0] === S.score[1] ? -1 : (S.score[0] > S.score[1] ? 0 : 1);
    S.message = S.winner < 0 ? 'Match tied!' : TEAMS[S.winner].name + ' wins the match!';
    S.messageSub = 'Final score ' + S.score[0] + ' – ' + S.score[1] + '. Press R or click Play again.';
    return;
  }
  S.phase = 'endScore';
  S.message = team < 0 ? 'Blank end — no score'
    : TEAMS[team].name + ' scores ' + points + (points === 1 ? ' point' : ' points');
  S.messageSub = 'End ' + S.end + ' of ' + TOTAL_ENDS + ' done. Click or press Enter for the next end.';
  // Hammer passes to the team that did not score; a blank end keeps it.
  S.pendingHammer = team < 0 ? S.hammer : 1 - team;
}
function nextEnd() {
  S.end++; S.hammer = S.pendingHammer ?? (1 - S.hammer);
  resetEnd();
  S.message = 'End ' + S.end + ' — ' + TEAMS[S.turn].name + ' throws first';
  S.messageSub = TEAMS[S.hammer].name + ' has the hammer (last stone).';
}

