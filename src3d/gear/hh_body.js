/* ===== 스킬 타격감: 맞은 몬스터가 잠깐 멈췄다가, 스킬 동작이 끝나는 순간 터져 나간다 (2026-12-16) =====
   스킬(기본 공격이 아닌 동작)로 몬스터를 때리면 그 몬스터는 그 자리에 붙잡힌다: 하얗게 번쩍이며 잘게 떨고, 밀려나지 않는다.
   붙잡는 시간은 그 스킬 동작이 끝날 때까지(스킬마다 다름). 동작이 끝나는 순간 한꺼번에 터진다:
   부푸는 몸, 터지는 불꽃과 파편, 짧은 흔들림, 그리고 그동안 받은 밀치기(없으면 플레이어 반대쪽으로)를 한 번에 받는다.
   - 한 번에 붙잡는 시간은 길어야 0.7초(긴 회전 스킬에서도 굳어 버리지 않게)
   - 보스는 0.12초만 멈추고 밀려나지 않는다(보스전 흐름 유지) · 지속 피해(독·화상)와 동료의 공격은 붙잡지 않는다 */
const HHX = { cap: .7, boss: .12, minHold: .1 };
// when a skill is used, remember when its motion ends (the class's own sheet for that skill, or the swing)
function hhSkillLeft() { return P && P.hhEnd && time < P.hhEnd ? P.hhEnd - time : 0; }
{ const us = useSkill; useSkill = function (i) {
    const cd0 = P.skillCd && P.skillCd[i], r = us.apply(this, arguments);
    try { const sk = curForm().s[i];
      if (sk && !sk.tog && P.skillCd && P.skillCd[i] > 0 && P.skillCd[i] !== cd0) {   // it really went off
        const k = `char_${P.cls}_${P.form || 0}_${P.skA || 'atk'}_SE`, d = A8[k] ? skDur(k) : .55;
        P.hhEnd = time + Math.max(.25, d - (P.skT && P.skT < 5 ? P.skT : 0)); } } catch (e) { }
    return r; }; }
{ const dm = dmgMonster; dmgMonster = function (m, base, o = {}) {
    const was = m && m.alive, r = dm.apply(this, arguments);
    try {
      if (!was || !m.alive || o.dot || o.ally || o.__sv || (typeof SV_BUSY !== 'undefined' && SV_BUSY) || m.csLock || (typeof CS !== 'undefined' && CS.on)) return r;
      const left = hhSkillLeft(); if (!left) return r;
      const boss = m.def.boss || m.def.sb, now = time;
      if (boss) { m.hhUntil = Math.max(m.hhUntil || 0, now + HHX.boss); m.hhBoss = 1; return r; }
      if (!m.hhStart || now > (m.hhUntil || 0)) { m.hhStart = now; m.hhK = null; m.hhHits = 0; }
      m.hhUntil = Math.min(m.hhStart + HHX.cap, Math.max(m.hhUntil || 0, now + Math.max(HHX.minHold, left)));
      m.hhHits++; m.hhOx = P.x; m.hhOy = P.y; m.hhBoss = 0;
    } catch (e) { }
    return r; }; }
function hhCol() { try { return (typeof IMPX_COL !== 'undefined' && IMPX_COL[P.cls + '_' + (P.form || 0)]) || '255,226,170'; } catch (e) { return '255,226,170'; } }
function hhBurst(m) {
  m.hhStart = 0; m.hhPop = time;
  if (m.hhBoss) { m.hhBoss = 0; return; }
  const hits = m.hhHits || 1, ox = m.hhOx ?? P.x, oy = m.hhOy ?? P.y;
  const k = m.hhK; m.hhK = null;
  const pull = k && Math.hypot(k[0], k[1]) > .5 && (k[0] * (m.x - ox) + k[1] * (m.y - oy)) < 0;
  if (m.alive) { if (pull) { m.kx = k[0]; m.ky = k[1]; } else hhLaunch(m, ox, oy, Math.min(2.4, .8 + hits * .45), 0); m.flash = Math.max(m.flash || 0, .1); }
  try {
    const z = Math.min(70, (m.def.h || 90) * .45), col = hhCol();
    fx('fx_hit', m.x, m.y, { z, size: 70 + Math.min(4, hits) * 14, silent: true, quiet: true });
    if (parts.length < 480) for (let i = 0; i < 9; i++) { const a = rnd() * TAU, sp = 1.4 + rnd() * 2.6;
      particle({ x: m.x, y: m.y, z: z * .8 + rnd() * 16, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .6, vz: 60 + rnd() * 110, grav: 260, life: .3 + rnd() * .3, size: 1.8 + rnd() * 2.2, color: `rgb(${col})`, glow: true, streak: true }); }
    hhDust(m.x, m.y, 4 + Math.min(4, hits), 1); hhDebris(m.x, m.y, 8, 5 + hits * 2); hhRing(m.x, m.y, .9 + hits * .2, col);
    if (hits >= 2) hhMark(m.x, m.y, .7 + hits * .12);
    HHD.burstN++; shake(Math.min(5, 2 + hits * .5)); sfx('hit', 1);
  } catch (e) { }
  m.hhHits = 0;
}
/* ---- 참고 영상식 타격: 몸이 공중으로 튕겨 날아가 구르고, 먼지 구름·흙 파편·땅의 균열이 남는다 (피 효과는 넣지 않음) ---- */
const HHD = { dust: [], marks: [], burstN: 0 };
function hhLaunch(m, ox, oy, power, delay) {
  let dx = m.x - ox, dy = m.y - oy; const l0 = Math.hypot(dx, dy) || 1; dx /= l0; dy /= l0;
  const sp = (rnd() - .5) * .62, cs = Math.cos(sp), sn = Math.sin(sp); [dx, dy] = [dx * cs - dy * sn, dx * sn + dy * cs];   // a little spread, never all the same way
  const big = (m.def.r || .5) > .8 || (m.def.scale || 1) > 1.7, pw = power * (.82 + rnd() * .36);
  const dist = (.9 + pw * .75) * (big ? .5 : 1), h = (20 + pw * 18) * (big ? .45 : 1);
  m.fly = { t: -(delay || 0) - rnd() * .04, d: .34 + pw * .08, h, x0: m.x, y0: m.y, ex: dx * dist, ey: dy * dist, ox, oy, dead: !m.alive, power: pw, hop: 0,
    lean: (dx - dy >= 0 ? 1 : -1) * (m.alive ? .14 + pw * .06 : .22) };
  m.kx = m.ky = 0;
}
function hhDust(x, y, n, s = 1, col = '226,214,192') { for (let i = 0; i < n; i++) HHD.dust.push({ x: x + (rnd() - .5) * .7 * s, y: y + (rnd() - .5) * .7 * s, z: rnd() * 12, r: (14 + rnd() * 18) * s, vz: 10 + rnd() * 22, vx: (rnd() - .5) * .9, vy: (rnd() - .5) * .9, t: 0, d: .7 + rnd() * .7, col }); }
function hhDebris(x, y, z, n) { if (parts.length > 460) return; for (let i = 0; i < n; i++) { const a = rnd() * TAU, sp = 1 + rnd() * 3;
  particle({ x, y, z: z + rnd() * 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .6, vz: 70 + rnd() * 120, grav: 340, life: .45 + rnd() * .35, size: 1.6 + rnd() * 2.4, color: rnd() < .5 ? '#5a4632' : '#7a6448', glow: false }); } }
function hhRing(x, y, r, col) { HHD.marks.push({ k: 'ring', x, y, r, t: 0, d: .32, col }); }
function hhMark(x, y, r) { HHD.marks.push({ k: 'crack', x, y, r, t: 0, d: 2.6, seed: rnd() * 99 }); }
// a corpse thrown by the killing blow: held with the others until the skill's motion ends, then flung
{ const k0 = kill; kill = function (m) { const was = m && m.alive, r = k0.apply(this, arguments);
    try { if (was && !m.alive && !m.def.boss && !m.def.sb && !m.tamed && !m.fly && P.alive && !(typeof CS !== 'undefined' && CS.on) && dxy(m.x, m.y, P.x, P.y) < 14) {
        const left = hhSkillLeft(), ox = m.hhOx ?? P.x, oy = m.hhOy ?? P.y;
        hhLaunch(m, left ? ox : P.x, left ? oy : P.y, left ? 2.3 : 1.4, left ? Math.min(.45, left) : 0); m.hhUntil = 0;
        if (!left) { hhDust(m.x, m.y, 3, .8); hhDebris(m.x, m.y, 10, 5); } } } catch (e) { }
    return r; }; }
function hhDieSheet(m) { const k = 'mon_' + (m.def.spr || m.type); return !!(A8[k + '_die_S'] || A8[k + '_die_SE']); }
function hhFly(m, dt) {
  const f = m.fly; f.t += dt; if (f.t >= 0) m.flash = Math.max(0, (m.flash || 0) - dt);
  if (!m.alive) { if (f.t < 0) m.dead = 0; else m.dead = Math.min((m.def.deadT || .6) * .7, (m.dead || 0) + dt * 1.15); }   // the death motion plays while the body is in the air; it fades only after it lands
  if (f.t < 0) return;   // still held: it flies when the skill's motion ends
  if (!f.go) { f.go = 1; if (f.dead) { const col = hhCol(); fx('fx_hit', m.x, m.y, { z: 40, size: 90, silent: true, quiet: true }); hhDust(m.x, m.y, 5, 1); hhDebris(m.x, m.y, 20, 8); hhRing(m.x, m.y, 1.1, col); HHD.burstN++; } }
  // face the one who struck it, flying backward
  const fx0 = f.ox - m.x, fy0 = f.oy - m.y; m.sdx = fx0 - fy0; m.sdy = (fx0 + fy0) * .5; m.skx = m.sdx; m.sky = m.sdy; m.face = m.sdx < 0 ? -1 : 1;
  if (!f.hop) {
    const p = Math.min(1, f.t / f.d), e = 1 - Math.pow(1 - p, 2.2);   // fast off the ground, slowing as it comes down
    const nx = f.x0 + f.ex * e, ny = f.y0 + f.ey * e;
    if (canStand(nx, ny, true)) { m.x = nx; m.y = ny; } else { f.ex *= .4; f.ey *= .4; f.x0 = m.x - f.ex * e; f.y0 = m.y - f.ey * e; }
    m.flyZ = 4 * f.h * p * (1 - p); m.flyR = f.lean * Math.sin(Math.min(1, p * 1.4) * Math.PI / 2) * (hhDieSheet(m) ? .5 : 1);
    m.flySq = p < .18 ? 1 + .12 * (1 - p / .18) : 1;   // stretched as it leaves the ground
    if (p >= 1) { f.hop = 1; f.t2 = 0; f.x0 = m.x; f.y0 = m.y; m.flySq = .82; hhDust(m.x, m.y, 4, .8); hhDebris(m.x, m.y, 2, 4); shake(1.2); }
  } else {   // one small bounce and a skid
    f.t2 += dt; const q = Math.min(1, f.t2 / .2), ex = f.ex * .18, ey = f.ey * .18, nx = f.x0 + ex * q, ny = f.y0 + ey * q;
    if (canStand(nx, ny, true)) { m.x = nx; m.y = ny; }
    m.flyZ = 4 * f.h * .14 * q * (1 - q); m.flySq = q < .3 ? .82 + q / .3 * .18 : 1; if (rnd() < .3) hhDust(m.x, m.y, 1, .5);
    if (q >= 1) { m.fly = null; m.flyZ = 0; m.flySq = 1;
      if (m.alive) { m.flyR = 0; m.stun = Math.max(m.stun || 0, .2); } else { m.lie = hhDieSheet(m) ? 0 : f.lean * 2.6; m.flyR = 0; } }
  }
}
// held: no walking, no swinging, no pushing; the push waits for the burst
{ const ui = updMonsterInner; updMonsterInner = function (m, dt) {
    if (m.fly) { hhFly(m, dt); return; }
    if (m.hhUntil) {
      if (time < m.hhUntil) { if (Math.abs(m.kx || 0) + Math.abs(m.ky || 0) > .3) m.hhK = [m.kx, m.ky]; m.kx = m.ky = 0;
        if (!m.hhBoss) { m.atk = Math.max(m.atk || 0, .25); return; } }
      else { m.hhUntil = 0; hhBurst(m); }
    }
    return ui.apply(this, arguments); }; }
// the look: a white pulse and a fine tremble while held, a quick swell at the burst, the body thrown through the air (its shadow stays on the ground)
{ const d0 = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    const held = (m.hhUntil && time < m.hhUntil && m.alive) || (m.fly && m.fly.t < 0), pop = m.hhPop ? (time - m.hhPop) / .16 : 9, z = m.flyZ || 0, sq = m.flySq || 1, rot = m.flyR || (m.alive ? 0 : m.lie || 0);
    if (!held && pop >= 1 && !z && !rot && sq === 1) return d0.apply(this, arguments);
    c.save(); let sh0 = null;
    if (held) { x += Math.sin(time * 95 + m.seed * 7) * 1.6; y += Math.cos(time * 80 + m.seed * 5) * .8; fl = fl || Math.sin(time * 40) > -.2; }
    else if (pop < 1) { const s = 1 + .14 * Math.sin(pop * Math.PI); c.translate(x, y); c.scale(s, 2 - s); c.translate(-x, -y); }
    if (z > .5) { const r = Math.max(10, m.def.r * 26) * Math.max(.45, 1 - z / 120); c.save(); c.globalAlpha = Math.max(.35, 1 - z / 90); shadow(c, x, y, r); c.restore(); sh0 = shadow; shadow = () => { }; }
    if (m.fly && m.fly.t >= 0) c.globalAlpha = 1;   // a dead body stays solid while it flies
    if (z || rot || sq !== 1) { c.translate(x, y - z); c.rotate(rot); c.scale(1 / Math.sqrt(sq), sq); c.translate(-x, -y); }
    if (!m.alive && !held) fl = false;
    try { return d0.call(this, c, m, x, y, ld, fl); } finally { if (sh0) shadow = sh0; c.restore(); } }; }
// dust above everything, cracks and rings on the ground
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try {
    for (const d of HHD.dust) { const k = d.t / d.d, x = isoX(d.x + d.vx * d.t, d.y + d.vy * d.t), y = isoY(d.x + d.vx * d.t, d.y + d.vy * d.t) - d.z - d.vz * d.t, r = d.r * (1 + k * 1.1), al = (1 - k) * (1 - k) * .7;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${d.col},${al})`); g.addColorStop(.6, `rgba(${d.col},${al * .45})`); g.addColorStop(1, `rgba(${d.col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  } catch (e) { } }; }
{ const g0 = window.btGround; window.btGround = c => { if (g0) g0(c); try {
    for (const m of HHD.marks) { const x = isoX(m.x, m.y), y = isoY(m.x, m.y), k = m.t / m.d;
      if (m.k === 'ring') { const r = m.r * HW * (.4 + k * .9); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${m.col},${(1 - k) * .75})`; c.lineWidth = 3 * (1 - k) + 1; c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, TAU); c.stroke(); c.restore(); continue; }
      const al = Math.min(1, (1 - k) * 2.2) * .55, R = m.r * HW, R0 = mulberry32((m.seed * 1000) | 0);
      c.save(); const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(28,20,14,${al})`); g.addColorStop(1, 'rgba(28,20,14,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, R, R * .5, 0, 0, TAU); c.fill();
      c.strokeStyle = `rgba(20,14,10,${al * 1.3})`; c.lineWidth = 1.4; c.beginPath();
      for (let i = 0; i < 6; i++) { let a = R0() * TAU, px = x, py = y; c.moveTo(px, py); for (let s = 0; s < 3; s++) { a += (R0() - .5) * .9; const L = R * (.25 + R0() * .3); px += Math.cos(a) * L; py += Math.sin(a) * L * .5; c.lineTo(px, py); } }
      c.stroke(); c.restore(); }
  } catch (e) { } }; }
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try {
    HHD.dust = HHD.dust.filter(d => (d.t += dt) < d.d); HHD.marks = HHD.marks.filter(m => (m.t += dt) < m.d);
    if (HHD.dust.length > 140) HHD.dust.splice(0, HHD.dust.length - 140); if (HHD.marks.length > 40) HHD.marks.splice(0, HHD.marks.length - 40);
    if (HHD.burstN >= 3) { stopFrame(.07); shake(7); flash(.12, '255,236,200'); }   // many bursting at once: a heavier beat
    HHD.burstN = 0; } catch (e) { } }; }
{ const lz = loadZone; loadZone = function () { HHD.dust = []; HHD.marks = []; return lz.apply(this, arguments); }; }

/* ---- 부서지는 오브젝트도 몬스터처럼: 맞으면 스킬 동작 동안 붙잡혀 떨다가 터지고(날아가지는 않는다), 부서질 때는 그림이 조각나 흩어진다 ---- */
window.BRK_HOLD = true;
const BKS = { p: [] };
{ const hl = hhLaunch; hhLaunch = function (m, ox, oy, power, delay) {
  if (!m || !m.def || !m.def.brk) return hl.apply(this, arguments);
  if (m.alive) { m.shk = .3; m.flash = Math.max(m.flash || 0, .12); return; }
  if (m.brkPend && !m.brkAt) { m.brkAt = time + Math.max(0, delay || 0); m.brkOx = ox; m.brkOy = oy; m.brkPow = power || 1.4; } }; }
function brkShatter(m) {
  m.brkDone = 1; m.brkPend = 0; m.dead = 9;
  const b = BRK_KIND[m.def.brk], k = m.brkSpr || b.spr[0], S = SPR[k];
  try { brkBreakFx(m); } catch (e) { }
  const col = (b.chip || '#7a6448').replace('#', ''), rgb = [0, 2, 4].map(i => parseInt(col.slice(i, i + 2), 16)).join(',');
  hhDust(m.x, m.y, 4, 1.1, rgb.split(',').map(v => Math.min(255, (+v) + 70)).join(',')); hhDebris(m.x, m.y, 18, 10); hhRing(m.x, m.y, 1.5, '255,226,170'); hhMark(m.x, m.y, 1.1);
  stopFrame(.06); shake(6); HHD.burstN += 2;
  if (!S || !S.img) return;
  const sc = b.sc, w = Math.max(8, Math.ceil(S.w * sc)), h = Math.max(8, Math.ceil(S.h * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  g.save(); if (m.flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(S.img, 0, 0, w, h); g.restore();
  // 들쭉날쭉한 격자로 잘라 삼각형 조각들을 만든다
  const C = 3, Rn = Math.max(3, Math.min(6, Math.round(h / w * 3))), Rg = mulberry32(((m.x * 97 + m.y * 13) * 1000) | 0), G = [];
  for (let j = 0; j <= Rn; j++) for (let i = 0; i <= C; i++) { const e = i === 0 || i === C || j === 0 || j === Rn; G.push([i / C * w + (e ? 0 : (Rg() - .5) * w / C * .7), j / Rn * h + (e ? 0 : (Rg() - .5) * h / Rn * .7)]); }
  let dx = m.x - (m.brkOx ?? P.x), dy = m.y - (m.brkOy ?? P.y); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  const pw = Math.min(2.4, m.brkPow || 1.4), id = (i, j) => G[j * (C + 1) + i];
  for (let j = 0; j < Rn; j++) for (let i = 0; i < C; i++) for (const tri of (Rg() < .5 ? [[id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]] : [[id(i, j), id(i + 1, j), id(i, j + 1)], [id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]])) {
    const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, up = 1 - cy / h;   // 위쪽 조각일수록 높이, 멀리
    const a = Math.atan2(dy, dx) + (rnd() - .5) * 2.2, sp = (.6 + rnd() * 1.6) * (.7 + pw * .35) * (.5 + up);
    BKS.p.push({ img: cv, cx, cy, tri: tri.map(q => [q[0] - cx, q[1] - cy]), x: m.x, y: m.y, ox: cx - w / 2, z: h - cy - 6, vx: Math.cos(a) * sp + dx * .5, vy: Math.sin(a) * sp + dy * .5, vz: 60 + rnd() * 160 * (.5 + up), rot: 0, vr: (rnd() - .5) * 14, t: 0, life: 1.5 + rnd() * .9, b: 0 });
  }
  if (BKS.p.length > 160) BKS.p.splice(0, BKS.p.length - 160);
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { if (paused()) return;
  for (const m of monsters) if (m.def && m.def.brk && !m.alive && m.brkPend && !m.brkDone) { m.dead = 0; m.shk = .22; m.flash = .1;
    if (!m.brkAt) m.brkAt = time; if (time >= m.brkAt) brkShatter(m); }
  for (const p of BKS.p) { p.t += dt; if (p.b < 2) { p.vz -= 620 * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.z <= 0) { p.z = 0; p.b++; p.vz = -p.vz * .28; p.vx *= .45; p.vy *= .45; p.vr *= .5; if (p.b === 1 && rnd() < .5) hhDust(p.x, p.y, 1, .5); } } }
  BKS.p = BKS.p.filter(p => p.t < p.life);
} catch (e) { } }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try {
  for (const p of BKS.p) { const sx = isoX(p.x, p.y) + p.ox, gy = isoY(p.x, p.y), sy = gy - p.z, al = Math.min(1, (p.life - p.t) / .45);
    if (sx < -100 || sx > VW + 100 || sy < -100 || sy > VH + 100) continue;
    c.save(); c.globalAlpha = al * .3; c.fillStyle = '#000'; c.beginPath(); c.ellipse(sx, gy, 6, 2.5, 0, 0, TAU); c.fill();
    c.globalAlpha = al; c.translate(sx, sy); c.rotate(p.rot); c.beginPath(); c.moveTo(p.tri[0][0], p.tri[0][1]); c.lineTo(p.tri[1][0], p.tri[1][1]); c.lineTo(p.tri[2][0], p.tri[2][1]); c.closePath(); c.clip();
    c.drawImage(p.img, -p.cx, -p.cy); c.restore(); }
} catch (e) { } }; }
{ const lz = loadZone; loadZone = function () { BKS.p = []; return lz.apply(this, arguments); }; }
