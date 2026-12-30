/* ===== 2장 보스 고유 기술: 납골당의 대사제 시몬(마법사) · 열쇠지기 아론(문지기) =====
   시몬: 뼈창 부채, 납골당의 손아귀(묶기), 뼈가루 순간이동, 뼈 방패(망자 소환)
   아론: 내려찍기(부채꼴), 열쇠 사슬(끌어오기), 돌진, 문 잠그기(밖에 있으면 피해)                       */
const BOSS_TELE = true;   // 2026-12-19 보스 바닥 장판: 켬 — 모든 보스 기술은 빨간 반투명 장판으로 범위를 보이고, 시간이 걸리는 기술은 빨간색이 다 차면 시전
const C2T = []; let C2T_Z = null;     // 바닥 경고 표시 (부채꼴 / 직선 / 원 / 잠긴 문)
function c2Tele(o) { o.t0 = time; C2T.push(o); return o; }
const TELE_RED = '255,45,35';
function bTele(o) { return c2Tele(Object.assign({ col: TELE_RED }, o)); }
function c2Pose(m, alt) { m._skAlt = !alt; m.actT = 0; m.lunge = .25; }   // alt=true → 두 번째 공격 동작
function c2InCone(f, x, y) { const d = dxy(f.x, f.y, x, y); if (d > f.r) return false; let a = Math.atan2(y - f.y, x - f.x) - f.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) <= f.half; }
function c2InLine(f, x, y) { const dx = x - f.x, dy = y - f.y, c = Math.cos(f.ang), s = Math.sin(f.ang), along = dx * c + dy * s, side = -dx * s + dy * c; return along > -.4 && along < f.len && Math.abs(side) < f.w / 2 + .3; }
function c2Root(dur, msg) { if (!P.alive) return; P._c2root = { x: P.x, y: P.y, until: time + dur }; if (msg) floater(P.x, P.y, msg, '#d9b8ff', 14, 70); }
const C2LINE = { col: '200,170,255' };

// ---------- 시몬 ----------
function simonSkills(m, dt) {
  const low = m.hp < m.maxhp * .5, sp = low ? 1.35 : 1;
  m.s1 = (m.s1 ?? 3) - dt * sp; m.s2 = (m.s2 ?? 7) - dt * sp; m.s3 = (m.s3 ?? 0) - dt; m.s4 = (m.s4 ?? 0) - dt;
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y);
  // 뼈가루 순간이동: 붙으면 빠져나간다
  if (d < 2.2 && m.s3 <= 0) {
    m.s3 = low ? 6 : 8; m._gcd = time + 1.8;
    let best = null;
    for (let k = 0; k < 16; k++) { const a = rnd() * TAU, r = 4.5 + rnd() * 1.5, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (canStand(x, y, true) && (!best || dxy(x, y, m.hx ?? m.x, m.hy ?? m.y) < dxy(best[0], best[1], m.hx ?? m.x, m.hy ?? m.y))) best = [x, y]; }
    if (best) { const [bx, by] = best; bTele({ type: 'circle', x: bx, y: by, r: 1.2, dur: .5 }); bTele({ type: 'line', x: m.x, y: m.y, ang: Math.atan2(by - m.y, bx - m.x), len: dxy(m.x, m.y, bx, by), w: .7, dur: .5 }); m._hold = time + .5; fx('fx_smoke', m.x, m.y, { z: 30, size: 110, cap: 20 });
      later(.5, () => { if (!m.alive) return; fx('fx_smoke', m.x, m.y, { z: 30, size: 150, cap: 20 }); ring(m.x, m.y, 1.4, 'rgba(220,200,170,.8)', .4, 4); m.x = bx; m.y = by; m.path = null; fx('fx_smoke', m.x, m.y, { z: 30, size: 130, cap: 20 }); sfx('dash'); }); bossSay(m, '가까이 오지 마라, 이단아! (뼈가루가 되어 흩어진다)'); return; }
  }
  // 뼈창 부채: 세 갈래 경고선 → 뼈창 일제 발사
  if (m.s1 <= 0) {
    m.s1 = 6.5; m._gcd = time + 1.8; c2Pose(m, false); bossSay(m, '뼈창이여, 일직선으로 꿰뚫어라!');
    const base = Math.atan2(P.y - m.y, P.x - m.x), n = low ? 5 : 3, spread = low ? .26 : .3;
    for (let k = 0; k < n; k++) { const ang = base + (k - (n - 1) / 2) * spread, f = c2Tele({ type: 'line', x: m.x, y: m.y, ang, len: 8, w: .8, col: '190,150,255', dur: 1.1 });
      later(1.1, () => { if (!m.alive) return; sfx('shoot'); for (let j = 0; j < 2; j++) later(j * .12, () => { if (m.alive) projs.push({ x: f.x + Math.cos(ang) * .6, y: f.y + Math.sin(ang) * .6, z: 34, vx: Math.cos(ang) * 10, vy: Math.sin(ang) * 10, dmg: m.dmg * .75, life: .85, color: '#e8dcc0', hostile: true }); }); }); }
    return;
  }
  // 납골당의 손아귀: 발밑에서 뼈 손이 솟아 묶는다
  if (m.s2 <= 0) {
    m.s2 = 10; m._gcd = time + 1.8; c2Pose(m, true); bossSay(m, '발밑을 보아라! 죽은 자의 손이 솟아 너를 붙잡는다!');
    const spots = [[P.x, P.y]]; if (low) for (let k = 0; k < 2; k++) { const a = rnd() * TAU; spots.push([P.x + Math.cos(a) * 2.4, P.y + Math.sin(a) * 2.4]); }
    for (const [x, y] of spots) { c2Tele({ type: 'circle', x, y, r: 1.5, col: '170,90,220', dur: 1.4 });
      later(1.4, () => { if (!m.alive) return; fx('fx_dark', x, y, { z: 10, size: 160, cap: 20 }); ring(x, y, 1.5, 'rgba(200,140,255,.9)', .5, 5); shake(5);
        if (P.alive && dxy(P.x, P.y, x, y) < 1.5) { hurtPlayer(m.dmg * 1.25, m); c2Root(1.6, '뼈 손에 붙잡혔다!'); } }); }
    return;
  }
  // 뼈 방패: 체력 절반 아래에서 망자를 불러 일으키고, 그들이 살아 있는 동안 피해를 크게 줄인다
  if (low && m.s4 <= 0) {
    m.s4 = 22; m._gcd = time + 1.8; bossSay(m, '죽은 제물들아, 내 방패가 되어라! 너희가 서 있는 한 나는 다치지 않는다!'); shake(6); ring(m.x, m.y, 2.6, 'rgba(230,215,170,.9)', .7, 6);
    m._bsh = [];
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + rnd() * .4, x = m.x + Math.cos(a) * 2.4, y = m.y + Math.sin(a) * 2.4;
      if (canStand(x, y, true)) { fx('fx_dust', x, y, { z: 10, size: 120, cap: 20 }); const s = spawnMonster('c2bone', x, y, 18); s.aggro = true; s.hx = m.hx; s.hy = m.hy; m._bsh.push(s); } }
  }
}

// ---------- 아론 (열쇠지기) ----------
function aaronSkills(m, dt) {
  const low = m.hp < m.maxhp * .4, sp = low ? 1.4 : 1;
  if (low && !m.raged) { m.raged = 1; bossSay(m, '문을 지켜라! 누구도 못 나간다! (더 사납게 날뛴다)'); shake(10); ring(m.x, m.y, 3, 'rgba(230,110,90,.9)', .6, 6); }
  m.a1 = (m.a1 ?? 2.5) - dt * sp; m.a2 = (m.a2 ?? 8) - dt * sp; m.a3 = (m.a3 ?? 5) - dt * sp;
  // 돌진 중
  if (m._dash) { const D = m._dash, st = Math.min(D.left, 13 * dt);
    if (!moveEntity(m, Math.cos(D.ang) * st, Math.sin(D.ang) * st, true)) D.left = 0; else D.left -= st;
    if (!D.hit && P.alive && dxy(m.x, m.y, P.x, P.y) < 1.2) { D.hit = 1; hurtPlayer(m.dmg * 1.2, m); shake(6); const s = D.ang + Math.PI / 2 * (rnd() < .5 ? 1 : -1); P._c2pull = { ang: s, left: 1.6, spd: 9 }; }
    if (D.left <= 0) { m._dash = null; fx('fx_dust', m.x, m.y, { z: 10, size: 140, cap: 20 }); }
    return; }
  // 문 잠그기: 체력 70%·40%에서 통로를 잠근다. 원 밖에 있으면 쇠사슬 독기에 피해
  const lockAt = [.7, .4];
  for (let i = 0; i < 2; i++) if (!(m._lk & (1 << i)) && m.hp < m.maxhp * lockAt[i]) {
    m._lk = (m._lk || 0) | (1 << i); const L = { type: 'lock', x: m.hx ?? m.x, y: m.hy ?? m.y, r: 6.5, col: '230,110,90', dur: 16 }; c2Tele(L); m._lock = L;
    bossSay(m, '문을 잠근다! 내 곁을 떠나지 못하리라!'); shake(8); sfx('boom');
    for (let k = 0; k < 2; k++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (canStand(x, y, true)) { const s = spawnMonster('c2guard', x, y, 19); s.aggro = true; s.hx = m.hx; s.hy = m.hy; } }
  }
  if (m._lock && time < m._lock.t0 + m._lock.dur && P.alive) { m._lkT = (m._lkT || 0) - dt;
    if (m._lkT <= 0 && dxy(P.x, P.y, m._lock.x, m._lock.y) > m._lock.r) { m._lkT = .5; hurtPlayer(m.dmg * .3, m); if (time > (m._lkF || 0)) { m._lkF = time + 2; floater(P.x, P.y, '잠긴 문의 저주 — 원 안으로!', '#ff8a6a', 13, 70); } } }
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y), ang = Math.atan2(P.y - m.y, P.x - m.x);
  // 열쇠 사슬: 멀리 있으면 사슬을 던져 끌어온다
  if (m.a2 <= 0 && d > 2.5 && d < 8) {
    m.a2 = 11; m._gcd = time + 1.8; c2Pose(m, true); bossSay(m, '열쇠여, 저 자를 이리로 끌어와라!');
    const f = c2Tele({ type: 'line', x: m.x, y: m.y, ang, len: Math.min(8, d + 1.5), w: .9, col: '255,150,110', dur: 1.1, chain: 1 });
    later(1.1, () => { if (!m.alive || !P.alive) return; sfx('dash');
      if (c2InLine(f, P.x, P.y)) { const a = Math.atan2(m.y - P.y, m.x - P.x); P._c2pull = { ang: a, left: Math.max(0, dxy(P.x, P.y, m.x, m.y) - 1.3), spd: 14, then: .7, chain: m }; hurtPlayer(m.dmg * .6, m); floater(P.x, P.y, '사슬에 끌려간다!', '#ffb08a', 14, 70); } });
    return;
  }
  // 돌진: 거리가 벌어지면 통로를 가로질러 들이받는다
  if (m.a3 <= 0 && d > 3.5) {
    m.a3 = 9; m._gcd = time + 1.8; c2Pose(m, false); bossSay(m, '길을 비켜라! 그대로 들이받는다!');
    const len = Math.min(9, d + 2); c2Tele({ type: 'line', x: m.x, y: m.y, ang, len, w: 1.6, col: '230,110,90', dur: 1.2 });
    m._hold = time + 1.2; later(1.2, () => { if (m.alive) { m._dash = { ang, left: len, hit: 0 }; sfx('dash'); bTele({ type: 'line', x: m.x, y: m.y, ang, len, w: 1.6, dur: len / 13 }); } });
    return;
  }
  // 내려찍기: 앞쪽 부채꼴을 망치로 찍는다
  if (m.a1 <= 0 && d < 4) {
    m.a1 = 5.5; m._gcd = time + 1.8; c2Pose(m, false); bossSay(m, '내 앞에 서지 마라! 망치가 내려간다!');
    const f = c2Tele({ type: 'cone', x: m.x, y: m.y, ang, half: .62, r: 3.4, col: '230,110,90', dur: 1.2 }); m._hold = time + 1.3;
    later(1.2, () => { if (!m.alive) return; shake(9); for (let k = 1; k <= 3; k++) fx('fx_explosion', f.x + Math.cos(f.ang) * k, f.y + Math.sin(f.ang) * k, { z: 10, size: 110, cap: 20 });
      if (P.alive && c2InCone(f, P.x, P.y)) { hurtPlayer(m.dmg * 1.6, m); P._c2pull = { ang: f.ang, left: 1.5, spd: 10 }; } });
  }
}


// ---------- 공용: 날아가는 족쇄 · 피웅덩이 ----------
const C2P = [], C2POOL = [];
function c2Hit(m, mult, o) { if (!P.alive) return; if (typeof btEvade === 'function' && btEvade()) { floater(P.x, P.y, '회피', '#bfe6ff', 14, 64); return; } hurtPlayer(m.dmg * mult, m); if (o && o.push) { const a = Math.atan2(P.y - m.y, P.x - m.x); P._c2pull = { ang: a, left: o.push, spd: 10 }; } if (o && o.yank) { const a = Math.atan2(m.y - P.y, m.x - P.x); P._c2pull = { ang: a, left: o.yank, spd: 12 }; } if (o && o.root) c2Root(o.root, o.msg); }
function c2Tick2(dt) {
  for (let i = C2P.length - 1; i >= 0; i--) { const q = C2P[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.life <= 0 || blockedAt(q.x, q.y)) { C2P.splice(i, 1); continue; }
    if (P.alive && dxy(q.x, q.y, P.x, P.y) < .7) { C2P.splice(i, 1); c2Hit(q.m, q.mult, { root: q.root, msg: q.msg }); fx('fx_dust', P.x, P.y, { z: 10, size: 90, cap: 20 }); } }
  for (let i = C2POOL.length - 1; i >= 0; i--) { const q = C2POOL[i]; if (time > q.t0 + q.dur) { C2POOL.splice(i, 1); continue; }
    q.k = (q.k || 0) - dt; if (q.k <= 0 && P.alive && dxy(q.x, q.y, P.x, P.y) < q.r) { q.k = .5; if (q.m) hurtPlayer(q.m.dmg * .28, q.m); } }
}

// ---------- 하솝 (제물 감독관) ----------
function hasobSkills(m, dt) {
  const low = m.hp < m.maxhp * .4, sp = low ? 1.4 : 1;
  if (low && !m.raged) { m.raged = 1; bossSay(m, '쉬지 마라! 더 빨리, 더 빨리! (채찍질이 빨라진다)'); shake(8); }
  m.h1 = (m.h1 ?? 2.5) - dt * sp; m.h2 = (m.h2 ?? 6) - dt * sp; m.h3 = (m.h3 ?? 4) - dt * sp; m.h4 = (m.h4 ?? 12) - dt;
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y), ang = Math.atan2(P.y - m.y, P.x - m.x);
  if (m.h3 <= 0 && d < 2.4) {   // 짓밟기: 바짝 붙은 적을 밀어낸다
    m.h3 = 7; m._gcd = time + 1.8; c2Pose(m, false); m._hold = time + 1.1; bossSay(m, '감독관 곁에 다가오지 마라! 쓸어버린다!'); bTele({ type: 'circle', x: m.x, y: m.y, r: 2.6, dur: 1 });
    later(1, () => { if (!m.alive) return; shake(8); fx('fx_dust', m.x, m.y, { z: 6, size: 230, cap: 20 }); ring(m.x, m.y, 2.6, 'rgba(200,150,110,.8)', .35, 5);
      if (P.alive && dxy(P.x, P.y, m.x, m.y) < 2.6) c2Hit(m, 1.5, { push: 2.2 }); });
    return; }
  if (m.h1 <= 0 && d < 6) {   // 채찍: 앞으로 길게 후려쳐 끌어당긴다
    m.h1 = 5.5; m._gcd = time + 1.8; c2Pose(m, true); m._hold = time + 1.1; bossSay(m, '물러서라! 가죽 끈이 길게 뻗어 간다!');
    const f = { x: m.x, y: m.y, ang, len: 6, w: 1.1 }; bTele({ type: 'line', x: m.x, y: m.y, ang, len: 6, w: 1.1, dur: 1 });
    later(1, () => { if (!m.alive) return; sfx('hit'); for (let k = 1; k <= 5; k++) later(k * .03, () => fx('fx_dust', f.x + Math.cos(ang) * k * 1.1, f.y + Math.sin(ang) * k * 1.1, { z: 30, size: 60, cap: 20 }));
      if (P.alive && c2InLine(f, P.x, P.y)) c2Hit(m, 1.4, { yank: Math.max(0, dxy(P.x, P.y, m.x, m.y) - 1.4) }); });
    return; }
  if (m.h2 <= 0 && d > 2.5 && d < 9) {   // 족쇄 던지기: 맞으면 잠시 묶인다
    m.h2 = 10; m._gcd = time + 1.8; c2Pose(m, false); bossSay(m, '쇳덩이를 던진다! 맞으면 꼼짝도 못 할 게다!'); bTele({ type: 'line', x: m.x, y: m.y, ang, len: Math.min(10, d + 1), w: .7, dur: .7 });
    later(.7, () => { if (!m.alive || !P.alive) return; const a = Math.atan2(P.y - m.y, P.x - m.x); sfx('shoot');
      C2P.push({ m, x: m.x + Math.cos(a) * .8, y: m.y + Math.sin(a) * .8, vx: Math.cos(a) * 7.5, vy: Math.sin(a) * 7.5, life: 1.4, mult: .8, root: 1.4, msg: '족쇄에 묶였다!', kind: 'chain' }); });
    return; }
  if (m.h4 <= 0) {   // 노예 몰이
    m.h4 = 16; m._gcd = time + 1.8; bossSay(m, '일꾼들아, 저 녀석을 막아라!');
    for (let k = 0; k < 4; k++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (canStand(x, y, true)) { const s = spawnMonster(k === 3 ? 'c2run' : 'c2work', x, y, 17); s.aggro = true; s.hx = m.hx; s.hy = m.hy; fx('fx_dust', x, y, { z: 6, size: 110, cap: 20 }); } }
  }
}

// ---------- 메렘 (피의 우물 사제) ----------
function meremSkills(m, dt) {
  const low = m.hp < m.maxhp * .4, sp = low ? 1.35 : 1;
  if (low && !m.raged) { m.raged = 1; bossSay(m, '우물이 마르지 않게… 내 피라도 부으리라! (더 자주 피를 뿌린다)'); shake(8); }
  // 피 들이켜기 중: 크게 맞으면 끊긴다
  if (m._heal) { const H = m._heal; m._hold = time + .3;
    if (H.taken > m.maxhp * .035) { m._heal = null; bossSay(m, '크윽… 피가 흩어졌다! (치유가 끊겼다)'); shake(5); return; }
    const amt = m.maxhp * .09 * dt / 2.5; m.hp = Math.min(m.maxhp, m.hp + amt); if (rnd() < dt * 6) fx('fx_dark', m.x + (rnd() - .5), m.y + (rnd() - .5), { z: 30, size: 70, cap: 20 });
    if (time > H.t0 + 2.5) { m._heal = null; floater(m.x, m.y, '+' + Math.round(m.maxhp * .09), '#7dff8a', 16, 120); } return; }
  m.w1 = (m.w1 ?? 2.5) - dt * sp; m.w2 = (m.w2 ?? 14) - dt; m.w3 = (m.w3 ?? 6) - dt * sp; m.w4 = (m.w4 ?? 11) - dt;
  if (!P.alive || time < (m._gcd || 0)) return;
  if (m.w2 <= 0 && m.hp < m.maxhp * .75) {   // 피 들이켜기
    m.w2 = 18; m._gcd = time + 3; c2Pose(m, true); bossSay(m, '우물아, 내 상처에 피를 부어라! (세게 때리면 끊을 수 있다)');
    m._heal = { t0: time, taken: 0 }; return; }
  if (m.w1 <= 0) {   // 피 국자: 던진 자리에 피웅덩이
    m.w1 = 6; m._gcd = time + 1.8; c2Pose(m, true); bossSay(m, '피의 국자를 받아라! 떨어진 자리마다 피웅덩이가 끓는다!');
    const spots = [[P.x, P.y]]; for (let k = 0; k < (low ? 4 : 2); k++) { const a = rnd() * TAU, r = 1.6 + rnd() * 1.6; spots.push([P.x + Math.cos(a) * r, P.y + Math.sin(a) * r]); }
    spots.forEach(([x, y], k) => bTele({ type: 'circle', x, y, r: 1.2, dur: 1 + k * .12 }));
    spots.forEach(([x, y], k) => later(1 + k * .12, () => { if (!m.alive) return; fx('fx_smoke', x, y, { z: 10, size: 120, cap: 20 }); sfx('hit');
      if (P.alive && dxy(P.x, P.y, x, y) < 1.2) hurtPlayer(m.dmg * 1.1, m); C2POOL.push({ m, x, y, r: 1.25, t0: time, dur: 6 }); }));
    return; }
  if (m.w3 <= 0) {   // 핏물 파도
    m.w3 = 9; m._gcd = time + 1.8; c2Pose(m, false); bossSay(m, '핏물이 차오른다… 내게서 사방으로 넘쳐흐른다!'); bTele({ type: 'circle', x: m.x, y: m.y, r: 8, dur: .6 }); m._hold = time + .6;
    for (let k = 0; k < 3; k++) later(.6 + k * .5, () => { if (m.alive) { hazards.push({ x: m.x, y: m.y, r: .6, spd: 5, max: 8, dmg: m.dmg * .7, hit: false }); shake(4); } });
    return; }
  if (m.w4 <= 0) {
    m.w4 = 15; m._gcd = time + 1.8; bossSay(m, '형제들이여, 우물에 피를 길어 오라!');
    for (let k = 0; k < 3; k++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (canStand(x, y, true)) { const s = spawnMonster(k ? 'c2cult' : 'c2priest', x, y, 18); s.aggro = true; s.hx = m.hx; s.hy = m.hy; } }
  }
}

// ---------- 광기의 족장 아자르 (2장 마지막 보스) ----------
function azarSkills(m, dt) {
  const low = m.hp < m.maxhp * .4, sp = low ? 1.4 : 1;
  if (low && !m.raged) { m.raged = 1; m._pose = 'rage'; m._poseT = time; bossSay(m, '비가 온다… 이번엔 정말 온다! 피를, 더 많은 피를! (더 사납게 날뛴다)'); shake(12); sfx('boom'); }
  if (m._spin) { const S = m._spin; m._hold = 0;
    if (time > S.until) { m._spin = null; return; }
    S.k = (S.k || 0) - dt; if (S.k <= 0) { S.k = .35; c2Pose(m, true); bTele({ type: 'circle', x: m.x, y: m.y, r: 2.3, dur: .3, full: 1 }); ring(m.x, m.y, 2.3, 'rgba(255,140,90,.7)', .25, 4); if (P.alive && dxy(P.x, P.y, m.x, m.y) < 2.3) c2Hit(m, .55); }
    if (P.alive) moveEntity(m, Math.cos(Math.atan2(P.y - m.y, P.x - m.x)) * 1.6 * dt, Math.sin(Math.atan2(P.y - m.y, P.x - m.x)) * 1.6 * dt, true);
    return; }
  m.z1 = (m.z1 ?? 3) - dt * sp; m.z2 = (m.z2 ?? 6) - dt * sp; m.z3 = (m.z3 ?? 10) - dt * sp; m.z4 = (m.z4 ?? 14) - dt;
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y);
  if (m.z1 <= 0 && d > 2.2 && d < 9) {   // 피의 도약: 플레이어가 서 있던 자리로 뛰어내린다
    m.z1 = 7; m._gcd = time + 2; c2Pose(m, false); m._hold = time + 1.2; const tx = P.x, ty = P.y; bossSay(m, '어머니 땅이여, 저 제물이 선 자리를 짓눌러라!'); bTele({ type: 'circle', x: tx, y: ty, r: 2.1, dur: 1.1 }); if (d > 2.2) bTele({ type: 'line', x: m.x, y: m.y, ang: Math.atan2(ty - m.y, tx - m.x), len: d - 1, w: .9, dur: 1.1 });
    later(1.1, () => { if (!m.alive) return; if (canStand(tx, ty, true)) { m.x = tx; m.y = ty; } m.lunge = .3; fx('fx_dust', m.x, m.y, { z: 6, size: 260, cap: 20 }); fx('fx_explosion', m.x, m.y, { z: 10, size: 150, cap: 20 }); shake(10); sfx('boom');
      if (P.alive && dxy(P.x, P.y, m.x, m.y) < 2.1) c2Hit(m, 1.7, { push: 2 });
      if (low) for (let k = 0; k < 2; k++) later(.3 + k * .4, () => { if (m.alive) hazards.push({ x: m.x, y: m.y, r: .6, spd: 5.5, max: 7, dmg: m.dmg * .6, hit: false }); }); });
    return; }
  if (m.z2 <= 0 && d < 4.5) {   // 코페시 회오리
    m.z2 = 9; m._gcd = time + 3; bossSay(m, '피의 춤이다! 내 칼날 곁에서 갈가리 찢겨라!'); m._hold = time + .7; bTele({ type: 'circle', x: m.x, y: m.y, r: 2.3, dur: .7 });
    later(.7, () => { if (m.alive) m._spin = { until: time + 2.2 }; }); return; }
  if (m.z3 <= 0) {   // 피의 비: 서 있는 곳을 쫓아 터진다
    m.z3 = 13; m._gcd = time + 3; m._pose = 'cry'; m._poseT = time; bossSay(m, '하늘이여, 비 대신 피를 내려라! 멈춰 선 자리마다 터진다!');
    for (let w = 0; w < (low ? 6 : 5); w++) later(.4 + w * .5, () => { if (!m.alive || !P.alive) return; const px = P.x, py = P.y; bTele({ type: 'circle', x: px, y: py, r: 2.3, dur: .75 });
      later(.75, () => { if (!m.alive) return; for (let k = 0; k < 3; k++) { const a = rnd() * TAU, r = k ? .8 + rnd() * 1.4 : 0, x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
        fx('fx_explosion', x, y, { z: 20, size: 120, cap: 20 }); if (P.alive && dxy(P.x, P.y, x, y) < 1) hurtPlayer(m.dmg * .9, m); } shake(4); }); });
    return; }
  if (m.z4 <= 0) {
    m.z4 = 16; m._gcd = time + 2; m._pose = 'cry'; m._poseT = time; bossSay(m, '제물들아, 일어나 춤춰라! 족장을 지켜라!');
    for (let k = 0; k < 4; k++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (canStand(x, y, true)) { const s = spawnMonster(['c2bone', 'c2guard', 'c2arch', 'c2zeal'][k], x, y, 22); s.aggro = true; s.hx = m.hx; s.hy = m.hy; } }
  }
}

// 보스 기술 연결: 시몬·아론은 공용 기술 대신 자기 기술을 쓴다
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    if (C2T_Z !== zoneId) { C2T.length = 0; C2T_Z = zoneId; P._c2root = null; P._c2pull = null; }
    if (m.def.sb === 'c2grave') return simonSkills(m, dt);
    if (m.def.sb === 'c2gate') return aaronSkills(m, dt);
    if (m.def.sb === 'c2fang') return hasobSkills(m, dt);
    if (m.def.sb === 'c2well') return meremSkills(m, dt);
    if (m.def.sb === 'c2azar') return azarSkills(m, dt);
    return sb.apply(this, arguments); }; }
// 경고 중이거나 돌진 중에는 제자리에 서서 기술을 마친다
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    if ((m._hold && time < m._hold) || m._dash) { if (m.def.sb) storyBossAbilities(m, dt); return; }
    return um.apply(this, arguments); }; }
// 뼈 방패: 불러낸 망자가 살아 있으면 시몬이 받는 피해 65% 감소
{ const dm = dmgMonster; dmgMonster = function (m, base, o) {
    if (m && m._heal) m._heal.taken += base;
    if (m && m._bsh && m._bsh.some(s => s.alive)) { base *= .35; if (rnd() < .25) floater(m.x, m.y, '뼈 방패', '#e8dcc0', 12, 120); }
    return dm.call(this, m, base, o); }; }
// 매 화면: 묶기·끌려가기 처리 + 바닥 경고 그리기
{ const bg = btGround; btGround = function (c) {
    bg.apply(this, arguments);
    if (C2T_Z !== zoneId) { C2T.length = 0; C2P.length = 0; C2POOL.length = 0; C2T_Z = zoneId; P._c2root = null; P._c2pull = null; }
    { const now = time, dt2 = Math.min(.05, now - (C2T._tl ?? now)); C2T._tl = now; if (!paused()) c2Tick2(dt2); }
    for (const q of C2POOL) { const el = time - q.t0, a = Math.min(1, el / .3) * Math.min(1, (q.t0 + q.dur - time) / .6);
      c.fillStyle = `rgba(95,8,14,${.55 * a})`; isoRing(c, q.x, q.y, q.r); c.fill(); c.fillStyle = `rgba(160,20,30,${.35 * a})`; isoRing(c, q.x, q.y, q.r * (.6 + .08 * Math.sin(time * 4 + q.x))); c.fill(); }
    for (const q of C2P) { const X = isoX(q.x, q.y), Y = isoY(q.x, q.y) - 34; c.fillStyle = '#3a3a40'; c.strokeStyle = '#a9a9b2'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, 7, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.arc(X - q.vx * 2, Y - q.vy * 1, 4, 0, TAU); c.stroke(); c.beginPath(); c.arc(X - q.vx * 3.6, Y - q.vy * 1.8, 3, 0, TAU); c.stroke(); }
    if (P._c2pull && P.alive) { const L = P._c2pull, now = time, dt = Math.min(.05, now - (L.tl ?? now)); L.tl = now; const st = Math.min(L.left, L.spd * dt);
      if (st > 0 && moveEntity(P, Math.cos(L.ang) * st, Math.sin(L.ang) * st)) L.left -= st; else L.left = 0;
      if (L.chain && L.chain.alive) { c.strokeStyle = 'rgba(190,190,200,.9)'; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(isoX(L.chain.x, L.chain.y), isoY(L.chain.x, L.chain.y) - 40); c.lineTo(isoX(P.x, P.y), isoY(P.x, P.y) - 30); c.stroke(); c.setLineDash([]); }
      if (L.left <= 0) { const t = L.then; P._c2pull = null; if (t) c2Root(t, '붙잡혔다!'); } }
    else P._c2pull = null;
    if (P._c2root) { if (time > P._c2root.until || !P.alive) P._c2root = null; else { P.x = P._c2root.x; P.y = P._c2root.y;
      const k = (time * 3) % 1; c.strokeStyle = `rgba(220,200,255,${.8 - k * .6})`; c.lineWidth = 2; isoRing(c, P.x, P.y, .5 + k * .4); c.stroke(); } }
    for (let i = C2T.length - 1; i >= 0; i--) { const f = C2T[i], el = time - f.t0; if (el > f.dur) { C2T.splice(i, 1); continue; }
      if (!BOSS_TELE && f.type !== 'lock') continue;   // 잠긴 문 경계만 남긴다
      const pr = f.full ? 1 : Math.min(1, el / f.dur), a = Math.min(1, el / .12) * (f.type === 'lock' ? Math.min(1, (f.dur - el) / .5) : 1), col = TELE_RED;
      if (f.type === 'cone') { const poly = rr => { c.beginPath(); c.moveTo(isoX(f.x, f.y), isoY(f.x, f.y)); for (let s = 0; s <= 18; s++) { const an = f.ang - f.half + 2 * f.half * s / 18; c.lineTo(isoX(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), isoY(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr)); } c.closePath(); };
        poly(f.r); c.fillStyle = `rgba(${col},${.2 * a})`; c.fill(); c.strokeStyle = `rgba(${col},${.75 * a})`; c.lineWidth = 2; c.stroke(); poly(f.r * pr); c.fillStyle = `rgba(${col},${.36 * a})`; c.fill(); }
      else if (f.type === 'line') { const nx = -Math.sin(f.ang) * f.w / 2, ny = Math.cos(f.ang) * f.w / 2;
        const quad = L => { const ex = f.x + Math.cos(f.ang) * L, ey = f.y + Math.sin(f.ang) * L, pts = [[f.x + nx, f.y + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [f.x - nx, f.y - ny]]; c.beginPath(); pts.forEach(([px, py], j) => j ? c.lineTo(isoX(px, py), isoY(px, py)) : c.moveTo(isoX(px, py), isoY(px, py))); c.closePath(); };
        quad(f.len); c.fillStyle = `rgba(${col},${.2 * a})`; c.fill(); c.strokeStyle = `rgba(${col},${.75 * a})`; c.lineWidth = 2; if (f.chain) c.setLineDash([7, 5]); c.stroke(); c.setLineDash([]);
        quad(f.len * pr); c.fillStyle = `rgba(${col},${.36 * a})`; c.fill(); }
      else if (f.type === 'circle') { c.fillStyle = `rgba(${col},${.2 * a})`; isoRing(c, f.x, f.y, f.r); c.fill(); c.strokeStyle = `rgba(${col},${.75 * a})`; c.lineWidth = 2.5; isoRing(c, f.x, f.y, f.r); c.stroke();
        c.fillStyle = `rgba(${col},${.36 * a})`; isoRing(c, f.x, f.y, f.r * pr); c.fill(); }
      else if (f.type === 'lock') { c.strokeStyle = `rgba(${f.col},${.75 * a})`; c.lineWidth = 4; c.setLineDash([10, 8]); c.lineDashOffset = -time * 30; isoRing(c, f.x, f.y, f.r); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; }
    }
  }; }
