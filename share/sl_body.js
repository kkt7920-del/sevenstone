/* ===== 살아 있는 정령 (2027-01-02) =====
   정령이 플레이어 둘레를 똑같이 빙빙 돌기만 해서 인형처럼 보였다. 팔다리가 움직이는 새 시트(날기 move·쉬기 rest)에 저마다의 성격을 입힌다.
   불 = 개구쟁이(앞질러 뛰고 폴짝거리고 허공에 주먹질) · 물 = 차분함(미끄러지듯 따르고 빙그르르 돈다) · 바람 = 자유로움(큰 곡선, 공중제비) · 번개 = 성급함(떨다가 순식간에 옮겨 간다)
   함께 있을 때는 술래잡기·귓속말·얼굴 들여다보기, 싸울 때는 적 쪽으로 펼쳐 서고, 이기면 기뻐하고, 주인이 위험하면 곁에 모인다 */
const SLV = { on: 1, K: { fire: 0, water: 1, wind: 2, thunder: 3 }, still: 0, px: 0, py: 0, cb: -99, joy: -99, pair: null, pairT: 6, n: 0 };
const SLP = {   // 속도(칸/초)·가속·머무는 높이·움직일 때 흔들림
  fire: { v: 6.6, a: 26, h: 7, hop: 1, w: 9, ws: .5, home: -.75, r: 1.45 }, water: { v: 5.2, a: 12, h: 9, w: 2.2, ws: .35, home: 2.5, r: 1.7 },
  wind: { v: 7.2, a: 13, h: 15, w: 2.6, ws: .95, home: .95, r: 1.9 }, thunder: { v: 9, a: 40, h: 8, w: 14, ws: .12, home: -2.4, r: 1.6 } };
const slSt = (a, k) => A8['ally_' + a.kind + a.st + '_' + k + '_SE'];
const slOk = a => SLV.on && a.perm && SLV.K[a.kind] != null && !!a.st;
function slNew(a) { const p = SLP[a.kind]; return a.sv = { vx: 0, vy: 0, h: p.h, vh: 0, act: 'rest', f: rnd() * 20, pa: null, pt: 9, m: 'hover', mt: 0, md: 1 + rnd() * 2, hang: p.home, rot: 0, spin: 0, sq: 0, vsq: 0, lx: 1, ly: .5, lt: 0, g: null, bob: p.h, born: time, gh: [], tx: 0, ty: 0, next: 1.5 + rnd() * 3, ph: rnd() * TAU }; }
function slLook(a, dx, dy, now) { const v = a.sv; if (!dx && !dy) return; if (!now && time - v.lt < .28) return; const sx = dx - dy, sy = (dx + dy) * .5, l = Math.hypot(sx, sy) || 1; if ((sx < 0) !== (a.sdx < 0) || (sy < 0) !== (a.sdy < 0)) v.lt = time; a.sdx = sx / l; a.sdy = Math.abs(sy / l) < .12 ? (a.sdy < 0 ? -.13 : .13) : sy / l; a.face = Math.sign(a.sdx) || a.face; }
const slAt = (a, t, now) => slLook(a, t.x - a.x, t.y - a.y, now);
function slGest(a, d, n = 1) { a.sv.g = { t: 0, d, n }; }                     // 손짓: 공격 그림을 천천히
const slHop = (a, v) => { a.sv.vh = v; a.sv.vsq = -5; };
function slPuff(a, n, sp = 1) { const k = a.kind, h = a.sv.h + (a.D.fly || 0) + 22; for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = (.5 + rnd()) * sp;
    if (k === 'fire') particle({ x: a.x, y: a.y, z: h, vx: Math.cos(an) * s, vy: Math.sin(an) * s, vz: 10 + rnd() * 40, grav: -10, life: .4 + rnd() * .4, size: 1.4 + rnd() * 1.8, color: rnd() < .5 ? '#ffc060' : '#ff7a30', glow: true });
    else if (k === 'water') particle({ x: a.x, y: a.y, z: h, vx: Math.cos(an) * s * 1.2, vy: Math.sin(an) * s * 1.2, vz: 30 + rnd() * 50, grav: 190, life: .6 + rnd() * .3, size: 1.3 + rnd() * 1.4, color: rnd() < .5 ? '#d8f4ff' : '#7fd0ff' });
    else if (k === 'wind') particle({ x: a.x + Math.cos(an) * .3, y: a.y + Math.sin(an) * .3, z: h - 10 + rnd() * 24, vx: -Math.sin(an) * s * 1.6, vy: Math.cos(an) * s * 1.6, vz: 6 + rnd() * 20, grav: 14, life: .8 + rnd() * .6, size: 1.6 + rnd() * 1.4, color: rnd() < .6 ? '#8fc45c' : '#cfe8b0' });
    else particle({ x: a.x, y: a.y, z: h - 8 + rnd() * 20, vx: Math.cos(an) * s * 2.4, vy: Math.sin(an) * s * 2.4, vz: (rnd() - .3) * 70, grav: 60, life: .18 + rnd() * .2, size: 1.2 + rnd() * 1.2, color: rnd() < .5 ? '#fff8d0' : '#ffe066', glow: true, streak: true }); } }
function slZip(a, x, y) { const v = a.sv, n = A8_MOB() ? 3 : 5; for (let i = 0; i < n; i++) v.gh.push({ x: a.x + (x - a.x) * i / n, y: a.y + (y - a.y) * i / n, h: v.h, t: time + i * .025, sdx: a.sdx, sdy: a.sdy, f: v.f }); slPuff(a, 5, 1.4); a.x = x; a.y = y; v.vx = v.vy = 0; v.vsq = 7; slPuff(a, 5, 1.4); }
// 싸움이 벌어졌는지, 주인이 얼마나 서 있었는지 — 한 프레임에 한 번
function slWorld(dt) { const S = SLV; if (S.fr === time) return; S.fr = time; const mv = Math.hypot(P.x - S.px, P.y - S.py); S.px = P.x; S.py = P.y; const sp = mv / Math.max(dt, .001); S.sp = (S.sp || 0) * .8 + Math.min(12, sp) * .2; if (sp > .4) { S.still = 0; S.dx = P.fdx; S.dy = P.fdy; } else S.still += dt;
  S.L = allies.filter(a => slOk(a) && !a.dead && a.sv && !a.spHide); S.ft = (S.ft || 0) - dt; if (S.ft <= 0) { S.ft = .2; const was = S.foe; S.foe = was && was.alive && dxy(was.x, was.y, P.x, P.y) < 5.5 ? was : nearestMon(P.x, P.y, 7.5); if (S.foe && (BRK.includes ? BRK.includes(S.foe) : BRK.has(S.foe))) S.foe = null; const sh = S.L.find(a => a.actT < 1.2 && a.sv.tg && a.sv.tg.alive); if (S.foe === was && was) ; else if (sh) S.foe = sh.sv.tg; else if (S.foe && !(S.foe.aggro && dxy(S.foe.x, S.foe.y, P.x, P.y) < 6 || dxy(S.foe.x, S.foe.y, P.x, P.y) < 4.5)) S.foe = null; if (S.foe) { S.cb = time; S.fought = S.fought || time; } else if (was && !was.alive && P.alive) S.joy = time; if (!S.foe && time - S.cb > 2) S.fought = 0; }
  S.war = time - S.cb < 1.1; if (S.foe && !S.foe.alive) S.foe = null; if (S.foe) { const fa = Math.atan2(S.foe.y - P.y, S.foe.x - P.x); S.fa = S.war0 ? S.fa + angDiff(fa, S.fa) * Math.min(1, dt * 2.2) : fa; } S.war0 = S.war; S.low = P.alive && P.hp < P.maxhp * .32;
  // 둘이 노는 시간
  const q = S.pair; if (q) { if (time > q.until || S.war || S.still < .2 || q.a.dead || q.b.dead || q.a.spHide || q.b.spHide) { S.pair = null; S.pairT = 5 + rnd() * 6; if (!S.war) for (const x of [q.a, q.b]) if (x.sv) { x.sv.m = 'hover'; x.sv.next = time + 1 + rnd(); } } }
  else if (!S.war && S.still > 1.6 && S.L.length > 1) { S.pairT -= dt; if (S.pairT <= 0) { const L = S.L.filter(x => x.sv.m === 'hover'); if (L.length > 1) { const i = rnd() * L.length | 0, j = (i + 1 + (rnd() * (L.length - 1) | 0)) % L.length, tag = rnd() < .6; S.pair = { k: tag ? 'tag' : 'chat', a: L[i], b: L[j], t0: time, until: time + (tag ? 3.6 : 4.2), an: tag ? rnd() * TAU : (rnd() < .5 ? -.25 : .75) * Math.PI + (rnd() - .5) * 1.1, dir: rnd() < .5 ? 1 : -1 }; } else S.pairT = 1; } } }
// 혼자 노는 짓 고르기
function slPlay(a) { const v = a.sv, k = a.kind, r = rnd(), S = SLV; v.mt = 0; v.an = Math.atan2(a.y - P.y, a.x - P.x); v.dir = rnd() < .5 ? 1 : -1; v.c = 0;
  if (S.still > 6 && r < .22 && !S.L.some(b => b.sv.m === 'peek')) { v.m = 'peek'; v.md = 2.8; return; }
  if (S.still > 2 && r < .36) { const n = (ZONE.npcs || []).find(n => n && n.x != null && dxy(n.x, n.y, P.x, P.y) < 5.5 && !S.L.some(b => b.sv.n === n)); if (n) { v.m = 'curious'; v.n = n; v.md = 3.4; return; } }
  const c = { fire: ['hops', 'punch', 'lap', 'flare'], water: ['twirl', 'glide', 'sprinkle', 'glide'], wind: ['flip', 'swoop', 'swoop', 'twirl'], thunder: ['zip', 'shiver', 'zip', 'glance'] }[k]; v.m = c[rnd() * 4 | 0];
  v.md = { hops: 1.5, punch: 1.7, lap: 1.5, flare: 1.1, twirl: 1.5, glide: 3.2, sprinkle: 1.6, flip: 1, swoop: 3, zip: 1.1, shiver: 1.1, glance: 1.5 }[v.m]; }
function slMove(a, dt) {
  const v = a.sv || slNew(a), p = SLP[a.kind], S = SLV, k = a.kind; dt = Math.min(dt, .05); slWorld(dt); let tx, ty, th = p.h, vm = p.v, am = p.a, look = null, act = 'rest', wob = 1; v.mt += dt;
  const d0 = dxy(a.x, a.y, P.x, P.y); if (d0 > 14) { a.x = P.x + Math.cos(v.hang) * 1.4; a.y = P.y + Math.sin(v.hang) * 1.4; v.vx = v.vy = 0; slPuff(a, 6); }
  const i = Math.max(0, S.L ? S.L.indexOf(a) : 0), n = Math.max(1, S.L ? S.L.length : 1), fx0 = S.dx ?? P.fdx, fy0 = S.dy ?? P.fdy, run = S.still < .35, q = S.pair && (S.pair.a === a || S.pair.b === a) ? S.pair : null;
  if (!P.alive) { const an = v.hang + i; tx = P.x + Math.cos(an) * .95; ty = P.y + Math.sin(an) * .95; th = -4; vm = 2; look = P; v.droop = 1; }
  else { v.droop = 0;
    if (S.war && S.foe) {   // 싸움: 적 쪽으로 부채꼴로 펼쳐 서서 옆으로 재빨리 움직인다
      const F = S.foe, fa = S.fa, sp = (i - (n - 1) / 2) * (.82 + .06 * a.st) + Math.sin(time * (1.1 + S_K(k) * .23) + v.ph) * .4, r = (k === 'fire' ? 2.1 : k === 'water' ? 1.35 : 1.75) + Math.sin(time * 1.7 + v.ph) * .25 + (a.st - 1) * .18; tx = P.x + Math.cos(fa + sp) * r; ty = P.y + Math.sin(fa + sp) * r; th = p.h + 10; look = a.cd < .25 || !a.sv.tg || !a.sv.tg.alive ? F : a.sv.tg; act = 'move'; v.m = 'hover'; v.hang = Math.atan2(a.y - P.y, a.x - P.x); v.next = time + 1.5; am *= 1.2;
      if (S.low) { const an = v.hang + time * .8; tx = P.x + Math.cos(an) * .95; ty = P.y + Math.sin(an) * .95; } }
    else if (run || (d0 > 3.4 && v.m !== 'swoop')) {   // 따라가기: 저마다의 자리와 버릇
      act = 'move'; v.m = 'hover'; v.hang = Math.atan2(a.y - P.y, a.x - P.x); v.next = time + .9 + rnd() * 1.6; const sx = -fy0, sy = fx0, w = Math.sin(time * (k === 'thunder' ? 1.3 : p.w * .5) + v.ph) * p.ws, far = S.sp > 7 ? .5 : 0;
      const [b, s] = k === 'fire' ? [1.5 - far, -.9] : k === 'water' ? [-1.05 - far, .95] : k === 'wind' ? [-.5 - far, -1.7] : [-1.3 - far, -.7]; tx = P.x + fx0 * b + sx * (s + w); ty = P.y + fy0 * b + sy * (s + w); vm = Math.max(vm, S.sp * 1.5 + 1); if (k === 'wind') th += 6 + Math.sin(time * 2.1 + v.ph) * 9; if (k === 'fire') { if (v.h < p.h + 1.5 && Math.abs(v.vh) < 12 && time > (v.hp || 0)) { slHop(a, 62); v.hp = time + .55 + rnd() * .5; } }
      if (k === 'thunder') { if (d0 > 2.5 && time > (v.zp || 0)) { v.zp = time + .55 + rnd() * .5; slZip(a, tx, ty); } else { tx = a.x; ty = a.y; act = 'rest'; look = P; if (d0 > 6) slZip(a, P.x - fx0, P.y - fy0); } } }
    else if (q) {   // 둘이 놀기
      const o = q.a === a ? q.b : q.a, e = time - q.t0, lead = q.a === a;
      if (q.k === 'tag') { const an = q.an + q.dir * (e * 3.1 + (lead ? .75 : 0)), r = 1.75 + Math.sin(e * 2.3 + (lead ? 1 : 0)) * .45; if (e < 3) { tx = P.x + Math.cos(an) * r; ty = P.y + Math.sin(an) * r; vm = 7.5; am = 34; act = 'move'; th = p.h + Math.sin(e * 5 + (lead ? 2 : 0)) * 7; if (rnd() < .12) slPuff(a, 1, .5); } else { tx = a.x; ty = a.y; look = o; if (!q['j' + (lead ? 1 : 2)]) { q['j' + (lead ? 1 : 2)] = 1; slHop(a, lead ? 60 : 95); if (!lead) { slGest(a, .5); slPuff(a, 6); } } } }
      else { const an = q.an, cx = P.x + Math.cos(an) * 1.7, cy = P.y + Math.sin(an) * 1.7, g = lead ? .38 : -.38; tx = cx - Math.sin(an) * g; ty = cy + Math.cos(an) * g; look = o; vm = 3.4; const turn = (e / .95 | 0); if (e > .8 && turn % 2 === (lead ? 0 : 1) && v.tn !== turn) { v.tn = turn; if (rnd() < .5) slGest(a, .8); else slHop(a, 38); } } }
    else { const M = v.m, u = Math.min(1, v.mt / v.md);
      if (M !== 'hover' && v.mt > v.md) { v.m = 'hover'; v.mt = 0; v.n = null; v.next = time + (k === 'fire' ? 1.2 : k === 'thunder' ? 1 : 1.9) + rnd() * 3; v.hang = Math.atan2(a.y - P.y, a.x - P.x); }
      if (v.m === 'hover') { if (S.still > 26) { th = 1; v.slp = 1; } else v.slp = 0; const an = v.hang + Math.sin(time * .5 + v.ph) * .22; let r = p.r * (1 + .1 * (a.st - 1)); { const e = an + Math.PI / 4, sx = Math.cos(e); if (Math.abs(sx) < .7) v.hang += (sx === 0 ? 1 : Math.sign(sx)) * -Math.sign(Math.sin(e)) * dt * 2.2; } tx = P.x + Math.cos(an) * r; ty = P.y + Math.sin(an) * r; vm *= .45; am *= .45;
        for (const b of S.L) if (b !== a && dxy(a.x, a.y, b.x, b.y) < .7 + .15 * a.st) { const e = Math.atan2(a.y - b.y, a.x - b.x); v.hang += Math.sign(angDiff(Math.atan2(a.y - P.y, a.x - P.x), Math.atan2(b.y - P.y, b.x - P.x)) || 1) * dt * 2; tx += Math.cos(e) * .2; ty += Math.sin(e) * .2; }
        if (time > (v.lk || 0)) { v.lk = time + (k === 'thunder' ? .5 : 1) + rnd() * 2.2; const c = rnd(); v.lo = c < .5 ? P : c < .75 && n > 1 ? S.L[rnd() * n | 0] : { x: a.x + rnd() * 2 - 1, y: a.y + rnd() * 2 - 1 }; } look = v.lo; if (S.low) { r = .95; look = P; }
        if (time > v.next && !v.slp && !S.low && time - S.joy > 1.4) slPlay(a); }
      else if (M === 'hops') { tx = P.x + Math.cos(v.an + v.dir * u * 1.5) * 1.5; ty = P.y + Math.sin(v.an + v.dir * u * 1.5) * 1.5; vm = 3; act = 'move'; if (v.h < p.h + 2 && v.vh <= 5) slHop(a, 74); }
      else if (M === 'punch') { tx = a.x; ty = a.y; look = v.lo && v.lo !== a ? v.lo : P; if (!v.g && v.c < 3) { v.c++; slGest(a, .42); v.vsq = 4; slPuff(a, 2, 1.2); } }
      else if (M === 'flare') { tx = a.x; ty = a.y; th = p.h + 6; look = P; if (v.c < 1 && u > .35) { v.c = 1; slGest(a, .6); v.vsq = 7; slPuff(a, 14, 1.3); } }
      else if (M === 'lap') { const an = v.an + v.dir * u * TAU; tx = P.x + Math.cos(an) * 1.6; ty = P.y + Math.sin(an) * 1.6; vm = 9; am = 48; act = 'move'; if (rnd() < .25) slPuff(a, 1, .4); }
      else if (M === 'twirl') { tx = a.x; ty = a.y; th = p.h + Math.sin(u * Math.PI) * 16; act = 'move'; const an = v.an + v.dir * u * TAU * 2; slLook(a, Math.cos(an), Math.sin(an), 1); if (rnd() < .3) slPuff(a, 1, 1.2); }
      else if (M === 'glide') { const e = u * u * (3 - 2 * u), an = v.an + v.dir * e * 2.6; tx = P.x + Math.cos(an) * (1.6 + Math.sin(e * Math.PI) * .6); ty = P.y + Math.sin(an) * (1.6 + Math.sin(e * Math.PI) * .6); vm = 3.4; act = 'move'; th = p.h + Math.sin(e * Math.PI) * 10; }
      else if (M === 'sprinkle') { tx = a.x; ty = a.y; look = P; if (!v.c) { v.c = 1; slGest(a, 1.3); } if (u > .35 && u < .85 && rnd() < .5) slPuff(a, 1, 1.3); }
      else if (M === 'flip') { tx = P.x + Math.cos(v.an + v.dir * u * .9) * 1.9; ty = P.y + Math.sin(v.an + v.dir * u * .9) * 1.9; th = p.h + Math.sin(u * Math.PI) * 26; act = 'move'; const e = u * u * (3 - 2 * u); v.spin = e * TAU; if (rnd() < .3) slPuff(a, 1, .8); if (u >= 1) v.spin = 0; }
      else if (M === 'swoop') { const an = v.an + v.dir * u * TAU, r = 1.9 + Math.sin(u * Math.PI) * 1.5; tx = P.x + Math.cos(an) * r; ty = P.y + Math.sin(an * 1) * r; vm = 8.5; am = 30; act = 'move'; th = p.h + Math.sin(u * TAU * 2) * 16; if (rnd() < .15) slPuff(a, 1, .5); }
      else if (M === 'zip') { tx = a.x; ty = a.y; look = P; if (v.c < 2 && u > v.c * .45 + .15) { v.c++; const an = Math.atan2(a.y - P.y, a.x - P.x) + 1.9 + rnd() * 1.6; slZip(a, P.x + Math.cos(an) * 1.6, P.y + Math.sin(an) * 1.6); tx = a.x; ty = a.y; } }
      else if (M === 'shiver') { tx = a.x; ty = a.y; look = P; v.sh = u < .8 ? 1 : 0; if (rnd() < .35) slPuff(a, 1, .7); if (u > .8 && !v.c) { v.c = 1; slHop(a, 80); slPuff(a, 8, 1.3); } }
      else if (M === 'glance') { tx = a.x; ty = a.y; const c = (u * 4) | 0; if (v.c !== c + 1) { v.c = c + 1; const an = rnd() * TAU; slLook(a, Math.cos(an), Math.sin(an), 1); v.vsq = -3; } }
      else if (M === 'peek') { const e = (Math.cos(Math.atan2(P.fdy, P.fdx) + Math.PI / 4) >= 0 ? -.25 : .75) * Math.PI + (Math.cos(Math.atan2(P.fdy, P.fdx) + Math.PI / 4) >= 0 ? .45 : -.45); tx = P.x + Math.cos(e) * 1.05; ty = P.y + Math.sin(e) * 1.05; look = P; vm = 4; if (u > .45 && !v.c) { v.c = 1; slGest(a, .9); } if (u > .72 && v.c === 1) { v.c = 2; slHop(a, 50); } }
      else if (M === 'curious') { const N = v.n, e = Math.atan2(P.y - N.y, P.x - N.x) + (v.dir * .5); tx = N.x + Math.cos(e) * .95; ty = N.y + Math.sin(e) * .95; look = N; vm = 4.5; act = Math.hypot(tx - a.x, ty - a.y) > .6 ? 'move' : 'rest'; if (u > .55 && !v.c) { v.c = 1; slHop(a, 44); } }
      if (v.m !== 'shiver') v.sh = 0; if (v.m !== 'flip') v.spin = 0; }
    if (S.joy > (v.jy || 0) && time > S.joy + i * .13 && time - S.joy < 1.2 && !S.war) { v.jy = S.joy; slHop(a, 90 + rnd() * 25); if (k === 'wind') { v.m = 'flip'; v.mt = 0; v.md = .9; v.an = Math.atan2(a.y - P.y, a.x - P.x); v.dir = 1; v.c = 0; } else if (k === 'water') { v.m = 'twirl'; v.mt = 0; v.md = 1; v.an = 0; v.dir = 1; v.c = 0; } else slGest(a, .5); slPuff(a, 5); } }
  // 용수철처럼 목표로: 갑자기 서거나 꺾지 않는다
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), want = Math.min(vm, d * (am > 24 ? 6 : 3.4)), ux = d > 1e-3 ? dx / d * want : 0, uy = d > 1e-3 ? dy / d * want : 0, ex = ux - v.vx, ey = uy - v.vy, el = Math.hypot(ex, ey) || 1, st = Math.min(el, am * dt * (1 + el * .25)); v.vx += ex / el * st; v.vy += ey / el * st; a.x += v.vx * dt; a.y += v.vy * dt; const sp = Math.hypot(v.vx, v.vy); v.sp = sp;
  // 높이: 살짝 튀는 용수철 + 숨쉬듯 오르내림
  v.vh += ((th - v.h) * 38 - v.vh * 6.5) * dt - (v.h > th + 2 ? 120 * dt : 0); v.h += v.vh * dt; if (v.h < -8) { v.h = -8; v.vh = 0; v.vsq = 4; } v.bob = v.h + Math.sin(time * (v.slp ? 1.2 : 2.1 + S_K(k) * .17) + v.ph) * (v.slp ? 1 : 2.6) * wob;
  // 몸이 눌렸다 늘어나는 탄력, 기울기
  v.vsq += (-v.sq * 190 - v.vsq * 15) * dt; v.sq += v.vsq * dt; v.sq = clamp(v.sq, -.22, .22); const sxv = (v.vx - v.vy), lean = clamp(sxv * .05, -.36, .36) * (k === 'water' ? .75 : 1) + (v.droop ? .25 : 0) + (v.slp ? .12 : 0); v.rot += (lean - v.rot) * Math.min(1, dt * 8);
  if (v.g) { v.g.t += dt; if (v.g.t >= v.g.d) v.g = null; }
  if (a.actT < .05 && !v.rc) { v.rc = 1; v.tg = null; v.vx -= (a.sdx * .5 + a.sdy) * 2.2; v.vy -= (a.sdy - a.sdx * .5) * 2.2; v.vsq = 6; } if (a.actT > .2) v.rc = 0;
  if (a.actT > .4) { if (sp > 1.3 && !(S.war && look)) slLook(a, v.vx, v.vy); else if (look && look !== a) slAt(a, look); }
  if (sp > 2.2) act = 'move'; else if (sp < .7 && act === 'move' && v.m === 'hover' && !S.war) act = 'rest'; if (a.kind === 'water' && a.st === 4 && !S.war) act = 'rest'; if (!slSt(a, act)) act = 'move';
  if (act !== v.act && time - (v.at || 0) > .22) { v.pa = v.act; v.pf = v.f; v.pt = 0; v.act = act; v.at = time; v.f = act === 'rest' ? 0 : 3; } v.pt += dt;
  const A = slSt(a, v.act); if (A) v.f += dt * 1000 / (A.ms || 90) * (v.act === 'move' ? .75 + Math.min(1.1, sp * .17) : S.war ? 1.5 : v.slp ? .55 : 1);
  if (sp > 3.2 && rnd() < dt * (A8_MOB() ? 7 : 12)) slPuff(a, 1, .35); a.z = 0; a.mv = sp > .3 ? .15 : 0; }
const S_K = k => SLV.K[k] || 0;
function slDraw(c, a, base, x, y, tints, scale) {
  const v = a.sv, D = (act, f, al, X = x, Y = y, sx = a.sdx, sy = a.sdy) => drawA8(c, base, act, f, X, Y, sx, sy, { scale, tints, alpha: al });
  for (let i = v.gh.length - 1; i >= 0; i--) { const g = v.gh[i], k = (time - g.t) / .24; if (k >= 1) { v.gh.splice(i, 1); continue; } if (k < 0) continue; const s0 = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; D('move', g.f, .38 * (1 - k), isoX(g.x, g.y), isoY(g.x, g.y) - (a.D.fly || 0) - g.h, g.sdx, g.sdy); c.globalCompositeOperation = s0; }
  const born = Math.min(1, (time - v.born) / .35), pop = born < 1 ? Math.sin(born * 1.9) / Math.sin(1.9) : 1, cy = y - 27 * scale, q = v.sq, jx = v.sh ? Math.sin(time * 70) * .9 : 0; c.save(); c.translate(x + jx, cy); c.rotate(v.rot + v.spin); c.scale((1 - q * .8) * pop, (1 + q) * pop); c.translate(-x, -cy);
  const shot = a.actT < .35, n = (A8[base + '_atk_SE'] || {}).n || 8; let ok;
  if (shot) ok = D('atk', a.actT / .35 * n); else if (v.g) { const u = v.g.t / v.g.d; ok = D('atk', Math.min(n - .01, u * n)); }
  else { const k = v.pa && v.pt < .13 ? v.pt / .13 : 1; if (k < 1) D(v.pa, v.pf, 1); ok = D(v.act, v.f, k < 1 ? k : undefined); }
  c.restore(); return ok; }
{ const b0 = spBob; spBob = function (a) { return a && a.sv ? a.sv.bob : b0.apply(this, arguments); }; }
/*SL_END*/
