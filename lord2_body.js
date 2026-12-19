/* ===== 2장 새 던전의 주인 둘 (Ludo 3D 모델, 무기는 따로 만들어 손에 쥐여 줌) =====
   말라붙은 지하 저수조(c2d5): 말라붙은 수문장 게델 — 열쇠 모양 철퇴
     수문 내려찍기(앞쪽 부채꼴) · 마른 진흙 짓밟기(밀어내기) · 물길 돌진(직선) · 말라 죽은 일꾼 부르기
   광신도 납골 미궁(c2d6): 제물을 세는 서기관 셰바 — 향로 지팡이 + 돌 석판 (멀리서 싸우는 마법사)
     석판 던지기(직선) · 석판 떨어뜨리기(하늘에서) · 향로 불길(불덩이 부채) · 불기둥 · 불꽃 고리(밀어내기) · 모자란 제물 부르기
   바닥 경고 표시 없음: 기술마다 보스 대사(자막)로 알린다.                                                 */
(function () {
  const base = (k, o) => Object.assign({}, MT[k], { boss: true, elite: true, deadT: 2 }, o);
  MT.c2mbV = base('zom3', { name: '말라붙은 수문장 게델', hp: 70000, dmg: 188, spd: 1.2, range: 1.7, cd: 1.25, xp: 1300, r: .9, h: 170, sb: 'c2keep' });
  MT.c2mbC = base('skl2', { name: '제물을 세는 서기관 셰바', hp: 74000, dmg: 196, spd: 1.15, range: 6, cd: 1.6, xp: 1450, r: .85, h: 168, sb: 'c2scribe', ranged: true, pcol: '#ff8a3a' });
  Object.assign(STORY_BOSS, {
    c2keep: { col: '120,170,190', fx: 'fx_dust', strike: '수문은 열리지 않는다!', wave: '물이 없다… 물이 없다!', call: '말라 죽은 일꾼들아, 수문을 지켜라!', adds: ['c2work', 'c2run'], lv: 21, rage: '물이… 한 방울도 없다! 다 말라 버려라! (더 사납게 날뛴다)' },
    c2scribe: { col: '255,140,60', fx: 'fx_flame', strike: '네 이름도 명부에 적는다!', wave: '하나, 둘, 셋…', call: '모자란 제물은 뼈로 채운다!', adds: ['c2bone', 'c2cult'], lv: 23, rage: '숫자가 맞지 않는다! 네가 마지막 제물이다! (손이 빨라진다)' }
  });
  Object.assign(C1X_LORD, {
    c2d5: { type: 'c2mbV', x: 64, y: 58, lv: 22 },
    c2d6: { type: 'c2mbC', x: 64, y: 67, lv: 24 }
  });
  SK_SPR.vk = 1; SK_SPR.vs = 1;
  const look = (id, spr, o) => { const d = MT[id]; d.spr = spr; delete d.tint; Object.assign(d, o); };
  look('c2mbV', 'vk', { scale: 1.9, h: 176, r: .9 });
  look('c2mbC', 'vs', { scale: 1.85, h: 172, r: .85 });
})();

const L2_ADD = (m, types, n, lv) => { for (let k = 0; k < n; k++) for (let t = 0; t < 10; t++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 2.8, y = m.y + Math.sin(a) * 2.8; if (!canStand(x, y, true)) continue;
  const s = spawnMonster(types[k % types.length], x, y, lv); s.aggro = true; s.hx = m.hx; s.hy = m.hy; fx('fx_dust', x, y, { z: 6, size: 110, cap: 20 }); break; } };
const l2Rage = (m, at) => { if (!m.raged && m.hp < m.maxhp * at) { m.raged = 1; shake(9); sfx('boom'); } return !!m.raged; };   // 대사는 bossline이 STORY_BOSS.rage로 말한다

// ---------- 말라붙은 수문장 게델 ----------
function gedelSkills(m, dt) {
  const low = l2Rage(m, .4), sp = low ? 1.4 : 1;
  m.g1 = (m.g1 ?? 2.5) - dt * sp; m.g2 = (m.g2 ?? 5) - dt * sp; m.g3 = (m.g3 ?? 7) - dt * sp; m.g4 = (m.g4 ?? 14) - dt;
  if (m._dash) { const D = m._dash, st = Math.min(D.left, 12 * dt);
    if (!moveEntity(m, Math.cos(D.ang) * st, Math.sin(D.ang) * st, true)) D.left = 0; else D.left -= st;
    if (!D.hit && P.alive && dxy(m.x, m.y, P.x, P.y) < 1.25) { D.hit = 1; c2Hit(m, 1.3, { push: 1.8 }); shake(6); }
    if ((D.dust = (D.dust || 0) - dt) <= 0) { D.dust = .08; fx('fx_dust', m.x, m.y, { z: 4, size: 90, cap: 20 }); }
    if (D.left <= 0) { m._dash = null; shake(5); fx('fx_dust', m.x, m.y, { z: 10, size: 160, cap: 20 }); }
    return; }
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y), ang = Math.atan2(P.y - m.y, P.x - m.x);
  if (m.g2 <= 0 && d < 2.6) {   // 마른 진흙 짓밟기: 붙은 적을 밀어낸다
    m.g2 = 7; m._gcd = time + 1.6; c2Pose(m, false); m._hold = time + 1; bossSay(m, '물러서라! 이 수문 곁에는 아무도 못 선다!'); bTele({ type: 'circle', x: m.x, y: m.y, r: 2.7, dur: 1 });
    later(1, () => { if (!m.alive) return; shake(8); fx('fx_dust', m.x, m.y, { z: 6, size: 240, cap: 20 }); ring(m.x, m.y, 2.7, 'rgba(170,150,120,.85)', .35, 5);
      if (P.alive && dxy(P.x, P.y, m.x, m.y) < 2.7) c2Hit(m, 1.4, { push: 2.4 }); });
    return; }
  if (m.g3 <= 0 && d > 3.5 && d < 11) {   // 물길 돌진: 마른 물길을 따라 일직선으로
    m.g3 = 9; m._gcd = time + 2; c2Pose(m, false); bossSay(m, '마른 물길을 따라 쓸어버린다! 옆으로 비켜라!');
    const len = Math.min(10, d + 2); m._hold = time + 1.2; bTele({ type: 'line', x: m.x, y: m.y, ang, len, w: 1.6, dur: 1.2 }); later(1.2, () => { if (m.alive) bTele({ type: 'line', x: m.x, y: m.y, ang, len, w: 1.6, dur: len / 12 }); if (m.alive) { m._dash = { ang, left: len, hit: 0 }; sfx('dash'); } });
    return; }
  if (m.g1 <= 0 && d < 4.2) {   // 수문 내려찍기: 앞쪽 부채꼴
    m.g1 = 5; m._gcd = time + 1.6; c2Pose(m, false); m._hold = time + 1.1; bossSay(m, '수문이 닫힌다! 내 앞에 서 있지 마라!');
    const f = { x: m.x, y: m.y, ang, r: 4.2, half: .75 }; bTele({ type: 'cone', x: m.x, y: m.y, ang, r: 4.2, half: .75, dur: 1.1 });
    later(1.1, () => { if (!m.alive) return; shake(9); sfx('boom');
      for (let k = -2; k <= 2; k++) { const a = ang + k * .32; fx('fx_dust', m.x + Math.cos(a) * 2.6, m.y + Math.sin(a) * 2.6, { z: 8, size: 140, cap: 20 }); }
      if (P.alive && c2InCone(f, P.x, P.y)) c2Hit(m, 1.7); });
    return; }
  if (m.g4 <= 0) { m.g4 = low ? 13 : 17; m._gcd = time + 1.6; bossSay(m, STORY_BOSS.c2keep.call); L2_ADD(m, ['c2work', 'c2run', 'c2work'], low ? 4 : 3, 21); }
}

// ---------- 제물을 세는 서기관 셰바 (돌 석판을 던지고 떨어뜨리고, 향로의 불을 쓰는 마법사) ----------
const L2S = [], L2CR = [];   // 석판들 · 바닥에 남은 금
const L2IMG = new Image(); setTimeout(() => { L2IMG.src = 'art/c2_slab.webp'; }, 1500);   // 석판 3D 렌더 8방향 (144×184 칸)
function l2Slab(o) { o.g = { x: o.x, y: o.y, t: 0, dur: 1e9, l2: o }; o.ps = []; GHOSTS.push(o.g); L2S.push(o); return o; }
function l2Chips(s, n, sp) {   // 돌 조각: 위로 튀었다가 떨어져 구른다
  for (let k = 0; k < n; k++) { const a = rnd() * TAU, v = sp * (.4 + rnd() * .8);
    s.ps.push({ x: s.x, y: s.y, z: 8 + rnd() * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 60 + rnd() * 140, r: rnd() * TAU, vr: (rnd() - .5) * 18, sz: 1.5 + rnd() * 3.5, sh: ['#8e9ba6', '#6d7882', '#5a636c', '#8a7a64', '#6e5f4c'][Math.floor(rnd() * 5)], t: 0 }); } }
function l2Land(s, big) {
  s.k = 'land'; s.t = 0; s.z = 0; s.tilt = (rnd() - .5) * .5; s.sink = big ? 14 : 8;
  fx('fx_dust', s.x, s.y, { z: 6, size: big ? 230 : 140, cap: 20 }); l2Chips(s, big ? 22 : 12, big ? 2.6 : 1.8);
  L2CR.push({ x: s.x, y: s.y, t: 0, r: big ? 1.5 : 1, seed: rnd() * 1000 });
  sfx(big ? 'boom' : 'hit'); shake(big ? 7 : 3);
}
function l2SlabTick(dt) {
  for (let i = L2CR.length - 1; i >= 0; i--) if ((L2CR[i].t += dt) > 4) L2CR.splice(i, 1);
  for (let i = L2S.length - 1; i >= 0; i--) { const s = L2S[i]; s.t = (s.t || 0) + dt;
    for (let k = s.ps.length - 1; k >= 0; k--) { const p = s.ps[k]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 520 * dt; p.z += p.vz * dt; p.r += p.vr * dt;
      if (p.z <= 0) { p.z = 0; p.vz *= -.3; p.vx *= .6; p.vy *= .6; p.vr *= .5; } if (p.t > 1.6) s.ps.splice(k, 1); }
    if (s.k === 'fly') { const st = s.spd * dt; s.x += Math.cos(s.ang) * st; s.y += Math.sin(s.ang) * st; s.left -= st; s.spin += dt * 16;
      const f = 1 - s.left / s.len; s.z = 40 + Math.sin(Math.min(1, f) * Math.PI) * 26 - f * 30;
      if (!s.hit && P.alive && dxy(s.x, s.y, P.x, P.y) < 1.05) { s.hit = 1; if (s.m) c2Hit(s.m, 1.5, { push: 1.6 }); l2Chips(s, 10, 2); sfx('hit'); shake(4); }
      if (s.left <= 0 || !canStand(s.x, s.y, true)) l2Land(s, false); }
    else if (s.k === 'fall') { const u = Math.min(1, s.t / s.dur); s.z = s.z0 * (1 - u * u); s.spin += dt * 9;
      if (u >= 1) { l2Land(s, true); ring(s.x, s.y, 1.5, 'rgba(190,175,150,.55)', .35, 3);
        if (P.alive && dxy(s.x, s.y, P.x, P.y) < 1.4 && s.m) c2Hit(s.m, 1.8); } }
    else if (s.k === 'land' && s.t > 2.6 && !s.crum) { s.crum = 1; l2Chips(s, 16, 1.2); fx('fx_dust', s.x, s.y, { z: 10, size: 90, cap: 20 }); }
    if (s.k === 'land' && s.t > 3.4 && !s.ps.length) { s.g.t = s.g.dur; L2S.splice(i, 1); continue; }
    s.g.x = s.x; s.g.y = s.y; }
}
// 그리기: 날아가는·떨어지는 석판은 8방향 렌더를 돌려 가며 회전, 박힌 석판은 땅에 반쯤 묻혀 기울어진다
function l2DrawSlab(c, s) {
  const X = isoX(s.x, s.y), Y = isoY(s.x, s.y), FW = 144, FH = 184, sc = s.k === 'fall' ? .36 : .3;
  for (const p of s.ps) { const px = isoX(p.x, p.y), py = isoY(p.x, p.y) - p.z, a = Math.min(1, (1.6 - p.t) / .4);
    c.save(); c.globalAlpha = a; c.translate(px, py); c.rotate(p.r); c.fillStyle = p.sh; c.beginPath(); c.moveTo(-p.sz, -p.sz * .6); c.lineTo(p.sz * .8, -p.sz * .8); c.lineTo(p.sz, p.sz * .5); c.lineTo(-p.sz * .4, p.sz); c.closePath(); c.fill();
    c.fillStyle = 'rgba(20,16,12,.45)'; c.beginPath(); c.moveTo(-p.sz * .4, p.sz); c.lineTo(p.sz, p.sz * .5); c.lineTo(p.sz * .3, p.sz * .1); c.closePath(); c.fill(); c.restore(); }
  if (s.k === 'land' && s.crum) return;
  if (!L2IMG.complete || !L2IMG.naturalWidth) return;
  const fr = s.k === 'land' ? s.face : Math.floor(s.spin) % 8;
  if (s.k !== 'land') s.face = (fr === 2 || fr === 6) ? 0 : fr;   // 옆면으로 박히지 않게
  const w = FW * sc, h = FH * sc, z = s.z || 0;
  c.save();
  if (s.k === 'land') {
    const a = Math.max(0, Math.min(1, (2.9 - s.t) / .3)); c.globalAlpha = a;
    c.translate(X, Y + 2); c.rotate(s.tilt);
    c.beginPath(); c.rect(-w, -h * 1.4, w * 2, h * 1.4 - s.sink * .2); c.clip();   // 아래쪽은 땅에 묻힘
    c.drawImage(L2IMG, fr * FW, 0, FW, FH, -w / 2, -h + s.sink, w, h);
  } else {
    const roll = s.k === 'fly' ? Math.sin(s.spin * .5) * .5 : Math.sin(s.t * 5) * .35;
    c.translate(X, Y - z - h * .5); c.rotate(roll);
    if (s.k === 'fly') { c.globalAlpha = .25; c.drawImage(L2IMG, fr * FW, 0, FW, FH, -w / 2 - Math.cos(s.ang) * 10, -h / 2, w, h); c.globalAlpha = 1; }
    c.drawImage(L2IMG, fr * FW, 0, FW, FH, -w / 2, -h / 2, w, h);
  }
  c.restore();
}
{ const dg = drawGhost; drawGhost = function (c, g) { if (g && g.l2) return l2DrawSlab(c, g.l2); return dg.apply(this, arguments); }; }
// 바닥: 떨어지는 석판의 그림자(높을수록 옅고 작게) · 박힌 자리의 금
{ const bg = btGround; btGround = function (c) { bg.apply(this, arguments);
    if (L2S._z !== zoneId) { for (const s of L2S) s.g.t = s.g.dur; L2S.length = 0; L2CR.length = 0; L2S._z = zoneId; }
    const now = time, dt = Math.min(.05, now - (L2S._tl ?? now)); L2S._tl = now; if (!paused()) l2SlabTick(dt);
    for (const s of L2S) if (s.k === 'fly' || s.k === 'fall') { const hz = Math.min(1, (s.z || 0) / 600), X = isoX(s.x, s.y), Y = isoY(s.x, s.y);
      c.fillStyle = `rgba(0,0,0,${.32 * (1 - hz * .8)})`; c.beginPath(); c.ellipse(X, Y, 15 * (1 - hz * .5), 7 * (1 - hz * .5), 0, 0, TAU); c.fill(); }
    for (const q of L2CR) { const X = isoX(q.x, q.y), Y = isoY(q.x, q.y), a = Math.min(1, (4 - q.t) / 1) * .7; let sd = q.seed;
      const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      c.save(); c.strokeStyle = `rgba(28,20,14,${a})`; c.lineCap = 'round';
      for (let k = 0; k < 7; k++) { let ang = k / 7 * TAU + R() * .6, x = X, y = Y, L = q.r * (14 + R() * 16); c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 3; j++) { ang += (R() - .5) * .7; x += Math.cos(ang) * L / 3; y += Math.sin(ang) * L / 6; c.lineTo(x, y); c.lineWidth = 1.4; } c.stroke(); }
      c.fillStyle = `rgba(40,30,22,${a * .5})`; c.beginPath(); c.ellipse(X, Y, 12 * q.r, 5 * q.r, 0, 0, TAU); c.fill(); c.restore(); }
  }; }

function shebaSkills(m, dt) {
  const low = l2Rage(m, .4), sp = low ? 1.35 : 1;
  m.e1 = (m.e1 ?? 2.5) - dt * sp; m.e2 = (m.e2 ?? 6) - dt * sp; m.e3 = (m.e3 ?? 4) - dt * sp; m.e5 = (m.e5 ?? 9) - dt * sp; m.e6 = (m.e6 ?? 0) - dt; m.e4 = (m.e4 ?? 15) - dt;
  if (!P.alive || time < (m._gcd || 0)) return;
  const d = dxy(m.x, m.y, P.x, P.y), ang = Math.atan2(P.y - m.y, P.x - m.x);
  if (d < 2.2 && m.e6 <= 0) {   // 불꽃 고리: 붙은 적을 불길로 밀어낸다
    m.e6 = low ? 7 : 9; m._gcd = time + 1.5; c2Pose(m, false); m._hold = time + .8; bTele({ type: 'circle', x: m.x, y: m.y, r: 2.6, dur: .8 }); bossSay(m, '가까이 오지 마라! 향로의 불꽃이 사방으로 터진다!');
    later(.8, () => { if (!m.alive) return; sfx('boom'); shake(5); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; fx('fx_flame', m.x + Math.cos(a) * 1.6, m.y + Math.sin(a) * 1.6, { z: 10, size: 90, cap: 20 }); }
      if (P.alive && dxy(P.x, P.y, m.x, m.y) < 2.6) c2Hit(m, 1.3, { push: 2.8 }); });
    return; }
  if (m.e1 <= 0 && d < 10) {   // 석판 던지기: 무거운 돌 석판이 일직선으로 날아온다
    m.e1 = low ? 4.5 : 6; m._gcd = time + 1.5; c2Pose(m, false); m._hold = time + .9; bossSay(m, low ? '석판 셋을 한꺼번에 던진다! 사이로 빠져나와라!' : '석판을 던진다! 날아오는 길에서 비켜라!');
    { const n = low ? 3 : 1; for (let k = 0; k < n; k++) bTele({ type: 'line', x: m.x, y: m.y, ang: ang + (k - (n - 1) / 2) * .38, len: 11, w: .9, dur: .9 }); }
    later(.9, () => { if (!m.alive) return; sfx('shoot'); const n = low ? 3 : 1;
      for (let k = 0; k < n; k++) { const a = ang + (k - (n - 1) / 2) * .38; l2Slab({ k: 'fly', m, x: m.x + Math.cos(a) * .8, y: m.y + Math.sin(a) * .8, z: 46, ang: a, spd: 8.5, left: 11, len: 11, spin: rnd() * 8 }); } });
    return; }
  if (m.e2 <= 0) {   // 석판 떨어뜨리기: 하늘에서 석판이 떨어진다
    m.e2 = low ? 7 : 9; m._gcd = time + 1.6; c2Pose(m, false); bossSay(m, '하늘에서 명부가 떨어진다! 머리 위를 조심해라!');
    const spots = [[P.x, P.y]]; for (let k = 0; k < (low ? 4 : 2); k++) { const a = rnd() * TAU, r = 1.8 + rnd() * 1.6; spots.push([P.x + Math.cos(a) * r, P.y + Math.sin(a) * r]); }
    spots.forEach(([x, y], k) => bTele({ type: 'circle', x, y, r: 1.2, dur: .35 + k * .12 + 1.25 }));
    spots.forEach(([x, y], k) => later(.35 + k * .12, () => { if (m.alive) l2Slab({ k: 'fall', m, x, y, z0: 560, z: 560, dur: 1.25, spin: rnd() * 8 }); }));
    return; }
  if (m.e3 <= 0 && d < 9) {   // 향로 불길: 불덩이를 부채꼴로 흩뿌린다
    m.e3 = 5.5; m._gcd = time + 1.6; c2Pose(m, false); m._hold = time + .8; bossSay(m, '향로에 불을 붙인다! 불덩이 사이로 빠져나와라!');
    const n = low ? 7 : 5; bTele({ type: 'cone', x: m.x, y: m.y, ang, r: 9, half: (n - 1) / 2 * .22 + .14, dur: .8 });
    later(.8, () => { if (!m.alive) return; sfx('shoot');
      for (let k = 0; k < n; k++) { const a = ang + (k - (n - 1) / 2) * .22; projs.push({ x: m.x + Math.cos(a) * .7, y: m.y + Math.sin(a) * .7, z: 44, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, dmg: m.dmg * .85, life: 2, color: '#ff7a30', hostile: true }); } });
    return; }
  if (m.e5 <= 0) {   // 불기둥: 선 자리에서 불기둥이 솟는다
    m.e5 = low ? 8 : 11; m._gcd = time + 1.6; c2Pose(m, false); bossSay(m, '네가 선 자리에서 불기둥이 솟는다! 멈추지 마라!');
    const x = P.x, y = P.y; bTele({ type: 'circle', x, y, r: 1.4, dur: 1.5 });
    later(.6, () => { if (m.alive) fx('fx_smoke', x, y, { z: 6, size: 70, cap: 20 }); });
    later(1.5, () => { if (!m.alive) return; sfx('boom'); shake(6); for (let k = 0; k < 3; k++) later(k * .08, () => fx('fx_flame', x, y, { z: 10 + k * 40, size: 150, cap: 20 }));
      if (P.alive && dxy(P.x, P.y, x, y) < 1.4) c2Hit(m, 1.7); });
    return; }
  if (m.e4 <= 0) { m.e4 = low ? 13 : 17; m._gcd = time + 1.6; bossSay(m, '하나, 둘, 셋… 모자란 제물은 뼈로 채운다!'); L2_ADD(m, ['c2bone', 'c2cult', 'c2priest'], low ? 4 : 3, 23); }
}

{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    if (m.def.sb === 'c2keep') return gedelSkills(m, dt);
    if (m.def.sb === 'c2scribe') return shebaSkills(m, dt);
    return sb.apply(this, arguments); }; }
// 쓰러뜨리면: 굴 주인의 보물 상자(공용) + 이야기 한 장
const L2_LORE = {
  c2mbV: { id: 'c2_gedel', xp: 2600, gold: 900, title: '수문장의 열쇠',
    txt: '<p>게델이 쓰러지자 거대한 열쇠가 바닥에 떨어진다. 열쇠 고리에 작은 나무패가 묶여 있다.</p><p class="lore">"물이 다시 차오르는 날 수문을 열어라. 그날까지 아무도 들이지 마라." — 아인샘 샘지기들의 명령</p><p>그는 물이 다 마른 뒤에도 그 명령을 지키고 있었다.</p>' },
  c2mbC: { id: 'c2_sheba', xp: 3000, gold: 1000, title: '제물 명부',
    txt: '<p>셰바의 석판이 둘로 쪼개진다. 빽빽이 새긴 이름들 맨 끝에 숫자 하나가 있다. 끝내 채우지 못한 숫자다.</p><p class="lore">"숫자가 다 차면 비가 온다." — 석판 머리에 새긴 글</p><p>이름 하나하나에 손톱으로 그은 줄이 있다. 셰바는 이름을 셌을 뿐, 한 번도 사람을 보지 않았다.</p>' }
};
{ const k0 = kill; kill = function (m) {
    k0.apply(this, arguments);
    const R = m && m.c1lord && L2_LORE[m.type]; if (!R) return;
    Q.c2x = Q.c2x || {}; const first = !Q.c2x[R.id]; Q.c2x[R.id] = 1; const fr = first ? 1 : .25;
    P.gold += Math.round(R.gold * fr); gainXp(Math.round(R.xp * fr));
    later(1.2, () => { floater(P.x, P.y, R.title, '#ffe08a', 16, 90); logMsg(`[던전] ${m.def.name}을(를) 쓰러뜨렸습니다 · 금화 ${Math.round(R.gold * fr)} · 경험치 ${Math.round(R.xp * fr)}`, 'gold');
      if (first) { DLG_MODE = 'npc'; showDialog(R.title, ZONE.name || '', R.txt, [{ label: '닫기', ghost: true, fn: closeDialog }]); } });
    persist(); }; }
