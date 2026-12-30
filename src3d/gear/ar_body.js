/* ===================== 궁수 (lance form 1) 개편: 속사 / 기동 / 사냥 / 광역 / 원소 / 버프 ===================== */
// moving the archer by hand: one step at a time so walls stop her
function arStep(x, y) { if (canStand(x, y, false)) { P.x = x; P.y = y; return true; } return false; }
function arMove(dx, dy, dist, dur, after) {   // a quick body move (leap back, roll, zip): eased, wall-safe, kicking up dust
  const x0 = P.x, y0 = P.y; P.target = null; P.moveTo = null; P.arMoving = time + dur;
  pfx({ x: P.x, y: P.y, dur, upd: (e) => { const f = Math.min(1, e.t / dur), g = 1 - (1 - f) * (1 - f), nx = x0 + dx * dist * g, ny = y0 + dy * dist * g; arStep(nx, ny);
    if (rnd() < .55) mgPuff({ x: P.x - dx * .2, y: P.y - dy * .2, z: 3, vx: -dx * 1.2 + (rnd() - .5), vy: -dy * 1.2 + (rnd() - .5) * .6, vz: 10 + rnd() * 14, life: .6 + rnd() * .3, size: 6 + rnd() * 4, grow: 1.6, col: '150,132,106', a: .28 });
    if (f >= 1) { if (after) after(); return true; } return false; } });
}
function arArrow(x, y, dx, dy, o = {}) { projs.push(Object.assign({ x, y, z: 34, straight: true, life: .6, m: SKM, holy: HOLY, basic: 0, kind: 'arrow', color: '#f4f8e0', spd: 15 }, o, { vx: dx * (o.spd || 15), vy: dy * (o.spd || 15) })); }
const arAim = a => { const l = Math.hypot(a.dx, a.dy) || 1; return [a.dx / l, a.dy / l]; };
const arSkid = (x, y, n = 4) => drDust(x, y, n, '150,132,106', .6);

// 퀵 샷: one arrow loosed fast
function arQuick(a) { const [dx, dy] = arAim(a); P.swing = .14; P.actT = 0; arArrow(P.x, P.y, dx, dy, { dmg: P.power * 1.7, spd: 26, life: .42 }); arLoose(dx, dy); }
// 차지 샷: draw the bow fully (air and dust pulled toward the bow), then one heavy arrow through everything on the line
function arCharge(a) { const [dx, dy] = arAim(a); P.swing = .25; P.actT = 0; P.arMoving = time + .6; setFace(dx, dy);
  for (let i = 0; i < 10; i++) later(i * .05, () => { const an = rnd() * TAU, r = 1.3 + rnd() * .5; mgPuff({ x: P.x + Math.cos(an) * r, y: P.y + Math.sin(an) * r, z: 8 + rnd() * 34, vx: -Math.cos(an) * 2.4, vy: -Math.sin(an) * 2.4, vz: 0, life: .45, size: 5, grow: .6, col: '236,236,226', a: .2 }); });
  later(.12, () => arSkid(P.x, P.y, 3));
  later(.55, () => { P.swing = .25; P.actT = 0; lineHit(P.x, P.y, dx, dy, 9, .7, 3.8, { color: '#fff0c0', knock: 4 }); arHeavy(P.x, P.y, dx, dy, 9, { big: 1.5, w: 7 }); drDustWave(P.x + dx * .5, P.y + dy * .5, 1.1, '180,168,148', .45); arSkid(P.x - dx * .3, P.y - dy * .3, 5); shake(5); stopFrame(.05); }); }
// 분열 화살: on the first enemy it hits it bursts in splinters and three arrows fly on behind it
function arSplit(a) { const [dx, dy] = arAim(a), [sx, sy] = arSD(dx, dy); P.swing = .25; P.actT = 0; arLoose(dx, dy);
  later(.08, () => pfx({ x: P.x, y: P.y, px: P.x, py: P.y, dur: .5, upd: (e, dt) => { e.px += dx * 16 * dt; e.py += dy * 16 * dt; if (!canStand(e.px, e.py, false)) return true;
      for (const m of monsters) if (m.alive && dxy(e.px, e.py, m.x, m.y) < .45 + m.def.r * .5) { dmgMonster(m, P.power * 1.8, { color: '#f4f8e0' }); arHitPuff(m.x, m.y, m.def.h * .5, 1); drChips(m.x, m.y, m.def.h * .5, 6);
        const base = Math.atan2(dy, dx); for (const o of [-.35, 0, .35]) arArrow(m.x + dx * .5, m.y + dy * .5, Math.cos(base + o), Math.sin(base + o), { dmg: P.power * .9, life: .45 }); return true; }
      return e.t >= e.dur; },
    top: (c, q) => arPaint(c, isoX(q.px, q.py), isoY(q.px, q.py) - 34, sx, sy, { k: 1.2 }) })); }
// 멀티 샷 (was 분열 화살): one draw, five arrows loosed side by side; they fly straight on together like a rank, each hitting the first enemy in its lane
function arMulti(a) { const [dx, dy] = arAim(a), px = -dy, py = dx, N = 5, GAP = .3; P.swing = .25; P.actT = 0; setFace(dx, dy); arLoose(dx, dy, 1.15);
  later(.06, () => { if (!P.alive) return; for (let i = 0; i < N; i++) { const o = (i - (N - 1) / 2) * GAP; arArrow(P.x + px * o + dx * .3, P.y + py * o + dy * .3, dx, dy, { dmg: P.power * 1.1, spd: 19, life: .5 }); }
    arSkid(P.x - dx * .2, P.y - dy * .2, 2); shake(2); }); }
// 백스텝 샷: she springs up and back, looses an explosive arrow at her chasers from the top of the leap, and comes down out of a back somersault
function arBackstep(a) { const [dx, dy] = arAim(a); P.swing = 0; setFace(dx, dy); arSkid(P.x + dx * .2, P.y + dy * .2, 5); P.arInv = time + .5;
  P.arPose = { kind: 'bflip', side: (dx - dy) >= 0 ? 1 : -1, t0: time, dur: .55, h: 34, sign: (dx - dy) >= 0 ? 1 : -1, sx: dx - dy, sy: (dx + dy) * .5 };
  arMove(-dx, -dy, 2.8, .52, () => { setFace(dx, dy); arSkid(P.x, P.y, 6); drDustWave(P.x, P.y, .8, '160,142,116', .4); });
  later(.14, () => { const t = nearestMon(P.x + dx * 2, P.y + dy * 2, 3.5), tx = t ? t.x : P.x + dx * 3.5, ty = t ? t.y : P.y + dy * 3.5; arLoose(dx, dy, 1.2);
    arLob(P.x, P.y, tx, ty, .2, { el: 'fire', h: 30, k: 1.1 }, () => arBoom(tx, ty, 1.6, 2, .8)); }); }
// 덤블링: roll where you aim, a trail of dust behind; for two seconds after, the arrows hit far harder
function arRoll(a) { const [dx, dy] = arAim(a); P.arInv = time + .45; setFace(dx, dy); arSkid(P.x, P.y, 3); P.arPose = { kind: 'roll', act: 'arroll', t0: time, dur: .55, sx: dx - dy, sy: (dx + dy) * .5 };
  for (let i = 0; i < 3; i++) later(i * .08, () => addGhost(P.x, P.y, dx - dy, (dx + dy) * .5, { col: '200,190,170', al: .22 }));
  arMove(dx, dy, 3, .45, () => { arSkid(P.x + dx * .2, P.y + dy * .2, 5); setTb('덤블링', 2, [['pow', .6, .05]]); floater(P.x, P.y, '공격력 UP', '#f4f8e0', 13, 70); }); }
// 그래플 애로우: she slides forward spinning on her heel; the whirl of air she turns up sweeps every enemy near her path into it, round and round with her,
// and at the end of the slide she drops to one knee and looses an explosive arrow into the heap the whirl has dumped in front of her
function arGrapple(a) { const [dx, dy] = arAim(a), dist = 4.2, x0 = P.x, y0 = P.y, SP = .6, sign = rnd() < .5 ? 1 : -1;
  let go = dist; for (let s = .25; s <= dist; s += .25) if (!canStand(x0 + dx * s, y0 + dy * s, false)) { go = s - .25; break; }
  const seg = m => { const vx = m.x - x0, vy = m.y - y0, t = Math.max(0, Math.min(go, vx * dx + vy * dy)); return Math.hypot(vx - dx * t, vy - dy * t); };
  const vic = monsters.filter(m => m.alive && !m.def.boss && (dxy(x0, y0, m.x, m.y) < 3.2 + m.def.r * .5 || seg(m) < 2.2 + m.def.r * .5)).sort((p, q) => dxy(x0, y0, p.x, p.y) - dxy(x0, y0, q.x, q.y)).slice(0, 8)
    .map((m, i) => ({ m, r0: Math.max(.6, dxy(x0, y0, m.x, m.y)), an0: Math.atan2(m.y - y0, m.x - x0), rk: .85 + (i % 3) * .3 + m.def.r * .3 }));
  setFace(dx, dy); P.swing = 0; arSkid(x0, y0, 5); P.arInv = time + SP;
  P.arPose = { kind: 'whirl', act: 'arslide', t0: time, dur: 1.1, tSpin: SP, spins: 1, sign, a0: Math.atan2(dy, dx), fr0: 6, sx: dx - dy, sy: (dx + dy) * .5 };
  arMove(dx, dy, go, SP, () => arSkid(P.x + dx * .3, P.y + dy * .3, 6));
  const e0 = pfx({ x: x0, y: y0, dur: 1.25, pk: 0, upd: (e, dt) => { e.x = P.x; e.y = P.y;
      if (e.t < SP) { const g = e.t / SP, ease = g * g * (3 - 2 * g); e.pk -= dt;
        for (const v of vic) { const m = v.m; if (!m.alive) continue; v.an = v.an0 + sign * ease * TAU; const r = v.r0 + (v.rk - v.r0) * ease, nx = P.x + Math.cos(v.an) * r, ny = P.y + Math.sin(v.an) * r; if (canStand(nx, ny, false)) { m.x = nx; m.y = ny; } else { m.x += (P.x - m.x) * .2; m.y += (P.y - m.y) * .2; } }
        if (e.pk <= 0) { e.pk = .03; for (let i = 0; i < 2; i++) { const an = rnd() * TAU, r = .8 + rnd() * 1.4; mgPuff({ x: P.x + Math.cos(an) * r, y: P.y + Math.sin(an) * r, z: 3 + rnd() * 20, vx: -Math.sin(an) * sign * 3 - Math.cos(an) * .6, vy: Math.cos(an) * sign * 3 - Math.sin(an) * .6, vz: 14, life: .5, size: 7, grow: 1.5, col: '160,145,118', a: .26 }); } if (rnd() < .35 && typeof drLeaf === 'function') { const an = rnd() * TAU; drLeaf(P.x + Math.cos(an), P.y + Math.sin(an), 20, -Math.sin(an) * sign * 3, Math.cos(an) * sign * 3, 30, .8); } } }
      else if (!e.heap) { e.heap = 1; const cx = P.x + dx * 1.6, cy = P.y + dy * 1.6; vic.forEach((v, i) => { const m = v.m; if (!m.alive) return; const an = Math.atan2(dy, dx) + (i - (vic.length - 1) / 2) * .8, r = vic.length > 1 ? .45 + m.def.r * .3 : 0, nx = cx + Math.cos(an) * r, ny = cy + Math.sin(an) * r; if (canStand(nx, ny, false)) { m.x = nx; m.y = ny; } dmgMonster(m, P.power * .8, { color: '#e8d8c0' }); applyO(m, { stun: 1.2 }); });
        e.cx = cx; e.cy = cy; drDustWave(cx, cy, 1.5, '160,142,116', .5); drDust(cx, cy, 8, '150,132,106', 1); drDustWave(P.x, P.y, 1.2, '170,156,130', .4); shake(3); }
      if (e.heap && !e.shot && e.t >= SP + .26) { e.shot = 1; arLoose(dx, dy, 1.3); const live = vic.filter(v => v.m.alive), bx = live.length ? live.reduce((s, v) => s + v.m.x, 0) / live.length : e.cx, by = live.length ? live.reduce((s, v) => s + v.m.y, 0) / live.length : e.cy;
        arLob(P.x, P.y, bx, by, .14, { el: 'fire', h: 12, k: 1.25 }, () => arBoom(bx, by, 2.2, 3, 1.15)); }
      return e.t >= e.dur; },
    top: (c, e) => { if (e.t > SP + .15) return; const a2 = Math.min(1, e.t * 8, (SP + .15 - e.t) / .15), X = isoX(P.x, P.y), Y = isoY(P.x, P.y); c.lineCap = 'round';
      const gs = Math.min(1, e.t / SP), sw = sign * (gs * gs * (3 - 2 * gs)) * TAU; for (let i = 0; i < 7; i++) { const r = 26 + i * 12, an = sw + i * .9 - sign * .6, len = 1.4 + .2 * i, al = a2 * (.42 - i * .04); if (al <= 0) continue; const g = c.createLinearGradient(X + Math.cos(an) * r, Y - 14 - i * 3 + Math.sin(an) * r * .4, X + Math.cos(an + len * sign) * r, Y - 14 - i * 3 + Math.sin(an + len * sign) * r * .4); g.addColorStop(0, 'rgba(236,240,236,0)'); g.addColorStop(1, `rgba(236,240,236,${al})`); c.strokeStyle = g; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(X, Y - 14 - i * 3, r, r * .4, 0, sign > 0 ? an : an - len, sign > 0 ? an + len : an); c.stroke(); } } });
}
// 질풍 질주: she cartwheels forward along the aim, untouchable while she turns, leaving afterimages down the path and pouring arrows into everything around her
function arWheelPose(c, k, x, y, sdx, sdy, ang, o = {}) { const A = A8[k + '_idle_SE'] || A8[k + '_walk_SE']; if (!A) return false; const hc = A.ay * .25;
  return drawA8(c, k, A8[k + '_idle_SE'] ? 'idle' : 'walk', 0, x, y - hc, sdx, sdy, Object.assign({ rot: ang, oy: hc }, o)); }
// pose overrides while a move plays: 'slide' (turn side-on and sink to a crouch, then loose from the crouch) and 'flip' (a back somersault in the air)
function arPoseDraw(c, k, x, y) { const Q = P.arPose, t = time - Q.t0; if (t >= Q.dur) { P.arPose = null; return false; } const f = t / Q.dur;
  if (Q.kind === 'whirl') { if (t < Q.tSpin) { const g = t / Q.tSpin, ang = Q.a0 + Q.sign * (g * g * (3 - 2 * g)) * Q.spins * TAU, fx = Math.cos(ang), fy = Math.sin(ang); return drawA8(c, k, 'idle', 0, x, y, fx - fy, (fx + fy) * .5, { sy: .93, sx: 1.03, rot: -.08 * Q.sign }); }
    const A = A8[k + '_' + Q.act + '_SE']; if (!A) { a8Want(k + '_' + Q.act + '_'); return drawA8(c, k, 'idle', 0, x, y, Q.sx, Q.sy, { sy: .82, sx: 1.06 }); } const p = (t - Q.tSpin) / (Q.dur - Q.tSpin); return drawA8(c, k, Q.act, Math.min(A.n - .001, Q.fr0 + p * (A.n - Q.fr0)), x, y, Q.sx, Q.sy, {}); }
  if (Q.kind === 'bflip') {   // back handspring: crouch, spring up and back tucked, the body turning head-back (away from the enemy), land
    const s0 = Q.side, mir = (pickDir(k, 'idle', Q.sx, Q.sy) || [0, 0])[1] ? -1 : 1;
    if (f < .12) return drawA8(c, k, 'idle', 0, x, y, Q.sx, Q.sy, { sy: 1 - .15 * f / .12, sx: 1 + .05 * f / .12 });
    if (f > .88) { const q = (f - .88) / .12; return drawA8(c, k, 'idle', 0, x, y, Q.sx, Q.sy, { sy: .85 + .15 * q, sx: 1.05 - .05 * q }); }
    const q = (f - .12) / .76, e2 = q * q * (3 - 2 * q), lift = Math.sin(q * Math.PI) * Q.h, R = A8[k + '_arslide_SE'], useR = R && pickDir(k, 'arslide', Q.sx, Q.sy), act = useR ? 'arslide' : 'idle', A = useR ? R : A8[k + '_idle_SE'], hc = A ? A.ay * .3 : 16, ang = -s0 * e2 * TAU * ((pickDir(k, act, Q.sx, Q.sy) || [0, 0])[1] ? -1 : 1);
    if (!R) a8Want(k + '_arslide_');
    return drawA8(c, k, act, useR ? 5 : 0, x, y - lift - hc, Q.sx, Q.sy, { rot: ang, oy: hc }); }
  if (Q.side) { const A = A8[k + '_' + Q.act + '_E']; if (!A) a8Want(k + '_' + Q.act + '_'); else { const lift = Math.sin(Math.min(1, f / .85) * Math.PI) * (Q.h || 0); const fi = Math.min(A.n - .001, f * A.n); if (drawA8(c, k, Q.act, Q.rev ? A.n - .001 - fi : fi, x, y - lift, Q.side, 0, {})) return true; } }
  else if (Q.act) { const K = k + '_' + Q.act + '_SE', A = A8[K]; if (!A) a8Want(k + '_' + Q.act + '_'); else { const L = Q.loops || 1, fr = Math.min(A.n * L - .001, f * A.n * L) % A.n; if (drawA8(c, k, Q.act, fr, x, y, Q.sx, Q.sy, {})) return true; } }
  if (Q.kind === 'roll' || Q.kind === 'wheel') return false;
  if (Q.kind === 'slide') {
    if (t < Q.tShoot) { const k2 = Math.min(1, t / .28), ang = Q.a0 + Q.turn * k2, fx = Math.cos(ang), fy = Math.sin(ang), cr = Math.min(1, t / .32); return drawA8(c, k, 'idle', 0, x, y, fx - fy, (fx + fy) * .5, { sy: 1 - .2 * cr, sx: 1 + .07 * cr, rot: -.1 * Q.sign * cr }); }
    const p = Math.min(.999, (t - Q.tShoot) / (Q.dur - Q.tShoot)), A = A8[k + '_atk_SE'], up = Math.max(0, (p - .75) / .25); return drawA8(c, k, A ? 'atk' : 'idle', A ? p * A.n : 0, x, y, P.fdx - P.fdy, (P.fdx + P.fdy) * .5, { sy: .8 + .2 * up, sx: 1.07 - .07 * up }); }
  if (Q.kind === 'rapid') { const per = Q.dur / Q.n, p = Math.min(.999, (t % per) / per), A = A8[k + '_atk_SE']; if (!A) return false; return drawA8(c, k, 'atk', p * A.n, x, y, P.fdx - P.fdy, (P.fdx + P.fdy) * .5, {}); }
  if (Q.kind === 'flip') { const lift = Math.sin(f * Math.PI) * Q.h, Aa = A8[k + '_idle_SE'], hc = Aa ? Aa.ay * .25 : 14, land = f > .88 ? 1 - (f - .88) / .12 * .12 : 1;
    return drawA8(c, k, 'idle', 0, x, y - lift - hc, Q.sx, Q.sy, { rot: -Q.sign * Math.min(1, f / .9) * TAU, oy: hc, sy: land }); }
  return false; }
function arWheelDraw(c, k, x, y, sdx, sdy) { if (k.startsWith('char_sword_') && typeof swPoseDraw === 'function') return swPoseDraw(c, k, x, y); if (P && P.arPose && k === 'char_lance_1' && arPoseDraw(c, k, x, y)) return true; const W = P && P.arWheel; if (!W || W.until <= time || k !== 'char_lance_1') return false; const f = 1 - (W.until - time) / W.dur;
  return arWheelPose(c, k, x, y, W.sdx, W.sdy, W.sign * f * W.spins * TAU); }
function arGale(a) { const [dx, dy] = arAim(a), dur = .9, dist = 5, sign = (dx - dy) >= 0 ? 1 : -1; P.swing = 0; setFace(dx, dy); arSkid(P.x, P.y, 5);
  P.arWheel = { until: time + dur, dur, spins: 2.5, sign, sdx: dx - dy, sdy: (dx + dy) * .5 }; P.arInv = time + dur; P.arPose = { kind: 'wheel', act: 'arwheel', t0: time, dur, loops: 2, sx: dx - dy, sy: (dx + dy) * .5 };
  arMove(dx, dy, dist, dur, () => { arSkid(P.x, P.y, 6); P.arWheel = null; });
  pfx({ x: P.x, y: P.y, dur: dur + .5, tk: 0, gk: 0, gs: [], upd: (e, dt) => { e.x = P.x; e.y = P.y; e.tk -= dt; e.gk -= dt;
      if (e.t < dur) {
        if (e.gk <= 0) { e.gk = .06; e.gs.push({ x: P.x, y: P.y, t: e.t, ang: sign * (e.t / dur) * 2.5 * TAU }); }
        if (e.tk <= 0) { e.tk = .1; const near = monsters.filter(m => m.alive && dxy(P.x, P.y, m.x, m.y) < 6).sort((p, q) => dxy(P.x, P.y, p.x, p.y) - dxy(P.x, P.y, q.x, q.y)).slice(0, 2);
          for (const m of near) { const ex = m.x - P.x, ey = m.y - P.y, l = Math.hypot(ex, ey) || 1; arArrow(P.x, P.y, ex / l, ey / l, { dmg: P.power * .7, spd: 20, life: .5 }); }
          if (rnd() < .6) mgPuff({ x: P.x, y: P.y, z: 3, vx: -dx * 1.2 + (rnd() - .5), vy: -dy * 1.2 + (rnd() - .5) * .6, vz: 12, life: .6, size: 7, grow: 1.6, col: '160,145,118', a: .26 }); } }
      e.gs = e.gs.filter(g => e.t - g.t < .45); return e.t >= e.dur || !P.alive; },
    draw: (c, e) => { const k = 'char_lance_1', A = A8[k + '_arwheel_SE']; for (const g of e.gs) { const al = (1 - (e.t - g.t) / .45) * .4; if (al <= 0) continue; const o = { alpha: al, tints: [['#e6eef4', .55]] }; if (A) drawA8(c, k, 'arwheel', (g.t / dur * 2 * A.n) % A.n, isoX(g.x, g.y), isoY(g.x, g.y), dx - dy, (dx + dy) * .5, o); else arWheelPose(c, k, isoX(g.x, g.y), isoY(g.x, g.y), dx - dy, (dx + dy) * .5, g.ang, o); } },
    top: (c, e) => { if (e.t > dur) return; const a2 = Math.min(1, e.t * 6, (dur - e.t) * 4); arWind(c, isoX(P.x, P.y), isoY(P.x, P.y), e.t, 4, .4 * a2, 26); } }); }
// 사냥꾼의 표식: a hunter's mark under the prey (a dark red ring scored into the ground); it takes more from everything, and killing it gives the breath back
function arMark(a) { const t = nearestMon(a.x, a.y, 2.5) || nearestMon(P.x, P.y, 7); if (!t) { floater(P.x, P.y, '대상이 없습니다', '#c8c8d8', 13, 64); return false; }
  P.swing = .25; P.actT = 0; t.vuln = Math.max(t.vuln || 0, 10); t.arMark = time + 10; floater(t.x, t.y, '표식', '#e8a090', 14, t.def.h + 14);
  const [dx, dy] = arAim({ dx: t.x - P.x, dy: t.y - P.y }); arLoose(dx, dy); later(.12, () => { if (t.alive) arHitPuff(t.x, t.y, t.def.h * .5, 1); });
  pfx({ x: t.x, y: t.y, dur: 10, mon: t, ground: 1, upd: (e) => { const m = e.mon; if (!m.alive) { if (time < m.arMark) { const g = Math.round(P.maxmp * .15); P.mp = Math.min(P.maxmp, P.mp + g); floater(P.x, P.y, '정신력 +' + g, '#8fd0ff', 13, 80); } return true; } e.x = m.x; e.y = m.y; return e.t >= e.dur; },
    draw: (c, q) => { const m = q.mon; if (!m.alive) return; const X = isoX(m.x, m.y), Y = isoY(m.x, m.y), R = 15 + m.def.r * 14, a = Math.min(1, q.t * 4, (q.dur - q.t) * 2) * (.75 + .25 * Math.sin(time * 3)), rot = time * .4;
      c.strokeStyle = `rgba(120,14,10,${.55 * a})`; c.lineWidth = 2.2; c.beginPath(); c.ellipse(X, Y, R, R * .5, 0, 0, TAU); c.stroke();
      c.strokeStyle = `rgba(170,30,20,${.65 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const an = rot + i * TAU / 4; c.beginPath(); c.moveTo(X + Math.cos(an) * R * .7, Y + Math.sin(an) * R * .35); c.lineTo(X + Math.cos(an) * R * 1.18, Y + Math.sin(an) * R * .59); c.stroke(); } } }); }
// 올가미 덫: a steel-toothed snare set where you aim; the first enemies to step in are caught fast and bleed
function arSnare(a) { const x = a.x, y = a.y; P.swing = .25; P.actT = 0; let n = 0; floater(x, y, '덫', '#d8d0c0', 12, 20); later(.1, () => drDust(x, y, 3, '140,122,98', .4));
  pfx({ x, y, dur: 14, upd: (e) => { if (e.sprung) return e.t > e.sprung + .6; for (const m of monsters) if (m.alive && dxy(x, y, m.x, m.y) < .7 + m.def.r * .5) { e.sprung = e.t; for (const v of monsters) if (v.alive && dxy(x, y, v.x, v.y) < 1.4 + v.def.r * .5 && n++ < 4) { dmgMonster(v, P.power * 1.4, { color: '#e8d8c0' }); applyO(v, { stun: 2.2, burn: P.power * .35 }); drBlood(v, .6); } drDust(x, y, 6, '140,122,98', .8);
        for (let i = 0; i < 6; i++) { const an = rnd() * TAU; particle({ x, y, z: 6, vx: Math.cos(an) * 2.5, vy: Math.sin(an) * 1.5, vz: 40 + rnd() * 60, grav: 300, life: .25, size: 1.4, color: '#e8e4dc', glow: true }); } shake(3); stopFrame(.04); break; } return e.t >= e.dur; },
    draw: (c, q) => { const X = isoX(q.x, q.y), Y = isoY(q.x, q.y), shut = q.sprung ? Math.min(1, (q.t - q.sprung) / .08) : 0, al = q.t > q.dur - .5 ? (q.dur - q.t) / .5 : 1; c.save(); c.globalAlpha *= al; c.fillStyle = 'rgba(30,26,22,.45)'; c.beginPath(); c.ellipse(X, Y, 17, 8, 0, 0, TAU); c.fill();
      c.strokeStyle = '#6e6a64'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, Y, 14, 6.5, 0, 0, TAU); c.stroke(); c.fillStyle = '#9a958c';
      for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, r0 = 14, r1 = 14 - 7 * (1 - shut * .9), px = X + Math.cos(an) * r0, py = Y + Math.sin(an) * r0 * .46, qx = X + Math.cos(an) * r1, qy = Y + Math.sin(an) * r1 * .46 - 3 * (1 - shut); c.beginPath(); c.moveTo(px - 1.6, py); c.lineTo(qx, qy); c.lineTo(px + 1.6, py); c.fill(); }
      c.restore(); } }); }
// 바인딩 샷: an arrow trailing weighted cords lands among them; the cords whip round every leg nearby and bind them
function arBind(a) { const x = a.x, y = a.y; P.swing = .25; P.actT = 0; arLoose(a.dx, a.dy);
  arLob(P.x, P.y, x, y, .32, { h: 60 }, () => { drDust(x, y, 4, '140,122,98', .6); const caught = monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < 1.7 + m.def.r * .5);
    for (const m of caught) { dmgMonster(m, P.power * 1.2, { color: '#e8d8c0' }); applyO(m, { stun: 2 }); }
    pfx({ x, y, dur: 2, mons: caught, top: (c, e) => { const al = Math.min(1, e.t * 8, (e.dur - e.t) * 3); for (const m of e.mons) { if (!m.alive) continue; const X = isoX(m.x, m.y), Y = isoY(m.x, m.y), R = 8 + m.def.r * 10, w = Math.min(1, e.t / .18);
        for (let i = 0; i < 3; i++) { const yy = Y - m.def.h * (.15 + i * .14); c.strokeStyle = `rgba(52,38,22,${al})`; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, yy, R, R * .38, 0, 0, TAU * w); c.stroke(); c.strokeStyle = `rgba(165,132,88,${al})`; c.lineWidth = 1.1; c.stroke(); } } } }); }); }
// one explosion where a fire arrow lands: fire and smoke, flung earth, a scorch mark
function arBoom(x, y, R, mult, sc = 1) { for (const m of monsters) if (m.alive && dxy(x, y, m.x, m.y) < R + m.def.r * .5) { dmgMonster(m, P.power * mult, { color: '#ffb070' }); applyO(m, { knock: 2, kx: x, ky: y, burn: P.power * .25 }); }
  drFx('gn_blast', x, y, { z: 20, size: 200 * sc }); drFx('fx63_3', x, y, { z: 0, size: 150 * sc, alpha: .8 }); mgSmoke(x, y, 20, Math.round(7 * sc), '62,56,52'); drRocks(x, y, Math.round(9 * sc), 3, 160); drDust(x, y, Math.round(6 * sc), '120,104,86', 1.2); drMark(x, y, .45 * sc, 6);
  if (sc > 1) drDustWave(x, y, R + .4, '150,130,104', .8); flash(.1 * sc, '255,190,120'); shake(5 * sc); stopFrame(.05); }
// 폭발 화살: a burning arrow lobbed onto the spot, trailing smoke; a blast of fire, smoke and flung earth, a scorch left behind
function arBlast(a) { const x = a.x, y = a.y; P.swing = .3; P.actT = 0; arLoose(a.dx, a.dy); setFace(x - P.x, y - P.y);
  arLob(P.x, P.y, x, y, .45, { el: 'fire', h: 110, k: 1.2 }, () => arBoom(x, y, 1.8, 2.6, 1)); }
// 팬 애로우: she draws and looses three times in quick succession, each draw a fan of seven arrows and a puff of air off the string
function arFan(a) { const per = .3, rel = .6; setFace(a.dx, a.dy); P.swing = 0; P.arMoving = time + per * 3; P.arPose = { kind: 'rapid', t0: time, dur: per * 3, n: 3 };
  for (let k = 0; k < 3; k++) later(k * per + per * rel, () => { arLoose(a.dx, a.dy, 1.2); for (const [dx, dy] of dirs(a, 7, .14)) arArrow(P.x, P.y, dx, dy, { dmg: P.power * .8, life: .5 }); }); }
// 독 화살 비: arrows shot high come down over the spot; each one thuds into the earth and stays there, and a low green haze gathers
function arPoison(a) { const X0 = a.x, Y0 = a.y, R = 2.4; P.swing = .25; P.actT = 0; arLoose(a.dx, a.dy);
  const e = pfx({ x: X0, y: Y0, dur: 2.6, falls: [], stuck: [], sp: 0, tick: .45, upd: (e, dt) => {
      if (e.t < 1.9) { e.sp -= dt; while (e.sp <= 0) { e.sp += .045; const an = rnd() * TAU, r = Math.sqrt(rnd()) * R; e.falls.push({ x: X0 + Math.cos(an) * r, y: Y0 + Math.sin(an) * r, t: 0, d: .22 + rnd() * .1, ox: 26 + rnd() * 10 }); } }
      for (const f of e.falls) { f.t += dt; if (f.t >= f.d && !f.done) { f.done = 1; e.stuck.push({ x: f.x, y: f.y, t: e.t, tilt: (rnd() - .5) * .5 }); mgPuff({ x: f.x, y: f.y, z: 2, vz: 8, life: .5, size: 5, grow: 1.3, col: '140,124,100', a: .24 }); if (rnd() < .35) mgPuff({ x: f.x, y: f.y, z: 4, vx: (rnd() - .5) * .4, vy: (rnd() - .5) * .4, vz: 3, life: 1.6, size: 12, grow: 1.7, col: '108,150,66', a: .15 }); } }
      e.falls = e.falls.filter(f => !f.done);
      if (e.t < 2) { e.tick -= dt; if (e.tick <= 0) { e.tick = .3; pfxRun(e, () => { for (const m of monsters) if (m.alive && dxy(X0, Y0, m.x, m.y) < R + m.def.r * .5) { dmgMonster(m, P.power * .6 * e.m, { color: '#a8e070' }); applyO(m, { burn: P.power * .3 }); m.arPois = time + 4; } }); } }
      return e.t >= e.dur; },
    draw: (c, e) => { const fade = Math.min(1, (e.dur - e.t) / .5); for (const s of e.stuck) { const X = isoX(s.x, s.y), Y = isoY(s.x, s.y); c.globalAlpha = fade; c.strokeStyle = '#33230f'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + s.tilt * 10 + 4, Y - 12); c.stroke(); c.fillStyle = '#6f8f48'; c.beginPath(); c.moveTo(X + s.tilt * 10 + 4, Y - 12); c.lineTo(X + s.tilt * 10 + 1, Y - 9); c.lineTo(X + s.tilt * 10 + 7, Y - 9); c.fill(); } c.globalAlpha = 1; },
    top: (c, e) => { for (const f of e.falls) { const k = f.t / f.d, X = isoX(f.x, f.y) + f.ox * (1 - k), Y = isoY(f.x, f.y) - 220 * (1 - k); arPaint(c, X, Y, -.12, .99, { el: 'poison', k: 1, streak: 40, sa: .22 }); } } }); }
// 회전 사격: she spins on her heel: twelve arrows outward and a ring of dust kicked off the ground
function arSpin() { P.swing = .25; P.actT = 0; later(.1, () => { for (let k = 0; k < 12; k++) { const an = k * TAU / 12; arArrow(P.x, P.y, Math.cos(an), Math.sin(an), { dmg: P.power * 1, spd: 13, life: .6 }); } drDustWave(P.x, P.y, 1.1, '160,142,116', .5); arSkid(P.x, P.y, 4); }); }
// 스타 폴 애로우: arrows of starlight rain on a wide field for two seconds; each strikes with a white flash, a little crater of dust
function arStar(a) { const X0 = a.x, Y0 = a.y, R = 3.6; P.swing = .3; P.actT = 0; flash(.06, '230,236,255');
  pfx({ x: X0, y: Y0, dur: 2.4, falls: [], hits: [], sp: 0, tick: .2, upd: (e, dt) => {
      if (e.t < 2) { e.sp -= dt; while (e.sp <= 0) { e.sp += .07; const an = rnd() * TAU, r = Math.sqrt(rnd()) * R; e.falls.push({ x: X0 + Math.cos(an) * r, y: Y0 + Math.sin(an) * r, t: 0, d: .2, ox: 50 }); } e.tick -= dt; if (e.tick <= 0) { e.tick = .2; pfxRun(e, () => { for (const m of monsters) if (m.alive && dxy(X0, Y0, m.x, m.y) < R + m.def.r * .5) dmgMonster(m, P.power * 1.1 * e.m, { color: '#e8eeff' }); }); } }
      for (const f of e.falls) { f.t += dt; if (f.t >= f.d && !f.done) { f.done = 1; e.hits.push({ x: f.x, y: f.y, t: e.t }); drFx('iq_impact', f.x, f.y, { size: 60, cap: 14, alpha: .7 }); mgPuff({ x: f.x, y: f.y, z: 3, vz: 12, life: .6, size: 7, grow: 1.5, col: '170,160,150', a: .26 }); if (rnd() < .4) shake(1.5); } }
      e.falls = e.falls.filter(f => !f.done); e.hits = e.hits.filter(h => e.t - h.t < .35); return e.t >= e.dur; },
    top: (c, e) => { c.globalCompositeOperation = 'lighter'; for (const h of e.hits) { const k = (e.t - h.t) / .35, X = isoX(h.x, h.y), Y = isoY(h.x, h.y); rgGlow(c, X, Y - 6, 26 * (1 + k), '225,232,255', .7 * (1 - k)); rgGlow(c, X, Y - 4, 9, '255,255,255', .9 * (1 - k)); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      for (const f of e.falls) { const k = f.t / f.d, X = isoX(f.x, f.y) + f.ox * (1 - k), Y = isoY(f.x, f.y) - 260 * (1 - k); arPaint(c, X, Y, -.19, .98, { el: 'light', k: 1.1, streak: 70, sa: .5, sw: 2.4 }); } } }); }
// 빙결 화살: an arrow of ice that goes through them, frost misting behind it; each one hit is rimed and slowed
function arIce(a) { const [dx, dy] = arAim(a); P.swing = .25; P.actT = 0; arLoose(dx, dy); later(.1, () => arArrow(P.x, P.y, dx, dy, { dmg: P.power * 2.2, chill: 3, pierce: 1, spd: 16, life: .75, arE: 'ice', big: 1.15 })); }
// 번개 화살: an arrow charged with lightning; from the first enemy it hits, jagged bolts leap on to four more
function arChain(a) { let t = nearestMon(a.x, a.y, 3.5) || nearestMon(P.x, P.y, 7); if (!t) { floater(P.x, P.y, '대상이 없습니다', '#c8c8d8', 13, 64); return false; }
  P.swing = .25; P.actT = 0; const [dx, dy] = arAim({ dx: t.x - P.x, dy: t.y - P.y }); arLoose(dx, dy); const x0 = P.x, y0 = P.y, fly = Math.max(.08, dxy(P.x, P.y, t.x, t.y) / 30), [sx, sy] = arSD(dx, dy);
  pfx({ x: x0, y: y0, dur: fly, top: (c, e) => { const k = Math.min(1, e.t / fly); arPaint(c, isoX(x0 + (t.x - x0) * k, y0 + (t.y - y0) * k), isoY(x0 + (t.x - x0) * k, y0 + (t.y - y0) * k) - 34 + (34 - t.def.h * .5) * k, sx, sy, { el: 'bolt', k: 1.15 }); } });
  later(fly, () => { if (!t.alive) return; const hit = new Set(), pts = [];
    for (let k = 0; k < 5 && t; k++) { hit.add(t); pts.push({ x: t.x, y: t.y, z: t.def.h * .5 }); dmgMonster(t, P.power * 1.5, { color: '#cfe0ff' }); drFx('mc_spark', t.x, t.y, { z: t.def.h * .5, size: 80, alpha: .85 }); t = nearestMon(t.x, t.y, 3.6, hit); }
    flash(.08, '200,215,255'); shake(3);
    pfx({ x: pts[0].x, y: pts[0].y, dur: .32, pts, top: (c, e) => { const S = e.pts.map(p => [isoX(p.x, p.y), isoY(p.x, p.y) - p.z]); if (S.length < 2) { const [X, Y] = S[0]; arBoltPath(c, [[X, Y - 70], [X, Y]], 1 - e.t / e.dur, Math.floor(e.t / .03)); return; } arBoltPath(c, S, 1 - e.t / e.dur, Math.floor(e.t / .03)); } }); }); }
// 피어싱 샷: one heavy arrow straight through the whole line
function arPierce(a) { const [dx, dy] = arAim(a); P.swing = .25; P.actT = 0; arLoose(dx, dy, 1.2); later(.13, () => { lineHit(P.x, P.y, dx, dy, 9, .55, 2.4, { color: '#e8f0d0' }); arHeavy(P.x, P.y, dx, dy, 9, { big: 1.25, w: 4, spd: 48 }); }); }
// 천공의 화살: light gathers on the arrowhead, then a blazing arrow splits the air down the line, scorching a path behind it
function arSky(a) { const [dx, dy] = arAim(a); P.swing = .25; P.actT = 0; P.arMoving = time + .45; setFace(dx, dy);
  pfx({ x: P.x, y: P.y, dur: .32, top: (c, e) => { c.globalCompositeOperation = 'lighter'; const k = e.t / e.dur, X = isoX(P.x + dx * .6, P.y + dy * .6), Y = isoY(P.x + dx * .6, P.y + dy * .6) - 34; rgGlow(c, X, Y, 10 + 22 * k, '255,236,180', .5 + .4 * k); rgGlow(c, X, Y, 5 + 6 * k, '255,255,255', .9); c.globalAlpha = 1; } });
  later(.32, () => { const x0 = P.x, y0 = P.y; lineHit(x0, y0, dx, dy, 10, .7, 3.6, { color: '#fff0c0' }); arHeavy(x0, y0, dx, dy, 10, { el: 'light', big: 1.9, w: 10, spd: 60 }); flash(.14, '255,240,200'); shake(5); stopFrame(.05);
    for (let s = .6; s < 10; s += .7) later(s / 60, () => drDust(x0 + dx * s, y0 + dy * s, 1, '170,156,130', .5));
    pfx({ x: x0, y: y0, dur: 1.2, ground: 1, draw: (c, e) => { const a2 = Math.min(1, e.t * 8) * (1 - e.t / e.dur); c.globalCompositeOperation = 'lighter'; for (let s = .4; s < 10; s += .45) rgGlow(c, isoX(x0 + dx * s, y0 + dy * s), isoY(x0 + dx * s, y0 + dy * s), 14, '255,220,150', .32 * a2); c.globalAlpha = 1; } }); }); }
// 이글 아이: the archer narrows her eyes: a glint at the eye, the air around her stills, a hawk cries above
function arEagle() { P.eagle = 8; floater(P.x, P.y, '이글 아이', '#ffe08a', 16, 78);
  pfx({ x: P.x, y: P.y, dur: .7, top: (c, e) => { const k = e.t / e.dur, X = isoX(P.x, P.y) + (P.fdx - P.fdy) * 4, Y = isoY(P.x, P.y) - 52; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,236,180,${(1 - k) * .9})`; c.lineWidth = 1.2; const L = 4 + 16 * Math.sin(Math.min(1, k * 2) * Math.PI);
    c.beginPath(); c.moveTo(X - L, Y); c.lineTo(X + L, Y); c.moveTo(X, Y - L * .6); c.lineTo(X, Y + L * .6); c.stroke(); rgGlow(c, X, Y, 6, '255,245,210', 1 - k); c.globalAlpha = 1; } });
  for (let i = 0; i < 8; i++) { const an = i * TAU / 8; mgPuff({ x: P.x + Math.cos(an) * 1.3, y: P.y + Math.sin(an) * 1.3, z: 4, vx: -Math.cos(an) * 1.4, vy: -Math.sin(an) * 1.4, vz: 2, life: .5, size: 6, grow: .8, col: '200,190,170', a: .2 }); } }
// 명궁의 호흡: stand still and breathe: slow puffs of breath at the mouth, the dust settling round her feet
function arBreath() { const g = Math.round(P.maxmp * .3); P.target = null; P.moveTo = null; P.arMoving = time + 1;
  for (let i = 0; i < 4; i++) later(.2 + i * .22, () => { if (!P.alive) return; P.mp = Math.min(P.maxmp, P.mp + g / 4); mgPuff({ x: P.x + P.fdx * .3, y: P.y + P.fdy * .3, z: 50, vx: P.fdx * .5, vy: P.fdy * .5, vz: 6, life: .9, size: 5, grow: 1.8, col: '236,242,248', a: .22 });
    for (let k = 0; k < 3; k++) { const an = rnd() * TAU; mgPuff({ x: P.x + Math.cos(an) * 1.1, y: P.y + Math.sin(an) * 1.1, z: 18, vx: -Math.cos(an) * .8, vy: -Math.sin(an) * .8, vz: -6, life: .7, size: 6, grow: .6, col: '190,214,236', a: .14 }); } });
  later(1, () => floater(P.x, P.y, '정신력 +' + g, '#8fd0ff', 14, 80)); }
// 바람 읽기: a turn of wind runs round her, leaves caught in it
function arWindRead() { pfx({ x: P.x, y: P.y, dur: 1.1, top: (c, e) => { const a = Math.min(1, e.t * 5, (e.dur - e.t) * 3); arWind(c, isoX(P.x, P.y), isoY(P.x, P.y), e.t, 6, .5 * a, 30); } });
  if (typeof drLeaf === 'function') for (let i = 0; i < 6; i++) later(i * .08, () => { const an = rnd() * TAU; drLeaf(P.x + Math.cos(an) * .9, P.y + Math.sin(an) * .9, 20 + rnd() * 20, -Math.sin(an) * 2.4, Math.cos(an) * 2.4, 20, 1); }); }

function archerRework() {
  const F = CLASSES.lance.forms[1], S = F.s, by = {}, IC = {};
  for (let i = 0; i < S.length; i++) { by[S[i].name] = S[i]; IC[S[i].name] = ICONS[`lance:1:${i}`]; }
  const cp = (n, extra) => Object.assign({}, by[n] || {}, { ic: n }, extra || {});
  const wind = by['바람 읽기'] && by['바람 읽기'].fn;
  const D = [
    // 속사
    Object.assign(cp('퀵 샷'), { fn: arQuick }),
    { name: '차지 샷', g: '張', mp: 12, cd: 5, desc: '시위를 끝까지 당겼다가(0.55초) 쏘는 강한 한 발. 일직선 9칸의 모든 적을 꿰뚫어 380% 피해와 밀쳐내기', fn: arCharge, ic: '파워 샷' },
    { name: '멀티 샷', g: '多', mp: 10, cd: 4, desc: '한 번 시위를 당겨 화살 다섯 발을 나란히 쏩니다. 다섯 발이 한 줄로 곧게 날아가 맞은 적마다 각 110% 피해', fn: arMulti, ic: '피어싱 샷' },
    cp('더블 샷'),
    // 기동
    { name: '백스텝 샷', g: '退', mp: 10, cd: 6, desc: '뒤로 뛰어오르며 쫓아오는 적에게 폭발 화살을 쏘고(반경 1.6칸 200%), 뒤공중돌기로 2.8칸 뒤에 착지. 뛰는 동안 피해를 받지 않음', fn: arBackstep, ic: '사냥꾼의 발걸음' },
    { name: '덤블링', g: '轉', mp: 6, cd: 5, desc: '조준한 방향으로 3칸 구르며 잠깐 피함. 구른 뒤 2초 동안 공격력 +60%', fn: arRoll, ic: '바람의 가호' },
    { name: '그래플 애로우', g: '鉤', mp: 12, cd: 8, rng: 6, desc: '몸을 팽이처럼 돌리며 앞으로 4칸 미끄러져 나가고, 회오리바람으로 주변과 지나는 길의 적(최대 8)을 휘감아 함께 끌고 가 앞쪽 한곳에 모음(80% 피해, 1.2초 기절). 미끄러짐이 끝나면 한쪽 무릎을 꿇고 모인 적에게 폭발 화살(반경 2.2칸 300%). 도는 동안 피해를 받지 않음', fn: arGrapple, ic: '애로우 볼리' },
    { name: '질풍 질주', g: '疾', mp: 16, cd: 14, desc: '옆돌기로 앞으로 5칸을 나아가며(도는 동안 피해를 받지 않음) 지나간 길에 잔상을 남기고, 주변 6칸의 적들에게 0.1초마다 화살 2발씩 퍼부음(각 70%)', fn: arGale, ic: '집중 사격' },
    // 사냥
    { name: '사냥꾼의 표식', g: '標', mp: 8, cd: 8, rng: 7, desc: '적 하나에 표식을 새겨 10초 동안 받는 피해 30% 증가. 표식된 적을 잡으면 정신력 15% 회복', fn: arMark, ic: '매의 눈' },
    { name: '올가미 덫', g: '罠', mp: 10, cd: 9, rng: 6, desc: '조준 지점에 덫을 놓음(14초). 밟으면 주변 1.4칸의 적 최대 4마리가 140% 피해와 2.2초 묶임, 출혈', fn: arSnare, ic: '명궁의 집중' },
    Object.assign(cp('바인딩 샷'), { desc: '밧줄 달린 화살을 조준 지점에 쏘아, 1.7칸 안의 적들의 다리를 묶어 120% 피해와 2초 기절', fn: arBind }),
    Object.assign(cp('폭발 화살'), { desc: '불붙은 화살을 조준 지점에 떨어뜨려 반경 1.8칸 260% 폭발과 화상', fn: arBlast }),
    // 광역
    Object.assign(cp('팬 애로우'), { desc: '부채꼴로 화살 일곱 발을 세 번 연달아 쏘아 화살마다 80% 피해', fn: arFan }),
    Object.assign(cp('독 화살 비'), { desc: '조준 지점에 독 묻은 화살을 퍼부어 연속 60% 피해와 중독(지속 피해)', fn: arPoison }),
    Object.assign(cp('회전 사격'), { fn: arSpin }),
    Object.assign(cp('스타 폴 애로우'), { fn: arStar }),
    // 원소
    Object.assign(cp('빙결 화살'), { fn: arIce }),
    { name: '번개 화살', g: '雷', mp: 18, cd: 8, rng: 7, desc: '번개를 머금은 화살이 맞은 적에서 주변 적 넷에게 차례로 튐(각 150%)', fn: arChain, ic: '부채 사격' },
    Object.assign(cp('피어싱 샷'), { fn: arPierce }),
    Object.assign(cp('천공의 화살'), { fn: arSky }),
    // 버프
    Object.assign(cp('이글 아이'), { fn: arEagle }),
    Object.assign(cp('바람 읽기'), { desc: '10초 동안 공격 속도 +22%, 1초마다 정신력 2% 회복 (레벨이 오를수록 더 강해짐)', fn: (a, lv) => { arWindRead(); const r = wind ? wind(a, lv) : undefined; for (let i = 1; i <= 10; i++) later(i, () => { if (P.alive) P.mp = Math.min(P.maxmp, P.mp + P.maxmp * .02); }); return r; } }),
    { name: '명궁의 호흡', g: '息', mp: 0, cd: 28, desc: '1초 동안 멈춰 숨을 고르며 정신력 30% 회복', fn: arBreath, ic: '바람 읽기' },
    Object.assign(cp('멀티 샷'), { name: '연발 본능' })
  ];
  for (let i = 0; i < 24; i++) { const o = D[i], s = S[i] || (S[i] = {}); const ic = IC[o.ic]; delete o.ic; for (const k of Object.keys(s)) delete s[k];
    Object.assign(s, { cd: 0 }, o); delete s.req; delete s.pre; if (ic != null) ICONS[`lance:1:${i}`] = ic; }
  S.length = 24;
  const LINES = [['속사', '#f4f8e0', [0, 1, 2, 3]], ['기동', '#cfefff', [4, 5, 6, 7]], ['사냥', '#ffcf7a', [8, 9, 10, 11]], ['광역', '#c8f0a0', [12, 13, 14, 15]], ['원소', '#bfe8ff', [16, 17, 18, 19]], ['버프', '#ffd890', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  try { SK_LINES.lance[1] = LINES; const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.lance[1] = o; } catch (_) { }
  // a quick move can't be cut short by walking
  // the old skill points come back once
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.ar2 = P.ar2 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments);
    P.ar2 = save ? (save.ar2 || 0) : 1;
    if (P.cls === 'lance' && P.ar2 < 1) { let n = 0; for (const k in P.skills) if (k.startsWith('1:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      P.skills['1:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1);
      if (P.bars && P.bars[1]) P.bars[1] = P.bars[1].map(() => null); if (P.atk && P.atk[1]) P.atk[1] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('1:')) delete P.tog[k];
      setTimeout(() => toast('궁수 스킬이 속사·기동·사냥·광역·원소·버프 24개로 바뀌어 궁수 스킬 포인트를 모두 돌려받았어요', 'gold'), 2200); }
    P.ar2 = 1; return r; };
  // the archer's hits land as splinters, dust and blood instead of a painted star
  const FX0 = fx; fx = function (key, x, y, o = {}) { if (key === 'fx_hit' && FXC && arIsMe()) { arHitPuff(x, y, o.z || 20, (o.size || 0) > 60); return; } return FX0.apply(this, arguments); };
  // a hit taken in the middle of a roll is dodged
  const HP0 = hurtPlayer; hurtPlayer = function (amt, src) { if (P && P.arInv > time) { floater(P.x, P.y, '회피', '#f4f8e0', 12, 70); return 0; } return HP0.apply(this, arguments); };
}
