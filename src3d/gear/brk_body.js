/* ===== 2026-12-14 길 가운데 부서지는 나무·바위 (들판 큰 맵): 때리면 흔들리고 금이 가며 부서진다. 길을 반쯤 막고, 부수면 가끔 금화·물약이 나온다.
   몬스터처럼 피해를 받지만(모든 공격·스킬이 그대로 통함) 움직이지도 때리지도 않고, 처치 수·의뢰·경험치에는 들지 않는다 ===== */
const BRK_KIND = {
  tree: { name: '쓰러질 듯한 마른 나무', spr: ['prop_deadtree', 'prop_deadtree2'], sc: 1.35, r: .75, h: 120, chip: '#6a5038', hp: 2.6, rub: null },
  rock: { name: '길을 막은 바위', spr: ['prop_rocks', 'prop_rocks2'], sc: 1.7, r: .8, h: 70, chip: '#8a8478', hp: 3.4, rub: 'prop_rocks2', rubSc: .6 },
  logs: { name: '쌓인 통나무', spr: ['prop_logs'], sc: 1.3, r: .8, h: 60, chip: '#7a5a3a', hp: 2.2, rub: null },
  cart: { name: '부서진 수레', spr: ['prop_cart_broken'], sc: 1.3, r: .85, h: 70, chip: '#7a5a3a', hp: 2.4, rub: null },
  palm: { name: '말라 죽은 야자', spr: ['c2_palm'], sc: .9, r: .7, h: 140, chip: '#7a5a38', hp: 2.6, rub: null }
};
SK_SPR.brk = 1;
for (const [k, b] of Object.entries(BRK_KIND)) MT['brk_' + k] = { name: b.name, hp: 60 * b.hp, dmg: 0, spd: 0, range: 0, cd: 999, xp: 0, r: b.r, h: b.h, brk: k, deadT: .55, scale: 1, spr: 'brk' };
let BRK = [], BRK_RUB = [];
function brkKinds() { if (ZONE.ch2) return ['rock', 'rock', 'palm', 'cart']; const th = ZONE.theme || ''; return /farm/.test(th) ? ['logs', 'cart', 'tree', 'rock'] : /grave|battle/.test(th) ? ['rock', 'cart', 'tree'] : ['tree', 'logs', 'rock', 'rock', 'cart']; }
function brkSpawn() {
  BRK = []; BRK_RUB = [];
  if (!ZONE || !(ZONE.ch1 || ZONE.ch2) || ZONE.cave || zoneId === C1_TOWN || zoneId === 'c2town' || zoneId === 'c1throne') return;   // 보스방엔 부술 거리 없음
  // distance of every open tile from the nearest blocked one: a road's middle is a local ridge of it, and a road (not a wide clearing) keeps it small
  const D = new Float32Array(N * N).fill(1e9), q = [];
  for (let i = 0; i < N * N; i++) if (block[i]) { D[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = yy * N + xx; if (D[j] > D[i] + 1) { D[j] = D[i] + 1; q.push(j); } } }
  const gates = Object.values((typeof C1_GATES !== 'undefined' && C1_GATES[zoneId]) || {}), R = mulberry32((zoneId.length * 7919 + N) >>> 0), cand = [];
  for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) { const i = y * N + x, d = D[i]; if (d < 2 || d > 4) continue;
    if (D[i - 1] > d || D[i + 1] > d || D[i - N] > d || D[i + N] > d) continue;   // the middle of the road
    if (gates.some(g => dxy(x + .5, y + .5, g[0], g[1]) < 9)) continue; cand.push([x + .5, y + .5]); }
  for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [cand[k], cand[j]] = [cand[j], cand[k]]; }
  const lv = Math.max(1, P.lvl || 1);
  const kinds = brkKinds(), want = Math.round(N / 9), took = [];
  for (const [x, y] of cand) { if (took.length >= want) break; if (took.some(t => dxy(t[0], t[1], x, y) < 13)) continue; if (statics.some(o => o.k === 'prop' && dxy(o.x + (o.w || 1) / 2, o.y + (o.d || 1) / 2, x, y) < 2.5)) continue;
    took.push([x, y]); const kind = kinds[Math.floor(R() * kinds.length)], b = BRK_KIND[kind], m = spawnMonster('brk_' + kind, x, y, lv);
    m.brkSpr = b.spr[Math.floor(R() * b.spr.length)]; m.maxhp = m.hp = Math.max(40, Math.round((P.power || 20) * b.hp * 1.3)); m.flip = R() < .5; m.aggro = false; BRK.push(m); }
}
// spawned with the zone's own events (each time a zone is entered)
{ const cs = c1xSetup; c1xSetup = function () { const r = cs.apply(this, arguments); try { brkSpawn(); } catch (e) { console.warn('brk', e); } return r; }; }
// they never move, think or strike
{ const um = updMonsterInner; updMonsterInner = function (m, dt) { if (!m.def.brk) return um.apply(this, arguments); if (!m.alive) { m.dead += dt; return; } m.flash = Math.max(0, (m.flash || 0) - dt); m.shk = Math.max(0, (m.shk || 0) - dt); m.aggro = false; }; }
// a hit shakes it and knocks chips off
{ const dmg = dmgMonster; dmgMonster = function (m, base, o) { const r = dmg.apply(this, arguments);
    if (m && m.def && m.def.brk && m.alive) { const b = BRK_KIND[m.def.brk]; m.shk = .22; for (let i = 0; i < 4; i++) { const a = rnd() * TAU, s = 1 + rnd() * 2; particle({ x: m.x, y: m.y, z: 18 + rnd() * b.h * .4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 30 + rnd() * 40, grav: 140, life: .35 + rnd() * .3, size: 2 + rnd() * 3, color: b.chip }); } }
    return r; }; }
// broken: a burst of splinters or stone, a little loot now and then, and the rubble stays on the road
{ const k0 = kill; kill = function (m) { if (!m || !m.def || !m.def.brk) return k0.apply(this, arguments);
    const b = BRK_KIND[m.def.brk]; m.alive = false; m.dead = 0; if (P.target === m) P.target = null;
    if (window.BRK_HOLD) m.brkPend = 1; else brkBreakFx(m);   // 타격감 연출이 있으면 스킬 동작이 끝날 때 조각나며 터진다
    if (rnd() < .45) drops.push({ x: m.x + (rnd() - .5) * .6, y: m.y + (rnd() - .5) * .6, k: 'gold', n: Math.round(m.lvl * (4 + rnd() * 6)), t: 0 });
    if (rnd() < .12) drops.push({ x: m.x + (rnd() - .5), y: m.y + (rnd() - .5), k: rnd() < .6 ? 'hp' : 'mp', n: 1, t: 0 });
    BRK_RUB.push({ x: m.x, y: m.y, spr: b.rub, sc: b.rubSc, flip: m.flip, col: b.chip, seed: (m.x * 31 + m.y * 17) | 0 }); BRK = BRK.filter(o => o !== m); }; }
// it stands in the way (for the player and the monsters alike)
{ const cs = canStand; canStand = function (x, y) { for (const m of BRK) if (m.alive && Math.abs(m.x - x) < 1.2 && Math.abs(m.y - y) < 1.2 && dxy(m.x, m.y, x, y) < m.def.r * .85 && !brkInside(m, x, y)) return false; return cs.apply(this, arguments); }; }
// drawn as the prop it is, shaking when struck and darkening as it cracks
{ const dm = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    if (!m.def.brk) return dm.apply(this, arguments);
    const b = BRK_KIND[m.def.brk], k = m.brkSpr || b.spr[0], S = SPR[k]; if (!S) return;
    const j = (m.shk || 0) > 0 ? Math.sin(time * 90) * 3 * (m.shk / .22) : 0, hp = m.alive ? m.hp / m.maxhp : 0;
    shadow(c, x, y, 18 * b.sc);
    drawSpr(c, k, x + j, y + 6, { scale: b.sc, flip: m.flip, rot: m.alive ? 0 : Math.min(.5, m.dead * 1.2) * (m.flip ? -1 : 1) });
    if (m.alive && hp < .66) { c.save(); c.globalAlpha = (1 - hp) * .35; c.globalCompositeOperation = 'multiply'; drawSpr(c, k, x + j, y + 6, { scale: b.sc, flip: m.flip }); c.restore(); }
  }; }
// the rubble lies on the ground layer
{ const bg = bmDrawGround; bmDrawGround = function (c) { const r = bg.apply(this, arguments); for (const o of BRK_RUB) { const sx = isoX(o.x, o.y), sy = isoY(o.x, o.y); if (sx < -80 || sx > VW + 80 || sy < -60 || sy > VH + 80) continue; if (o.spr) { drawSpr(c, o.spr, sx, sy + 6, { scale: o.sc, flip: o.flip, alpha: .9 }); continue; }
      // splinters: a dark stain and a scatter of broken sticks
      const R = mulberry32(o.seed >>> 0); c.save(); c.fillStyle = 'rgba(30,20,10,.28)'; c.beginPath(); c.ellipse(sx, sy, 30, 13, 0, 0, TAU); c.fill();
      c.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = R() * TAU, d = R() * 24, x = sx + Math.cos(a) * d, y = sy + Math.sin(a) * d * .45, l = 6 + R() * 14, t = R() * Math.PI;
        c.strokeStyle = k % 3 ? o.col : '#2e2216'; c.lineWidth = 2 + R() * 2.5; c.beginPath(); c.moveTo(x - Math.cos(t) * l / 2, y - Math.sin(t) * l / 4); c.lineTo(x + Math.cos(t) * l / 2, y + Math.sin(t) * l / 4); c.stroke(); }
      c.restore(); } return r; }; }
// no name plate or level for a rock: just its plain name when targeted
// auto-aim and homing shots go for a real foe first, and only for a rock or tree when no foe is in reach
{ const nm = nearestMon; nearestMon = function (x, y, r, skip) { const s = new Set(skip || []); for (const m of BRK) s.add(m); const a = nm.call(this, x, y, r, s); return a || nm.apply(this, arguments); }; }

/* ===== 2026-12-14 하울 마을 엘의 제단: 누르는 자리를 제단 그림 전체로 (예전엔 옛 숲 마을 자리(24,24)를 재고 있어서 거의 안 눌렸다). 손가락으로는 더 넉넉하게 ===== */
function altarHit(px, py) {
  if (zoneId !== C1_TOWN) return false;
  const o = statics.find(s => s.k === 'prop' && s.spr === 'tower' && Math.abs(s.x + 1 - BELL.x) < 1.5 && Math.abs(s.y + 1 - BELL.y) < 1.5), S = o && SPR[o.spr];
  const fx = isoX(BELL.x + 1, BELL.y + 1), fy = isoY(BELL.x + 1, BELL.y + 1) + 10, w = S ? S.w * .5 : 60, h = S ? S.h : 200, pad = pointer.mouse ? 0 : 14;
  return Math.abs(px - fx) < w + pad && py < fy + 12 + pad && py > fy - h - pad;
}
{ const HC = handleClick; handleClick = function () {
    if (P && P.alive && zoneId === C1_TOWN && altarHit(pointer.x, pointer.y) && !monsterAt(pointer.x, pointer.y)
      && !(ZONE.npcs || []).some(n => Math.hypot(pointer.x - isoX(n.x, n.y), pointer.y - isoY(n.x, n.y) + 22) < 26)) {
      P.target = null; P.pick = null; P.loot = null; P.path = null; P.interact = BELL; P.moveTo = { x: BELL.ax, y: BELL.ay };
      effects.push({ type: 'click', x: BELL.ax, y: BELL.ay, t: 0, dur: .4 }); return; }
    return HC.apply(this, arguments); }; }
// 마을에서는 알림이 기록창으로만 가서, 할 일이 없을 때 제단을 눌러도 아무 반응이 없는 것처럼 보였다: 그럴 땐 짧은 창으로 답한다
{ const oi = openInteract; openInteract = function (it) {
    if (it && it.id === 'bell' && zoneId === C1_TOWN) { const s = storyCur();
      if (!(s && s.t === 'purify') && Q.stage !== 2) {
        const msg = Q.stage === 0 ? '길잡이 오르나에게 먼저 말을 걸어 보세요.' : Q.stage < 2 ? `생명의 씨앗이 모자라 제단이 아직 어둡습니다 (${Q.wicks}/${WICK_GOAL})` : '엘의 제단에 맑은 빛이 머물러 있습니다.';
        DLG_MODE = 'npc'; showDialog('엘의 제단', '하울 마을 광장', `<p>${msg}</p>` + (s ? `<p class="lore">지금 할 일 · ${s.title}${s.hint ? ' (' + s.hint + ')' : ''}</p>` : ''), [{ label: '닫기', fn: closeDialog }]);
        return; } }
    return oi.apply(this, arguments); }; }

function brkBreakFx(m) { const b = BRK_KIND[m.def.brk];
  fx('fx_smoke', m.x, m.y, { z: 20, size: 90, cap: 5, alpha: window.BRK_HOLD ? .3 : .55 }); shake(4); sfx('boom');
  for (let i = 0; i < 22; i++) { const a = rnd() * TAU, s = 1 + rnd() * 3.5; particle({ x: m.x, y: m.y, z: 10 + rnd() * b.h * .5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 40 + rnd() * 70, grav: 150, life: .5 + rnd() * .5, size: 3 + rnd() * 5, color: b.chip }); } }

/* ===== 2026-12-20 길을 막은 나무·바위에 걸려 멈추지 않게 =====
   1) 이미 그 안에 들어가 버린 사람(밀려 들어갔거나 발밑에 생긴 경우)은 바깥쪽으로는 언제든 걸어 나올 수 있다
   2) 가려던 길이 그것에 막혀 제자리걸음이면 부수고 지나간다 (부서지면 가던 곳으로 다시 걷는다) */
function brkInside(m, x, y) {
  if (!P || Math.abs(x - P.x) > 1 || Math.abs(y - P.y) > 1) return false;
  const dp = dxy(m.x, m.y, P.x, P.y); return dp < m.def.r * .85 && dxy(m.x, m.y, x, y) >= dp - .001;
}
function brkUnblock(mt0, dt) {
  if (!P || !P.alive || !BRK.length) return;
  const t = P.target;
  if (P._blkM) { if (t === P._blkM && t.alive) return; const back = P._blkBack, tg = P._blkTgt; P._blkM = null; P._blkBack = null; P._blkTgt = null;
    if (!P.target && tg && tg.alive) P.target = tg; else if (!P.target && !P.moveTo && back) { P.moveTo = back; P.path = null; } return; }
  const nearBrk = () => { let b = null, bd = 2.2; for (const m of BRK) { if (!m.alive) continue; const d = dxy(m.x, m.y, P.x, P.y); if (d < bd) { bd = d; b = m; } } return b; };
  // chasing a foe but standing still out of reach: something on the road is in the way
  if (t && t.alive && !(t.def && t.def.brk)) {
    const reach = curForm().basic.range + t.def.r * .5;
    if (dist(P, t) > reach + .3 && P._bpx != null && Math.hypot(P.x - P._bpx, P.y - P._bpy) < .02) P._bst = (P._bst || 0) + dt; else P._bst = 0;
    P._bpx = P.x; P._bpy = P.y;
    if (P._bst > .8) { P._bst = 0; const b = nearBrk(); if (b) { b._blk = 1; P._blkM = b; P._blkBack = null; P._blkTgt = t; P.path = null; P.target = P.pick = b; } }
    return; }
  P._bst = 0;
  // walking somewhere, and the walk was just given up as stuck (not arrived, not interrupted by a target)
  if (!mt0 || P.moveTo || P.target || P.interact || dxy(P.x, P.y, mt0.x, mt0.y) < .3) return;
  const b = nearBrk(); if (!b) return;
  b._blk = 1; P._blkM = b; P._blkBack = { x: mt0.x, y: mt0.y }; P._blkTgt = null; P.path = null; P.target = P.pick = b;
}
{ const up = update; update = function (dt) { const mt0 = P && P.moveTo ? { x: P.moveTo.x, y: P.moveTo.y } : null; const r = up.apply(this, arguments); try { brkUnblock(mt0, dt); } catch (e) { } return r; }; }
