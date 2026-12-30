/* ===================== 드루이드 (mage form 1): 곰 · 발톱 / 대지 / 자연 정령 / 잔인 / 토글 / 버프 ===================== */
const DR = { on: () => !!P && P.cls === 'mage' && P.form === 1, tog: i => !!(P && P.cls === 'mage' && P.form === 1 && P.tog && P.tog['1:' + i] && skLv(1, i)), sum: [] };
const DRC = { claw: '255,236,190', earth: '196,150,92', leaf: '120,220,110', spirit: '150,255,170', red: '255,70,40', gold: '255,210,90', stone: '190,186,176', wood: '150,104,60' };
const drS = (x, y) => [isoX(x, y), isoY(x, y)];
function drHit(m, mult, o = {}) { if (!m || !m.alive) return 0; const r = dmgMonster(m, P.power * mult, Object.assign({ color: '#ffe6b0', nofx: true }, o)); if (m.flash > .06) m.flash = .06; try { drFx(o.fxk === 'gn_impact' || !o.fxk ? 'rk_fist' : o.fxk, m.x + (rnd() - .5) * .25, m.y + (rnd() - .5) * .25, { z: m.def.h * .5, size: 44 + mult * 16, alpha: .85, rot: rnd() * TAU, cap: 10 }); if (o.bleed || DR.tog(DR_IDX.bleed) && rnd() < .3) drBlood(m, .6); } catch (_) { } applyO(m, Object.assign({ kx: o.kx ?? P.x, ky: o.ky ?? P.y }, o)); if (o.bleed && m.alive) { applyO(m, { burn: P.power * o.bleed }); } return r; }
function drNear(x, y, r, skip) { return monsters.filter(m => m.alive && !(skip && skip.has(m)) && dxy(x, y, m.x, m.y) < r + m.def.r * .5).sort((p, q) => dxy(x, y, p.x, p.y) - dxy(x, y, q.x, q.y)); }
function drDust(x, y, n, col = '120,100,80', sp = 1) { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = (.3 + rnd() * 1.2) * sp; mgPuff({ x: x + Math.cos(an) * .2, y: y + Math.sin(an) * .2, z: 4 + rnd() * 8, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 10 + rnd() * 30, life: .7 + rnd() * .6, size: 9 + rnd() * 10, col, a: .3 }); } }
function drRocks(x, y, n, sp = 3, up = 140, col = '#8a7a66') { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = .6 + rnd() * sp; particle({ x, y, z: 6, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 60 + rnd() * up, grav: 420, life: .5 + rnd() * .4, size: 2.5 + rnd() * 3, color: rnd() < .5 ? col : '#5e5244' }); } }
function drMotes(x, y, z, rgb, n, sp = 1.6) { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = .3 + rnd() * sp; particle({ x, y, z: z + rnd() * 20, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 20 + rnd() * 60, grav: 0, life: .5 + rnd() * .6, size: 1.6 + rnd() * 2.4, color: `rgb(${rgb})`, glow: true }); } }
function drDustWave(x, y, R, rgb = '150,130,104', dur = .7) {   // a ring of dust rolling out over the ground: soft puffs, no drawn line
  const N = 26, ph = rnd() * TAU; pfx({ x, y, dur, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 2), al = (1 - k) * .55;
    for (let i = 0; i < N; i++) { const an = ph + i / N * TAU, rr = R * (.2 + .8 * e) * (.92 + .08 * Math.sin(i * 7.3)), [px, py] = drS(q.x + Math.cos(an) * rr, q.y + Math.sin(an) * rr), S = 18 + 26 * e, cy = py - 8 - 10 * e,
        g = c.createRadialGradient(px, cy, 0, px, cy, S); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(px - S, cy - S, S * 2, S * 2); } } }); }
function drShock(x, y, r, rgb, dur = .55, w = 6) {   // a thick shock ring that runs out along the ground, a thinner one behind it
  pfx({ x, y, r, dur, ground: 1, draw: (c, q) => { const k = q.t / q.dur, [X, Y] = drS(q.x, q.y); c.globalCompositeOperation = 'lighter';
    for (const [d, ww, al] of [[0, w, 1], [.12, w * .45, .7]]) { const kk = Math.max(0, k - d) / (1 - d); if (kk <= 0) continue; c.strokeStyle = `rgba(${rgb},${(1 - kk) * al})`; c.lineWidth = ww * (1 - kk * .6); mgEll(c, X, Y, q.r * (.15 + .85 * Math.sqrt(kk))); c.stroke(); } } });
}


/* ---------- impact kit: real effect images, hit-stop, shake, debris, marks left on the ground ---------- */
function drShake(a, t) { if (!OPT.shake) return; shakeA = Math.max(shakeA, a); shakeT = Math.max(shakeT, t); }
const drRot = (dx, dy) => Math.atan2((dx + dy) * .5, dx - dy);   // a world direction as an on-screen angle
function drFx(key, x, y, o) { try { fx(key, x, y, Object.assign({ quiet: true, silent: true }, o)); } catch (_) { } }
function drMark(x, y, sc = .35, dur = 6) { try { sgCrater(x, y, sc, dur); } catch (_) { } }
function drImpact(x, y, pow = 1, o = {}) {   // pow 1 light · 2 heavy · 3 crushing
  const s = 70 + pow * 45;
  drFx(o.key || 'rk_fist', x, y, { z: o.z ?? 18, size: s * 1.15, cap: 8 });
  if (pow >= 1.5) drFx('iq_burst', x, y, { z: 4, size: s * 1.5, cap: 8, alpha: .9 });
  if (pow >= 2) drFx('iq_impact', x, y, { z: 0, size: s * 2.1, cap: 6 });
  if (pow >= 2.5) drFx('fx63_3', x, y, { z: 0, size: s * 1.9, cap: 4 });
  drRocks(x, y, 6 + pow * 6, 1.6 + pow * .7, 90 + pow * 50); drDust(x, y, 4 + pow * 4, '125,105,82', .8 + pow * .4);
  for (let i = 0; i < 4 + pow * 4; i++) { const an = rnd() * TAU, sp = 3 + rnd() * 4 * pow; particle({ x, y, z: 16, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6, vz: 40 + rnd() * 80, grav: 260, life: .22 + rnd() * .2, size: 1.6 + rnd() * 1.6, color: '#ffe2a0', glow: true, streak: true }); }
  if (pow >= 2) drMark(x, y, .16 + pow * .09, 4 + pow * 2);
  stopFrame(Math.min(.14, .025 + pow * .035)); drShake(2 + pow * 3.2, .22 + pow * .05);
  if (pow >= 3) flash(.14, o.flash || '255,235,200');
}
function drClawFx(x, y, z, dx, dy, sz = 1, key = 'fx63_24') {   // a real claw-swipe image, with two fading copies hanging behind it
  const r = drRot(dx, dy);
  drFx(key, x, y, { z, size: 108 * sz, rot: r, cap: 10 });   // 2026-12-16 할퀴기 효과가 곰보다 크게 덮어서 줄임 (175→108)
  later(.07, () => drFx('tm_claw', x, y, { z: z + 4, size: 76 * sz, rot: r + .25, alpha: .7, cap: 10 }));
  later(.16, () => drFx(key, x - dx * .15, y - dy * .15, { z, size: 108 * sz, rot: r, alpha: .3, cap: 12 }));
}
function drBlood(m, n = 1) { if (!m) return; drFx('bl_burst', m.x, m.y, { z: m.def.h * .5, size: 70 * n, cap: 8 }); for (let i = 0; i < 4 * n; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 2.5; particle({ x: m.x, y: m.y, z: m.def.h * .5, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6, vz: 30 + rnd() * 60, grav: 320, life: .35 + rnd() * .2, size: 1.8 + rnd() * 1.8, color: rnd() < .5 ? '#a01818' : '#d02a20' }); } }

/* ---------- the player while a druid move is running (sliding, rolling, charging, holding) ---------- */
function drMoveTick(dt) {
  const M = P.drMove; if (!M) return false; if (!P.alive) { drEnd(); return false; } M.t += dt; P.moveTo = null; P.target = null;
  const k = M.kind;
  if (k === 'rend') return drRendTick(M, dt);
  if (k === 'ball') return drBallTick(M, dt);
  if (k === 'pin') return drPinTick(M, dt);
  if (k === 'charge') return drChargeTick(M, dt);
  if (k === 'hug') return drHugTick(M, dt);
  if (k === 'griz') return drGrizTick(M, dt);
  if (k === 'maul') return drMaulTick(M, dt);
  if (k === 'exec') return drExecTick(M, dt);
  if (k === 'toss') return drTossTick(M, dt);
  if (k === 'nap') { P.walk = 0; if (M.t >= M.D) { P.drMove = null; P.drBall = 0; } return true; }
  P.drMove = null; return false;
}
function drEnd() { P.drMove = null; P.drBall = 0; P.z = 0; P.drSpin = 0; }
function drStep(x, y) { if (canStand(x, y, false)) { P.x = x; P.y = y; return true; } return false; }

/* ===== 발톱 ===== */
// 앞발 후려치기: a huge swipe; three claw marks hang in the air, whatever is struck bursts on the ones round it
function drClawMarks(x, y, ang, rgb = DRC.claw, sz = 1, life = .7, z = 34) {   // 2026-12-16 선으로 긋던 발톱 자국 → 실제 발톱 효과 그림
  const r = drRot(Math.cos(ang), Math.sin(ang)); drFx('tm_claw', x, y, { z, size: 72 * sz, rot: r, alpha: .85, cap: 10 });
  later(.06, () => drFx('fx63_24', x, y, { z: z - 2, size: 64 * sz, rot: r + .15, alpha: .45, cap: 10 })); }
function drSwipe(a, lv) {
  later(.26, () => { if (!P.alive) return; const ang = Math.atan2(P.fdy, P.fdx), hit = new Set();
    for (const m of monsters) if (m.alive) { const d = dist(P, m); if (d < 1.9 + m.def.r * .5 && (d < .9 || Math.abs(angDiff(Math.atan2(m.y - P.y, m.x - P.x), ang)) < .9)) hit.add(m); }
    for (const m of hit) { drHit(m, 2.8, { knock: 2.5, fxk: 'gn_impact' }); m.flash = Math.min(m.flash || 0, .05); drBlood(m, 1); if (rnd() < DR_SWIPE_STUN) drDaze(m, 1.4);
      for (const o of drNear(m.x, m.y, 1.5, hit)) drHit(o, 1.2, { kx: m.x, ky: m.y, knock: 2 });
      drShock(m.x, m.y, 1.5, DRC.claw, .35, 4); }
    drClawFx(P.x + P.fdx * 1.1, P.y + P.fdy * 1.1, 40, P.fdx, P.fdy, 1.25); drClawMarks(P.x + P.fdx * 1.05, P.y + P.fdy * 1.05, ang, DRC.claw, 1.15, 1.1);
    if (hit.size) { const m0 = [...hit][0]; drImpact(m0.x, m0.y, 1.6); } else shake(3); sfx('hit'); });
}
// 렌드 (2026-12-18): 앞으로 한 걸음씩 파고들며 왼발·오른발 번갈아 할퀴기 4번
function drRend(a, lv) { P.drMove = { kind: 'rend', t: 0, D: 1.5, n: 4, gap: .34, len: 1.15, dx: a.dx, dy: a.dy, k: -1, hitK: -1 }; setFace(a.dx, a.dy); }
function drRendTick(M, dt) {
  P.walk = 0; const k = Math.min(M.n - 1, Math.floor(M.t / M.gap)), e = M.t - k * M.gap;
  if (k !== M.k) { M.k = k; setFace(M.dx, M.dy); drMo('atk'); P.skT = .1; sfx('dash'); }   // atk/atk2 alternate: one paw, then the other
  if (e < .16) { const st = M.len * dt / .16, tx = P.x + M.dx * st, ty = P.y + M.dy * st;   // lunge forward into each swipe
    drStep(tx, ty);   // a movement skill: it ploughs on through
    if (rnd() < .7) particle({ x: P.x - P.fdx * .3, y: P.y - P.fdy * .3, z: 4, vx: -P.fdx * 2, vy: -P.fdy * 2, vz: 20, grav: 120, life: .35, size: 4, color: '#a08a6a' }); }
  if (k !== M.hitK && e >= .1) { M.hitK = k; const side = k % 2 ? 1 : -1, ang = Math.atan2(M.dy, M.dx), cx = P.x + M.dx * .9, cy = P.y + M.dy * .9;
    const hit = monsters.filter(m => m.alive && dxy(P.x, P.y, m.x, m.y) < 1.9 + m.def.r * .5 && (dxy(P.x, P.y, m.x, m.y) < .8 || Math.abs(angDiff(Math.atan2(m.y - P.y, m.x - P.x), ang)) < 1.1));
    for (const m of hit) { drHit(m, 1.3, { bleed: .2, knock: k === M.n - 1 ? 2.6 : .6, kx: P.x, ky: P.y }); drBlood(m, .7); }
    const r = drRot(M.dx, M.dy) + side * .55; drFx('tm_claw', cx, cy, { z: 34, size: 84, rot: r, flip: side < 0, alpha: .9, cap: 8 });
    later(.05, () => drFx('fx63_24', cx, cy, { z: 30, size: 66, rot: r + side * .2, flip: side < 0, alpha: .5, cap: 8 }));
    drDust(P.x, P.y, 3, '130,110,85', .7); stopFrame(hit.length ? .05 : .02); shake(hit.length ? 4 : 2); if (hit.length) sfx('hit'); }
  if (M.t >= M.D) drEnd();
  return true;
}
// 그리즐리 클로: spectral copies of the bear spring up round the target and rake it in turn, fast
function drGhost(x, y, tx, ty, delay, dur = .34, rgb = '255,220,150') {
  pfx({ x, y, tx, ty, dur: delay + dur, rgb, top: (c, q) => { if (q.t < delay) return; const k = (q.t - delay) / dur, [X, Y] = drS(q.x + (q.tx - q.x) * Math.min(1, k * 2.2) * .55, q.y + (q.ty - q.y) * Math.min(1, k * 2.2) * .55);
    const dx = q.tx - q.x, dy = q.ty - q.y, sdx = dx - dy, sdy = (dx + dy) * .5;
    c.globalAlpha = (k < .2 ? k / .2 : 1 - (k - .2) / .8) * .7; c.filter = 'sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.5)';
    const s0 = CUR_SKT, a0 = CUR_SKA; try { CUR_SKA = 'atk'; CUR_SKT = Math.min(.68, k * .7); drawPlayerAt(c, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy); } catch (_) { } finally { CUR_SKT = s0; CUR_SKA = a0; } c.filter = 'none';
    c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 40, 46, q.rgb, .25 * (1 - k)); } });
}
function drGrizzly(a, lv) {   // 2026-12-18 b: 할퀴며 앞뒤로 오가 적을 끌어모으고, 모인 무리를 마지막에 크게 할큄
  const T = (P.target && P.target.alive && dist(P, P.target) < 5 ? P.target : drNear(P.x + P.fdx * 1.5, P.y + P.fdy * 1.5, 2.5)[0]);
  let dx = a.dx ?? P.fdx, dy = a.dy ?? P.fdy; if (T) { const d = Math.max(.01, dist(P, T)); dx = (T.x - P.x) / d; dy = (T.y - P.y) / d; }
  setFace(dx, dy); P.drMove = { kind: 'griz', t: 0, D: 1.45, passes: 3, len: 3, dx, dy, x0: P.x, y0: P.y, gap: .1, k: -1, drag: new Set(), fin: 0 }; sfx('dash');
}
function drAfter(x, y, act, t0, side, rgb = '255,214,150') {   // one swipe left behind where it was made
  const sdx = P.fdx - P.fdy, sdy = (P.fdx + P.fdy) * .5, ox = -P.fdy * side * .22 - P.fdx * .08, oy = P.fdx * side * .22 - P.fdy * .08;
  pfx({ x: x + ox, y: y + oy, dur: .3, top: (c, q) => { const k = q.t / q.dur, [X, Y] = drS(q.x, q.y);
    c.save(); c.globalAlpha = .55 * (1 - k); c.filter = 'sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.45)';
    const s0 = CUR_SKT, a0 = CUR_SKA; try { CUR_SKA = act; CUR_SKT = t0 + q.t * 3.5; drawPlayerAt(c, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy); } catch (_) { } finally { CUR_SKT = s0; CUR_SKA = a0; }
    c.filter = 'none'; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 40, 40, rgb, .18 * (1 - k)); c.restore(); } });
}
function drGrizTick(M, dt) {
  P.walk = 0; const run = M.D - .3, f = Math.min(1, M.t / run) * M.passes, seg = Math.min(M.passes - 1, Math.floor(f)), fr = f - seg, out = seg % 2 === 0, sl = (out ? fr : 1 - fr) * M.len, dir = out ? 1 : -1;
  if (M.t < run) { setFace(M.dx * dir, M.dy * dir); const tx = M.x0 + M.dx * sl, ty = M.y0 + M.dy * sl; if (!drStep(tx, ty)) M.len = Math.max(.8, dxy(M.x0, M.y0, P.x, P.y));
    if (rnd() < .6) drDust(P.x, P.y, 1, '130,110,85', .6); }
  for (const m of monsters) if (m.alive && !m.def.boss && dist(P, m) < 1.15 + m.def.r * .5) M.drag.add(m);   // 쓸려 들어온 적은 곰 앞에 붙어 끌려다님
  const hx = P.x + P.fdx * .75, hy = P.y + P.fdy * .75;
  for (const m of M.drag) if (m.alive) { if (canStand(hx, hy, m)) { m.x += (hx - m.x) * Math.min(1, dt * 14); m.y += (hy - m.y) * Math.min(1, dt * 14); } m.stun = Math.max(m.stun || 0, .2); }
  const k = Math.floor(M.t / M.gap);
  if (M.t < run && k !== M.k) { M.k = k; drMo('atk'); P.skT = .12; const side = k % 2 ? 1 : -1;
    later(.02, () => { if (P.drMove === M) drAfter(P.x, P.y, P.skA, P.skT, side); });
    const ts = drNear(hx, hy, 1.4); for (const m of ts) drHit(m, .45, { color: '#ffe0a0', fxk: 'fx63_33' });
    if (k % 2 === 0) drFx('tm_claw', hx, hy, { z: 34, size: 78, rot: drRot(P.fdx, P.fdy) + side * .6, flip: side < 0, alpha: .85, cap: 10 });
    if (ts.length) { stopFrame(.02); drShake(2, .06); sfx('hit'); } }
  if (M.t >= run && !M.fin) { M.fin = 1; drMo('atk'); P.skT = .05; const g = [...M.drag].filter(m => m.alive); let cx = hx, cy = hy;
    if (g.length) { cx = g.reduce((s, m) => s + m.x, 0) / g.length; cy = g.reduce((s, m) => s + m.y, 0) / g.length; setFace(cx - P.x, cy - P.y); }
    later(.1, () => { for (const m of drNear(cx, cy, 1.8)) { drHit(m, 1.8, { knock: 3, kx: P.x, ky: P.y }); drBlood(m, 1); }
      drFx('tm_claw', cx, cy, { z: 36, size: 130, rot: drRot(cx - P.x, cy - P.y), alpha: .95, cap: 10 }); drFx('fx63_2', cx, cy, { z: 10, size: 200 }); drImpact(cx, cy, 2.2); shake(7); }); }
  if (M.t >= M.D) drEnd();
  return true;
}
// 그리즐리 클로: 할퀴기를 아주 빠르게
{ const PRG = prSkRate; prSkRate = function () { if (P && P.cls === 'mage' && P.form === 1 && P.drMove && P.drMove.kind === 'griz') return 3.4; return PRG.apply(this, arguments); }; }
// 베어 허그 (2026-12-18): 멀리 있는 적도 낚아채 끌어와 붙잡고, 뛰어올라 근처 적 무리 위로 내리꽂음 → 충격파와 범위 피해
function drHug(a, lv) {
  const fr = drNear(P.x + P.fdx * 2, P.y + P.fdy * 2, 3).find(m => !m.def.boss), T = fr || drNear(P.x, P.y, 6).find(m => !m.def.boss) || null;
  if (T) setFace(T.x - P.x, T.y - P.y);
  P.drMove = { kind: 'hug', t: 0, m: T, g: -1, sq: [], done: 0, H: 88 }; sfx('dash');   // 먼저 적 바로 앞까지 달려감
}
function drHugLand(M) {   // where to come down: on the thickest knot of other monsters nearby, else just ahead
  const others = monsters.filter(m => m.alive && m !== M.m && dist(P, m) < 5.5); let best = null, bn = 0;
  for (const o of others) { const n = others.filter(q => dxy(o.x, o.y, q.x, q.y) < 1.8).length; if (n > bn || (n === bn && best && dist(P, o) < dist(P, best))) { bn = n; best = o; } }
  if (best) { let sx = 0, sy = 0, c = 0; for (const q of others) if (dxy(best.x, best.y, q.x, q.y) < 1.8) { sx += q.x; sy += q.y; c++; } return [sx / c, sy / c]; }
  return [P.x + P.fdx * 1.2, P.y + P.fdy * 1.2];
}
function drHugTick(M, dt) {
  const T = M.m && M.m.alive ? M.m : null;
  if (M.g < 0) {   // the run-in: straight at it until the paws reach
    const d = T ? dist(P, T) : 0;
    if (T && d > .8 && M.t < .5) { const ux = (T.x - P.x) / d, uy = (T.y - P.y) / d, st = Math.min(d - .75, 16 * dt); setFace(ux, uy); P.walk += dt * 2.4; if (!drStep(P.x + ux * st, P.y + uy * st)) M.t = .5; if (rnd() < .8) drDust(P.x, P.y, 1, '130,110,85', .7); return true; }
    M.g = M.t; P.walk = 0; drMo('bearroar'); P.skT = .25; M.J0 = M.g + .2; M.J1 = M.J0 + .58; M.D = M.J1 + .45; M.sq = [M.g + .02, M.g + .17, M.J0 + .2];
    if (T) { drClawFx(T.x, T.y, 30, T.x - P.x, T.y - P.y, 1, 'tm_claw'); stopFrame(.04); }
    }
  P.walk = 0; const hx = P.x + P.fdx * .5, hy = P.y + P.fdy * .5;
  if (T && M.t < M.J0) { T.x += (hx - T.x) * Math.min(1, dt * 20); T.y += (hy - T.y) * Math.min(1, dt * 20); T.stun = Math.max(T.stun || 0, .4); T.drLift = 14; }
  if (M.t >= M.J0 && !M.L) { const L = drHugLand(M), d = dxy(P.x, P.y, L[0], L[1]), ux = d > .01 ? (L[0] - P.x) / d : P.fdx, uy = d > .01 ? (L[1] - P.y) / d : P.fdy;
    M.L = L; M.sx = P.x; M.sy = P.y; M.ex = L[0] - ux * .55; M.ey = L[1] - uy * .55; if (d > .2) setFace(ux, uy);
    drDust(P.x, P.y, 8, '130,110,85', 1); drFx('fx_dust', P.x, P.y, { z: 4, size: 140, alpha: .6 }); sfx('dash'); }
  let z = 0;
  if (M.L && M.t < M.J1) { const f = (M.t - M.J0) / (M.J1 - M.J0), e = f < .5 ? f * 1.1 : .55 + (f - .5) * .9; z = Math.sin(f * Math.PI) * M.H * (f < .5 ? 1 : 1 - (f - .5) * .3);
    const tx = M.sx + (M.ex - M.sx) * e, ty = M.sy + (M.ey - M.sy) * e; if (!drStep(tx, ty)) { M.ex = P.x; M.ey = P.y; } }
  P.z = M.t < M.J1 ? z : 0;
  if (M.L && M.t < M.J1) {   // 점프 자세: 붙잡은 적을 머리 위로 치켜든 채 솟구쳤다가, 떨어지며 내리꽂음
    const f = (M.t - M.J0) / (M.J1 - M.J0), SM = A8_MAN.char_mage_1_bearslam_SE, ms = SM ? SM.ms / 1000 : .055;
    if (P.skA !== 'bearslam') drMo('bearslam');
    P.skT = f < .5 ? 3 * ms : 3 * ms + (f - .5) / .5 * 5.2 * ms; }
  if (T && M.L && M.t < M.J1) { const fx = P.x + P.fdx * .5, fy = P.y + P.fdy * .5; T.x += (fx - T.x) * Math.min(1, dt * 22); T.y += (fy - T.y) * Math.min(1, dt * 22); T.stun = Math.max(T.stun || 0, .4); T.drLift = P.z + 34; }
  while (M.sq.length && M.t >= M.sq[0]) { M.sq.shift(); if (T) { drHit(T, .6, { color: '#ffc890', fxk: 'fx63_33' }); drShake(2, .08); } }
  if (!M.done && M.t >= M.J1) { M.done = 1; P.z = 0; if (T) T.drLift = 0;
    const x = T ? T.x : P.x + P.fdx * .6, y = T ? T.y : P.y + P.fdy * .6;
    if (T) { drHit(T, 3.2, { stun: 1.6 }); drBlood(T, 1.2); }
    for (const m of drNear(x, y, 3.2)) { if (m !== T) drHit(m, .8, { stun: 1.5, knock: 3.5, kx: x, ky: y }); }
    drShock(x, y, 3.4, DRC.gold, .7, 9); later(.08, () => drShock(x, y, 2.4, '255,255,230', .45, 5)); drCrack(x, y, 1.6, 2.5); drDust(x, y, 16, '130,110,85', 1.6);
    drFx('fx63_16', x, y, { z: 30, size: 230 }); drFx('fx_dust', x, y, { z: 6, size: 300 }); drImpact(x, y, 3); drMark(x, y, .5, 8); stopFrame(.09); shake(10); }
  if (M.t >= M.D) { if (T) T.drLift = 0; drEnd(); }
  return true;
}
// 들어 올린 적: 그림만 위로 (베어 허그)
{ const DMS = drawMonSprite; drawMonSprite = function (c, m, x, y) { if (m && m.drLift) { if (!(P && P.drMove && P.drMove.kind === 'hug' && P.drMove.m === m)) m.drLift = 0; else { const a = [...arguments]; a[3] = y - m.drLift; return DMS.apply(this, a); } } return DMS.apply(this, arguments); }; }
function drCrack(x, y, r, life = 1.4) {   // cracks run out from the impact over the ground
  const rays = [...Array(9)].map((_, i) => ({ an: i / 9 * TAU + rnd() * .5, L: r * (.6 + rnd() * .6), bend: (rnd() - .5) * .6 }));
  pfx({ x, y, dur: life, ground: 1, draw: (c, q) => { const k = q.t / q.dur, [X, Y] = drS(q.x, q.y), g = Math.min(1, q.t / .15), al = k < .6 ? 1 : 1 - (k - .6) / .4;
    c.strokeStyle = `rgba(40,28,18,${.85 * al})`; c.lineCap = 'round';
    for (const R of rays) { c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); const mx = X + Math.cos(R.an + R.bend) * mgRX(R.L) * .5 * g, my = Y + Math.sin(R.an + R.bend) * mgRY(R.L) * .5 * g; c.lineTo(mx, my); c.lineTo(X + Math.cos(R.an) * mgRX(R.L) * g, Y + Math.sin(R.an) * mgRY(R.L) * g); c.stroke(); } } });
}

/* ===== 대지 ===== */
// the rolled-up bear: a ball of brown fur that spins as it goes
function drDrawBall(c, x, y) {
  // the bear-man curled up: squatting, head tucked, arms hugging the knees from outside; it spins as it rolls and breathes when it rests
  const LM = P.drMove;
  if (LM && LM.kind === 'ball' && A8['char_mage_1_roll_SE']) {   // 베어 리프: each hop is a forward roll through the air
    const f = Math.min(1, LM.t / LM.D), sdx = P.fdx - P.fdy, sdy = (P.fdx + P.fdy) * .5;
    if (!P.z) { c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, x, y + 1, 20, 7); }
    drawA8(c, 'char_mage_1', 'roll', 3 + f * 10, x, y, sdx, sdy, {}); return;
  }
  if (A8['char_mage_1_ball_SE']) {
    const sp = P.drBall === 2 ? 0 : (P.drSpin || 0), sdx = P.fdx - P.fdy, sdy = (P.fdx + P.fdy) * .5, cy = y - 27;
    c.save(); if (!P.z) { c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, x, y + 1, 20, 7); }
    c.translate(x, cy); c.rotate(sp); c.translate(-x, -cy);
    drawA8(c, 'char_mage_1', 'ball', P.drBall === 2 ? time * 4 : 0, x, y, sdx, sdy, {});
    c.restore(); return;
  }
  if (!A8_ST || !A8_ST['char_mage_1_ball_SE']) a8Want('char_mage_1_ball_');
  const R = 21, sp = P.drSpin || 0; c.save();
  if (!P.z) { c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x, y + 2, 15, 6); }
  const cy = y - R; const g = c.createRadialGradient(x - 7, cy - 8, 3, x, cy, R); g.addColorStop(0, '#b07a4a'); g.addColorStop(.6, '#7a4e2c'); g.addColorStop(1, '#3e2614');
  c.fillStyle = g; c.beginPath(); c.arc(x, cy, R, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,22,10,.55)'; c.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) { const an = sp + i / 16 * TAU, r1 = R * .35, r2 = R * .98; c.beginPath(); c.moveTo(x + Math.cos(an) * r1, cy + Math.sin(an) * r1); c.quadraticCurveTo(x + Math.cos(an + .35) * R * .8, cy + Math.sin(an + .35) * R * .8, x + Math.cos(an + .2) * r2, cy + Math.sin(an + .2) * r2); c.stroke(); }
  // a paw and an ear tucked in, turning with the ball
  const pa = sp + 1.2; c.fillStyle = '#3a2416'; c.beginPath(); c.ellipse(x + Math.cos(pa) * R * .55, cy + Math.sin(pa) * R * .55, 6, 4, pa, 0, TAU); c.fill();
  c.fillStyle = '#d8d0c0'; for (let j = -1; j <= 1; j++) { const ca = pa + j * .25; c.beginPath(); c.arc(x + Math.cos(ca) * R * .74, cy + Math.sin(ca) * R * .74, 1.3, 0, TAU); c.fill(); }
  const ea = sp + 3.6; c.fillStyle = '#6a4226'; c.beginPath(); c.arc(x + Math.cos(ea) * R * .88, cy + Math.sin(ea) * R * .88, 5, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,230,190,.18)'; c.beginPath(); c.ellipse(x - 6, cy - 9, 9, 5, -.5, 0, TAU); c.fill();
  c.restore();
}
// 베어 리프: curl up and bounce from enemy to enemy three times, landing hard on each
function drLeapBall(a, lv) {
  const T = drNear(a.x, a.y, 2.5)[0] || drNear(P.x, P.y, 5)[0];
  const [tx, ty] = T ? [T.x, T.y] : landingPoint(a);
  P.drMove = { kind: 'ball', t: 0, n: 0, N: 3, fx: P.x, fy: P.y, tx, ty, D: .42, h: 78, hit: new Set(), T }; P.drBall = 1;
}
function drBallTick(M, dt) {
  P.walk = 0; const f = Math.min(1, M.t / M.D), e = f; P.drSpin = (P.drSpin || 0) + dt * 16 * (P.fdx - P.fdy >= 0 ? 1 : -1);
  const x = M.fx + (M.tx - M.fx) * e, y = M.fy + (M.ty - M.fy) * e; if (canStand(x, y, false)) { P.x = x; P.y = y; } P.z = Math.sin(f * Math.PI) * M.h;
  if (rnd() < .4) particle({ x: P.x, y: P.y, z: P.z + 18, vx: 0, vy: 0, vz: 0, grav: 0, life: .3, size: 5, color: 'rgba(255,220,160,.6)', glow: true });
  if (f >= 1) { M.n++; P.z = 0;
    for (const m of drNear(P.x, P.y, 1.5)) drHit(m, 1.6 + (M.n === M.N ? .6 : 0), { knock: 3, stun: .35 });
    drShock(P.x, P.y, 1.7, DRC.earth, .45, 6); drFx('fx63_3', P.x, P.y, { z: 0, size: M.n === M.N ? 230 : 170 }); drFx('fx_dust', P.x, P.y, { z: 6, size: 190 }); drImpact(P.x, P.y, M.n === M.N ? 2.6 : 1.8); sfx('boom');
    if (M.n >= M.N) { drEnd(); return true; }
    if (M.T) M.hit.add(M.T);
    const nx = drNear(P.x, P.y, 4.5, M.hit)[0] || drNear(P.x, P.y, 4.5)[0];
    let tx, ty; if (nx) { tx = nx.x; ty = nx.y; M.T = nx; } else { tx = P.x + P.fdx * 1.6; ty = P.y + P.fdy * 1.6; M.T = null; }
    if (!canStand(tx, ty, false)) { tx = P.x; ty = P.y; }
    setFace(tx - P.x, ty - P.y); Object.assign(M, { t: 0, fx: P.x, fy: P.y, tx, ty, D: .36, h: 60 }); }
  return true;
}
// 그리즐리 볼: three seconds of bouncing round like a pinball; it speeds up off every enemy and ends in a big landing
function drPinball(a, lv) { const l = Math.hypot(a.dx, a.dy) || 1; P.drMove = { kind: 'pin', ox: P.x, oy: P.y, t: 0, D: 3, vx: a.dx / l, vy: a.dy / l, sp: 6.5, cool: new Map(), hop: 0, fin: 0 }; P.drBall = 1; }
function drPinTick(M, dt) {
  P.walk = 0;
  if (M.fin) { const f = Math.min(1, (M.t - M.D) / .5); P.z = Math.sin(f * Math.PI) * 95; P.drSpin += dt * 22;
    if (f >= 1) { P.z = 0; for (const m of drNear(P.x, P.y, 2.6)) drHit(m, 2.2, { stun: .8, knock: 4 }); drShock(P.x, P.y, 2.8, DRC.gold, .6, 9); drCrack(P.x, P.y, 1.8, 2.5); drDust(P.x, P.y, 18, '130,110,85', 1.8); drFx('fx63_3', P.x, P.y, { z: 0, size: 280 }); drFx('fx_dust', P.x, P.y, { z: 6, size: 280 }); drImpact(P.x, P.y, 3); drMark(P.x, P.y, .45, 8); drEnd(); }
    return true; }
  const st = M.sp * dt; P.drSpin = (P.drSpin || 0) + dt * M.sp * 3 * (M.vx - M.vy >= 0 ? 1 : -1); setFace(M.vx, M.vy);
  let nx = P.x + M.vx * st, ny = P.y + M.vy * st;
  if (!canStand(nx, ny, false)) { if (canStand(P.x - M.vx * st, ny, false)) M.vx = -M.vx; else if (canStand(nx, P.y - M.vy * st, false)) M.vy = -M.vy; else { M.vx = -M.vx; M.vy = -M.vy; } nx = P.x + M.vx * st; ny = P.y + M.vy * st; drDust(P.x, P.y, 3); }
  if (canStand(nx, ny, false)) { P.x = nx; P.y = ny; }
  M.hop += dt * 9; P.z = Math.abs(Math.sin(M.hop)) * 16;
  if (dxy(P.x, P.y, M.ox, M.oy) > 4.5) { const nt = drNear(P.x, P.y, 7)[0], gx = nt ? nt.x : M.ox, gy = nt ? nt.y : M.oy, dx = gx - P.x, dy = gy - P.y, l = Math.hypot(dx, dy) || 1; M.vx += (dx / l - M.vx) * Math.min(1, dt * 6); M.vy += (dy / l - M.vy) * Math.min(1, dt * 6); const n = Math.hypot(M.vx, M.vy) || 1; M.vx /= n; M.vy /= n; }
  for (const [m, t] of M.cool) if (t < time) M.cool.delete(m);
  const m = monsters.find(q => q.alive && !M.cool.has(q) && dist(P, q) < .75 + q.def.r * .5);
  if (m) { M.cool.set(m, time + .5); drHit(m, .9, { knock: 4, stun: .3, fxk: 'gn_impact' }); drShock(m.x, m.y, 1, DRC.claw, .3, 4); drImpact((P.x + m.x) / 2, (P.y + m.y) / 2, 1.1); sfx('hit');
    M.sp = Math.min(13, M.sp * 1.12);
    const nt = drNear(P.x, P.y, 5.5, new Set([...M.cool.keys()]))[0];
    if (nt) { const dx = nt.x - P.x, dy = nt.y - P.y, l = Math.hypot(dx, dy) || 1; M.vx = dx / l; M.vy = dy / l; } else { const an = Math.atan2(P.y - m.y, P.x - m.x) + (rnd() - .5) * 1.2; M.vx = Math.cos(an); M.vy = Math.sin(an); } }
  if (rnd() < .5) particle({ x: P.x, y: P.y, z: 3, vx: -M.vx, vy: -M.vy, vz: 10, grav: 60, life: .3, size: 3.5, color: '#9a8a70' });
  if (M.t >= M.D) M.fin = 1;
  return true;
}
// 대지 강타: both paws drive into the ground and the earth in front caves in, in a fan
function drQuake(a, lv) {
  const ang = Math.atan2(P.fdy, P.fdx), x0 = P.x, y0 = P.y, R = 3.8, H = .85;
  later(.32, () => { if (!P.alive) return;
    for (const m of monsters) if (m.alive) { const d = dxy(x0, y0, m.x, m.y); if (d < R + m.def.r * .5 && (d < .9 || Math.abs(angDiff(Math.atan2(m.y - y0, m.x - x0), ang)) < H)) later(d * .05, () => { if (m.alive) { drHit(m, 2.2, { stun: 1, fxk: 'gn_impact' }); m.z = 0; } }); }
    drFan(x0, y0, ang, R, H); drImpact(x0 + Math.cos(ang) * .9, y0 + Math.sin(ang) * .9, 2.4); sfx('boom'); });
}
function drFan(x, y, ang, R, H) {
  const N = 26, cr = [...Array(14)].map(() => ({ a: ang + (rnd() * 2 - 1) * H, r0: .3 + rnd() * .6, r1: R * (.75 + rnd() * .3), b: (rnd() - .5) * .25 }));
  for (let i = 0; i < 22; i++) { const an = ang + (rnd() * 2 - 1) * H, r = .5 + rnd() * R; later(r * .05, () => { const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r; drRocks(px, py, 2, 1.4, 110); if (i % 2) drDust(px, py, 2, '120,100,80', .8); }); }
  for (let j = 0; j < 4; j++) for (let i = -j; i <= j; i += 1) { const an = ang + (j ? i / j : 0) * H * .8, r = .9 + j * .85; later(.03 + j * .07, () => { const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r; drFx(j % 2 ? 'iq_impact' : 'fx63_3', px, py, { z: 0, size: 120 + j * 20, cap: 16 }); drFx('iq_burst', px, py, { z: 4, size: 110, cap: 16, alpha: .8 }); if (j === 3) { drShake(5, .15); } }); }
  pfx({ x, y, dur: 3.2, ground: 1, draw: (c, q) => { const k = q.t / q.dur, grow = Math.min(1, q.t / .35), al = k < .65 ? 1 : 1 - (k - .65) / .35, [X, Y] = drS(q.x, q.y);
    const P2 = (an, r) => drS(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r);
    // the sunken earth: a dark fan, deepest in the middle
    c.beginPath(); c.moveTo(X, Y); for (let i = 0; i <= N; i++) { const an = ang - H + 2 * H * i / N, r = R * grow * (.92 + .08 * Math.sin(i * 1.7)); const [px, py] = P2(an, r); c.lineTo(px, py); } c.closePath();
    const g = c.createRadialGradient(X, Y, 4, X, Y, mgRX(R)); g.addColorStop(0, `rgba(30,20,12,${.75 * al})`); g.addColorStop(.7, `rgba(52,38,24,${.6 * al})`); g.addColorStop(1, `rgba(70,52,34,${.15 * al})`); c.fillStyle = g; c.fill();
    // the broken rim
    c.strokeStyle = `rgba(150,120,85,${.7 * al})`; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= N; i++) { const an = ang - H + 2 * H * i / N, r = R * grow * (.92 + .08 * Math.sin(i * 1.7)); const [px, py] = P2(an, r); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    // cracks
    c.strokeStyle = `rgba(20,12,6,${.75 * al})`; c.lineWidth = 1.3; c.lineCap = 'round';
    for (const C of cr) { const r1 = Math.min(C.r1, R * grow); if (r1 <= C.r0) continue; const [ax, ay] = P2(C.a, C.r0), [mx, my] = P2(C.a + C.b, (C.r0 + r1) / 2), [bx, by] = P2(C.a, r1); c.beginPath(); c.moveTo(ax, ay); c.lineTo(mx, my); c.lineTo(bx, by); c.stroke(); }
    // the slabs that dropped: lighter chunks catching the light
    c.fillStyle = `rgba(120,96,66,${.5 * al})`; for (let i = 0; i < 7; i++) { const an = ang - H * .8 + 1.6 * H * i / 6, r = R * grow * (.35 + (i % 3) * .2); const [px, py] = P2(an, r); c.beginPath(); c.ellipse(px, py, 9, 4, 0, 0, TAU); c.fill(); } } });
}
// 육중한 돌진: on all fours, a short charge that ends in a shoulder-check sending the first enemy flying
function drCharge(a, lv) { const l = Math.hypot(a.dx, a.dy) || 1; P.drMove = { kind: 'charge', t: 0, D: .5, dx: a.dx / l, dy: a.dy / l, sp: 12, hit: new Set(), bam: 0 }; setFace(a.dx, a.dy); }
function drChargeTick(M, dt) {
  P.walk += dt * 2.2; setFace(M.dx, M.dy);
  if (!M.bam) { const st = M.sp * dt; if (!moveEntity(P, M.dx * st, M.dy * st, false)) M.t = M.D; }
  for (const m of monsters) if (m.alive && !M.hit.has(m) && dist(P, m) < .85 + m.def.r * .5) { M.hit.add(m);
    if (!M.bam) { M.bam = 1; M.t = Math.max(M.t, M.D - .12); P.swing = .25; P.actT = 0; drHit(m, 2.2, { knock: 9, stun: .6, kx: P.x, ky: P.y, fxk: 'gn_impact' }); for (const o of drNear(m.x, m.y, 1.6)) if (o !== m) drHit(o, 1.1, { knock: 5, kx: P.x, ky: P.y }); drShock(m.x, m.y, 1.8, DRC.gold, .4, 7); drFx('fx63_16', m.x, m.y, { z: 30, size: 190, rot: drRot(M.dx, M.dy) }); drFx('fx_dust', m.x, m.y, { z: 8, size: 220 }); drImpact(m.x, m.y, 2.5); sfx('boom'); }
    else drHit(m, 1.2, { knock: 4 }); }
  if (rnd() < .8) particle({ x: P.x - M.dx * .4, y: P.y - M.dy * .4, z: 3, vx: -M.dx * 2 + (rnd() - .5), vy: -M.dy * 2 + (rnd() - .5), vz: 25, grav: 100, life: .45, size: 5, color: '#9a8668' });
  M.dust = (M.dust || 0) - dt; if (M.dust <= 0 && !M.bam) { M.dust = .07; drFx('iq_chains', P.x - M.dx * .5, P.y - M.dy * .5, { z: 0, size: 130, rot: drRot(M.dx, M.dy), cap: 6 }); }
  if (M.t >= M.D) drEnd();
  return true;
}

/* ===== 자연: the four spirits (each picks among its six skills by itself) ===== */
const DRSUM_D = { fixed: 1, solid: 1, range: 0, cd: 999, h: 60 };
const DRSUM = {
  wolf: { name: '늑대 무리', n: 3, dur: 15, spd: 5.2, hpk: .32, armor: 10, h: 48, solid: 1, cost: 22 },
  bird: { name: '새 떼', n: 5, dur: 12, spd: 6.5, hpk: .2, armor: 0, h: 50, solid: 0, cost: 18, fly: 1 },
  tree: { name: '정령의 나무', n: 1, dur: 20, spd: 2.4, hpk: 1.1, armor: 30, h: 112, solid: 1, cost: 30 },
  golem: { name: '돌 골렘', n: 1, dur: 20, spd: 2.8, hpk: 1.5, armor: 45, h: 100, solid: 1, cost: 32 }
};
let DR_GRP = {};   // kind -> { members, cost, end }
function drSummon(kind, lv) {
  const S = DRSUM[kind], G = DR_GRP[kind], cost = skMp(curForm().s[DR_IDX[kind]], lv) || S.cost;
  if (P.drCommune > time) { const back = Math.round(cost * .5); P.mp = Math.min(P.maxmp, P.mp + back); floater(P.x, P.y, `교감 · 정신력 +${back}`, '#9ff08a', 13, 96); }
  if (G && G.members.some(a => !a.dead && allies.includes(a))) {   // calling again: the time starts over, the fallen get up again
    for (const a of G.members) if (!a.dead && allies.includes(a)) { a.t = S.dur; a.hp = a.maxhp; drPop(a.x, a.y, kind); }
    const live = G.members.filter(a => !a.dead && allies.includes(a)); for (let i = live.length; i < S.n; i++) live.push(drSpawnOne(kind, i)); G.members = live; G.cost = cost; G.amul = SKM; G.dead = 0; return; }
  const g = DR_GRP[kind] = { kind, members: [], cost, amul: SKM };
  for (let i = 0; i < S.n; i++) g.members.push(drSpawnOne(kind, i));
}
function drSpawnOne(kind, i) {
  const S = DRSUM[kind], an = (i / S.n) * TAU + Math.atan2(P.fdy, P.fdx), r = kind === 'bird' ? .6 : 1.1;
  let x = P.x + Math.cos(an) * r, y = P.y + Math.sin(an) * r; if (!canStand(x, y, false) && !S.fly) { x = P.x; y = P.y; }
  const mh = Math.round(P.maxhp * S.hpk);
  const a = addAlly('drsum', x, y, { D: Object.assign({}, DRSUM_D, { h: S.h, fly: S.fly ? 40 : 0 }), drs: kind, t: S.dur, dur: S.dur, hp: mh, maxhp: mh, armor: S.armor + P.lvl, solid: !!S.solid, amul: SKM, cds: {}, i, born: time, seed: rnd() * 10, z: 0, act: null, actT: 9, face: 1, sdx: 1, sdy: .5 });
  drPop(x, y, kind); try { a8Want(DR_SPR[kind] + '_'); } catch (_) { } return a;
}
function drPop(x, y, kind) {   // rising out of the ground (tree, golem), springing up (wolves), swooping in (birds)
  if (kind === 'tree') { drFx('fx63_41', x, y, { z: 10, size: 200 }); drFx('tm_vine', x, y, { z: 0, size: 160 }); drImpact(x, y, 1.6); }
  else if (kind === 'golem') { drFx('fx63_3', x, y, { z: 0, size: 220 }); drImpact(x, y, 2); }
  else if (kind === 'wolf') drFx('lf_swirl', x, y, { z: 0, size: 110, cap: 12 }); else drFx('fx63_40', x, y, { z: 40, size: 90, cap: 12 });
  if (kind === 'tree' || kind === 'golem') { drDust(x, y, 10, kind === 'tree' ? '110,90,60' : '130,126,118', 1.2); drRocks(x, y, 10, 2, 150, kind === 'tree' ? '#6a5030' : '#8a8680'); drCrack(x, y, 1, 1); }
  drMotes(x, y, 20, DRC.spirit, 10); ring(x, y, .9, `rgba(${DRC.spirit},.8)`, .4, 3);
}
const DR_IDX = {};
const drSumMul = () => (P.drGiant > time ? 1.3 : 1);
function drAHit(a, m, mult, o = {}) { if (!m || !m.alive) return 0; const G = DR_GRP[a.drs]; const r = dmgMonster(m, P.power * mult, Object.assign({ ally: true, amul: (G ? G.amul : 1) * drSumMul(), color: '#c8f0b0', nofx: true }, o)); drFx(o.fxk || (a.drs === 'golem' ? 'gn_impact' : a.drs === 'tree' ? 'sw_impact' : 'fx63_33'), m.x + (rnd() - .5) * .3, m.y + (rnd() - .5) * .3, { z: m.def.h * .5, size: 45 + mult * 30, rot: rnd() * TAU, cap: 14 }); applyO(m, Object.assign({ kx: a.x, ky: a.y }, o));
  if (m.alive && DR.tog(DR_IDX.bleed) && rnd() < .35) { applyO(m, { burn: P.power * .3 }); }
  if (P.drGiant > time) sparks(m.x, m.y, '#ff6a40', 3, m.def.h * .5); return r; }
function drTarget(a, R) { let best = null, bd = R; for (const m of monsters) if (m.alive) { const d = dxy(a.x, a.y, m.x, m.y); if (d < bd && dxy(P.x, P.y, m.x, m.y) < 9) { bd = d; best = m; } } return best; }
function drFace(a, tx, ty) { const dx = tx - a.x, dy = ty - a.y; a.sdx = dx - dy; a.sdy = (dx + dy) * .5; a.face = Math.sign(a.sdx) || a.face; }
function drReady(a, key, cd) { const sp = P.roar > 0 ? 1.35 : 1; if ((a.cds[key] || 0) > time) return false; a.cds[key] = time + cd / sp; return true; }
function drGo(a, x, y, sp, dt) { const d = dxy(a.x, a.y, x, y); if (d < .05) return; if (a.D.fly) { const st = Math.min(d, sp * dt); a.x += (x - a.x) / d * st; a.y += (y - a.y) / d * st; } else navTo(a, x, y, sp * dt, true, dt); drFace(a, x, y); a.mvT = time; }
function drSumTick(dt) {
  for (const kind in DR_GRP) { const G = DR_GRP[kind]; const live = G.members.filter(a => !a.dead && allies.includes(a));
    if (!live.length && !G.dead) { G.dead = 1; const expired = G.members.some(a => a.t <= 0.0001 || a.expired); drReturn(G, expired); delete DR_GRP[kind]; continue; }
    for (const a of live) { if (a.t <= dt * 1.5) a.expired = 1; drSumAI(a, dt); } }
}
function drReturn(G, expired) {   // what the spirits were made of flows back into the druid
  const back = Math.round(G.cost * (expired ? .4 : .2)); if (back <= 0 || !P.alive) return;
  const last = G.members[G.members.length - 1] || P;
  for (let i = 0; i < 12; i++) later(i * .03, () => { const x0 = last.x + (rnd() - .5), y0 = last.y + (rnd() - .5);
    pfx({ x: x0, y: y0, x0, y0, z0: 30 + rnd() * 30, dur: .55 + rnd() * .2, top: (c, q) => { const k = Math.min(1, q.t / q.dur), e = k * k, x = q.x0 + (P.x - q.x0) * e, y = q.y0 + (P.y - q.y0) * e, [X, Y] = drS(x, y), z = q.z0 * (1 - e) + 40 * e + Math.sin(k * Math.PI) * 40;
      c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - z, 12, '120,200,255', 1 - k * .3); c.fillStyle = '#e8fff4'; c.beginPath(); c.arc(X, Y - z, 2, 0, TAU); c.fill(); } }); });
  later(.6, () => { if (!P.alive) return; P.mp = Math.min(P.maxmp, P.mp + back); floater(P.x, P.y, `정신력 +${back}`, '#8fd0ff', 14, 84); ring(P.x, P.y, .8, 'rgba(140,210,255,.8)', .35, 3); });
}
function drSumAI(a, dt) {
  const k = a.drs, S = DRSUM[k]; a.z = S.fly ? 38 + Math.sin(time * 4 + a.seed) * 6 : (a.jump ? a.z : 0);
  if (DR.tog(DR_IDX.regen)) a.hp = Math.min(a.maxhp, a.hp + a.maxhp * .02 * dt);
  if (a.busy && a.busy > time) return; a.busy = 0;
  if (dxy(a.x, a.y, P.x, P.y) > 14) { a.x = P.x + (rnd() - .5); a.y = P.y + (rnd() - .5); }
  if (k === 'wolf') return drWolf(a, dt);
  if (k === 'bird') return drBird(a, dt);
  if (k === 'tree') return drTree(a, dt);
  if (k === 'golem') return drGolem(a, dt);
}
function drFollow(a, dt, sp, far = 1.6) { const an = a.i * 2.1 + (a.seed % 1) * 2, hx = P.x - P.fdx * 1.1 + Math.cos(an) * .9, hy = P.y - P.fdy * 1.1 + Math.sin(an) * .9; if (dxy(a.x, a.y, hx, hy) > (dxy(a.x, a.y, P.x, P.y) > far ? .3 : 1.2)) drGo(a, hx, hy, sp * Math.min(1.7, Math.max(1, dxy(a.x, a.y, P.x, P.y) / 2.5)), dt); }
function drAct(a, act, dur) { a.act = act; a.actT = 0; a.aDur = dur || .5; a.busy = time + (dur || 0); }

// 늑대: 물어뜯기 · 덮치기 · 포위 사냥 · 목덜미 물기 · 늑대 울음 · 무리 돌격
function drWolf(a, dt) {
  const S = DRSUM.wolf, t = drTarget(a, 6.5);
  if (a.t < .45 && !a.rush && a === (DR_GRP.wolf || {}).members?.[0]) { a.rush = 1; drWolfRush(); }
  if (!t) return drFollow(a, dt, S.spd);
  const d = dxy(a.x, a.y, t.x, t.y);
  if (d > 2.2 && d < 5 && drReady(a, 'pounce', 5)) { drPounce(a, t, 1.3, { stun: .5, knock: 1.5 }); return; }
  if (d < 1.1 + t.def.r * .5) {
    if (drReady(a, 'hunt', 8) && DR_GRP.wolf && DR_GRP.wolf.members.length > 1) { drWolfHunt(t); return; }
    if (drReady(a, 'howl', 9)) { drAct(a, 'howl', .5); for (const m of drNear(a.x, a.y, 3)) { m.chill = Math.max(m.chill || 0, 2.5); } drShock(a.x, a.y, 3, '170,220,255', .5, 4); floater(a.x, a.y, '아우~', '#c8e8ff', 13, 50); return; }
    if (drReady(a, 'neck', 6)) { drAct(a, 'bite', .95); for (let j = 0; j < 3; j++) later(.28 + j * .17, () => drTear(a, t, .35, { stun: .2 })); later(.45, () => { if (t.alive) { applyO(t, { burn: P.power * .35 }); floater(t.x, t.y, '출혈', '#ff8a7a', 12, t.def.h + 10); } }); return; }
    if (drReady(a, 'bite', 1.1)) { drAct(a, 'bite', .75); drFace(a, t.x, t.y); later(.3, () => drTear(a, t, .35)); later(.48, () => drTear(a, t, .3)); }
  } else drGo(a, t.x, t.y, S.spd, dt);
}
function drTear(a, m, mult, o = {}) {   // teeth in, then a wrench back: the prey is jerked toward the wolf, blood and tufts tear away toward it
  if (!m || !m.alive) return; drAHit(a, m, mult, Object.assign({ fxk: '-' }, o)); const dx = a.x - m.x, dy = a.y - m.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  if (!m.def.boss && canStand(m.x + ux * .08, m.y + uy * .08, m)) { m.x += ux * .08; m.y += uy * .08; }
  for (let i = 0; i < 7; i++) { const sp = 2 + rnd() * 3, j = (rnd() - .5) * 1.6; particle({ x: m.x, y: m.y, z: m.def.h * (.35 + rnd() * .3), vx: (ux + -uy * j) * sp, vy: (uy + ux * j) * sp * .6, vz: 20 + rnd() * 60, grav: 340, life: .3 + rnd() * .25, size: 1.6 + rnd() * 2, color: rnd() < .6 ? '#8a0e0e' : rnd() < .5 ? '#c42020' : '#6a5a4a' }); }
  const [X, Y] = drS(m.x, m.y), zz = m.def.h * .5; pfx({ x: m.x, y: m.y, dur: .22, ux, uy, top: (c, q) => { const k = q.t / q.dur, [X2, Y2] = drS(q.x, q.y); c.save(); c.globalAlpha *= 1 - k; c.strokeStyle = '#7a0c0c'; c.lineCap = 'round'; for (let j = -1; j <= 1; j++) { c.lineWidth = 2.2 - Math.abs(j) * .6; c.beginPath(); const sx = (q.ux - q.uy) * 1, sy = (q.ux + q.uy) * .5, L = Math.hypot(sx, sy) || 1; c.moveTo(X2 + j * 4, Y2 - zz + j * 3); c.lineTo(X2 + j * 4 + sx / L * (10 + 14 * k), Y2 - zz + j * 3 + sy / L * (10 + 14 * k)); c.stroke(); } c.restore(); } });
  if (bteIm()) { bteWound(m, .85); bteSpray(m, ux - uy * (rnd() - .5), uy + ux * (rnd() - .5), .7); return; }
  if (rnd() < .5) drFx('bl_burst', m.x, m.y, { z: zz, size: 46, cap: 6 });
  drBite(m, .65); }
// 덮치기: crouch, spring, fly at the prey and crash onto it; the leap's height is in the sheet itself, so the body stays on the ground line
function drPounce(a, t, mult, o = {}, then) {
  const sheet = !!A8_MAN.dsp_wolf_pounce_SE, T0 = sheet ? .22 : 0, TF = sheet ? .33 : .4, dur = sheet ? .8 : .45;
  drAct(a, 'pounce', dur); drFace(a, t.x, t.y); a.jump = 1; let x0 = a.x, y0 = a.y, hit = 0;
  pfx({ x: a.x, y: a.y, dur, upd: (e) => { if (e.t < T0) { drFace(a, t.x, t.y); x0 = a.x; y0 = a.y; return false; }
    const f = Math.min(1, (e.t - T0) / TF); if (t.alive && !hit) { const k = f * f * (3 - 2 * f); a.x = x0 + (t.x - x0) * k * .88; a.y = y0 + (t.y - y0) * k * .88; }
    a.z = sheet ? 0 : Math.sin(f * Math.PI) * 40;
    if (f < .5 && rnd() < .5) particle({ x: a.x, y: a.y, z: 4, vx: (rnd() - .5) * 2, vy: (rnd() - .5) * 2, vz: 10, grav: 60, life: .3, size: 3, color: 'rgba(150,130,105,.5)' });
    if (f >= 1 && !hit) { hit = 1; a.jump = 0; a.z = 0; if (t.alive) { drAHit(a, t, mult, Object.assign({ fxk: 'gn_impact' }, o)); drDust(t.x, t.y, 5); drBlood(t, .6); stopFrame(.03); } if (then) then(); }
    return e.t >= dur; } });
}
function drWolfHunt(t) {   // 무리 사냥: the pack fans out around the prey, then each wolf in turn springs in from its own side and tears at it
  const W = DR_GRP.wolf.members.filter(w => !w.dead), a0 = Math.atan2(P.y - t.y, P.x - t.x);
  W.forEach((w, i) => { const an = a0 + (i - (W.length - 1) / 2) * 1.9, R = 2.4 + t.def.r * .3;
    drAct(w, 'stalk', .3 + i * .45); w.busy = time + .3 + i * .45;
    later(i * .45, () => { if (w.dead || !t.alive) return; for (const r of [R, R * .8, R * .6]) { const gx = t.x + Math.cos(an) * r, gy = t.y + Math.sin(an) * r; if (canStand(gx, gy, false)) { w.x = gx; w.y = gy; break; } }
      drPounce(w, t, .8, { stun: .3, knock: .6 }, () => { for (let j = 0; j < 2; j++) later(.12 + j * .16, () => { if (w.dead || !t.alive) return; drFace(w, t.x, t.y); w.act = 'bite'; w.actT = .2; w.aDur = .5; w.busy = Math.max(w.busy || 0, time + .3); drTear(w, t, .45, { stun: .2 }); }); }); }); });
  ring(t.x, t.y, 1, 'rgba(170,220,255,.8)', .5, 3);
}
function drWolfRush() {   // just before they fade the three run straight through everything in front of the druid
  const W = (DR_GRP.wolf || {}).members?.filter(w => !w.dead) || []; const dx = P.fdx, dy = P.fdy;
  W.forEach((w, i) => { const sx = P.x + (-dy) * (i - 1) * .7, sy = P.y + dx * (i - 1) * .7; w.x = sx; w.y = sy; drAct(w, 'run', .5); w.t = Math.max(w.t, .55); drFace(w, sx + dx, sy + dy); const hit = new Set();
    pfx({ x: sx, y: sy, dur: .45, upd: (e) => { const f = Math.min(1, e.t / .45), x = sx + dx * 6 * f, y = sy + dy * 6 * f; if (canStand(x, y, false)) { w.x = x; w.y = y; } for (const m of monsters) if (m.alive && !hit.has(m) && dxy(w.x, w.y, m.x, m.y) < .8 + m.def.r * .5) { hit.add(m); drAHit(w, m, 1.1, { knock: 3, fxk: 'tm_claw' }); drBlood(m, .5); } if (rnd() < .6) particle({ x: w.x, y: w.y, z: 12, vx: -dx * 2, vy: -dy * 2, vz: 0, grav: 0, life: .3, size: 4, color: 'rgba(170,220,255,.7)', glow: true }); return f >= 1; } }); });
}
// 새: 쪼기 · 급강하 · 깃털 화살 · 날갯짓 돌풍 · 눈 쪼기 · 떼 폭풍
function drBird(a, dt) {
  const S = DRSUM.bird, G = DR_GRP.bird; const t = drTarget(a, 7);
  if (G && a === G.members[0] && a.t < .9 && !G.storm) { G.storm = 1; drBirdStorm(); }
  if (G && G.storm) { const an = time * 5 + a.i * TAU / S.n, R = 1.6; a.x += (G.sx + Math.cos(an) * R - a.x) * Math.min(1, dt * 8); a.y += (G.sy + Math.sin(an) * R - a.y) * Math.min(1, dt * 8); drFace(a, a.x - Math.sin(an), a.y + Math.cos(an)); return; }
  if (!t) { const an = time * 1.4 + a.i * TAU / S.n; drGo(a, P.x + Math.cos(an) * 1.2, P.y + Math.sin(an) * 1.2, S.spd, dt); return; }
  const d = dxy(a.x, a.y, t.x, t.y);
  if (drReady(a, 'dive', 5 + a.i * .4) && d < 6) { drAct(a, 'dive', .4); const x0 = a.x, y0 = a.y; pfx({ x: x0, y: y0, dur: .35, upd: (e) => { const f = Math.min(1, e.t / .35); if (t.alive) { a.x = x0 + (t.x - x0) * f; a.y = y0 + (t.y - y0) * f; } a.z = 40 * (1 - Math.sin(f * Math.PI) * .9); drFace(a, t.x, t.y); if (f >= 1) { if (t.alive) { drAHit(a, t, .9, { stun: .3, fxk: 'sw_impact' }); drBlood(t, .4); } return true; } } }); return; }
  if (drReady(a, 'feather', 4 + a.i * .3) && d < 6) { drAct(a, 'flap', .25); drFeathers(a, t); return; }
  if (a.i === 1 && drReady(a, 'gust', 8) && d < 4) { drAct(a, 'flap', .4); for (const m of drNear(a.x, a.y, 2.6)) drAHit(a, m, .3, { knock: 5 }); drShock(a.x, a.y, 2.6, '220,240,255', .4, 4); drFx('fx_smoke', a.x, a.y, { z: 10, size: 180, alpha: .6 }); for (let i = 0; i < 12; i++) { const an = rnd() * TAU; particle({ x: a.x, y: a.y, z: 20, vx: Math.cos(an) * 6, vy: Math.sin(an) * 6, vz: 0, grav: 0, life: .35, size: 2, color: '#e8f4ff', streak: true }); } return; }
  if (a.i === 2 && drReady(a, 'eye', 7) && d < 1.4) { drAct(a, 'peck', .4); t.blindT = time + 4; t.dmgBlind = 1; floater(t.x, t.y, '실명', '#c8c8c8', 12, t.def.h + 10); drAHit(a, t, .4); return; }
  if (d < 1.1) { if (drReady(a, 'peck', .55)) { drAct(a, 'peck', .15); drAHit(a, t, .35); } const an = time * 3 + a.i; drGo(a, t.x + Math.cos(an) * .6, t.y + Math.sin(an) * .6, S.spd, dt); }
  else drGo(a, t.x, t.y, S.spd, dt);
}
function drFeathers(a, t) { const base = Math.atan2(t.y - a.y, t.x - a.x);
  for (let j = -2; j <= 2; j++) { const an = base + j * .18, dx = Math.cos(an), dy = Math.sin(an), hit = new Set();
    pfx({ x: a.x, y: a.y, px: a.x, py: a.y, dx, dy, dur: .45, upd: (e, dt) => { e.px += e.dx * 11 * dt; e.py += e.dy * 11 * dt; for (const m of monsters) if (m.alive && !hit.has(m) && dxy(e.px, e.py, m.x, m.y) < .5 + m.def.r * .5) { hit.add(m); drAHit(a, m, .3); } return e.t >= e.dur; },
      top: (c, q) => { const [X, Y] = drS(q.px, q.py), sx = q.dx - q.dy, sy = (q.dx + q.dy) * .5, l = Math.hypot(sx, sy); c.strokeStyle = 'rgba(30,30,34,.9)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X - sx / l * 9, Y - 40 - sy / l * 9); c.lineTo(X + sx / l * 7, Y - 40 + sy / l * 7); c.stroke(); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 40, 8, '150,255,170', .5); } }); } }
// 떼 폭풍: the flock whips the air into a whirlwind: dust rising at its foot, a pale funnel of moving air, torn feathers and grit spinning up it
function drFeather(c, X, Y, s, rot, flip) { c.save(); c.translate(X, Y); c.rotate(rot); c.scale(s * flip, s); const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#1a1c20'); g.addColorStop(.6, '#2c3036'); g.addColorStop(1, '#4a5058'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-2, -4.2, 10, -.6); c.quadraticCurveTo(-1, 3.6, -10, 0); c.fill(); c.fillStyle = 'rgba(150,160,170,.55)'; c.fillRect(-10, -.35, 17, .7); c.restore(); }
function drBirdStorm() { const G = DR_GRP.bird; G.sx = P.x + P.fdx * 2; G.sy = P.y + P.fdy * 2; for (const b of G.members) if (!b.dead) b.t = Math.max(b.t, 1.6);
  const DU = [], FE = [], GR = []; for (let i = 0; i < 12; i++) DU.push({ an: rnd() * TAU, r: .5 + rnd() * 1.6, w: 4 + rnd() * 2, s: 30 + rnd() * 26, z: rnd() * 14 });
  for (let i = 0; i < 18; i++) FE.push({ an: rnd() * TAU, h: rnd(), w: 5 + rnd() * 3, sp: (rnd() - .5) * 12, sc: .7 + rnd() * .5, ph: rnd() * TAU });
  for (let i = 0; i < 40; i++) GR.push({ an: rnd() * TAU, h: rnd(), w: 6 + rnd() * 4, c: rnd() < .5 ? '120,105,80' : '160,145,115' });
  drDust(G.sx, G.sy, 14, '150,135,105', 1.4); let n = 0;
  pfx({ x: G.sx, y: G.sy, dur: 1.7, DU, FE, GR, upd: (e, dt) => { e.tk = (e.tk || 0) - dt; if (e.tk <= 0) { e.tk = .15; n++; const b = G.members[n % G.members.length]; for (const m of drNear(G.sx, G.sy, 2)) { drAHit(b, m, .25, { fxk: '-' }); if (!m.def.boss) { const an = Math.atan2(m.y - G.sy, m.x - G.sx) + .5; m.x += (G.sx + Math.cos(an) * 1 - m.x) * .12; m.y += (G.sy + Math.sin(an) * 1 - m.y) * .12; } } if (rnd() < .6) drDust(G.sx + (rnd() - .5) * 2.4, G.sy + (rnd() - .5) * 2.4, 2, '150,135,105', .8); }
      if (e.t > 1.45 && !e.out) { e.out = 1; drDust(G.sx, G.sy, 18, '150,135,105', 1.8); } return e.t >= e.dur; },
    top: (c, q) => { const [X, Y] = drS(q.x, q.y), k = q.t / q.dur, al = Math.min(1, q.t / .25, (1 - k) / .18), grow = Math.min(1, q.t / .4 + .2), H = 150 * grow;
      c.save();
      // dust boiling at the foot
      for (const d of q.DU) { const an = d.an + q.t * d.w, [dx, dy] = drS(q.x + Math.cos(an) * d.r * grow, q.y + Math.sin(an) * d.r * grow), cy = dy - d.z - 8, g = c.createRadialGradient(dx, cy, 1, dx, cy, d.s); g.addColorStop(0, `rgba(170,155,125,${.32 * al})`); g.addColorStop(1, 'rgba(170,155,125,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(dx, cy, d.s, d.s * .6, 0, 0, TAU); c.fill(); }
      // the funnel: no bands or rims, only many soft puffs of moving air strung along a rising spiral, so the whirlwind has no hard edge anywhere
      for (let i = 0; i < 44; i++) { const u = i / 43, an = u * TAU * 3.2 + q.t * 6, r = (.45 + u * 1.5) * grow, [px, py] = drS(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r), cy = py - 6 - u * H + Math.sin(q.t * 4 + i) * 4, R = 16 + u * 22, front = Math.sin(an) > 0 ? 1 : .6,
          g = c.createRadialGradient(px, cy, 0, px, cy, R); g.addColorStop(0, `rgba(222,226,228,${.13 * al * front})`); g.addColorStop(1, 'rgba(222,226,228,0)'); c.fillStyle = g; c.fillRect(px - R, cy - R, R * 2, R * 2); }
      // grit and torn feathers spinning up the funnel
      for (const g of q.GR) { const h = (g.h + q.t * .7) % 1, an = g.an + q.t * g.w, r = (.5 + h * 1.6) * grow, [gx, gy] = drS(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r); c.fillStyle = `rgba(${g.c},${.75 * al * (1 - h * .6)})`; c.fillRect(gx - 1, gy - 6 - h * H - 1, 2, 2); }
      for (const f of q.FE) { const h = (f.h + q.t * .55) % 1, an = f.an + q.t * f.w, r = (.45 + h * 1.5) * grow, [fx, fy] = drS(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r); c.globalAlpha = al * (h > .85 ? (1 - h) / .15 : 1); drFeather(c, fx, fy - 6 - h * H, f.sc, an + q.t * f.sp, Math.cos(q.t * 7 + f.ph) > 0 ? 1 : -.5); }
      c.restore(); } }); }
// 나무: 줄기 후려치기 · 휘감기 · 가지 뻗기 · 뿌리 솟기 · 낙엽 회오리 · 생명의 수액
function drTree(a, dt) {
  const S = DRSUM.tree, t = drTarget(a, 6.5);
  if (P.hp < P.maxhp * .75 && dxy(a.x, a.y, P.x, P.y) < 6 && drReady(a, 'sap', 7)) { drAct(a, 'cast', 1.1); const h = Math.round(P.maxhp * .06); P.hp = Math.min(P.maxhp, P.hp + h); floater(P.x, P.y, '+' + h, '#8fe39a', 14, 70); drSap(a); return; }
  if (!t) return drFollow(a, dt, S.spd, 2.2);
  const d = dxy(a.x, a.y, t.x, t.y); drFace(a, t.x, t.y);
  if (d < 4 && drReady(a, 'vine', 6)) { drAct(a, 'cast', 1.2); const ts = drNear(a.x, a.y, 3.8).filter(m => !m.def.boss).slice(0, 6);
    for (const m of ts) drVine(a, m); return; }
  if (d < 5.2 && drReady(a, 'branch', 5)) { drAct(a, 'thrust', 1.7); drReach(a, t); return; }
  if (d < 6 && drReady(a, 'root', 4)) { drAct(a, 'cast', 1.1); const x = t.x, y = t.y; later(.48, () => { for (const m of drNear(x, y, 1.3)) { drAHit(a, m, 1.2, { stun: .6, fxk: '-' }); drChips(m.x, m.y, m.def.h * .4, 4); m.z = 0; } drRootBurst(x, y); drShake(4, .25); stopFrame(.04); }); return; }
  if (drNear(a.x, a.y, 2.4).length >= 2 && drReady(a, 'leaf', 8)) { drAct(a, 'cast', 1.8); drLeafStorm(a); drDust(a.x, a.y, 8, '120,105,80', 1); return; }
  if (d < 1.6 + t.def.r * .5) { if (drReady(a, 'slam', 1.3)) { drAct(a, 'slam', 1.1); const ix = a.x + (t.x - a.x) * .8, iy = a.y + (t.y - a.y) * .8; later(.54, () => { for (const m of drNear(ix, iy, 1.5)) { drAHit(a, m, .9, { knock: 2, kx: ix, ky: iy, fxk: '-' }); drChips(m.x, m.y, m.def.h * .5, 4); } drImpact(ix, iy, 1.4); drShock(ix, iy, 1.5, '140,120,90', .4, 5); }); } }
  else drGo(a, t.x, t.y, S.spd, dt);
}
/* real wood: branch and leaf pictures (a8/fx_branch1, fx_branch2, fx_leaves) instead of drawn lines */
const DRI = {}; function drImg(n) { let im = DRI[n]; if (!im) { im = DRI[n] = new Image(); im.src = 'a8/' + n + '.webp'; } return im.complete && im.naturalWidth ? im : null; }
const DRPAT = {}; function drBark(c) { if (DRPAT.b) return DRPAT.b; const im = drImg('fx_branch1'); if (!im) return '#4a3220'; const cv = document.createElement('canvas'); cv.width = 160; cv.height = 32; cv.getContext('2d').drawImage(im, 40, 62, 150, 28, 0, 0, 160, 32); return DRPAT.b = c.createPattern(cv, 'repeat'); }
const DR_LEAF = [0, 1, 2, 4, 5, 6, 7];
function drLeafImg(c, li, X, Y, s, rot, flip) { const im = drImg('fx_leaves'); if (!im) return; c.save(); c.translate(X, Y); c.rotate(rot); c.scale(flip * s, s); c.drawImage(im, DR_LEAF[li % 7] * 48, 0, 48, 48, -24, -24, 48, 48); c.restore(); }
function drLeaf(x, y, z, vx, vy, vz, life) {   // one real leaf tumbling down
  pfx({ x, y, z, vx, vy, vz, dur: life || 1.3, li: Math.floor(rnd() * 7), sp: (rnd() - .5) * 9, sc: .3 + rnd() * .16,
    upd: (e, dt) => { e.x += e.vx * dt; e.y += e.vy * dt; e.vz = Math.max(-45, e.vz - 60 * dt); e.z = Math.max(0, e.z + e.vz * dt); const f = Math.max(0, 1 - dt * 1.6); e.vx *= f; e.vy *= f; return e.t >= e.dur; },
    top: (c, q) => { const [X, Y] = drS(q.x, q.y); c.save(); c.globalAlpha *= Math.min(1, (q.dur - q.t) / .35); drLeafImg(c, q.li, X + Math.sin(q.t * 5 + q.sp) * 5, Y - q.z, q.sc, q.t * q.sp, Math.cos(q.t * 7 + q.sp) > 0 ? 1 : -.6); c.restore(); } }); }
function drChips(x, y, z, n = 4) { for (let i = 0; i < n; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 2; particle({ x, y, z: z || 30, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6, vz: 60 + rnd() * 80, grav: 260, life: .4 + rnd() * .3, size: 2 + rnd() * 1.6, color: rnd() < .5 ? '#5a3c22' : '#3a2616' }); } }
// draws a branch picture from screen point (A,B) toward angle ang, len px; only the part that has grown out (g) shows, tip first, so it slides out of the hand
function drBranchImg(c, img, A, B, ang, len, g, thick) { const im = drImg(img); if (!im || g <= 0) return; const W = im.naturalWidth, H = im.naturalHeight, sw = W * .86 * g, dl = len * g, dh = H * (len / (W * .86)) * thick;
  c.save(); c.translate(A, B); c.rotate(ang); if (Math.cos(ang) < 0) c.scale(1, -1); c.drawImage(im, W - sw, 0, sw, H, 0, -dh * .45, dl, dh); c.restore(); }
// where the tree's hands are on the thrust sheet (sprite px from the feet anchor), per painted direction
const DR_HAND = { S: [-14, -62], SE: [68, -80], E: [80, -108], NE: [66, -132], N: [-28, -118] };
const DR_HAND_CAST = { S: [-15, -70], SE: [52, -60], E: [72, -88], NE: [53, -104], N: [-25, -100] };
function drHand(a, act = 'thrust') { const pd = pickDir('dsp_tree', act, a.sdx || 1, a.sdy ?? .5), H = act === 'cast' ? DR_HAND_CAST : DR_HAND, hd = H[pd ? pd[0] : 'SE'] || H.SE, s = .5 / .7, [x, y] = drS(a.x, a.y); return [x + hd[0] * s * (pd && pd[1] ? -1 : 1), y + hd[1] * s]; }
// 가지 뻗기: the tree plants its roots, thrusts both hands forward and real branches grow out of them in a wide fan, tearing at everything in front again and again, then pull back in
function drReach(a, t) {
  const bx = t.x - a.x, by = t.y - a.y, l = Math.hypot(bx, by) || 1, base = Math.atan2(by / l, bx / l), L = 5, HALF = .6, N = 6, br = [];
  for (let j = 0; j < N; j++) br.push({ an: base + (j / (N - 1) - .5) * 2 * HALF + (rnd() - .5) * .08, len: L * (.78 + rnd() * .22), j, img: j % 2 ? 'fx_branch2' : 'fx_branch1', th: .42 + rnd() * .12, dl: (j % 3) * .035, ph: rnd() * TAU, z1: 18 + rnd() * 26 });
  const grow = (e, b) => { const u = e.t - b.dl; return u < .26 ? 0 : u < .46 ? 1 - Math.pow(1 - (u - .26) / .2, 3) : u < 1.26 ? 1 : Math.max(0, 1 - (u - 1.26) / .2); };
  pfx({ x: a.x, y: a.y, dur: 1.55, tk: 0, br, upd: (e, dt) => { if (a.dead) return true; e.x = a.x; e.y = a.y; e.tk -= dt;
      if (e.t > .3 && e.t < .4 && !e.burst) { e.burst = 1; const [hx, hy] = [a.x + Math.cos(base) * .4, a.y + Math.sin(base) * .4]; drChips(hx, hy, 60, 8); for (let i = 0; i < 5; i++) drLeaf(hx, hy, 60 + rnd() * 20, Math.cos(base) * 2 + (rnd() - .5) * 2, Math.sin(base) * 2 + (rnd() - .5) * 2, 20, 1.2); shake(3); }
      if (e.t > .44 && e.t < 1.3 && e.tk <= 0) { e.tk = .2; for (const m of monsters) { if (!m.alive) continue; const vx = m.x - a.x, vy = m.y - a.y, dd = Math.hypot(vx, vy); if (dd > L + m.def.r * .5 || dd < .1) continue; let da = Math.atan2(vy, vx) - base; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > HALF + .2) continue; drAHit(a, m, .3, { stun: .25, fxk: '-' }); drChips(m.x, m.y, m.def.h * .5, 3); if (rnd() < .4) drLeaf(m.x, m.y, m.def.h * .6, (rnd() - .5) * 1.5, (rnd() - .5) * 1.5, 15, 1); } }
      if (e.t > .5 && e.t < 1.25 && rnd() < .25) { const b = br[Math.floor(rnd() * N)], f = .4 + rnd() * .6; drLeaf(a.x + Math.cos(b.an) * b.len * f, a.y + Math.sin(b.an) * b.len * f, b.z1 + 30, (rnd() - .5) * .8, (rnd() - .5) * .8, 0, 1.4); }
      return e.t >= e.dur; },
    top: (c, q) => { if (a.dead) return; const [HX, HY] = drHand(a); const ord = q.br.slice().sort((u, v) => Math.sin(u.an) - Math.sin(v.an));
      for (const b of ord) { const g = grow(q, b); if (g <= 0) continue; const sh = q.t > .46 && q.t < 1.26 ? Math.sin(q.t * 26 + b.ph) * .012 : 0, an = b.an + sh, [EX, EY] = drS(a.x + Math.cos(an) * b.len, a.y + Math.sin(an) * b.len), ey = EY - b.z1, ang = Math.atan2(ey - HY, EX - HX), len = Math.hypot(EX - HX, ey - HY);
        const side = (b.j % 2 ? 1 : -1) * 11, px = -Math.sin(ang) * side, py = Math.cos(ang) * side * .5;
        drBranchImg(c, b.img, HX + px, HY + py, ang, len, g, b.th); } } });
}
function drSap(a) {   // 생명의 수액: a stream of real leaves and sap drops drifts from the tree to the druid and melts into her
  for (let i = 0; i < 14; i++) { const d0 = i * .035, li = i % 7, sp = (rnd() - .5) * 8, off = (rnd() - .5) * 30;
    pfx({ x: a.x, y: a.y, dur: .75 + d0, li, sp, upd: (e) => e.t >= e.dur, top: (c, q) => { const u = (q.t - d0) / .75; if (u <= 0) return; const f = Math.min(1, u), [A, B] = drS(a.x, a.y), [X, Y] = drS(P.x, P.y), px = A + (X - A) * f, py = B - 70 + (Y - 50 - (B - 70)) * f - Math.sin(f * Math.PI) * (50 + off); c.save(); c.globalAlpha *= f > .85 ? (1 - f) / .15 : 1; drLeafImg(c, q.li, px, py, .3, q.t * q.sp, 1); c.restore(); if (f >= 1) return; } }); }
  later(.7, () => { drMotes(P.x, P.y, 10, DRC.leaf, 10, .7); ring(P.x, P.y, .8, 'rgba(150,220,120,.5)', .4, 2); }); }
function drBeam(a, x, y, rgb, dur) { pfx({ x: a.x, y: a.y, tx: x, ty: y, dur, top: (c, q) => { const k = q.t / q.dur, [A, B] = drS(a.x, a.y), [X, Y] = drS(q.tx, q.ty); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${rgb},${.6 * (1 - k)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(A, B - 60); c.quadraticCurveTo((A + X) / 2, Math.min(B, Y) - 110, X, Y - 40); c.stroke(); } }); }
// bark of the tree spirit itself (cut from its own sheet), so its vines are the same mossy olive wood
function drTreeBark(c) { if (DRPAT.t) return DRPAT.t; const A = A8.dsp_tree_walk_SE; if (!A || !A.img || !A.img.complete) return '#74784a'; const cv = document.createElement('canvas'); cv.width = 36; cv.height = 48; cv.getContext('2d').drawImage(A.img, 34, 74, 30, 40, 0, 0, 36, 48); return DRPAT.t = c.createPattern(cv, 'repeat'); }
function drVinePath(c, A, B, X, Y, g, lw, bk) { const ex = A + (X - A) * g, ey = B + (Y - B) * g; c.beginPath(); c.moveTo(A, B); c.bezierCurveTo(A + (X - A) * .3, B - 30, A + (X - A) * .7, Y - 30, ex, ey);
  c.strokeStyle = 'rgba(34,38,16,.7)'; c.lineWidth = lw + 2.5; c.stroke(); c.strokeStyle = '#7b8050'; c.lineWidth = lw; c.stroke(); c.save(); c.globalAlpha *= .85; c.strokeStyle = bk; c.stroke(); c.restore(); c.strokeStyle = 'rgba(190,200,140,.35)'; c.lineWidth = 1.4; c.stroke(); return [ex, ey]; }
// 휘감기: as the tree flings its arm out, a mossy vine of its own wood whips from its hand to the enemy, coils round it, drags it in, squeezes, lets go
// a strip of real bark texture (a8/fx_vine: mossy olive bark, the tree spirit's own colour) bent along a polyline [x, y, width]
function drStrip(c, P, off = 0, lit = 1) { const im = drImg('fx_vine'); if (!im) return; const W = im.naturalWidth, H = im.naturalHeight; let acc = off;
  for (let i = 1; i < P.length; i++) { const [x0, y0, w0] = P[i - 1], [x1, y1, w1] = P[i], L = Math.hypot(x1 - x0, y1 - y0); if (L < .3) continue; const w = (w0 + w1) / 2, sx = ((acc * 2) % W + W) % W, sw = Math.min(W - sx, Math.max(1, L * 2));
    c.save(); c.globalAlpha *= lit; c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.drawImage(im, sx, 0, sw, H, -.6, -w, L + 1.2, w * 2); c.restore(); acc += L; } }
function drVine(a, m) { const T0 = .42, T1 = .58, T2 = .74, T3 = 1.14, x0 = m.x, y0 = m.y, hx = a.x + (m.x - a.x) * .3, hy = a.y + (m.y - a.y) * .3;
  pfx({ x: m.x, y: m.y, dur: 1.35, upd: (e) => { if (e.t >= T0 && !e.s0) { e.s0 = 1; } if (e.t >= T1 && !e.s1) { e.s1 = 1; if (m.alive) { m.stun = Math.max(m.stun || 0, 1.2); drAHit(a, m, .2, { fxk: '-' }); drLeaf(m.x, m.y, 30, (rnd() - .5), (rnd() - .5), 10, 1); } }
      if (e.t > T2 && e.t < T3 && m.alive) { const f = (e.t - T2) / (T3 - T2), ff = f * f * (3 - 2 * f), nx = x0 + (hx - x0) * ff, ny = y0 + (hy - y0) * ff; if (canStand(nx, ny, m)) { m.x = nx; m.y = ny; } if (rnd() < .4) drDust(m.x, m.y, 1, '120,100,70', .4); }
      if (e.t >= T3 && !e.s3) { e.s3 = 1; if (m.alive) { drAHit(a, m, .5, { stun: .8, fxk: '-' }); drChips(m.x, m.y, m.def.h * .5, 5); } }
      e.x = m.x; e.y = m.y; return e.t >= e.dur; },
    top: (c, q) => { if (q.t < T0) return; const [A, B] = drHand(a, 'cast'), [X, Y] = drS(q.x, q.y);
      const g = q.t < T1 ? 1 - Math.pow(1 - (q.t - T0) / (T1 - T0), 2) : q.t < T3 ? 1 : Math.max(0, 1 - (q.t - T3) / .2), tight = q.t > T3 ? Math.max(0, 1 - (q.t - T3) / .2) : 1;
      // the vine itself: a real mossy-bark strip bent along the curve, thick at the tree's hand, thin where it reaches the enemy
      const P = [], N = 22, wob = q.t < T2 ? Math.sin(q.t * 30) * 4 * (1 - g * .5) : 0;
      for (let i = 0; i <= N; i++) { const u = i / N * g, t1 = 1 - u, mx = A + (X - A) * .5; P.push([t1 * t1 * t1 * A + 3 * t1 * t1 * u * (A + (X - A) * .3) + 3 * t1 * u * u * (A + (X - A) * .7) + u * u * u * X, t1 * t1 * t1 * B + 3 * t1 * t1 * u * (B - 34 + wob) + 3 * t1 * u * u * (Y - 60 - wob) + u * u * u * (Y - 28), 8.5 - 3.5 * (i / N)]); }
      c.save(); drStrip(c, P, 0);
      for (let j = 1; j <= 3; j++) { const k = Math.round(N * j / 4); if (j / 4 > g) break; const [bx, by] = P[k]; drLeafImg(c, j + 1, bx + (j % 2 ? 7 : -7), by - 5, .2, j % 2 ? .8 : -.8, j % 2 ? 1 : -1); }
      // the coil: the same bark wound round the enemy two and a half times, the turns behind it shaded
      if (q.t >= T1 && g > 0) { const rev = Math.min(1, (q.t - T1) / .16), sq = q.t > T2 ? 1 - Math.min(1, (q.t - T2) / .3) * .14 : 1, M = 46, H = [];
        for (let i = 0; i <= M * rev; i++) { const u = i / M, th = Math.PI * .5 + u * Math.PI * 5, r = (15 - u * 4) * sq * (.55 + tight * .45); H.push([X + Math.cos(th) * r, Y - 30 + u * 26 + Math.sin(th) * r * .34, 5.2 - u * 1.2, Math.sin(th)]); }
        c.globalAlpha *= tight; for (let i = 1; i < H.length; i++) if (H[i][3] < 0) drStrip(c, [H[i - 1], H[i]], i * 6, .6); for (let i = 1; i < H.length; i++) if (H[i][3] >= 0) drStrip(c, [H[i - 1], H[i]], i * 6, 1);
        drLeafImg(c, 2, X + 14, Y - 36, .22, .7, 1); drLeafImg(c, 5, X - 13, Y - 14, .2, -.5, -1); }
      c.restore(); } });
}
function drBranch(a, t) {   // a branch grows out long and straight, skewering everything on the line, and keeps tearing at it
  const dx0 = t.x - a.x, dy0 = t.y - a.y, l = Math.hypot(dx0, dy0) || 1, dx = dx0 / l, dy = dy0 / l, L = 6;
  pfx({ x: a.x, y: a.y, dx, dy, dur: 1.1, tk: 0, upd: (e, dt) => { e.tk -= dt; if (e.tk <= 0 && e.t > .15) { e.tk = .16; for (const m of monsters) { if (!m.alive) continue; const vx = m.x - e.x, vy = m.y - e.y, s = vx * dx + vy * dy; if (s < 0 || s > L * Math.min(1, e.t / .2)) continue; if (Math.abs(vx * dy - vy * dx) < .45 + m.def.r * .5) drAHit(a, m, .38, { stun: .15 }); } } return e.t >= e.dur; },
    top: (c, q) => { const k = q.t / q.dur, g = Math.min(1, q.t / .2), al = k < .75 ? 1 : 1 - (k - .75) / .25, [A, B] = drS(q.x, q.y), [X, Y] = drS(q.x + q.dx * L * g, q.y + q.dy * L * g);
      c.lineCap = 'round'; c.strokeStyle = `rgba(92,62,34,${al})`; c.lineWidth = 9; c.beginPath(); c.moveTo(A, B - 50); c.lineTo(X, Y - 30); c.stroke();
      c.strokeStyle = `rgba(150,110,70,${al})`; c.lineWidth = 3; c.beginPath(); c.moveTo(A, B - 53); c.lineTo(X, Y - 33); c.stroke();
      c.fillStyle = `rgba(110,190,80,${al})`; for (let j = 1; j < 7; j++) { const f = j / 7 * g, px = A + (X - A) * f / g, py = B - 50 + (Y - 30 - (B - 50)) * f / g; if (f > g) break; c.beginPath(); c.ellipse(px + (j % 2 ? 6 : -6), py - 5, 6, 3, j, 0, TAU); c.fill(); }
      c.fillStyle = `rgba(60,40,20,${al})`; c.beginPath(); c.moveTo(X + 6, Y - 30); c.lineTo(X - 4, Y - 26); c.lineTo(X - 2, Y - 35); c.fill(); } });
}
function drRootBurst(x, y) { drRocks(x, y, 8, 1.6, 150, '#6a5030'); drDust(x, y, 6, '110,90,60'); drChips(x, y, 10, 8);
  const R = []; for (let j = 0; j < 5; j++) R.push({ ox: (j - 2) * 8 + (rnd() - .5) * 5, ang: -Math.PI / 2 + (j - 2) * .24 + (rnd() - .5) * .15, len: 48 + rnd() * 24, img: j % 2 ? 'fx_branch2' : 'fx_branch1', dl: rnd() * .06 });
  pfx({ x, y, dur: .9, R, top: (c, q) => { const [X, Y] = drS(q.x, q.y);
    for (const r of q.R) { const u = q.t - r.dl, up = u < 0 ? 0 : u < .2 ? 1 - Math.pow(1 - u / .2, 2) : u < .62 ? 1 : Math.max(0, 1 - (u - .62) / .25); drBranchImg(c, r.img, X + r.ox, Y + 4, r.ang, r.len, up, .9); }
    c.fillStyle = 'rgba(40,28,16,.5)'; c.beginPath(); c.ellipse(X, Y + 2, 24, 7, 0, 0, TAU); c.fill(); } }); }
function drLeafStorm(a) { const LV = [], DU = []; for (let i = 0; i < 40; i++) LV.push({ an: rnd() * TAU, r: .4 + rnd() * 2, z: 6 + rnd() * 40, rise: 20 + rnd() * 50, w: 4.5 + rnd() * 3, li: i % 7, sp: (rnd() - .5) * 14, sc: .22 + rnd() * .14 });
  for (let i = 0; i < 9; i++) DU.push({ an: rnd() * TAU, r: .7 + rnd() * 1.5, w: 3 + rnd() * 1.5, s: 26 + rnd() * 22, z: rnd() * 18 });
  pfx({ x: a.x, y: a.y, dur: 1.8, tk: 0, LV, DU, upd: (e, dt) => { e.x = a.x; e.y = a.y; e.tk -= dt; if (e.tk <= 0) { e.tk = .25; for (const m of drNear(a.x, a.y, 2.4)) { drAHit(a, m, .25, { fxk: '-' }); if (rnd() < .5) drChips(m.x, m.y, m.def.h * .5, 2); } drDust(a.x + (rnd() - .5) * 3, a.y + (rnd() - .5) * 3, 2, '150,130,100', .7); }
      if (rnd() < .5) { const an = rnd() * TAU, r = .6 + rnd() * 1.8; particle({ x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r, z: 2, vx: -Math.sin(an) * 5, vy: Math.cos(an) * 5 * .6, vz: 30 + rnd() * 50, grav: 60, life: .5, size: 1.2 + rnd(), color: rnd() < .5 ? '#7a6a50' : '#9a8a6a' }); }
      if (e.t > 1.55 && !e.out) { e.out = 1; for (let i = 0; i < 12; i++) { const an = rnd() * TAU; drLeaf(a.x + Math.cos(an) * 1.5, a.y + Math.sin(an) * 1.5, 30 + rnd() * 40, Math.cos(an) * 3.5, Math.sin(an) * 3.5, 10, 1.3); } } return e.t >= e.dur; },
    top: (c, q) => { const k = q.t / q.dur, al = Math.min(1, q.t / .25, (1 - k) / .15), grow = Math.min(1, q.t / .35 + .25);
      c.save(); for (const d of q.DU) { const an = d.an + q.t * d.w, [dx, dy] = drS(q.x + Math.cos(an) * d.r * grow, q.y + Math.sin(an) * d.r * grow), g = c.createRadialGradient(dx, dy - d.z - 6, 1, dx, dy - d.z - 6, d.s); g.addColorStop(0, `rgba(185,168,135,${.2 * al})`); g.addColorStop(1, 'rgba(185,168,135,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(dx, dy - d.z - 6, d.s, d.s * .55, 0, 0, TAU); c.fill(); } c.restore();
      c.save(); for (const l of q.LV) { const r = l.r * grow, z = l.z + l.rise * k; for (let g = 2; g >= 0; g--) { const tt = q.t - g * .035, an = l.an + tt * l.w, [lx, ly] = drS(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r); c.globalAlpha = al * (g ? .22 / g : 1); drLeafImg(c, l.li, lx, ly - z - Math.sin(tt * 3 + l.sp) * 6, l.sc, tt * l.sp, Math.cos(tt * 8 + l.sp) > 0 ? 1 : -.6); } } c.restore(); } }); }
// 골렘: 바위 주먹 · 점프 착지 · 돌 떨구기 · 돌 굴리기 · 바위 던지기 · 돌 방패
function drGolem(a, dt) {
  const S = DRSUM.golem, t = drTarget(a, 7);
  if (!t) return drFollow(a, dt, S.spd, 2.4);
  const d = dxy(a.x, a.y, t.x, t.y); drFace(a, t.x, t.y);
  if (drNear(P.x, P.y, 3).length >= 2 && drReady(a, 'guard', 10)) { drAct(a, 'cast', .5); a.taunt = time + 4; a.guardT = time + 4; for (const m of drNear(a.x, a.y, 5)) { m.aggro = true; } floater(a.x, a.y, '도발', '#e8d8b0', 13, 86); drShock(a.x, a.y, 2, DRC.stone, .5, 6); drFx('gd_ring', a.x, a.y, { z: 0, size: 200 }); return; }
  if (d > 1.8 && d < 5.5 && drReady(a, 'leap', 7)) { drAct(a, 'leap', .75); a.jump = 1; const x0 = a.x, y0 = a.y, tx = t.x, ty = t.y;
    pfx({ x: x0, y: y0, dur: .7, upd: (e) => { const f = Math.min(1, e.t / .7); const x = x0 + (tx - x0) * f, y = y0 + (ty - y0) * f; if (canStand(x, y, false)) { a.x = x; a.y = y; } a.z = Math.sin(f * Math.PI) * 90; if (f >= 1) { a.z = 0; a.jump = 0; for (const m of drNear(a.x, a.y, 2)) drAHit(a, m, 1.8, { stun: 1, knock: 3 }); drShock(a.x, a.y, 2.2, DRC.stone, .5, 8); drCrack(a.x, a.y, 1.4, 2.5); drFx('fx63_3', a.x, a.y, { z: 0, size: 240 }); drImpact(a.x, a.y, 2.6); return true; } } }); return; }
  if (d < 6 && drReady(a, 'drop', 6)) { drAct(a, 'cast', .6); for (let j = 0; j < 5; j++) { const an = rnd() * TAU, r = rnd() * 1.6, x = t.x + Math.cos(an) * r, y = t.y + Math.sin(an) * r; later(.2 + j * .12, () => drFallRock(a, x, y)); } return; }
  if (d < 6.5 && drReady(a, 'roll', 6)) { drAct(a, 'cast', .5); drRollRock(a, t); return; }
  if (d > 2 && d < 6.5 && drReady(a, 'throw', 3.5)) { drAct(a, 'throw', .5); drThrowRock(a, t); return; }
  if (d < 1.5 + t.def.r * .5) { if (drReady(a, 'punch', 1)) { drAct(a, 'slam', .35); later(.18, () => { if (t.alive) { drAHit(a, t, 1, { knock: 2.5 }); drImpact(t.x, t.y, 1.2); } }); } }
  else drGo(a, t.x, t.y, S.spd, dt);
}
function drRockDraw(c, X, Y, r, rot) { c.save(); c.translate(X, Y); c.rotate(rot); const g = c.createRadialGradient(-r * .35, -r * .35, 1, 0, 0, r); g.addColorStop(0, '#b8b2a6'); g.addColorStop(1, '#5a554e'); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 7; i++) { const an = i / 7 * TAU, rr = r * (.8 + ((i * 37) % 5) / 20); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,36,30,.6)'; c.lineWidth = 1; c.stroke(); c.restore(); }
function drFallRock(a, x, y) { pfx({ x, y, dur: .4, top: (c, q) => { const k = Math.min(1, q.t / .32), [X, Y] = drS(q.x, q.y); c.fillStyle = `rgba(0,0,0,${.25 * k})`; ell(c, X, Y, 14 * k, 6 * k); if (k < 1) drRockDraw(c, X, Y - 320 * (1 - k) - 10, 13, q.t * 8); }, upd: (e) => { if (e.t >= .32 && !e.hit) { e.hit = 1; for (const m of drNear(e.x, e.y, .9)) drAHit(a, m, .9, { stun: .3 }); drImpact(e.x, e.y, 1.2); } return e.t >= e.dur; } }); }
function drRollRock(a, t) { const dx0 = t.x - a.x, dy0 = t.y - a.y, l = Math.hypot(dx0, dy0) || 1, dx = dx0 / l, dy = dy0 / l, hit = new Set();
  pfx({ x: a.x, y: a.y, dx, dy, dur: .9, upd: (e, dt) => { const nx = e.x + e.dx * 8 * dt, ny = e.y + e.dy * 8 * dt; if (!canStand(nx, ny, false)) { drRocks(e.x, e.y, 10, 2, 140, '#8a8680'); return true; } e.x = nx; e.y = ny; for (const m of monsters) if (m.alive && !hit.has(m) && dxy(e.x, e.y, m.x, m.y) < .75 + m.def.r * .5) { hit.add(m); drAHit(a, m, 1.4, { knock: 3.5, kx: e.x - e.dx, ky: e.y - e.dy, stun: .3 }); } if (rnd() < .5) drDust(e.x, e.y, 1, '130,126,118', .5); if (e.t >= e.dur) drRocks(e.x, e.y, 10, 2, 140, '#8a8680'); return e.t >= e.dur; },
    top: (c, q) => { const [X, Y] = drS(q.x, q.y); c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, X, Y, 20, 8); drRockDraw(c, X, Y - 22, 22, q.t * 14 * (q.dx - q.dy >= 0 ? 1 : -1)); } }); }
function drThrowRock(a, t) { const x0 = a.x, y0 = a.y, tx = t.x, ty = t.y;
  pfx({ x: x0, y: y0, dur: .55, top: (c, q) => { const f = Math.min(1, q.t / .5), [X, Y] = drS(x0 + (tx - x0) * f, y0 + (ty - y0) * f); if (f < 1) drRockDraw(c, X, Y - 70 - Math.sin(f * Math.PI) * 90 * (1 - f * .3), 12, q.t * 10); },
    upd: (e) => { if (e.t >= .5 && !e.hit) { e.hit = 1; for (const m of drNear(tx, ty, 1.2)) drAHit(a, m, 1.1, { knock: 2, kx: tx, ky: ty }); drShock(tx, ty, 1.2, DRC.stone, .3, 4); drImpact(tx, ty, 1.5); } return e.t >= e.dur; } }); }

/* ---------- drawing the spirits (stand-in figures until their own sheets are made) ---------- */
const DR_SPR = { wolf: 'dsp_wolf', bird: 'dsp_crow', tree: 'dsp_tree', golem: 'dsp_golem' };
const DR_SC = { golem_punch: 1.28, golem_smash: 1.58, golem_throw: 1.35, tree_slam: 1.16, wolf_run: .6, wolf_bite: 1.2, wolf_tear: .6, wolf_pounce: .6 };   // attack sheets were rendered smaller than the walk sheet: scale them back up so the body keeps its size
function drSprAct(a) {   // which painted sheet plays now, and which frame
  const k = a.drs, mv = a.mvT && time - a.mvT < .15, one = (act, n) => { const M = A8_MAN[DR_SPR[k] + '_' + act + '_SE']; if (!M) return null; const f = a.actT * 1000 / M.ms; return f < M.n ? [act, f] : null; };
  let r = null;
  if (k === 'wolf') { if (a.act === 'bite' && a.busy > time && A8_MAN.dsp_wolf_tear_SE) r = ['tear', Math.min(24, a.actT / (a.aDur || .7) * 25)]; else if (a.act === 'pounce' && a.busy > time) r = A8_MAN.dsp_wolf_pounce_SE ? ['pounce', Math.min(24, a.actT / (a.aDur || .8) * 25)] : ['run', a.actT * 1000 / 30]; else if (a.act === 'howl' && a.busy > time) r = ['tear', Math.min(6, a.actT * 16)]; if (!r) { const M = A8_MAN.dsp_wolf_run_SE; r = mv || (a.act === 'run' && a.busy > time) ? ['run', time * 1000 / M.ms + a.seed * 7] : [A8_MAN.dsp_wolf_tear_SE ? 'tear' : 'bite', 0]; } }
  else if (k === 'bird') { const M = A8_MAN.dsp_crow_flap_SE; r = ['flap', time * 1000 / M.ms * (a.act === 'dive' && a.actT < .4 ? .5 : 1) + a.seed * 5]; }
  else if (k === 'tree') { if (a.act === 'slam') r = one('slam'); else if (a.act === 'thrust') r = one('thrust'); else if (a.act === 'cast') r = one('cast'); if (!r) { const M = A8_MAN.dsp_tree_walk_SE; r = ['walk', mv ? time * 1000 / M.ms : 0]; } }
  else if (k === 'golem') { if (a.act === 'slam') r = one('punch'); else if (a.act === 'leap') r = one('smash'); else if (a.act === 'throw') r = one('throw'); else if (a.act === 'cast') r = one('smash'); if (!r) { const M = A8_MAN.dsp_golem_walk_SE; r = ['walk', mv ? time * 1000 / M.ms : 0]; } }
  return r;
}
function drDrawSum(c, a) {
  const [x, y] = drS(a.x, a.y), z = a.z || 0, fade = Math.min(1, a.t / .6, (time - a.born) / .4), fl = (a.sdx || 1) < 0 ? -1 : 1, mv = a.mvT && time - a.mvT < .15;
  c.save(); c.globalAlpha *= Math.max(0, fade);
  if (!a.D.fly || a.drs === 'bird') { c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x, y, a.drs === 'bird' ? 6 : a.drs === 'wolf' ? 14 : 22, a.drs === 'bird' ? 2.5 : a.drs === 'wolf' ? 5 : 8); }
  const red = P.drGiant > time, guard = P.drGuard > time || a.guardT > time;
  let drawn = false; const sa = drSprAct(a);
  if (sa) { try { const tear = a.drs === 'wolf' && a.act === 'bite' && a.busy > time ? 1 : 0; drawn = drawA8(c, DR_SPR[a.drs], sa[0], sa[1], x, y - z, a.sdx || 1, a.sdy ?? .5, { ox: tear * Math.sin(Math.min(1, a.actT / (a.aDur || .7)) * Math.PI) * 7, scale: (DR_SC[a.drs + '_' + sa[0]] || 1) / .7, tints: P.drGiant > time ? [['#ff3a1a', .32 + Math.sin(time * 6) * .08]] : (a.hitT > time ? [['#ffffff', .5]] : null) }); } catch (_) { drawn = false; } }
  if (!drawn) { c.translate(x, y - z); c.scale(fl, 1);
    if (a.drs === 'wolf') drPaintWolf(c, a, mv); else if (a.drs === 'bird') drPaintBird(c, a); else if (a.drs === 'tree') drPaintTree(c, a, mv); else drPaintGolem(c, a, mv); }
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; const h = DRSUM[a.drs].h;
  rgGlow(c, x, y - z - h * .5, h * .6, red ? DRC.red : DRC.spirit, (red ? .3 : .07) * fade);
  if (guard) { c.strokeStyle = `rgba(200,180,140,${.5 + Math.sin(time * 6) * .2})`; c.lineWidth = 2; mgEll(c, x, y - z - h * .45, .5 + h / 200); c.stroke(); }
  if (P.roar > 0) { c.strokeStyle = `rgba(255,210,74,${.35 + Math.sin(time * 6) * .15})`; c.lineWidth = 1.5; isoRing(c, a.x, a.y, .55); c.stroke(); }
  c.restore();
  if (a.solid && a.hp < a.maxhp) { const w = 28, hy = y - z - h - 10; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x - w / 2 - 1, hy - 1, w + 2, 5); c.fillStyle = '#9fe08a'; c.fillRect(x - w / 2, hy, w * Math.max(0, Math.min(1, a.hp / a.maxhp)), 3); }
  { const w = 22, hy = y - z - DRSUM[a.drs].h - 4; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - w / 2, hy, w, 2); c.fillStyle = '#8fd0ff'; c.fillRect(x - w / 2, hy, w * Math.max(0, a.t / a.dur), 2); }
}
function drPaintWolf(c, a, mv) {   // a spectral wolf: a pale blue-grey body, legs in a running gait
  const t = time * (mv ? 14 : 3) + a.seed, bob = mv ? Math.abs(Math.sin(t)) * 3 : Math.sin(t) * 1, atk = a.actT < .2;
  c.translate(0, -bob); const body = '#9fb4c8', dark = '#5e7286';
  c.strokeStyle = dark; c.lineWidth = 3.4; c.lineCap = 'round';
  for (const [lx, ph] of [[-11, 0], [-6, Math.PI], [8, Math.PI * .5], [13, Math.PI * 1.5]]) { const sw = mv ? Math.sin(t + ph) * 6 : 0; c.beginPath(); c.moveTo(lx, -14); c.lineTo(lx + sw, -2); c.stroke(); }
  c.fillStyle = body; c.beginPath(); c.ellipse(0, -18, 16, 8, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-14, -20); c.quadraticCurveTo(-26, -26 + Math.sin(t) * 3, -28, -16); c.lineTo(-15, -16); c.fill();   // tail
  const hx = atk ? 20 : 16; c.beginPath(); c.ellipse(hx, -24, 8, 6.5, -.2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(hx + 4, -26); c.lineTo(hx + 15, -22); c.lineTo(hx + 4, -20); c.fill();   // muzzle
  c.fillStyle = dark; c.beginPath(); c.moveTo(hx - 4, -29); c.lineTo(hx - 2, -37); c.lineTo(hx + 2, -29); c.fill(); c.beginPath(); c.moveTo(hx + 1, -29); c.lineTo(hx + 4, -36); c.lineTo(hx + 6, -28); c.fill();
  c.fillStyle = '#e8fff8'; c.beginPath(); c.arc(hx + 3, -26, 1.4, 0, TAU); c.fill();
  if (atk) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 8, -23); c.lineTo(hx + 14, -21); c.stroke(); }
}
function drPaintBird(c, a) {   // a crow: black body, wings beating
  const t = time * 16 + a.seed * 3, w = Math.sin(t) * 9; c.fillStyle = '#18181c';
  c.beginPath(); c.ellipse(0, -6, 7, 3.6, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(7, -7.5, 3, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(9, -8); c.lineTo(14, -7); c.lineTo(9, -6); c.fill();
  c.beginPath(); c.moveTo(-6, -6); c.lineTo(-12, -4); c.lineTo(-11, -8); c.fill();
  c.beginPath(); c.moveTo(-2, -7); c.quadraticCurveTo(-6, -16 - w, -12, -12 - w * 1.4); c.lineTo(2, -6); c.fill();
  c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(4, -15 - w * .7, 2, -12 - w); c.lineTo(3, -6); c.fill();
  c.fillStyle = '#c8ffd8'; c.beginPath(); c.arc(8, -8, .9, 0, TAU); c.fill();
}
function drPaintTree(c, a, mv) {   // a walking spirit tree: root feet, a bark trunk with a glowing face, branch arms, a leafy crown
  const t = time * (mv ? 6 : 1.5) + a.seed, sw = Math.sin(t) * (mv ? 4 : 1.5), atk = a.actT < .35 && a.act === 'slam', cast = a.act === 'cast' && a.actT < .6;
  c.strokeStyle = '#4a3018'; c.lineWidth = 6; c.lineCap = 'round';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 8, -16); c.quadraticCurveTo(s * 12 + (mv ? Math.sin(t + s) * 5 : 0), -6, s * 16 + (mv ? Math.sin(t + s) * 6 : 0), 0); c.stroke(); }
  const g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#5a3a1e'); g.addColorStop(.5, '#8a6034'); g.addColorStop(1, '#4a2e16');
  c.fillStyle = g; c.beginPath(); c.moveTo(-13, -12); c.quadraticCurveTo(-16, -40, -10, -62); c.lineTo(10, -62); c.quadraticCurveTo(16, -40, 13, -12); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,24,10,.6)'; c.lineWidth = 1.2; for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(j * 6, -14); c.quadraticCurveTo(j * 7 + 2, -36, j * 5, -58); c.stroke(); }
  c.fillStyle = cast ? '#d8ffb0' : '#a8f090'; c.beginPath(); c.ellipse(-4, -46, 2.4, 1.6, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(5, -46, 2.4, 1.6, 0, 0, TAU); c.fill();
  c.strokeStyle = '#3a2412'; c.lineWidth = 2; c.beginPath(); c.arc(0, -38, 4, .2, Math.PI - .2); c.stroke();
  c.strokeStyle = '#5a3a1e'; c.lineWidth = 5;
  const ar = atk ? -1.1 : cast ? -.7 : sw * .03; c.beginPath(); c.moveTo(10, -52); c.quadraticCurveTo(22, -56 + ar * 10, 26, -44 + ar * 30); c.stroke(); c.beginPath(); c.moveTo(-10, -52); c.quadraticCurveTo(-22, -54, -24, -42 - sw); c.stroke();
  for (const [cx, cy, r, col] of [[-12, -70, 15, '#3f7a2c'], [12, -72, 16, '#4a8a32'], [0, -84, 18, '#58a03a'], [-4, -66, 12, '#66b046'], [8, -62, 10, '#3a6e28']]) { c.fillStyle = col; c.beginPath(); c.arc(cx + Math.sin(t * .5 + cx) * 1.2, cy, r, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(200,255,160,.35)'; c.beginPath(); c.arc(-2, -88, 7, 0, TAU); c.fill();
}
function drPaintGolem(c, a, mv) {   // a golem of stacked boulders with moss and glowing eyes
  const t = time * (mv ? 7 : 1.5) + a.seed, st = mv ? Math.sin(t) : 0, atk = a.actT < .35 && a.act === 'slam', thr = a.act === 'throw' && a.actT < .5;
  const rock = (x, y, rx, ry, col) => { const g = c.createRadialGradient(x - rx * .4, y - ry * .5, 1, x, y, Math.max(rx, ry)); g.addColorStop(0, col); g.addColorStop(1, '#4a4640'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
  rock(-9 + st * 3, -9, 7, 9, '#9a958c'); rock(9 - st * 3, -9, 7, 9, '#9a958c');
  rock(0, -34, 20, 18, '#aaa59a');
  c.fillStyle = '#5e8a3a'; c.beginPath(); c.ellipse(-6, -48, 10, 4, -.3, 0, TAU); c.fill();
  rock(0, -57, 11, 9, '#b4afa4');
  c.fillStyle = '#c8ffb0'; c.beginPath(); c.arc(-3.5, -58, 1.8, 0, TAU); c.arc(4, -58, 1.8, 0, TAU); c.fill();
  const ra = atk ? -1 : thr ? -1.6 : st * .3; rock(22 + Math.cos(ra) * 2, -36 + ra * 10, 8, 11, '#a09b90'); rock(-22, -32 - st * 2, 8, 11, '#a09b90');
  if (thr) drRockDraw(c, 24, -60, 9, 0);
}


/* ===== 잔인 ===== */
function drFrontFoe(r = 1.6) { return drNear(P.x + P.fdx * .8, P.y + P.fdy * .8, r).find(m => !m.def.boss) || drNear(P.x, P.y, r + .4)[0]; }
function drPull(T, d, dt, k = 18) { if (!T || T.def.boss) return; const hx = P.x + P.fdx * d, hy = P.y + P.fdy * d; if (canStand(hx, hy, T)) { T.x += (hx - T.x) * Math.min(1, dt * k); T.y += (hy - T.y) * Math.min(1, dt * k); } }
function drGore(m, n = 10, toX, toY) {   // blood and torn fur flung off a wound
  if (!m) return; const ax = toX != null ? toX - m.x : 0, ay = toY != null ? toY - m.y : 0, al = Math.hypot(ax, ay) || 1;
  for (let i = 0; i < n; i++) { const an = rnd() * TAU, sp = 1.5 + rnd() * 3; particle({ x: m.x, y: m.y, z: m.def.h * (.3 + rnd() * .4), vx: Math.cos(an) * sp + ax / al * 2, vy: (Math.sin(an) * sp + ay / al * 2) * .6, vz: 30 + rnd() * 90, grav: 360, life: .35 + rnd() * .3, size: 1.8 + rnd() * 2.4, color: rnd() < .65 ? '#8a0c0c' : rnd() < .5 ? '#c82020' : '#5a4a3a' }); }
  drFx('bl_burst', m.x, m.y, { z: m.def.h * .5, size: 70, cap: 8 }); }
function drBleed(m, mult, dur = 4) { if (!m || !m.alive) return; applyO(m, { burn: P.power * mult }); m.drBleedT = time + dur; floater(m.x, m.y, '출혈', '#ff6a5a', 12, m.def.h + 12); }
function drBite(m, big = 1) { if (typeof bteIm === 'function' && bteIm()) { bteWound(m, Math.max(.8, Math.min(1.35, big * 1.05))); return; }   // what a bite leaves: two crescents of deep tooth punctures welling up dark red, blood running down from them
  const sgn = rnd() < .5 ? 1 : -1, P0 = []; for (const row of [-1, 1]) for (let j = -3; j <= 3; j++) P0.push([j * 3.6 * big, row * (4.5 + Math.abs(j) * .5) * big, (Math.abs(j) === 2 ? 2.2 : 1.5) * big]);
  pfx({ x: m.x, y: m.y, dur: 1.1, mon: m, P0, upd: (e) => { if (e.t < .5 && rnd() < .5 && e.mon.alive) particle({ x: e.mon.x + (rnd() - .5) * .15, y: e.mon.y, z: e.mon.def.h * .5, vx: (rnd() - .5) * .3, vy: 0, vz: -10, grav: 200, life: .5, size: 1.4 + rnd(), color: '#7a0a0a' }); return e.t >= e.dur; },
    top: (c, q) => { const mm = q.mon; if (!mm.alive) return; const [X, Y] = drS(mm.x, mm.y), cy = Y - mm.def.h * .55, al = q.t < .7 ? 1 : 1 - (q.t - .7) / .4, g = Math.min(1, q.t / .06);
      c.save(); c.globalAlpha *= al; c.translate(X, cy); c.rotate(.25 * sgn);
      for (const [px, py, r] of q.P0) { const rr = r * g; const gr = c.createRadialGradient(px, py, 0, px, py, rr * 2.2); gr.addColorStop(0, 'rgba(40,0,0,.95)'); gr.addColorStop(.45, 'rgba(120,8,8,.8)'); gr.addColorStop(1, 'rgba(150,10,10,0)'); c.fillStyle = gr; c.beginPath(); c.arc(px, py, rr * 2.2, 0, TAU); c.fill(); }
      c.restore(); } }); }
const drJaw = drBite;
// 물어뜯기: lunge, sink the teeth into the neck, wrench the head three times, leave it bleeding hard
function drMaul(a, lv) { const T = drFrontFoe(); P.drMove = { kind: 'maul', t: 0, D: 1.55, m: T, n: 0 }; drMo(A8_MAN.char_mage_1_maul_SE ? 'maul' : 'atk'); if (T) setFace(T.x - P.x, T.y - P.y); }
function drMaulTick(M, dt) { P.walk = 0; const T = M.m && M.m.alive ? M.m : null;
  if (T && M.t > .3 && M.t < 1.2) { drPull(T, .85, dt); T.stun = Math.max(T.stun || 0, .3); }
  const at = [.58, .78, .98]; if (M.n < 3 && M.t >= at[M.n]) { const i = M.n++;
    if (T) { drHit(T, 1.1, { color: '#ff8a7a', fxk: '-' }); bteTear(T, P.x - T.x, P.y - T.y, i % 2 ? -1 : 1, 1.3); if (!bteIm()) { drJaw(T, 1.25); drGore(T, 12, P.x, P.y); } stopFrame(.05); drShake(4, .12); if (!T.def.boss) { const s = i % 2 ? 1 : -1; T.x += -P.fdy * .12 * s; T.y += P.fdx * .12 * s; } } }
  if (!M.done && M.t >= 1.12) { M.done = 1; if (T) { drBleed(T, 1.6, 5); drGore(T, 16, P.x, P.y); } }
  if (M.t >= M.D) drEnd(); return true; }
// 처형: grab it in both forepaws, lift it, and tear it apart; the blood bursts over everything round it
function drExec(a, lv) { const T = drFrontFoe(); P.drMove = { kind: 'exec', t: 0, D: 1.75, m: T, rk: 0 }; drMo(A8_MAN.char_mage_1_exec_SE ? 'exec' : 'bearroar'); if (T) setFace(T.x - P.x, T.y - P.y); }
function drExecTick(M, dt) { P.walk = 0; const T = M.m && M.m.alive ? M.m : null;
  // hunched over it, arms crossed in an X, clawing it to pieces
  if (T && M.t > .3 && M.t < 1.2) { drPull(T, .8, dt); T.stun = Math.max(T.stun || 0, .4); M.rk -= dt; if (M.t > .45 && M.rk <= 0) { M.rk = .18; drHit(T, .45, { color: '#ff7a6a', fxk: '-' }); drGore(T, 5, P.x, P.y); drFx('tm_claw', T.x, T.y, { z: T.def.h * .5, size: 46, rot: drRot(-P.fdy + P.fdx * (rnd() - .5), P.fdx + P.fdy * (rnd() - .5)), alpha: .55, cap: 6, flip: rnd() < .5 }); drShake(2, .08); } }
  // the arms fling wide: torn open
  if (!M.done && M.t >= 1.18) { M.done = 1; const x = T ? T.x : P.x + P.fdx * .8, y = T ? T.y : P.y + P.fdy * .8;
    if (T) { const low = T.hp / T.maxhp < .3 ? 1.6 : 1; drHit(T, 3.6 * low, { stun: 1, color: '#ff5a4a', fxk: '-' }); drGore(T, 34); floater(T.x, T.y, '처형', '#ff4a3a', 18, T.def.h + 22); }
    for (const m of drNear(x, y, 2.2)) if (m !== T) { drHit(m, 1.2, { knock: 1.5, kx: x, ky: y, fxk: '-' }); drBleed(m, .6, 4); drGore(m, 5); }
    drDust(x, y, 8, '120,30,20', .9); drMark(x, y, .45, 9); stopFrame(.1); drShake(9, .3); flash(.06, '160,0,0'); }
  if (M.t >= M.D) drEnd(); return true; }
// 내동댕이치기: clamp it in the jaws, heave it up and hurl it into the nearest pack; it lands like a boulder
function drToss(a, lv) { const T = drFrontFoe(); let tx = P.x + P.fdx * 4, ty = P.y + P.fdy * 4;
  if (T) { const far = monsters.filter(m => m.alive && m !== T && dist(m, P) < 7.5).sort((u, v) => drNear(v.x, v.y, 1.8).length - drNear(u.x, u.y, 1.8).length)[0]; if (far) { tx = far.x; ty = far.y; } setFace(T.x - P.x, T.y - P.y); }
  P.drMove = { kind: 'toss', t: 0, D: 1.15, m: T, tx, ty }; drMo('atk'); later(.4, () => drMo('atk2')); }
function drTossTick(M, dt) { P.walk = 0; const T = M.m && M.m.alive ? M.m : null;
  if (T && M.t < .45) { drPull(T, .6, dt); T.stun = Math.max(T.stun || 0, .6); if (!M.bit && M.t > .18) { M.bit = 1; drHit(T, .9, { fxk: '-' }); drJaw(T, 1.1); drGore(T, 8, P.x, P.y); } if (!T.def.boss) T.z = Math.min(34, (T.z || 0) + dt * 90); }
  if (!M.thrown && M.t >= .48) { M.thrown = 1; setFace(M.tx - P.x, M.ty - P.y); drShake(4, .1);
    if (T && !T.def.boss) { const x0 = T.x, y0 = T.y, tx = M.tx, ty = M.ty, D = .5;
      pfx({ x: x0, y: y0, dur: D, upd: (e) => { if (!T.alive) return true; const f = Math.min(1, e.t / D), nx = x0 + (tx - x0) * f, ny = y0 + (ty - y0) * f; T.x = nx; T.y = ny; T.z = 34 + Math.sin(f * Math.PI) * 70 * (1 - f * .3) - 34 * f; T.stun = Math.max(T.stun || 0, .5);
        if (f >= 1) { T.z = 0; if (!canStand(T.x, T.y, T)) { T.x = x0; T.y = y0; } drTossLand(T, tx, ty); return true; } return false; } }); }
    else if (T) drTossLand(T, T.x, T.y); }
  if (M.t >= M.D) drEnd(); return true; }
function drTossLand(T, x, y) { if (T.alive) drHit(T, 2.6, { stun: 1, fxk: '-' }); for (const m of drNear(x, y, 1.9)) if (m !== T) drHit(m, 1.8, { stun: .8, knock: 2.5, kx: x, ky: y, fxk: '-' });
  drGore(T, 10); drShock(x, y, 1.9, '150,120,90', .45, 6); drCrack(x, y, 1.2, 1.8); drDust(x, y, 12, '130,110,85', 1.2); drImpact(x, y, 2); }

/* ===== 포효(버프) · 토글 · 버프 ===== */
function drRoar(a, lv) { later(.36, () => drRoarGo(a, lv)); }
function drRoarGo(a, lv) { if (!P.alive) return; P.roar = 6; setTb('곰의 포효', 6, [['speed', .15, .015]], lv); drFx('fx63_15', P.x + P.fdx * .4, P.y + P.fdy * .4, { z: 70, size: 230 }); drFx('fx_dust', P.x, P.y, { z: 8, size: 300 }); drFx('gd_ring', P.x, P.y, { z: 0, size: 300 }); stopFrame(.1); flash(.08, '255,220,140'); drShock(P.x, P.y, 4.2, '255,240,200', .8, 3); aoe(P.x, P.y, 3, 0, { stun: .8 }); drShock(P.x, P.y, 3, DRC.gold, .5, 6); floater(P.x, P.y, '포효', '#ffd24a', 18, 80); shake(7); drSpiritPulse(DRC.gold); }
function drThreat(a, lv) { later(.3, () => drThreatGo(a, lv)); }
function drThreatGo(a, lv) { if (!P.alive) return; drFx('fx63_15', P.x + P.fdx * .4, P.y + P.fdy * .4, { z: 70, size: 210, alpha: .85 }); later(.08, () => { for (const m of drNear(P.x, P.y, 3.2)) { drHit(m, 1.2, { color: '#ff9a7a' }); m.vuln = Math.max(m.vuln || 0, 6); drFx('dk_ring', m.x, m.y, { z: 2, size: 70, cap: 12 }); } drShock(P.x, P.y, 3.2, '255,110,80', .5, 6); drFx('rd_burst', P.x, P.y, { z: 30, size: 220 }); drFx('fx_dust', P.x, P.y, { z: 8, size: 260 }); stopFrame(.08); floater(P.x, P.y, '위협', '#ff8a6a', 16, 80); shake(6); drSpiritPulse('255,110,80'); }); }
function drGuardian(a, lv) { later(.32, () => drGuardianGo(a, lv)); }
function drGuardianGo(a, lv) { if (!P.alive) return; P.roar = 10; P.thirst = 10; P.drGuard = time + 10; try { setTb('대지의 수호곰', 10, [['armor', 30, 4]], lv); } catch (_) { } for (const m of drNear(P.x, P.y, 3)) drHit(m, 2, { knock: 2 }); drShock(P.x, P.y, 3, DRC.earth, .6, 8); drFx('fx63_3', P.x, P.y, { z: 0, size: 300 }); drFx('gd_burst', P.x, P.y, { z: 40, size: 240 }); drImpact(P.x, P.y, 2.6); floater(P.x, P.y, '대지의 수호곰!', '#e8d8a8', 18, 84); drSpiritPulse(DRC.earth);
  for (const G of Object.values(DR_GRP)) for (const s of G.members) if (!s.dead) { drRocks(s.x, s.y, 6, 1.2, 120); drFx('fx63_3', s.x, s.y, { z: 0, size: 120, cap: 14 }); } }
function drGiant(a, lv) {   // 대곰 강림: the body flares red and grows; the spirits catch the same fire
  P.drGiant = time + 10.3;
  later(.32, () => { for (const m of drNear(P.x, P.y, 3.6)) drHit(m, 4, { stun: 1.2, knock: 3, color: '#ff8a6a' }); drCrack(P.x, P.y, 2.6, 3); drDust(P.x, P.y, 26, '125,105,82', 2.4); drRocks(P.x, P.y, 22, 2.6, 220); drFx('fx_dust', P.x, P.y, { z: 8, size: 360 }); stopFrame(.14); drShake(12, .4); drMark(P.x, P.y, .7, 10); drDustWave(P.x, P.y, 3.6);
    flash(.12, '120,20,10'); floater(P.x, P.y, '대곰 강림!', '#ff7a5a', 20, 96); drSpiritPulse(DRC.red); for (const m of drNear(P.x, P.y, 3.6)) drGore(m, 6); });
}
function drSpiritPulse(rgb) { for (const G of Object.values(DR_GRP)) for (const s of G.members) if (!s.dead) { ring(s.x, s.y, .9, `rgba(${rgb},.85)`, .45, 3); drMotes(s.x, s.y, 20, rgb, 6); } }
function drNap(a, lv) {   // 동면: curl up for a moment and get the breath back
  P.drMove = { kind: 'nap', t: 0, D: 1.2 }; P.drBall = 2;
  const hp = Math.round(P.maxhp * .22), mp = Math.round(P.maxmp * .3);
  for (let i = 0; i < 4; i++) later(.2 + i * .25, () => { if (!P.alive) return; P.hp = Math.min(P.maxhp, P.hp + hp / 4); P.mp = Math.min(P.maxmp, P.mp + mp / 4); drMotes(P.x, P.y, 20, '140,210,255', 5, .8); });
  later(1.2, () => { floater(P.x, P.y, `+${hp} · 정신력 +${mp}`, '#8fd0ff', 14, 80); rgBuffBurst('140,210,255'); drFx('fx_heal', P.x, P.y, { z: 0, size: 160 }); });
}
function drCommune(a, lv) {   // 자연과의 교감: paws on the ground, the forest's breath fills the druid
  P.drCommune = time + 10;
  const mp = Math.round(P.maxmp * .25); for (let i = 0; i < 5; i++) later(i * .2, () => { if (!P.alive) return; P.mp = Math.min(P.maxmp, P.mp + mp / 5); for (let j = 0; j < 4; j++) { const an = rnd() * TAU, r = 1.5 + rnd(); particle({ x: P.x + Math.cos(an) * r, y: P.y + Math.sin(an) * r, z: 4, vx: -Math.cos(an) * r * 2, vy: -Math.sin(an) * r * 2, vz: 40, grav: 0, life: .5, size: 3, color: '#9ff08a', glow: true }); } });
  drShock(P.x, P.y, 2, DRC.leaf, .6, 4); drFx('pr_bloom', P.x, P.y, { z: 0, size: 220 }); drFx('fx63_40', P.x, P.y, { z: 30, size: 200 }); later(.3, () => { rgBuffBurst(DRC.leaf); floater(P.x, P.y, '자연과의 교감', '#9ff08a', 15, 80); });
}
function drThorns(src, amt) { if (!src || !src.alive || !DR.tog(DR_IDX.thorn)) return; const lv = skLv(1, DR_IDX.thorn) || 1; dmgMonster(src, Math.max(1, amt * (.6 + .05 * (lv - 1))), { noCrit: true, color: '#b8e080', nofx: true }); sparks(src.x, src.y, '#a8d870', 4, src.def.h * .5); }

/* ===== bear poses: on all fours to move, up on two legs to fight ===== */
function drMo(act) { if (!P.alive || !DR.on()) return; if (act === 'atk') { P.drAlt = !P.drAlt; if (P.drAlt) { if (A8['char_mage_1_atk2_SE']) act = 'atk2'; else a8Want('char_mage_1_atk2_'); } } P.skT = 0; P.skA = act; if (!A8['char_mage_1_' + act + '_SE']) a8Want('char_mage_1_' + act + '_'); }
const DR_MO = { '물어뜯기': 'maul', '처형': 'exec', '내동댕이치기': 'atk', '앞발 후려치기': 'atk', '그리즐리 클로': 0, '베어 허그': 0, '대지 강타': 'bearslam', '대지의 수호곰': 'bearslam', '대곰 강림': 'bearslam',
  '곰의 포효': 'bearroar', '위협의 포효': 'bearroar', '늑대 무리': 'bearroar', '새 떼': 'bearroar', '정령의 나무': 'bearroar', '돌 골렘': 'bearroar', '두꺼운 가죽': 'bearroar', '굶주린 곰': 'bearroar', '자연과의 교감': 'bearslam' };

/* ===== the skill book ===== */
function druidRework2() {
  ALLY.drsum = DRSUM_D; const F = CLASSES.mage.forms[1], S = F.s, by = {}, IC = {};
  // the upright bear swings one paw at a time, slower and heavier: 0.85s a swing, the same damage per second as before
  Object.assign(F.basic, { cd: .85, delay: .4, mult: +(F.basic.mult * .85 / .55).toFixed(2) });
  for (let i = 0; i < S.length; i++) { by[S[i].name] = S[i]; IC[S[i].name] = ICONS[`mage:1:${i}`]; }
  const cp = n => Object.assign({}, by[n] || {});
  const D = [
    // 발톱
    { name: '앞발 후려치기', g: '掌', mp: 10, cd: 4, desc: '거대한 앞발로 후려쳐 280% 피해, 35% 확률로 1.4초 기절(기절한 적은 계속 공격받음). 발톱 자국 세 줄이 허공에 잔상으로 남고, 맞은 적 주변 1.5칸에 120% 스플래시 피해', fn: drSwipe, ic: '앞발 후려치기' },
    { name: '렌드', g: '裂', mp: 12, cd: 6, desc: '앞으로 4.6칸을 파고들며 양 앞발로 번갈아 4번 할퀴어 각 130% 피해와 출혈. 마지막 일격은 적을 밀쳐냄', fn: drRend, ic: '렌드' },
    { name: '그리즐리 클로', g: '爪', mp: 22, cd: 10, desc: '양 앞발로 쉴 새 없이 할퀴며 앞뒤로 세 번 오감(할퀼 때마다 45%). 휩쓸린 적은 곰 앞에 끌려 모이고, 마지막에 모인 무리를 크게 할퀴어 180% 피해. 휘두를 때마다 잔상이 남음', fn: drGrizzly, ic: '그리즐리 클로' },
    { name: '베어 허그', g: '抱', mp: 18, cd: 9, desc: '6칸 안의 적 바로 앞까지 달려가 낚아채 붙잡고(60% × 3), 뛰어올라 근처 적 무리 위로 내리꽂아 320% 피해. 충격파가 퍼져 주변 3.2칸의 적에게 80% 범위 피해와 1.5초 기절', fn: drHug, ic: '광란의 발톱' },
    // 대지
    { name: '베어 리프', g: '躍', mp: 12, cd: 5, rng: 6, desc: '몸을 공처럼 말아 가까운 적에게 세 번 튕겨 날아가 착지마다 반경 1.5칸에 160% 피해(마지막 220%)와 밀쳐내기', fn: drLeapBall, ic: '베어 리프' },
    { name: '그리즐리 볼', g: '球', mp: 20, cd: 12, desc: '공처럼 몸을 만 채 3초 동안 이리저리 튕겨 다님. 부딪힌 적마다 90% 피해와 밀쳐내기, 튕길수록 빨라지고 다음 적에게 날아감. 끝에 크게 튕겨 내려앉으며 반경 2.6칸 220% 충격파와 기절', fn: drPinball, ic: '페럴 스핀' },
    { name: '대지 강타', g: '震', mp: 16, cd: 8, desc: '두 앞발로 땅을 내리쳐 앞쪽 부채꼴 3.8칸의 땅을 무너뜨림. 꺼진 땅 위의 적은 220% 피해와 1초 기절', fn: drQuake, ic: '대지 강타' },
    { name: '육중한 돌진', g: '突', mp: 14, cd: 6, desc: '네 발로 짧게 내달려 처음 부딪힌 적을 어깨로 들이받아 220% 피해와 크게 밀쳐내기, 주변 적도 110%로 튕겨 냄', fn: drCharge, ic: '육중한 돌진' },
    // 자연 (정령)
    { name: '늑대 무리', g: '狼', mp: 22, cd: 16, desc: '정령 늑대 세 마리가 땅에서 뛰쳐나와 15초 동안 함께 싸움. 물어뜯기·덮치기·포위 사냥·목덜미 물기·늑대 울음을 스스로 쓰고, 사라지기 직전 일직선으로 무리 돌격. 시간을 채우고 사라지면 소환 정신력의 40%, 쓰러지면 20%가 돌아옴', fn: (a, lv) => drSummon('wolf', lv), ic: '월광 베기' },
    { name: '새 떼', g: '鴉', mp: 18, cd: 14, desc: '까마귀 다섯 마리가 12초 동안 머리 위를 따라다니며 쪼기·급강하·깃털 화살·날갯짓 돌풍·눈 쪼기를 스스로 쓰고, 사라지기 직전 떼 폭풍으로 연속 피해. 시간을 채우고 사라지면 소환 정신력의 40%가 돌아옴', fn: (a, lv) => drSummon('bird', lv), ic: '달빛 폭풍' },
    { name: '정령의 나무', g: '樹', mp: 30, cd: 22, desc: '정령의 나무가 땅속에서 솟아나 20초 동안 따라다니며 싸움. 줄기 후려치기·휘감기(적을 묶어 끌어모음)·가지 뻗기(두 손에서 진짜 나뭇가지가 앞쪽 넓은 부채꼴로 쭉 뻗어 나가 닿은 적 모두에게 연속 피해)·뿌리 솟기·낙엽 회오리·생명의 수액(드루이드 회복)을 스스로 씀. 시간을 채우면 소환 정신력의 40%, 쓰러지면 20%가 돌아옴', fn: (a, lv) => drSummon('tree', lv), ic: '달빛 포효' },
    { name: '돌 골렘', g: '岩', mp: 32, cd: 24, desc: '돌 골렘이 땅에서 일어나 20초 동안 따라다니며 싸움. 바위 주먹·점프 착지·돌 떨구기·돌 굴리기·바위 던지기·돌 방패(적의 공격을 끌어옴)를 스스로 씀. 시간을 채우면 소환 정신력의 40%, 쓰러지면 20%가 돌아옴', fn: (a, lv) => drSummon('golem', lv), ic: '블러드 문 크래시' },
    // 잔인
    { name: '물어뜯기', g: '咬', mp: 14, cd: 6, desc: '앞의 적에게 달려들어 목덜미를 물고 머리를 세 번 흔들어 뜯음(각 110%). 뜯을 때마다 적이 좌우로 휘둘리고, 끝나면 5초 동안 강한 출혈', fn: drMaul, ic: '굶주린 곰' },
    { name: '처형', g: '刑', mp: 20, cd: 10, desc: '앞의 적을 붙잡고 몸을 웅크려 양팔을 X자로 교차하며 마구 쥐어뜯은 뒤(45%씩 여러 번), 양팔을 크게 펼쳐 찢어 360% 피해(체력 30% 이하면 1.6배). 피가 터져 주변 2.2칸의 적에게 120% 피해와 출혈', fn: drExec, ic: '광란의 발톱' },
    { name: '내동댕이치기', g: '擲', mp: 18, cd: 9, desc: '앞의 적을 물어 들어 올려 가장 많이 모인 적 무리에 집어던짐. 던진 적 260%, 떨어진 자리 1.9칸에 180% 피해와 기절', fn: drToss, ic: '두꺼운 가죽' },
    { name: '대곰 강림', g: '熊', mp: 40, cd: 30, desc: '온몸이 붉게 타오르며 몸집이 커져 주변 3.6칸에 400% 피해와 기절. 10초 동안 나와 정령의 피해 30% 증가, 정령도 붉은 빛을 두름', fn: drGiant, ic: '대곰 강림', bal: 1 },
    // 토글
    Object.assign(cp('찢는 발톱'), { ic: '찢는 발톱', desc: '켜 두면 기본 공격이 일정 확률로 출혈을 일으켜 3초 동안 지속 피해. 정령의 공격도 35% 확률로 출혈을 일으킴' }),
    Object.assign(cp('포식자 본능'), { ic: '포식자 본능' }),
    Object.assign(cp('자연의 회복'), { ic: '자연의 회복', desc: '켜 두면 생명력 회복 +50% (레벨이 오를수록 더 강해짐), 소환된 정령도 초당 생명력 2% 회복 · 켜 있는 동안 정신력이 계속 소모되고, 바닥나면 꺼짐' }),
    { name: '가시 가죽', g: '棘', tog: 'aura', aura: [['armor', 12, 2]], mpS: 1.2, mp: 0, cd: 0, ic: '광포', desc: '켜 두면 나와 정령을 때린 적에게 받은 피해의 60%(레벨마다 +5%)를 가시로 되돌림, 방어 +12 · 켜 있는 동안 정신력이 계속 소모되고, 바닥나면 꺼짐' },
    // 버프 (포효는 정령에게도 걸림)
    { name: '곰의 포효', g: '吼', mp: 15, cd: 14, desc: '포효해 주변 3칸의 적 0.8초 기절, 6초 동안 나와 정령의 피해 20%·공격 속도 35%·이동 속도 15% 증가', fn: drRoar, ic: '곰의 포효' },
    { name: '위협의 포효', g: '威', mp: 14, cd: 14, desc: '포효해 주변 120% 피해, 6초 동안 적이 받는 피해 30% 증가(정령의 공격에도 적용)', fn: drThreat, ic: '위협의 포효' },
    { name: '대지의 수호곰', g: '熊', mp: 40, cd: 32, desc: '대지의 수호곰으로 각성해 주변 200% 피해, 10초 동안 피해·공격 속도·흡수 증가와 방어 +30(두꺼운 가죽). 각성하는 동안 정령들에게 바위 갑옷이 둘러져 받는 피해 40% 감소', fn: drGuardian, ic: '대지의 수호곰' },
    { name: '동면', g: '眠', mp: 0, cd: 30, desc: '1.2초 동안 웅크려 숨을 고르며 생명력 22%와 정신력 30%를 회복', fn: drNap, ic: '야성 해방' }
  ];
  const G = GAUGE['mage:1'];
  for (let i = 0; i < 24; i++) { const o = D[i], s = S[i] || (S[i] = {}); const ic = IC[o.ic]; delete o.ic; for (const k of Object.keys(s)) delete s[k];
    Object.assign(s, { cd: 0 }, o); delete s.req; delete s.pre; delete s.fin;
    if (G && s.name === G.fin) { s.fin = 1; s.desc += ` · [${G.n} 마무리] 모은 ${G.n}을 모두 써서 중첩마다 피해 +${Math.round(G.per * 100)}%, ${G.tip}`; }
    if (ic != null) ICONS[`mage:1:${i}`] = ic; }
  S.length = 24;
  Object.assign(DR_IDX, { wolf: 8, bird: 9, tree: 10, golem: 11, bleed: 16, regen: 18, thorn: 19 });
  const LINES = [['발톱', '#ffd8a0', [0, 1, 2, 3]], ['대지', '#d8b880', [4, 5, 6, 7]], ['자연', '#a8e890', [8, 9, 10, 11]], ['잔인', '#ff6a5a', [12, 13, 14, 15]], ['토글', '#c8e8a0', [16, 17, 18, 19]], ['버프', '#a8d8ff', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  try { SK_LINES.mage[1] = LINES; const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.mage[1] = o; } catch (_) { }
  // hooks
  // the bear's basic swipe leaves claw marks, not a sword arc
  const FXD0 = fx; fx = function (key, x, y, o = {}) { if (key === 'fx_slash' && DR.on() && !DR.inFx) { DR.inFx = 1; try { const r = drRot(P.fdx, P.fdy); const fl = P.atkN % 2 === 0; FXD0('tm_claw', x, y, Object.assign({}, o, { size: (o.size || 96) * .58, rot: r, flip: fl, alpha: .85, speed: 1 })); FXD0('fx63_24', x, y, Object.assign({}, o, { size: (o.size || 96) * .6, rot: r, flip: fl, alpha: .5, speed: 1 })); FXD0('sw_impact', x, y, { z: o.z, size: 46, cap: 8 }); if (P.form === 1 && !P.drMove) { stopFrame(.045); shake(5); drShake(4, .12); FXD0('fx_dust', x, y, { z: 4, size: 90, alpha: .55 }); } } finally { DR.inFx = 0; } return; } return FXD0.apply(this, arguments); };
  const SMO0 = skMotion; skMotion = function (sk) { if (DR.on() && sk) { if (sk.tog) { P.skT = 99; return; } const m = DR_MO[sk.name]; if (m) drMo(m); else P.skT = 99; return; } return SMO0.apply(this, arguments); };
  const UA0 = updAllies; updAllies = function (dt) { UA0(dt); try { if (P) { drSumTick(dt); } } catch (e) { console.warn('drSum', e); } };
  const DA0 = drawAlly; drawAlly = function (c, a) { if (a && a.drs) return drDrawSum(c, a); return DA0.apply(this, arguments); };
  const HA0 = hurtAlly; hurtAlly = function (a, amt) { if (a && a.drs) { a.hitT = time + .08; if (P.drGuard > time || a.guardT > time) amt *= .6; } return HA0.call(this, a, amt); };
  const MA0 = monsterAttack; monsterAttack = function (m, T) { const r = MA0.apply(this, arguments); try { if (T && T.drs && m && m.alive) later(.12, () => drThorns(m, m.dmg * .5)); } catch (_) { } return r; };
  const HP1 = hurtPlayer; hurtPlayer = function (amt, src) { const r = HP1.apply(this, arguments); try { if (DR.on() && src && src.alive && src.def) drThorns(src, amt); } catch (_) { } return r; };
  const DPA0 = drawPlayerAt; let drPl = 0;
  const DP0 = drawPlayer; drawPlayer = function (c) { drPl = 1; try { return DP0.apply(this, arguments); } finally { drPl = 0; } };
  drawPlayerAt = function (c, cls, form, x, y) {
    if (!drPl || !DR.on()) return DPA0.apply(this, arguments);
    if (P.drBall) { if (P.drBall === 2) { drDrawBall(c, x, y); c.save(); c.fillStyle = 'rgba(200,230,255,.85)'; c.font = 'bold 12px sans-serif'; c.fillText('z', x + 14, y - 46 - Math.sin(time * 3) * 4); c.font = 'bold 9px sans-serif'; c.fillText('z', x + 22, y - 56 - Math.sin(time * 3 + 1) * 4); c.restore(); return true; } P.drSpin = P.drSpin || 0; drDrawBall(c, x, y); return true; }
    if (P.drGiant > time) { const left = P.drGiant - time, k = Math.min(1, (10 - left) / .3, left / .5), s = 1 + .3 * k;
      c.save(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y); const pu = .55 + Math.sin(time * 6) * .25; c.shadowColor = `rgba(255,50,20,${pu * k})`; c.shadowBlur = 26 * k;
      let r; try { r = DPA0.apply(this, arguments); } finally { c.restore(); }
      const args = arguments;
      for (const [f, al, op] of [['blur(8px) brightness(.5) sepia(1) saturate(14) hue-rotate(-22deg) brightness(1.5)', .6, 'lighter'], ['brightness(.5) sepia(1) saturate(14) hue-rotate(-18deg) brightness(1.2)', .38, 'source-over']]) {
        c.save(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y); c.globalAlpha = al * k * (.75 + .25 * Math.sin(time * 6)); c.globalCompositeOperation = op; c.filter = f;
        try { DPA0.apply(this, args); } catch (_) { } c.restore(); }
      c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, x, y - 50 * s, 70 * s, DRC.red, .3 * pu * k); c.restore();
      if (rnd() < .3) particle({ x: P.x + (rnd() - .5) * .6, y: P.y + (rnd() - .5) * .6, z: 20 + rnd() * 50, vx: 0, vy: 0, vz: 40 + rnd() * 40, grav: 0, life: .5, size: 2 + rnd() * 2, color: '#ff6a3a', glow: true });
      return r; }
    return DPA0.apply(this, arguments);
  };
  // 2026-12-16 스킬 효과가 곰의 동작을 덮어 버리지 않게: 스킬·공격 동작 중에는 효과를 다 그린 뒤 곰을 한 번 더 위에 그린다
  { let lastPA = null; const DPA1 = drawPlayerAt;
    drawPlayerAt = function (c) { if (drPl && DR.on()) lastPA = { a: Array.prototype.slice.call(arguments), look: CUR_LOOK, skt: CUR_SKT, ska: CUR_SKA, al: c.globalAlpha }; return DPA1.apply(this, arguments); };
    window.drOverFx = c => { const L = lastPA; lastPA = null;
      if (!L || !DR.on() || !P.alive || P.stealth > 0) return;
      const busy = (P.skT ?? 99) < 1.6 || (P.actT ?? 99) < .7 || P.drMove || P.drBall || P.drGiant > time;
      if (!busy) return;
      c.save(); c.globalAlpha = Math.min(L.al, .9); c.shadowBlur = 0; c.shadowColor = 'transparent';
      const l0 = CUR_LOOK, t0 = CUR_SKT, a0 = CUR_SKA; CUR_LOOK = L.look; CUR_SKT = L.skt; CUR_SKA = L.ska; drPl = 1;
      try { DPA1.apply(null, L.a); } catch (_) { } finally { drPl = 0; CUR_LOOK = l0; CUR_SKT = t0; CUR_SKA = a0; c.restore(); } };
    // 곰 몸 바로 위에서 터지는 효과는 조금 옅게 (적에게 맞는 효과는 그대로)
    const FXB = fx; fx = function (key, x, y, o) { try { if (DR.on() && P && dxy(x, y, P.x, P.y) < .7 && o && !o.ground) { o = Object.assign({}, o); o.alpha = (o.alpha ?? 1) * .6; } } catch (_) { } return FXB.call(this, key, x, y, o); }; }
  // stats for the giant form: hits harder for as long as it burns
  const DM0 = dmgMonster; dmgMonster = function (m, base, o = {}) { if (P && P.drGiant > time && DR.on() && !(o && o.ally)) base *= 1.3; return DM0.call(this, m, base, o); };
  // the old spell book points come back once
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.dr2 = P.dr2 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments); DR_GRP = {};
    P.dr2 = save ? (save.dr2 || 0) : 2;
    if (P.cls === 'mage' && P.dr2 < 2) { let n = 0; for (const k in P.skills) if (k.startsWith('1:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      P.skills['1:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1);
      if (P.bars && P.bars[1]) P.bars[1] = P.bars[1].map(() => null); if (P.atk && P.atk[1]) P.atk[1] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('1:')) delete P.tog[k];
      setTimeout(() => toast('드루이드 스킬이 발톱·대지·자연·잔인·토글·버프 24개로 바뀌어 드루이드 스킬 포인트를 모두 돌려받았어요', 'gold'), 2200); }
    P.dr2 = 2; return r; };
}
// 렌드: 할퀴기 동작을 빠르게 (한 번 휘두르는 데 약 0.34초)
{ const PRR = prSkRate; prSkRate = function () { if (P && P.cls === 'mage' && P.form === 1 && P.drMove && P.drMove.kind === 'rend') return 2.6; return PRR.apply(this, arguments); }; }

// 앞발 후려치기 (2026-12-18): 멈춰 세우던 기절 대신 확률 기절. 기절하면 머리 위에 별과 '기절' 표시가 뜨고, 기절한 채로 계속 맞음
const DR_SWIPE_STUN = .35;
function drDaze(m, d) {
  if (!m || !m.alive) return; const was = (m.stun || 0) > 0; m.stun = Math.max(m.stun || 0, d);
  if (!was) try { floater(m.x, m.y, '기절!', '#ffe070', 15, m.def.h + 18); } catch (_) { }
  if (m.drDazeFx && SKFX.includes(m.drDazeFx)) return;
  m.drDazeFx = pfx({ x: m.x, y: m.y, dur: 30, upd: () => !m.alive || !(m.stun > 0),
    top: (c, q) => { const X = isoX(m.x, m.y), Y = isoY(m.x, m.y) - (m.def.h || 60) - 12 - (m.drLift || 0), t = time;
      c.save(); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = 'rgba(255,220,120,.55)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X, Y, 15, 5, 0, 0, TAU); c.stroke();
      for (let k = 0; k < 3; k++) { const a = t * 4.5 + k * TAU / 3, sx = X + Math.cos(a) * 15, sy = Y + Math.sin(a) * 5, front = Math.sin(a) > 0, r = front ? 5 : 3.6;
        c.globalAlpha = front ? 1 : .6; c.fillStyle = '#ffd84a'; c.strokeStyle = '#8a5a00'; c.lineWidth = 1; c.beginPath();
        for (let j = 0; j < 10; j++) { const an = -Math.PI / 2 + j * Math.PI / 5 + t * 2, rr = j % 2 ? r * .45 : r; c.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr); }
        c.closePath(); c.fill(); c.stroke(); }
      c.restore(); } });
}
