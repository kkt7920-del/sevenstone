/* ===================== 매지션 (mage form 0): 8-direction sheets, 24 spells with their own effects ===================== */
const MGR = { on: () => !!P && P.cls === 'mage' && P.form === 0, tog: i => !!(P && P.cls === 'mage' && P.form === 0 && P.tog && P.tog['0:' + i] && skLv(0, i)) };
const MGK = 'char_mage_0_', MG_LOCK = /^(raise|ground|chant)$/;
const MGC = { fire: '255,140,50', fire2: '255,214,120', ice: '150,220,255', ice2: '225,246,255', elec: '160,180,255', elec2: '235,240,255', arc: '190,120,255', arc2: '245,210,255', water: '80,165,255', water2: '210,238,255' };
function mgMo(act) { if (!P.alive || !MGR.on()) return; P.skT = 0; P.skA = act; if (!A8[MGK + act + '_SE']) a8Want(MGK + act + '_'); }
const mgSX = (x, y) => isoX(x, y), mgSY = (x, y) => isoY(x, y);
const mgRX = r => r * 45.25, mgRY = r => r * 22.63;
function mgEll(c, X, Y, r, k = 1) { c.beginPath(); c.ellipse(X, Y, mgRX(r) * k, mgRY(r) * k, 0, 0, TAU); }
function mgSnd(el, v = 1.6) { try { if (sOK() && ELEM_SND[el]) sMul(v, ELEM_SND[el]); } catch (_) { } }
function mgTip(h) { return { x: P.x + P.fdx * .42, y: P.y + P.fdy * .42, z: h || 64 }; }
function mgNear(x, y, r, n, skip) { return monsters.filter(m => m.alive && !(skip && skip.has(m)) && dxy(x, y, m.x, m.y) < r + m.def.r * .5).sort((p, q) => dxy(x, y, p.x, p.y) - dxy(x, y, q.x, q.y)).slice(0, n || 99); }
function mgDmg(m, mult, o = {}) { if (!m.alive) return 0; const r = dmgMonster(m, P.power * mult, Object.assign({ nofx: true }, o)); if (m.flash > .05) m.flash = .05; applyO(m, Object.assign({ kx: o.kx ?? P.x, ky: o.ky ?? P.y }, o)); return r; }
function mgEmbers(x, y, z, rgb, n, sp = 2.6, up = 90) { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = .5 + rnd() * sp; particle({ x, y, z: z + rnd() * 10, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 30 + rnd() * up, grav: 120, life: .35 + rnd() * .5, size: 1.6 + rnd() * 2.6, color: `rgb(${rgb})`, glow: true, streak: rnd() < .5 }); } }
// smoke, dust and mist as soft billowing puffs that swell and thin out (drawn together in one layer)
let MG_PUFF = [], MG_PUFFE = null;
function mgPuff(o) {
  if (MG_PUFF.length > (window.MB_BUILD === 'mobile' ? (OPT.fxLow ? 110 : 200) : 420)) MG_PUFF.shift();
  const p = Object.assign({ t: 0, life: 1, vx: 0, vy: 0, vz: 20, z: 10, size: 10, grow: 1.4, a: .35, col: '60,50,46' }, o);
  if (o.color && /rgba?\(/.test(o.color)) { const v = o.color.replace(/rgba?\(|\)/g, '').split(',').map(x => x.trim()); p.col = v.slice(0, 3).join(','); p.a = Math.min(.6, (+v[3] || .3) * 1.7); } else if (o.color) p.col = '230,240,255';
  p.size = (o.size || 10) * 1.15; MG_PUFF.push(p);
  if (!MG_PUFFE || !SKFX.includes(MG_PUFFE)) MG_PUFFE = pfx({ x: 0, y: 0, dur: 1e9, upd: (e, dt) => { for (const q of MG_PUFF) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= .985; q.vy *= .985; q.vz *= .99; } MG_PUFF = MG_PUFF.filter(q => q.t < q.life); return !MG_PUFF.length; },
    top: c => { c.globalCompositeOperation = 'source-over'; for (const q of MG_PUFF) { const k = q.t / q.life, al = q.a * (k < .15 ? k / .15 : 1) * (1 - k); if (al <= .005) continue; rgGlow(c, mgSX(q.x, q.y), mgSY(q.x, q.y) - q.z, q.size * (1 + k * q.grow), q.col, al); } c.globalAlpha = 1; } });
}
function mgSmoke(x, y, z, n, col = '70,60,60') { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = .2 + rnd() * .9; mgPuff({ x, y, z: z + rnd() * 12, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .6, vz: 15 + rnd() * 35, life: .9 + rnd() * .8, size: 10 + rnd() * 12, col, a: .34 }); } }
// which element a colour belongs to
const MG_EL = rgb => rgb === MGC.fire || rgb === MGC.fire2 ? 'fire' : rgb === MGC.ice || rgb === MGC.ice2 ? 'ice' : rgb === MGC.elec || rgb === MGC.elec2 ? 'elec' : rgb === MGC.water || rgb === MGC.water2 ? 'water' : 'arc';
const MG_TINT = { fire: 'rgb(255,120,40)', ice: 'rgb(150,215,255)', elec: 'rgb(120,150,255)', water: 'rgb(90,160,255)', arc: 'rgb(190,120,255)' };
let MG_STOP = 0;
// a hit on a monster: the body takes the element's colour (not a white blank), recoils, and the element reacts on it
function mgHitFx(m, rgb, big) {
  const el = MG_EL(rgb), z = m.def.h * .5; m.flash = Math.min(m.flash || 0, .03); m.mgTint = MG_TINT[el]; m.mgTintT = time + (big ? .26 : .16);
  if (!m.def.boss) { const dx = m.x - P.x, dy = m.y - P.y, l = Math.hypot(dx, dy) || 1, k = big ? 2.2 : .9; m.kx = (m.kx || 0) + dx / l * k; m.ky = (m.ky || 0) + dy / l * k; }   // a jolt away from the blow
  if (big && time > MG_STOP) { MG_STOP = time + .12; stopFrame(.035); }
  pfx({ x: m.x, y: m.y, dur: big ? .3 : .2, rgb, z, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - q.z; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, (big ? 40 : 24) * (.6 + k), q.rgb, .75 * (1 - k)); rgGlow(c, X, Y, (big ? 12 : 8) * (1 - k * .5), '255,255,255', .7 * (1 - k)); } });
  if (el === 'fire') { mgEmbers(m.x, m.y, z, rgb, big ? 10 : 5, 2, 90); mgSmoke(m.x, m.y, z, big ? 3 : 1, '50,40,36');
    pfx({ mon: m, x: m.x, y: m.y, dur: big ? .55 : .35, sd: rnd() * 9, top: (c, q) => { const mm = q.mon, k = q.t / q.dur, X = mgSX(mm.x, mm.y), Y = mgSY(mm.x, mm.y) - mm.def.h * .25; c.globalCompositeOperation = 'source-over'; mgFlame(c, X + Math.sin(q.sd) * 6, Y, mm.def.h * .55 * (1 - k * .6), 7, q.t + q.sd, .8 * (1 - k)); } }); }
  else if (el === 'ice') { for (let i = 0; i < (big ? 9 : 5); i++) { const an = rnd() * TAU, s2 = 1.2 + rnd() * 2.4; particle({ x: m.x, y: m.y, z: z + (rnd() - .5) * 20, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .7, vz: 50 + rnd() * 90, grav: 280, life: .4 + rnd() * .3, size: 2 + rnd() * 2.5, color: rnd() < .5 ? '#f0fbff' : '#a8dcff', streak: true }); } mgSmoke(m.x, m.y, z, big ? 3 : 1, '215,240,255'); }
  else if (el === 'elec') { pfx({ mon: m, x: m.x, y: m.y, dur: big ? .45 : .28, top: (c, q) => { const mm = q.mon, X = mgSX(mm.x, mm.y), Y = mgSY(mm.x, mm.y) - mm.def.h * .5, h = mm.def.h * .5; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a0 = rnd() * TAU, a1 = a0 + 1 + rnd() * 2; mgBolt(c, X + Math.cos(a0) * h * .6, Y + Math.sin(a0) * h, X + Math.cos(a1) * h * .6, Y + Math.sin(a1) * h, MGC.elec, 1.2, 8); } } }); sparks(m.x, m.y, '#e8ecff', big ? 8 : 4, z); }
  else if (el === 'water') { for (let i = 0; i < (big ? 10 : 6); i++) { const an = rnd() * TAU, s2 = .8 + rnd() * 2; particle({ x: m.x, y: m.y, z, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .7, vz: 60 + rnd() * 100, grav: 340, life: .45 + rnd() * .3, size: 2 + rnd() * 2.5, color: rnd() < .5 ? '#e4f4ff' : '#5aa8f0' }); } }
  else { pfx({ x: m.x, y: m.y, z, dur: .3, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - q.z; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(240,215,255,${1 - k})`; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const an = i * .785 + .2, r = 6 + 22 * k; c.beginPath(); c.moveTo(X - Math.cos(an) * r, Y - Math.sin(an) * r); c.lineTo(X + Math.cos(an) * r, Y + Math.sin(an) * r); c.stroke(); } } }); mgEmbers(m.x, m.y, z, rgb, big ? 8 : 4, 2, 60); }
}

/* ----- freeze & shatter ----- */
function mgFreeze(m, dur) {
  if (!m.alive) return; const was = m.mgFz > time; m.mgFz = time + dur; m.stun = Math.max(m.stun || 0, dur); m.chill = Math.max(m.chill || 0, dur + 1.2);
  if (was) return;
  pfx({ mon: m, x: m.x, y: m.y, dur: 30, upd: (e, dt) => { const mm = e.mon; e.x = mm.x; e.y = mm.y; return !mm.alive || !(mm.mgFz > time); },
    gl: [...Array(5)].map(() => [rnd() - .5, rnd() * .9 + .05, rnd() * TAU]),
    top: (c, e) => { const mm = e.mon, X = mgSX(mm.x, mm.y), Y = mgSY(mm.x, mm.y), h = mm.def.h, w = Math.max(18, mm.def.r * 46), a = Math.min(1, e.t / .15, (mm.mgFz - time) / .2);
      c.globalCompositeOperation = 'lighter'; rgGlow(c, X - w * .15, Y - h * .65, w * .55, '200,235,255', .28 * a);   // a cold sheen on the ice body
      for (const [gx, gy, ph] of e.gl) { const s2 = Math.max(0, Math.sin(time * 2.4 + ph)); if (s2 < .55) continue; const px = X + gx * w * .8, py = Y - gy * h, k2 = (s2 - .55) / .45; c.strokeStyle = `rgba(255,255,255,${k2 * a})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px - 7 * k2, py); c.lineTo(px + 7 * k2, py); c.moveTo(px, py - 7 * k2); c.lineTo(px, py + 7 * k2); c.stroke(); rgGlow(c, px, py, 6, '255,255,255', .8 * k2 * a); }   // glints running over it
      c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(220,242,255,${.45 * a})`; c.beginPath(); c.ellipse(X, Y + 1, w * .6, w * .2, 0, 0, TAU); c.fill();   // frost spreading round its feet
      if (rnd() < .07) mgPuff({ x: mm.x, y: mm.y, z: h * .4, vz: 6, life: 1.1, size: 9, col: '230,245,255', a: .28 }); } });
  ring(m.x, m.y, .9, 'rgba(200,240,255,.9)', .3, 2); mgEmbers(m.x, m.y, m.def.h * .6, MGC.ice2, 6, 1.4, 50);
}
function mgShatter(m, mult) {
  if (!m.alive || !(m.mgFz > time)) return false; m.mgFz = 0; m.stun = Math.min(m.stun || 0, .25);
  mgDmg(m, mult, { color: '#d8f4ff' }); const z = m.def.h * .55;
  for (let i = 0; i < 14; i++) { const an = rnd() * TAU, s = 1.4 + rnd() * 3.2; particle({ x: m.x, y: m.y, z: z + (rnd() - .5) * m.def.h * .6, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 60 + rnd() * 120, grav: 260, life: .45 + rnd() * .4, size: 2.4 + rnd() * 3.6, color: rnd() < .5 ? '#eefaff' : '#9fd8ff', glow: rnd() < .5, streak: true }); }
  pfx({ x: m.x, y: m.y, z, dur: .35, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - q.z; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(230,250,255,${1 - k})`; c.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + .3, r0 = 6 + 30 * k, r1 = r0 + 16 * (1 - k); c.beginPath(); c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0 * .7); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1 * .7); c.stroke(); }
    rgGlow(c, X, Y, 40 * (1 - k * .4), MGC.ice, .8 * (1 - k)); } });
  mgSnd('ice', 1.8); return true;
}

/* ----- a spell in flight ----- */
function mgProj(o) {
  const e = pfx(Object.assign({ z: 60, spd: 12, r: .35, life: 1, trail: [], hit: new Set(), dur: 9 }, o, {
    upd: (q, dt) => {
      if (q.dead) return q.t > q.deadT + (q.fade || .25);
      q.life -= dt; q.trail.unshift([q.x, q.y, q.z]); if (q.trail.length > (q.tl || 10)) q.trail.pop();
      if (q.homing && q.tgt && q.tgt.alive) { const dx = q.tgt.x - q.x, dy = q.tgt.y - q.y, l = Math.hypot(dx, dy) || 1, ta = Math.atan2(dy, dx), ca = Math.atan2(q.dy, q.dx); let d = ta - ca; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const na = ca + Math.max(-q.turn * dt, Math.min(q.turn * dt, d)); q.dx = Math.cos(na); q.dy = Math.sin(na); q.z += ((q.tgt.def.h * .5) - q.z) * Math.min(1, dt * 4); }
      q.x += q.dx * q.spd * dt; q.y += q.dy * q.spd * dt; if (q.zf != null) q.z += (q.zf - q.z) * Math.min(1, dt * 3);
      if (q.tick) q.tick(q, dt);
      for (const m of monsters) if (m.alive && !q.hit.has(m) && dxy(q.x, q.y, m.x, m.y) < m.def.r * .5 + q.r) { q.hit.add(m); if (q.onHit) q.onHit(m, q); if (!q.pierce) { q.dead = 1; q.deadT = q.t; if (q.onEnd) q.onEnd(q, m); return false; } }
      if (q.life <= 0 || solidAt(q.x, q.y)) { q.dead = 1; q.deadT = q.t; if (q.onEnd) q.onEnd(q, null); }
      return false;
    }, draw: (c, q) => { if (q.dead && !q.keep) return; c.globalCompositeOperation = 'lighter'; q.look(c, q, mgSX(q.x, q.y), mgSY(q.x, q.y) - q.z); }
  }));
  return e;
}
// a blast in layers: a white flash on the ground, a fast thin shock ring, the light thrown on the ground round it, debris, a rising plume
function mgBlast(x, y, r, rgb, o = {}) {
  pfx({ x, y, r, rgb, dur: .45, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter';
    if (k < .3) { c.fillStyle = `rgba(255,255,240,${.75 * (1 - k / .3)})`; mgEll(c, X, Y, q.r * .5 * (1 + k)); c.fill(); }
    const g = c.createRadialGradient(X, Y, 2, X, Y, mgRX(q.r * 2)); g.addColorStop(0, `rgba(${q.rgb},${.5 * (1 - k)})`); g.addColorStop(1, `rgba(${q.rgb},0)`); c.fillStyle = g; c.save(); c.translate(X, Y); c.scale(1, .5); c.beginPath(); c.arc(0, 0, mgRX(q.r * 2), 0, TAU); c.fill(); c.restore();
    const e = Math.min(1, k / .55); c.strokeStyle = `rgba(255,255,255,${.85 * (1 - e)})`; c.lineWidth = 2.5 * (1 - e) + .5; mgEll(c, X, Y, q.r * 1.7 * (1 - Math.pow(1 - e, 3))); c.stroke(); } });
  if (o.debris !== 0) for (let i = 0; i < (o.debris || 10); i++) { const an = rnd() * TAU, s2 = 1.5 + rnd() * 3.5; particle({ x, y, z: 6, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .7, vz: 90 + rnd() * 170, grav: 420, life: .55 + rnd() * .45, size: 2 + rnd() * 3, color: o.dcol || (rnd() < .5 ? '#4a3a2c' : '#6a5440') }); }
  if (o.plume) for (let i = 0; i < o.plume; i++) later(i * .04, () => { const an = rnd() * TAU, rr = rnd() * r * .4; mgPuff({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: 14 + rnd() * 20, vx: Math.cos(an) * .3, vy: Math.sin(an) * .3, vz: 28 + rnd() * 30, grav: -6, life: 1.2 + rnd() * .8, size: 10 + rnd() * 12, color: `rgba(${o.pcol || '55,45,42'},.2)` }); });
  if (o.snd) mgSnd(o.snd, 1.8); mgSnd('impact', 1.4);
}
// the burst at the end of a fire spell: a bloom, a ground shock ring, smoke and a scorch mark
function mgBoom(x, y, r, rgb = MGC.fire, o = {}) {
  mgBlast(x, y, r, rgb, { plume: Math.round(4 + r * 3), debris: Math.round(6 + r * 4), pcol: rgb === MGC.fire ? '55,42,38' : '80,70,95' });
  if (rgb === MGC.fire) for (let i = 0; i < Math.round(r * 3); i++) { const an = rnd() * TAU, rr = (.4 + rnd() * .6) * r * .8, fx2 = x + Math.cos(an) * rr, fy2 = y + Math.sin(an) * rr; if (solidAt(fx2, fy2)) continue;   // pockets of fire left burning
    pfx({ x: fx2, y: fy2, dur: .9 + rnd() * .7, sd: rnd() * 9, h: 22 + rnd() * 18, draw: (c, q) => { const a2 = Math.min(1, q.t / .1, (q.dur - q.t) / .35), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 4, 16, MGC.fire, .4 * a2); c.globalCompositeOperation = 'source-over'; mgFlame(c, X, Y, q.h * a2, 5, q.t + q.sd, .85 * a2); } }); }
  pfx({ x, y, r, rgb, dur: .55, ground: 1, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 3), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(${q.rgb},${.9 * (1 - k)})`; c.lineWidth = 5 * (1 - k) + 1; mgEll(c, X, Y, q.r * (.3 + e)); c.stroke();
    c.strokeStyle = `rgba(255,255,230,${.7 * (1 - k)})`; c.lineWidth = 2; mgEll(c, X, Y, q.r * (.2 + e * .85)); c.stroke(); } });
  pfx({ x, y, r, rgb, dur: .5, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - 22, a = k < .15 ? 1 : 1 - (k - .15) / .85; c.globalCompositeOperation = 'lighter';
    rgGlow(c, X, Y - 10 * k, mgRX(q.r) * (.5 + k * .7), q.rgb, .95 * a); rgGlow(c, X, Y - 6, mgRX(q.r) * .35 * (1 - k * .6), '255,250,220', a); } });
  if (!o.noScorch) mgCrater(x, y, r * .55, 4.5, true);
  mgEmbers(x, y, 18, rgb, 16 + r * 5, 3.4, 140); mgSmoke(x, y, 16, 6 + r * 2); shake(o.shake || 5); flash(o.fl || .1, rgb); if (o.stop) stopFrame(o.stop);
}

/* ===================== 화염 ===================== */
function mgFireball(a, lv) {   // 파이어볼 (2026-12-18 실사: 진짜 불덩이가 날아가 터지고, 터진 자리 바닥에 불길이 한동안 타오름)
  later(.34, () => { if (!P.alive) return; const T = mgTip(66), dx = a.x - T.x, dy = a.y - T.y, d = Math.max(.6, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
    mgSnd('fire'); sfx('shoot'); const ang = Math.atan2((ux + uy) * 16, (ux - uy) * 32);
    mgProj({ x: T.x, y: T.y, z: T.z, dx: ux, dy: uy, spd: 13, life: d / 13 + .05, r: .45, zf: 30, tl: 4,
      look: (c, q, X, Y) => { const A = ANIM.fb_proj;
        c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 26, MGC.fire, .45); c.globalCompositeOperation = 'source-over';
        if (A) { const fi = Math.floor(q.t * 1000 / A.ms) % A.n, sc = 62 / A.fw; c.globalAlpha = 1; c.save(); c.translate(X, Y); c.rotate(ang); c.drawImage(A.img, fi * A.fw, 0, A.fw, A.fh, -A.bx * sc, -A.by * sc, A.fw * sc, A.fh * sc); c.restore(); }
        else { rgGlow(c, X, Y, 34, MGC.fire, .95); rgGlow(c, X, Y, 15, MGC.fire2, 1); }
        if (rnd() < .5) particle({ x: q.x, y: q.y, z: q.z, vx: (rnd() - .5) * .8 - ux * 1.5, vy: (rnd() - .5) * .8 - uy * 1.5, vz: 20 + rnd() * 30, grav: -20, life: .3 + rnd() * .25, size: 1.5 + rnd() * 2, color: rnd() < .5 ? '#ffd27a' : '#ff8a3a', glow: true }); },
      onEnd: q => { const bx = q.x, by = q.y; aoe(bx, by, 1.7, P.power * 2.2, { color: '#ffb070', burn: P.power * .35, knock: 2.5, kx: bx, ky: by, nofx: true }); for (const m of mgNear(bx, by, 1.7)) mgHitFx(m, MGC.fire, true);
        mgFireBoom(bx, by, 1.7); mgSnd('boom', 1.3); sfx('boom'); } });
  });
}
// 실사 폭발 + 바닥에 남아 타오르는 불길 + 그을린 자국
function mgFireBoom(x, y, r) {
  const A0 = ANIM.fb_boom;
  pfx({ x, y, dur: A0 ? A0.n * A0.ms / 1000 : .8, top: (c, q) => { const A = ANIM.fb_boom, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), k = q.t / q.dur;
    if (k < .25) { c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 22, mgRX(r) * (r < 2.5 ? .7 : 1.1), MGC.fire, .6 * (1 - k / .25)); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; if (!A) return; const fi = Math.min(A.n - 1, Math.floor(q.t * 1000 / A.ms)), w = mgRX(r) * (r < 2.5 ? 1.35 : 2.4), h = w * A.fh / A.fw;
    c.drawImage(A.img, fi * A.fw, 0, A.fw, A.fh, X - w / 2, Y - h * .82, w, h); } });
  for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + rnd() * .8, rr = (.25 + rnd() * .65) * r * .75, fx2 = x + Math.cos(an) * rr, fy2 = y + Math.sin(an) * rr; if (solidAt(fx2, fy2)) continue;   // 바닥에 남아 타오르는 불길
    pfx({ x: fx2, y: fy2, dur: 2.2 + rnd() * 1.2, sd: rnd() * 9, h: (r < 2.5 ? 24 : 34) + rnd() * (r < 2.5 ? 12 : 18), dl: .08 + rnd() * .2, draw: (c, q) => { const t = q.t - q.dl; if (t < 0) return; const a2 = Math.min(1, t / .25, (q.dur - q.t) / .6), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); mgFlame(c, X, Y, q.h * Math.min(1, t / .3 + .3), 7, t + q.sd, .95 * a2); } }); }
  mgCrater(x, y, r * (r < 2.5 ? .42 : .55), 4.5, true); mgEmbers(x, y, 18, MGC.fire, 10 + r * 3, 2.6, 110); shake(r < 2.5 ? 3 : 5); flash(r < 2.5 ? .05 : .08, MGC.fire);
}
// a tongue of flame standing on the ground
// fire built from soft overlapping tongues of colour: deep red and orange bodies stacked normally (so they stay saturated, never wash to white), a hot yellow heart added on top, soft smoke above
const MG_FC = ['255,206,96', '255,160,48', '248,116,28', '226,76,18', '178,44,12', '120,28,10'];
function mgFlame(c, X, Y, h, w, t, a) {
  if (h < 2 || a <= 0) return; const op = c.globalCompositeOperation, MOBF = window.MB_BUILD === 'mobile', n = MOBF ? Math.max(4, Math.min(7, Math.round(h / 11))) : Math.max(6, Math.min(12, Math.round(h / 7)));
  c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - h * .15, w * 2.4, '255,110,30', .22 * a);
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) { const seed = i * .618 + X * .0131, p = ((t * (1.5 + (i % 3) * .3) + seed) % 1 + 1) % 1, py = Y - h * p * (.92 + .16 * Math.sin(i * 3.1)) - w * .2,
      px = X + Math.sin(i * 7.3 + t * 3.1 + p * 4.5) * w * .6 * (.3 + p) + Math.sin(t * 9 + i) * w * .1, sz = w * (1.25 - p * .9) * (.85 + .3 * Math.sin(i * 2.7)), ci = Math.min(MG_FC.length - 1, Math.floor(p * MG_FC.length)), al = a * Math.pow(1 - p, .6) * (p < .1 ? p / .1 : 1);
    rgGlow(c, px, py, sz * (MOBF ? 1.45 : 1.25), MG_FC[ci], (MOBF ? .7 : .62) * al); }
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const p = ((t * 2.2 + i * .33 + X * .007) % 1 + 1) % 1 * .4, px = X + Math.sin(t * 6 + i * 2) * w * .25, py = Y - h * p - w * .2; rgGlow(c, px, py, w * (.75 - p), '255,226,140', .3 * a * (1 - p * 2)); }   // the hot heart
  c.globalCompositeOperation = 'source-over';
  { const p = ((t * .8 + X * .01) % 1 + 1) % 1; rgGlow(c, X + Math.sin(t * 2) * w * .5, Y - h * (1 + p * .45), w * (.9 + p * 1.2), '45,36,32', .22 * a * (1 - p)); }   // smoke off the tips
  c.globalAlpha = 1; c.globalCompositeOperation = op;
}
// ----- ground textures made once from noise and real lighting, so craters and ice read as surfaces rather than drawn shapes
function mgHash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function mgNoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = mgHash(xi, yi, s), b = mgHash(xi + 1, yi, s), c = mgHash(xi, yi + 1, s), d = mgHash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function mgFbm(x, y, s, o = 4) { let t = 0, amp = .5, f = 1; for (let i = 0; i < o; i++) { t += amp * mgNoise(x * f, y * f, s + i * 17); amp *= .5; f *= 2; } return t; }
const MG_TEX = { crater: [], ice: [] };
function mgCraterTex(k) {   // a blast crater as a height field (bowl, raised lip, thrown earth, grit), lit from the upper left
  if (MG_TEX.crater[k]) return MG_TEX.crater[k];
  const N = 192, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), H = new Float32Array(N * N), D = new Float32Array(N * N), sd = 11 + k * 31;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, an = Math.atan2(v, u), dn = Math.hypot(u, v) * (1 + .32 * (mgFbm(Math.cos(an) * 1.6 + 5, Math.sin(an) * 1.6 + 5, sd, 3) - .5));
    let h = 0; if (dn < .5) h -= (1 - (dn / .5) ** 2) * .9; h += .34 * Math.exp(-(((dn - .56) / .085) ** 2)); h += .22 * (mgFbm(u * 5, v * 5, sd + 3) - .45) * Math.max(0, 1 - Math.abs(dn - .72) / .35); h += .05 * mgFbm(u * 18, v * 18, sd + 7, 3);
    H[j * N + i] = h; D[j * N + i] = dn; }
  const L = [-.55, -.65, .52], ll = Math.hypot(L[0], L[1], L[2]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = j * N + i, dn = D[p], hx = H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)], hy = H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i];
    const nx = -hx * 9, ny = -hy * 9, nl = Math.hypot(nx, ny, 1), sh = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) / (nl * ll)), lit = .22 + 1 * sh;
    const u = i / N * 2 - 1, v = j / N * 2 - 1, an = Math.atan2(v, u), soot = Math.max(0, 1 - dn * 1.1) * .75 + .55 * Math.max(0, mgNoise(an * 4 + 3, dn * 3, sd + 9) - .45) * Math.max(0, 1 - Math.abs(dn - .82) / .3);
    const n2 = mgFbm(u * 9, v * 9, sd + 5, 3); let r = 108 + 42 * n2, gg = 85 + 32 * n2, b = 60 + 22 * n2;   // soil
    if (dn < .52) { const t = 1 - dn / .52; r *= 1 - .55 * t; gg *= 1 - .6 * t; b *= 1 - .6 * t; }   // scorched, darker going down
    const sk = Math.min(.85, soot); r *= 1 - sk; gg *= 1 - sk; b *= 1 - sk;
    const al = dn < .78 ? 1 : Math.max(0, 1 - (dn - .78) / (.2 + .14 * mgNoise(u * 6, v * 6, sd + 2)));
    im.data[p * 4] = Math.min(255, r * lit); im.data[p * 4 + 1] = Math.min(255, gg * lit); im.data[p * 4 + 2] = Math.min(255, b * lit); im.data[p * 4 + 3] = 255 * al; }
  g.putImageData(im, 0, 0); return MG_TEX.crater[k] = cv;
}
function mgIceTex(k) {   // a frozen sheet: clear blue depths and white frost from noise, cracks from a broken cell pattern, a glossy streak, a ragged frosty edge
  if (MG_TEX.ice[k]) return MG_TEX.ice[k];
  const N = 224, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), sd = 5 + k * 41;
  const pts = []; for (let i = 0; i < 26; i++) pts.push([mgHash(i, 1, sd) * 2 - 1, mgHash(i, 2, sd) * 2 - 1]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = j * N + i, u = i / N * 2 - 1, v = j / N * 2 - 1, an = Math.atan2(v, u), dn = Math.hypot(u, v) * (1 + .4 * (mgFbm(Math.cos(an) * 2 + 9, Math.sin(an) * 2 + 9, sd, 4) - .5));
    if (dn > 1.05) continue;
    let f1 = 9, f2 = 9; for (const q of pts) { const d = Math.hypot(u - q[0], v - q[1]); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; } const crack = Math.max(0, 1 - (f2 - f1) / .02);
    const n = mgFbm(u * 4, v * 4, sd + 3), fine = mgFbm(u * 16, v * 16, sd + 8, 3), deep = Math.max(0, .55 - n) * 1.7;
    let r = 176 - 86 * deep + 30 * fine, gg = 220 - 58 * deep + 20 * fine, b = 245 - 14 * deep + 8 * fine;   // ice, bluer where it is deep and clear
    const frost = Math.min(1, Math.max(0, (dn - .6) / .3) + Math.max(0, fine - .6) * 2.4); r += (238 - r) * frost; gg += (248 - gg) * frost; b += (255 - b) * frost;   // white frost at the edge and in speckles
    const gl = Math.exp(-((((u + v) * .7071 + .15 + .12 * (n - .5)) / .07) ** 2)) * .55 * (1 - frost); r += (255 - r) * gl; gg += (255 - gg) * gl; b += (255 - b) * gl;   // a glossy streak where the light catches it
    if (crack > 0) { const c2 = crack * (1 - frost * .6); r *= 1 - .5 * c2; gg *= 1 - .38 * c2; b *= 1 - .14 * c2; }
    if (crack > 0 && crack < .5) { const hl = (1 - crack * 2) * .5 * (1 - frost); r += (255 - r) * hl; gg += (255 - gg) * hl; b += (255 - b) * hl; }   // the bright edge of each crack
    const al = dn < .84 ? .9 : Math.max(0, .9 * (1 - (dn - .84) / .2));
    im.data[p * 4] = r; im.data[p * 4 + 1] = gg; im.data[p * 4 + 2] = b; im.data[p * 4 + 3] = 255 * al; }
  g.putImageData(im, 0, 0); return MG_TEX.ice[k] = cv;
}
function mgDrawTex(c, tex, X, Y, rx, rot, a) { c.save(); c.translate(X, Y); c.scale(1, .5); c.rotate(rot); c.globalAlpha = a; c.drawImage(tex, -rx, -rx, rx * 2, rx * 2); c.restore(); c.globalAlpha = 1; }
// a crater: an uneven bowl blown out of the ground, soot thrown out in rays, clods of earth round the lip, the middle still glowing and smoking
function mgCrater(x, y, r, dur, hot) {
  const N = 28, ol = []; for (let i = 0; i < N; i++) ol.push(.82 + rnd() * .34); for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) ol[i] = (ol[i] + ol[(i + 1) % N] + ol[(i + N - 1) % N]) / 3;   // an uneven outline, smoothed
  const ray = [...Array(16)].map((_, i) => [i / 16 * TAU + (rnd() - .5) * .3, 1.25 + rnd() * .9, .08 + rnd() * .1]);
  const clod = [...Array(22)].map(() => { const an = rnd() * TAU; return [an, .95 + rnd() * .65, 2.2 + rnd() * 3.6, rnd()]; });
  const peb = [...Array(30)].map(() => [rnd() * TAU, 1 + rnd() * 1.1, .8 + rnd() * 1.4]);
  const cr = [...Array(7)].map(() => [rnd() * TAU, .35 + rnd() * .4, rnd()]);
  pfx({ x, y, r, dur, ground: 1, tk: Math.floor(rnd() * 3), rot: rnd() * TAU, draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), A = Math.min(1, q.t / .06, (q.dur - q.t) / 1.2), heat = hot ? Math.max(0, 1 - q.t / (q.dur * .55)) : 0, rx = mgRX(q.r);
    const P2 = (an, f) => [Math.cos(an) * rx * f, Math.sin(an) * rx * f]; let g;
    c.globalCompositeOperation = 'source-over'; mgDrawTex(c, mgCraterTex(q.tk), X, Y, rx * 1.75, q.rot, A);
    c.save(); c.translate(X, Y); c.scale(1, .5); c.lineCap = 'round';
    if (heat > 0) for (const [an, L, w] of cr) { const [x0, y0] = P2(an, .1), [x1, y1] = P2(an + .25, L * .9), [x2, y2] = P2(an - .1, L * .9 + .2);   // cracks in the floor, still glowing
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,${90 + 90 * heat},25,${.85 * heat * A * (.75 + .25 * Math.sin(time * 7 + an * 4))})`; c.lineWidth = 1 + w * 1.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    c.restore(); c.globalCompositeOperation = 'source-over';
    if (heat > 0) { c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); g = c.createRadialGradient(0, rx * .05, 1, 0, rx * .05, rx * .42); g.addColorStop(0, `rgba(255,200,90,${.85 * heat * heat * A})`); g.addColorStop(.35, `rgba(255,90,20,${.6 * heat * A})`); g.addColorStop(1, 'rgba(150,20,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, rx * .05, rx * .42, 0, TAU); c.fill(); c.restore(); c.globalCompositeOperation = 'source-over'; }   // the floor still glowing
    if (q.t < q.dur * .6 && rnd() < .3) mgPuff({ x: q.x + (rnd() - .5) * q.r * .6, y: q.y + (rnd() - .5) * q.r * .6, z: 2, vx: (rnd() - .5) * .3, vy: (rnd() - .5) * .3, vz: 18 + rnd() * 22, grav: -8, life: 1.1 + rnd() * .6, size: 7 + rnd() * 9, color: `rgba(${heat > .3 ? '70,60,56' : '110,100,96'},.2)` });   // smoke curling up out of it
    if (heat > .2 && rnd() < .12) particle({ x: q.x + (rnd() - .5) * q.r * .5, y: q.y + (rnd() - .5) * q.r * .5, z: 2, vx: (rnd() - .5), vy: (rnd() - .5), vz: 50 + rnd() * 50, grav: 80, life: .5, size: 2, color: '#ffb050', glow: true }); } });
}
// a burnt patch: blackened grass with embers dying out in it
function mgScorch(x, y, r, dur) { const sp = [...Array(7)].map(() => [rnd() * TAU, rnd() * .8, rnd() * 6]);
  pfx({ x, y, r, dur, ground: 1, draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), A = Math.min(1, q.t / .15, (q.dur - q.t) / .8); c.save(); c.translate(X, Y); c.scale(1, .5); const rx = mgRX(q.r), g = c.createRadialGradient(0, 0, 2, 0, 0, rx); g.addColorStop(0, `rgba(20,14,10,${.7 * A})`); g.addColorStop(.7, `rgba(35,25,18,${.45 * A})`); g.addColorStop(1, 'rgba(35,25,18,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
    c.globalCompositeOperation = 'lighter'; const heat = Math.max(0, 1 - q.t / (q.dur * .8)); for (const [an, rr, ph] of sp) rgGlow(c, X + Math.cos(an) * mgRX(rr * q.r), Y + Math.sin(an) * mgRY(rr * q.r), 5, '255,110,30', .8 * heat * A * (.5 + .5 * Math.sin(time * 8 + ph))); } }); }
function mgFireStorm(a, lv) {   // 파이어 스톰: flames burst from the ground in a fan in front
  later(.34, () => { if (!P.alive) return; const ox = P.x, oy = P.y, base = Math.atan2(a.dy, a.dx), hits = new Map(); mgSnd('fire', 2); sfx('boom'); shake(3);
    for (let ri = 0; ri < 6; ri++) { const r = 1 + ri * .82, n = 3 + ri, half = .55;
      for (let j = 0; j < n; j++) { const an = base - half + (n > 1 ? j / (n - 1) : .5) * half * 2 + (rnd() - .5) * .12, x = ox + Math.cos(an) * r, y = oy + Math.sin(an) * r;
        if (solidAt(x, y)) continue;
        later(ri * .07 + rnd() * .03, () => {
          pfx({ x, y, dur: .75, h: 70 + rnd() * 40 + ri * 6, w: 11 + rnd() * 5, sd: rnd() * 9, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), rise = k < .18 ? k / .18 : 1, a2 = k < .55 ? 1 : 1 - (k - .55) / .45;
            c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 6, 34, MGC.fire, .45 * a2); c.globalCompositeOperation = 'source-over'; mgFlame(c, X, Y, q.h * rise, q.w, q.t + q.sd, a2); mgFlame(c, X + q.w * .7, Y + 2, q.h * .55 * rise, q.w * .55, q.t * 1.3 + q.sd + 3, a2); if (rnd() < .12) mgSmoke(q.x, q.y, q.h * rise, 1, '45,38,36'); } });
          mgScorch(x, y, .55, 2.6);
          mgEmbers(x, y, 10, MGC.fire, 3, 1.2, 110);
          for (const m of mgNear(x, y, .75)) { const n0 = hits.get(m) || 0; if (n0 >= 3) continue; hits.set(m, n0 + 1); mgDmg(m, .7, { color: '#ffa060', burn: P.power * .3 }); mgHitFx(m, MGC.fire, false); }
        });
      }
    }
  });
}
function mgFireTornado(a, lv) {   // 화염 회오리: comes down from the sky, drags enemies along its path, leaves them burning
  later(.3, () => { if (!P.alive) return; const sx = a.x, sy = a.y, dx = a.dx, dy = a.dy, burned = new Set(); mgSnd('fire', 2); mgSnd('wind', 1.6);
    const e = pfx({ x: sx, y: sy, dur: 3.6, tick: 0, flick: [], upd: (q, dt) => {
      if (q.t < .45) return false;   // still coming down
      const mv = Math.min(1, (q.t - .45) / .3) * 1.25 * dt, nx = q.x + dx * mv, ny = q.y + dy * mv; if (!solidAt(nx, ny)) { q.x = nx; q.y = ny; }
      for (const m of mgNear(q.x, q.y, 2.7)) { const rx = q.x - m.x, ry = q.y - m.y, l = Math.hypot(rx, ry); if (l > .35) { const s = Math.min(l - .3, 3.2 * dt), tx = -ry / l, ty = rx / l, px = m.x + (rx / l) * s + tx * s * .6, py = m.y + (ry / l) * s + ty * s * .6; if (canStand(px, py, m)) { m.x = px; m.y = py; } } }
      q.tick -= dt; if (q.tick <= 0 && q.t < q.dur - .3) { q.tick = .25; for (const m of mgNear(q.x, q.y, 1.35)) { burned.add(m); mgDmg(m, .35, { color: '#ffa060' }); if (rnd() < .5) mgHitFx(m, MGC.fire, false); } }
      if (rnd() < .5) mgEmbers(q.x + (rnd() - .5), q.y + (rnd() - .5), 10 + rnd() * 120, rnd() < .5 ? MGC.fire : MGC.fire2, 1, 2.5, 60);
      q.sc = (q.sc || 0) - dt; if (q.sc <= 0) { q.sc = .18; mgScorch(q.x + (rnd() - .5) * .4, q.y + (rnd() - .5) * .4, .8, 3); }
      if (q.t >= q.dur) { for (const m of burned) if (m.alive) { applyO(m, { burn: P.power * .55 }); mgHitFx(m, MGC.fire, false); } mgBoom(q.x, q.y, 1.6, MGC.fire, { shake: 4, noScorch: 0 }); aoe(q.x, q.y, 1.6, P.power * 1.2, { color: '#ffb070', burn: P.power * .4, nofx: true }); return true; }
      return false; },
      draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), down = Math.min(1, q.t / .45), A = Math.min(1, (q.dur - q.t) / .35), H = 260, bot = H * (1 - down);
        const cx = f => X + Math.sin(q.t * 2.2 + f * 3.4) * 16 * f + Math.sin(q.t * 5.1 + f * 7) * 4 * f, wd = f => 9 + 60 * Math.pow(f, 1.3);
        c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 10, 80, '255,90,20', .5 * A);   // the light it throws on the ground
        { c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(X, Y - H, X, Y); g.addColorStop(0, `rgba(30,12,10,${.55 * A})`); g.addColorStop(.25, `rgba(90,15,8,${.75 * A})`); g.addColorStop(.6, `rgba(185,32,10,${.82 * A})`); g.addColorStop(.9, `rgba(240,90,20,${.85 * A})`); g.addColorStop(1, `rgba(255,170,60,${.9 * A})`); c.fillStyle = g;   // the funnel: smoke-black above, crimson, orange at the foot
          c.beginPath(); for (let i = 0; i <= 24; i++) { const f = i / 24, h = bot + (H - bot) * f, w = wd(f) * (1 + .1 * Math.sin(q.t * 14 + f * 11)); i ? c.lineTo(cx(f) - w, Y - h) : c.moveTo(cx(f) - w, Y - h); }
          for (let i = 24; i >= 0; i--) { const f = i / 24, h = bot + (H - bot) * f, w = wd(f) * (1 + .1 * Math.sin(q.t * 13 + f * 9 + 2)); c.lineTo(cx(f) + w, Y - h); } c.closePath(); c.fill(); }
        { const tongues = [], ROWS = 12, PER = 7;   // fire covering the whole funnel, turning with it; the far side first and dimmer
          for (let r = 0; r < ROWS; r++) { const f = (r + .5) / ROWS, h = bot + (H - bot) * f; if (h > H) continue; const w = wd(f), sp = q.t * (7.5 - f * 3.5) + r * .9;
            for (let k = 0; k < PER; k++) { const an = sp + k / PER * TAU, sn = Math.sin(an); tongues.push([sn, cx(f) + Math.cos(an) * w * .95, Y - h + sn * w * .26 + 8, (26 + w * .6) * (1.1 - f * .35), 6 + w * .25, q.t * 1.3 + r * 1.7 + k * 2.3, f]); } }
          tongues.sort((p, q2) => p[0] - q2[0]);
          for (const [sn, px, py, fh, fw, ft, f] of tongues) mgFlame(c, px, py, fh, fw, ft, A * (sn > 0 ? 1 : .5) * (1 - f * .3)); }
        c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const f = i / 8, h = bot + (H - bot) * f; rgGlow(c, cx(f), Y - h, wd(f) * .9, '255,120,30', .25 * A * (1 - f)); }   // the heat inside lighting it from within
        c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 6; i++) { const f = .82 + i * .035, h = bot + (H - bot) * f, an = q.t * 2 + i * 1.3, sx = cx(f) + Math.cos(an) * 20, sy = Y - h - 10; const g2 = c.createRadialGradient(sx, sy, 4, sx, sy, 46); g2.addColorStop(0, `rgba(35,25,22,${.45 * A})`); g2.addColorStop(1, 'rgba(35,25,22,0)'); c.fillStyle = g2; c.beginPath(); c.arc(sx, sy, 46, 0, TAU); c.fill(); }   // black smoke boiling off the top
        c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 3; j++) { c.strokeStyle = `rgba(255,${150 + j * 25},60,${.5 * A})`; c.lineWidth = 2; c.beginPath();   // bright streaks winding up the inside
          for (let i = 0; i <= 20; i++) { const f = i / 20 * .7, h = bot + (H - bot) * f, an = q.t * 10 + j * 2.09 + f * 8, px = cx(f) + Math.cos(an) * wd(f) * .6, py = Y - h + Math.sin(an) * wd(f) * .16; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
        for (let i = 0; i < 16; i++) { const f = ((i * .37 + q.t * .5) % 1), h = bot + (H - bot) * f, an = q.t * 8 + i * 2.1, px = cx(f) + Math.cos(an) * wd(f) * 1.1, py = Y - h + Math.sin(an) * wd(f) * .28; rgGlow(c, px, py, 6 + 4 * (1 - f), f < .5 ? '255,180,80' : '255,90,30', .85 * A); }   // embers carried round
        c.globalCompositeOperation = 'source-over'; if (down >= 1) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + q.t * 3, px = X + Math.cos(an) * mgRX(1), py = Y + Math.sin(an) * mgRY(1); mgFlame(c, px, py, 22 + 10 * Math.sin(q.t * 6 + i), 7, q.t + i * 1.7, .85 * A); }   // a ring of fire at its foot
        if (rnd() < .4) mgSmoke(q.x, q.y, H * .8, 1, '40,30,28'); } });
    later(.45, () => { shake(6); flash(.1, MGC.fire); sfx('boom'); mgBoom(e.x, e.y, 1.2, MGC.fire, { shake: 6, noScorch: 1 }); });
  });
}
// what a meteor leaves: a wall of dust rolling out, a mushroom of smoke, rocks thrown high (some burning), fires where they land
// a big explosion as a living cloud: every puff is born white-hot, cools through yellow, orange and red to soot, swells and rises;
// a stem shoots up and rolls out into a mushroom cap, smaller bursts go off round it, a surge of dust rolls along the ground, embers rain down
function mgExplCol(k) { return k < .07 ? '255,248,222' : k < .16 ? '255,222,130' : k < .28 ? '255,168,62' : k < .4 ? '238,104,32' : k < .5 ? '176,64,30' : k < .6 ? '112,58,40' : k < .75 ? '78,64,58' : '54,48,46'; }
function mgExplosion(x, y, S = 1) {
  const B = [], add = (o) => B.push(Object.assign({ t: 0, life: 2.4, z: 10, vx: 0, vy: 0, vz: 0, size: 22, sd: rnd() * 9, stem: 0 }, o));
  for (let i = 0; i < 46; i++) { const an = rnd() * TAU, sp = (1.5 + rnd() * 4.5) * S; add({ x, y, z: 8 + rnd() * 20, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .8, vz: 40 + rnd() * 160, life: 2.2 + rnd() * 1.4, size: (18 + rnd() * 18) * S }); }   // the dome blowing outwards
  for (let i = 0; i < 18; i++) { const an = rnd() * TAU, r = rnd() * .5 * S; add({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r, z: 20 + rnd() * 30, vz: (170 + rnd() * 110) * S, life: 3.6 + rnd() * 1.6, size: (20 + rnd() * 14) * S, stem: 1 }); }   // the stem
  pfx({ x, y, dur: 7, em: 0, sec: [.12, .26, .4, .55].map(d => [d, rnd() * TAU, (.9 + rnd() * 1.4) * S]), upd: (q, dt) => {
      if (q.t < .7) { q.em -= dt; while (q.em <= 0) { q.em += .03; const an = rnd() * TAU; add({ x: x + Math.cos(an) * .3 * S, y: y + Math.sin(an) * .3 * S, z: 30, vz: (140 + rnd() * 90) * S, life: 3.2 + rnd() * 1.2, size: (16 + rnd() * 12) * S, stem: 1, t: q.t * .4 }); } }   // the stem keeps feeding the cloud
      for (const s of q.sec) if (s[0] > 0 && q.t >= s[0]) { const bx = x + Math.cos(s[1]) * s[2], by = y + Math.sin(s[1]) * s[2]; s[0] = -1; shake(4); mgSnd('boom', 1.2);   // secondary bursts going off round it
        for (let i = 0; i < 12; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 2.5; add({ x: bx, y: by, z: 6 + rnd() * 10, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .8, vz: 40 + rnd() * 120, life: 1.3 + rnd() * .8, size: 12 + rnd() * 12 }); } mgEmbers(bx, by, 10, MGC.fire, 8, 3, 140); }
      for (const b of B) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const dr = Math.pow(.25, dt); b.vx *= dr; b.vy *= dr;
        if (b.stem) { if (b.z > 165 * S) { b.vz *= Math.pow(.04, dt); if (!b.cap) { b.cap = 1; const an = rnd() * TAU, sp = (1.2 + rnd() * 1.6) * S; b.vx += Math.cos(an) * sp; b.vy += Math.sin(an) * sp * .8; } } }   // the stem rolls out into the cap
        else b.vz = b.vz * Math.pow(.3, dt) + 9 * dt; }   // hot air keeps lifting the rest
      for (let i = B.length - 1; i >= 0; i--) if (B[i].t >= B[i].life) B.splice(i, 1);
      if (q.t < 2.6 && rnd() < .5) { const an = rnd() * TAU, r = rnd() * 2.5 * S; particle({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r, z: 160 + rnd() * 120, vx: (rnd() - .5) * .6, vy: (rnd() - .5) * .6, vz: -20, grav: 90, life: 1.6, size: 2 + rnd() * 1.5, color: rnd() < .6 ? '#ff9a40' : '#ffd080', glow: true }); }   // embers drifting down out of the cloud
      return q.t >= q.dur || (!B.length && q.t > 1); },
    top: (c, q) => { B.sort((p, r) => r.t / r.life - p.t / p.life);   // cool smoke at the back, the hot core in front
      c.globalCompositeOperation = 'source-over';
      for (const b of B) { const k = b.t / b.life, X = mgSX(b.x, b.y) + Math.sin(b.t * 2 + b.sd) * 6, Y = mgSY(b.x, b.y) - b.z, sz = b.size * (1 + k * 2.4), fire = k < .5, al = fire ? .78 : .62 * Math.pow(1 - (k - .5) / .5, .7);
        rgGlow(c, X, Y, sz, mgExplCol(k), al);
        if (!fire && k < .75) rgGlow(c, X, Y + sz * .35, sz * .6, '200,90,40', .18 * (1 - (k - .5) / .25)); }   // smoke lit orange from beneath while the fire still burns
      c.globalCompositeOperation = 'lighter'; for (const b of B) { const k = b.t / b.life; if (k > .3) continue; rgGlow(c, mgSX(b.x, b.y), mgSY(b.x, b.y) - b.z, b.size * (1 + k * 2) * .7, k < .12 ? '255,245,210' : '255,170,70', .45 * (1 - k / .3)); }
      const k0 = Math.min(1, q.t / 1.6); rgGlow(c, mgSX(x, y), mgSY(x, y) - 30, 240 * S * (1 - k0 * .5), '255,130,40', .55 * (1 - k0)); } });   // the light it throws over everything
  pfx({ x, y, dur: 2.4, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(x, y), Y = mgSY(x, y); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,120,40,${.35 * (1 - k) * (.8 + .2 * Math.sin(q.t * 30))})`; mgEll(c, X, Y, 4.5 * S * (.6 + .4 * k)); c.fill(); } });   // the ground lit, flickering
  for (let i = 0; i < 60; i++) { const an = i / 60 * TAU + rnd() * .1, sp = (3 + rnd() * 2.5) * S; mgPuff({ x: x + Math.cos(an) * .8 * S, y: y + Math.sin(an) * .8 * S, z: 6 + rnd() * 12, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .8, vz: 4 + rnd() * 14, life: 1.8 + rnd() * 1.4, size: (14 + rnd() * 16) * S, col: rnd() < .4 ? '160,136,106' : rnd() < .5 ? '128,108,88' : '96,82,70', a: .45 }); }   // a surge of dust rolling out along the ground
}
function mgMeteorDust(x, y) {
  pfx({ x, y, dur: 1.6, ground: 1, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 2.5), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), a = 1 - k;   // the dust wave along the ground
    c.save(); c.translate(X, Y); c.scale(1, .5); const r0 = mgRX(1.2 + 4.2 * e), g = c.createRadialGradient(0, 0, r0 * .7, 0, 0, r0); g.addColorStop(0, 'rgba(150,125,95,0)'); g.addColorStop(.75, `rgba(150,125,95,${.45 * a})`); g.addColorStop(1, 'rgba(150,125,95,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill(); c.restore(); } });
  for (let i = 0; i < 16; i++) { const an = rnd() * TAU, s2 = 2.5 + rnd() * 3.5; mgPuff({ x: x + Math.cos(an) * .8, y: y + Math.sin(an) * .8, z: 4 + rnd() * 10, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .8, vz: 8 + rnd() * 20, grav: 4, life: 1.2 + rnd() * 1, size: 12 + rnd() * 16, color: `rgba(${rnd() < .5 ? '150,128,100' : '120,104,86'},.28)` }); }   // dust billowing out
  for (let i = 0; i < 10; i++) later(.8 + i * .05, () => { const an = rnd() * TAU, rr = rnd() * .7, up = i < 20; mgPuff({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: up ? 20 + i * 6 : 120 + rnd() * 40, vx: Math.cos(an) * (up ? .3 : 1.4), vy: Math.sin(an) * (up ? .3 : 1.4), vz: up ? 70 + rnd() * 40 : 10 + rnd() * 15, grav: -4, life: 1.8 + rnd() * 1.2, size: 16 + rnd() * 18, color: `rgba(${rnd() < .6 ? '45,38,36' : '75,62,56'},.3)` }); });   // a column of smoke that spreads at the top
  for (let i = 0; i < 40; i++) { const an = rnd() * TAU, s2 = 2 + rnd() * 6, hot = rnd() < .35; particle({ x, y, z: 12, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .75, vz: 160 + rnd() * 260, grav: 420, life: .9 + rnd() * .7, size: 2.5 + rnd() * 4.5, color: hot ? '#ff8a30' : (rnd() < .5 ? '#3c2e24' : '#5e4a3a'), glow: hot, streak: hot }); }   // rocks thrown high
  for (let i = 0; i < 7; i++) later(.45 + rnd() * .5, () => { const an = rnd() * TAU, rr = 2.4 + rnd() * 2, fx2 = x + Math.cos(an) * rr, fy2 = y + Math.sin(an) * rr; if (solidAt(fx2, fy2)) return; mgEmbers(fx2, fy2, 4, MGC.fire, 5, 1.2, 60); mgScorch(fx2, fy2, .35, 2.5);   // burning rocks land and catch
    pfx({ x: fx2, y: fy2, dur: 1.2 + rnd(), sd: rnd() * 9, h: 16 + rnd() * 14, draw: (c, q) => { const a2 = Math.min(1, q.t / .1, (q.dur - q.t) / .4), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 4, 14, MGC.fire, .45 * a2); c.globalCompositeOperation = 'source-over'; mgFlame(c, X, Y, q.h * a2, 5, q.t + q.sd, a2); } }); });
}
function mgMeteor(a, lv) {   // 메테오
  const x = a.x, y = a.y, FALL = 1.25;
  later(.32, () => { if (!P.alive) return; mgSnd('fire', 1.6);
    // (the meteor is a ball of fire, not a rock)
    pfx({ x, y, dur: FALL, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'source-over';   // its shadow and its light growing on the ground
      c.fillStyle = `rgba(20,10,5,${.15 + .35 * k * k})`; mgEll(c, X, Y, .6 + 1.6 * k * k); c.fill();
      c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, mgRX(3.2) * (.4 + .8 * k), '255,110,30', .15 + .55 * k * k); c.strokeStyle = `rgba(255,120,50,${.3 + .6 * k})`; c.lineWidth = 2 + 3 * k; mgEll(c, X, Y, 3 * (1.15 - k * .15)); c.stroke(); },
      upd: q => { const k = q.t / q.dur, e = k * (.45 + .55 * k); if (rnd() < .9) { const wx = q.x - (1 - e) * 3.2 + (rnd() - .5) * .3, wy = q.y - (1 - e) * 2 + (rnd() - .5) * .3; mgPuff({ x: wx, y: wy, z: 470 * (1 - e) * .9 + 10, vz: 10, life: 1.4 + rnd(), size: 16 + rnd() * 14, col: rnd() < .5 ? '60,40,32' : '90,60,40', a: .45 }); } return q.t >= q.dur; } });   // a trail of smoke left in the sky
    pfx({ x, y, dur: FALL, top: (c, q) => { const k = q.t / q.dur, e = k * (.45 + .55 * k), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), mx = X - 230 * (1 - e), my = Y - 470 * (1 - e) - 20, R = 50 + 22 * e, A = ANIM.fb_proj;
      // 2026-12-18 실사: 진짜 불덩이 그림이 연기 꼬리를 끌며 떨어짐
      c.globalCompositeOperation = 'lighter'; rgGlow(c, mx, my, R * 4.5, '255,110,30', .5); rgGlow(c, mx, my, R * 1.8, '255,200,120', .35); c.globalCompositeOperation = 'source-over';
      if (A) { const fi = Math.floor(q.t * 1000 / A.ms) % A.n, sc = R * 3.3 / A.fw; c.globalAlpha = 1; c.save(); c.translate(mx, my); c.rotate(Math.atan2(470, 230)); c.drawImage(A.img, fi * A.fw, 0, A.fw, A.fh, -A.bx * sc, -A.by * sc, A.fw * sc, A.fh * sc); c.restore(); }
      else rgGlow(c, mx, my, R, '255,160,60', .9);
      if (rnd() < .9) particle({ x: q.x - (1 - e) * 3.2, y: q.y - (1 - e) * 2, z: 470 * (1 - e) * .9, vx: -1.5 + rnd() * 3, vy: -1.5 + rnd() * 3, vz: 40 + rnd() * 80, grav: 200, life: .6, size: 3, color: rnd() < .5 ? '#ffb050' : '#ff7030', glow: true, streak: true }); } });
    later(FALL, () => { aoe(x, y, 3, P.power * 6, { color: '#ff9a50', burn: P.power * .6, knock: 4, kx: x, ky: y, nofx: true }); for (const m of mgNear(x, y, 3)) mgHitFx(m, MGC.fire, true);
      flash(.55, '255,230,190'); stopFrame(.16); shake(16);
      mgFireBoom(x, y, 3.4); later(.12, () => mgFireBoom(x + .9, y - .5, 1.9));   // 실사 폭발 두 겹
      pfx({ x, y, dur: .5, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,250,235,${1 - k})`; c.lineWidth = 8 * (1 - k) + 1; mgEll(c, X, Y, 8 * (1 - Math.pow(1 - k, 3))); c.stroke(); } });   // a shock ring racing far out
      shake(16); mgMeteorDust(x, y); sfx('boom'); mgSnd('boom', 2.4); later(.08, () => mgSnd('impact', 2));
      for (let i = 0; i < 18; i++) { const an = rnd() * TAU, s = 2 + rnd() * 4; particle({ x, y, z: 10, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 120 + rnd() * 160, grav: 320, life: .6 + rnd() * .5, size: 3 + rnd() * 3, color: '#5a3a28' }); }
      mgCrater(x, y, 2, 6, true);
      for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + rnd() * .4, rr = 1.1 + rnd() * .8, fx2 = x + Math.cos(an) * rr, fy2 = y + Math.sin(an) * rr; if (solidAt(fx2, fy2)) continue;   // fires burning round the rim
        pfx({ x: fx2, y: fy2, dur: 2.2 + rnd() * 1.5, sd: rnd() * 9, h: 34 + rnd() * 24, draw: (c, q) => { const a2 = Math.min(1, q.t / .15, (q.dur - q.t) / .6), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 6, 26, MGC.fire, .45 * a2); c.globalCompositeOperation = 'source-over'; mgFlame(c, X, Y, q.h * a2, 9, q.t + q.sd, a2); if (rnd() < .15) mgSmoke(q.x, q.y, q.h, 1, '45,38,36'); } }); }
    });
  });
}

/* ===================== 냉기 ===================== */
// a faceted ice crystal standing on the ground: a lit face, a shadowed face, a bright ridge between them, a glint at the tip
function mgCrystal(c, X, Y, h, w, tilt, a) {
  if (h < 2 || a <= 0) return; const tx = X + Math.sin(tilt) * h, ty = Y - Math.cos(tilt) * h, mx = X + w * .15, my = Y + w * .32;
  c.fillStyle = `rgba(170,215,245,${.45 * a})`; c.beginPath(); c.moveTo(X - w, Y); c.lineTo(tx, ty); c.lineTo(X + w, Y); c.closePath(); c.fill();
  let g = c.createLinearGradient(X - w, Y, tx, ty); g.addColorStop(0, `rgba(205,238,255,${.9 * a})`); g.addColorStop(1, `rgba(250,254,255,${.95 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(X - w, Y); c.lineTo(tx, ty); c.lineTo(mx, my); c.closePath(); c.fill();
  g = c.createLinearGradient(X + w, Y, tx, ty); g.addColorStop(0, `rgba(60,120,195,${.85 * a})`); g.addColorStop(1, `rgba(140,195,240,${.85 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(mx, my); c.lineTo(tx, ty); c.lineTo(X + w, Y); c.closePath(); c.fill();
  c.strokeStyle = `rgba(255,255,255,${.95 * a})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(mx, my); c.lineTo(tx, ty); c.stroke();
  c.strokeStyle = `rgba(225,245,255,${.6 * a})`; c.lineWidth = .8; c.beginPath(); c.moveTo(X - w, Y); c.lineTo(tx, ty); c.lineTo(X + w, Y); c.stroke();
  const op = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; rgGlow(c, tx, ty + 2, 5 + w * .3, '235,250,255', .7 * a); if (Math.sin(time * 3 + X * .1) > .85) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(tx - 6, ty); c.lineTo(tx + 6, ty); c.moveTo(tx, ty - 6); c.lineTo(tx, ty + 6); c.stroke(); } c.globalCompositeOperation = op;
}
function mgShard(c, X, Y, ang, L, W, a) {   // a long sharp ice crystal flying along ang (screen): lit upper face, shadowed lower face
  c.save(); c.translate(X, Y); c.rotate(ang);
  let g = c.createLinearGradient(-L * .4, 0, L * .6, 0); g.addColorStop(0, `rgba(190,232,255,${.35 * a})`); g.addColorStop(1, `rgba(252,255,255,${a})`); c.fillStyle = g; c.beginPath(); c.moveTo(L * .6, 0); c.lineTo(0, -W); c.lineTo(-L * .4, 0); c.closePath(); c.fill();
  g = c.createLinearGradient(-L * .4, 0, L * .6, 0); g.addColorStop(0, `rgba(60,120,200,${.3 * a})`); g.addColorStop(1, `rgba(120,185,240,${.95 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(L * .6, 0); c.lineTo(0, W); c.lineTo(-L * .4, 0); c.closePath(); c.fill();
  c.strokeStyle = `rgba(255,255,255,${.9 * a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(L * .6, 0); c.lineTo(-L * .4, 0); c.stroke(); c.restore();
}
function mgShardOld(c, X, Y, ang, L, W, a) {
  c.save(); c.translate(X, Y); c.rotate(ang); const g = c.createLinearGradient(-L, 0, L * .6, 0); g.addColorStop(0, `rgba(120,200,255,${.2 * a})`); g.addColorStop(.6, `rgba(190,235,255,${.9 * a})`); g.addColorStop(1, `rgba(255,255,255,${a})`);
  c.fillStyle = g; c.beginPath(); c.moveTo(L * .6, 0); c.lineTo(0, -W); c.lineTo(-L * .4, 0); c.lineTo(0, W); c.closePath(); c.fill(); c.strokeStyle = `rgba(255,255,255,${.8 * a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(L * .6, 0); c.lineTo(-L * .4, 0); c.stroke(); c.restore();
}
function mgIceLance(a, lv) {   // 아이스 랜스: three sharp crystals in a fan, three times
  const base = Math.atan2(a.dy, a.dx);
  for (let v = 0; v < 3; v++) later(.3 + v * .15, () => { if (!P.alive) return; const T = mgTip(60); mgSnd('ice', 1.4); sfx('shoot');
    for (const off of [-.2, 0, .2]) { const an = base + off, dx = Math.cos(an), dy = Math.sin(an);
      mgProj({ x: T.x, y: T.y, z: T.z, dx, dy, spd: 17, life: 7 / 17, r: .32, pierce: 1, zf: 40, tl: 6,
        look: (c, q, X, Y) => { const sa = Math.atan2((q.dx + q.dy) * 16, (q.dx - q.dy) * 32); for (let i = 1; i < q.trail.length; i++) { const [tx, ty, tz] = q.trail[i]; rgGlow(c, mgSX(tx, ty), mgSY(tx, ty) - tz, 12 * (1 - i / q.trail.length), MGC.ice, .4 * (1 - i / q.trail.length)); }
          rgGlow(c, X, Y, 20, MGC.ice, .6); c.globalCompositeOperation = 'source-over'; mgShard(c, X, Y, sa, 26, 5, 1); if (rnd() < .4) particle({ x: q.x, y: q.y, z: q.z, life: .3, size: 2, color: '#e8f8ff', glow: true, grav: 0 }); },
        onHit: (m, q) => { mgDmg(m, .9, { color: '#bfe8ff', chill: 2 }); mgHitFx(m, MGC.ice, false); for (let i = 0; i < 5; i++) { const an2 = rnd() * TAU, s = 1 + rnd() * 2; particle({ x: m.x, y: m.y, z: m.def.h * .5, vx: Math.cos(an2) * s, vy: Math.sin(an2) * s, vz: 40 + rnd() * 70, grav: 240, life: .4, size: 2 + rnd() * 2, color: '#eaf8ff', streak: true }); } },
        onEnd: q => { if (!q.hit.size) mgEmbers(q.x, q.y, q.z, MGC.ice2, 3, 1, 30); } }); }
  });
}
function mgIceArrow(x, y, z, an) {   // a small arrow of ice flung from the spinning orb
  const dx = Math.cos(an), dy = Math.sin(an); if (rnd() < .35) mgSnd('ice', .5);
  mgProj({ x: x + dx * .3, y: y + dy * .3, z, dx, dy, spd: 12, life: 3.2 / 12, r: .28, zf: 26, tl: 5,
    look: (c, q, X, Y) => { const sa = Math.atan2((q.dx + q.dy) * 16, (q.dx - q.dy) * 32); rgGlow(c, X, Y, 14, MGC.ice, .5); c.globalCompositeOperation = 'source-over'; mgShard(c, X, Y, sa, 30, 3.6, 1); if (rnd() < .3) mgPuff({ x: q.x, y: q.y, z: q.z, life: .4, size: 6, color: 'rgba(230,248,255,.18)', grav: 0 }); },
    onHit: m => { mgDmg(m, .4, { color: '#cfeeff', chill: 2 }); sparks(m.x, m.y, '#e8f8ff', 3, m.def.h * .5); },
    onEnd: q => { if (!q.hit.size) particle({ x: q.x, y: q.y, z: q.z, life: .25, size: 2.5, color: '#e8f8ff', glow: true, grav: 0 }); } });
}
function mgIceBall(a, lv) {   // 아이스볼: a great orb that freezes everything round it, then the frozen shatter
  later(.32, () => { if (!P.alive) return; const T = mgTip(66), dx = a.x - T.x, dy = a.y - T.y, d = Math.max(4.5, Math.hypot(dx, dy)); mgSnd('ice', 1.8);
    mgProj({ x: T.x, y: T.y, z: T.z, dx: dx / d, dy: dy / d, spd: 6, life: d / 6 + .05, r: .55, zf: 36, tl: 14, sp: rnd() * 6, pierce: 1, em: 0, sa: Math.atan2(dy, dx),
      tick: (q, dt) => { q.em -= dt; while (q.em <= 0) { q.em += .05; q.sa += .75; mgIceArrow(q.x, q.y, q.z, q.sa); mgIceArrow(q.x, q.y, q.z, q.sa + Math.PI); } },
      onHit: m => { mgDmg(m, .5, { color: '#cfeeff', chill: 2 }); mgHitFx(m, MGC.ice, false); },
      look: (c, q, X, Y) => { for (let i = 2; i < q.trail.length; i += 2) { const [tx, ty, tz] = q.trail[i]; rgGlow(c, mgSX(tx, ty), mgSY(tx, ty) - tz, 26 * (1 - i / q.trail.length), MGC.ice, .3); }
        rgGlow(c, X, Y, 52, MGC.ice, .7); c.globalCompositeOperation = 'source-over'; const R = 17, g = c.createRadialGradient(X - 5, Y - 6, 2, X, Y, R); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.5, 'rgba(170,225,255,.85)'); g.addColorStop(1, 'rgba(70,140,220,.8)');
        c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; rgGlow(c, X - 5, Y - 6, 8, '255,255,255', .9); c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 4; i++) { const an = -q.t * 3 + i * 1.57; mgShard(c, X + Math.cos(an) * (R + 6), Y + Math.sin(an) * (R + 6) * .6, an, 12, 3, .9); }
        for (let i = 0; i < 2; i++) mgPuff({ x: q.x + (rnd() - .5) * .5, y: q.y + (rnd() - .5) * .5, z: q.z + (rnd() - .5) * 16, vx: (rnd() - .5) * .6, vy: (rnd() - .5) * .6, vz: -6 - rnd() * 10, grav: 0, life: .7 + rnd() * .5, size: 8 + rnd() * 10, color: 'rgba(225,245,255,.16)' });   // cold mist rolling off it
        if (rnd() < .5) particle({ x: q.x, y: q.y, z: q.z, vx: (rnd() - .5) * 2, vy: (rnd() - .5) * 2, vz: (rnd() - .5) * 20, grav: 30, life: .5, size: 2, color: '#f0fbff', glow: true }); },
      onEnd: q => { const bx = q.x, by = q.y, R = 2.4, froze = mgNear(bx, by, R); mgSnd('ice', 2.2); sfx('boom'); shake(6); flash(.12, MGC.ice);
        for (const m of froze) { mgDmg(m, 1.6, { color: '#cfeeff' }); mgFreeze(m, 1.8); }
        pfx({ x: bx, y: by, dur: 1.1, ground: 1, sp: [...Array(14)].map(() => [rnd() * TAU, .7 + rnd() * 1.6, 16 + rnd() * 26]), draw: (c, q2) => { const k = Math.min(1, q2.t / .18), a2 = q2.t < .7 ? 1 : 1 - (q2.t - .7) / .4, X = mgSX(q2.x, q2.y), Y = mgSY(q2.x, q2.y);
          mgDrawTex(c, mgIceTex(1), X, Y, mgRX(R) * 1.05 * k, q2.x * 3, .9 * a2);
          for (const [an, r, h] of q2.sp) { const px = X + Math.cos(an) * mgRX(r * k), py = Y + Math.sin(an) * mgRY(r * k); mgCrystal(c, px, py, h * 1.2 * k, 6 + h * .12, (an % 1) - .5, .92 * a2); } } });
        pfx({ x: bx, y: by, dur: .45, top: (c, q2) => { const k = q2.t / q2.dur, X = mgSX(q2.x, q2.y), Y = mgSY(q2.x, q2.y) - 30; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 110 * (.5 + k), MGC.ice, .9 * (1 - k)); rgGlow(c, X, Y, 40, '255,255,255', 1 - k); } });
        mgEmbers(bx, by, 30, MGC.ice2, 22, 3.4, 140); mgBlast(bx, by, R, MGC.ice, { debris: 10, dcol: '#dff4ff', plume: 8, pcol: '225,242,255' });
        later(.6, () => { let n = 0; for (const m of froze) if (mgShatter(m, 1.2)) n++; if (n) { shake(4); sfx('hit'); } });
      } });
  });
}
function mgBlizzard(a, lv) {   // 블리자드: the ground in front freezes over, snow and hail fall on it, whatever stands there is chilled and may freeze solid
  later(.3, () => { if (!P.alive) return; const R = 2.8, cx0 = P.x + a.dx * 3.3, cy0 = P.y + a.dy * 3.3; mgSnd('wind', 2); mgSnd('ice', 1.6); shake(3);
    const sp = [...Array(26)].map(() => { const an = rnd() * TAU, r = Math.sqrt(rnd()) * R * .95; return [Math.cos(an) * r, Math.sin(an) * r, 10 + rnd() * 22, rnd() * .6 - .3, rnd()]; });   // ice spikes on the field
    const cr = [...Array(10)].map(() => [rnd() * TAU, .3 + rnd() * .6]);
    pfx({ x: cx0, y: cy0, dur: 4, tick: 0, hail: 0, tk: Math.floor(rnd() * 2), rot: rnd() * TAU, fl: [...Array(80)].map(() => [rnd() * TAU, Math.sqrt(rnd()) * R, rnd(), .5 + rnd()]), upd: (q, dt) => {
      q.tick -= dt; if (q.tick <= 0 && q.t < q.dur - .3) { q.tick = .3; for (const m of mgNear(q.x, q.y, R)) { mgDmg(m, .3, { color: '#cfeeff', chill: 1.5 }); if (rnd() < .1 && !(m.mgFz > time)) mgFreeze(m, 1.3); else if (rnd() < .4) mgHitFx(m, MGC.ice, false); } }
      q.hail -= dt; while (q.hail <= 0 && q.t < q.dur - .2) { q.hail += .05; const an = rnd() * TAU, r = Math.sqrt(rnd()) * R, hx = q.x + Math.cos(an) * r, hy = q.y + Math.sin(an) * r;
        pfx({ x: hx, y: hy, dur: .32, top: (c, h) => { const k = h.t / h.dur, X = mgSX(h.x, h.y) + 50 * (1 - k), Y = mgSY(h.x, h.y) - 260 * (1 - k); c.globalCompositeOperation = 'source-over'; mgShard(c, X, Y, 1.75, 14, 2.6, .9); },
          upd: h => { if (h.t >= h.dur) { for (let k2 = 0; k2 < 3; k2++) { const a2 = rnd() * TAU; particle({ x: h.x, y: h.y, z: 2, vx: Math.cos(a2) * 1.2, vy: Math.sin(a2), vz: 40 + rnd() * 40, grav: 260, life: .3, size: 2, color: '#eefaff' }); } return true; } return false; } }); }
      if (rnd() < .5) mgPuff({ x: q.x + (rnd() - .5) * R * 1.6, y: q.y + (rnd() - .5) * R * 1.6, z: 4, vx: (rnd() - .5) * .8, vy: (rnd() - .5) * .8, vz: 4, grav: 0, life: 1.2, size: 12 + rnd() * 12, color: 'rgba(225,245,255,.14)' });   // cold mist over the ice
      return q.t >= q.dur; },
      draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), g0 = Math.min(1, q.t / .35), A = Math.min(1, (q.dur - q.t) / .5);
        c.globalCompositeOperation = 'source-over'; mgDrawTex(c, mgIceTex(q.tk), X, Y, mgRX(R) * 1.12 * (.3 + .7 * g0), q.rot, A);   // a sheet of ice spreading over the ground
        c.globalCompositeOperation = 'lighter'; for (const f of q.fl) { const an = f[0] + q.t * .4 * f[3], r = f[1], px = X + Math.cos(an) * mgRX(r) + ((q.t * 40 * f[3] + f[2] * 300) % 60) - 30, py = Y + Math.sin(an) * mgRY(r) - ((q.t * 70 * f[3] + f[2] * 200) % 150); c.fillStyle = `rgba(245,252,255,${.8 * A})`; c.fillRect(px, py, 2.2, 2.2); }   // snow driving across it
        rgGlow(c, X, Y - 20, mgRX(R) * .7, '200,235,255', .15 * A); } });
  });
}
function mgWaterBless(a, lv) {   // 워터 블레스: a powerful jet of water shot straight ahead like a beam
  later(.32, () => { if (!P.alive) return; const dx = a.dx, dy = a.dy, LEN = 7, DUR = 1, W = .6; mgSnd('ice', 1.2); mgSnd('wind', 1.4); sfx('skill'); shake(3);
    const ray = (x, y) => { let L = 0; while (L < LEN && !solidAt(x + dx * (L + .2), y + dy * (L + .2))) L += .2; return L; };
    pfx({ x: P.x, y: P.y, dur: DUR + .25, tick: 0, L: 0, upd: (q, dt) => { const T = mgTip(56); q.sx = T.x; q.sy = T.y; q.sz = T.z; q.x = T.x + dx * 2; q.y = T.y + dy * 2;
        const grow = Math.min(1, q.t / .12); q.L = ray(T.x, T.y) * grow;
        q.tick -= dt; if (q.tick <= 0 && q.t < DUR) { q.tick = .12; let n = 0;
          for (const m of monsters) { if (!m.alive) continue; const rx = m.x - T.x, ry = m.y - T.y, along = rx * dx + ry * dy, side = Math.abs(rx * dy - ry * dx);
            if (along > 0 && along < q.L + .3 && side < W + m.def.r * .5) { n++; mgDmg(m, .3, { color: '#9fd0ff' }); const px = m.x + dx * .22, py = m.y + dy * .22; if (canStand(px, py, m)) { m.x = px; m.y = py; } if (rnd() < .5) mgHitFx(m, MGC.water, false);
              for (let k = 0; k < 3; k++) { const an = Math.atan2(dy, dx) + Math.PI + (rnd() - .5) * 2.2, s2 = 1.5 + rnd() * 2.5; particle({ x: m.x, y: m.y, z: m.def.h * .5, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2, vz: 40 + rnd() * 80, grav: 300, life: .45, size: 2 + rnd() * 2, color: rnd() < .5 ? '#e0f4ff' : '#6ab4ff' }); } } }
          if (n && rnd() < .5) sfx('hit'); }
        if (q.t < DUR) { const f = rnd() * q.L; particle({ x: T.x + dx * f + (rnd() - .5) * .3, y: T.y + dy * f + (rnd() - .5) * .3, z: T.z - f * 3 + (rnd() - .5) * 14, vx: dx * 3 + (rnd() - .5), vy: dy * 3 + (rnd() - .5), vz: 20 + rnd() * 50, grav: 260, life: .35 + rnd() * .3, size: 1.8 + rnd() * 2.2, color: rnd() < .6 ? '#d8f0ff' : '#7cc0ff', glow: rnd() < .3 });
          const ex = T.x + dx * q.L, ey = T.y + dy * q.L; for (let k = 0; k < 2; k++) { const an = rnd() * TAU, s2 = 1 + rnd() * 2.6; particle({ x: ex, y: ey, z: T.z - q.L * 3, vx: Math.cos(an) * s2 - dx, vy: Math.sin(an) * s2 - dy, vz: 50 + rnd() * 100, grav: 320, life: .5, size: 2 + rnd() * 3, color: rnd() < .5 ? '#ffffff' : '#8fcaff' }); } }
        return q.t >= q.dur; },
      top: (c, q) => { if (q.sx == null) return; const k = q.t, A = k < DUR ? 1 : 1 - (k - DUR) / .25, X1 = mgSX(q.sx, q.sy), Y1 = mgSY(q.sx, q.sy) - q.sz, ex = q.sx + dx * q.L, ey = q.sy + dy * q.L, X2 = mgSX(ex, ey), Y2 = mgSY(ex, ey) - (q.sz - q.L * 3);
        const L = Math.hypot(X2 - X1, Y2 - Y1) || 1, nx = -(Y2 - Y1) / L, ny = (X2 - X1) / L, wid = (k < .1 ? k / .1 : 1) * A, pul = 1 + .12 * Math.sin(k * 40);
        const edge = (side, w) => { const pts = []; for (let i = 0; i <= 24; i++) { const f = i / 24, o = side * (w * (.55 + .45 * Math.min(1, f * 4)) * pul + Math.sin(k * 30 - f * 18 + side) * 2.2 * f); pts.push([X1 + (X2 - X1) * f + nx * o, Y1 + (Y2 - Y1) * f + ny * o]); } return pts; };
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(80,160,255,${.22 * wid})`; c.lineWidth = 34 * wid; c.lineCap = 'round'; c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X2, Y2); c.stroke();
        c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(X1 + nx * 14, Y1 + ny * 14, X1 - nx * 14, Y1 - ny * 14); g.addColorStop(0, `rgba(40,110,220,${.85 * A})`); g.addColorStop(.5, `rgba(140,210,255,${.95 * A})`); g.addColorStop(1, `rgba(40,110,220,${.85 * A})`);
        const a1 = edge(1, 11 * wid), a2 = edge(-1, 11 * wid).reverse(); c.fillStyle = g; c.beginPath(); a1.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); a2.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.setLineDash([18, 14]); c.lineDashOffset = -k * 420;   // streaks rushing along the jet
        c.strokeStyle = `rgba(230,248,255,${.85 * A})`; c.lineWidth = 3.5 * wid; c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X2, Y2); c.stroke();
        c.setLineDash([8, 22]); c.lineDashOffset = -k * 560; c.strokeStyle = `rgba(200,235,255,${.6 * A})`; c.lineWidth = 2; for (const s2 of [-6, 6]) { c.beginPath(); c.moveTo(X1 + nx * s2 * wid, Y1 + ny * s2 * wid); c.lineTo(X2 + nx * s2 * wid, Y2 + ny * s2 * wid); c.stroke(); } c.setLineDash([]);
        rgGlow(c, X1, Y1, 26 * wid, MGC.water, .9); rgGlow(c, X1, Y1, 10, '255,255,255', A);
        rgGlow(c, X2, Y2, 42 * wid * pul, MGC.water, .8 * A); rgGlow(c, X2, Y2, 16 * wid, MGC.water2, A);
        c.strokeStyle = `rgba(220,245,255,${.7 * A})`; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = k * 9 + i * 1.05, r0 = 10 + (k * 60 + i * 7) % 18; c.beginPath(); c.arc(X2, Y2, r0, an, an + .9); c.stroke(); } } });
    pfx({ x: P.x, y: P.y, dur: DUR, ground: 1, draw: (c, q) => { const T = mgTip(56), L = ray(T.x, T.y) * Math.min(1, q.t / .12), A = 1 - q.t / q.dur; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(90,170,255,${.25 * A})`; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(mgSX(T.x, T.y), mgSY(T.x, T.y)); c.lineTo(mgSX(T.x + dx * L, T.y + dy * L), mgSY(T.x + dx * L, T.y + dy * L)); c.stroke(); } });
  });
}

/* ===================== 번개 ===================== */
function mgBolt(c, x1, y1, x2, y2, rgb, w, jag, seed) {   // a jagged lightning stroke, re-drawn each frame so it flickers
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(4, Math.round(L / 14)), px = -(y2 - y1) / L, py = (x2 - x1) / L, pts = [[x1, y1]];
  for (let i = 1; i < n; i++) { const f = i / n, o = (rnd() - .5) * jag * Math.sin(f * Math.PI) * 2; pts.push([x1 + (x2 - x1) * f + px * o, y1 + (y2 - y1) * f + py * o]); } pts.push([x2, y2]);
  for (const [lw, al, col] of [[w * 3.2, .25, rgb], [w * 1.6, .6, rgb], [w * .6, 1, '255,255,255']]) { c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = lw; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  if (L > 60) for (let b = 0; b < 2; b++) { const i = 1 + Math.floor(rnd() * (pts.length - 2)), [bx, by] = pts[i], an = Math.atan2(y2 - y1, x2 - x1) + (rnd() - .5) * 1.6, bl = 14 + rnd() * 22; c.strokeStyle = `rgba(${rgb},.7)`; c.lineWidth = w * .5; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(an) * bl * .5 + (rnd() - .5) * 6, by + Math.sin(an) * bl * .5 + (rnd() - .5) * 6); c.lineTo(bx + Math.cos(an) * bl, by + Math.sin(an) * bl); c.stroke(); }
}
function mgZap(x1, y1, z1, m, dur = .22, w = 3) { pfx({ x: m.x, y: m.y, mon: m, x1, y1, z1, dur, top: (c, q) => { const k = q.t / q.dur, mm = q.mon; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k * .6; mgBolt(c, mgSX(q.x1, q.y1), mgSY(q.x1, q.y1) - q.z1, mgSX(mm.x, mm.y), mgSY(mm.x, mm.y) - mm.def.h * .5, MGC.elec, w, 16); rgGlow(c, mgSX(mm.x, mm.y), mgSY(mm.x, mm.y) - mm.def.h * .5, 34, MGC.elec, .9 * (1 - k)); } }); }
function mgLightning(a, lv) {   // 라이트닝 볼트: a bolt from the staff that leaps from enemy to enemy
  later(.28, () => { if (!P.alive) return; const T = mgTip(70); mgSnd('elec', 2); sfx('shoot');
    let first = mgNear(a.x, a.y, 3, 1)[0] || mgNear(P.x, P.y, 7.5, 1)[0];
    if (!first) { const ex = P.x + a.dx * 6, ey = P.y + a.dy * 6; pfx({ x: ex, y: ey, dur: .2, top: (c, q) => { c.globalCompositeOperation = 'lighter'; mgBolt(c, mgSX(T.x, T.y), mgSY(T.x, T.y) - T.z, mgSX(q.x, q.y), mgSY(q.x, q.y) - 10, MGC.elec, 3, 18); } }); return; }
    const hit = new Set(); let src = { x: T.x, y: T.y, z: T.z }, m = first;
    for (let i = 0; i < 5 && m; i++) { const s = src, mm = m; hit.add(mm); later(i * .06, () => { if (!mm.alive) return; mgZap(s.x, s.y, s.z, mm, .24, i ? 2.6 : 3.4); mgDmg(mm, i ? 1.5 : 3, { color: '#c8d0ff', stun: .15 }); mgHitFx(mm, MGC.elec, i === 0); if (i === 0) shake(3); });
      src = { x: mm.x, y: mm.y, z: mm.def.h * .5 }; m = mgNear(mm.x, mm.y, 3.6, 1, hit)[0]; }
  });
}
function mgBallLightning(a, lv) {   // 볼 라이트닝: a slow crackling ball that shocks what it passes
  later(.3, () => { if (!P.alive) return; const T = mgTip(64); mgSnd('elec', 1.6);
    mgProj({ x: T.x, y: T.y, z: T.z, dx: a.dx, dy: a.dy, spd: 3.2, life: 2.3, r: .45, pierce: 1, zf: 44, tl: 1, zt: 0, arcs: [],
      tick: (q, dt) => { q.zt -= dt; if (q.zt <= 0) { q.zt = .3; const ts = mgNear(q.x, q.y, 2.6, 3); if (ts.length) mgSnd('elec', 1); for (const m of ts) { mgZap(q.x, q.y, q.z, m, .18, 2.2); mgDmg(m, .45, { color: '#c8d0ff', stun: .1 }); } } },
      onHit: m => { mgDmg(m, .3, { color: '#c8d0ff' }); },
      look: (c, q, X, Y) => { const p = 1 + Math.sin(q.t * 30) * .1; rgGlow(c, X, Y, 30 * p, MGC.elec, .6); rgGlow(c, X, Y, 11 * p, MGC.elec2, .9); rgGlow(c, X, Y, 7, '255,255,255', 1);
        for (let i = 0; i < 4; i++) { const an = rnd() * TAU, r = 16 + rnd() * 16; mgBolt(c, X, Y, X + Math.cos(an) * r, Y + Math.sin(an) * r * .8, MGC.elec, 1.4, 6); } },
      onEnd: q => { const bx = q.x, by = q.y; aoe(bx, by, 1.8, P.power * 1.5, { color: '#c8d0ff', stun: .4, nofx: true }); for (const m of mgNear(bx, by, 1.8)) mgHitFx(m, MGC.elec, true);
        pfx({ x: bx, y: by, z: q.z, dur: .35, top: (c, q2) => { const k = q2.t / q2.dur, X = mgSX(q2.x, q2.y), Y = mgSY(q2.x, q2.y) - q2.z; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 90 * (.5 + k), MGC.elec, 1 - k); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + k; mgBolt(c, X, Y, X + Math.cos(an) * 70 * (.4 + k), Y + Math.sin(an) * 40 * (.4 + k), MGC.elec, 2, 10); } } });
        ring(bx, by, 1.8, 'rgba(190,200,255,.9)', .35, 3); mgBlast(bx, by, 1.8, MGC.elec, { debris: 6, plume: 0 }); shake(5); flash(.1, MGC.elec); sfx('boom'); mgSnd('elec', 2); } });
  });
}
function mgSkyBolt(x, y, w, rgb = MGC.elec) { pfx({ x, y, dur: .26, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k * .7; mgBolt(c, X + 30, Y - 420, X, Y - 4, rgb, w, 30); rgGlow(c, X, Y - 8, 26 + w * 8, rgb, .9 * (1 - k)); } });
  pfx({ x, y, dur: .5, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${rgb},${.45 * (1 - k)})`; mgEll(c, X, Y, .6 + w * .1 + k * .4); c.fill(); } }); sparks(x, y, '#e6ecff', 6, 6); }
function mgThunderStorm(a, lv) {   // 썬더 스톰: a storm cloud that keeps striking what stands under it
  const x = a.x, y = a.y, R = 3;
  later(.32, () => { if (!P.alive) return; mgSnd('wind', 1.4);
    pfx({ x, y, dur: 2.9, tick: .35, blobs: [...Array(12)].map(() => [rnd() * TAU, rnd() * R * .9, .5 + rnd() * .6]), fl: 0, upd: (q, dt) => { q.fl = Math.max(0, q.fl - dt * 5);
      q.tick -= dt; if (q.tick <= 0 && q.t < q.dur - .3) { q.tick = .2; const ts = mgNear(q.x, q.y, R); const m = ts.length ? ts[Math.floor(rnd() * ts.length)] : null; const an = rnd() * TAU, r = Math.sqrt(rnd()) * R, bx = m ? m.x : q.x + Math.cos(an) * r, by = m ? m.y : q.y + Math.sin(an) * r;
        mgSkyBolt(bx, by, 3); q.fl = 1; mgSnd('elec', 1.2); for (const mm of mgNear(bx, by, .8)) { mgDmg(mm, .9, { color: '#c8d0ff', stun: .3 }); mgHitFx(mm, MGC.elec, false); } if (rnd() < .4) shake(2.5); }
      return q.t >= q.dur; },
      draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), a2 = Math.min(1, q.t / .4, (q.dur - q.t) / .4); c.fillStyle = `rgba(20,20,40,${.3 * a2})`; mgEll(c, X, Y, R); c.fill(); },
      top: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - 300, a2 = Math.min(1, q.t / .4, (q.dur - q.t) / .4);
        for (const [an, r, s] of q.blobs) { const px = X + Math.cos(an + q.t * .3) * mgRX(r), py = Y + Math.sin(an + q.t * .3) * mgRY(r) * .7, R2 = 46 * s + 20; const g = c.createRadialGradient(px, py, 4, px, py, R2); g.addColorStop(0, `rgba(70,64,100,${.85 * a2})`); g.addColorStop(1, 'rgba(40,36,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, R2, 0, TAU); c.fill(); }
        if (q.fl > 0) { c.globalCompositeOperation = 'lighter'; rgGlow(c, X + (rnd() - .5) * 80, Y, 120, MGC.elec, .55 * q.fl * a2); } } });
  });
}
function mgThunderbolt(a, lv) {   // 천둥 낙뢰: one huge bolt after a short charge
  const x = a.x, y = a.y, R = 2.2;
  later(.3, () => { if (!P.alive) return; mgSnd('elec', 1.2);
    pfx({ x, y, dur: .55, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(200,210,255,${.4 + .6 * k})`; c.lineWidth = 2; mgEll(c, X, Y, R * (1.25 - k * .25)); c.stroke(); mgEll(c, X, Y, R * .55 * k); c.stroke();
      for (let i = 0; i < 3; i++) { const a0 = rnd() * TAU; mgBolt(c, X + Math.cos(a0) * mgRX(R), Y + Math.sin(a0) * mgRY(R), X, Y, MGC.elec, 1.2, 8); } } });
    later(.55, () => { pfx({ x, y, dur: .4, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k * .6; for (let i = 0; i < 2; i++) mgBolt(c, X + 20 - i * 30, Y - 520, X, Y - 4, MGC.elec, 7 - i * 3, 40); rgGlow(c, X, Y - 30, 160 * (1 - k * .5), MGC.elec, 1 - k); rgGlow(c, X, Y - 10, 60, '255,255,255', 1 - k); } });
      { const c0 = mgNear(x, y, .9, 1)[0]; if (c0) mgDmg(c0, 3, { color: '#ffffff' }); } aoe(x, y, R, P.power * 4.5, { color: '#d8e0ff', stun: 1.5, knock: 2, kx: x, ky: y, nofx: true }); for (const m of mgNear(x, y, R)) mgHitFx(m, MGC.elec, true);
      shake(10); flash(.35, '220,230,255'); stopFrame(.1); mgBlast(x, y, R, MGC.elec, { debris: 14, plume: 8, pcol: '50,48,60' }); sfx('boom'); mgSnd('elec', 2.4); mgSnd('boom', 1.6); ring(x, y, R, 'rgba(220,230,255,.95)', .4, 5);
      pfx({ x, y, dur: 1.3, ground: 1, draw: (c, q) => { const a2 = 1 - q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.fillStyle = `rgba(20,20,30,${.45 * a2})`; mgEll(c, X, Y, 1.1); c.fill(); c.globalCompositeOperation = 'lighter'; if (rnd() < .7) for (let i = 0; i < 2; i++) { const a0 = rnd() * TAU, r0 = .4 + rnd() * 1.6; mgBolt(c, X + Math.cos(a0) * mgRX(r0), Y + Math.sin(a0) * mgRY(r0), X + Math.cos(a0 + .7) * mgRX(r0 * .5), Y + Math.sin(a0 + .7) * mgRY(r0 * .5), MGC.elec, 1.2 * a2, 6); } } }); });
  });
}

/* ===================== 비전 ===================== */
function mgArcBurst(x, y, r, big) { pfx({ x, y, r, dur: .5, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${MGC.arc},${1 - k})`; c.lineWidth = 3; mgEll(c, X, Y, q.r * (.3 + .8 * k)); c.stroke();
    c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + k * 2; c.beginPath(); c.moveTo(X + Math.cos(an) * mgRX(q.r * .4), Y + Math.sin(an) * mgRY(q.r * .4)); c.lineTo(X + Math.cos(an + 1.05) * mgRX(q.r * .4), Y + Math.sin(an + 1.05) * mgRY(q.r * .4)); c.stroke(); } } });
  pfx({ x, y, dur: .4, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - 34; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, (big ? 110 : 70) * (.5 + k * .6), MGC.arc, .9 * (1 - k)); rgGlow(c, X, Y, 30, MGC.arc2, 1 - k); } });
  for (let i = 0; i < (big ? 18 : 10); i++) { const an = rnd() * TAU, s = 1 + rnd() * 2.6; particle({ x, y, z: 20 + rnd() * 30, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 20 + rnd() * 60, grav: 30, life: .4 + rnd() * .4, size: 2 + rnd() * 2, color: rnd() < .5 ? '#e8c8ff' : '#a070ff', glow: true }); } }
function mgBlink(a, lv) {   // 블링크: vanish on the spot and reappear at the aimed point, walls and cliffs are no obstacle
  const ox = P.x, oy = P.y, d0 = Math.min(5, Math.max(1.5, Math.hypot(a.x - P.x, a.y - P.y)));
  let tx = ox + a.dx * d0, ty = oy + a.dy * d0, ok = canStand(tx, ty);
  for (let r = .35; !ok && r <= 1.6; r += .35) for (let k = 0; k < 12 && !ok; k++) { const an = k / 12 * TAU, x = tx + Math.cos(an) * r, y = ty + Math.sin(an) * r; if (canStand(x, y)) { tx = x; ty = y; ok = true; } }
  for (let d = d0; !ok && d > .5; d -= .25) { const x = ox + a.dx * d, y = oy + a.dy * d; if (canStand(x, y)) { tx = x; ty = y; ok = true; } }
  if (!ok) { tx = ox; ty = oy; }
  const OUT = .14, IN = .2; P.moveTo = null; P.target = null; P.invulT = Math.max(P.invulT || 0, time + OUT + IN + .3); setFace(a.dx, a.dy);
  mgSnd('holy', 1.6); sfx('dash'); P.skT = 99;
  // the spot it leaves: the body folds into a sliver of light and is gone
  mgArcBurst(ox, oy, 1.4, false); aoe(ox, oy, 1.4, P.power * .8, { color: '#d8b8ff', nofx: true });
  for (let i = 0; i < 22; i++) { const an = rnd() * TAU, r = .5 + rnd() * .9; particle({ x: ox + Math.cos(an) * r, y: oy + Math.sin(an) * r, z: 10 + rnd() * 70, vx: -Math.cos(an) * r * 7, vy: -Math.sin(an) * r * 7, vz: 0, grav: 0, life: OUT + .02, size: 2 + rnd() * 2, color: rnd() < .5 ? '#e8d4ff' : '#a878ff', glow: true, streak: true }); }
  pfx({ x: ox, y: oy, dur: .5, top: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), t = q.t; c.globalCompositeOperation = 'lighter';
    if (t < OUT + .08) { const k = Math.min(1, t / OUT), w = 26 * (1 - k) + 2, h = 70 + 40 * k, al = t < OUT ? 1 : 1 - (t - OUT) / .08;
      const g = c.createLinearGradient(X, Y - h - 10, X, Y + 6); g.addColorStop(0, `rgba(${MGC.arc},0)`); g.addColorStop(.5, `rgba(245,230,255,${.9 * al})`); g.addColorStop(1, `rgba(${MGC.arc},0)`); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y - h * .5, w, h * .6, 0, 0, TAU); c.fill(); rgGlow(c, X, Y - 44, 50, MGC.arc, .7 * al); }
    if (t > OUT - .02 && t < OUT + .1) { const k = (t - OUT + .02) / .12; rgGlow(c, X, Y - 44, 30 + 50 * k, '255,255,255', 1 - k); } } });
  // the spot it arrives at: a rune circle opens first, then the body condenses out of light
  pfx({ x: tx, y: ty, dur: OUT + IN + .45, ground: 1, draw: (c, q) => { const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), t = q.t, k = Math.min(1, t / OUT), f = Math.max(0, 1 - Math.max(0, t - OUT - IN) / .45);
      c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); c.rotate(t * 3); c.strokeStyle = `rgba(${MGC.arc},${.85 * f})`; c.lineWidth = 1.6;
      const R = 48 * (.4 + .6 * k); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, R * .72, 0, TAU); c.stroke();
      for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(an) * R, Math.sin(an) * R); c.lineTo(Math.cos(an + 2.1) * R, Math.sin(an + 2.1) * R); c.stroke(); } c.restore();
      rgGlow(c, X, Y, 54, MGC.arc, .4 * f * k); } });
  pfx({ x: tx, y: ty, dur: OUT + IN, upd: (q, dt) => { const t = q.t;
      if (t < OUT) { P.mgVanOn = 1; P.mgVan = 1 - t / OUT; }
      else { if (!q.moved) { q.moved = 1; P.x = tx; P.y = ty; P.moveTo = null; P.target = null; mgArrive(tx, ty); } P.mgVanOn = 1; P.mgVan = Math.min(1, (t - OUT) / IN); }
      if (t >= q.dur) { P.mgVanOn = 0; P.mgVan = 1; return true; } return false; },
    top: (c, q) => { if (q.t < OUT) return; const k = (q.t - OUT) / IN, X = mgSX(tx, ty), Y = mgSY(tx, ty); c.globalCompositeOperation = 'lighter';
      const h = 110 * (1 - k * .5), w = 4 + 22 * k, g = c.createLinearGradient(X, Y - h - 10, X, Y + 6); g.addColorStop(0, `rgba(${MGC.arc},0)`); g.addColorStop(.5, `rgba(245,230,255,${.85 * (1 - k)})`); g.addColorStop(1, `rgba(${MGC.arc},0)`);
      c.fillStyle = g; c.beginPath(); c.ellipse(X, Y - h * .5, w, h * .6, 0, 0, TAU); c.fill(); rgGlow(c, X, Y - 44, 40, '255,255,255', .8 * (1 - k)); } });
}
function mgArrive(x, y) {
  flash(.08, '220,190,255'); shake(4); mgArcBurst(x, y, 1.7, true); mgBlast(x, y, .9, MGC.arc, { debris: 0 });
  aoe(x, y, 1.7, P.power * .8, { color: '#d8b8ff', knock: 2, nofx: true });
  for (let i = 0; i < 18; i++) { const an = rnd() * TAU, v = 3 + rnd() * 4; particle({ x, y, z: 20 + rnd() * 60, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: 20 + rnd() * 40, grav: 0, life: .35 + rnd() * .25, size: 2 + rnd() * 2, color: rnd() < .5 ? '#f0e0ff' : '#b088ff', glow: true, streak: true }); }
}
function mgArcaneMissile(a, lv) {   // 아케인 미사일: six seeking bolts
  later(.28, () => { if (!P.alive) return; const T = mgTip(68), tg = mgNear(a.x, a.y, 4, 6); if (!tg.length) { const n = mgNear(P.x, P.y, 7.5, 6); tg.push(...n); } const base = Math.atan2(a.dy, a.dx); mgSnd('holy', 1.2);
    for (let i = 0; i < 6; i++) later(i * .05, () => { const an = base + (i % 2 ? 1 : -1) * (.5 + rnd() * .7), t = tg.length ? tg[i % tg.length] : null; sfx('shoot');
      mgProj({ x: T.x, y: T.y, z: T.z, dx: Math.cos(an), dy: Math.sin(an), spd: 10, life: 1.4, r: .3, homing: 1, tgt: t, turn: 7, tl: 10,
        look: (c, q, X, Y) => { c.strokeStyle = 'rgba(200,150,255,.5)'; c.lineWidth = 3; c.beginPath(); q.trail.forEach(([tx, ty, tz], j) => { const px = mgSX(tx, ty), py = mgSY(tx, ty) - tz; j ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); rgGlow(c, X, Y, 22, MGC.arc, .9); rgGlow(c, X, Y, 8, '255,240,255', 1); },
        onHit: m => { mgDmg(m, .7, { color: '#e0c0ff' }); mgHitFx(m, MGC.arc, false); }, onEnd: q => { particle({ x: q.x, y: q.y, z: q.z, life: .3, size: 4, color: '#e8d0ff', glow: true, grav: 0 }); } }); });
  });
}
function mgArcaneCharge(a, lv) {   // 아케인 차지: an arcane blast whose ring races far out, then a black hole that drags everything in, tears up the ground, and collapses in a huge explosion
  const x = a.x, y = a.y, R = 6, DUR = 3.1, T0 = .5;
  later(.32, () => { if (!P.alive) return; shake(9); flash(.22, MGC.arc); stopFrame(.07); sfx('boom'); mgSnd('boom', 1.8); mgSnd('impact', 2); mgSnd('dark', 2.2);
    aoe(x, y, 2.2, P.power * 1.5, { color: '#e0c0ff', knock: 2, kx: x, ky: y, nofx: true }); for (const m of mgNear(x, y, 2.2)) mgHitFx(m, MGC.arc, true);
    mgBlast(x, y, 2, MGC.arc, { debris: 16, plume: 5, pcol: '50,32,70' }); mgArcBurst(x, y, 2, true);
    pfx({ x, y, dur: .8, ground: 1, draw: (c, q) => { const k = Math.min(1, q.t / .5), e = 1 - Math.pow(1 - k, 3), A2 = q.t < .5 ? 1 : 1 - (q.t - .5) / .3, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'lighter';   // 1) the ring racing out
      c.strokeStyle = `rgba(${MGC.arc},${.7 * A2})`; c.lineWidth = 18 * (1 - e * .6); mgEll(c, X, Y, R * e); c.stroke(); c.strokeStyle = `rgba(252,240,255,${.95 * A2})`; c.lineWidth = 3; mgEll(c, X, Y, R * e); c.stroke();
      c.strokeStyle = `rgba(${MGC.arc},${.35 * A2})`; c.lineWidth = 2; mgEll(c, X, Y, R * e * .78); c.stroke(); mgEll(c, X, Y, R * e * .6); c.stroke(); } });
    const crk = [...Array(14)].map((_, i) => { const an = i / 14 * TAU + rnd() * .3, pts = [[0, 0]]; let r0 = .3, a0 = an; for (let k = 0; k < 5; k++) { r0 += .35 + rnd() * .45; a0 += (rnd() - .5) * .5; pts.push([Math.cos(a0) * r0, Math.sin(a0) * r0]); } return pts; });   // cracks torn in the ground
    const rubble = [];
    pfx({ x, y, dur: DUR + .9, tick: T0, rb: 0, rum: 0, dk: [...Array(90)].map(() => [rnd() * TAU, .35 + rnd() * 1.4, .7 + rnd() * 1.8, rnd()]), upd: (q, dt) => {
      for (const r of rubble) { r.r = Math.max(0, r.r - dt * (1.2 + 3 / (r.r + .4))); r.an += dt * (1.5 + 3 / (r.r + .3)); r.z += (60 + (2 - Math.min(2, r.r)) * 40 - r.z) * Math.min(1, dt * 2); r.rot += dt * r.sp; }   // rocks torn up and spiralling in
      for (let i = rubble.length - 1; i >= 0; i--) if (rubble[i].r < .15) rubble.splice(i, 1);
      if (q.t < T0) return false;
      if (q.t < DUR) { const g = Math.min(1, (q.t - T0) / .3);
        for (const m of mgNear(q.x, q.y, R)) { const rx = q.x - m.x, ry = q.y - m.y, l = Math.hypot(rx, ry); if (l > .3) { const s2 = Math.min(l - .25, (2.4 + 3.8 * (1 - l / R)) * dt * g), tx = -ry / l, ty = rx / l, px = m.x + (rx / l) * s2 + tx * s2 * .7, py = m.y + (ry / l) * s2 + ty * s2 * .7; if (canStand(px, py, m)) { m.x = px; m.y = py; } } m.stun = Math.max(m.stun || 0, .15); }
        q.tick -= dt; if (q.tick <= 0) { q.tick = .25; for (const m of mgNear(q.x, q.y, 1.7)) { mgDmg(m, dxy(q.x, q.y, m.x, m.y) < .9 ? .6 : .3, { color: '#d8b8ff' }); if (rnd() < .3) mgHitFx(m, MGC.arc, false); } }
        q.rb -= dt; while (q.rb <= 0) { q.rb += .06; rubble.push({ an: rnd() * TAU, r: 2.2 + rnd() * 3.5, z: 0, s: 3 + rnd() * 6, rot: rnd() * 6, sp: (rnd() - .5) * 10, c: rnd() < .5 ? '58,46,38' : '84,68,54' }); }
        q.rum -= dt; if (q.rum <= 0) { q.rum = .22; shake(2.2); if (rnd() < .5) mgSnd('dark', .9); }
        if (rnd() < .7) { const an = rnd() * TAU, r = R * (.45 + rnd() * .5); mgPuff({ x: q.x + Math.cos(an) * r, y: q.y + Math.sin(an) * r, z: 6, vx: -Math.cos(an) * r * 1.1 - Math.sin(an) * 1.5, vy: -Math.sin(an) * r * 1.1 + Math.cos(an) * 1.5, vz: 6, life: .8, size: 10 + rnd() * 10, col: '110,95,120', a: .3 }); }   // dust dragged inward
        if (rnd() < .9) { const an = rnd() * TAU, r = R * (.5 + rnd() * .45); particle({ x: q.x + Math.cos(an) * r, y: q.y + Math.sin(an) * r, z: 10 + rnd() * 50, vx: -Math.cos(an) * r * 1.5 - Math.sin(an) * 2.2, vy: -Math.sin(an) * r * 1.5 + Math.cos(an) * 2.2, vz: 0, grav: 0, life: .5, size: 1.8 + rnd() * 1.6, color: rnd() < .5 ? '#c8a0ff' : '#f0e0ff', glow: true, streak: true }); }
      } else if (!q.boom) { q.boom = 1; rubble.length = 0;   // 3) the collapse: everything held is thrown out in one huge blast
        { const c0 = mgNear(q.x, q.y, 1, 1)[0]; if (c0) mgDmg(c0, 3, { color: '#ffffff' }); } aoe(q.x, q.y, 3, P.power * 3, { color: '#e0c0ff', knock: 5, kx: q.x, ky: q.y, nofx: true }); for (const m of mgNear(q.x, q.y, 3)) mgHitFx(m, MGC.arc, true);
        mgArcBurst(q.x, q.y, 3, true); mgBlast(q.x, q.y, 3.2, MGC.arc, { debris: 40, dcol: '#3a2c40', plume: 14, pcol: '50,34,66' }); ring(q.x, q.y, 3.2, 'rgba(230,200,255,.95)', .5, 6);
        pfx({ x: q.x, y: q.y, dur: .7, ground: 1, draw: (c, q2) => { const k = q2.t / q2.dur, e = 1 - Math.pow(1 - k, 2.5), X = mgSX(q2.x, q2.y), Y = mgSY(q2.x, q2.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(250,235,255,${1 - k})`; c.lineWidth = 6 * (1 - k) + 1; mgEll(c, X, Y, 7 * e); c.stroke(); c.strokeStyle = `rgba(${MGC.arc},${.6 * (1 - k)})`; c.lineWidth = 20 * (1 - k); mgEll(c, X, Y, 6.6 * e); c.stroke(); } });
        pfx({ x: q.x, y: q.y, dur: .6, top: (c, q2) => { const k = q2.t / q2.dur, X = mgSX(q2.x, q2.y), Y = mgSY(q2.x, q2.y) - 50; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 260 * (.4 + k), MGC.arc, .9 * (1 - k)); rgGlow(c, X, Y, 90 * (1 - k * .5), '255,255,255', 1 - k); c.strokeStyle = `rgba(255,255,255,${.8 * (1 - k)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(X, Y - 300 * (1 - k)); c.lineTo(X, Y + 30); c.stroke(); } });
        mgCrater(q.x, q.y, 1.6, 5, false); shake(14); flash(.45, '235,215,255'); stopFrame(.15); sfx('boom'); mgSnd('boom', 2.6); mgSnd('impact', 2.4); }
      return q.t >= q.dur; },
      draw: (c, q) => { if (q.t < T0 * .8) return; const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), g = Math.min(1, (q.t - T0 * .8) / .35), A = q.t < DUR ? 1 : Math.max(0, 1 - (q.t - DUR) / .3);
        c.save(); c.translate(X, Y); c.scale(1, .5); const rx = mgRX(3.2) * g;
        let gr = c.createRadialGradient(0, 0, 6, 0, 0, rx); gr.addColorStop(0, `rgba(6,0,14,${.92 * A})`); gr.addColorStop(.35, `rgba(30,8,50,${.6 * A})`); gr.addColorStop(1, 'rgba(30,8,50,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill();   // the ground sinking into darkness
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let arm = 0; arm < 4; arm++) { c.strokeStyle = `rgba(170,110,255,${.45 * A * g})`; c.lineWidth = 3; c.beginPath(); for (let k2 = 0; k2 <= 26; k2++) { const f = k2 / 26, r = mgRX(.25) + f * mgRX(4.2) * g, an = arm * 1.571 - q.t * 2.2 + f * 4.2; const px = Math.cos(an) * r, py = Math.sin(an) * r; k2 ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }   // spiral arms of light being dragged round
        for (const pts of crk) { c.strokeStyle = `rgba(30,10,40,${.8 * A * g})`; c.lineWidth = 3; c.globalCompositeOperation = 'source-over'; c.beginPath(); pts.forEach(([px, py], k2) => { const X2 = px * mgRX(1) * g, Y2 = py * mgRX(1) * g; k2 ? c.lineTo(X2, Y2) : c.moveTo(X2, Y2); }); c.stroke();
          c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(200,140,255,${.65 * A * g * (.6 + .4 * Math.sin(time * 9 + pts[1][0]))})`; c.lineWidth = 1.4; c.stroke(); }   // cracks glowing violet
        c.restore();
        c.globalCompositeOperation = 'source-over'; for (const r of rubble) { const px = X + Math.cos(r.an) * mgRX(r.r), py = Y + Math.sin(r.an) * mgRY(r.r) - r.z; c.save(); c.translate(px, py); c.rotate(r.rot); c.fillStyle = `rgba(${r.c},${A})`; c.beginPath(); c.moveTo(-r.s, -r.s * .4); c.lineTo(-r.s * .2, -r.s * .8); c.lineTo(r.s, -r.s * .2); c.lineTo(r.s * .5, r.s * .7); c.lineTo(-r.s * .7, r.s * .5); c.closePath(); c.fill(); c.strokeStyle = `rgba(200,150,255,${.6 * A})`; c.lineWidth = 1; c.stroke(); c.restore(); } },
      top: (c, q) => { if (q.t < T0 * .6) return; const X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - 62, g = Math.min(1, (q.t - T0 * .6) / .35), coll = q.t < DUR ? 1 : Math.max(0, 1 - (q.t - DUR) / .18), A = coll, Rc = 36 * g * (q.t < DUR ? 1 + .05 * Math.sin(q.t * 8) : coll);
        if (A <= 0 || Rc <= .5) return;
        c.globalCompositeOperation = 'lighter';
        { const jl = 260 * g * (.85 + .15 * Math.sin(q.t * 23)), gj = c.createLinearGradient(X, Y - jl, X, Y); gj.addColorStop(0, 'rgba(160,100,255,0)'); gj.addColorStop(.7, `rgba(200,150,255,${.55 * A})`); gj.addColorStop(1, `rgba(250,240,255,${.9 * A})`); c.fillStyle = gj; c.beginPath(); c.moveTo(X - 7, Y - Rc * .5); c.lineTo(X - 2, Y - jl); c.lineTo(X + 2, Y - jl); c.lineTo(X + 7, Y - Rc * .5); c.closePath(); c.fill(); rgGlow(c, X, Y - jl * .6, 30, MGC.arc, .4 * A); }   // a jet of light shot straight up from the poles
        const disk = (back) => { for (const [an0, r0, sp, b] of q.dk) { const r = r0 * (1 - ((q.t * .3 * sp + b) % 1) * .55), an = an0 + q.t * sp * 2.8 / r, sn = Math.sin(an); if (back ? sn > 0 : sn <= 0) continue; const px = X + Math.cos(an) * 70 * r * g, py = Y + sn * 18 * r * g, hot = 1 - Math.min(1, r / 1.6);
          rgGlow(c, px, py, (6 + 7 * r) * (back ? .9 : 1.1), hot > .5 ? '255,235,255' : hot > .25 ? '220,170,255' : '150,90,240', (back ? .5 : .95) * A); } };
        disk(true);   // the far half of the accretion disc
        c.strokeStyle = `rgba(230,200,255,${.7 * A})`; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, Rc * 2.1, Rc * .62, 0, Math.PI, TAU); c.stroke();   // the far side of the disc bent up over the hole by its gravity
        rgGlow(c, X, Y, Rc * 3.6, MGC.arc, .5 * A); rgGlow(c, X, Y, Rc * 1.9, '240,220,255', .6 * A);
        c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(2,0,6,${A})`; c.beginPath(); c.arc(X, Y, Rc, 0, TAU); c.fill();   // the event horizon
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,245,255,${.95 * A})`; c.lineWidth = 2.5; c.beginPath(); c.arc(X, Y, Rc * 1.06, 0, TAU); c.stroke(); c.strokeStyle = `rgba(200,150,255,${.5 * A})`; c.lineWidth = 6; c.beginPath(); c.arc(X, Y, Rc * 1.18, 0, TAU); c.stroke();   // the photon ring
        disk(false);   // the near half of the disc passes in front
        c.strokeStyle = `rgba(250,230,255,${.85 * A})`; c.lineWidth = 3.5; c.beginPath(); c.ellipse(X, Y, Rc * 2.2, Rc * .55, 0, 0, Math.PI); c.stroke();
        if (rnd() < .6) for (let i = 0; i < 2; i++) { const a0 = rnd() * TAU, r1 = Rc * (1.3 + rnd() * 1.4); mgBolt(c, X + Math.cos(a0) * Rc * 1.1, Y + Math.sin(a0) * Rc * 1.1, X + Math.cos(a0 + .6) * r1, Y + Math.sin(a0 + .6) * r1 * .6, MGC.arc, 1.6, 10); } } });   // arcs of energy crackling round it
    mgArcBurst(P.x, P.y, 1, false); rgDust(P.x, P.y, .9, 8);
  });
}
function mgFusion(a, lv) {   // 원소 융합: fire, frost and lightning circle the caster, fly together and burst
  const x = a.x, y = a.y, R = 3;
  later(.3, () => { if (!P.alive) return; mgSnd('holy', 1.6);
    const cols = [MGC.fire, MGC.ice, MGC.elec];
    pfx({ x: P.x, y: P.y, dur: .95, top: (c, q) => { const k = q.t / q.dur, X0 = mgSX(P.x, P.y), Y0 = mgSY(P.x, P.y) - 70, X1 = mgSX(x, y), Y1 = mgSY(x, y) - 30; c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { let px, py; if (k < .45) { const f = k / .45, an = i * 2.09 + f * 9; px = X0 + Math.cos(an) * 34; py = Y0 + Math.sin(an) * 16 - f * 20; } else { const f = (k - .45) / .55, e = f * f, an = i * 2.09 + 4 + f * 6, r = 40 * (1 - f); px = X0 + (X1 - X0) * e + Math.cos(an) * r; py = Y0 - 20 + (Y1 - Y0 + 20) * e - Math.sin(f * Math.PI) * 120 + Math.sin(an) * r * .5; }
        rgGlow(c, px, py, 30, cols[i], .95); rgGlow(c, px, py, 10, '255,255,255', 1); } } });
    later(.95, () => { aoe(x, y, R, P.power * 5, { color: '#ffffff', burn: P.power * .5, chill: 3, stun: .8, knock: 3, kx: x, ky: y, nofx: true }); for (const m of mgNear(x, y, R)) mgHitFx(m, cols[Math.floor(rnd() * 3)], true);
      cols.forEach((col, i) => later(i * .07, () => ring(x, y, R * (.7 + i * .15), `rgba(${col},.95)`, .45, 4)));
      pfx({ x, y, dur: .7, top: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y) - 30; c.globalCompositeOperation = 'lighter'; cols.forEach((col, i) => { const an = i * 2.09 + k * 3; rgGlow(c, X + Math.cos(an) * 50 * k, Y + Math.sin(an) * 24 * k, 140 * (.5 + k), col, .7 * (1 - k)); }); rgGlow(c, X, Y, 80 * (1 - k * .5), '255,255,255', 1 - k); } });
      for (const col of cols) mgEmbers(x, y, 24, col, 12, 4, 160);
      mgBoom(x, y, R, '230,220,255', { shake: 11, fl: .3, stop: .12, noScorch: 1 }); mgSnd('boom', 2); mgSnd('elec', 1.4); mgSnd('ice', 1.4); sfx('boom'); });
  });
}

/* ----- basic attack: an arcane orb ----- */
function mgBasic(t) {
  P.skT = 99; legBasic(); const b = curForm().basic; later(.22, () => togHit(t)); P.swing = .25; P.actT = 0;
  { const dx = t.x - P.x, dy = t.y - P.y; setFace(dx, dy); }
  later(.27, () => { if (!P.alive || !t.alive) return; const T = mgTip(66), dx = t.x - T.x, dy = t.y - T.y, l = Math.hypot(dx, dy) || 1; sfx('shoot'); mgSnd('holy', .8);
    mgProj({ x: T.x, y: T.y, z: T.z, dx: dx / l, dy: dy / l, spd: 13, life: 1.1, r: .32, homing: 1, tgt: t, turn: 10, tl: 8, basic: 1,
      look: (c, q, X, Y) => { for (let i = 1; i < q.trail.length; i++) { const [tx, ty, tz] = q.trail[i]; rgGlow(c, mgSX(tx, ty), mgSY(tx, ty) - tz, 16 * (1 - i / q.trail.length), MGC.arc, .5 * (1 - i / q.trail.length)); }
        rgGlow(c, X, Y, 26, MGC.arc, .9); rgGlow(c, X, Y, 10, MGC.arc2, 1); c.strokeStyle = 'rgba(240,220,255,.8)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const an = q.t * 12 + i * 2.09; c.beginPath(); c.arc(X, Y, 9, an, an + 1.2); c.stroke(); } },
      onHit: m => { const pb = BASIC; BASIC = 1; try { mgDmg(m, b.mult, { color: '#e0c8ff' }); } finally { BASIC = pb; } mgHitFx(m, MGC.arc, false); } });
  });
}

/* ----- toggles: an aura while on ----- */
function mgUnit(sd, k) { const z = mgHash(sd, k, 71) * 2 - 1, an = mgHash(sd, k, 73) * TAU, r = Math.sqrt(1 - z * z); return [r * Math.cos(an), r * Math.sin(an), z]; }
function mgBubble(c, X, Cy, R, rgb, a) {   // a glassy sphere: clear in the middle, bright at the rim, a highlight on top
  const ry = R * 1.08; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(X, Cy); c.scale(1, 1.08);
  const g = c.createRadialGradient(0, 0, R * .35, 0, 0, R); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.72, `rgba(${rgb},${.06 * a})`); g.addColorStop(.93, `rgba(${rgb},${.26 * a})`); g.addColorStop(1, `rgba(${rgb},${.5 * a})`);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = `rgba(${rgb},${.55 * a})`; c.lineWidth = 1.2; c.stroke();
  c.globalCompositeOperation = 'source-over'; const h = c.createRadialGradient(-R * .36, -R * .48, 0, -R * .36, -R * .48, R * .36); h.addColorStop(0, `rgba(255,255,255,${.42 * a})`); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.beginPath(); c.ellipse(-R * .36, -R * .48, R * .36, R * .22, -.6, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(255,255,255,${.28 * a})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * .86, .35, 1.25); c.stroke(); c.restore();
  c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${rgb},${.12 * a})`; c.beginPath(); c.ellipse(X, Cy + ry - 4, R * .8, R * .22, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
}
let MG_FSPH = null;
function mgFrostSph() {   // rime and frost feathers on a sphere, made once
  if (MG_FSPH) return MG_FSPH; const N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N), D = im.data, h = N / 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = (i - h) / h, dy = (j - h) / h, d = Math.hypot(dx, dy); if (d >= 1) continue;
    const n = mgFbm(i * .06, j * .06, 9, 5), f = Math.min(1, Math.max(0, (d * d * .9 + n * .9 - .78) * 3.2)), sp = mgHash(i, j, 77) > .985 ? .6 : 0, al = Math.min(1, f * .75 + sp) * (d > .96 ? (1 - d) / .04 : 1), o = (j * N + i) * 4;
    D[o] = 232; D[o + 1] = 246; D[o + 2] = 255; D[o + 3] = al * 255; }
  x.putImageData(im, 0, 0); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineCap = 'round';
  const fern = (px, py, an, len, w, dep) => { if (dep > 3 || len < 3) return; const ex = px + Math.cos(an) * len, ey = py + Math.sin(an) * len; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke();
    for (let k = 1; k < 4; k++) { const f = k / 4, bx = px + (ex - px) * f, by = py + (ey - py) * f; fern(bx, by, an + .9, len * .35, w * .6, dep + 1); fern(bx, by, an - .9, len * .35, w * .6, dep + 1); } };
  for (let k = 0; k < 9; k++) { const an = mgHash(k, 1, 79) * TAU, px = h + Math.cos(an) * h * .97, py = h + Math.sin(an) * h * .97; fern(px, py, an + Math.PI + (mgHash(k, 2, 79) - .5) * .8, 18 + 16 * mgHash(k, 3, 79), 1.3, 0); }
  return MG_FSPH = cv;
}
const MG_AURA = {
  16: (c, X, Y, t, a) => { const g = c.createRadialGradient(X, Y - 40, 10, X, Y - 40, 52); g.addColorStop(0, 'rgba(120,180,255,0)'); g.addColorStop(.8, `rgba(120,180,255,${.12 * a})`); g.addColorStop(1, `rgba(180,220,255,${.45 * a})`); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y - 40, 40, 50, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(170,215,255,${.35 * a})`; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(X, Y - 40, 40, 14 + i * 14, Math.sin(t + i) * .2, 0, TAU); c.stroke(); } rgGlow(c, X + Math.cos(t * 2) * 30, Y - 60 + Math.sin(t * 2) * 10, 10, '200,230,255', .6 * a); },
  17: (c, X, Y, t, a) => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const an = t * 1.8 + i / 8 * TAU, px = X + Math.cos(an) * mgRX(.95), py = Y + Math.sin(an) * mgRY(.95); c.globalCompositeOperation = 'source-over'; mgFlame(c, px, py, 18 + 5 * Math.sin(t * 9 + i), 5, t + i, .85 * a); c.globalCompositeOperation = 'lighter'; rgGlow(c, px, py - 6, 14, MGC.fire, .35 * a); } },
  18: (c, X, Y, t, a) => { const R = 54, Cy = Y - 50;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = .55 * a; mgDrawTex(c, mgIceTex(1), X, Y, mgRX(1.2), t * .02, .5 * a);   // the ground under it frosts over
    c.globalAlpha = 1; c.save(); c.translate(X, Cy); c.scale(1, 1.08); const gi = c.createRadialGradient(0, -R * .2, R * .1, 0, 0, R); gi.addColorStop(0, `rgba(190,230,255,${.1 * a})`); gi.addColorStop(1, `rgba(150,210,255,${.28 * a})`); c.fillStyle = gi; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();   // cold blue inside the shell
    mgBubble(c, X, Cy, R, '200,238,255', a);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = .72 * a; const T = mgFrostSph(); c.drawImage(T, X - R, Cy - R * 1.08, R * 2, R * 2.16);   // rime crusted on the shell
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const ph = mgHash(i, 3, 41) * TAU, s2 = Math.sin(t * (1.6 + mgHash(i, 5, 41)) + ph); if (s2 < .7) continue; const k = (s2 - .7) / .3, an = mgHash(i, 7, 41) * TAU, rr = R * (.55 + .4 * mgHash(i, 9, 41)), px = X + Math.cos(an) * rr, py = Cy + Math.sin(an) * rr * 1.08;   // glints on the ice
      c.globalAlpha = k * a; c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(px - 6 * k, py); c.lineTo(px + 6 * k, py); c.moveTo(px, py - 6 * k); c.lineTo(px, py + 6 * k); c.stroke(); rgGlow(c, px, py, 5, '230,248,255', .8 * k * a); }
    c.globalAlpha = 1; },
  19: (c, X, Y, t, a) => { const R = 58, Cy = Y - 50; mgBubble(c, X, Cy, R, MGC.elec, a * .75); c.globalCompositeOperation = 'lighter';
    const P3 = (v) => [X + R * v[0], Cy - R * 1.08 * v[1], v[2]];
    const basis = (sd, rot) => { const u = mgUnit(sd, 1), w0 = mgUnit(sd, 2), d = u[0] * w0[0] + u[1] * w0[1] + u[2] * w0[2]; let w = [w0[0] - d * u[0], w0[1] - d * u[1], w0[2] - d * u[2]]; const l = Math.hypot(...w) || 1; w = w.map(x => x / l);
      const cr = Math.cos(rot), sr = Math.sin(rot); return [u.map((x, k) => x * cr + w[k] * sr), w.map((x, k) => w[k] * cr - u[k] * sr)]; };
    const arc = (u, w, th0, L, seed, wid, al) => { const n = Math.max(4, Math.round(L * 9)), pts = []; for (let i = 0; i <= n; i++) { const th = th0 + L * i / n, v = [u[0] * Math.cos(th) + w[0] * Math.sin(th), u[1] * Math.cos(th) + w[1] * Math.sin(th), u[2] * Math.cos(th) + w[2] * Math.sin(th)], p = P3(v), j = i && i < n ? 1.8 : 0; p[0] += (mgHash(seed, i, 51) - .5) * j * 2; p[1] += (mgHash(seed, i, 53) - .5) * j * 2; pts.push(p); }
      const front = pts.reduce((s2, p) => s2 + p[2], 0) / pts.length, fa = al * (front > 0 ? 1 : .35) * a; if (fa <= .02) return pts;
      for (const [lw, col, aa] of [[3, MGC.elec, .25 * wid], [1.3, '170,200,255', .6], [.7, '255,255,255', 1]]) { c.globalAlpha = fa * aa; c.strokeStyle = `rgb(${col})`; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      return pts; };
    const sd = Math.floor(t * 20);
    for (let i = 0; i < 7; i++) { const [u, w] = basis(i * 7 + 3, t * (.4 + .08 * i)), head = t * (4 + i * .6) + i * 1.3, pts = arc(u, w, head - .45, .45, sd * 9 + i, 1, .9);   // little currents crawling over the shell
      const hp = pts[pts.length - 1]; if (hp[2] > -.2) rgGlow(c, hp[0], hp[1], 5, '220,230,255', .8 * a); }
    for (let i = 0; i < 16; i++) { if (mgHash(sd, i, 61) < .35) continue; const [u, w] = basis(sd * 5 + i, 0); arc(u, w, 0, .12 + mgHash(sd, i, 63) * .3, sd * 13 + i, .8, .8); }   // fine crackles everywhere
    if (mgHash(sd, 0, 67) > .8) { const an = mgHash(sd, 1, 67) * TAU; c.globalAlpha = .8 * a; mgBolt(c, X + Math.cos(an) * R * .8, Cy + R * .62, X + Math.cos(an) * R * .95, Y + Math.sin(an) * 6, MGC.elec, .8, 4, sd); }   // a small spark to the ground
    rgGlow(c, X, Y, 34, MGC.elec, (.18 + .1 * Math.sin(t * 30)) * a); c.globalAlpha = 1; }
};
function mgFrostArmor(m) {   // 서리 갑옷: whoever strikes the mage freezes solid
  if ((m.mgFaCd || 0) > time) return; m.mgFaCd = time + 3;
  const lv = skLv(0, 18) || 1; mgFreeze(m, 1.5 + .03 * lv); mgDmg(m, .4, { color: '#d8f4ff', slow: 1.5 }); mgSnd('ice', 1.2);
  const ex = m.x - P.x, ey = m.y - P.y, d = Math.hypot(ex, ey) || 1;
  for (let i = 0; i < 9; i++) { const sp = (rnd() - .5) * .9, an = Math.atan2(ey, ex) + sp, v = 5 + rnd() * 4; particle({ x: P.x + ex / d * .3, y: P.y + ey / d * .3, z: 40 + rnd() * 20, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: 20 + rnd() * 40, grav: 120, life: .25 + rnd() * .2, size: 2 + rnd() * 2.4, color: rnd() < .5 ? '#eefaff' : '#a8dcff', glow: true, streak: true }); }
  pfx({ x: P.x, y: P.y, dur: .45, top: (c, q) => { const k = q.t / q.dur, X = mgSX(P.x, P.y), Y = mgSY(P.x, P.y); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 44, 60 * (1 - k * .4), MGC.ice2, .55 * (1 - k)); c.strokeStyle = `rgba(210,245,255,${.8 * (1 - k)})`; c.lineWidth = 2.4 * (1 - k); c.beginPath(); c.ellipse(X, Y, mgRX(.6 + k * 1.1), mgRY(.6 + k * 1.1), 0, 0, TAU); c.stroke(); } });
}
function mgLightArmor(dt) {   // 번개 갑옷: lashes out at whatever comes close
  if (!MGR.tog(19) || !P.alive) { P.mgLaT = .2; return; }
  P.mgLaT = (P.mgLaT ?? .2) - dt; if (P.mgLaT > 0) return; P.mgLaT = .6;
  const lv = skLv(0, 19) || 1, T = mgNear(P.x, P.y, 2.8, 2 + Math.floor(lv / 5)); if (!T.length) return;
  mgSnd('elec', 1.1); T.forEach((m, i) => later(i * .04, () => { if (!m.alive || !P.alive) return; mgZap(P.x, P.y, 50, m, .18, 1.3); mgDmg(m, .6 + .04 * (lv - 1), { color: '#c8d0ff', stun: .12 }); mgHitFx(m, MGC.elec, false); }));
}
function mgTick(dt) {
  if (!MGR.on()) return; P.mgAura = P.mgAura || {}; mgLightArmor(dt);
  for (const k in MG_AURA) { const on = MGR.tog(+k), e = P.mgAura[k];
    if (on && !(e && SKFX.includes(e))) P.mgAura[k] = pfx({ x: P.x, y: P.y, dur: 1e9, key: +k, ground: +k === 17 || +k === 19 ? 0 : 0, a: 0,
      upd: (q, d) => { q.x = P.x; q.y = P.y; const live = MGR.tog(q.key) && P.alive; q.a = Math.max(0, Math.min(1, q.a + (live ? d * 3 : -d * 4))); return !live && q.a <= 0; },
      [+k === 18 || +k === 19 ? 'top' : 'draw']: (c, q) => { if (q.a > 0) MG_AURA[q.key](c, mgSX(P.x, P.y), mgSY(P.x, P.y), time, q.a); } }); }
  if (MGR.tog(18) && P.alive) { P.mgFrT = (P.mgFrT || 0) - dt; if (P.mgFrT <= 0) { P.mgFrT = .09; const an = rnd() * TAU, s2 = .25 + rnd() * .35;   // cold air spilling off the shell and creeping over the ground
    mgPuff({ x: P.x + Math.cos(an) * .55, y: P.y + Math.sin(an) * .55, z: 18 + rnd() * 40, vx: Math.cos(an) * s2, vy: Math.sin(an) * s2 * .6, vz: -18 - rnd() * 10, life: 1.4 + rnd() * .8, size: 9 + rnd() * 8, grow: 1.8, col: '226,244,255', a: .26 });
    if (rnd() < .5) particle({ x: P.x + (rnd() - .5) * 1.4, y: P.y + (rnd() - .5) * 1.4, z: 40 + rnd() * 60, vx: 0, vy: 0, vz: -14, grav: 0, life: 1.2, size: 1.6, color: '#f2fbff', glow: true }); } }
}
// the four buffs keep what they did and gain a burst in their own colour
function mgBuffWrap(fn, rgb, extra) { return function (a, lv) { const r = fn ? fn.apply(this, arguments) : undefined; later(.28, () => { if (!P.alive) return; rgBuffBurst(rgb); if (extra) extra(); }); return r; }; }

/* ===================== the new spell book ===================== */
/* ----- 늑대인간 → 드루이드(곰): names and words only, the moves stay the same ----- */
function druidRework() {
  const C = CLASSES.mage; Object.assign(C, { alt: '드루이드', altRo: '드루이드로', tag: '원거리 ⇄ 근접 곰',
    desc: '화염과 서리를 다루는 매지션. 자연의 부름에 응하면 거대한 곰으로 변하는 드루이드가 됩니다. 곰은 힘과 지능을 함께 씁니다.' });
  const RN = { '팡 리프': ['베어 리프'], '워 로어': ['곰의 포효'], '블러드 써스트': ['굶주린 곰'], '블리딩 팡': ['찢는 발톱'],
    '섀도우 팽': ['육중한 돌진', [['그림자처럼 돌진하며', '육중하게 돌진하며']]], '문라이트 클로': ['그리즐리 클로', [['달빛 발톱으로', '거대한 앞발로']]],
    '루나 비스트': ['대지의 수호곰', [['달의 야수로', '대지의 수호곰으로']], '熊'], '달빛 가죽': ['두꺼운 가죽'], '야수의 피': ['자연의 회복'],
    '목덜미 물기': ['앞발 후려치기', [['물어뜯어', '앞발로 후려쳐']]], '피의 울부짖음': ['위협의 포효', [['울부짖어', '포효해']]],
    '그림자 질주': ['대지 질주', [['그림자처럼 내달려', '땅을 울리며 내달려']]], '야수 강림': ['대곰 강림', [['거대한 야수의 힘', '거대한 곰 정령의 힘']], '熊'] };
  for (const s of C.forms[1].s) { const r = RN[s.name]; if (!r) continue; s.name = r[0]; for (const [a, b] of r[1] || []) s.desc = (s.desc || '').replace(a, b); if (r[2]) s.g = r[2]; }
  for (const s of C.forms[1].s) s.desc = (s.desc || '').replace(/광기가/g, '야성이').replace(/광기를/g, '야성을').replace(/광기/g, '야성');
  try { const L = SK_LINE.mage[1]; for (const k in L) if (L[k] === '야수의 힘') L[k] = '대지의 힘'; if (LINE_COL['야수의 힘']) LINE_COL['대지의 힘'] = LINE_COL['야수의 힘']; } catch (e) {}
  const G = GAUGE['mage:1']; if (G) { G.fin = '대곰 강림'; G.n = '야성'; G.tip = (G.tip || '').replace(/광기가/g, '야성이').replace(/광기/g, '야성'); }
  try { FORM_W.mage[1] = ['곰 발톱', '강철 발톱', '흑요 발톱', '월광 발톱']; FORM_O.mage[1] = ['송곳니 부적', '곰 부적', '달빛 부적', '숲왕의 부적']; } catch (e) {}
  try { const U = UQ['mage:1']; if (U) { U.n = '월광 곰발톱'; U.lore = (U.lore || '').replace(/늑대인간/g, '드루이드').replace(/늑대/g, '곰'); } } catch (e) {}
}
function mageRework() {
  const F = CLASSES.mage.forms[0], S = F.s, by = {}, IC = {};
  for (let i = 0; i < S.length; i++) { by[S[i].name] = S[i]; IC[S[i].name] = ICONS[`mage:0:${i}`]; } window.MG_IC = IC;
  const cp = n => Object.assign({}, by[n] || {});
  const M = (act, x) => Object.assign({ mgMo: act }, x || {});
  const D = [
    // 화염
    { name: '파이어볼', g: '炎', mp: 10, cd: 2.5, rng: 8, desc: '불덩이를 날려 맞은 자리에서 터뜨려 반경 1.7칸에 220% 피해, 화상과 밀쳐내기', fn: mgFireball, ic: '파이어볼', ...M('strike') },
    { name: '파이어 스톰', g: '焰', mp: 16, cd: 6, desc: '지팡이를 내려쳐 앞쪽 부채꼴 5칸의 땅에서 불길을 차례로 솟구치게 함. 불길마다 70% 피해(적마다 최대 3번)와 화상', fn: mgFireStorm, ic: '파이어 월', ...M('strike') },
    { name: '화염 회오리', g: '旋', mp: 24, cd: 12, rng: 7, desc: '하늘에서 불의 회오리가 내려와 3초 동안 앞으로 나아가며 주변 2.7칸의 적을 끌어모으고 0.25초마다 35% 피해. 사라질 때 120% 폭발, 휩쓸린 적은 모두 화상', fn: mgFireTornado, ic: '소용돌이', ...M('raise') },
    { name: '메테오', g: '隕', mp: 40, cd: 20, rng: 8, desc: '하늘에서 거대한 운석을 떨어뜨려 반경 3칸에 600% 피해, 화상과 크게 밀쳐내기. 떨어진 자리는 한동안 불탐', fn: mgMeteor, ic: '메테오', ...M('raise') },
    // 냉기
    { name: '아이스 랜스', g: '槍', mp: 12, cd: 4, desc: '뾰족한 얼음 결정 3개를 앞쪽 부채꼴로 3번 뿌림. 결정은 적을 꿰뚫고 각 90% 피해와 둔화', fn: mgIceLance, ic: '아이스 랜스', ...M('strike') },
    { name: '아이스볼', g: '冰', mp: 20, cd: 9, rng: 8, desc: '커다란 얼음 결정구가 빙글빙글 돌며 날아가 사방으로 얼음 화살을 뿌림(화살마다 40%, 둔화). 적을 뚫고 지나가며 50% 피해, 끝에서 터져 반경 2.4칸에 160% 피해와 1.8초 빙결. 0.6초 뒤 얼어붙은 적이 깨지며 120% 추가 피해', fn: mgIceBall, ic: '프로스트 노바', ...M('thrust') },
    { name: '블리자드', g: '雪', mp: 26, cd: 14, desc: '앞쪽 땅을 4초 동안 반경 2.8칸의 얼음 지대로 얼려 버림. 눈보라와 우박이 몰아쳐 안의 적은 0.3초마다 30% 피해와 둔화, 10% 확률로 1.3초 빙결', fn: mgBlizzard, ic: '블리자드', ...M('raise') },
    { name: '워터 블레스', g: '泉', mp: 18, cd: 7, desc: '지팡이 끝에서 강력한 물줄기를 일직선 7칸으로 1초 동안 뿜음. 줄기에 닿은 적은 0.12초마다 30% 피해를 입고 뒤로 밀려남', fn: mgWaterBless, ic: '해일', ...M('strike') },
    // 번개
    { name: '라이트닝 볼트', g: '雷', mp: 10, cd: 3, rng: 8, desc: '지팡이 끝에서 번개가 뻗어 적 다섯을 연쇄로 꿰뚫음. 처음 맞은 적은 300%, 나머지는 각 150% 피해와 짧은 경직', fn: mgLightning, ic: '라이트닝 볼트', ...M('thrust') },
    { name: '볼 라이트닝', g: '球', mp: 16, cd: 7, desc: '번개 구체가 천천히 앞으로 7칸 굴러가며 0.3초마다 주변 2.6칸의 적 3명을 지져 45% 피해. 끝에서 터지며 반경 1.8칸 150%', fn: mgBallLightning, ic: '아쿠아 볼', ...M('thrust') },
    { name: '썬더 스톰', g: '嵐', mp: 24, cd: 13, rng: 8, desc: '먹구름을 불러 2.6초 동안 반경 3칸 안의 적에게 0.2초마다 낙뢰. 낙뢰마다 90% 피해와 0.3초 기절', fn: mgThunderStorm, ic: '썬더 스톰', ...M('raise') },
    { name: '천둥 낙뢰', g: '霹', mp: 32, cd: 18, rng: 8, desc: '조준 지점에 번개를 모았다가 거대한 낙뢰를 내리꽂아 반경 2.2칸에 450% 피해와 1.5초 기절. 한가운데 직격당한 적은 300% 추가 피해', fn: mgThunderbolt, ic: '쿨 인챈트', ...M('raise') },
    // 비전
    { name: '블링크', g: '瞬', mp: 12, cd: 6, rng: 5, desc: '조준한 방향으로 최대 5칸 순간이동. 떠난 자리와 도착한 자리에서 비전 파동이 터져 80% 피해, 0.35초 무적', fn: mgBlink, ic: '마나 드레인', mgNo: 1 },
    { name: '아케인 미사일', g: '矢', mp: 14, cd: 5, rng: 8, desc: '휘어 날아가며 적을 쫓는 비전 화살 6발, 발마다 70% 피해', fn: mgArcaneMissile, ic: '미스틱', ...M('thrust') },
    { name: '블랙홀', g: '淵', mp: 30, cd: 14, rng: 8, desc: '지팡이로 바닥을 내려찍어 조준 지점을 폭발시킴(반경 2.2칸 150%). 폭발의 고리가 반경 6칸까지 퍼진 뒤 그 자리에 블랙홀이 열려 2.5초 동안 고리 안의 모든 적을 빨아들이고 묶어 둠. 가운데 가까운 적은 0.25초마다 30% 피해(중심부는 60%), 마지막에 붕괴하며 반경 3칸 300% 대폭발, 한가운데 적은 300% 추가', fn: mgArcaneCharge, ic: '아케인 차지', ...M('ground') },
    { name: '원소 융합', g: '融', mp: 40, cd: 22, rng: 8, desc: '화염·얼음·번개 구슬이 몸을 돌다 조준 지점으로 모여 폭발. 반경 3칸에 500% 피해와 화상·둔화·0.8초 기절', fn: mgFusion, ic: '워터 샤워', ...M('ground') },
    // 토글 (aura only)
    Object.assign(cp('마나 실드'), { mgNo: 1, ic: '마나 실드' }), Object.assign(cp('불꽃 오라'), { mgNo: 1, ic: '불꽃 오라' }), Object.assign(cp('서리 갑옷'), { mgNo: 1, ic: '서리 갑옷' }),
    { name: '번개 갑옷', g: '電', tog: 'aura', aura: [], mpS: 1.5, mp: 0, cd: 0, mgNo: 1, ic: '번개 갑옷', desc: '켜 두면 몸에 번개가 휘감겨 0.6초마다 주변 2.8칸 안의 적 2명(5레벨마다 +1명)에게 번개를 내리쳐 60%(레벨마다 +4%) 피해와 짧은 경직 · 켜 있는 동안 정신력이 계속 소모되고, 바닥나면 꺼짐' },
    // 버프 (영창)
    Object.assign(cp('마나 차지'), { mgMo: 'chant', ic: '마나 차지' }), Object.assign(cp('마나 서클'), { mgMo: 'chant', ic: '마나 서클' }), Object.assign(cp('핫 인챈트'), { mgMo: 'chant', ic: '핫 인챈트' }), Object.assign(cp('헤이스트'), { mgMo: 'chant', ic: '헤이스트' })
  ];
  D[20].fn = mgBuffWrap(D[20].fn, '120,180,255', () => { for (let i = 0; i < 14; i++) later(i * .05, () => { const an = rnd() * TAU; particle({ x: P.x + Math.cos(an) * 1.6, y: P.y + Math.sin(an) * 1.6, z: 30, vx: -Math.cos(an) * 4, vy: -Math.sin(an) * 4, vz: 30, grav: 0, life: .4, size: 3, color: '#9fd0ff', glow: true, streak: true }); }); });
  D[21].fn = mgBuffWrap(D[21].fn, '110,170,255');
  D[22].fn = mgBuffWrap(D[22].fn, MGC.fire, () => { mgEmbers(P.x, P.y, 70, MGC.fire, 16, 1.6, 120); mgSnd('fire', 1.4); });
  D[23].fn = mgBuffWrap(D[23].fn, '150,235,255', () => { for (let i = 0; i < 10; i++) { const an = rnd() * TAU; particle({ x: P.x, y: P.y, z: 10 + rnd() * 50, vx: Math.cos(an) * 5, vy: Math.sin(an) * 5, vz: 0, grav: 0, life: .35, size: 2, color: '#c8f4ff', glow: true, streak: true }); } mgSnd('wind', 1.4); });
  D[18].desc = (D[18].desc || '').replace(' · 켜 있는', ' · 나를 공격한 적은 그 자리에서 얼음 덩어리가 되어 1.5초 빙결하고 40% 냉기 피해(같은 적은 3초에 한 번) · 켜 있는');
  IC['번개 갑옷'] = 807;
  const G = GAUGE['mage:0']; if (G) G.fin = '원소 융합'; try { druidRework(); } catch (e) { console.warn(e); }
  for (let i = 0; i < 24; i++) { const o = D[i], s = S[i] || (S[i] = {}); for (const k of Object.keys(s)) delete s[k];
    const ic = IC[o.ic]; delete o.ic; Object.assign(s, { cd: 0 }, o); delete s.req; delete s.pre; delete s.late;
    if (G && s.name === G.fin) { s.fin = 1; s.desc += ` · [${G.n} 마무리] 모은 ${G.n}을 모두 써서 중첩마다 피해 +${Math.round(G.per * 100)}%, ${G.tip}`; }
    if (ic != null) ICONS[`mage:0:${i}`] = ic; }
  S.length = 24;
  F.basic = Object.assign({}, F.basic, { kind: 'arcane', color: '#d8b8ff', chill: 0 });
  const LINES = [['화염', '#ffb070', [0, 1, 2, 3]], ['냉기', '#bfe8ff', [4, 5, 6, 7]], ['번개', '#c8c8ff', [8, 9, 10, 11]], ['비전', '#d8b0ff', [12, 13, 14, 15]], ['토글', '#a8e8ff', [16, 17, 18, 19]], ['버프', '#8fc8ff', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  SK_LINES.mage[0] = LINES;
  try { const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.mage[0] = o; } catch (_) { }
  CHAR_OPT.char_mage_0 = { real: 1, sh: 14 };
  setTimeout(() => { try { for (let k = 0; k < 3; k++) mgCraterTex(k); mgIceTex(0); mgIceTex(1); } catch (_) { } }, 4000);
  // hooks
  const SM0 = skMotion; skMotion = function (sk) { if (MGR.on() && sk) { if (sk.mgNo || sk.tog) { P.skT = 99; return; } if (sk.mgMo) { mgMo(sk.mgMo); return; } } return SM0.apply(this, arguments); };
  const BA0 = basicAttack; basicAttack = function (t) { if (MGR.on() && t && t.alive && !(mainSkillIdx() >= 0)) return mgBasic(t); return BA0.apply(this, arguments); };
  const UA0 = updAllies; updAllies = function (dt) { UA0(dt); try { mgTick(dt); } catch (e) { console.warn('mgTick', e); } };
  const HP0 = hurtPlayer; hurtPlayer = function (amt, src) { const r = HP0.apply(this, arguments); try { if (src && src.alive && src.def && MGR.tog(18) && P.alive) mgFrostArmor(src); } catch (e) { console.warn(e); } return r; };
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.mg2 = P.mg2 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments);
    P.mg2 = save ? (save.mg2 || 0) : 1;
    if (P.cls === 'mage' && P.mg2 < 1) {   // the mage spell book was rewritten: its old points come back once
      let n = 0; for (const k in P.skills) if (k.startsWith('0:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      P.skills['0:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1);
      if (P.bars && P.bars[0]) P.bars[0] = P.bars[0].map(() => null); if (P.atk && P.atk[0]) P.atk[0] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('0:')) delete P.tog[k];
      setTimeout(() => toast('매지션 스킬이 화염·냉기·번개·비전·토글·버프 24개로 새로 바뀌어 매지션 스킬 포인트를 모두 돌려받았어요', 'gold'), 1600);
    }
    P.mg2 = 1; return r;
  };
}

/* 매지션 모션 보강: (1) 매지션이 되면 모든 동작 시트를 미리 불러와, 처음 쓰는 방향에서 스킬 동작이 빠지지 않게
   (2) 토글 스킬(마나 실드·불꽃 오라·서리 갑옷·번개 갑옷)을 켤 때 짧은 영창 동작 */
setInterval(() => { try { if (P && MGR.on()) a8Want(MGK); } catch (_) { } }, 700);
{ const US0 = useSkill; useSkill = function (i) {
    const on = P && MGR.on(), sk = on && curForm().s[i], key = on && P.form + ':' + i, was = !!(sk && sk.tog && P.tog && P.tog[key]);
    const r = US0.apply(this, arguments);
    try { if (sk && sk.tog && !was && P.tog && P.tog[key] && P.alive) { mgMo('chant'); P.skT = .2; } } catch (_) { }
    return r; }; }

// 2026-12-18 실사 불길: 불 스킬의 바닥 불길을 빛 덩어리 17개 대신 실제 불길 애니메이션 한 장으로 (더 사실적이고, 그림 호출이 1/10로 줄어 가벼움)
const MGF = { f: -1, n: 0, last: 0 }; let MGF_N = 0; const FRAME_N = () => MGF_N; { const R0 = render; render = function () { MGF_N++; return R0.apply(this, arguments); }; }
{ const MF0 = mgFlame; mgFlame = function (c, X, Y, h, w, t, a) {
    const A = ANIM.fb_fire; if (!A || h < 2 || a <= 0) return MF0.apply(this, arguments);
    if (MGF.f !== FRAME_N()) { MGF.last = MGF.n; MGF.n = 0; MGF.f = FRAME_N(); } const idx = MGF.n++, keep = Math.max(1, Math.ceil(MGF.last / 20)); if (idx % keep) return;   // 한 화면에 불길이 아주 많으면 고르게 34개 정도만 (실사 불길은 하나가 크고 풍성해서 겹치면 하얗게 뭉개짐)
    const op = c.globalCompositeOperation, ga = c.globalAlpha, fi = Math.floor(t * 1000 / A.ms + X * .37) % A.n, dh = h * 1.4, dw = dh * A.fw / A.fh * Math.min(1.25, .7 + w * .03);
    c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - h * .2, w * 2.4, '255,110,30', .2 * a);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(.92, a); c.drawImage(A.img, ((fi % A.n) + A.n) % A.n * A.fw, 0, A.fw, A.fh, X - dw / 2, Y - dh + 3, dw, dh);
    c.globalAlpha = ga; c.globalCompositeOperation = op; }; }
