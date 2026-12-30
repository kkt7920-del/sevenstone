/* ===== 스피릿 (gun form 1): 3D shotgun sheets and the 24 skills settled with 규디
   산탄 사격 · 속성탄 · 폭탄 · 지원 포격 · 토글 · 버프, four each.
   SGM holds, for each sheet frame, the shotgun muzzle (position and barrel direction) and the left hand,
   taken from the 3D animation. Same model space as the ranger: +z forward, +y up, right hand on -x, 1 unit = figure height. ===== */
const SGM = __SGM__;
const SGQ = { KT: (68 / SGM.qh) / 45.25, KZ: Math.cos(Math.PI / 6) * 68 / SGM.qh };
const SGK = 'char_gun_1_';
function sgDir(fdx, fdy) { const j = ((Math.round(Math.atan2((fdx + fdy) * .5, fdx - fdy) / (Math.PI / 4)) % 8) + 8) % 8, ph = (j - 1) * Math.PI / 4; return { j, fx: Math.cos(ph), fy: Math.sin(ph), an: SGM.anc[RGQ.LUDO.indexOf(DIR8N[j])] }; }
function sgPt(e, D, mx, my, mz) { const lx = mx - D.an[0], lz = mz - D.an[1], rx = -D.fy, ry = D.fx; return { x: e.x + SGQ.KT * (D.fx * lz - rx * lx), y: e.y + SGQ.KT * (D.fy * lz - ry * lx), z: (my - SGM.yg) * SGQ.KZ + (e.z || 0) }; }
function sgRow(act, fr) { const L = SGM.act[act]; return L ? L[clamp(fr | 0, 0, L.length - 1)] : null; }
// the shotgun muzzle on one frame: where it is, which way the barrel points on the ground and on screen
function sgMuz(e, act, fr) {
  const d = sgRow(act, fr); if (!d) return null; const D = sgDir(e.fdx, e.fdy);
  const p = sgPt(e, D, d[0], d[1], d[2]), q = sgPt(e, D, d[0] + d[3] * .12, d[1] + d[4] * .12, d[2] + d[5] * .12);
  const gx = q.x - p.x, gy = q.y - p.y, h = Math.hypot(gx, gy), sx = (gx - gy) * HW, sy = (gx + gy) * HH - (q.z - p.z), sl = Math.hypot(sx, sy) || 1;
  // the sheet only has eight facings: turn the barrel by the same amount the real aim differs from the drawn facing
  const off = Math.atan2(e.fdy, e.fdx) - Math.atan2(D.fy, D.fx), c = Math.cos(off), s = Math.sin(off), ux = h ? gx / h : D.fx, uy = h ? gy / h : D.fy;
  return { x: p.x, y: p.y, z: p.z, gx: ux * c - uy * s, gy: ux * s + uy * c, h: h / (.12 * SGQ.KT), up: d[4], sa: Math.atan2(sy / sl, sx / sl) };
}
// the left hand (grenades, the barrel, the radio, the snap)
function sgHand(e, act, fr) { const d = sgRow(act, fr); if (!d) return { x: e.x, y: e.y, z: 30 }; return sgPt(e, sgDir(e.fdx, e.fdy), d[6], d[7], d[8]); }
function sgFr(act, t) { const k = SGK + act + '_SE', n = A8[k] ? A8[k].n : (SGM.act[act] || []).length || 20; return Math.min(n - 1, Math.floor(t / skDur(k) * n)); }
const sgFT = (act, f) => { const k = SGK + act + '_SE', n = A8[k] ? A8[k].n : (SGM.act[act] || []).length || 20; return skDur(k) * f / n; };

const SGR = {
  on: () => !!P && P.cls === 'gun' && P.form === 1,
  lv: (lv, b, u) => b + u * ((lv || 1) - 1),
  tog: k => !!(P && P.cls === 'gun' && P.form === 1 && togOn(k)),
  rot: (dx, dy, an) => { const c = Math.cos(an), s = Math.sin(an); return [dx * c - dy * s, dx * s + dy * c]; },
  near: (x, y, r, n) => monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < r).sort((p, q) => dxy(x, y, p.x, p.y) - dxy(x, y, q.x, q.y)).slice(0, n || 99)
};
const SG_LOCK = /^(lunge|spray|throw|jump|keg|radio|snap|reload)$/;
const SGE = { x: 0, y: 0, z: 0, fdx: 1, fdy: 0 };
const sgMe = () => { SGE.x = P.x; SGE.y = P.y; SGE.z = P.z || 0; SGE.fdx = P.fdx; SGE.fdy = P.fdy; return SGE; };
// play one of the spirit's sheets now: the pose runs its full length
function sgMo(act) { if (!P.alive || !SGR.on()) return; P.skT = 0; P.skA = act; if (!A8[SGK + act + '_SE']) a8Want(SGK + act + '_'); }
// a skill's shots and blows, keyed to the frames of its sheet: each fires when the drawn pose reaches it (and all of them if the pose is cut short)
function sgPlan(act, ev) { sgFlush(); P.sgPl = { act, ev: ev.map(([f, fn]) => ({ f, fn })), m: SKM }; }
function sgFlush() { const pl = P.sgPl; if (!pl) return; P.sgPl = null; for (const ev of pl.ev) if (!ev.done) { ev.done = 1; const s0 = SKM; SKM = pl.m; try { ev.fn(ev.f, true); } finally { SKM = s0; } } }
// a glide along the floor (blast jump, barrel backflip, the dash): fast at first, then it bleeds off
function sgGlide(dx, dy, len, dur, delay) { P.sgGl = { dx, dy, len, dur, t: -(delay || 0), done: 0 }; P.target = null; P.moveTo = null; }

/* ----- drawing helpers ----- */
const sgGlow = (c, x, y, r, rgb, a) => rgGlow(c, x, y, r, rgb, a);
const sgS = (x, y, z) => [isoX(x, y), isoY(x, y) - (z || 0)];
// a box standing on the floor, turned by ang (trucks, crates): only the faces turned toward the camera are drawn
function sgBox(c, x, y, ang, L, W, z0, z1, top, sA, sB, al) {
  const ca = Math.cos(ang), sa = Math.sin(ang), C = [[L / 2, W / 2], [L / 2, -W / 2], [-L / 2, -W / 2], [-L / 2, W / 2]].map(([u, v]) => [x + u * ca - v * sa, y + u * sa + v * ca]);
  c.globalAlpha = al ?? 1;
  for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; if ((a[0] + b[0]) / 2 - x + (a[1] + b[1]) / 2 - y <= 0) continue;
    const p = [sgS(a[0], a[1], z0), sgS(b[0], b[1], z0), sgS(b[0], b[1], z1), sgS(a[0], a[1], z1)]; c.fillStyle = i % 2 ? sA : sB; c.beginPath(); c.moveTo(...p[0]); for (const q of p.slice(1)) c.lineTo(...q); c.closePath(); c.fill(); }
  c.fillStyle = top; c.beginPath(); c.moveTo(...sgS(C[0][0], C[0][1], z1)); for (const q of C.slice(1)) c.lineTo(...sgS(q[0], q[1], z1)); c.closePath(); c.fill(); c.globalAlpha = 1;
}
// a flat shape lying on the floor (the jet and helicopter shadows): pts in local units, u forward
function sgFlat(c, x, y, ang, pts, sc, fill) { const ca = Math.cos(ang), sa = Math.sin(ang); c.fillStyle = fill; c.beginPath(); pts.forEach(([u, v], i) => { const wx = x + (u * ca - v * sa) * sc, wy = y + (u * sa + v * ca) * sc; i ? c.lineTo(isoX(wx, wy), isoY(wx, wy)) : c.moveTo(isoX(wx, wy), isoY(wx, wy)); }); c.closePath(); c.fill(); }
function sgFlame(c, X, Y, r, a, hot) { if (a <= 0) return; const g = c.createRadialGradient(X, Y + r * .3, 0, X, Y, r); g.addColorStop(0, `rgba(255,${hot ? 250 : 220},${hot ? 200 : 120},${a})`); g.addColorStop(.45, `rgba(255,${hot ? 160 : 120},40,${a * .8})`); g.addColorStop(1, 'rgba(200,40,10,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, r * .62, r, 0, 0, TAU); c.fill(); }

/* ----- shotgun rounds ----- */
function sgShot(x, y, z, dx, dy, mult, o = {}) {
  const l = Math.hypot(dx, dy) || 1, spd = o.spd || 24;
  const p = { x, y, ox: x, oy: y, z, vx: dx / l * spd, vy: dy / l * spd, spd, life: o.life || .2, dmg: P.power * mult, sg: 1, kind: 'pellet', color: o.color || '#ffd9a0', m: o.m ?? SKM, hs: new Set(),
    knock: o.knock || 0, stun: o.stun || 0, pierce: !!o.pierce, basic: o.basic ? 1 : 0, ammo: o.ammo || null, slug: o.slug ? 1 : 0, burn: o.burn || 0, blast: o.blast || 0, vis: mult <= 0 ? 1 : 0 };
  projs.push(p); return p;
}
// does the bullet's path since the last tick (or, on its first tick, from a little behind the muzzle) pass within R of the monster?
function shotSeg(p, m, R) {
  const l = Math.hypot(p.vx, p.vy) || 1, ax = p.lx ?? p.x - p.vx / l * .7, ay = p.ly ?? p.y - p.vy / l * .7, bx = p.x - ax, by = p.y - ay, L2 = bx * bx + by * by;
  const t = L2 ? clamp(((m.x - ax) * bx + (m.y - ay) * by) / L2, 0, 1) : 1; return Math.hypot(ax + bx * t - m.x, ay + by * t - m.y) <= R;
}
function sgTickShots(dt) {
  for (const p of projs) {
    if (!p.sg || p.life <= 0) continue;
    if (p.slug && rnd() < .6) particle({ x: p.x, y: p.y, z: p.z, life: .4, size: 2.5, color: 'rgba(200,196,188,.35)', grav: -15, vx: 0, vy: 0, vz: 5 });
    for (const o of P.sgObj || []) if (o.armed && !o.gone && shotSeg(p, o, o.hr)) { sgDetonate(o); if (!p.pierce) p.life = 0; }
    if (p.life <= 0 || p.vis) continue;
    for (const m of monsters) {
      if (!m.alive || p.hs.has(m) || !shotSeg(p, m, m.def.r + .3)) continue;
      p.hs.add(m); sgHitShot(p, m);
      if (!p.pierce) { p.life = 0; break; }
    }
  }
}
function sgHitShot(p, m) {
  SKM = p.m || 1; BASIC = p.basic;
  try { dmgMonster(m, p.dmg, { color: p.color, nofx: true }); } finally { SKM = 1; BASIC = 0; }
  if (!m.alive) { rgImpact(m, p.vx, p.vy, p.slug); return; }
  if (p.knock && !m.def.boss) applyO(m, { knock: p.knock, kx: p.x - p.vx * .05, ky: p.y - p.vy * .05 });
  if (p.stun) m.stun = Math.max(m.stun || 0, p.stun);
  const inc = p.burn || (SGR.tog('sgInc') ? P.power * SGR.lv(skLv(1, 16), .22, .02) : 0); if (inc) { const s0 = SKM; SKM = p.m || 1; applyO(m, { burn: inc }); SKM = s0; }
  rgImpact(m, p.vx, p.vy, p.slug);
  if (p.ammo === 'frost') { m.chill = Math.max(m.chill || 0, 2); m.sgFz = (m.sgFz || 0) + 1; particle({ x: m.x, y: m.y, z: m.def.h * .6, vx: 0, vy: 0, vz: 10, grav: 0, life: .5, size: 4, color: 'rgba(190,235,255,.8)', glow: true });
    if (m.sgFz >= 6) { m.sgFz = 0; m.stun = Math.max(m.stun || 0, m.def.boss ? .5 : 1.3); fx('fx_ice', m.x, m.y, { z: m.def.h * .4, size: 110, cap: 8 }); sgIce(m); floater(m.x, m.y, '빙결', '#bfe8ff', 14, m.def.h + 14); } }
  if (p.blast) { const s0 = SKM; SKM = p.m || 1; try { sgBoom(m.x, m.y, 1.3, p.blast, { small: 1 }); } finally { SKM = s0; } }
}
// an ice shell hugging a frozen enemy for the length of the freeze
function sgIce(m) { pfx({ x: m.x, y: m.y, dur: 1.3, m0: m, upd: e => { if (e.m0.alive) { e.x = e.m0.x; e.y = e.m0.y; } return e.t >= e.dur || !e.m0.alive; },
  draw: (c, q) => { const [X, Y] = sgS(q.x, q.y), h = q.m0.def.h, a = Math.min(1, (q.dur - q.t) / .3) * .75; c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y - h * .5, h * .7, '150,210,255', .35 * a); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
    c.fillStyle = 'rgba(200,235,255,.45)'; c.strokeStyle = 'rgba(235,250,255,.9)'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * .45, r = h * (.45 + (i % 2) * .2); c.beginPath(); c.moveTo(X + Math.cos(an - .2) * 6, Y - 4); c.lineTo(X + Math.cos(an) * r * .5, Y - 4 + Math.sin(an) * r); c.lineTo(X + Math.cos(an + .2) * 6, Y - 4); c.closePath(); c.fill(); c.stroke(); } } });
}
function sgDrawShot(c, p) {
  const X = isoX(p.x, p.y), Y = isoY(p.x, p.y) - p.z; let sx = (p.vx - p.vy) * HW, sy = (p.vx + p.vy) * HH; const l = Math.hypot(sx, sy) || 1; sx /= l; sy /= l;
  const tl = Math.min(p.slug ? 26 : 16, Math.hypot(isoX(p.x, p.y) - isoX(p.ox, p.oy), isoY(p.x, p.y) - isoY(p.ox, p.oy)) + 2);
  const col = p.ammo === 'frost' ? '190,235,255' : p.ammo === 'thunder' ? '200,220,255' : p.burn || SGR.tog('sgInc') ? '255,170,90' : '255,235,190';
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(X - sx * tl, Y - sy * tl, X, Y); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},.95)`);
  c.strokeStyle = g; c.lineWidth = p.slug ? 3.4 : 1.5; c.beginPath(); c.moveTo(X - sx * tl, Y - sy * tl); c.lineTo(X, Y); c.stroke(); sgGlow(c, X, Y, p.slug ? 10 : 4, col, .8); c.restore();
}
// one shotgun blast from the muzzle of this frame: a wide flash, a cone of smoke, the pellets fanned around the real aim
function sgBlast(act, fr, o) {
  const e = sgMe(), M = sgMuz(e, act, fr); if (!M) return;
  const s = o.big ? 2.3 : 1.6, seed = rnd();
  pfx({ x: M.x, y: M.y, z: M.z, sa: M.sa, s, seed, dur: o.big ? .11 : .08, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z); rgFlashDraw(c, X, Y, q.sa, q.s, q.t / q.dur, q.seed); c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 40 * q.s, '255,170,90', .35 * (1 - q.t / q.dur)); } });
  rgGunSmoke(M.x, M.y, M.z, M.gx, M.gy, o.big ? 6 : 4);
  for (let i = 0; i < 6; i++) { const an = Math.atan2(M.gy, M.gx) + (rnd() - .5) * .9, sp = 3 + rnd() * 5; particle({ x: M.x, y: M.y, z: M.z, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: rnd() * 30, grav: 120, life: .2 + rnd() * .15, size: 1.6, color: '#ffcf80', glow: true }); }
  later(.12, () => particle({ x: P.x, y: P.y, z: 40, vx: -P.fdy * 1.5 + (rnd() - .5), vy: P.fdx * 1.5 + (rnd() - .5), vz: 50, grav: 380, life: .8, size: 2.2, color: '#c0392b' }));   // the spent red shell
  sfx('boom'); if (o.sound !== false) sfx('shoot'); shake(o.big ? 5 : 2.5);
  const am = o.basic ? sgAmmo() : null, base = Math.atan2(M.gy, M.gx);
  if (am === 'boom') {   // 폭렬 슬러그: one heavy slug that bursts on everything it passes
    sgShot(M.x, M.y, M.z, M.gx, M.gy, o.mult * 2.2, { spd: 26, life: 6.5 / 26, pierce: 1, slug: 1, basic: 1, ammo: am, blast: SGR.lv(skLv(1, 7), .9, .05), knock: 2 });
  } else {
    const n = o.n || 5;
    for (let k = 0; k < n; k++) { const an = base + (n > 1 ? (k / (n - 1) - .5) * 2 * o.spread : 0) + (rnd() - .5) * o.spread * .25, spd = 22 + rnd() * 6;
      sgShot(M.x, M.y, M.z, Math.cos(an), Math.sin(an), o.mult, { spd, life: o.range / spd * (.85 + rnd() * .25), basic: o.basic, ammo: am, knock: o.knock || 1.2, stun: o.stun || 0 }); }
    if (am === 'thunder') later(.1, () => sgThunder(M, o.range));
  }
  if (o.basic && am) { P.sgAm.n = (P.sgAm.n || 0) + 1; }
}
// 썬더 셸: the blast's lightning jumps from the nearest enemy in front to three more
function sgThunder(M, range) {
  const t = SGR.near(M.x, M.y, range + 1, 6).find(m => ((m.x - M.x) * M.gx + (m.y - M.y) * M.gy) > 0); if (!t) return;
  const hit = [t], pts = [{ x: M.x, y: M.y, z: M.z }, { x: t.x, y: t.y, z: t.def.h * .5 }]; let last = t;
  const mult = SGR.lv(skLv(1, 6), .6, .04);
  dmgMonster(t, P.power * mult, { color: '#cfe0ff' });
  for (let j = 0; j < 3; j++) { let best = null, bd = 4; for (const m of monsters) if (m.alive && !hit.includes(m)) { const d = dist(m, last); if (d < bd) { bd = d; best = m; } } if (!best) break;
    hit.push(best); pts.push({ x: best.x, y: best.y, z: best.def.h * .5 }); dmgMonster(best, P.power * mult, { color: '#cfe0ff' }); if (best.alive) best.stun = Math.max(best.stun || 0, .25); last = best; }
  effects.push({ type: 'bolt', pts, t: 0, dur: .2 }); for (let i = 1; i < pts.length; i++) fx('fx_lightning', pts[i].x, pts[i].y, { z: pts[i].z * .6, size: 100, speed: .7 });
}
function sgAmmo() { const A = P.sgAm; if (!A || A.until <= time) { if (A) { P.sgAm = null; } return null; } return A.k; }

/* ----- explosions ----- */
function sgBoom(x, y, r, mult, o = {}) {
  const R = r * (P.sgOverT > time ? 1.25 : 1) * (SGR.tog('sgFrag') ? 1.12 : 1), big = R >= 2.6;
  if (mult > 0) aoe(x, y, R, P.power * mult * (P.sgOverT > time ? 1.15 : 1), Object.assign({ color: '#ffcf8a', knock: o.knock ?? (big ? 7 : o.small ? 2 : 4), kx: x, ky: y, nofx: true }, o.burn ? { burn: P.power * o.burn } : {}, o.stun ? { stun: o.stun } : {}));
  sgExplode(x, y, R, big, o.small);
  pfx({ x, y, ground: 1, dur: big ? 9 : 5, R, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y), a = .55 * Math.min(1, (q.dur - q.t) / 1.5), g = c.createRadialGradient(X, Y, 0, X, Y, q.R * HW * .7); g.addColorStop(0, `rgba(20,16,12,${a})`); g.addColorStop(1, 'rgba(20,16,12,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, q.R * HW * .7, q.R * HH * .7, 0, 0, TAU); c.fill(); } });
  shake(big ? 11 : o.small ? 2.5 : 5.5); flash(big ? .3 : o.small ? .05 : .12, '255,200,140'); sfx('boom'); if (big) stopFrame(.07);
  if (SGR.tog('sgFrag') && !o.small) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + rnd() * .3; sgShot(x, y, 12, Math.cos(an), Math.sin(an), SGR.lv(skLv(1, 17), .3, .02), { spd: 20, life: (R + 1.2) / 20, knock: 1 }); }
  for (const ob of P.sgObj || []) if (ob.armed && !ob.gone && dxy(x, y, ob.x, ob.y) < R + ob.hr * .5) later(.12, () => sgDetonate(ob));   // a blast sets off the barrels and the truck it reaches
}
// burning ground: flames that flicker, embers, a tick of damage and a burn on everything standing in it
function sgFireZone(x, y, r, dur, mult) {
  // tongues of fire from the offline fire sheet, each standing at its own spot so monsters walk in front of and behind them
  const L = Array.from({ length: Math.round(3 + r * 2.6) }, () => { const an = rnd() * TAU, d = Math.sqrt(rnd()) * r; return { ox: Math.cos(an) * d, oy: Math.sin(an) * d, s: (.3 + rnd() * .26) * (d < r * .45 ? 1.25 : 1) * Math.min(1, .75 + r * .12), ph: rnd(), fl: rnd() < .5 ? -1 : 1 }; });
  pfx({ x, y, r, dur, mult, ground: 1, acc: 0, L,
    upd: (e, dt) => { e.acc -= dt; if (e.acc <= 0) { e.acc = .4; aoe(e.x, e.y, e.r, P.power * e.mult, { color: '#ff9a5a', burn: P.power * .2, nofx: true }); if (rnd() < .7) particle({ x: e.x + (rnd() - .5) * e.r, y: e.y + (rnd() - .5) * e.r, z: 6, vx: 0, vy: 0, vz: 40 + rnd() * 30, grav: -10, life: .7, size: 2, color: '#ffb050', glow: true }); } return e.t >= e.dur; },
    draw: (c, q) => { const a = Math.min(1, q.t / .2, (q.dur - q.t) / .6), [X, Y] = sgS(q.x, q.y);
      // scorched floor under the fire, and the light it throws on the ground
      for (const f of q.L) { const [fx_, fy_] = sgS(q.x + f.ox, q.y + f.oy), rr = 60 * f.s + 10, g = c.createRadialGradient(fx_, fy_, 0, fx_, fy_, rr); g.addColorStop(0, `rgba(22,17,13,${.5 * a})`); g.addColorStop(1, 'rgba(22,17,13,0)'); c.fillStyle = g; c.save(); c.translate(fx_, fy_); c.scale(1, .5); c.translate(-fx_, -fy_); c.beginPath(); c.arc(fx_, fy_, rr, 0, TAU); c.fill(); c.restore(); }
      c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y - 6, q.r * HW * 1.2, '255,110,40', .32 * a); c.globalCompositeOperation = 'source-over'; } });
  for (const f of L) pfx({ x: x + f.ox, y: y + f.oy, f, dl: rnd() * .25, dur: dur * (.82 + rnd() * .18),
    draw: (c, q) => { const a = Math.min(1, Math.max(0, (q.t - q.dl) / .3), (q.dur - q.t) / .9); if (a <= 0) return; const [X, Y] = sgS(q.x, q.y), s = q.f.s * (.55 + .45 * a);
      c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y - 18 * s, 46 * s, '255,120,40', .22 * a); c.globalCompositeOperation = 'source-over'; sgFire(c, X, Y + 2, s, a, q.f.ph, q.t, q.f.fl); } });
  // dark smoke drifting off the top of the fire
  pfx({ x: x + r, y: y + r, cx: x, cy: y, r, dur, L, draw: (c, q) => { const a = Math.min(1, q.t / .5, (q.dur - q.t) / .8); for (let i = 0; i < 4; i++) { const f = q.L[i % q.L.length], k = ((q.t * .32 + i / 4) % 1), [sx, sy] = sgS(q.cx + f.ox, q.cy + f.oy); rgPuffDraw(c, sx + k * 14, sy - 50 * f.s - 20 - k * 80, 10 + 26 * k, .34 * a * Math.min(1, k * 4) * (1 - k), '38,35,33'); } } });
}

/* ----- placed things: barrels and the truck. A hit or a blast sets them off ----- */
function sgDetonate(o) { if (o.gone) return; o.gone = 1; o.armed = 0; const s0 = SKM; SKM = o.m || 1; try { o.boom(o); } finally { SKM = s0; } }
function sgObjAdd(o) { P.sgObj = (P.sgObj || []).filter(q => !q.gone); P.sgObj.push(o); return o; }
function sgBarrelDraw(c, X, Y, s, lit) {
  const w = 11 * s, h = 26 * s; shadow(c, X, Y, w + 2);
  const g = c.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, '#5a3418'); g.addColorStop(.45, '#a8692e'); g.addColorStop(1, '#4a2a12');
  c.fillStyle = g; c.beginPath(); c.moveTo(X - w, Y - 2); c.quadraticCurveTo(X - w * 1.18, Y - h / 2, X - w, Y - h); c.lineTo(X + w, Y - h); c.quadraticCurveTo(X + w * 1.18, Y - h / 2, X + w, Y - 2); c.ellipse(X, Y - 2, w, w * .42, 0, 0, Math.PI); c.fill();
  c.fillStyle = '#8a5526'; ell(c, X, Y - h, w, w * .42); c.fillStyle = '#6a3e1a'; ell(c, X, Y - h, w * .8, w * .32);
  c.strokeStyle = '#2e2e30'; c.lineWidth = 2 * s; for (const f of [.18, .82]) { c.beginPath(); c.ellipse(X, Y - h * f - 1, w * 1.1, w * .44, 0, 0, Math.PI); c.stroke(); }
  c.fillStyle = '#d8b030'; c.beginPath(); c.moveTo(X, Y - h * .62); c.lineTo(X + 6 * s, Y - h * .34); c.lineTo(X - 6 * s, Y - h * .34); c.closePath(); c.fill(); c.fillStyle = '#2a2016'; c.fillRect(X - .8 * s, Y - h * .56, 1.6 * s, 5 * s);
  if (lit) { c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y - h - 4, 7, '255,90,60', lit); c.globalCompositeOperation = 'source-over'; }
}
function sgTruckDraw(c, o) {
  const x = o.x, y = o.y, an = o.ang, ca = Math.cos(an), sa = Math.sin(an), at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca], al = o.al ?? 1;
  c.globalAlpha = .35 * al; c.fillStyle = '#000'; const sh = [[1.3, .62], [1.3, -.62], [-1.3, -.62], [-1.3, .62]].map(([u, v]) => sgS(...at(u, v))); c.beginPath(); c.moveTo(...sh[0]); for (const p of sh.slice(1)) c.lineTo(...p); c.closePath(); c.fill(); c.globalAlpha = al;
  for (const [u, v] of [[.85, .52], [.85, -.52], [-.35, .52], [-.35, -.52], [-.85, .52], [-.85, -.52]]) { const [X, Y] = sgS(...at(u, v), 5); c.fillStyle = '#1b1c1e'; ell(c, X, Y, 6, 5); c.fillStyle = '#4a4c50'; ell(c, X, Y, 2.4, 2); }
  const parts = [[.75, 0, .72, .96, 12, 31, '#7c8455', '#5d643c', '#4d5232'], [-.42, 0, 1.5, 1.02, 12, 34, '#6a7a44', '#56643a', '#47522e'], [0, 0, 2.4, .98, 6, 12, '#3a3d2e', '#2d3024', '#26281e']];
  parts.sort((p, q) => (at(p[0], 0)[0] + at(p[0], 0)[1]) - (at(q[0], 0)[0] + at(q[0], 0)[1])).forEach(p => { const [cx, cy] = at(p[0], p[1]); sgBox(c, cx, cy, an, p[2], p[3], p[4], p[5], p[6], p[7], p[8], al); });
  { const [cx, cy] = at(1.11, 0); sgBox(c, cx, cy, an, .02, .8, 21, 29, '#1d2a34', '#22323e', '#22323e', al); }   // windscreen
  for (const v of [.33, -.33]) { const [X, Y] = sgS(...at(1.12, v), 16); c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 6, '255,240,180', .7 * al); c.globalCompositeOperation = 'source-over'; }
  { const [X, Y] = sgS(...at(-.42, 0), 34); c.globalAlpha = .85 * al; c.fillStyle = '#e8e2c8'; c.save(); c.translate(X, Y); c.scale(1, .5); star(c, 0, 0, 7, 3, -Math.PI / 2); c.restore(); }   // a white star on the canvas roof
  // roof machine gun, turned toward what it shoots
  const [gx, gy] = sgS(...at(.7, 0), 33), ga = o.gunA ?? an, tx = Math.cos(ga) - Math.sin(ga), ty = (Math.cos(ga) + Math.sin(ga)) * .5, tl = Math.hypot(tx, ty) || 1;
  c.globalAlpha = al; c.fillStyle = '#26282a'; c.fillRect(gx - 3, gy - 4, 6, 5); c.strokeStyle = '#1a1b1c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(gx, gy - 2); c.lineTo(gx + tx / tl * 15, gy - 2 + ty / tl * 15); c.stroke();
  if (o.flashT > time) { c.globalCompositeOperation = 'lighter'; rgFlashDraw(c, gx + tx / tl * 16, gy - 2 + ty / tl * 16, Math.atan2(ty, tx), .8, .3, rnd()); c.globalCompositeOperation = 'source-over'; }
  if (o.parked && o.armed) { const bl = .5 + .5 * Math.sin(time * 8); c.globalCompositeOperation = 'lighter'; const [X, Y] = sgS(...at(-.42, 0), 40); sgGlow(c, X, Y, 9, '255,70,50', .6 * bl); c.globalCompositeOperation = 'source-over'; }
  c.globalAlpha = 1;
}

/* ----- 산탄 사격 ----- */
function sgBuck(a, lv) { sgPlan('atk', [[6, () => sgBlast('atk', 6, { n: 9, spread: .55, range: 4.4, mult: SGR.lv(lv, .7, .04), knock: 1.6 })]]); }
function sgDouble(a, lv) {
  sgPlan('atk', [[6, () => { const m = SGR.lv(lv, .78, .05); sgBlast('atk', 6, { n: 7, spread: .26, range: 4.8, mult: m, knock: 4, big: 1 }); sgBlast('atk', 6, { n: 7, spread: .3, range: 4.6, mult: m, knock: 4, big: 1, sound: false });
    sgGlide(-P.fdx, -P.fdy, .4, .18); }]]);
}
// 슬러그 블래스트 (규디): spin forward a full turn, dragging the enemies around into a knot in front, drop to one knee, and one heavy slug fans out across them
// timings as parts of the lunge sheet: the spin-and-kneel sheet (about 1.26 s) turns between 8% and 37% and fires from the knee at 52%
function sgSlugT() { const M = A8_MAN[SGK + 'lunge_SE'], d = M ? M.n * M.ms / 1000 : .94, nw = d > 1.1; return { d, spin: nw ? [.08, .37] : [.03, .2], fire: nw ? .5 : .25, nw }; }
function sgSlug(a, lv) {
  const T = sgSlugT(), D = skDur(SGK + 'lunge_SE'), t0 = D * T.spin[0], t1 = D * T.spin[1], tf = D * T.fire, n = (A8[SGK + 'lunge_SE'] || A8_MAN[SGK + 'lunge_SE'] || { n: 25 }).n, ff = Math.round(T.fire * n), dx = P.fdx, dy = P.fdy;
  const pullT = Math.max(.12, tf - t0 + .04);   // the pull lasts until the shot
  sgGlide(dx, dy, 1.8, t1 - t0, t0); P.invulT = Math.max(P.invulT || 0, time + tf + .1);
  later(t0, () => { pfx({ x: P.x + .5, y: P.y + .5, dur: pullT, D: Array.from({ length: 26 }, () => ({ a: rnd() * TAU, r: 1 + rnd() * 3, w: 8 + rnd() * 6, z: 4 + rnd() * 40, s: 1.6 + rnd() * 2.4, col: ['#5a4a36', '#7a6a4e', '#4f6a2e', '#8a7a5a', '#3a3028'][(rnd() * 5) | 0] })), S: new Map(), upd: (e, dt) => {   // the pull: everything around is dragged into a knot in front of the barrel; those behind swing round the body instead of through it
      e.x = P.x + .5; e.y = P.y + .5; const gx = P.x + dx * 2, gy = P.y + dy * 2, left = e.dur - e.t;
      for (const m of monsters) { if (!m.alive || m.def.boss) continue;
        if (!e.S.has(m)) { if (dxy(m.x, m.y, P.x, P.y) > 4.6 && dxy(m.x, m.y, gx, gy) > 4.4) continue; e.S.set(m, { s: (rnd() - .5) * 1.05, f: (rnd() - .5) * 1 }); }
        const o = e.S.get(m), tx = gx + dx * o.f * .6 - dy * o.s, ty = gy + dy * o.f * .6 + dx * o.s;   // its own spot in the knot
        let vx = tx - m.x, vy = ty - m.y; const d = Math.hypot(vx, vy); m.stun = Math.max(m.stun || 0, .3); if (d < .06) continue; vx /= d; vy /= d;
        const rx = m.x - P.x, ry = m.y - P.y, rl = Math.hypot(rx, ry) || 1e-3, fw = (rx * dx + ry * dy) / rl;
        if (fw < .6 && rl < 2.4) { const sd = (ry * dx - rx * dy) >= 0 ? 1 : -1, w = 1.4 * (.6 - fw); vx += -dy * sd * w + rx / rl * Math.max(0, 1.1 - rl) * 2; vy += dx * sd * w + ry / rl * Math.max(0, 1.1 - rl) * 2; const l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l; }
        const st = Math.min(d, Math.min(16, Math.max(7, d / Math.max(.1, left) * 1.15)) * dt), nx = m.x + vx * st, ny = m.y + vy * st;
        if (canStand(nx, ny, m)) { m.x = nx; m.y = ny; } else if (canStand(nx, m.y, m)) m.x = nx; else if (canStand(m.x, ny, m)) m.y = ny;
        if (rnd() < dt * 20) particle({ x: m.x, y: m.y, z: 3, vx: -vx * 2, vy: -vy * 2, vz: 8, grav: 0, life: .5, size: 7, color: 'rgba(170,150,120,.4)' }); }
      return e.t >= e.dur; },
    draw: (c, q) => { const k = q.t / q.dur, fade = Math.min(1, q.t / .1, (q.dur - q.t) / .12);
      c.globalCompositeOperation = 'source-over';   // a dust devil closing in: puffs at three heights, the low ones thick and brown, the high ones thin
      for (let i = 0; i < 18; i++) { const lay = i % 3, an = -q.t * (10 + lay * 2) + i / 18 * TAU, r = (3.8 - lay * .5) * (1 - k * .6), wx = P.x + Math.cos(an) * r, wy = P.y + Math.sin(an) * r;
        rgPuffDraw(c, isoX(wx, wy), isoY(wx, wy) - 6 - lay * 16, 15 + 10 * k - lay * 2, (.66 - lay * .12) * fade, lay ? '160,142,112' : '122,102,76'); }
      for (const d of q.D || []) { const an = d.a - q.t * d.w, r = d.r * (1 - k * .7), wx = P.x + Math.cos(an) * r, wy = P.y + Math.sin(an) * r, X = isoX(wx, wy), Y = isoY(wx, wy) - d.z - Math.sin(q.t * 9 + d.a) * 6;   // grit, leaves and pebbles caught in it
        c.fillStyle = d.col; c.globalAlpha = fade; c.fillRect(X - d.s / 2, Y - d.s / 2, d.s, d.s * .7); } c.globalAlpha = 1; } }); sfx('dash'); });
  sgPlan('lunge', [[ff, () => {
    const M = sgMuz(sgMe(), 'lunge', ff); if (!M) return; const ang = Math.atan2(dy, dx), half = .78, R = 4.4;
    rgCone(R, half, SGR.lv(lv, 3.2, .15), { knock: 8, stun: SGR.lv(lv, 1.2, .05), color: '#ffe0b0' });
    // the muzzle blast: a big flash and a short tongue of fire, then a thick cone of gun smoke
    pfx({ x: M.x, y: M.y, z: M.z, sa: M.sa, dur: .12, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z); c.globalCompositeOperation = 'lighter'; rgFlashDraw(c, X, Y, q.sa, 3.4, q.t / q.dur, .5); sgGlow(c, X, Y, 80, '255,200,120', .55 * (1 - q.t / q.dur)); } });
    pfx({ x: M.x + .6, y: M.y + .6, mx: M.x, my: M.y, z: M.z, ang, dur: 1.6, L: Array.from({ length: 14 }, () => ({ a: (rnd() - .5) * 1.1, sp: 1.5 + rnd() * 3.5, r0: 8 + rnd() * 8, rise: 6 + rnd() * 14 })),
      draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 3); for (const p of q.L) { const an = q.ang + p.a, d = p.sp * e, X = isoX(q.mx + Math.cos(an) * d, q.my + Math.sin(an) * d), Y = isoY(q.mx + Math.cos(an) * d, q.my + Math.sin(an) * d) - q.z * (1 - k * .5) - p.rise * k;
        if (k < .12) { c.globalCompositeOperation = 'lighter'; sgFlame(c, X, Y, p.r0 + 10, .8 * (1 - k / .12), true); } c.globalCompositeOperation = 'source-over'; rgPuffDraw(c, X, Y, p.r0 + 26 * Math.sqrt(k), .5 * (1 - k), '176,172,164'); } } });
    // the slug's pressure ploughs the floor: a fan of dust rolling outward, dirt and turf thrown up
    pfx({ x: P.x + dx * 2.2, y: P.y + dy * 2.2, ox: P.x, oy: P.y, ang, dur: 1.4, ground: 0, L: Array.from({ length: 26 }, () => ({ a: (rnd() - .5) * 2 * half, d0: .6 + rnd() * .6, d1: 1.8 + rnd() * (R - 1.4), r0: 8 + rnd() * 9, dl: rnd() * .08 })),
      draw: (c, q) => { c.globalCompositeOperation = 'source-over'; for (const p of q.L) { const t = q.t - p.dl; if (t < 0) continue; const k = t / (q.dur - p.dl), e = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3), d = p.d0 + (p.d1 - p.d0) * e, an = q.ang + p.a, X = isoX(q.ox + Math.cos(an) * d, q.oy + Math.sin(an) * d), Y = isoY(q.ox + Math.cos(an) * d, q.oy + Math.sin(an) * d) - 5 - 10 * k;
        rgPuffDraw(c, X, Y, p.r0 + 20 * Math.sqrt(k), .55 * Math.pow(1 - k, 1.2), '160,140,108'); } } });
    for (let i = 0; i < 26; i++) { const an = ang + (rnd() - .5) * 2 * half, sp = 3 + rnd() * 7, d = .8 + rnd() * 1.5; particle({ x: P.x + Math.cos(an) * d, y: P.y + Math.sin(an) * d, z: 3, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 110, grav: 380, life: .6 + rnd() * .5, size: 1.8 + rnd() * 2.2, color: ['#5a4a36', '#7a6a4e', '#4f6a2e', '#3a3028'][(rnd() * 4) | 0] }); }
    for (let i = 0; i < 8; i++) { const an = ang + (rnd() - .5) * 2 * half, d = 1.2 + rnd() * 2.8; rgDust(P.x + Math.cos(an) * d, P.y + Math.sin(an) * d, .45, 3); }
    shake(8); flash(.1, '255,236,200'); sfx('boom'); sfx('shoot'); stopFrame(.08);
  }]]);
}
function sgJump(a, lv) {   // 블래스트 점프: shoot the floor, ride the blast backward
  const x0 = P.x, y0 = P.y; P.invulT = Math.max(P.invulT || 0, time + sgFT('jump', 18));
  sgPlan('jump', [[3, () => { const M = sgMuz(sgMe(), 'jump', 3); rgFlashDraw && pfx({ x: x0, y: y0, z: 8, dur: .1, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z); c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 40, '255,220,160', 1 - q.t / q.dur); } });
      sgBoom(x0 + P.fdx * .3, y0 + P.fdy * .3, 2.1, SGR.lv(lv, 2.5, .12), { knock: 8 }); sgGlide(-P.fdx, -P.fdy, 3.2, sgFT('jump', 13)); }],
    [17, () => { rgDust(P.x, P.y, .8, 8); shake(2.5); }]]);
}

/* ----- 속성탄 ----- */
function sgBreath(a, lv) {   // 드래곤 브레스: a stream of flame that follows the barrel as it sweeps, burning the ground it lands on
  // fired in bursts (규디: 끊어 쏘기): four short gouts as the barrel sweeps, each starting with a muzzle flash and a kick
  const ev = []; for (const s of [5, 10, 15, 20]) for (let f = s; f < s + 3; f++) ev.push([f, () => sgBreathTick(f, lv, f === s, f === s + 2)]);
  sgPlan('spray', ev); P.invulT = Math.max(P.invulT || 0, time + .3);
}
function sgBreathTick(f, lv, first, last) {
  if (first) { const M0 = sgMuz(sgMe(), 'spray', f); if (M0) { pfx({ x: M0.x, y: M0.y, z: M0.z, sa: M0.sa, dur: .09, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z); rgFlashDraw(c, X, Y, q.sa, 2, q.t / q.dur, .3); } }); rgGunSmoke(M0.x, M0.y, M0.z, M0.gx, M0.gy, 3); } sfx('boom'); shake(3); P.sgBrH = new Map(); }
  const M = sgMuz(sgMe(), 'spray', f); if (!M) return; const R = SGR.lv(lv, 4.2, .08), an = Math.atan2(M.gy, M.gx);
  P.sgBrH = P.sgBrH || new Map();
  for (const m of monsters) { if (!m.alive) continue; const dx = m.x - M.x, dy = m.y - M.y, d = Math.hypot(dx, dy); if (d > R + m.def.r || d < .1) continue; let da = Math.atan2(dy, dx) - an; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    if (Math.abs(da) > .32 + m.def.r / Math.max(1, d)) continue; if (P.sgBrH.get(m)) continue; P.sgBrH.set(m, 1);
    dmgMonster(m, P.power * SGR.lv(lv, .95, .06), { color: '#ffb070', nofx: true }); applyO(m, { burn: P.power * .35 }); }
  const L = Array.from({ length: 6 }, () => ({ sp: 8 + rnd() * 4, sd: (rnd() - .5) * .4, r0: 8 + rnd() * 5, d: rnd() * .05 }));
  pfx({ x: M.x, y: M.y, z: M.z, gx: Math.cos(an), gy: Math.sin(an), R, L, dur: .55, draw: (c, q) => { c.globalCompositeOperation = 'lighter';
    for (const p of q.L) { const t = q.t - p.d; if (t < 0) continue; const k = Math.min(1, t / q.dur), dd = Math.min(q.R, p.sp * t), [ux, uy] = SGR.rot(q.gx, q.gy, p.sd * (.4 + k)), X = isoX(q.x + ux * dd, q.y + uy * dd), Y = isoY(q.x + ux * dd, q.y + uy * dd) - q.z * (1 - k * .8) - 14 * k;
      if (k < .75) { sgFlame(c, X, Y, p.r0 + 34 * k, .95 * (1 - k / .75), k < .3); if (k < .4) sgGlow(c, X, Y, 26 + 30 * k, '255,140,50', .35 * (1 - k / .4)); } else { c.globalCompositeOperation = 'source-over'; rgPuffDraw(c, X, Y - 8, p.r0 + 24 * k, .3 * (1 - k), '60,50,45'); c.globalCompositeOperation = 'lighter'; } } } });
  if (first) sfx('steam');
  if (last) { const d = R * (.6 + rnd() * .35), fx_ = M.x + Math.cos(an) * d, fy_ = M.y + Math.sin(an) * d; if (!solidAt(fx_, fy_)) sgFireZone(fx_, fy_, .9, SGR.lv(lv, 4, .2), SGR.lv(lv, .25, .02)); }
}
const SG_AMMO = { frost: ['프로스트 셸', '#bfe8ff', '170,225,255'], thunder: ['썬더 셸', '#cfe0ff', '190,210,255'], boom: ['폭렬 슬러그', '#ffb070', '255,160,80'] };
function sgLoad(k) {
  return (a, lv) => {
    sgPlan('reload', [[3, () => sgShells(4)], [13, () => {
      const [nm, col, rgb] = SG_AMMO[k], dur = SGR.lv(lv, 8, .4) * (SGR.tog('sgRel') ? 1.5 : 1);
      for (const q of Object.values(SG_AMMO)) if (P.tb) delete P.tb[q[0]];
      P.sgAm = { k, until: time + dur, n: 0 }; setTb(nm, dur, [], lv);
      floater(P.x, P.y, nm + ' 장전', col, 15, 84); sfx('chime');
      const M = sgMuz(sgMe(), 'reload', 16); if (M) pfx({ x: M.x, y: M.y, z: M.z, dur: .5, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z), k2 = q.t / q.dur; c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 12 + 30 * k2, rgb, .9 * (1 - k2)); } });
    }]]);
  };
}
function sgShells(n) { for (let i = 0; i < n; i++) later(i * .08, () => particle({ x: P.x + (rnd() - .5) * .3, y: P.y + (rnd() - .5) * .3, z: 34, vx: (rnd() - .5) * 1.4, vy: (rnd() - .5) * 1.4, vz: 30 + rnd() * 40, grav: 420, life: .9, size: 2.2, color: '#c0392b' })); }

/* ----- 폭탄 ----- */
// a bomb rolled low along the floor from the left hand: it slows, wobbles to a stop, and the fuse runs out
function sgRoll(x, y, dx, dy, dist, kind, lv, onStop) {
  const o = { x, y, z: 14, dx, dy, v: Math.max(4, dist * 2.1), rot: 0, kind, fuse: kind === 'nade' ? .55 : .35, stop: 0 };
  pfx(Object.assign(o, { dur: 9, upd: (e, dt) => {
    if (!e.stop) { const st = e.v * dt; if (solidAt(e.x + e.dx * st, e.y + e.dy * st)) { e.dx = -e.dx * .4; e.dy = -e.dy * .4; e.v *= .4; } else { e.x += e.dx * st; e.y += e.dy * st; }
      e.z = Math.max(0, e.z - 60 * dt) + Math.abs(Math.sin(e.t * 18)) * 3 * Math.max(0, e.v / 8); e.rot += e.v * dt * 4; e.v -= (e.v * 1.6 + 2) * dt;
      if (rnd() < .5) particle({ x: e.x, y: e.y, z: 2, vx: 0, vy: 0, vz: 10, grav: 20, life: .4, size: 3, color: 'rgba(140,125,100,.4)' });
      if (e.v <= .3 || monsters.some(m => m.alive && dxy(m.x, m.y, e.x, e.y) < m.def.r + .15)) { e.stop = 1; e.z = 0; } return false; }
    e.fuse -= dt; if (e.fuse <= 0) { onStop(e); return true; } return false; },
    draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z + 5); shadow(c, X, Y + q.z + 4, 5); c.fillStyle = q.kind === 'cluster' ? '#3a3e46' : '#3f4a2a'; c.beginPath(); c.arc(X, Y, 5.2, 0, TAU); c.fill();
      c.strokeStyle = '#1f241a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + Math.cos(q.rot) * 5, Y + Math.sin(q.rot) * 2); c.lineTo(X - Math.cos(q.rot) * 5, Y - Math.sin(q.rot) * 2); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(X - 1.6, Y - 1.8, 1.8, 0, TAU); c.fill();
      c.globalCompositeOperation = 'lighter'; const fl = q.stop ? .6 + .4 * Math.sin(q.t * 40) : .7; sgGlow(c, X + Math.cos(q.rot + 1) * 4, Y - 4, 7, '255,190,90', fl); } }));
  return o;
}
function sgThrow(a, lv, kind) {
  sgPlan('throw', [[12, () => { const H = sgHand(sgMe(), 'throw', 12), tx = a.x ?? P.x + P.fdx * 5, ty = a.y ?? P.y + P.fdy * 5, d = Math.max(1.2, Math.min(7, dxy(H.x, H.y, tx, ty))), l = Math.hypot(tx - H.x, ty - H.y) || 1;
    sfx('dash');
    if (kind === 'sticky') return sgSticky(H, tx, ty, lv);
    sgRoll(H.x, H.y, (tx - H.x) / l, (ty - H.y) / l, d, kind, lv, e => {
      if (kind === 'nade') { sgBoom(e.x, e.y, SGR.lv(lv, 1.9, .05), SGR.lv(lv, 2.4, .12), { burn: .3 }); return; }
      sgBoom(e.x, e.y, 1.2, SGR.lv(lv, .9, .05), { small: 1 });   // 클러스터 밤: pops, and the bomblets hop out and go off one by one
      const n = 5 + Math.floor((lv || 1) / 4);
      for (let i = 0; i < n; i++) { const an = i / n * TAU + rnd() * .5, r = 1.3 + rnd() * 1.4; let bx = e.x + Math.cos(an) * r, by = e.y + Math.sin(an) * r; if (solidAt(bx, by)) { bx = e.x; by = e.y; }
        const T = .45 + i * .09;
        pfx({ x: e.x, y: e.y, sx: e.x, sy: e.y, bx, by, T, dur: T + .01, upd: q => { const k = Math.min(1, q.t / q.T); q.x = q.sx + (q.bx - q.sx) * k; q.y = q.sy + (q.by - q.sy) * k; if (q.t >= q.T) { sgBoom(q.bx, q.by, 1.25, SGR.lv(lv, 1.2, .07), { small: 1, burn: .15 }); return true; } return false; },
          draw: (c, q) => { const k = Math.min(1, q.t / q.T), [X, Y] = sgS(q.x, q.y, Math.sin(k * Math.PI) * 46); shadow(c, ...sgS(q.x, q.y), 3); c.fillStyle = '#30343a'; c.beginPath(); c.arc(X, Y, 3.4, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 6, '255,120,70', .7); } });
      }
    });
  }]]);
}
function sgSticky(H, tx, ty, lv) {   // 점착 폭약: lobbed onto the enemy nearest the aim; it clings, blinks faster and faster, then blows with a wide splash
  const t = nearestMon(tx, ty, 2.5) || nearestMon(P.x, P.y, 7);
  const ex = t ? t.x : tx, ey = t ? t.y : ty, FT = .35, FUSE = 2.4;
  pfx({ x: H.x, y: H.y, sx: H.x, sy: H.y, ex, ey, m0: t, dur: FT + FUSE + .02, z: 20, stuck: 0, upd: e => {
    if (e.t < FT) { const k = e.t / FT, gx = e.m0 && e.m0.alive ? e.m0.x : e.ex, gy = e.m0 && e.m0.alive ? e.m0.y : e.ey; e.x = e.sx + (gx - e.sx) * k; e.y = e.sy + (gy - e.sy) * k; e.z = 20 + Math.sin(k * Math.PI) * 40; return false; }
    if (!e.stuck) { e.stuck = 1; if (e.m0 && e.m0.alive) { floater(e.m0.x, e.m0.y, '부착', '#ff8a6a', 13, e.m0.def.h + 12); sfx('hit'); } }
    if (e.m0 && e.m0.alive) { e.x = e.m0.x + .35; e.y = e.m0.y + .35; e.z = e.m0.def.h * .55; } else e.z = Math.max(4, e.z - 2);   // drawn just in front of the body it clings to
    if (e.t >= FT + FUSE) { const o = e.m0 && e.m0.alive ? .35 : 0; sgBoom(e.x - o, e.y - o, SGR.lv(lv, 2.2, .06), SGR.lv(lv, 3.8, .2), { knock: 6 }); return true; } return false; },
    draw: (c, q) => { const o = q.stuck && q.m0 && q.m0.alive ? .35 : 0, [X, Y] = sgS(q.x - o, q.y - o, q.z); c.fillStyle = '#2f3328'; c.fillRect(X - 7, Y - 5, 14, 10); c.fillStyle = '#c7b98a'; c.fillRect(X - 7, Y - 1, 14, 2); c.fillStyle = '#b03a2a'; c.fillRect(X - 7, Y - 5, 3, 10);
      const left = Math.max(0, FT + FUSE - q.t), on = q.t > FT && Math.sin(q.t * (8 + 30 * (1 - left / FUSE))) > 0; c.globalCompositeOperation = 'lighter'; sgGlow(c, X + 3, Y - 5, on ? 14 : 5, '255,60,40', on ? 1 : .5); } });
}
function sgKeg(a, lv) {   // 폭약통: set a powder barrel down, backflip away; a hit sets it off
  P.invulT = Math.max(P.invulT || 0, time + sgFT('keg', 22));
  sgPlan('keg', [[7, () => { const H = sgHand(sgMe(), 'keg', 7); let bx = H.x, by = H.y; if (solidAt(bx, by)) { bx = P.x; by = P.y; }
      const until = time + SGR.lv(lv, 15, .5);
      sgObjAdd({ kind: 'barrel', x: bx, y: by, hr: .45, armed: 0, m: SKM, until, boom: o => {
        sgBoom(o.x, o.y, SGR.lv(lv, 3.2, .06), SGR.lv(lv, 6, .3), { knock: 9, burn: .4 }); sgFireZone(o.x, o.y, 1.6, 4, .3);
        for (let i = 0; i < 10; i++) { const an = rnd() * TAU, sp = 3 + rnd() * 5; particle({ x: o.x, y: o.y, z: 10, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 120 + rnd() * 120, grav: 300, life: .9, size: 3, color: '#7a4a22' }); } } });
      const ob = P.sgObj[P.sgObj.length - 1]; later(.35, () => { ob.armed = 1; });
      pfx({ x: bx, y: by, ob, dur: 99, upd: e => { if (e.ob.gone) return true; if (time > e.ob.until) { sgDetonate(e.ob); return true; } return false; },
        draw: (c, q) => { const [X, Y] = sgS(q.x, q.y); const left = q.ob.until - time; sgBarrelDraw(c, X, Y, 1, q.ob.armed ? (left < 3 ? (Math.sin(time * 18) > 0 ? .9 : .2) : .35 + .25 * Math.sin(time * 4)) : 0); } });
      rgDust(bx, by, .3, 3); sfx('hit'); }],
    [10, () => sgGlide(-P.fdx, -P.fdy, 2.4, sgFT('keg', 11))], [21, () => { rgDust(P.x, P.y, .6, 6); shake(2); }]]);
}

/* ----- 지원 포격 (the radio call) ----- */
function sgRadio(fn) {
  return (a, lv) => sgPlan('radio', [[6, () => { const H = sgHand(sgMe(), 'radio', 9); pfx({ x: P.x, y: P.y, H, dur: .9, draw: (c, q) => { const [X, Y] = sgS(P.x + (q.H.x - q.x), P.y + (q.H.y - q.y), q.H.z); c.strokeStyle = `rgba(190,255,190,${.8 * (1 - q.t / q.dur)})`; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const r = 6 + ((q.t * 30 + i * 8) % 24); c.beginPath(); c.arc(X, Y - 4, r, -1.1, -.2); c.stroke(); } } }); sfx('ui'); }],
    [12, () => { floater(P.x, P.y, '지원 요청!', '#c8f0b0', 14, 92); fn(a, lv); }]]);
}
function sgShell(x, y, delay, r, mult, o = {}) {   // a falling round: a whistle, a growing shadow, the streak from the sky
  const FALL = .75;
  pfx({ x, y, dur: delay + FALL + .01, upd: e => { if (e.t >= delay + FALL) { sgBoom(e.x, e.y, r, mult, o); return true; } return false; },
    draw: (c, q) => { const k = (q.t - delay) / FALL; if (k < 0) return; const [X, Y] = sgS(q.x, q.y); c.fillStyle = `rgba(0,0,0,${.15 + .3 * k})`; ell(c, X, Y, 4 + 10 * k, (4 + 10 * k) * .45);
      const z = 420 * (1 - k), hx = X + 6 * (1 - k), g = c.createLinearGradient(hx, Y - z - 70, hx, Y - z); g.addColorStop(0, 'rgba(255,220,170,0)'); g.addColorStop(1, 'rgba(255,235,200,.95)'); c.globalCompositeOperation = 'lighter'; c.strokeStyle = g; c.lineWidth = 3.2; c.beginPath(); c.moveTo(X + 9 * (1 - k), Y - z - 70); c.lineTo(hx, Y - z); c.stroke(); sgGlow(c, hx, Y - z, 14, '255,190,120', .95); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#3a3c3e'; c.beginPath(); c.ellipse(hx, Y - z, 3, 6, 0, 0, TAU); c.fill(); } });
}
function sgMortar(a, lv) {
  const tx = a.x ?? P.x + P.fdx * 5, ty = a.y ?? P.y + P.fdy * 5, n = 3 + Math.floor((lv || 1) / 5);
  for (let i = 0; i < n; i++) { const an = rnd() * TAU, r = i ? .6 + rnd() * .9 : 0; sgShell(tx + Math.cos(an) * r, ty + Math.sin(an) * r, .4 + i * .35, SGR.lv(lv, 2, .04), SGR.lv(lv, 2.2, .11)); }
}
function sgTruck(a, lv) {   // 군용차 호출: drives in, circles the spirit spraying the roof gun, then parks — shoot it to set it off
  const R = 3, DRIVE = SGR.lv(lv, 6, .2), PARK = 12, an0 = Math.atan2(P.fdy, P.fdx) + Math.PI;
  const o = sgObjAdd({ kind: 'truck', x: P.x + Math.cos(an0) * 9, y: P.y + Math.sin(an0) * 9, hr: 1.1, armed: 0, m: SKM, ang: 0, ph: an0, st: 0, until: 0, cool: 0,
    boom: q => { sgBoom(q.x, q.y, SGR.lv(lv, 3.6, .06), SGR.lv(lv, 7, .35), { knock: 10, burn: .4 }); later(.15, () => sgBoom(q.x + .8, q.y - .5, 1.6, 1, { small: 1 })); later(.3, () => sgBoom(q.x - .7, q.y + .6, 1.6, 1, { small: 1 })); sgFireZone(q.x, q.y, 2, 5, .3); } });
  pfx({ x: o.x, y: o.y, o, dur: 99, upd: (e, dt) => {
    const q = e.o; if (q.gone) return true; e.x = q.x; e.y = q.y;
    if (q.st === 0) {   // driving in toward its circle
      const gx = P.x + Math.cos(q.ph) * R, gy = P.y + Math.sin(q.ph) * R, dx = gx - q.x, dy = gy - q.y, d = Math.hypot(dx, dy), st = 9 * dt;
      q.ang = Math.atan2(dy, dx); if (d <= st) { q.st = 1; q.t1 = e.t; } else { q.x += dx / d * st; q.y += dy / d * st; }
    } else if (q.st === 1) {   // circling and firing
      q.ph += 5.2 / R * dt; const nx = P.x + Math.cos(q.ph) * R, ny = P.y + Math.sin(q.ph) * R; q.ang = Math.atan2(ny - q.y, nx - q.x); q.x += (nx - q.x) * Math.min(1, dt * 8); q.y += (ny - q.y) * Math.min(1, dt * 8);
      if (rnd() < .5) rgDust(q.x - Math.cos(q.ang), q.y - Math.sin(q.ang), .2, 1);
      q.cool -= dt; const t = nearestMon(q.x, q.y, 6.5);
      if (t) { q.gunA = Math.atan2(t.y - q.y, t.x - q.x); if (q.cool <= 0) { q.cool = .09; q.flashT = time + .05; const ca = Math.cos(q.ang), sa = Math.sin(q.ang), mx = q.x + .7 * ca, my = q.y + .7 * sa;
        const p = sgShot(mx, my, 33, t.x - mx + (rnd() - .5) * .4, t.y - my + (rnd() - .5) * .4, SGR.lv(lv, .45, .03), { spd: 28, life: .4 }); p.mg = 1; if (rnd() < .3) sfx('shoot'); } }
      if (e.t - q.t1 >= DRIVE) { q.st = 2; q.until = time + PARK; q.armed = 1; floater(q.x, q.y, '주차 완료 · 쏘면 폭발', '#ffcf8a', 13, 60); }
    } else if (time > q.until) { sgDetonate(q); return true; }
    return false; },
    draw: (c, q) => { q.o.parked = q.o.st === 2; sgTruckDraw(c, q.o); } });
}
function sgStrike(a, lv) {   // 에어 스트라이크: three jets in a V; their shadows sweep the floor and each lays its bombs along its own lane
  const dx = a.dx ?? P.fdx, dy = a.dy ?? P.fdy, tx = a.x ?? P.x + dx * 5, ty = a.y ?? P.y + dy * 5, SPD = 24, L = 16, T0 = .6, ang = Math.atan2(dy, dx), px = -dy, py = dx, extra = Math.floor((lv || 1) / 4);
  const JETS = [{ back: 0, side: 0, n: 5 + extra, span: 7.5 }, { back: 2.4, side: 2.8, n: 4, span: 6.5 }, { back: 2.4, side: -2.8, n: 4, span: 6.5 }];
  for (const J of JETS) J.drops = 0;
  pfx({ x: tx, y: ty, ground: 1, dur: T0 + (L * 2 + 3) / SPD, upd: e => { const s = (e.t - T0) * SPD;
      for (const J of JETS) { const sj = s - J.back; J.x = tx - dx * L + dx * sj + px * J.side; J.y = ty - dy * L + dy * sj + py * J.side;
        while (J.drops < J.n) { const ds = L - J.span / 2 + J.span * J.drops / (J.n - 1); if (sj < ds) break; const bx = tx - dx * L + dx * ds + px * J.side * .75 + (rnd() - .5) * .7, by = ty - dy * L + dy * ds + py * J.side * .75 + (rnd() - .5) * .7; sgShell(bx, by, 0, SGR.lv(lv, 2.2, .04), SGR.lv(lv, 2, .1)); J.drops++; } }
      if (Math.abs(s - L) < SPD * .05 && !e.roar) { e.roar = 1; sfx('dash'); shake(4); } return e.t >= e.dur; },
    draw: (c, q) => { if (q.t < T0) return; for (const J of JETS) { if (J.x == null) continue; sgVShadow(c, 'veh_jet_shadow', J.x, J.y, ang, .42, 1); sgVShadow(c, 'veh_jet_shadow', J.x - dx * 1.2, J.y - dy * 1.2, ang, .1, 1); } } });
  floater(P.x, P.y, '공습 3기 진입!', '#ffcf8a', 15, 96);
}
function sgGunship(a, lv) {   // 건십 출격: the helicopter's shadow hangs over the spirit, rotor turning; cannon and gun fire from above, then it falls in front and goes up in flames
  const DUR = SGR.lv(lv, 10, .3) * (1 + ((P && P.durP) || 0)), BODY = [[1.1, 0], [.9, .28], [.3, .36], [-.4, .3], [-.6, .1], [-2.1, .06], [-2.2, .3], [-2.35, .3], [-2.3, 0], [-2.35, -.3], [-2.2, -.3], [-2.1, -.06], [-.6, -.1], [-.4, -.3], [.3, -.36], [.9, -.28]];
  const H = { x: P.x, y: P.y, ang: Math.atan2(P.fdy, P.fdx), mg: 0, can: .8, rot: 0 };
  pfx({ x: P.x, y: P.y, ground: 1, dur: DUR + 2.2, H, upd: (e, dt) => {
    const h = e.H; h.rot += dt * 26;
    if (e.t < DUR) {
      h.x += (P.x - h.x) * Math.min(1, dt * 2.2); h.y += (P.y - h.y) * Math.min(1, dt * 2.2); h.ang += Math.sin(e.t * .7) * dt * .4; e.x = h.x; e.y = h.y;
      h.mg -= dt; h.can -= dt; if (rnd() < dt * 18) { const an = rnd() * TAU, r = 1.5 + rnd() * 2.5; particle({ x: h.x + Math.cos(an) * r, y: h.y + Math.sin(an) * r, z: 3, vx: Math.cos(an) * 3.5, vy: Math.sin(an) * 3.5, vz: 6, grav: 0, life: .8, size: 8 + rnd() * 6, color: 'rgba(175,160,130,.28)' }); }
      const ts = SGR.near(h.x, h.y, 8.5, 6);
      if (ts.length && h.mg <= 0) { h.mg = .1; const t = ts[(rnd() * ts.length) | 0];
        const s0 = SKM; SKM = e.m; try { dmgMonster(t, P.power * SGR.lv(lv, .4, .03), { color: '#ffe8b0', nofx: true }); } finally { SKM = s0; }
        rgImpact(t, (rnd() - .5) * 2, 2, 0); pfx({ x: t.x, y: t.y, ox: (rnd() - .5) * 60, dur: .08, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, 20); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,235,190,.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X + q.ox, Y - 420); c.lineTo(X, Y); c.stroke(); } }); if (rnd() < .3) sfx('shoot'); }
      if (ts.length && h.can <= 0) { h.can = .75; const t = ts[0]; sgShell(t.x + (rnd() - .5) * .5, t.y + (rnd() - .5) * .5, 0, 1.4, SGR.lv(lv, 1.6, .1), { small: 1 }); }
      return false; }
    if (!h.fall) {   // crash: three tiles in front of the spirit
      let fx_ = P.x + P.fdx * 4, fy_ = P.y + P.fdy * 4; if (solidAt(fx_, fy_)) { fx_ = P.x + P.fdx * 2; fy_ = P.y + P.fdy * 2; }
      h.fall = { sx: h.x, sy: h.y, x: fx_, y: fy_ }; floater(P.x, P.y, '건십 추락!', '#ff9a6a', 16, 96); sfx('dash');
      pfx({ x: h.x, y: h.y, H: h, dur: 1.62, upd: e => { e.x = e.H.x + 1; e.y = e.H.y + 1; return e.t >= e.dur; }, draw: (c, q2) => { if (q2.H.done) return; const hh = q2.H, k = Math.min(1, q2.t / 1.6), z = 420 * (1 - k * k), X = isoX(hh.x, hh.y), Y = isoY(hh.x, hh.y) - z - 40;
        sgVDraw(c, 'veh_gunship_fall', hh.ang, X, Y);
        c.globalCompositeOperation = 'lighter'; const [ex, ey] = [X - Math.cos(hh.ang) * 10, Y - 60]; sgGlow(c, ex, ey, 46, '255,120,40', .85); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3; i++) sgFire(c, ex + (i - 1) * 16, ey + 14 - i * 3, .62 + .1 * (i === 1), .95, i * .31, q2.t * 1.4, i === 2 ? -1 : 1);
        c.globalCompositeOperation = 'source-over'; c.save(); c.translate(X + 6, Y - 92); c.scale(1, .32); c.globalAlpha = .55; c.fillStyle = '#15181b'; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.globalAlpha = 1; c.lineWidth = 7; c.strokeStyle = '#121416'; for (let b = 0; b < 2; b++) { const an = hh.rot * .6 + b * Math.PI / 2; c.beginPath(); c.moveTo(-Math.cos(an) * 160, -Math.sin(an) * 160); c.lineTo(Math.cos(an) * 160, Math.sin(an) * 160); c.stroke(); } c.restore(); } }); }
    const k = Math.min(1, (e.t - DUR) / 1.6); h.x = h.fall.sx + (h.fall.x - h.fall.sx) * k; h.y = h.fall.sy + (h.fall.y - h.fall.sy) * k; h.ang += dt * (3 + 6 * k); e.x = h.x; e.y = h.y;
    for (let i = 0; i < 2; i++) particle({ x: h.x, y: h.y, z: 420 * (1 - k * k) + 70, vx: (rnd() - .5), vy: (rnd() - .5), vz: 25, grav: -10, life: 1.6, size: 18 + rnd() * 10, color: 'rgba(36,34,32,.3)' });
    if (k >= 1 && !h.done) { h.done = 1; const s0 = SKM; SKM = e.m; try { aoe(h.x, h.y, SGR.lv(lv, 4.6, .06) * (P.sgOverT > time ? 1.25 : 1), P.power * SGR.lv(lv, 12, .6), { color: '#ffcf8a', knock: 12, kx: h.x, ky: h.y, burn: P.power * .5, nofx: true }); } finally { SKM = s0; }
      for (const ob of P.sgObj || []) if (ob.armed && !ob.gone && dxy(h.x, h.y, ob.x, ob.y) < 6) later(.2, () => sgDetonate(ob));
      sgNuke(h.x, h.y);
      for (let i = 0; i < 3; i++) later(.9 + i * .3, () => sgExplode(h.x + (rnd() - .5) * 4, h.y + (rnd() - .5) * 4, 1.4, false, true));
      // (규디) the gunship is gone after the blast: no wreck stays behind, only the burning ground
      sgCrater(h.x, h.y, 1.25); sgFireZone(h.x, h.y, 3, 9, .35); return true; }   // the ground is dug out where it came down
    return e.t >= e.dur; },
    draw: (c, q) => { const h = q.H, fall = h.fall ? Math.min(1, (q.t - DUR) / 1.6) : 0, al = (q.t < .6 ? q.t / .6 : 1) * (.4 + fall * .25), sc = 1 - fall * .2;
      // the gunship's shadow, nine tiles nose to tail, laid on the floor under it
      sgVShadow(c, 'veh_gunship_shadow', h.x, h.y, h.ang, al, sc);
      c.save(); c.translate(isoX(h.x, h.y), isoY(h.x, h.y)); c.transform(HW, HH, -HW, HH, 0, 0); c.rotate(h.ang); c.translate(.9 * sc, 0); c.fillStyle = '#0b0d12';
      c.globalAlpha = al * .35; c.beginPath(); c.arc(0, 0, 5 * sc, 0, TAU); c.fill(); c.globalAlpha = al * 1.1;   // the blur of the main rotor and its four blades
      for (let b = 0; b < 4; b++) { c.save(); c.rotate(h.rot + b * Math.PI / 2); c.fillRect(0, -.16 * sc, 5 * sc, .32 * sc); c.restore(); }
      c.restore();
      c.save(); c.translate(isoX(h.x, h.y), isoY(h.x, h.y)); c.transform(HW, HH, -HW, HH, 0, 0); c.rotate(h.ang); c.translate(-4.9 * sc, .15 * sc); c.globalAlpha = al; c.fillStyle = '#0b0d12';
      for (let b = 0; b < 2; b++) { c.save(); c.rotate(h.rot * 1.7 + b * Math.PI / 2); c.fillRect(-.6 * sc, -.07, 1.2 * sc, .14); c.restore(); } c.restore(); c.globalAlpha = 1;
    } });
  floater(P.x, P.y, '건십 출격!', '#ffcf8a', 16, 96); shake(3);
}

/* ----- 버프 (the finger snap) ----- */
function sgSnap(fn) {
  return (a, lv) => sgPlan('snap', [[9, () => { const H = sgHand(sgMe(), 'snap', 9);
    pfx({ x: H.x, y: H.y, z: H.z + 6, dur: .35, draw: (c, q) => { const [X, Y] = sgS(q.x, q.y, q.z), k = q.t / q.dur; c.globalCompositeOperation = 'lighter'; sgGlow(c, X, Y, 26 * (1 - k * .5), '255,230,150', 1 - k); c.fillStyle = `rgba(255,255,235,${1 - k})`; star(c, X, Y, 4 + 14 * k, 1.6, k * 3);
      c.strokeStyle = `rgba(255,220,140,${.8 * (1 - k)})`; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU, r0 = 6 + 16 * k, r1 = r0 + 8 * (1 - k); c.beginPath(); c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); c.stroke(); } } });
    for (let i = 0; i < 8; i++) { const an = rnd() * TAU; particle({ x: H.x, y: H.y, z: H.z + 6, vx: Math.cos(an) * 2, vy: Math.sin(an) * 2, vz: 20 + rnd() * 40, grav: 60, life: .45, size: 2, color: '#ffe8a0', glow: true }); }
    sfx('chime'); fn(a, lv); }]]);
}
function sgOver(a, lv) { setTb('폭약 과충전', 12, [['pow', .18, .01]], lv); P.sgOverT = time + 12; floater(P.x, P.y, '폭약 과충전 · 폭발 범위 +25%', '#ffb070', 15, 84); }
function sgSprint(a, lv) { setTb('전장 질주', 10, [['speed', .3, .01], ['haste', .1, .005]], lv); floater(P.x, P.y, '전장 질주', '#c8f0b0', 15, 84);
  P.invulT = Math.max(P.invulT || 0, time + .3); sgGlide(P.fdx, P.fdy, 2.6, .3, .05); later(.05, () => { P.skT = 99; }); }
function sgSupply(a, lv) { const g = Math.round(P.maxmp * SGR.lv(lv, .3, .015)); P.mp = Math.min(P.maxmp, P.mp + g); if (P.sgAm) P.sgAm.until = Math.max(P.sgAm.until, time + 8); floater(P.x, P.y, `탄약 보급 · 정신력 +${g}`, '#8fd0ff', 15, 84); sgShells(3); }
function sgAdren(a, lv) { const g = Math.round(P.maxmp * SGR.lv(lv, .15, .01)); P.mp = Math.min(P.maxmp, P.mp + g); setTb('아드레날린', 10, [['haste', .25, .01]], lv); floater(P.x, P.y, `아드레날린 · 정신력 +${g}`, '#ff9a8a', 15, 84); }

/* ----- the basic attack: one blast from the shoulder; the loaded special rounds change it ----- */
function sgBasic(t) {
  P.skT = 99; legBasic(); later(.18, () => togHit(t)); P.swing = .25; P.actT = 0;
  const b = curForm().basic, AD = a8Dur(SGK + 'atk_SE', (CHAR_OPT.char_gun_1 || {}).fast), tf = AD * 6.2 / 24;
  later(tf, () => { if (!P.alive) return; if (t && t.alive) setFace(t.x - P.x, t.y - P.y); sgBlast('atk', 6, { n: b.pellets || 5, spread: .3, range: b.range + .9, mult: b.mult, basic: 1, knock: 1.2 }); });
}

function sgTick(dt) {
  sgTickShots(dt); for (const p of projs) if (p.sg) { p.lx = p.x; p.ly = p.y; }
  const pl = P.sgPl;
  if (pl) { const live = P.alive && P.skA === pl.act && (P.skT ?? 99) < skDur(SGK + pl.act + '_SE');
    if (!live) sgFlush(); else { const fr = sgFr(pl.act, P.skT); for (const ev of pl.ev) if (!ev.done && ev.f <= fr) { ev.done = 1; const s0 = SKM; SKM = pl.m; try { ev.fn(ev.f); } finally { SKM = s0; } } if (pl.ev.every(v => v.done)) P.sgPl = null; } }
  const G = P.sgGl;
  if (G && P.alive) { G.t += dt; if (G.t >= 0) { const k0 = clamp((G.t - dt) / G.dur, 0, 1), k1 = clamp(G.t / G.dur, 0, 1), e = k => 1 - Math.pow(1 - k, 2), st = (e(k1) - e(k0)) * G.len;
      const nx = P.x + G.dx * st, ny = P.y + G.dy * st; if (canStand(nx, ny)) { P.x = nx; P.y = ny; } else G.t = G.dur;
      if (rnd() < .5) addGhost(P.x, P.y, P.fdx - P.fdy, (P.fdx + P.fdy) * .5, { dur: .25, col: '255,190,120', al: .35 });
      if (G.t >= G.dur) P.sgGl = null; } }
  if (P.sgAm && P.sgAm.until <= time) P.sgAm = null;
  if (P.sgObj && P.sgObj.length && P.sgObj.every(o => o.gone)) P.sgObj = [];
}

function spiritGunRework() {
  const F = CLASSES.gun.forms[1], S = F.s;
  const IC = {}; for (let i = 0; i < S.length; i++) if (S[i]) IC[S[i].name] = ICONS[`gun:1:${i}`];
  const M = (act, x) => Object.assign({ sgMo: act }, x || {});
  const D = [
    // 산탄 사격
    [0, { name: '벅샷', g: '散', mp: 10, cd: 4, desc: '어깨에 대고 쏘는 넓은 산탄 9발, 발마다 70% 피해와 밀쳐내기', fn: sgBuck, ic: '벅샷', ...M('atk') }],
    [1, { name: '더블 배럴', g: '雙', mp: 16, cd: 7, desc: '두 총열을 한꺼번에 당겨 좁게 몰린 산탄 14발(발마다 78%)을 쏘고 반동으로 살짝 밀려남. 맞은 적은 크게 밀려남', fn: sgDouble, ic: '화염 산탄', ...M('atk') }],
    [2, { name: '슬러그 블래스트', g: '撃', mp: 14, cd: 7, desc: '한 바퀴 돌며 앞으로 나가는 동안 주변 4칸의 적을 앞쪽으로 끌어모은 뒤, 앉아서 부채꼴로 강한 한 발. 4.4칸 안 320% 피해, 1.2초 기절, 멀리 밀쳐냄', fn: sgSlug, ic: '슬러그 블래스트', ...M('lunge') }],
    [3, { name: '블래스트 점프', g: '跳', mp: 16, cd: 9, desc: '발밑을 쏴서 그 폭발을 타고 뒤로 3칸 날아감. 처음 서 있던 자리에 반경 2.1칸 250% 폭발. 공중에 있는 동안 무적', fn: sgJump, ic: '콘커션 블래스트', ...M('jump') }],
    // 속성탄
    [4, { name: '드래곤 브레스', g: '龍', mp: 22, cd: 10, desc: '총구를 휘두르며 불길을 네 번 끊어 쏨(4.2칸, 한 번에 95%와 화상). 불길이 떨어진 바닥은 4초 동안 불타며 0.4초마다 25% 피해', fn: sgBreath, ic: '화염 방사', ...M('spray') }],
    [5, { name: '프로스트 셸', g: '氷', mp: 12, cd: 14, desc: '8초 동안 기본 공격이 냉기 산탄으로 바뀜. 맞은 적은 느려지고, 산탄 6발을 맞으면 1.3초 얼어붙음', fn: sgLoad('frost'), ic: '미니건', ...M('reload') }],
    [6, { name: '썬더 셸', g: '雷', mp: 12, cd: 14, desc: '8초 동안 기본 공격이 전기 산탄으로 바뀜. 쏠 때마다 앞의 적에서 번개가 3번 튀며 각 60% 피해와 짧은 기절', fn: sgLoad('thunder'), ic: '로켓 런처', ...M('reload') }],
    [7, { name: '폭렬 슬러그', g: '爆', mp: 14, cd: 16, desc: '8초 동안 기본 공격이 관통 폭렬탄 한 발로 바뀜. 꿰뚫는 적마다 반경 1.3칸 90% 폭발이 이어짐', fn: sgLoad('boom'), ic: '인페르노', ...M('reload') }],
    // 폭탄
    [8, { name: '그레네이드', g: '彈', mp: 12, cd: 5, rng: 7, desc: '총을 들지 않은 손으로 수류탄을 낮게 굴림. 멈추거나 적에 닿으면 반경 1.9칸 240% 폭발과 화상', fn: (a, lv) => sgThrow(a, lv, 'nade'), ic: '그레네이드', ...M('throw') }],
    [9, { name: '클러스터 밤', g: '集', mp: 18, cd: 9, rng: 7, desc: '굴린 폭탄이 터지며 작은 폭탄 5개(4레벨마다 +1)가 튀어나가 차례로 터짐, 각 120% 피해', fn: (a, lv) => sgThrow(a, lv, 'cluster'), ic: '클러스터 밤', ...M('throw') }],
    [10, { name: '점착 폭약', g: '粘', mp: 16, cd: 8, rng: 7, desc: '조준한 곳 가까운 적에게 폭약을 붙임. 2.4초 뒤 터지며 반경 2.2칸 380% 스플래시 피해', fn: (a, lv) => sgThrow(a, lv, 'sticky'), ic: '파편 수류탄', ...M('throw') }],
    [11, { name: '폭약통', g: '樽', mp: 20, cd: 12, desc: '앞에 나무 폭약통을 내려놓고 뒤로 공중제비를 돌아 빠짐. 공격이나 폭발이 닿으면 반경 3.2칸 600% 대폭발과 불바다. 15초가 지나면 저절로 터짐', fn: sgKeg, ic: '네이팜', ...M('keg') }],
    // 지원 포격
    [12, { name: '박격포', g: '砲', mp: 18, cd: 9, rng: 8, desc: '무전으로 포격을 요청. 조준 지점에 포탄 3발(5레벨마다 +1)이 떨어져 각 반경 2칸 220% 폭발', fn: sgRadio(sgMortar), ic: '박격포', ...M('radio') }],
    [13, { name: '험비 호출', g: '車', mp: 30, cd: 22, desc: '무전으로 험비를 부름. 도착하는 순간 14초 타이머가 켜지고, 주위를 드리프트로 돌며 원 안쪽(플레이어 주변)의 적부터 개틀링건(발마다 28%)과 바주카포(반경 1.8칸 200%)로 공격. 달리는 험비에 치인 적은 차에 붙어 끌려다니며 0.2초마다 35% 피해. 5초가 남으면 미끄러지며 멈춤. 멈춘 험비를 쏘거나 시간이 다 되면 파편과 함께 반경 4칸 700% 대폭발', fn: sgRadio(sgHumvee), ic: '소이탄', ...M('radio') }],
    [14, { name: '에어 스트라이크', g: '空', mp: 36, cd: 24, rng: 8, desc: '무전으로 공습을 요청. 전투기 3대가 V자로 날아가며 그림자가 바닥을 가로지르고, 각자 지나간 자리에 폭탄 13발(4레벨마다 +1)이 떨어져 각 반경 1.8칸 200% 폭발', fn: sgRadio(sgStrike), ic: '에어 스트라이크', ...M('radio') }],
    [15, { name: '건십 출격', g: '翼', mp: 50, cd: 60, desc: '궁극기. 헬기 그림자가 10초 동안 머리 위에 머물며 로터를 돌리고, 위에서 기관포(발마다 40%)와 포탄(160%)을 퍼부음. 시간이 다 되면 앞쪽 4칸에 추락해 반경 4.6칸 1200% 피해와 불바다', fn: sgRadio(sgGunship), ic: '융단 폭격', ...M('radio') }],
    // 토글
    [16, { name: '인센디어리 탄', g: '焼', tog: 'sgInc', aura: [], mpS: .8, mp: 0, cd: 0, desc: '켜 두면 기본 공격과 스킬의 산탄이 맞은 적에게 불을 붙여 지속 피해', ic: '인센디어리', ...M('reload') }],
    [17, { name: '파편 강화', g: '片', tog: 'sgFrag', aura: [['pow', .05, .005]], mpS: .8, mp: 0, cd: 0, desc: '켜 두면 모든 폭발 범위 +12%, 폭발할 때마다 파편 8개가 사방으로 튐(각 30%). 공격력 +5%', ic: '파편 강화', ...M('reload') }],
    [18, { name: '방폭 조끼', g: '甲', tog: 'sgVest', aura: [['dr', .1, .01], ['armor', 20, 3]], mpS: .6, mp: 0, cd: 0, desc: '켜 두면 받는 피해 -10%(레벨마다 -1%), 방어 +20', ic: '방폭 조끼', ...M('reload') }],
    [19, { name: '재장전 숙련', g: '裝', tog: 'sgRel', aura: [['haste', .15, .015]], mpS: .6, mp: 0, cd: 0, desc: '켜 두면 공격 속도 +15%(레벨마다 +1.5%), 장전한 속성탄이 50% 더 오래 감', ic: '재장전 숙련', ...M('reload') }],
    // 버프
    [20, { name: '폭약 과충전', g: '充', mp: 18, cd: 24, desc: '손가락을 튕겨 12초 동안 공격력 +18%, 모든 폭발 범위 +25%, 폭발 피해 +15%', fn: sgSnap(sgOver), ic: '폭약 과충전', ...M('snap') }],
    [21, { name: '전장 질주', g: '走', mp: 12, cd: 18, desc: '손가락을 튕기고 앞으로 2.6칸 짧게 돌진. 10초 동안 이동 속도 +30%, 공격 속도 +10%', fn: sgSnap(sgSprint), ic: '전장 질주', ...M('snap') }],
    [22, { name: '탄약 보급', g: '補', mp: 0, cd: 22, desc: '손가락을 튕겨 최대 정신력의 30%(레벨마다 +1.5%)를 바로 채우고, 장전한 속성탄을 8초 이상으로 늘림', fn: sgSnap(sgSupply), ic: '중장갑', ...M('snap') }],
    [23, { name: '아드레날린', g: '奮', mp: 0, cd: 26, desc: '손가락을 튕겨 최대 정신력의 15%(레벨마다 +1%)를 채우고 10초 동안 공격 속도 +25%', fn: sgSnap(sgAdren), ic: '전투 흥분', ...M('snap') }]
  ];
  const G = GAUGE['gun:1']; if (G) G.fin = '더블 배럴';
  for (const [i, o] of D) {
    const s = S[i] || (S[i] = {}); for (const k of Object.keys(s)) delete s[k];
    const ic = IC[o.ic]; delete o.ic; Object.assign(s, { cd: 0 }, o);
    if (G && s.name === G.fin) { s.fin = 1; s.desc += ` · [${G.n} 마무리] 모은 ${G.n}을 모두 써서 중첩마다 피해 +${Math.round(G.per * 100)}%, ${G.tip}`; }
    if (ic != null) ICONS[`gun:1:${i}`] = ic;
  }
  S.length = 24; for (let i = 24; i < 40; i++) delete ICONS[`gun:1:${i}`];
  const LINES = [['산탄 사격', '#ffd9a0', [0, 1, 2, 3]], ['속성탄', '#ff9a5a', [4, 5, 6, 7]], ['폭탄', '#e8c070', [8, 9, 10, 11]], ['지원 포격', '#b8d890', [12, 13, 14, 15]], ['토글', '#c8b0ff', [16, 17, 18, 19]], ['버프', '#8fd0ff', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  SK_LINES.gun[1] = LINES;
  try { const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.gun[1] = o; } catch (_) {}
  CHAR_OPT.char_gun_1 = { real: 1, sh: 14 };
  try { for (const k in SGV_MAN) sgVImg(k); } catch (_) {}   // vehicle and explosion sheets load ahead of the first use
  // hooks: each skill plays its own sheet; the basic attack is the shouldered blast; the rounds and placed things tick with the allies
  const SM0 = skMotion; skMotion = function (sk) { if (SGR.on() && sk && sk.sgMo) { if (sk.tog) { P.skT = 99; return; } sgMo(sk.sgMo); return; } return SM0.apply(this, arguments); };
  const US0 = useSkill; useSkill = function (i, auto, at) {
    if (!SGR.on()) return US0.apply(this, arguments);
    const sk = curForm().s[i], key = P.form + ':' + i, was = !!(P.tog && P.tog[key]);
    try { return US0.apply(this, arguments); } finally { if (sk && sk.tog && !was && P.tog && P.tog[key]) sgMo('reload'); }
  };
  const BA0 = basicAttack; basicAttack = function (t) { if (SGR.on() && t && t.alive && !(mainSkillIdx() >= 0)) return sgBasic(t); return BA0.apply(this, arguments); };
  const RT0 = rgTickShots; rgTickShots = function (dt) { RT0(dt); for (const p of projs) if (p.rg) { p.lx = p.x; p.ly = p.y; } };
  const UA0 = updAllies; updAllies = function (dt) { UA0(dt); try { if (P && P.cls === 'gun' && (P.form === 1 || P.sgObj || P.sgPl)) sgTick(dt); } catch (e) { console.warn('sgTick', e); } };
  const DP0 = drawProj; drawProj = function (c, p) { if (p && p.sg) return sgDrawShot(c, p); return DP0(c, p); };
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.sg2 = P.sg2 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments);
    P.sg2 = save ? (save.sg2 || 0) : 1; P.sgObj = []; P.sgPl = null; P.sgAm = null;
    if (P.cls === 'gun' && P.sg2 < 1) {   // the spirit tree was rebuilt: its old points come back once
      let n = 0; for (const k in P.skills) if (k.startsWith('1:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      P.skills['1:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1);
      if (P.bars && P.bars[1]) P.bars[1] = P.bars[1].map(() => null); if (P.atk && P.atk[1]) P.atk[1] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('1:')) delete P.tog[k];
      setTimeout(() => toast('스피릿 스킬이 산탄 사격·속성탄·폭탄·지원 포격·토글·버프 24개로 새로 바뀌어 스피릿 스킬 포인트를 모두 돌려받았어요', 'gold'), 2600);
    }
    P.sg2 = 1; return r;
  };
}

/* ===== 레인저 손질 (규디, 2026-12-08): shorter cooldowns, longer moves, 쇼타임 walks forward ===== */
const RG_CD = { '권총 타격': 2, '스냅 킥': 3, '윈드밀': 5.5, '건카타': 5.5, '크로스 파이어': 3, '헤드샷': 4, '불스아이': 5.5, '쇼타임': 7, '회피 사격': 3.5, '연막 돌진': 6, '데스 플립': 8,
  '부대 출동': 30, '건호크': 6, '데스페라도': 13, '현상금 사냥': 7, '패닝 샷': 6.5, '리로드': 16, '데드아이': 22, '하이 눈': 19, '패스트 드로우': 21 };
const RG_DESC = [['앞으로 2.8칸 미끄러져', '앞으로 4칸 미끄러져'], ['앞으로 2.4칸 미끄러지고', '앞으로 3.6칸 미끄러지고'], ['3.8칸 돌진', '5.4칸 돌진']];
function rgTune() {
  for (const s of CLASSES.gun.forms[0].s) { if (!s || s.tog) continue; if (RG_CD[s.name] != null) s.cd = RG_CD[s.name];
    if (s.desc) { for (const [a, b] of RG_DESC) s.desc = s.desc.replace(a, b); if (s.name === '쇼타임' && !s.desc.startsWith('앞으로')) s.desc = '앞으로 3.2칸 걸어 나가며 ' + s.desc; } }
}

/* ===== 레인저 타격감 · 버프 · 건호크 FX (규디, 2026-12-08) ===== */
const RG_HITS = { t: 0 };
// a round landing: a hot flash, a shock ring on the target, spray thrown on along the shot, sparks back off the hit face, and the target jolted
function rgImpact2(m, vx, vy, big) {
  const z = m.def.h * .5, l = Math.hypot(vx, vy) || 1, ux = vx / l, uy = vy / l, s = big ? 1.75 : 1.05, arm = !!m.def.armor;
  let sx = (ux - uy) * HW, sy = (ux + uy) * HH; const sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
  pfx({ x: m.x, y: m.y, z, s, sa: Math.atan2(sy, sx), dur: big ? .22 : .13, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 2), X = isoX(q.x, q.y), Y = isoY(q.x, q.y) - q.z;
    c.globalCompositeOperation = 'lighter';
    rgGlow(c, X, Y, 28 * q.s * (1 + e * .5), '255,180,100', .8 * (1 - k)); rgGlow(c, X, Y, 10 * q.s, '255,255,245', 1 - k * k);
    c.strokeStyle = `rgba(255,236,200,${.9 * (1 - k)})`; c.lineWidth = (2.4 * (1 - k) + .6) * q.s; c.beginPath(); c.ellipse(X, Y, (5 + 22 * e) * q.s, (3 + 11 * e) * q.s, 0, 0, TAU); c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const an = q.sa + (i - 3) * .2, r0 = (3 + 16 * e) * q.s, r1 = r0 + (11 + 7 * (i % 2)) * q.s * (1 - k * .6);
      c.strokeStyle = `rgba(255,${235 - i * 6},${190 - i * 12},${1 - k})`; c.lineWidth = (i === 3 ? 2.4 : 1.5) * Math.min(1.4, q.s); c.beginPath(); c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); c.stroke(); } } });
  const n = big ? 18 : 9, a0 = Math.atan2(uy, ux);
  for (let i = 0; i < n; i++) { const fw = i < n * .6, an = (fw ? a0 : a0 + Math.PI) + (rnd() - .5) * (fw ? 1.1 : 2.2), sp = (fw ? 4.5 : 2) + rnd() * 5;
    particle({ x: m.x, y: m.y, z, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 15 + rnd() * 85, grav: 340, life: .18 + rnd() * .28, size: 1.3 + rnd() * 1.6, color: arm ? (rnd() < .6 ? '#fff2c8' : '#ffb050') : (rnd() < .5 ? '#ffd890' : '#ff8a3a'), glow: true }); }
  pfx({ x: m.x + ux * .25, y: m.y + uy * .25, z, dur: big ? .7 : .45, r0: big ? 9 : 6, draw: (c, q) => { const k = q.t / q.dur; rgPuffDraw(c, isoX(q.x, q.y), isoY(q.x, q.y) - q.z - 8 * k, q.r0 + 16 * Math.sqrt(k), .32 * (1 - k), '150,140,128'); } });
  if (m.alive && !m.def.boss) { const j = big ? 3.4 : 1.5; m.kx = (m.kx || 0) + ux * j; m.ky = (m.ky || 0) + uy * j; }
  if (big) { shake(2.6); stopFrame(.04); rgDust(m.x, m.y, .5, 5, '120,105,90'); }
  else if (time - RG_HITS.t > .08) { RG_HITS.t = time; shake(1.2); stopFrame(.012); }
}
// the round in flight: a long hot streak, a soft outer bloom, a bright head
function rgDrawShot2(c, p) {
  const X = isoX(p.x, p.y), Y = isoY(p.x, p.y) - p.z; let sx = (p.vx - p.vy) * HW, sy = (p.vx + p.vy) * HH; const l = Math.hypot(sx, sy) || 1; sx /= l; sy /= l;
  const tl = Math.min(p.trail ? 26 : p.big ? 74 : 50, Math.hypot(isoX(p.x, p.y) - isoX(p.ox, p.oy), isoY(p.x, p.y) - isoY(p.ox, p.oy)) + 2);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const g0 = c.createLinearGradient(X - sx * tl, Y - sy * tl, X, Y); g0.addColorStop(0, 'rgba(255,140,60,0)'); g0.addColorStop(1, 'rgba(255,170,80,.45)');
  c.strokeStyle = g0; c.lineWidth = p.big ? 8 : 4.5; c.beginPath(); c.moveTo(X - sx * tl, Y - sy * tl); c.lineTo(X, Y); c.stroke();
  const g = c.createLinearGradient(X - sx * tl * .8, Y - sy * tl * .8, X, Y); g.addColorStop(0, 'rgba(255,210,130,0)'); g.addColorStop(1, 'rgba(255,250,230,1)');
  c.strokeStyle = g; c.lineWidth = p.big ? 3.4 : 2; c.beginPath(); c.moveTo(X - sx * tl * .8, Y - sy * tl * .8); c.lineTo(X, Y); c.stroke();
  rgGlow(c, X, Y, p.big ? 16 : 8, '255,215,150', .9); rgGlow(c, X, Y, p.big ? 5 : 3, '255,255,250', 1); c.restore();
}
// a heavy skill round leaves the barrel: the air it shoves out, a ring of dust at the feet, a kick through the camera
function rgShove(M, e) {
  pfx({ x: M.x, y: M.y, z: M.z, sa: M.sa, dur: .22, draw: (c, q) => { const k = q.t / q.dur, e2 = 1 - Math.pow(1 - k, 2), X = isoX(q.x, q.y), Y = isoY(q.x, q.y) - q.z; c.globalCompositeOperation = 'lighter';
    c.save(); c.translate(X, Y); c.rotate(q.sa); for (let i = 0; i < 3; i++) { const d = (10 + 46 * e2) * (1 - i * .22); c.strokeStyle = `rgba(255,${230 - i * 20},${190 - i * 30},${(.75 - i * .2) * (1 - k)})`; c.lineWidth = 2.6 - i * .6; c.beginPath(); c.ellipse(d, 0, 4 + 8 * e2, 9 + 24 * e2 * (1 - i * .2), 0, -1.3, 1.3); c.stroke(); }
    c.restore(); rgGlow(c, X, Y, 40 * (1 - k * .5), '255,200,130', .4 * (1 - k)); } });
  rgDust(e.x, e.y, .45, 4); shake(2.2);
}
/* ----- 버프: each cast lands with a sigil on the floor, a column of light, a burst of motes; while it lasts, its own sign stays on him ----- */
function rgBuffBurst(rgb, o = {}) {
  const x = P.x, y = P.y;
  pfx({ x, y, dur: .95, rgb, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 3), X = isoX(q.x, q.y), Y = isoY(q.x, q.y), a = k < .1 ? k / .1 : 1 - (k - .1) / .9, R = 18 + 52 * e;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${q.rgb},${.9 * a})`;
    for (const [r, w] of [[R, 2.4], [R * .72, 1.4]]) { c.lineWidth = w; c.beginPath(); c.ellipse(X, Y, r, r * .5, 0, 0, TAU); c.stroke(); }
    c.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + q.t * 2.2; c.beginPath(); c.moveTo(X + Math.cos(an) * R * .72, Y + Math.sin(an) * R * .36); c.lineTo(X + Math.cos(an) * R * .95, Y + Math.sin(an) * R * .475); c.stroke(); }
    rgGlow(c, X, Y, R * 1.1, q.rgb, .25 * a);
    if (k < .55) { const b = 1 - k / .55, H = 190 * (.6 + .4 * e), W = 26 * b + 6, g = c.createLinearGradient(X, Y - H, X, Y); g.addColorStop(0, `rgba(${q.rgb},0)`); g.addColorStop(.6, `rgba(${q.rgb},${.55 * b})`); g.addColorStop(1, `rgba(255,255,255,${.8 * b})`);
      c.fillStyle = g; c.beginPath(); c.ellipse(X, Y - H / 2, W / 2, H / 2, 0, 0, TAU); c.fill(); }
    c.restore(); } });
  for (let i = 0; i < 22; i++) { const an = rnd() * TAU, r = .2 + rnd() * .9; particle({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r, z: 4 + rnd() * 20, vx: Math.cos(an) * .4, vy: Math.sin(an) * .4, vz: 60 + rnd() * 110, grav: -10, life: .7 + rnd() * .6, size: 2 + rnd() * 2.2, color: `rgb(${rgb})`, glow: true }); }
  ring(x, y, 1.8, `rgba(${rgb},.8)`, .45, 3); rgDust(x, y, .7, 8); shake(3.2); flash(.1, rgb); stopFrame(.05); sfx('skill');
}
// a sign that stays on him while the buff lasts
function rgBuffAura(key, dur, draw) {
  if (P['rgAura_' + key]) P['rgAura_' + key].dur = 0;
  const e = pfx({ x: P.x, y: P.y, dur, upd: (q, dt) => { q.x = P.x; q.y = P.y; return !P.alive || q.t >= q.dur || P.cls !== 'gun' || P.form !== 0; }, draw: (c, q) => { const a = Math.min(1, q.t / .3, (q.dur - q.t) / .5); if (a > 0) draw(c, isoX(q.x, q.y), isoY(q.x, q.y) - (P.z || 0), q.t, a); } });
  P['rgAura_' + key] = e;
}
function rgReload2(a, lv) {
  rgReload(a, lv); rgBuffBurst('120,190,255');
  // six rounds swing in around him and snap into the cylinders
  for (let i = 0; i < 6; i++) later(i * .06, () => { const an0 = i / 6 * TAU; pfx({ x: P.x, y: P.y, an0, dur: .42, draw: (c, q) => { const k = q.t / q.dur, r = 70 * (1 - k * k), an = q.an0 + k * 4, X = isoX(P.x, P.y) + Math.cos(an) * r, Y = isoY(P.x, P.y) - 34 + Math.sin(an) * r * .5;
      c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 12, '140,200,255', .9 * (1 - k * .5)); c.fillStyle = '#e8c070'; c.save(); c.translate(X, Y); c.rotate(an + 1.57); c.fillRect(-1.6, -4, 3.2, 8); c.fillStyle = '#b08040'; c.fillRect(-1.6, 2, 3.2, 2); c.restore(); } });
    later(.42, () => { sparks(P.x, P.y, '#bfe0ff', 3, 34); sfx('pickup'); }); });
  rgBuffAura('load', 20, (c, X, Y, t, a) => { const n = P.rgLoad || 0; if (!n) return; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const an = t * 3 + i / Math.max(1, n) * TAU, px = X + Math.cos(an) * 20, py = Y - 30 + Math.sin(an) * 9; rgGlow(c, px, py, 9, '130,195,255', .8 * a); c.fillStyle = `rgba(230,240,255,${a})`; c.beginPath(); c.arc(px, py, 2.2, 0, TAU); c.fill(); } });
}
function rgEye2(a, lv) {
  rgEye(a, lv); rgBuffBurst('255,110,70');
  pfx({ x: P.x, y: P.y, dur: .7, top: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 3), X = isoX(P.x, P.y), Y = isoY(P.x, P.y) - 40, r = 150 - 120 * e, al = k < .7 ? 1 : (1 - k) / .3;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,90,60,${.9 * al})`; c.lineWidth = 2.2; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(X, Y, r * .62, 0, TAU); c.stroke();
    for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + k * 1.6; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X + Math.cos(an) * r * .35, Y + Math.sin(an) * r * .35); c.lineTo(X + Math.cos(an) * r * 1.25, Y + Math.sin(an) * r * 1.25); c.stroke(); }
    rgGlow(c, X, Y, 30, '255,120,80', .6 * al); c.restore(); } });
  rgBuffAura('eye', Math.max(1, (P.rgEyeT || time) - time), (c, X, Y, t, a) => { c.save(); c.globalCompositeOperation = 'lighter'; const Y0 = Y - 92, r = 9 + Math.sin(t * 5) * 1.5;
    c.strokeStyle = `rgba(255,100,70,${.85 * a})`; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y0, r, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + t; c.beginPath(); c.moveTo(X + Math.cos(an) * (r - 3), Y0 + Math.sin(an) * (r - 3)); c.lineTo(X + Math.cos(an) * (r + 5), Y0 + Math.sin(an) * (r + 5)); c.stroke(); }
    rgGlow(c, X, Y0, 14, '255,90,60', .5 * a); c.fillStyle = `rgba(255,220,200,${a})`; c.beginPath(); c.arc(X, Y0, 1.8, 0, TAU); c.fill(); c.restore(); });
}
function rgNoon2(a, lv) {
  rgNoon(a, lv); rgBuffBurst('255,214,130');
  pfx({ x: P.x, y: P.y, dur: .9, top: (c, q) => { const k = q.t / q.dur, X = isoX(P.x, P.y), Y = isoY(P.x, P.y) - 120, al = k < .15 ? k / .15 : 1 - (k - .15) / .85;   // the noon sun over his hat
    c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 70, '255,220,150', .7 * al); rgGlow(c, X, Y, 18, '255,255,240', al);
    c.strokeStyle = `rgba(255,230,170,${.8 * al})`; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + q.t * .8, r0 = 22, r1 = r0 + (i % 2 ? 26 : 46) * (.6 + .4 * Math.sin(q.t * 9 + i)); c.beginPath(); c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); c.stroke(); }
    c.restore(); } });
  rgBuffAura('noon', 12, (c, X, Y, t, a) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const k = (t * .9 + i * .5) % 1; c.strokeStyle = `rgba(255,210,130,${.55 * (1 - k) * a})`; c.lineWidth = 1.8; c.beginPath(); c.ellipse(X, Y, 10 + 22 * k, 5 + 11 * k, 0, 0, TAU); c.stroke(); }
    if (P.walk > 0 && rnd() < .3) particle({ x: P.x, y: P.y, z: 2, vx: (rnd() - .5), vy: (rnd() - .5), vz: 20, grav: 60, life: .4, size: 2, color: '#ffd890', glow: true }); c.restore(); });
}
function rgDraw2(a, lv) {
  rgDraw(a, lv); rgBuffBurst('190,230,255');
  for (let i = 0; i < 3; i++) pfx({ x: P.x, y: P.y, ph: i / 3 * TAU, dur: .6, draw: (c, q) => { const k = q.t / q.dur, X = isoX(P.x, P.y), Y = isoY(P.x, P.y); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';   // spiralling streaks up round him
    for (let j = 0; j < 10; j++) { const u = k - j * .02; if (u < 0) continue; const an = q.ph + u * 14, r = 26 * (1 - u * .4), px = X + Math.cos(an) * r, py = Y - 8 - u * 120 + Math.sin(an) * r * .45; c.fillStyle = `rgba(210,240,255,${(1 - j / 10) * (1 - k)})`; c.beginPath(); c.arc(px, py, 3 - j * .22, 0, TAU); c.fill(); }
    c.restore(); } });
  rgBuffAura('draw', 10, (c, X, Y, t, a) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let h = 0; h < 2; h++) { const an = t * 9 + h * Math.PI, px = X + Math.cos(an) * 16, py = Y - 32 + Math.sin(an) * 6; rgGlow(c, px, py, 8, '200,235,255', .8 * a); c.fillStyle = `rgba(240,250,255,${a})`; c.beginPath(); c.arc(px, py, 1.6, 0, TAU); c.fill(); } c.restore(); });
}
/* ----- 건호크, bigger: the guns fly out wider and farther inside large rings of light, trailing ribbons of gold and shedding sparks; a flash when they leave the hands and when they come home ----- */
function rgHawkRing2(c, X, Y, ang, a, back) {
  if (a <= 0) return; const RX = 42, RY = 19, A0 = back ? Math.PI : 0;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [rx, ry, w, al] of [[RX, RY, 3, .5], [RX * .78, RY * .78, 1.4, .35]]) { c.globalAlpha = al * a; c.strokeStyle = 'rgba(255,214,140,1)'; c.lineWidth = w; c.beginPath(); c.ellipse(X, Y, rx, ry, 0, A0, A0 + Math.PI); c.stroke(); }
  if (!back) { rgGlow(c, X, Y, 56, '255,190,110', .35 * a); rgGlow(c, X, Y, 22, '255,240,210', .5 * a); }
  for (let h = 0; h < 3; h++) { const hd = ang * 1.4 + h * TAU / 3;
    for (let i = 0; i < 18; i++) { const an = hd - i * .09, nrm = ((an % TAU) + TAU) % TAU, isBack = nrm > Math.PI; if (isBack !== !!back) continue;
      const px = X + Math.cos(an) * RX, py = Y + Math.sin(an) * RY, al = (1 - i / 18) * a; c.globalAlpha = al; c.fillStyle = i ? 'rgba(255,205,120,1)' : 'rgba(255,252,235,1)'; c.beginPath(); c.arc(px, py, 3.6 - i * .17, 0, TAU); c.fill(); if (!i) rgGlow(c, px, py, 14, '255,230,170', .9 * a); } }
  c.restore();
}
function rgHawkGun2(dx, dy, sd) {
  const px = -dy * sd, py = dx * sd, x0 = P.x + dx * .4 + px * .25, y0 = P.y + dy * .4 + py * .25;
  pfx({ x: x0, y: y0, dur: .25, draw: (c, q) => { const k = q.t / q.dur, X = isoX(q.x, q.y), Y = isoY(q.x, q.y) - 34; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 60 * (1 - k * .4), '255,210,140', .8 * (1 - k)); c.strokeStyle = `rgba(255,236,190,${1 - k})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, Y + 30, 14 + 50 * k, 7 + 25 * k, 0, 0, TAU); c.stroke(); } });
  if (sd > 0) { shake(3); flash(.06, '255,220,160'); }
  pfx({ x: x0, y: y0, x0, y0, dx, dy, px, py, sd, out: .46, back: .66, len: 6.2, bow: 1.7, tick: 0, hold: new Set(), dur: 1.12, ang: sd * .8, tr: [], caught: 0,
    upd: (e, dt) => { const k = e.t; let x, y; e.ang += dt * 30 * e.sd;
      if (k <= e.out) { const f = 1 - Math.pow(1 - k / e.out, 2), b = Math.sin(Math.PI * f) * e.bow; x = e.x0 + e.dx * e.len * f + e.px * b; y = e.y0 + e.dy * e.len * f + e.py * b; }
      else { const f = Math.min(1, (k - e.out) / e.back), ox = e.x0 + e.dx * e.len, oy = e.y0 + e.dy * e.len, g = f * f, b = Math.sin(Math.PI * f) * e.bow * .8;
        x = ox + (P.x - ox) * g - e.px * b; y = oy + (P.y - oy) * g - e.py * b; }
      const vx = x - e.x, vy = y - e.y; e.x = x; e.y = y; e.tick -= dt; const back = k > e.out;
      e.tr.push([x, y]); if (e.tr.length > 16) e.tr.shift();
      if (rnd() < dt * 40) particle({ x, y, z: 38, vx: (rnd() - .5) * 2, vy: (rnd() - .5) * 2, vz: 10 + rnd() * 40, grav: 160, life: .35 + rnd() * .3, size: 1.6 + rnd() * 1.4, color: rnd() < .5 ? '#ffe6a8' : '#ffb050', glow: true });
      for (const m of monsters) if (m.alive && !m.def.boss && dxy(e.x, e.y, m.x, m.y) < m.def.r + 1.05) { if (!back) { m.kx = e.dx * 8; m.ky = e.dy * 8; } else e.hold.add(m); }
      if (back) for (const m of e.hold) if (m.alive && dxy(e.x, e.y, m.x, m.y) < 2.4) { let nx = m.x + vx * .85, ny = m.y + vy * .85; const rx = nx - P.x, ry = ny - P.y, rl = Math.hypot(rx, ry), R0 = 1.25 + m.def.r * .5;
        if (rl < R0) { let ux = (rl > .05 ? rx / rl : 0) + e.dx * 1.2, uy = (rl > .05 ? ry / rl : 0) + e.dy * 1.2; const ul = Math.hypot(ux, uy) || 1; nx = P.x + ux / ul * R0; ny = P.y + uy / ul * R0; }
        if (canStand(nx, ny, m)) { m.x = nx; m.y = ny; } }
      if (e.tick <= 0) { e.tick = .1; for (const m of monsters) if (m.alive && dxy(e.x, e.y, m.x, m.y) < 1.15 + m.def.r * .5) { dmgMonster(m, P.power * (back ? .3 : .35), { color: '#ffd27a', nofx: true }); rgImpact2(m, vx || e.dx, vy || e.dy, false); } }
      if (!e.caught && k > e.out + e.back * .92) { e.caught = 1; const X0 = P.x, Y0 = P.y;   // caught: a flash in the hands and a ring of light
        pfx({ x: X0, y: Y0, dur: .3, draw: (c, q) => { const kk = q.t / q.dur, X = isoX(P.x, P.y), Y = isoY(P.x, P.y) - 34; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 50 * (1 - kk * .3), '255,220,150', .8 * (1 - kk)); c.strokeStyle = `rgba(255,236,190,${1 - kk})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y + 30, 12 + 40 * kk, 6 + 20 * kk, 0, 0, TAU); c.stroke(); } });
        if (e.sd > 0) { shake(2.5); sfx('pickup'); } }
      return e.t >= e.dur; },
    draw: (c, e) => { const al = Math.min(1, e.t / .08, (e.dur - e.t) / .12); if (al <= 0) return;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';   // the ribbon of light behind the gun
      for (const [w, col, f] of [[16, '255,170,80', .22], [7, '255,220,150', .5], [2.5, '255,250,235', .9]]) { for (let i = 1; i < e.tr.length; i++) { const [ax, ay] = e.tr[i - 1], [bx, by] = e.tr[i], u = i / e.tr.length;
          c.strokeStyle = `rgba(${col},${f * u * al})`; c.lineWidth = w * (.3 + .7 * u); c.beginPath(); c.moveTo(isoX(ax, ay), isoY(ax, ay) - 38); c.lineTo(isoX(bx, by), isoY(bx, by) - 38); c.stroke(); } }
      c.restore();
      const X = isoX(e.x, e.y), Y = isoY(e.x, e.y) - 38; rgHawkRing2(c, X, Y, e.ang, al, 1); c.globalCompositeOperation = 'source-over';
      for (let b = 4; b >= 0; b--) { c.save(); c.globalAlpha = (b ? .18 : 1) * al; c.translate(X, Y); c.rotate(e.ang - b * .32 * e.sd); if (e.sd < 0) c.scale(1, -1); rgRevolver(c, 1.75); c.restore(); }
      rgHawkRing2(c, X, Y, e.ang, al); } });
}
function rgFxTune() {
  rgImpact = rgImpact2; rgDrawShot = rgDrawShot2; rgHawkGun = rgHawkGun2;
  const RF0 = rgFire; rgFire = function (e, act, fr, side, mult, o = {}) { const r = RF0(e, act, fr, side, mult, o); if (o.big && mult > 0 && e === RGE) { const M = rgMuz(e, act, fr, side); if (M) rgShove(M, e); } return r; };
  const FL0 = rgFlashDraw; rgFlashDraw = function (c, X, Y, ang, s, k, seed) { return FL0(c, X, Y, ang, P && P.cls === 'gun' && P.form === 0 ? s * 1.3 : s, k, seed); };
  const BF = { '리로드': rgReload2, '데드아이': rgEye2, '하이 눈': rgNoon2, '패스트 드로우': rgDraw2 };
  for (const s of CLASSES.gun.forms[0].s) if (s && BF[s.name]) s.fn = BF[s.name];
  const hk = CLASSES.gun.forms[0].s.find(s => s && s.name === '건호크'); if (hk && hk.desc) hk.desc = hk.desc.replace('적을 5칸 밀어냈다가', '적을 6칸 밀어냈다가');
}
