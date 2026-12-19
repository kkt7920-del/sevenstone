/* ===================== 정령사 (tamer form 1): 3D 5-direction sheets, four evolving spirits, 24 skills, the Spirit King ===================== */
const SPMR = { on: () => !!P && P.cls === 'tamer' && P.form === 1 };
const SPK = 'char_tamer_1_', SP_ROOT = /^(summon|sky|ground|clap|buff|nova|atk)$/;
const SP_EL = ['fire', 'water', 'wind', 'thunder'];
const SP_COL = { fire: '#ffb070', water: '#9fd8ff', wind: '#b8ffd0', thunder: '#ffe680', none: '#d8ecff' };
const SP_RGB2 = { fire: '255,150,70', water: '120,200,255', wind: '170,255,200', thunder: '255,230,110', none: '200,230,255' };
let SP_MGR = null;
function spMo(act) { if (!P.alive || !SPMR.on()) return; P.skT = 0; P.skA = act; if (!A8[SPK + act + '_SE']) a8Want(SPK + act + '_'); }
const spDur = act => { const A = A8_MAN[SPK + act + '_SE']; return A ? A.n * A.ms / 1000 : .8; };
function spRoot() { if (!SPMR.on() || !P.alive || P.dash || P.leap) return false; if (SP_ROOT.test(P.skA || '') && (P.skT ?? 99) < spDur(P.skA)) { P.moveTo = null; P.walk = 0; return true; } return false; }
function spRun(fn) { return function () { if (!P.alive || !SPMR.on()) return false; return fn.apply(this, arguments); }; }
const spOf = k => allies.find(a => a.kind === k && !a.dead && a.perm);
function spHand(up = 34, fw = 13) { const x0 = isoX(P.x, P.y), y0 = isoY(P.x, P.y), x1 = isoX(P.x + P.fdx, P.y + P.fdy), y1 = isoY(P.x + P.fdx, P.y + P.fdy), l = Math.hypot(x1 - x0, y1 - y0) || 1; return [x0 + (x1 - x0) / l * fw, y0 - (P.z || 0) - up + (y1 - y0) / l * fw * .4]; }
function spTarget(r = 8) { return (P.target && P.target.alive && dist(P.target, P) < r) ? P.target : nearestMon(P.x, P.y, r); }
function spSnd(fn) { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') fn(); } catch (_) { } }
function spAoe(x, y, r, mult, o) { aoe(x, y, r, P.power * mult, Object.assign({ color: '#d8ecff' }, o || {})); }

/* ----- the basic attack: a small spirit bolt thrown from the hand, taking the element of the next spirit in turn ----- */
function spBasicEl() { const have = SP_EL.filter(k => spOf(k)); if (!have.length) return 'none'; P.spBasN = (P.spBasN || 0) + 1; return have[P.spBasN % have.length]; }
function spBasic(t) {
  P.skT = 99; try { legBasic(); } catch (_) { } P.atkN = (P.atkN || 0) + 1;
  const b = curForm().basic, el = P.spNextEl || spBasicEl(); P.spNextEl = null;
  P.swing = .25; P.actT = 0; try { atkSnd(); } catch (_) { }
  later(.3, () => { try { togHit(t); } catch (_) { } });
  later(.26, () => {
    if (!P.alive || !t.alive) return; P.spOrbT = time + .32; P.spNextEl = spBasicEl();
    const z0 = 38; projs.push({ x: P.x + P.fdx * .35, y: P.y + P.fdy * .35, z: z0, target: t, spd: 12, vx: 0, vy: 0, dmg: P.power * b.mult, life: 1.6, color: SP_COL[el], homing: true, kind: 'orb', chill: el === 'water' ? 1.5 : 0 });
    mgEmbers(P.x + P.fdx * .4, P.y + P.fdy * .4, z0, SP_RGB2[el], 5, 1.6, 30);
    const tt = Math.max(.05, dist(P, t) / 12 - .04);
    later(tt, () => { if (!t.alive) return; const rgb = SP_RGB2[el];
      if (el === 'fire') { applyO(t, { burn: P.power * .18 }); mgEmbers(t.x, t.y, t.def.h * .5, rgb, 8, 2.2, 60); }
      else if (el === 'water') spIce(t, 1);
      else if (el === 'wind' && !t.def.boss) applyO(t, { knock: 1.6 });
      else if (el === 'thunder') { const n = nearestMon(t.x, t.y, 3, new Set([t])); if (n) { dmgMonster(n, P.power * b.mult * .45, { color: SP_COL.thunder }); effects.push({ type: 'bolt', pts: [{ x: t.x, y: t.y, z: t.def.h * .5 }, { x: n.x, y: n.y, z: n.def.h * .5 }], t: 0, dur: .14 }); } }
      for (let i = 0; i < 6; i++) { const an = rnd() * TAU, s = 1 + rnd() * 2; particle({ x: t.x, y: t.y, z: t.def.h * .5, vx: Math.cos(an) * s, vy: Math.sin(an) * s, vz: 20 + rnd() * 30, grav: 40, life: .35 + rnd() * .2, size: 3 + rnd() * 3, color: `rgb(${rgb})`, glow: true }); }
    });
  });
}

/* ----- the light in her hand: a small orb of the next element, floating at the casting hand ----- */
function spOrbDraw(c) {
  if (!SPMR.on() || !P.alive || (P.spOrbT || 0) > time) return;
  const el = P.spNextEl || (P.spNextEl = spBasicEl()), rgb = SP_RGB2[el];
  const [hx, hy] = spHand(32 + Math.sin(time * 3) * 2.5, 14), pul = 1 + Math.sin(time * 7) * .12;
  c.save(); c.globalCompositeOperation = 'lighter';
  rgGlow(c, hx, hy, 15 * pul, rgb, .55); rgGlow(c, hx, hy, 6.5 * pul, rgb, .95); rgGlow(c, hx, hy, 3, '255,255,255', .95);
  for (let i = 0; i < 3; i++) { const an = time * 4 + i * 2.1; rgGlow(c, hx + Math.cos(an) * 7, hy + Math.sin(an) * 3.5, 2.2, rgb, .8); }
  c.restore();
}

/* ===================== 정령사 사실적 FX: flames, fireballs, ice, lightning and dust drawn in code ===================== */
let SP_REAL = 0;
const SP_BAL = { spirit: .09, player: .24 };   // balance: 정령사 ≈ 1.3× 매지션 in the same test
const SPX = { list: [], mgr: null };
function spxEnsure() {
  if (!SPX.mgr || !SKFX.includes(SPX.mgr)) SPX.mgr = pfx({ x: -999, y: -999, dur: 1e9,
    upd: (m, dt) => { for (const q of SPX.list) { q.t += dt; if (q.upd) try { q.upd(q, dt); } catch (_) { } } SPX.list = SPX.list.filter(q => q.t < q.dur); spsUpd(dt); return false; },
    ground: 1, draw: (c, m, mode) => { if (mode !== 'ground') return; spsDraw(c, 1); for (const q of SPX.list) if (q.gd) { c.save(); try { q.gd(c, q); } catch (_) { } c.restore(); } },
    top: c => { for (const q of SPX.list) if (q.td) { c.save(); try { q.td(c, q); } catch (_) { } c.restore(); } spsDraw(c, 0); } });
}
function spxAdd(e) { e.t = 0; SPX.list.push(e); if (SPX.list.length > 260) SPX.list.shift(); spxEnsure(); return e; }
/* --- soft noise sprites: fire, smoke, frost mist and dust drawn from small fractal-noise textures, so effects look organic --- */
const SPT = {};
function spNoise(seed) {
  const N = 64, g = new Float32Array(N * N); let s = (seed * 7919 + 13) % 233280; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < N * N; i++) g[i] = r();
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, a = g[(yi & 63) * N + (xi & 63)], b = g[(yi & 63) * N + ((xi + 1) & 63)], c = g[((yi + 1) & 63) * N + (xi & 63)], d = g[((yi + 1) & 63) * N + ((xi + 1) & 63)], u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf); return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; };
  return (x, y) => { let f = 0, am = .5, fr = 1; for (let o = 0; o < 4; o++) { f += am * v(x * fr, y * fr); am *= .5; fr *= 2; } return f / .9375; };
}
function spMask(kind, vv) {   // white alpha mask, cached
  const key = kind + vv; if (SPT[key]) return SPT[key];
  const W = 64, H = 64, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H), d = im.data, nz = spNoise(vv * 31 + kind.length * 7 + 1);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W * 2 - 1, v = j / H * 2 - 1, R = Math.hypot(u, v), n = nz(i / W * 4 + vv * 3.1, j / H * 4), fall = Math.max(0, 1 - R);
    let a = kind === 'fire' ? fall * fall * (.25 + n * 1.5) : kind === 'mist' ? fall * fall * (.35 + n * .9) : fall * fall * (.15 + n * 1.35);
    a = Math.max(0, Math.min(1, a)); const k = (j * W + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = a * 255; }
  x.putImageData(im, 0, 0); return SPT[key] = cv;
}
function spTex(kind, rgb, vv) {
  const key = kind + vv + '|' + rgb; if (SPT[key]) return SPT[key];
  const m = spMask(kind, vv), cv = document.createElement('canvas'); cv.width = m.width; cv.height = m.height; const x = cv.getContext('2d');
  x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${rgb})`; x.fillRect(0, 0, cv.width, cv.height); return SPT[key] = cv;
}
const SPS = { list: [] };
const SP_FIRECOL = ['255,250,228', '255,222,140', '255,168,70', '240,105,35', '170,50,20'];
function sps(o) { if (SPS.list.length > (OPT.fxLow ? 260 : 720)) return null; const p = Object.assign({ t: 0, life: .6, size: 20, grow: 1, rot: rnd() * TAU, vr: (rnd() - .5) * 2, vx: 0, vy: 0, g: 0, drag: 0, a: 1, add: 0, kind: 'smoke', vv: (rnd() * 3) | 0, col: '255,255,255' }, o); SPS.list.push(p); spxEnsure(); return p; }
function spsUpd(dt) {
  const L = SPS.list; let n = 0;
  for (const p of L) { p.t += dt; if (p.t >= p.life) { if (p.die) try { p.die(p); } catch (_) { } continue; }
    const dr = Math.max(0, 1 - p.drag * dt); p.vx *= dr; p.vy *= dr; p.vy += p.g * dt; p.X += p.vx * dt; p.Y += p.vy * dt; p.rot += p.vr * dt;
    if (p.floor != null && p.Y > p.floor) { p.Y = p.floor; p.vy *= -.25; p.vx *= .5; p.vr *= .5; }
    L[n++] = p; }
  L.length = n;
}
function spsDraw(c, gnd) {
  const base = c.getTransform();
  for (const p of SPS.list) { if (!!p.gnd !== !!gnd) continue; const k = p.t / p.life, fin = Math.min(1, p.t / (p.fin || .06)), al = p.a * fin * Math.pow(1 - k, p.fp || 1); if (al <= .01) continue;
    const S = p.size * (1 + (p.grow - 1) * k);
    c.setTransform(base); c.translate(p.X, p.Y); c.rotate(p.rot); if (p.sq) c.scale(1, p.sq);
    c.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; c.globalAlpha = Math.min(1, al);
    if (p.kind === 'shard') { const w = p.size, g = c.createLinearGradient(-w, -w * .4, w, w * .4); g.addColorStop(0, 'rgba(250,255,255,.85)'); g.addColorStop(.5, 'rgba(185,225,252,.45)'); g.addColorStop(1, 'rgba(110,165,220,.4)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-w, 0); c.lineTo(0, -w * .38); c.lineTo(w * .9, w * .1); c.lineTo(0, w * .3); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .7; c.stroke(); continue; }
    let col = p.col; if (col === 'fire') { const bi = Math.max(0, Math.min(4, Math.floor(Math.pow(k, .8) * 5 + (p.hot || 0)))); col = SP_FIRECOL[bi]; if (bi >= 2) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, al * .7); } }
    c.drawImage(spTex(p.kind, col, p.vv), -S / 2, -S / 2, S, S); }
  c.setTransform(base); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
// helpers: a burst of fire that keeps feeding for a while, turning to smoke as it rises
function spFireCol(x, y, o = {}) {
  const s = o.size || 1, dur = o.dur || .7;
  spxAdd({ x, y, dur, acc: 0, upd: (q, dt) => { q.acc += dt * (o.rate || 70) * s * Math.max(.25, 1 - q.t / dur); const X = sX(q.x, q.y), Y = sY(q.x, q.y);
      while (q.acc >= 1) { q.acc--; const r = (rnd() - .5) * 26 * s;
        sps({ kind: 'fire', col: 'fire', add: 1, X: X + r, Y: Y - 4 - rnd() * 6, vx: (rnd() - .5) * 16 - r * .4, vy: -(70 + rnd() * 100) * s, drag: .6, size: (18 + rnd() * 18) * s, grow: .4, life: .3 + rnd() * .35, a: .85, rot: (rnd() - .5) * .35, vr: (rnd() - .5) * .8, sq: 1.7,
          die: rnd() < .22 ? p => sps({ kind: 'smoke', col: rnd() < .5 ? '58,50,46' : '80,70,64', X: p.X, Y: p.Y, vx: p.vx * .3, vy: -30 - rnd() * 25, drag: .4, size: p.size * .9, grow: 2.3, life: 1 + rnd() * .6, a: .32, fin: .25 }) : null }); } },
    gd: (c, q) => { const X = sX(q.x, q.y), Y = sY(q.x, q.y), k = q.t / dur, fl = .85 + .15 * Math.sin(time * 30 + q.x * 7); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); rgGlow(c, 0, 0, 70 * s, '255,130,40', .45 * (1 - k) * fl); c.restore(); } });
}
function spMist(X, Y, o = {}) { return sps(Object.assign({ kind: 'mist', col: '228,244,255', X, Y, vx: 0, vy: -8, drag: 1.5, size: 20, grow: 2, life: .8, a: .35, fin: .08 }, o)); }
const sX = (x, y) => isoX(x, y), sY = (x, y) => isoY(x, y);
// one flame tongue: a teardrop of light, white-hot at the root, orange then deep red at the tip
function spTongue(c, X, Y, h, w, a, lean) {
  const g = c.createLinearGradient(X, Y, X + lean, Y - h);
  g.addColorStop(0, `rgba(255,250,220,${a})`); g.addColorStop(.25, `rgba(255,205,90,${a})`); g.addColorStop(.6, `rgba(255,110,30,${a * .8})`); g.addColorStop(1, 'rgba(160,30,10,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X - w * .9, Y - h * .45, X + lean, Y - h); c.quadraticCurveTo(X + w * .9, Y - h * .45, X + w, Y); c.quadraticCurveTo(X, Y + w * .35, X - w, Y); c.fill();
}
function realFlame(x, y, o = {}) { const s = (o.size || 110) / 110; spFireCol(x, y, { size: .75 * s + .2, dur: .7, rate: 60 }); mgEmbers(x, y, (o.z || 0) + 10, '255,150,50', Math.round(5 * s), 1.6, 90); }
function realExplosion(x, y, o = {}) {
  const s = (o.size || 200) / 200, z = o.z || 0, X = sX(x, y), Y = sY(x, y) - z - 12 * s;
  spxAdd({ dur: .16, td: (c, q) => { c.globalCompositeOperation = 'lighter'; const k = q.t / q.dur; rgGlow(c, X, Y, 130 * s, '255,230,180', 1 - k); rgGlow(c, X, Y, 40 * s, '255,255,240', 1 - k); } });
  for (let i = 0; i < 30 * s + 10; i++) { const an = rnd() * TAU, sp = (50 + rnd() * 170) * s;
    sps({ kind: 'fire', col: 'fire', add: 1, X: X + Math.cos(an) * 6 * s, Y: Y + Math.sin(an) * 4 * s, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6 - 25 * s, drag: 4.5, size: (34 + rnd() * 34) * s, grow: 1.4, life: .35 + rnd() * .4, a: .9, rot: rnd() * TAU, vr: (rnd() - .5) * 3,
      die: rnd() < .35 ? p => sps({ kind: 'smoke', col: rnd() < .5 ? '52,46,42' : '74,66,60', X: p.X, Y: p.Y, vx: p.vx * .2, vy: -35 - rnd() * 30, drag: .5, size: p.size * 1.1, grow: 2.1, life: 1.2 + rnd() * .7, a: .42, fin: .2 }) : null }); }
  for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; sps({ kind: 'smoke', col: rnd() < .5 ? '150,136,116' : '120,108,94', gnd: 1, X: sX(x, y) + Math.cos(an) * 10 * s, Y: sY(x, y) + Math.sin(an) * 5 * s, vx: Math.cos(an) * 190 * s, vy: Math.sin(an) * 95 * s, drag: 3.2, size: 30 * s, grow: 2.3, life: .9 + rnd() * .4, a: .38, fin: .1 }); }
  spxAdd({ x, y, dur: .9, gd: (c, q) => { const k = q.t / q.dur, X1 = sX(q.x, q.y), Y1 = sY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X1, Y1); c.scale(1, .5); rgGlow(c, 0, 0, 120 * s, '255,130,40', .55 * (1 - k)); c.restore();
    const kk = Math.min(1, q.t / .35); if (kk < 1) { c.strokeStyle = `rgba(255,225,180,${.5 * (1 - kk)})`; c.lineWidth = 3 * (1 - kk) + 1; c.beginPath(); c.ellipse(X1, Y1, 20 + 160 * s * kk, (20 + 160 * s * kk) * .5, 0, 0, TAU); c.stroke(); } } });
  for (let i = 0; i < 12 * s + 4; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 5; particle({ x, y, z: z + 10, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 90 + rnd() * 170, grav: 440, life: .6 + rnd() * .5, size: 2 + rnd() * 2.5, color: rnd() < .6 ? '#2e241e' : '#ffb060', glow: rnd() < .35 }); }
  mgEmbers(x, y, z + 20, '255,160,60', Math.round(16 * s), 3.2, 150); mgScorch(x, y, .9 * s, 4); shake(4 + 3 * s);
}

function realIce(x, y, o = {}) {   // ice bursting out of the ground: faceted translucent crystals, frost spreading, snow mist; they shatter at the end
  const s = (o.size || 120) / 120, S = [], n = Math.round(7 + 6 * s), dur = o.dur || 1.2;
  for (let i = 0; i < n; i++) { const an = rnd() * TAU, r = Math.sqrt(rnd()) * 30 * s, big = 1 - r / (34 * s);
    S.push({ ox: Math.cos(an) * r, oy: Math.sin(an) * r * .5, h: (20 + rnd() * 26 + big * 30) * s, w: (5 + rnd() * 4 + big * 4) * s, tilt: Math.cos(an) * (r / (30 * s)) * .55 + (rnd() - .5) * .2, d: r / (30 * s) * .1 + rnd() * .05, sh: .8 + rnd() * .4 }); }
  S.sort((a, b) => a.oy - b.oy);
  const X0 = sX(x, y), Y0 = sY(x, y);
  for (let i = 0; i < 10; i++) { const an = rnd() * TAU; spMist(X0 + Math.cos(an) * 14 * s, Y0 + Math.sin(an) * 7 * s - 6, { vx: Math.cos(an) * 60 * s, vy: Math.sin(an) * 26 * s - 10, size: 22 * s, grow: 2.2, life: .9 + rnd() * .4, a: .2, col: rnd() < .5 ? '235,246,255' : '210,232,250' }); }
  for (let i = 0; i < 12 * s + 4; i++) { const an = rnd() * TAU, sp = .8 + rnd() * 2.2; particle({ x, y, z: 4, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 60 + rnd() * 110, grav: 260, life: .5 + rnd() * .4, size: 1.4 + rnd() * 1.4, color: '#f4fbff', glow: true }); }
  spxAdd({ x, y, dur, S, gd: (c, q) => { const X = sX(q.x, q.y), Y = sY(q.x, q.y), a = Math.min(1, q.t / .12) * Math.min(1, (q.dur - q.t) / .35), R = (20 + 32 * Math.min(1, q.t / .2)) * s;
      c.save(); c.translate(X, Y); c.scale(1, .5); let g = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.3); g.addColorStop(0, `rgba(225,242,255,${.42 * a})`); g.addColorStop(.6, `rgba(180,218,248,${.22 * a})`); g.addColorStop(1, 'rgba(170,215,250,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 1.3, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = `rgba(255,255,255,${.3 * a})`; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < 9; i++) { const an = i * .7 + q.x * 3; let px = X, py = Y; c.moveTo(px, py); for (let k = 1; k <= 3; k++) { const aa = an + Math.sin(i * 5 + k) * .3; px += Math.cos(aa) * R * .28; py += Math.sin(aa) * R * .14; c.lineTo(px, py); } } c.stroke(); },
    td: (c, q) => { const X = sX(q.x, q.y), Y = sY(q.x, q.y);
      for (const p of q.S) { const k = clamp((q.t - p.d) / .1, 0, 1); if (k <= 0 || q.t > q.dur - .12) continue; const e = 1 - Math.pow(1 - k, 3), h = p.h * e * (k < 1 ? 1.08 : 1), bx = X + p.ox, by = Y + p.oy, tx = bx + Math.sin(p.tilt) * h, ty = by - Math.cos(p.tilt) * h, w = p.w;
        const mx = bx + (tx - bx) * .82, my = by + (ty - by) * .82;   // where the faces narrow toward the point
        let g = c.createLinearGradient(bx - w, by, tx, ty); g.addColorStop(0, 'rgba(150,205,245,.22)'); g.addColorStop(.6, 'rgba(215,240,255,.36)'); g.addColorStop(1, 'rgba(250,254,255,.6)');
        c.fillStyle = g; c.beginPath(); c.moveTo(bx - w, by); c.lineTo(mx - w * .45, my); c.lineTo(tx, ty); c.lineTo(bx, by + w * .25); c.closePath(); c.fill();
        g = c.createLinearGradient(bx + w, by, tx, ty); g.addColorStop(0, 'rgba(60,120,190,.3)'); g.addColorStop(.6, 'rgba(110,170,225,.38)'); g.addColorStop(1, 'rgba(200,235,255,.55)');
        c.fillStyle = g; c.beginPath(); c.moveTo(bx, by + w * .25); c.lineTo(tx, ty); c.lineTo(mx + w * .45, my); c.lineTo(bx + w, by); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(bx, by + w * .25); c.lineTo(tx, ty); c.stroke();
        c.strokeStyle = 'rgba(235,248,255,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(bx + w, by); c.lineTo(mx + w * .45, my); c.lineTo(tx, ty); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(bx - w, by); c.lineTo(mx - w * .45, my); c.lineTo(tx, ty); c.stroke();
        c.globalCompositeOperation = 'lighter'; const gl = .35 + .65 * Math.max(0, Math.sin(time * 5 + p.ox));
        rgGlow(c, bx + (tx - bx) * .45, by + (ty - by) * .45, w * 1.8, '170,220,255', .18); c.globalAlpha = 1; if (gl > .9) { c.strokeStyle = `rgba(255,255,255,${(gl - .9) * 8})`; c.lineWidth = 1; c.beginPath(); c.moveTo(tx - 5, ty); c.lineTo(tx + 5, ty); c.moveTo(tx, ty - 5); c.lineTo(tx, ty + 5); c.stroke(); }
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } } });
  later(dur - .12, () => { const X = sX(x, y), Y = sY(x, y);   // the crystals break apart
    for (let i = 0; i < 18 * s + 6; i++) { const an = rnd() * TAU, sp = 50 + rnd() * 120; sps({ kind: 'shard', X: X + (rnd() - .5) * 40 * s, Y: Y - rnd() * 40 * s, vx: Math.cos(an) * sp, vy: -60 - rnd() * 120, g: 500, floor: Y + (rnd() - .5) * 14 * s, size: 2.5 + rnd() * 4 * s, vr: (rnd() - .5) * 16, life: .6 + rnd() * .4, a: 1, fp: 2 }); }
    for (let i = 0; i < 6; i++) { const an = rnd() * TAU; spMist(X + Math.cos(an) * 16 * s, Y - 14 * s, { vx: Math.cos(an) * 40, vy: -14, size: 22 * s, grow: 2, life: .7, a: .35 }); } });
}
// a branching lightning stroke between two points (world x,y,z), flickering twice
function realBolt(a, b, o = {}) {
  const w = o.w || 1, len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(b[2] - a[2]) / 60;
  const split = (p, q, dev, d, out) => { if (d === 0) { out.push(q); return; } const m = [(p[0] + q[0]) / 2 + (rnd() - .5) * dev, (p[1] + q[1]) / 2 + (rnd() - .5) * dev, (p[2] + q[2]) / 2 + (rnd() - .5) * dev * 50]; split(p, m, dev * .55, d - 1, out); split(m, q, dev * .55, d - 1, out); };
  const mk = () => { const P = [a]; split(a, b, Math.min(1.2, .22 * len + .15), 5, P); const br = [];
    for (let k = 0; k < 3; k++) { const i = 6 + Math.floor(rnd() * (P.length - 12)), p = P[i], an = rnd() * TAU, bl = .4 + rnd() * .6, e = [p[0] + Math.cos(an) * bl, p[1] + Math.sin(an) * bl, p[2] - 10 - rnd() * 30], L = [p]; split(p, e, bl * .5, 3, L); br.push(L); } return { P, br }; };
  spxAdd({ dur: o.dur || .32, S: [mk(), mk(), mk()], td: (c, q) => { const on = q.t < .07 || (q.t > .1 && q.t < .19) || q.t > .23 && q.t < .27; if (!on) return; const S = q.S[q.t < .1 ? 0 : q.t < .2 ? 1 : 2];
    const line = (L, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); L.forEach((p, i) => { const X = sX(p[0], p[1]), Y = sY(p[0], p[1]) - p[2]; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); };
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    line(S.P, 16 * w, 'rgba(110,130,255,.08)'); line(S.P, 7 * w, 'rgba(150,170,255,.2)'); line(S.P, 3.2 * w, 'rgba(205,215,255,.6)'); line(S.P, 1.4 * w, 'rgba(255,255,255,1)');
    for (const L of S.br) { line(L, 6 * w, 'rgba(150,170,255,.16)'); line(L, 2.2 * w, 'rgba(210,220,255,.55)'); line(L, .9 * w, 'rgba(255,255,255,.9)'); }
    const e = S.P[S.P.length - 1]; rgGlow(c, sX(e[0], e[1]), sY(e[0], e[1]) - e[2], 16 * w, '200,215,255', .5); } });
}
function realStrike(x, y, o = {}) {
  const s = (o.size || 140) / 140;
  realBolt([x + (rnd() - .5) * .8, y - .3, 340], [x, y, 2]);
  spxAdd({ x, y, dur: .5, td: (c, q) => { const X = sX(q.x, q.y), Y = sY(q.x, q.y), k = q.t / q.dur; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 6, 70 * s * (1 - k * .5), '200,210,255', .8 * (1 - k)); rgGlow(c, X, Y - 4, 22 * s, '255,255,255', 1 - k); } });
  for (let i = 0; i < 12 * s + 4; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 4; particle({ x, y, z: 6, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 90, grav: 260, life: .3 + rnd() * .25, size: 1.6 + rnd() * 1.6, color: rnd() < .5 ? '#ffffff' : '#ffe680', glow: true, streak: true }); }
  mgScorch(x, y, .5 * s, 2.5); mgSmoke(x, y, 6, 2, '90,90,100'); flash(.05, '210,220,255');
}
function realDust(x, y, o = {}) {
  const s = (o.size || 120) / 120, X = sX(x, y), Y = sY(x, y) - (o.z || 0) * .3;
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + rnd() * .3, sp = (70 + rnd() * 70) * s; sps({ kind: 'smoke', col: ['168,156,134', '204,198,184', '140,128,108'][i % 3], gnd: rnd() < .4, X: X + Math.cos(an) * 8, Y: Y + Math.sin(an) * 4 - rnd() * 14, vx: Math.cos(an) * sp - Math.sin(an) * 60, vy: (Math.sin(an) * sp + Math.cos(an) * 60) * .5 - 15, drag: 2.4, vr: 3, size: (26 + rnd() * 14) * s, grow: 2.1, life: .9 + rnd() * .5, a: .4, fin: .1 }); }
  for (let i = 0; i < 6; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 2; particle({ x, y, z: 6 + rnd() * 20, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 50, grav: 60, life: .8 + rnd() * .4, size: 2 + rnd() * 1.5, color: rnd() < .6 ? '#7fae5a' : '#8a7a5a' }); }
}

const SP_REALFX = { fx_flame: realFlame, fx_explosion: realExplosion, fx_ice: realIce, fx_lightning: realStrike, fx_smoke: realDust };


/* ===================== 정령들의 공격 FX: shots, stage-3 bursts and finishing moves, drawn with the realistic sprites ===================== */
const SP_SHOTS = [];
function spShotTrack(a, pr) {   // a spirit's shot: its own look in flight and its own impact
  pr.spk = a.kind; pr.spSt = a.st || 1; pr.spHide = 1; SP_SHOTS.push(pr);
  if (!SPX.shotMgr || !SPX.list.includes(SPX.shotMgr)) SPX.shotMgr = spxAdd({ dur: 1e9, upd: (q, dt) => spShotUpd(dt), td: c => spShotDraw(c) });
}
function spShotUpd(dt) {
  for (let i = SP_SHOTS.length - 1; i >= 0; i--) { const p = SP_SHOTS[i];
    if (p.life <= 0 || !projs.includes(p)) { SP_SHOTS.splice(i, 1); const t = p.target; if (t && dxy(p.x, p.y, t.x, t.y) < .7) spShotHit(p.spk, t.x, t.y, t.def.h * .5, p.spSt); continue; }
    const X = sX(p.x, p.y), Y = sY(p.x, p.y) - p.z, s = .75 + p.spSt * .12;
    if (p.spk === 'fire') { for (let n = 0; n < 2; n++) sps({ kind: 'fire', col: 'fire', add: 1, X: X + (rnd() - .5) * 5, Y: Y + (rnd() - .5) * 5, vx: -p.vx * 6 + (rnd() - .5) * 20, vy: -p.vy * 3 - 20, drag: 2, size: (16 + rnd() * 10) * s, grow: .5, life: .18 + rnd() * .14, a: .85 });
      if (rnd() < .3) sps({ kind: 'smoke', col: '70,60,54', X, Y, vx: (rnd() - .5) * 10, vy: -18, drag: .5, size: 10 * s, grow: 2.2, life: .7, a: .25, fin: .15 }); }
    else if (p.spk === 'water') { spMist(X, Y, { size: 9 * s, grow: 2, life: .3, a: .3, col: '205,232,255' }); if (rnd() < .6) particle({ x: p.x, y: p.y, z: p.z, vx: (rnd() - .5), vy: (rnd() - .5), vz: 10, grav: 260, life: .35, size: 1.6, color: '#bfe6ff', glow: true }); }
    else if (p.spk === 'wind') { if (rnd() < .7) sps({ kind: 'smoke', col: rnd() < .5 ? '220,226,220' : '190,186,172', X, Y, vx: (rnd() - .5) * 20, vy: (rnd() - .5) * 10, drag: 2, vr: 6, size: 12 * s, grow: 2, life: .35, a: .28, fin: .05 }); }
    else if (rnd() < .5) particle({ x: p.x, y: p.y, z: p.z, vx: (rnd() - .5) * 3, vy: (rnd() - .5) * 3, vz: (rnd() - .5) * 40, grav: 0, life: .15, size: 1.3, color: '#ffffff', glow: true, streak: true });
  }
}
function spShotDraw(c) {
  for (const p of SP_SHOTS) { const X = sX(p.x, p.y), Y = sY(p.x, p.y) - p.z, s = .75 + p.spSt * .12; c.save(); try {
    if (p.spk === 'fire') { c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 22 * s, '255,130,40', .6); rgGlow(c, X, Y, 9 * s, '255,230,170', 1); rgGlow(c, X, Y, 4 * s, '255,255,240', 1); }
    else if (p.spk === 'water') { const r = 6.5 * s, w = 1 + Math.sin(time * 18 + p.x) * .08; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 18 * s, '90,170,255', .45); c.globalCompositeOperation = 'source-over';
      const g = c.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, 'rgba(250,255,255,.98)'); g.addColorStop(.35, 'rgba(150,215,255,.9)'); g.addColorStop(1, 'rgba(40,110,200,.75)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, r * w, r / w, time * 4, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(220,245,255,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, r * 1.15, time * 9, time * 9 + 2.2); c.stroke(); }
    else if (p.spk === 'wind') { const an = Math.atan2(sY(p.x + p.vx, p.y + p.vy) - sY(p.x, p.y), sX(p.x + p.vx, p.y + p.vy) - sX(p.x, p.y)), r = 11 * s; c.translate(X, Y); c.rotate(an); c.globalCompositeOperation = 'lighter';
      c.globalCompositeOperation = 'source-over'; for (const [off, al] of [[-8, .12], [0, .3]]) { const g = c.createRadialGradient(off - r * .55, 0, r * .5, off - r * .55, 0, r * 1.05); g.addColorStop(0, 'rgba(240,248,244,0)'); g.addColorStop(.7, `rgba(240,248,244,${al})`); g.addColorStop(1, 'rgba(240,248,244,0)');
        c.fillStyle = g; c.beginPath(); c.arc(off - r * .55, 0, r * 1.05, -1.15, 1.15); c.arc(off - r * .9, 0, r * .8, 1.05, -1.05, true); c.closePath(); c.fill(); } }
    else { const fl = .75 + .25 * Math.sin(time * 60 + p.x * 9); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 20 * s * fl, '150,170,255', .55); rgGlow(c, X, Y, 8 * s, '230,235,255', .95); rgGlow(c, X, Y, 3.5 * s, '255,255,255', 1);
      c.lineCap = 'round'; for (let n = 0; n < 3; n++) { const a0 = rnd() * TAU, L = (8 + rnd() * 9) * s; c.strokeStyle = 'rgba(235,240,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y); for (let q = 1; q <= 3; q++) { const aa = a0 + (rnd() - .5) * 1.1; c.lineTo(X + Math.cos(aa) * L * q / 3, Y + Math.sin(aa) * L * q / 3); } c.stroke(); } }
  } catch (_) { } c.restore(); }
}
function spShotHit(k, x, y, z, st) {
  const X = sX(x, y), Y = sY(x, y) - z, s = .7 + st * .12;
  if (k === 'fire') { for (let i = 0; i < 10; i++) { const an = rnd() * TAU, sp = 40 + rnd() * 90; sps({ kind: 'fire', col: 'fire', add: 1, X, Y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6 - 20, drag: 4, size: (18 + rnd() * 14) * s, grow: 1.2, life: .25 + rnd() * .2, a: .9 }); }
    sps({ kind: 'smoke', col: '60,52,48', X, Y, vy: -26, drag: .5, size: 18 * s, grow: 2, life: .9, a: .3, fin: .2 }); mgEmbers(x, y, z, '255,150,60', 5, 1.6, 70); }
  else if (k === 'water') { for (let i = 0; i < 9; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 2.5; particle({ x, y, z, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 90, grav: 380, life: .45 + rnd() * .2, size: 1.6 + rnd() * 1.4, color: rnd() < .5 ? '#e8f8ff' : '#8fd0ff', glow: true }); }
    for (let i = 0; i < 4; i++) { const an = rnd() * TAU; spMist(X, Y, { vx: Math.cos(an) * 40, vy: Math.sin(an) * 22, size: 14 * s, grow: 2.3, life: .55, a: .35, col: '205,232,255' }); }
    spxAdd({ dur: .25, td: (c, q) => { const kk = q.t / q.dur; c.strokeStyle = `rgba(220,245,255,${.7 * (1 - kk)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X, Y + z * .9, 6 + 22 * kk * s, (6 + 22 * kk * s) * .45, 0, 0, TAU); c.stroke(); } }); }
  else if (k === 'wind') { for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; sps({ kind: 'smoke', col: rnd() < .5 ? '220,226,220' : '186,178,160', X, Y, vx: Math.cos(an) * 80 - Math.sin(an) * 50, vy: (Math.sin(an) * 80 + Math.cos(an) * 50) * .5, drag: 3, vr: 5, size: 16 * s, grow: 2, life: .5, a: .35, fin: .05 }); }
    spxAdd({ dur: .22, td: (c, q) => { const kk = q.t / q.dur; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(235,255,240,${.6 * (1 - kk)})`; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, 6 + 24 * kk, kk * 6, kk * 6 + 4); c.stroke(); } }); }
  else spBoltHit(x, y, .55 + st * .1, z);
}
// stage 3: a burst every third shot
function spBurst(a, t) {
  const x = t.x, y = t.y, k = a.kind;
  if (k === 'fire') { spiStrike(a, x, y, 1.7, 1, { burn: P.power * .35 }); realExplosion(x, y, { size: 150, z: 6 }); spFireCol(x, y, { size: .8, dur: .6 }); }
  else if (k === 'water') { spiStrike(a, x, y, 1.6, .8, { stun: 1.2, chill: 3 }); spWave(x, y, 1.6, .5); realIce(x, y, { size: 130 }); }
  else if (k === 'thunder') spiChain(a, t, 4, .8, .3);
  else { spiStrike(a, x, y, 1.8, .9, { knock: 5 }); spTwister(x, y, { sc: .55, dur: .85 }); }
  floater(x, y, SPI_BURST[k], ALLY[k].color, 13, 70);
}
function spHitNew(a, t) {
  const st = a.st || 1; a.shots = (a.shots || 0) + 1;
  if (st >= 2) { const t2 = nearestMon(t.x, t.y, 3.5, new Set([t])) || t; later(.12, () => { if (!a.dead && t2.alive) { allyShoot(a, t2); const pr = projs[projs.length - 1]; if (pr && pr.ally) pr.dmg *= .5; } }); }
  if (st >= 3 && a.shots % 3 === 0) later(.3, () => { if (!a.dead && t.alive) spBurst(a, t); });
}
// an expanding ring of water: a translucent wall, white foam on its crest, spray thrown up
function spWave(x, y, r1, dur) {
  spxAdd({ x, y, dur, upd: (q, dt) => { const k = q.t / q.dur, R = .3 + (r1 - .3) * Math.sqrt(k); for (let n = 0; n < 6; n++) { const an = rnd() * TAU, px = q.x + Math.cos(an) * R, py = q.y + Math.sin(an) * R;
      spMist(sX(px, py), sY(px, py) - 8 - rnd() * 10, { size: 16 + rnd() * 8, grow: 1.6, life: .35, a: .5 * (1 - k), col: rnd() < .5 ? '240,250,255' : '190,225,250', vy: -20 }); if (rnd() < .4) particle({ x: px, y: py, z: 6, vx: Math.cos(an) * 1.5, vy: Math.sin(an) * 1.5, vz: 60 + rnd() * 80, grav: 400, life: .45, size: 1.8, color: '#dff4ff', glow: true }); } },
    gd: (c, q) => { const k = q.t / q.dur, R = .3 + (r1 - .3) * Math.sqrt(k), X = sX(q.x, q.y), Y = sY(q.x, q.y), rp = R * (sX(q.x + 1, q.y) - sX(q.x, q.y)) * 1.42, a = 1 - k;
      c.save(); c.translate(X, Y); c.scale(1, .5); const g = c.createRadialGradient(0, 0, Math.max(1, rp * .7), 0, 0, rp * 1.05); g.addColorStop(0, 'rgba(40,110,190,0)'); g.addColorStop(.6, `rgba(60,140,215,${.45 * a})`); g.addColorStop(.9, `rgba(200,235,255,${.7 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rp * 1.05, 0, TAU); c.fill(); c.restore(); } });
}
function spiChainNew(a, t, hops, m, stun) {
  const hit = new Set(); let px = a.x, py = a.y, pz = 40, c = t;
  for (let i = 0; i < hops && c; i++) { hit.add(c); const cc = c, ax = px, ay = py, az = pz; later(i * .06, () => { realBolt([ax, ay, az], [cc.x, cc.y, cc.def.h * .5], { dur: .26, w: .9 }); spBoltHit(cc.x, cc.y, .8, cc.def.h * .5); });
    spiStrike(a, c.x, c.y, .5, m, { stun }); px = c.x; py = c.y; pz = c.def.h * .5; c = nearestMon(c.x, c.y, 3.5, hit); }
}
// stage 4: the finishing moves
function spUltNew(a, t, pw = 1) {
  if (!a || a.dead || !t || !t.alive) return;
  const k = a.kind, x = t.x, y = t.y; a.actT = 0; floater(a.x, a.y, SPI_ULT[k], ALLY[k].color, 16, 96);
  spxAdd({ dur: .4, td: (c, q) => { const kk = q.t / q.dur; c.globalCompositeOperation = 'lighter'; rgGlow(c, sX(a.x, a.y), sY(a.x, a.y) - 40, 30 + 50 * kk, SP_RGB2[k], .8 * (1 - kk)); } });
  if (k === 'fire') {   // 업화 운석: a burning rock falls out of the sky
    const T = .6, sx = x - 1.8, sy = y - 1.8, sz = 340;
    const pos = q => { const f = Math.min(1, q.t / T), e = f * f; return [sx + (x - sx) * e, sy + (y - sy) * e, sz * (1 - e)]; };
    spxAdd({ dur: T, upd: q => { const [mx, my, mz] = pos(q), X = sX(mx, my), Y = sY(mx, my) - mz;
        for (let n = 0; n < 5; n++) sps({ kind: 'fire', col: 'fire', add: 1, X: X + (rnd() - .5) * 14, Y: Y + (rnd() - .5) * 14, vx: (rnd() - .5) * 30, vy: (rnd() - .5) * 30 - 20, drag: 1, size: 34 + rnd() * 26, grow: .7, life: .25 + rnd() * .2, a: .85 });
        for (let n = 0; n < 2; n++) sps({ kind: 'smoke', col: rnd() < .5 ? '48,42,40' : '70,62,58', X: X + (rnd() - .5) * 10, Y: Y + (rnd() - .5) * 10, vx: (rnd() - .5) * 14, vy: -10, drag: .4, size: 30 + rnd() * 16, grow: 2.2, life: 1.1 + rnd() * .5, a: .4, fin: .15 }); },
      gd: (c, q) => { const f = q.t / T, X = sX(x, y), Y = sY(x, y); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); rgGlow(c, 0, 0, 40 + 80 * f, '255,110,30', .55 * f); c.restore(); },
      td: (c, q) => { const [mx, my, mz] = pos(q), X = sX(mx, my), Y = sY(mx, my) - mz; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 60, '255,120,40', .6); c.globalCompositeOperation = 'source-over';
        const g = c.createRadialGradient(X - 4, Y - 4, 2, X, Y, 15); g.addColorStop(0, '#5a3a2a'); g.addColorStop(.7, '#2a1a14'); g.addColorStop(1, '#ff8a30'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, 14, 0, TAU); c.fill();
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,170,70,.9)'; c.lineWidth = 1.4; c.beginPath(); for (let n = 0; n < 4; n++) { const an = n * 1.6 + time * 2; c.moveTo(X + Math.cos(an) * 3, Y + Math.sin(an) * 3); c.lineTo(X + Math.cos(an + .4) * 12, Y + Math.sin(an + .4) * 12); } c.stroke(); rgGlow(c, X + 6, Y + 6, 26, '255,200,120', .8); } });
    later(T, () => { spiStrike(a, x, y, 2.4, 2.6 * pw, { burn: P.power * .5 }); realExplosion(x, y, { size: 270 });
      for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + .4; later(.05 * i, () => spFireCol(x + Math.cos(an) * 1.2, y + Math.sin(an) * 1.2, { size: 1, dur: .9 })); }
      for (let i = 0; i < 10; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 4; particle({ x, y, z: 10, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 120 + rnd() * 160, grav: 480, life: .8 + rnd() * .4, size: 3 + rnd() * 2.5, color: '#3a2a20' }); }
      mgScorch(x, y, 2.2, 6); shake(8); flash(.12, '255,170,90'); });
  } else if (k === 'water') {   // 심해의 해일: three rings of sea water roll out, then the ground freezes
    healP(.06 + .03 * pw); for (const p of petAllies ? petAllies() : []) p.hp = Math.min(p.maxhp, p.hp + p.maxhp * .1); fx('fx_heal', P.x, P.y, { z: 24, size: 130 });
    for (let w = 0; w < 3; w++) later(w * .18, () => { spWave(x, y, 1.6 + w * .7, .55); spiStrike(a, x, y, 1.6 + w * .7, .8 * pw, { chill: 3, knock: 2, kx: x, ky: y }); });
    later(.5, () => realIce(x, y, { size: 190 })); shake(5);
  } else if (k === 'thunder') {   // 천둥 심판: the sky darkens and bolts strike every enemy near
    spxAdd({ x, y, dur: 1, td: (c, q) => { const kk = q.t / q.dur, a0 = Math.min(1, q.t / .12) * (1 - kk) * .35, X = sX(q.x, q.y), Y = sY(q.x, q.y); c.fillStyle = `rgba(14,18,40,${a0})`; c.fillRect(X - 2000, Y - 1500, 4000, 3000); } });
    const cx = sX(x, y), cy = sY(x, y) - 250; for (let i = 0; i < 10; i++) sps({ kind: 'smoke', col: rnd() < .5 ? '46,48,62' : '70,72,88', X: cx + (rnd() - .5) * 260, Y: cy + (rnd() - .5) * 50, vx: (rnd() - .5) * 20, drag: .5, size: 80 + rnd() * 60, grow: 1.4, life: 1.2, a: .5, fin: .2 });
    const ts = monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < 4.5).slice(0, 6);
    ts.forEach((m, i) => later(.15 + i * .1, () => { if (!m.alive) return; spiStrike(a, m.x, m.y, .9, 1.3 * pw, { stun: .8 }); realBolt([m.x + (rnd() - .5) * .6, m.y - .4, 380], [m.x, m.y, 4], { w: 1.5, dur: .3 }); spBoltHit(m.x, m.y, 1.3, 6); flash(.04, '210,220,255'); }));
    shake(6);
  } else {   // 천공 폭풍: a gust rushes out and three twisters rise among the enemies
    const dx = x - a.x, dy = y - a.y, l = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 18; i++) later(i * .012, () => { const f = rnd() * .4, px = a.x + dx * f, py = a.y + dy * f; sps({ kind: 'smoke', col: rnd() < .5 ? '228,232,226' : '196,190,174', X: sX(px, py), Y: sY(px, py) - 20 - rnd() * 30, vx: (sX(a.x + dx / l, a.y + dy / l) - sX(a.x, a.y)) * 9, vy: (sY(a.x + dx / l, a.y + dy / l) - sY(a.x, a.y)) * 9, drag: 1.6, vr: 4, size: 22 + rnd() * 14, grow: 2.2, life: .6, a: .34, fin: .05 }); });
    for (let i = 0; i < 3; i++) later(.12 + i * .28, () => { const an = i * TAU / 3 + rnd(), tx = x + Math.cos(an) * .9, ty = y + Math.sin(an) * .9;
      spiStrike(a, tx, ty, 1.5, 1.1 * pw, { knock: 4, stun: .4, kx: tx, ky: ty }); spTwister(tx, ty, { sc: .75, dur: 1.1 }); });
    shake(5);
  }
}

function spEchoNew(sk, i, a) {
  if (!P || i <= 2 || i === 19 || sk.tog) return;
  const sp = spiritAllies().filter(s => (s.st || 1) >= 2 && !s.spHide); if (!sp.length) return;
  const cx = a && a.x != null ? a.x : P.x, cy = a && a.y != null ? a.y : P.y;
  sp.forEach((s, k) => later(.15 + k * .12, () => {
    if (s.dead) return; const t = nearestMon(cx, cy, 3.5) || (P.target && P.target.alive ? P.target : nearestMon(P.x, P.y, 7)); if (!t) return;
    const st = s.st; s.actT = 0;
    for (let j = 0; j < st - 1; j++) later(j * .08, () => { if (!s.dead && t.alive) allyShoot(s, t); });
    if (st >= 4) later(.25, () => { if (!t.alive) return; spiStrike(s, t.x, t.y, 1.5, .9); const x = t.x, y = t.y;
      if (s.kind === 'fire') realExplosion(x, y, { size: 120, z: 6 }); else if (s.kind === 'water') { spWave(x, y, 1.3, .45); realIce(x, y, { size: 90, dur: .9 }); }
      else if (s.kind === 'thunder') { realBolt([x + .1, y - .3, 340], [x, y, 4], { w: 1.1 }); spBoltHit(x, y, 1, 6); } else spTwister(x, y, { sc: .5, dur: .8 }); });
  }));
}
/* ----- 빙결: water attacks lay frost on a monster; the third layer freezes it solid in ice ----- */
function spIce(m, n = 1) {
  if (!m || !m.alive) return; if ((m.spFrz || 0) > time) return;
  m.spIce = Math.min(3, (m.spIceT || 0) > time ? (m.spIce || 0) + n : n); m.spIceT = time + 4;
  if (m.spIce >= 3) spFreeze(m, 1.8); else { m.chill = Math.max(m.chill || 0, 2); for (let i = 0; i < 4; i++) particle({ x: m.x + (rnd() - .5) * .5, y: m.y + (rnd() - .5) * .5, z: m.def.h * (.3 + rnd() * .5), vx: 0, vy: 0, vz: 10, grav: 0, life: .4, size: 3, color: '#dff4ff', glow: true }); }
}
function spFreeze(m, dur) {
  if (!m || !m.alive) return; const d = m.def.boss ? dur * .35 : dur;
  m.spFrz = time + d; m.spFrz0 = time; m.spIce = 0; m.stun = Math.max(m.stun || 0, d); m.chill = Math.max(m.chill || 0, d + 2);
  m.mgTint = 'rgb(150,215,255)'; m.mgTintT = time + d;
  floater(m.x, m.y, '빙결', '#bfe8ff', 13, 70); spFrostPuff(m.x, m.y, m.def.h * .45, 1);
  spSnd(() => { tone('sine', 1800, 900, .12, .05); noiz(.15, .12, 'highpass', 3000, 6000); });
}
function spFrostPuff(x, y, z, s = 1) {
  const X = sX(x, y), Y = sY(x, y) - z;
  for (let i = 0; i < 3; i++) { const an = rnd() * TAU; spMist(X + Math.cos(an) * 8, Y + Math.sin(an) * 6, { vx: Math.cos(an) * 30 * s, vy: Math.sin(an) * 18 * s - 6, size: 14 * s, grow: 2, life: .5, a: .14, col: '220,240,255' }); }
  for (let i = 0; i < 4 * s; i++) { const an = rnd() * TAU, sp = .8 + rnd() * 1.6; particle({ x, y, z, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 20 + rnd() * 50, grav: 120, life: .45, size: 1.4 + rnd(), color: '#f2faff', glow: true }); }
}
function spIceTick() {
  for (const m of monsters) if (m.spFrz && time >= m.spFrz) {   // the ice shatters: shards and a small burst around it
    m.spFrz = 0; if (!m.alive) continue; spAoe(m.x, m.y, 1.2, .6, { color: '#bfe8ff' });
    { const X = sX(m.x, m.y), Y = sY(m.x, m.y), h = m.def.h || 40; for (let i = 0; i < 8; i++) { const an = rnd() * TAU, sp2 = 50 + rnd() * 100; sps({ kind: 'shard', X: X + (rnd() - .5) * 20, Y: Y - h * (.2 + rnd() * .6), vx: Math.cos(an) * sp2, vy: -50 - rnd() * 110, g: 500, floor: Y + (rnd() - .5) * 10, size: 3 + rnd() * 4, vr: (rnd() - .5) * 16, life: .6 + rnd() * .4, a: 1, fp: 2 }); } }
    spFrostPuff(m.x, m.y, (m.def.h || 40) * .4, .8);
  }
}
// the ice itself: a cluster of pale crystals closed round the frozen body
// frozen ice, built from noise: an irregular, frosted, see-through mass with fine cracks and soft highlights (no outlines)
const SP_ICE = {};
function spIceTex(W, H, seed) {
  const key = W + 'x' + H + ':' + seed; if (SP_ICE[key]) return SP_ICE[key];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H), d = im.data, nz = spNoise(seed * 13 + 5), nf = spNoise(seed * 29 + 11);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i + .5) / W * 2 - 1, v = (j + .5) / H, top = .04 + .34 * nz(i / W * 2.6 + 3, 1.7) + .12 * Math.abs(u), wid = .66 + .3 * Math.pow(Math.max(0, v), .7) + (nz(u * 1.5 + 4, v * 2.2) - .5) * .5;
    const dx = wid - Math.abs(u), dy = (v - top) * 2.2, rr = .3; if (dx <= 0 || dy <= 0) continue;
    const edge = dx < rr && dy < rr ? rr - Math.hypot(rr - dx, rr - dy) : Math.min(dx, dy); if (edge <= 0) continue;
    const rim = Math.max(0, 1 - edge / .22), frost = nf(i / W * 6, j / H * 7), base = Math.pow(v, 2.2);
    let a = .16 + .34 * Math.pow(frost, 1.6) + .38 * rim * rim + .45 * base * frost; a *= Math.min(1, edge / .04);
    const wh = Math.min(1, .25 + frost * .6 + rim * .4 + base * .5), k = (j * W + i) * 4;
    d[k] = 175 + 80 * wh; d[k + 1] = 212 + 43 * wh; d[k + 2] = 240 + 15 * wh; d[k + 3] = Math.min(235, a * 255); }
  x.putImageData(im, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  let g = x.createLinearGradient(W * .12, 0, W * .45, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(90,150,210,0)'); g.addColorStop(1, 'rgba(90,150,210,.25)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  let r = (seed * 9301 + 49297) % 233280; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  x.lineCap = 'round'; for (let n = 0; n < 7; n++) { let px = W * (.25 + rn() * .5), py = H * (.25 + rn() * .6), an = rn() * TAU; x.strokeStyle = `rgba(255,255,255,${.18 + rn() * .2})`; x.lineWidth = .6 + rn() * .5; x.beginPath(); x.moveTo(px, py);
    for (let q = 0; q < 4; q++) { an += (rn() - .5) * 1.4; px += Math.cos(an) * W * .12; py += Math.sin(an) * H * .08; x.lineTo(px, py); } x.stroke(); }
  return SP_ICE[key] = cv;
}
function spFrostTex(seed) {   // frost creeping over the ground: a feathery, broken patch
  const key = 'g' + seed; if (SP_ICE[key]) return SP_ICE[key];
  const W = 96, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d'), im = x.createImageData(W, W), d = im.data, nz = spNoise(seed * 41 + 3);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const u = i / W * 2 - 1, v = j / W * 2 - 1, R = Math.hypot(u, v), n = nz(i / W * 7, j / W * 7), lim = .55 + .4 * nz(Math.atan2(v, u) * 2 + 9, R);
    const a = R > lim ? 0 : Math.max(0, n - .26 - R * .2) * 2.2 * (1 - R / lim); const k = (j * W + i) * 4; d[k] = 225; d[k + 1] = 242; d[k + 2] = 255; d[k + 3] = Math.min(220, a * 255); }
  x.putImageData(im, 0, 0); return SP_ICE[key] = cv;
}
function spIceDraw(c) {
  for (const m of monsters) { if (!m.alive || !(m.spFrz > time)) continue;
    const X = isoX(m.x, m.y), Y = isoY(m.x, m.y), h = (m.def.h || 40) * 1.08, w = (m.def.r || .5) * 40 + 22, k = clamp((time - m.spFrz0) / .18, 0, 1), end = clamp((m.spFrz - time) / .12, 0, 1);
    const seed = Math.floor(((m.id || 0) * 7 + m.def.h) % 3), W = Math.round(w / 4) * 4, H = Math.round(h / 4) * 4, T = spIceTex(W, H, seed), G = spFrostTex(seed);
    c.save(); c.globalAlpha = end;
    const gr = w * (.7 + .5 * k); c.drawImage(G, X - gr, Y - gr * .42, gr * 2, gr * .84);
    const e = 1 - Math.pow(1 - k, 2), sh = Math.max(1, H * e); c.drawImage(T, 0, H - sh, W, sh, X - W / 2, Y + 3 - sh, W, sh);
    c.restore();
    if (rnd() < .06) spMist(X + (rnd() - .5) * W * .6, Y - rnd() * H * .5, { vx: (rnd() - .5) * 10, vy: 6, size: 14, grow: 1.8, life: .9, a: .1, col: '225,242,255' }); }
}
function spLineMons(x, y, dx, dy, len, w) { const o = []; for (const m of monsters) if (m.alive) { const vx = m.x - x, vy = m.y - y, t = vx * dx + vy * dy; if (t >= 0 && t <= len && Math.abs(vx * dy - vy * dx) < w + m.def.r * .5) o.push(m); } return o; }
const spNear = (x, y, r) => monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < r + m.def.r * .5);

// a spear of ice flying along the line, then bursting into shards where it ends
function spIceSpear(x, y, dx, dy, len) {
  spxAdd({ x, y, dx, dy, len, dur: .32, td: (c, q) => { const k = Math.min(1, q.t / .2), d = q.len * k, px = q.x + q.dx * d, py = q.y + q.dy * d, X = sX(px, py), Y = sY(px, py) - 34, bx = sX(px - q.dx * 1.1, py - q.dy * 1.1), by = sY(px - q.dx * 1.1, py - q.dy * 1.1) - 34, a = q.t < .2 ? 1 : 1 - (q.t - .2) / .12;
    const nx = -(Y - by), ny = X - bx, l = Math.hypot(nx, ny) || 1, w = 5;
    c.globalAlpha = a; const g = c.createLinearGradient(bx, by, X, Y); g.addColorStop(0, 'rgba(140,200,245,.2)'); g.addColorStop(.6, 'rgba(200,238,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.lineTo(bx + nx / l * w, by + ny / l * w); c.lineTo(bx - nx / l * w, by - ny / l * w); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y); c.lineTo(bx, by); c.stroke(); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 16, '170,225,255', .6 * a); } });
  for (let s2 = 1; s2 < len; s2 += 1.2) mgPuff({ x: x + dx * s2, y: y + dy * s2, z: 30, vx: 0, vy: 0, vz: 6, life: .7, size: 9, grow: 1.5, col: '225,242,255', a: .25 });
  later(.2, () => realIce(x + dx * len, y + dy * len, { size: 90 }));
}
// a crescent of cut air: a thin bright edge with a smear behind it, raising dust along the ground
function spAirBlade(x, y, dx, dy, len) {   // a blade of compressed air: a see-through crescent of moving air, dust and leaves torn along with it
  spxAdd({ x, y, dx, dy, len, dur: .36, upd: (q, dt) => { const k = q.t / q.dur, d = q.len * (1 - Math.pow(1 - k, 2)), px = q.x + q.dx * d, py = q.y + q.dy * d, X = sX(px, py), Y = sY(px, py) - 24;
      for (let n = 0; n < 2; n++) sps({ kind: 'smoke', col: rnd() < .6 ? '214,214,204' : '176,166,144', X: X + (rnd() - .5) * 30, Y: Y + (rnd() - .5) * 14, vx: (sX(px + q.dx, py + q.dy) - sX(px, py)) * 2.5, vy: (sY(px + q.dx, py + q.dy) - sY(px, py)) * 2.5 - 6, drag: 3, vr: 5, size: 18 + rnd() * 8, grow: 2, life: .5, a: .3, fin: .05 });
      if (rnd() < .2) particle({ x: px, y: py, z: 20, vx: q.dx * 4 + (rnd() - .5) * 2, vy: q.dy * 4 + (rnd() - .5) * 2, vz: 30 + rnd() * 30, grav: 50, life: .7, size: 2, color: rnd() < .5 ? '#7fae5a' : '#8a7a5a' }); },
    td: (c, q) => { const k = q.t / q.dur, d = q.len * (1 - Math.pow(1 - k, 2)), px = q.x + q.dx * d, py = q.y + q.dy * d, X = sX(px, py), Y = sY(px, py) - 24, X1 = sX(px + q.dx, py + q.dy), Y1 = sY(px + q.dx, py + q.dy) - 24, sa = Math.atan2(Y1 - Y, X1 - X), a = Math.min(1, q.t / .05) * (1 - k);
      c.translate(X, Y); c.rotate(sa); const R = 30;
      for (const [off, al] of [[-18, .14], [-9, .26], [0, .5]]) { const g = c.createRadialGradient(off - R * .55, 0, R * .55, off - R * .55, 0, R * 1.05); g.addColorStop(0, 'rgba(240,248,244,0)'); g.addColorStop(.7, `rgba(240,248,244,${al * a})`); g.addColorStop(1, 'rgba(240,248,244,0)');
        c.fillStyle = g; c.beginPath(); c.arc(off - R * .55, 0, R * 1.05, -1.15, 1.15); c.arc(off - R * .9, 0, R * .8, 1.05, -1.05, true); c.closePath(); c.fill(); } } });
}


/* ----- 정령 변신 스킬: the spirit is called forth beside her, then turns into the attack itself ----- */
function spGhost(kind, x, y, z, dur, o = {}) {   // the spirit at her side leaves its place, flies to her, glows and dissolves into the skill; it comes back afterwards
  const a = spOf(kind), st = a ? a.st : Math.max(1, spiritStage(kind) || 1), base = 'ally_' + kind + st, rgb = SP_RGB2[kind]; a8Want(base + '_');
  const fx0 = a ? a.x : x, fy0 = a ? a.y : y, fz0 = a ? 30 : z;
  if (a) { a.spHide = { t0: time, until: time + (o.hide || dur + .6) }; a.cd = Math.max(a.cd, o.hide || dur + .6);
    spxAdd({ x: fx0, y: fy0, dur: .3, td: (c, q) => { const k = q.t / q.dur, X = sX(q.x, q.y), Y = sY(q.x, q.y) - 30; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 20 + 30 * k, rgb, .6 * (1 - k)); c.globalCompositeOperation = 'source-over'; } }); }
  return spxAdd({ x, y, z, dur, td: (c, q) => { const k = q.t / q.dur, mv = Math.min(1, k / .35), e = mv * mv * (3 - 2 * mv);
    const wx = fx0 + (q.x - fx0) * e, wy = fy0 + (q.y - fy0) * e, wz = fz0 + (q.z - fz0) * e + Math.sin(e * Math.PI) * 30;
    const X = sX(wx, wy), Y = sY(wx, wy) - wz, al = (a ? 1 : Math.min(1, k * 5)) * (k > .8 ? 1 - (k - .8) / .2 : 1);
    c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 30, 50, rgb, .45 * al); c.globalCompositeOperation = 'source-over';
    c.globalAlpha = al; const ok = drawA8(c, base, 'move', time * 1000 / 90, X, Y, o.sdx ?? 1, o.sdy ?? .5, { scale: 1 }); c.globalAlpha = 1;
    if (!ok) { c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 30, 18, rgb, al); }
    if (k > .75) { c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 30, 30 + 60 * (k - .75) / .25, '255,255,255', (1 - k) * 3); } } });
}

// 폭염의 검: the fire spirit becomes a great sword of living flame that cleaves the ground in front
function spBlazeSword(a, lv) {
  const fdx = a.dx, fdy = a.dy; setFace(fdx, fdy);
  spGhost('fire', P.x - fdx * .5, P.y - fdy * .5, 70, .4, { sdx: fdx - fdy, sdy: (fdx + fdy) * .5, hide: 1.25 });
  const x1 = sX(P.x + fdx, P.y + fdy) - sX(P.x, P.y), y1 = sY(P.x + fdx, P.y + fdy) - sY(P.x, P.y), face = Math.atan2(y1, x1);
  const geo = t => { if (t < .32) return null; const X = sX(P.x, P.y) + x1 * .25, Y = sY(P.x, P.y) - 36 + y1 * .25, L = 124 * Math.min(1, (t - .32) / .08);
    let ang, al = 1; if (t < .52) ang = -Math.PI / 2 - Math.sin((t - .32) / .2 * Math.PI / 2) * .3; else if (t < .7) { const p = (t - .52) / .18, e = p * p * (3 - 2 * p); ang = (-Math.PI / 2 - .3) + (face + 1.3 - (-Math.PI / 2 - .3)) * e; } else { ang = face + 1.3; al = Math.max(0, 1 - (t - .7) / .3); }
    const sq = .55 + .45 * Math.abs(Math.sin(ang)); return { X, Y, tx: X + Math.cos(ang) * L, ty: Y + Math.sin(ang) * L * sq, al, sw: t > .52 && t < .74 }; };
  spxAdd({ dur: 1.05, acc: 0,
    upd: (q, dt) => { const G = geo(q.t); if (!G || G.al <= 0) return; q.acc += dt * (G.sw ? 520 : 260) * G.al;
      while (q.acc >= 1) { q.acc--; const f = .12 + rnd() * .88, px = G.X + (G.tx - G.X) * f, py = G.Y + (G.ty - G.Y) * f, sz = (38 - f * 16) * (G.sw ? 1.2 : 1);
        sps({ kind: 'fire', col: 'fire', add: 1, X: px + (rnd() - .5) * 8, Y: py + (rnd() - .5) * 8, vx: (rnd() - .5) * 20, vy: -40 - rnd() * 60, drag: 1, size: sz, rot: (rnd() - .5) * .4, vr: 0, sq: 1.45, grow: .5, life: G.sw ? .3 + rnd() * .25 : .18 + rnd() * .16, a: .7, hot: rnd() < .35 ? 1 : 0 }); }
      if (G.sw && rnd() < .9) particle({ x: P.x + fdx * 2, y: P.y + fdy * 2, z: 40, vx: (rnd() - .5) * 6 + fdx * 3, vy: (rnd() - .5) * 6 + fdy * 3, vz: 40 + rnd() * 90, grav: 200, life: .5 + rnd() * .4, size: 1.6 + rnd() * 1.6, color: rnd() < .5 ? '#ffd27a' : '#ff8a3a', glow: true, streak: true }); },
    gd: (c, q) => { const G = geo(q.t); if (!G) return; const mx = (G.X + G.tx) / 2, my = sY(P.x, P.y) + y1 * 1.5; c.globalCompositeOperation = 'lighter'; c.save(); c.translate(mx, my); c.scale(1, .5); rgGlow(c, 0, 0, 120, '255,140,50', .38 * G.al); c.restore(); },
    td: (c, q) => { const G = geo(q.t); if (!G || G.al <= 0) return; const { X, Y, tx, ty, al } = G, nx = -(ty - Y), ny = tx - X, l = Math.hypot(nx, ny) || 1, w = 4;
      c.globalCompositeOperation = 'lighter'; rgGlow(c, (X + tx) / 2, (Y + ty) / 2, 90, '255,100,30', .35 * al); rgGlow(c, X, Y, 18, '255,220,160', .7 * al);
      const g = c.createLinearGradient(X, Y, tx, ty); g.addColorStop(0, `rgba(255,190,90,${al * .9})`); g.addColorStop(.5, `rgba(255,225,150,${al * .85})`); g.addColorStop(1, `rgba(255,245,210,${al * .5})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(X + nx / l * w, Y + ny / l * w); c.quadraticCurveTo((X + tx) / 2 + nx / l * w * .8, (Y + ty) / 2 + ny / l * w * .8, tx, ty); c.quadraticCurveTo((X + tx) / 2 - nx / l * w * .8, (Y + ty) / 2 - ny / l * w * .8, X - nx / l * w, Y - ny / l * w); c.closePath(); c.fill();
      c.strokeStyle = `rgba(255,200,120,${.5 * al})`; c.lineWidth = 2; c.beginPath(); c.moveTo(X - nx / l * 12, Y - ny / l * 12); c.lineTo(X + nx / l * 12, Y + ny / l * 12); c.stroke(); } });
  later(.62, () => { if (!P.alive) return; const fa = Math.atan2(fdy, fdx);
    for (const m of monsters) if (m.alive) { const dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy); if (d < 4 + m.def.r * .5 && (d < 1 || Math.abs(angDiff(Math.atan2(dy, dx), fa)) < 1.25)) { dmgMonster(m, P.power * 2.8, { color: '#ffb070' }); applyO(m, { burn: P.power * .6, knock: 3 }); } }
    for (let i = 0; i < 9; i++) { const an = fa - 1.15 + i * .29, d = 2 + (i % 3) * .7; later(i * .025, () => spFireCol(P.x + Math.cos(an) * d, P.y + Math.sin(an) * d, { size: .8 + rnd() * .35, dur: .55 + rnd() * .35 })); }
    for (let i = 0; i < 26; i++) { const an = fa + (rnd() - .5) * 2.4, sp = 3 + rnd() * 5; particle({ x: P.x + fdx * 1.5, y: P.y + fdy * 1.5, z: 8, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 60 + rnd() * 140, grav: 360, life: .5 + rnd() * .5, size: 1.6 + rnd() * 2, color: rnd() < .4 ? '#fff0c0' : '#ff9a40', glow: true, streak: true }); }
    spxAdd({ x: P.x, y: P.y, fa, dur: .4, gd: (c, q) => { const k = q.t / q.dur, X = sX(q.x, q.y), Y = sY(q.x, q.y), R = 40 + 150 * k; c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,200,130,${.55 * (1 - k)})`; c.lineWidth = 5 * (1 - k) + 1;
      const af = Math.atan2(sY(q.x + Math.cos(q.fa), q.y + Math.sin(q.fa)) - Y, sX(q.x + Math.cos(q.fa), q.y + Math.sin(q.fa)) - X); c.beginPath(); c.ellipse(X, Y, R, R * .5, 0, af - 1.1, af + 1.1); c.stroke(); } });
    mgScorch(P.x + fdx * 2.4, P.y + fdy * 2.4, 2.4, 5); shake(8); flash(.12, '255,170,80'); });
}
// 얼음 화살: the water spirit bursts into a volley of crystal ice arrows that fly at the enemy ranks
function spIceVolley(a, lv) {
  const ox = P.x - P.fdx * .3, oy = P.y - P.fdy * .3; spGhost('water', ox, oy, 80, .38, { sdx: P.fdx - P.fdy, sdy: (P.fdx + P.fdy) * .5, hide: 1.35 });
  later(.36, () => { if (!P.alive) return; const X0 = sX(ox, oy), Y0 = sY(ox, oy) - 80;
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; spMist(X0, Y0, { vx: Math.cos(an) * 90, vy: Math.sin(an) * 50, size: 22, grow: 2.6, life: .7, a: .4 }); }
    for (let i = 0; i < 14; i++) { const an = rnd() * TAU, sp = 1 + rnd() * 3; particle({ x: ox, y: oy, z: 80, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: (rnd() - .3) * 80, grav: 60, life: .5 + rnd() * .4, size: 1.4 + rnd(), color: '#ffffff', glow: true }); }
    spxAdd({ dur: .3, td: (c, q) => { const k = q.t / q.dur; c.globalCompositeOperation = 'lighter'; rgGlow(c, X0, Y0, 30 + 60 * k, '200,235,255', .8 * (1 - k)); } });
    const fa = Math.atan2(P.fdy, P.fdx), ts = monsters.filter(m => m.alive && dist(m, P) < 9 && Math.abs(angDiff(Math.atan2(m.y - P.y, m.x - P.x), fa)) < 1.2).sort((p, q) => dist(p, P) - dist(q, P));
    for (let i = 0; i < 9; i++) later(i * .045, () => { const t = ts.length ? ts[i % ts.length] : null, an = fa + (i - 4) * .12, tx = t ? t.x : P.x + Math.cos(an) * 8, ty = t ? t.y : P.y + Math.sin(an) * 8;
      const sx = ox + (rnd() - .5) * .8, sy = oy + (rnd() - .5) * .8, d = Math.hypot(tx - sx, ty - sy), T = .28 + d * .03, H = 60 + rnd() * 50;
      const pos = (q, f) => { const cx = q.t0 && q.t0.alive ? q.t0.x : q.tx, cy = q.t0 && q.t0.alive ? q.t0.y : q.ty, hz = q.t0 ? q.t0.def.h * .5 : 20; return [sX(q.sx + (cx - q.sx) * f, q.sy + (cy - q.sy) * f), sY(q.sx + (cx - q.sx) * f, q.sy + (cy - q.sy) * f) - (80 + (hz - 80) * f + Math.sin(f * Math.PI) * q.H)]; };
      spxAdd({ dur: T, sx, sy, tx, ty, t0: t, H,
        upd: (q, dt) => { const k = q.t / q.dur, [X, Y] = pos(q, k); spMist(X, Y, { size: 12 + rnd() * 6, grow: 2.2, life: .35 + rnd() * .2, a: .28, vy: -6 }); if (rnd() < .5) sps({ kind: 'mist', col: '255,255,255', add: 1, X: X + (rnd() - .5) * 6, Y: Y + (rnd() - .5) * 6, size: 5, grow: .3, life: .3, a: .9 }); },
        td: (c, q) => { const k = q.t / q.dur, [X, Y] = pos(q, k), [X2, Y2] = pos(q, Math.max(0, k - .05)), dx = X - X2, dy = Y - Y2, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, L = 40, w = 6.5;
          const Bx = X - ux * L, By = Y - uy * L, Mx = X - ux * L * .38, My = Y - uy * L * .38;
          c.globalCompositeOperation = 'lighter'; rgGlow(c, X - ux * 12, Y - uy * 12, 22, '150,210,255', .45); c.globalCompositeOperation = 'source-over';
          let g = c.createLinearGradient(X, Y, Bx, By); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.4, 'rgba(215,240,255,.45)'); g.addColorStop(1, 'rgba(160,210,245,.2)');
          c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.lineTo(Mx + nx * w, My + ny * w); c.lineTo(Bx, By); c.closePath(); c.fill();
          g = c.createLinearGradient(X, Y, Bx, By); g.addColorStop(0, 'rgba(200,235,255,.8)'); g.addColorStop(.4, 'rgba(110,170,225,.45)'); g.addColorStop(1, 'rgba(70,120,190,.2)');
          c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.lineTo(Mx - nx * w, My - ny * w); c.lineTo(Bx, By); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y); c.lineTo(Mx + nx * w, My + ny * w); c.lineTo(Bx, By); c.stroke();
          c.strokeStyle = 'rgba(235,250,255,.55)'; c.beginPath(); c.moveTo(X, Y); c.lineTo(Bx, By); c.stroke();
          const gl = .6 + .4 * Math.sin(time * 40 + q.sx * 9); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,255,255,${gl})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X - 6, Y); c.lineTo(X + 6, Y); c.moveTo(X, Y - 6); c.lineTo(X, Y + 6); c.stroke(); } });
      later(T, () => { if (t && t.alive) { dmgMonster(t, P.power * 1.25, { color: '#9fd8ff' }); spIce(t, 1); } const hx = t ? t.x : tx, hy = t ? t.y : ty, hz = t ? t.def.h * .5 : 20, X = sX(hx, hy), Y = sY(hx, hy) - hz, fl = sY(hx, hy) + 4;
        for (let j = 0; j < 9; j++) { const an = rnd() * TAU, sp = 60 + rnd() * 140; sps({ kind: 'shard', X, Y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6 - 90 - rnd() * 80, g: 520, floor: fl + (rnd() - .5) * 8, size: 3 + rnd() * 4, vr: (rnd() - .5) * 18, life: .6 + rnd() * .4, a: 1, fp: 2 }); }
        for (let j = 0; j < 4; j++) { const an = rnd() * TAU; spMist(X, Y, { vx: Math.cos(an) * 50, vy: Math.sin(an) * 30, size: 14, grow: 2.2, life: .6, a: .18 }); }
        spxAdd({ dur: .15, td: (c, q) => { c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 22, '220,240,255', .5 * (1 - q.t / q.dur)); } });
        spxAdd({ x: hx, y: hy, dur: 1, gd: (c, q) => { const k = q.t / q.dur, X1 = sX(q.x, q.y), Y1 = sY(q.x, q.y), a = Math.min(1, q.t / .08) * (1 - k);
          c.save(); c.translate(X1, Y1); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, `rgba(235,248,255,${.55 * a})`); g.addColorStop(1, 'rgba(180,225,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); c.restore();
          c.strokeStyle = `rgba(255,255,255,${.5 * a})`; c.lineWidth = 1; c.beginPath(); for (let n = 0; n < 7; n++) { const an = n * .9 + q.x; c.moveTo(X1, Y1); c.lineTo(X1 + Math.cos(an) * 26, Y1 + Math.sin(an) * 13); } c.stroke(); } }); }); });
  });
}
// 바람의 이동: her body becomes a whirlwind that sweeps forward, catching enemies on the way
function spWindForm(a, lv) {
  const [bx, by] = landingPoint(Object.assign({}, a, { d: Math.min(a.d || 6, 6.5) })); let d = Math.hypot(bx - P.x, by - P.y); if (d < .8) return noTarget();
  setFace(bx - P.x, by - P.y); spGhost('wind', P.x, P.y, 40, .25, { hide: 1.15 });
  later(.2, () => { if (!P.alive) return; const T = .62; P.spForm = { k: 'wind', until: time + T + .1, t0: time }; P.btFastT = time + T + .4;
    const X = sX(P.x, P.y), Y = sY(P.x, P.y); for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; sps({ kind: 'smoke', col: rnd() < .5 ? '170,158,136' : '200,192,176', gnd: 1, X: X + Math.cos(an) * 10, Y: Y + Math.sin(an) * 5, vx: Math.cos(an) * 120, vy: Math.sin(an) * 60, drag: 2.5, size: 26, grow: 2.2, life: .9, a: .4, fin: .1 }); }
    startDash({ dx: (bx - P.x) / d, dy: (by - P.y) / d }, T, d / T, 0, 0, ['#d8f0e0', '#b8ffd0']);
    if (P.dash) { P.dash.tick = 0; P.dash.end = () => { spAoe(P.x, P.y, 1.8, 1.2, { knock: 4, color: '#b8ffd0' }); const X = sX(P.x, P.y), Y = sY(P.x, P.y);
      for (let i = 0; i < 22; i++) { const an = i / 22 * TAU + rnd() * .2; sps({ kind: 'smoke', col: rnd() < .5 ? '168,156,134' : '205,198,182', gnd: rnd() < .5, X: X + Math.cos(an) * 14, Y: Y + Math.sin(an) * 7 - rnd() * 20, vx: Math.cos(an) * (160 + rnd() * 80), vy: Math.sin(an) * (80 + rnd() * 40) - 20, drag: 2.6, size: 30 + rnd() * 16, grow: 2.3, life: 1 + rnd() * .5, a: .42, fin: .08 }); }
      for (let i = 0; i < 12; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 3; particle({ x: P.x, y: P.y, z: 20 + rnd() * 40, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 60 + rnd() * 60, grav: 90, life: 1 + rnd() * .5, size: 2 + rnd() * 1.5, color: rnd() < .5 ? '#7fae5a' : '#9a8a6a' }); }
      spxAdd({ x: P.x, y: P.y, dur: .45, gd: (c, q) => { const k = q.t / q.dur, X1 = sX(q.x, q.y), Y1 = sY(q.x, q.y), R = 20 + 110 * k; c.strokeStyle = `rgba(235,245,235,${.5 * (1 - k)})`; c.lineWidth = 3 * (1 - k) + 1; c.beginPath(); c.ellipse(X1, Y1, R, R * .5, 0, 0, TAU); c.stroke(); } });
      shake(4); }; } });
}
// 전광석화: struck by her lightning spirit, she becomes the lightning and leaps from monster to monster
function spLightningLeap(a, lv) {
  if (!nearestMon(P.x, P.y, 8.5)) return noTarget();
  const gx = P.x - P.fdx * .8, gy = P.y - P.fdy * .8; spGhost('thunder', gx, gy, 70, .28, { hide: 1.2 });
  later(.22, () => { if (!P.alive) return; realBolt([P.x + .1, P.y - .3, 360], [P.x, P.y, 20], { w: 1.4 }); realBolt([gx, gy, 90], [P.x, P.y, 30]); flash(.1, '220,230,255'); spBoltHit(P.x, P.y, 1.2);
    const hit = new Set(); let cur = { x: P.x, y: P.y }, n = 0; P.spForm = { k: 'bolt', until: time + 9, t0: time, ghosts: [] }; P.btFastT = time + 1.4; P.target = null; P.moveTo = null;
    const hop = () => { const F = P.spForm; const m = n < 7 ? nearestMon(cur.x, cur.y, n ? 5 : 8.5, hit) : null;
      if (!m) { if (F) F.until = time; P.spForm = null; spAoe(P.x, P.y, 1.5, 1, { stun: .4, color: '#ffe680' }); realBolt([P.x + .15, P.y - .3, 360], [P.x, P.y, 4], { w: 1.4 }); spBoltHit(P.x, P.y, 1.5, 6); shake(4); flash(.05, '200,215,255'); return; }
      hit.add(m); n++; const ddx = cur.x - m.x, ddy = cur.y - m.y, l = Math.hypot(ddx, ddy) || 1; let nx = m.x + ddx / l * .6, ny = m.y + ddy / l * .6; if (solidAt(nx, ny)) { nx = m.x; ny = m.y; }
      if (F) F.ghosts.push({ x: P.x, y: P.y, fdx: P.fdx, fdy: P.fdy, t0: time });
      realBolt([cur.x, cur.y, 30], [m.x, m.y, m.def.h * .5], { dur: .3, w: 1.15 }); P.x = nx; P.y = ny; setFace(m.x - nx, m.y - ny);
      dmgMonster(m, P.power * 1.7, { color: '#ffe680' }); applyO(m, { stun: .5 }); spBoltHit(m.x, m.y, 1, m.def.h * .5);
      cur = { x: nx, y: ny }; shake(2.5); later(.075, hop); };
    hop(); });
}
function spBoltHit(x, y, s = 1, z = 20) {   // where lightning lands: white flash, blue light on the ground, sparks, a scorch and a wisp of smoke
  for (let j = 0; j < 12 * s; j++) { const an = rnd() * TAU, sp = 2 + rnd() * 4; particle({ x, y, z, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 30 + rnd() * 90, grav: 300, life: .25 + rnd() * .3, size: 1.3 + rnd() * 1.4, color: rnd() < .55 ? '#ffffff' : '#bcd0ff', glow: true, streak: true }); }
  spxAdd({ x, y, z, dur: .35, td: (c, q) => { const k = q.t / q.dur, X = sX(q.x, q.y), Y = sY(q.x, q.y) - q.z; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 30 * s * (1 + k * .6), '150,175,255', .45 * (1 - k)); rgGlow(c, X, Y, 9 * s, '255,255,255', .9 * (1 - k)); },
    gd: (c, q) => { const k = q.t / q.dur, X = sX(q.x, q.y), Y = sY(q.x, q.y); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); rgGlow(c, 0, 0, 60 * s, '140,165,255', .32 * (1 - k)); c.restore(); } });
  const X = sX(x, y), Y = sY(x, y) - z; for (let j = 0; j < 2; j++) sps({ kind: 'smoke', col: '120,124,138', X: X + (rnd() - .5) * 10, Y, vx: (rnd() - .5) * 14, vy: -22 - rnd() * 16, drag: .6, size: 14, grow: 2.2, life: .9, a: .26, fin: .2 });
  mgScorch(x, y, .35 * s, 2);
}
function spTwDraw(c, F, X, Y, k, sc, dt, al = 1) {   // a dust tornado: funnel, orbiting dust, air bands and debris
  if (!F.D) { F.D = []; for (let i = 0; i < 110; i++) F.D.push({ th: rnd() * TAU, h: rnd(), w: 5 + rnd() * 4, vv: (rnd() * 3) | 0, col: ['168,156,134', '204,198,184', '140,128,108', '228,228,222'][i % 4], sz: .9 + rnd() * .6 });
    F.B = []; for (let i = 0; i < 14; i++) F.B.push({ th: rnd() * TAU, h: rnd(), w: 8 + rnd() * 5, leaf: rnd() < .5 }); }
  const R = h => (8 + 56 * Math.pow(h, 1.5)) * sc, sway = h => Math.sin(time * 3.2 + h * 2.5 + (F.ph || 0)) * 10 * h * sc, H = 150 * k * sc;
  c.save(); c.translate(X, Y); c.scale(1, .5); const sh = c.createRadialGradient(0, 0, 0, 0, 0, 52 * sc); sh.addColorStop(0, `rgba(60,50,36,${.32 * al})`); sh.addColorStop(1, 'rgba(60,50,36,0)'); c.fillStyle = sh; c.beginPath(); c.arc(0, 0, 52 * sc, 0, TAU); c.fill(); c.restore();
  for (const p of F.D) { p.th += dt * p.w; p.h += dt * .55; if (p.h > 1) p.h -= 1; }
  for (const p of F.B) { p.th += dt * p.w; p.h += dt * .8; if (p.h > 1) p.h -= 1; }
  const base = c.getTransform(), dust = back => { for (const p of F.D) { const sn = Math.sin(p.th); if ((sn < 0) !== back) continue; const r = R(p.h), px = X + Math.cos(p.th) * r + sway(p.h), py = Y - p.h * H + sn * r * .3, sz = (30 + p.h * 46) * p.sz * sc;
      c.setTransform(base); c.translate(px, py); c.rotate(p.th); c.globalAlpha = al * (back ? .42 : .62) * Math.min(1, p.h * 6) * Math.min(1, (1 - p.h) * 4); c.drawImage(spTex('smoke', p.col, p.vv), -sz / 2, -sz / 2, sz, sz * .7); } c.setTransform(base); };
  c.globalAlpha = al; { const g = c.createLinearGradient(0, Y, 0, Y - H); g.addColorStop(0, 'rgba(120,108,88,.5)'); g.addColorStop(.5, 'rgba(170,162,145,.3)'); g.addColorStop(1, 'rgba(225,226,220,.12)'); c.fillStyle = g; c.beginPath();
    for (let i = 0; i <= 12; i++) { const h = i / 12; c.lineTo(X + sway(h) - R(h) * .8, Y - h * H); } for (let i = 12; i >= 0; i--) { const h = i / 12; c.lineTo(X + sway(h) + R(h) * .8, Y - h * H); } c.closePath(); c.fill();
  }
  dust(true);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = al;
  for (const p of F.B) { const r = R(p.h) * 1.05, px = X + Math.cos(p.th) * r + sway(p.h), py = Y - p.h * H + Math.sin(p.th) * r * .3; c.fillStyle = p.leaf ? '#6f9a48' : '#5b4c3a'; c.save(); c.translate(px, py); c.rotate(p.th * 2); c.beginPath(); p.leaf ? c.ellipse(0, 0, 3.2, 1.5, 0, 0, TAU) : c.rect(-1.2, -1.2, 2.4, 2.4); c.fill(); c.restore(); }
  dust(false); c.globalAlpha = 1;
}
// a free-standing twister at a spot (the wind spirit's 회오리 and 천공 폭풍)
function spTwister(x, y, o = {}) {
  const sc = o.sc || .7, dur = o.dur || 1;
  spxAdd({ x, y, dur, F: { ph: rnd() * 9 }, upd: (q, dt) => { if (rnd() < dt * 10) { const X = sX(q.x, q.y), Y = sY(q.x, q.y); sps({ kind: 'smoke', col: rnd() < .5 ? '172,160,138' : '200,193,178', gnd: 1, X: X + (rnd() - .5) * 40 * sc, Y: Y + (rnd() - .5) * 14 * sc, vx: (rnd() - .5) * 70, vy: (rnd() - .5) * 30, drag: 2, size: 26 * sc, grow: 1.8, life: .8, a: .2, fin: .12 }); } },
    td: (c, q) => { const dt = Math.min(.05, time - (q.last || time)); q.last = time; const k = Math.min(1, q.t / .15), al = Math.min(1, (q.dur - q.t) / .25); spTwDraw(c, q.F, sX(q.x, q.y), sY(q.x, q.y), k, sc, dt, al); } });
}
function spFormDraw(c) {   // what she is while she is wind or lightning
  const F = P.spForm, X = sX(P.x, P.y), Y = sY(P.x, P.y), dt = Math.min(.05, time - (F.last || time)); F.last = time;
  if (F.k === 'wind') { spTwDraw(c, F, X, Y, clamp((time - F.t0) / .14, 0, 1), 1, dt);
    if (rnd() < .8) sps({ kind: 'smoke', col: rnd() < .5 ? '172,160,138' : '200,193,178', gnd: 1, X: X + (rnd() - .5) * 30, Y: Y + (rnd() - .5) * 10, vx: (rnd() - .5) * 60, vy: (rnd() - .5) * 26, drag: 2, size: 22 + rnd() * 10, grow: 2.3, life: .8 + rnd() * .4, a: .3, fin: .12 }); }
  else { const fl = .8 + .2 * Math.sin(time * 50), cy = Y - 30;
    c.globalCompositeOperation = 'lighter'; c.save(); c.translate(X, Y); c.scale(1, .5); rgGlow(c, 0, 0, 50, '150,175,255', .35); c.restore();
    rgGlow(c, X, cy, 34 * fl, '120,150,255', .5); rgGlow(c, X, cy, 14, '210,225,255', .85); rgGlow(c, X, cy, 6, '255,255,255', 1);
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let n = 0; n < 5; n++) { const an = rnd() * TAU, L = 16 + rnd() * 24; let px = X, py = cy; const pts = [[px, py]]; for (let q = 1; q <= 4; q++) { const f = q / 4, aa = an + (rnd() - .5) * .9; pts.push([X + Math.cos(aa) * L * f, cy + Math.sin(aa) * L * f * .9]); }
      for (const [w, col] of [[4, 'rgba(150,170,255,.35)'], [1.3, 'rgba(255,255,255,.95)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } }
    c.globalCompositeOperation = 'source-over'; }
}

/* ----- skills ----- */
function spFireBolts(a, lv) { later(.12, () => { for (const [dx, dy] of dirs(a, 3, .15)) shot(dx, dy, { dmg: P.power * 1.6, color: '#ffb070', kind: 'orb', spd: 14, life: .75, burn: P.power * .3 }); mgEmbers(P.x + a.dx * .5, P.y + a.dy * .5, 36, '255,150,60', 10, 2.4, 50); });
  later(.36, () => { for (const [dx, dy] of dirs(a, 2, .3)) shot(dx, dy, { dmg: P.power * 1.2, color: '#ffc890', kind: 'orb', spd: 15, life: .7, burn: P.power * .2 }); }); }
function spFlameWave(a, lv) {
  const dx = a.dx, dy = a.dy, x0 = P.x, y0 = P.y; let hitN = 0;
  for (let k = 0; k < 7; k++) later(.28 + k * .07, () => {
    const d = .9 + k * .85, x = x0 + dx * d, y = y0 + dy * d; if (solidAt(x, y)) return;
    spAoe(x, y, 1, 1.3, { burn: P.power * .35, color: '#ffb070' }); fx('fx_flame', x, y, { z: 6, size: 120 + k * 8 });
    mgEmbers(x, y, 8, '255,140,50', 6, 2, 70); if (k % 2 === 0) mgScorch(x, y, .7, 3); if (!hitN++) shake(3);
  });
}
function spIfrit(a, lv) {
  const [x, y] = [a.x, a.y];
  effects.push({ type: 'mark', x, y, r: 3, t: 0, dur: 1 });
  for (let i = 0; i < 18; i++) later(i * .025, () => particle({ x: x - 2.2 + rnd() * .5, y: y - 2.2 + rnd() * .5, z: 300 - i * 6, vx: 3.4, vy: 3.4, vz: -480, grav: 0, life: .5, size: 12 - i * .4, color: i < 6 ? '#fff2c0' : '#ff9a40', glow: true }));
  later(.95, () => {
    spAoe(x, y, 3, 4.2, { burn: P.power * .8, stun: .6, color: '#ffb070' }); fx('fx_explosion', x, y, { z: 20, size: 340 });
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6; fx('fx_flame', x + Math.cos(an) * 1.7, y + Math.sin(an) * 1.7, { z: 8, size: 150 }); }
    effects.push({ type: 'rwave', x, y, r0: .3, r1: 3.4, w: 16, t: 0, dur: .5, rgb: '255,150,70', core: '255,240,200' });
    mgScorch(x, y, 2.6, 6); mgEmbers(x, y, 10, '255,140,50', 30, 4, 140); shake(9); flash(.18, '255,150,70');
    const f = spOf('fire'); if (f) { const t = nearestMon(x, y, 4); if (t) later(.2, () => spiritUlt(f, t, 1.3)); }
  });
}
function spWaterLance(a, lv) {
  later(.2, () => {
    const hit = spLineMons(P.x, P.y, a.dx, a.dy, 7.5, .6); lineHit(P.x, P.y, a.dx, a.dy, 7.5, .6, 2.3, { color: '#9fd8ff', chill: 3 }); hit.forEach(m => spIce(m, 2));
    spIceSpear(P.x, P.y, a.dx, a.dy, 7.5); hit.forEach(m => realIce(m.x, m.y, { size: 70 }));
    shake(3);
  });
}
function spWaterPrison(a, lv) {
  const x = a.x, y = a.y;
  later(.3, () => {
    const ms = spNear(x, y, 1.9); spAoe(x, y, 1.9, 1.3, { chill: 3, color: '#9fd8ff' }); ms.forEach(m => spFreeze(m, 2.4)); fx('fx_ice', x, y, { z: 18, size: 200 });
    pfx({ x, y, dur: 2.2, ground: 1, draw: (c, e) => { const k = e.t / e.dur, X = isoX(e.x, e.y), Y = isoY(e.x, e.y), al = k < .1 ? k / .1 : 1 - Math.max(0, k - .8) / .2;
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(140,210,255,${.5 * al})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 120 - i * 18 + Math.sin(time * 4 + i) * 5, 60 - i * 9, 0, 0, TAU); c.stroke(); }
      rgGlow(c, X, Y - 30, 90, '120,200,255', .25 * al); } });
    for (const m of monsters) if (m.alive && dxy(x, y, m.x, m.y) < 2.2) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; particle({ x: m.x + Math.cos(an) * .5, y: m.y + Math.sin(an) * .5, z: 4, vx: 0, vy: 0, vz: 40 + rnd() * 30, grav: 0, life: .6, size: 4, color: '#bfe8ff', glow: true }); }
    shake(4);
  });
}
function spTide(a, lv) {
  later(.36, () => { healP(.06); fx('fx_heal', P.x, P.y, { z: 24, size: 120 }); });
  for (let w = 0; w < 3; w++) later(.38 + w * .17, () => {
    const d = 1.4 + w * 1.4, x = P.x + a.dx * d, y = P.y + a.dy * d;
    const ms = spNear(x, y, 1.5 + w * .25); spAoe(x, y, 1.5 + w * .25, 1, { knock: 4, kx: P.x, ky: P.y, chill: 2, color: '#9fd8ff' }); ms.forEach(m => spIce(m, 1));
    effects.push({ type: 'rwave', x, y, r0: .3, r1: 1.6 + w * .3, w: 12, t: 0, dur: .4, rgb: '120,200,255', core: '230,250,255' });
    fx('fx_ice', x, y, { z: 10, size: 120 + w * 30 }); sonic(P.x, P.y, Math.atan2(a.dy, a.dx), 'rgba(140,210,255,.9)', { half: .6, r1: d + 1.2, n: 2, dur: .4 }); shake(3);
  });
}
function spWindBlades(a, lv) { for (const [t, n0] of [[.12, 0], [.36, 1]]) later(t, () => { const base = Math.atan2(a.dy, a.dx);
  for (let k = 0; k < 5; k++) { const an = base + (k - 2 + n0 * .5 - .25) * .3, dx = Math.cos(an), dy = Math.sin(an); lineHit(P.x, P.y, dx, dy, 5.5, .5, 1.1, { color: '#b8ffd0' }); spAirBlade(P.x, P.y, dx, dy, 5.5); }
  shake(2); }); }
function spTornado(a, lv) {
  const x0 = a.x, y0 = a.y, dx = a.dx, dy = a.dy;
  later(.4, () => {
    const e = spxAdd({ x: x0, y: y0, dur: 3.2, tick: 0, F: { ph: rnd() * 9 },
      upd: (e, dt) => { const nx = e.x + dx * dt * .9, ny = e.y + dy * dt * .9; if (!solidAt(nx, ny)) { e.x = nx; e.y = ny; }
        for (const m of monsters) if (m.alive && !m.def.boss && dxy(e.x, e.y, m.x, m.y) < 2.4) { m.x += (e.x - m.x) * Math.min(1, dt * 2.2); m.y += (e.y - m.y) * Math.min(1, dt * 2.2); }
        e.tick -= dt; if (e.tick <= 0) { e.tick = .25; spAoe(e.x, e.y, 1.4, .5, { color: '#b8ffd0' }); }
        if (rnd() < dt * 14) { const X = sX(e.x, e.y), Y = sY(e.x, e.y); sps({ kind: 'smoke', col: rnd() < .5 ? '172,160,138' : '200,193,178', gnd: 1, X: X + (rnd() - .5) * 50, Y: Y + (rnd() - .5) * 18, vx: (rnd() - .5) * 80, vy: (rnd() - .5) * 34, drag: 2, size: 26, grow: 1.9, life: .9, a: .22, fin: .12 }); } },
      td: (c, e) => { const dt = Math.min(.05, time - (e.last || time)); e.last = time; const k = Math.min(1, e.t / .25), al = Math.min(1, (e.dur - e.t) / .4); spTwDraw(c, e.F, sX(e.x, e.y), sY(e.x, e.y), k, .95, dt, al); } });
    spSnd(() => noiz(.6, .14, 'bandpass', 300, 1400, 0, 1.4));
  });
}

function spGale(a, lv) {
  const [bx, by] = landingPoint(a); if (Math.hypot(bx - P.x, by - P.y) < .8) return noTarget();
  const d = Math.hypot(bx - P.x, by - P.y), T = .3; setFace(bx - P.x, by - P.y);
  startDash({ dx: (bx - P.x) / d, dy: (by - P.y) / d }, T, d / T, 1.2, 3, ['#b8ffd0', '#eafff2']); P.btFastT = time + .5;
  if (P.dash) P.dash.end = () => { spAoe(P.x, P.y, 1.6, 1, { knock: 3, color: '#b8ffd0' }); spiralFx(P.x, P.y, '170,255,200', 1.4); ring(P.x, P.y, 1.6, 'rgba(180,255,210,.9)', .3, 3); };
  for (let i = 0; i < 10; i++) mgPuff({ x: P.x, y: P.y, z: 4, vx: (rnd() - .5) * 2, vy: (rnd() - .5) * 2, vz: 10, life: .6, size: 10, grow: 1.6, col: '200,240,215', a: .3 });
  spSnd(() => noiz(.3, .2, 'bandpass', 600, 3000, 0, 1.2));
}
function spChain(a, lv) {
  const t0 = spTarget(7.5); if (!t0) return noTarget(); setFace(t0.x - P.x, t0.y - P.y);
  later(.24, () => { if (!P.alive) return; const hit = new Set(), [hx, hy] = [P.x + P.fdx * .4, P.y + P.fdy * .4], pts = [{ x: hx, y: hy, z: 36 }]; let c = t0.alive ? t0 : nearestMon(P.x, P.y, 7.5);
    for (let i = 0; i < 6 && c; i++) { hit.add(c); pts.push({ x: c.x, y: c.y, z: c.def.h * .5 }); dmgMonster(c, P.power * 1.5, { color: '#ffe680' }); applyO(c, { stun: .35 }); for (let j = 0; j < 6; j++) { const an = rnd() * TAU; particle({ x: c.x, y: c.y, z: c.def.h * .5, vx: Math.cos(an) * 3, vy: Math.sin(an) * 3, vz: 30 + rnd() * 50, grav: 200, life: .3, size: 1.6, color: '#ffffff', glow: true, streak: true }); } c = nearestMon(c.x, c.y, 3.6, hit); }
    for (let i = 1; i < pts.length; i++) realBolt([pts[i - 1].x, pts[i - 1].y, pts[i - 1].z], [pts[i].x, pts[i].y, pts[i].z], { dur: .3 }); flash(.06, '255,230,110'); shake(3); });
}
function spLightning(a, lv) {
  const x = a.x, y = a.y; effects.push({ type: 'mark', x, y, r: 2.6, t: 0, dur: .5 });
  for (let i = 0; i < 7; i++) later(.38 + i * .13, () => {
    const t = monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < 2.8); const m = t.length ? t[Math.floor(rnd() * t.length)] : null;
    const px = m ? m.x : x + (rnd() - .5) * 3.6, py = m ? m.y : y + (rnd() - .5) * 3.6;
    spAoe(px, py, .95, 1.6, { stun: .5, color: '#ffe680' }); fx('fx_lightning', px, py, { z: 10, size: 170 });
        mgScorch(px, py, .45, 2); flash(.05, '255,230,110'); shake(3);
  });
}
function spThunderGod(a, lv) {
  later(.4, () => { flash(.2, '255,230,110'); shake(7); fx('fx_nova', P.x, P.y, { z: 30, size: 260 }); const s = spOf('thunder'); if (s) { const t = spTarget(8); if (t) spiritUlt(s, t, 1.3); } });
  const n = 22; for (let i = 0; i < n; i++) later(.5 + i * .17, () => {
    if (!P.alive) return; const ts = monsters.filter(m => m.alive && dxy(P.x, P.y, m.x, m.y) < 5.5); if (!ts.length && i % 3) return;
    const m = ts.length ? ts[Math.floor(rnd() * ts.length)] : null, px = m ? m.x : P.x + (rnd() - .5) * 8, py = m ? m.y : P.y + (rnd() - .5) * 8;
    spAoe(px, py, 1.05, 1.4, { stun: .4, color: '#ffe680' }); fx('fx_lightning', px, py, { z: 10, size: 160 });
if (i % 4 === 0) flash(.05, '255,230,110');
  });
}
function spBond(a, lv) {
  const sp = spiritAllies(); for (const s of sp) { s.buffT = Math.max(s.buffT || 0, 8); s.cd = 0; fx('fx_nova', s.x, s.y, { z: 30, size: 90, quiet: true }); }
  P.spBond = time + 15; const g = Math.round(P.maxmp * .1); P.mp = Math.min(P.maxmp, P.mp + g); floater(P.x, P.y, `+${g} MP`, '#8fb6e6', 14, 96);
  floater(P.x, P.y, '정령 교감', '#c8e0ff', 16, 80); fx('fx_heal', P.x, P.y, { z: 30, size: 140 }); ring(P.x, P.y, 1.3, 'rgba(200,225,255,.85)', .4, 3);
}
function spManaReturn(a, lv) {
  later(.3, () => { const g = Math.round(P.maxmp * .25); P.mp = Math.min(P.maxmp, P.mp + g); floater(P.x, P.y, `+${g} MP`, '#8fb6e6', 15, 96);
    P.spMana = { until: time + 8, next: time + 1 }; ring(P.x, P.y, 1.4, 'rgba(140,180,255,.9)', .45, 4); fx('fx_holy', P.x, P.y, { z: 20, size: 150 });
    for (let i = 0; i < 24; i++) { const an = rnd() * TAU, r = 2 + rnd(); particle({ x: P.x + Math.cos(an) * r, y: P.y + Math.sin(an) * r, z: 8, vx: -Math.cos(an) * r * 2, vy: -Math.sin(an) * r * 2, vz: 30, grav: 0, life: .5, size: 4, color: '#a8c8ff', glow: true }); } });
}
function spSummonK(kind) { return function (a, lv) { later(.45, () => { if (P.alive && SPMR.on()) summon(kind); }); }; }

/* ----- 정령왕 소환: the four spirits fly together into the Spirit King for 20 s, who uses each element's power in turn ----- */
function spKing(a, lv) {
  const sp = SP_EL.map(spOf); if (sp.some(s => !s)) { floater(P.x, P.y, '불·물·바람·번개 정령이 모두 곁에 있어야 해요', '#ffb070', 13, 84); return false; }
  const amul = SPI_K * SPI_DMG[3] * .8 * (1 + (P.skillP || 0)) * (1 + .04 * (lv - 1));
  a8Want('ally_spking_'); P.spKing = { t0: time, merge: time + 1.1, until: time + 1.1 + 20, x: P.x - P.fdx, y: P.y - P.fdy, n: 0, next: time + 1.6, aura: time + 1.6, amul, from: sp.map(s => [s.x, s.y]) };
  floater(P.x, P.y, '정령왕 소환', '#fff0b0', 18, 110); sfx('transform');
  later(1.1, () => { if (!P.spKing) return; flash(.3, '255,245,210'); shake(8); fx('fx_levelup', P.spKing.x, P.spKing.y, { z: 60, size: 220 }); fx('fx_holy', P.spKing.x, P.spKing.y, { z: 40, size: 240 });
    effects.push({ type: 'rwave', x: P.spKing.x, y: P.spKing.y, r0: .3, r1: 3.4, w: 16, t: 0, dur: .6, rgb: '255,240,200', core: '255,255,255' }); toast('네 정령이 하나로 합쳐져 정령왕이 강림했습니다 (20초)', 'gold'); });
}
function spKingTick(dt) {
  const K = P.spKing; if (!K) return;
  if (!P.alive || !SPMR.on()) { P.spKing = null; return; }
  const tx = P.x - P.fdx * 1.1, ty = P.y - P.fdy * 1.1; K.x += (tx - K.x) * Math.min(1, dt * 3); K.y += (ty - K.y) * Math.min(1, dt * 3);
  if (time < K.merge) {   // the spirits fly in
    const f = (time - K.t0) / (K.merge - K.t0);
    SP_EL.forEach((k, i) => { const s = spOf(k); if (!s) return; s.x += (K.x - s.x) * Math.min(1, dt * (2 + f * 6)); s.y += (K.y - s.y) * Math.min(1, dt * (2 + f * 6)); s.cd = 1;
      if (rnd() < .6) particle({ x: s.x, y: s.y, z: 40 + f * 30, vx: 0, vy: 0, vz: 30, grav: 0, life: .4, size: 5, color: `rgb(${SPI_RGB[k]})`, glow: true }); });
    return;
  }
  if (time >= K.until) {   // the King splits back into the four spirits
    P.spKing = null; flash(.15, '255,245,210'); fx('fx_nova', K.x, K.y, { z: 50, size: 200 });
    SP_EL.forEach((k, i) => { const an = i * TAU / 4; for (let j = 0; j < 8; j++) particle({ x: K.x, y: K.y, z: 70, vx: Math.cos(an) * 4 + (rnd() - .5), vy: Math.sin(an) * 4 + (rnd() - .5), vz: 20, grav: 0, life: .5, size: 6, color: `rgb(${SPI_RGB[k]})`, glow: true }); });
    toast('정령왕이 다시 네 정령으로 나뉘었습니다'); return;
  }
  if (time >= K.aura) { K.aura = time + .6; const fk = { kind: 'fire', amul: K.amul * .35, x: K.x, y: K.y, buffT: 0, dead: false }; spiStrike(fk, K.x, K.y, 2.4, .6, { color: '#fff0b0' }); }
  if (time >= K.next) {
    const t = nearestMon(K.x, K.y, 8.5); if (!t) { K.next = time + .3; return; }
    const k = SP_EL[K.n++ % 4], fk = { kind: k, amul: K.amul, x: K.x, y: K.y, buffT: 0, dead: false, actT: 0 }; K.cast = { k, t: time }; K.swing = time;
    const dx = t.x - K.x, dy = t.y - K.y, l = Math.hypot(dx, dy) || 1; K.fdx = dx / l; K.fdy = dy / l;
    later(.46, () => { if (!P.spKing || !t.alive) return; effects.push({ type: 'bolt', pts: [{ x: K.x, y: K.y, z: 110 }, { x: (K.x + t.x) / 2, y: (K.y + t.y) / 2, z: 130 }, { x: t.x, y: t.y, z: t.def.h * .5 }], t: 0, dur: .2 });
      sonic(K.x, K.y, Math.atan2(dy, dx), 'rgba(255,244,215,.95)', { half: .55, r1: Math.min(6, l + .5), n: 2, dur: .35 }); spiritUlt(fk, t, 1.1); });
    K.next = time + 1.6;
  }
}
// the Spirit King: a war god of light in light armour, holding a longsword of light, his legs a cloud (3D sheets, posed and rendered from its model)
function spKingDraw(c, e) {
  const K = P && P.spKing; if (!K || time < K.merge - .25) return;
  const X = isoX(K.x, K.y), Y = isoY(K.x, K.y), k0 = clamp((time - K.merge + .25) / .5, 0, 1), kEnd = clamp((K.until - time) / .5, 0, 1), al = k0 * kEnd, hov = 26 + Math.sin(time * 1.8) * 5, cy = Y - hov - 60;
  c.save(); c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(255,240,200,${.45 * al})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 70, 30, 0, 0, TAU); c.stroke();
  for (let i = 0; i < 4; i++) { const an = time * .8 + i * TAU / 4; c.strokeStyle = `rgba(${SPI_RGB[SP_EL[i]]},${.5 * al})`; c.beginPath(); c.ellipse(X, Y, 58, 24, 0, an, an + 1.1); c.stroke(); }
  rgGlow(c, X, Y, 80, '255,235,190', .22 * al); rgGlow(c, X, cy, 95, '255,236,190', .28 * al);
  c.restore();
  // the body
  const sw = K.swing != null ? (time - K.swing) / .88 : 9, atk = sw >= 0 && sw < 1, base = 'ally_spking';
  const fdx = K.fdx ?? P.fdx, fdy = K.fdy ?? P.fdy, sdx = fdx - fdy, sdy = (fdx + fdy) * .5;
  c.save(); c.globalAlpha *= al;
  const ok = drawA8(c, base, atk ? 'atk' : 'move', atk ? sw * 16 : time * 1000 / 90, X, Y - hov, sdx, sdy, { scale: 1 });
  if (ok) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * (.12 + .06 * Math.sin(time * 4)); drawA8(c, base, atk ? 'atk' : 'move', atk ? sw * 16 : time * 1000 / 90, X, Y - hov, sdx, sdy, { scale: 1 }); }
  c.restore();
  if (!ok) a8Want(base + '_');
  // the four element cores circling him
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const an = time * 2.2 + i * TAU / 4, ox = Math.cos(an) * 46, oy = Math.sin(an) * 17, rgb = SPI_RGB[SP_EL[i]], hot = K.cast && K.cast.k === SP_EL[i] && time - K.cast.t < .6 ? 1.6 : 1, yy = cy + oy + (oy < 0 ? -6 : 6);
    for (let j = 1; j < 6; j++) { const a2 = an - j * .12; rgGlow(c, X + Math.cos(a2) * 46, cy + Math.sin(a2) * 17, 6 - j * .8, rgb, (.5 - j * .08) * al); }
    rgGlow(c, X + ox, yy, 12 * hot, rgb, .75 * al); rgGlow(c, X + ox, yy, 4, '255,255,255', .9 * al); }
  // the sword's light trail during the cut
  if (atk && sw > .4 && sw < .7) { const q = (sw - .4) / .3, fl = sdx < 0 ? -1 : 1; c.strokeStyle = `rgba(255,246,220,${(1 - q) * .8 * al})`; c.lineWidth = 7 * (1 - q) + 2; c.beginPath(); c.ellipse(X - fl * 10, cy + 10, 85, 34, 0, fl > 0 ? Math.PI * .85 : -Math.PI * .15 - .9, (fl > 0 ? Math.PI * .85 : -Math.PI * .15 - .9) + 1.6 * (.4 + q)); c.stroke(); }
  c.restore();
}
// the spirits keep to a loose arc behind her instead of crowding over her; they still shoot from there
function spForm(dt) {
  if (!SPMR.on() || !P.alive || (P.spKing && time < P.spKing.until)) return;
  const sp = SP_EL.map(spOf).filter(Boolean), n = sp.length; if (!n) return;
  const f = Math.atan2(P.fdy, P.fdx); P.spFa = P.spFa == null ? f : P.spFa + angDiff(f, P.spFa) * Math.min(1, dt * 2);
  sp.forEach((a, i) => { const an = P.spFa + Math.PI + (i - (n - 1) / 2) * .62, r = 1.55 + (i % 2) * .35, tx = P.x + Math.cos(an) * r, ty = P.y + Math.sin(an) * r;
    if (solidAt(tx, ty)) return; const k = Math.min(1, dt * 3.2); a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; });
}
/* ----- the per-frame tick: the King, mana return, spirit hits giving mana during 정령 교감 ----- */
function spTick(dt) {
  if (!P) return;
  if (P.spMana && time < P.spMana.until && time >= P.spMana.next) { P.spMana.next = time + 1; const g = Math.round(P.maxmp * .03); P.mp = Math.min(P.maxmp, P.mp + g); }
  spKingTick(dt); spForm(dt); spIceTick();
  if (P.spForm && P.spForm.k === 'wind' && P.dash) { P.dash.tick = (P.dash.tick || 0) - dt; if (P.dash.tick <= 0) { P.dash.tick = .1; for (const m of monsters) if (m.alive && dxy(P.x, P.y, m.x, m.y) < 1.5 + m.def.r * .5) { const p0 = SKM; SKM = P.dash.m || 1; try { dmgMonster(m, P.power * .6, { color: '#b8ffd0' }); } finally { SKM = p0; } if (!m.def.boss) { m.x += (P.x - m.x) * .35; m.y += (P.y - m.y) * .35; } } } }
  if (SPMR.on() && (!SP_MGR || !SKFX.includes(SP_MGR))) SP_MGR = pfx({ x: P.x, y: P.y, dur: 1e9, mgr: 1, draw: (c, e) => { spKingDraw(c, e); }, top: c => { spIceDraw(c); spOrbDraw(c); } });
  if (SP_MGR) { const K = P.spKing; SP_MGR.x = K ? K.x : P.x; SP_MGR.y = K ? K.y : P.y; }
}

/* ----- the tree ----- */
function spiritRework() {
  const C = CLASSES.tamer, F = C.forms[1], S = F.s, old = S.slice(), OI = {}; for (let i = 0; i < 24; i++) OI[i] = ICONS[`tamer:1:${i}`];
  const by = i => Object.assign({}, old[i] || {});
  const M = (act, x) => Object.assign({ spMo: act }, x || {});
  const st = k => SPI_NAME[k].join(' → ');
  try { SPI_NAME.water[3] = '심해의 왕비'; SPI_BURST.water = '빙결 감옥'; } catch (_) { }
  try { SPI_IDX.fire = 0; SPI_IDX.water = 4; SPI_IDX.wind = 8; SPI_IDX.thunder = 12; SPI_LV[0] = 1; SPI_LV[1] = 4; SPI_LV[2] = 7; SPI_LV[3] = 10; SPI_MAX = 4; } catch (e) { console.warn('spirit consts', e); }
  const EL = { fire: ['화염탄', '추가 화염탄', '3번째 공격마다 화염 폭발', '7초마다 업화 운석'], water: ['물방울과 회복', '추가 물방울', '3번째 공격마다 물의 감옥(기절)', '7초마다 심해의 해일(회복+범위)'], wind: ['칼바람', '추가 칼바람', '3번째 공격마다 회오리', '7초마다 천공 폭풍'], thunder: ['번개탄', '추가 번개탄', '3번째 공격마다 연쇄 번개', '7초마다 천둥 심판(적 6명 낙뢰·기절)'] };
  const sumD = k => `${SPI_NAME[k][0]}이 정령사 곁에 늘 머물며 스스로 싸움 (쓰러지지 않음). 스킬 레벨 1·4·7·10에서 ${st(k)}(으)로 진화 · 1단계 ${EL[k][0]}, 2단계 ${EL[k][1]}, 3단계 ${EL[k][2]}, 4단계 ${EL[k][3]} · 쓰면 10초 동안 각성해 ${SPI_ULT[k]}을(를) 씀`;
  const D = [
    // ① 불
    M('summon', { name: '불의 정령', g: '火', mp: 20, cd: 14, spSum: 1, fn: spSummonK('fire'), desc: sumD('fire') }),
    M('summon', { name: '폭염의 검', g: '劍', mp: 16, cd: 6, rng: 4, fn: spBlazeSword, desc: '불의 정령을 불러내 거대한 불꽃의 검으로 바꾸어, 앞쪽 4칸을 크게 베어 280% 피해·큰 화상·밀쳐내기. 벤 자리에 불길이 솟고 땅이 그을림' }),
    M('ground', { name: '불꽃 파도', g: '波', mp: 18, cd: 8, rng: 6, fn: spFlameWave, desc: '땅을 짚어 앞쪽 6칸으로 불길이 번져 나가며 일곱 번 각 130% 피해와 화상, 그을린 땅' }),
    M('sky', { name: '이프리트 강림', g: '降', mp: 40, cd: 28, rng: 7, fn: spIfrit, desc: '하늘에서 이프리트의 불덩이가 떨어져 반경 3칸 420% 피해·0.6초 기절·큰 화상. 불의 정령이 곁에 있으면 업화 운석도 함께 떨어짐' }),
    // ② 물
    M('summon', { name: '물의 정령', g: '水', mp: 20, cd: 16, spSum: 1, fn: spSummonK('water'), desc: sumD('water') + ' · 3초마다 정령사의 생명력을 회복 · 물의 정령의 공격은 냉기를 쌓아 적을 빙결시킴' }),
    M('nova', { name: '얼음 화살', g: '矢', mp: 16, cd: 6, rng: 9, fn: spIceVolley, desc: '물의 정령을 불러내 얼음 화살 아홉 발로 흩뿌려, 앞쪽 9칸 안의 적들에게 날아가 각 125% 피해와 냉기 한 겹 · 냉기가 세 겹 쌓이면 빙결(1.8초 꽁꽁 얼고 받는 피해 25% 증가, 풀릴 때 얼음이 터짐)' }),
    M('ground', Object.assign(by(17), { name: '빙결 감옥', g: '凍', mp: 16, cd: 9, rng: 6, fn: spWaterPrison, desc: '조준 지점의 적들을 얼음 감옥에 가둬 130% 피해와 2.4초 빙결 (보스는 짧게) · 얼어 있는 적은 받는 피해 25% 증가, 풀릴 때 얼음이 터짐' })),
    M('clap', { name: '해일', g: '濤', mp: 24, cd: 12, rng: 5, fn: spTide, desc: '손뼉을 쳐 앞으로 차가운 물결 세 겹을 밀어 보내 각 100% 피해·밀쳐내기·냉기 한 겹, 생명력 6% 회복' }),
    // ③ 바람
    M('summon', { name: '바람의 정령', g: '風', mp: 20, cd: 14, spSum: 1, fn: spSummonK('wind'), desc: sumD('wind') }),
    M('nova', { name: '바람 칼날', g: '刃', mp: 16, cd: 7, rng: 5.5, fn: spWindBlades, desc: '두 손으로 바람 칼날 다섯 갈래를 두 번 날려 각 110% 피해' }),
    M('sky', { name: '회오리', g: '旋', mp: 22, cd: 12, rng: 6, fn: spTornado, desc: '조준 지점에 회오리를 일으켜 3초 동안 천천히 나아가며 주변 적을 빨아들이고 0.25초마다 50% 피해 (보스는 끌려가지 않음)' }),
    { name: '바람의 이동', g: '疾', mp: 12, cd: 7, rng: 6.5, spMo: '', noEcho: 1, fn: spWindForm, desc: '바람의 정령과 하나가 되어 몸이 회오리로 변해 앞으로 최대 6.5칸 휩쓸고 나아가며, 길 위의 적을 끌어당겨 0.1초마다 60% 피해, 멈출 때 돌풍으로 120% · 회오리인 동안 보스의 기술을 받지 않음' },
    // ④ 번개
    M('summon', { name: '번개의 정령', g: '雷', mp: 20, cd: 9, spSum: 1, fn: spSummonK('thunder'), desc: sumD('thunder') }),
    { name: '전광석화', g: '閃', mp: 18, cd: 8, rng: 8.5, spMo: '', noEcho: 1, fn: spLightningLeap, desc: '번개의 정령이 내리친 번개가 되어, 몬스터 사이를 일곱 번까지 번쩍이며 튕겨 다니며 각 170% 피해와 0.5초 기절. 마지막 자리에서 벼락이 떨어짐 · 번개인 동안 보스의 기술을 받지 않음' },
    M('sky', { name: '낙뢰', g: '霹', mp: 22, cd: 10, rng: 7, fn: spLightning, desc: '조준 지점 주변에 벼락 일곱 줄기를 내리꽂아 각 160% 피해와 0.5초 기절' }),
    M('clap', { name: '뇌신 강림', g: '神', mp: 40, cd: 28, fn: spThunderGod, desc: '뇌신이 내려와 4초 동안 주변 5.5칸의 적에게 벼락 스물두 줄기(각 140%, 기절). 번개의 정령이 곁에 있으면 천둥 심판도 함께 · [공명 마무리] 모은 공명으로 더 강해짐' }),
    // ⑤ 토글
    by(3), by(12), by(13), by(14),
    // ⑥ 버프
    M('buff', Object.assign(by(9), { noEcho: 1 })),
    M('buff', { name: '정령 교감', g: '交', mp: 0, cd: 30, noEcho: 1, fn: spBond, desc: '정령 모두가 8초 동안 크게 강해지고(피해 60% 증가) 정신력 10% 회복 · 15초 동안 정령이 공격할 때마다 정신력 1.2% 회복' }),
    M('ground', { name: '마나 회귀', g: '歸', mp: 0, cd: 40, noEcho: 1, fn: spManaReturn, desc: '흩어진 마나를 불러모아 정신력 25% 회복, 이어서 8초 동안 매초 3% 회복' }),
    M('summon', { name: '정령왕 소환', g: '王', mp: 50, cd: 60, noEcho: 1, fn: spKing, desc: '불·물·바람·번개 정령이 모두 곁에 있을 때, 넷이 하나로 합쳐져 20초 동안 빛의 군신 정령왕이 강림. 정령왕은 빛의 장검을 휘둘러 네 원소의 필살기를 차례로 쓰고 곁의 적을 계속 태움. 끝나면 다시 네 정령으로 나뉨' })
  ];
  for (const o of D) if (o && o.desc) o.desc = o.desc.replace(/(\d+)%(?! 증가)/g, (m, n) => +n >= 50 ? Math.round(+n * SP_BAL.player) + '%' : m);   // damage figures shown after the balance change
  const OLD = [0, 16, 5, 23, 1, 4, 17, 10, 2, 18, 7, 21, 19, 22, 20, 15, 3, 12, 13, 14, 9, 6, 11, 8];
  for (let i = 0; i < 24; i++) { const o = D[i], s = S[i] || (S[i] = {}); for (const k of Object.keys(s)) delete s[k]; Object.assign(s, { cd: 0 }, o); delete s.req; delete s.pre; delete s._mo; if (OI[OLD[i]] != null) ICONS[`tamer:1:${i}`] = OI[OLD[i]]; }
  S.length = 24;
  const LINES = [['불', '#ff9a6a', [0, 1, 2, 3]], ['물', '#8cc8ff', [4, 5, 6, 7]], ['바람', '#9fe8b8', [8, 9, 10, 11]], ['번개', '#ffe070', [12, 13, 14, 15]], ['토글', '#c8b0ff', [16, 17, 18, 19]], ['버프', '#ff9ac8', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  for (const i of [3, 15, 23]) S[i].req = 10;
  SK_LINES.tamer[1] = LINES;
  try { const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.tamer[1] = o; } catch (_) { }
  try { GAUGE['tamer:1'].fin = '뇌신 강림'; } catch (_) { }
  F.basic = Object.assign({}, F.basic, { type: 'proj', range: 7, cd: .8, mult: .95, kind: 'orb', color: '#d8ecff', spd: 12 });
  CHAR_OPT.char_tamer_1 = { real: 1, sh: 13 };
  C.tag = '근접 채찍 · 피리 · 동료 둘 ⇄ 정령 넷 · 정령왕';
  C.desc = C.desc.replace(/변신하면[^]*$/, '변신하면 정령과 계약한 정령사가 되어 불·물·바람·번개의 정령 넷을 곁에 두고, 정령들은 스스로 싸우며 스킬 레벨에 따라 네 단계로 진화합니다. 정령사는 정령의 힘을 빌려 직접 원소 마법을 쓰고, 네 정령을 하나로 합쳐 정령왕을 불러냅니다.');
  // hooks
  const SM0 = skMotion; skMotion = function (sk) { if (SPMR.on() && sk) { if (sk.tog || !sk.spMo) { P.skT = 99; return; } if (!P.dash) { spMo(sk.spMo); return; } } return SM0.apply(this, arguments); };
  const BA0 = basicAttack; basicAttack = function (t) { if (SPMR.on() && t && t.alive && !(mainSkillIdx() >= 0)) return spBasic(t); return BA0.apply(this, arguments); };
  const SE0 = spiritEcho; spiritEcho = function (sk, i, a) { if (!sk || sk.spSum || sk.noEcho) return; return SPMR.on() ? spEchoNew(sk, 99, a) : SE0.call(this, sk, 99, a); };
  const SY0 = syncSpirits; syncSpirits = function () { const K = P && P.spKing; if (K && time >= K.merge) { for (const a of allies) if (!a.dead && a.perm && SPI_IDX[a.kind] != null) a.dead = true; return; } return SY0.apply(this, arguments); };
  const SA0 = spiritApply; spiritApply = function (a, st) { const r = SA0.apply(this, arguments); a.amul *= SP_BAL.spirit; return r; };   // four spirits now walk together, so each hits a little softer
  const SH0 = spiritHit; spiritHit = function (a, t) { const r = (SPMR.on() ? spHitNew : SH0).apply(this, arguments); if (a && a.kind === 'water' && t) spIce(t, 1); if (P && P.spBond > time) P.mp = Math.min(P.maxmp, P.mp + P.maxmp * .012); return r; };
  const DM0 = dmgMonster; dmgMonster = function (m, base, o) { if (SPMR.on()) { if (m && m.spFrz > time) base *= 1.25; if (!(o && o.ally)) base *= SP_BAL.player; } return DM0.call(this, m, base, o); };
  // thunder spirits: their light body hums, with small arcs jumping round them
  try { SP_RGB.thunder = '255,225,120'; } catch (_) { }
  const DAt = drawAlly; drawAlly = function (c, a) {
    const r = DAt.apply(this, arguments);
    if (a && !a.dead && a.kind === 'thunder' && a.st && A8['ally_thunder' + a.st + '_move_SE']) { try {
      const D = ALLY[a.kind], x = isoX(a.x, a.y), h = 30 + a.st * 7, y = isoY(a.x, a.y) - (D.fly || 0) - (a.z || 0) - spBob(a) - h * .55, k = .7 + .3 * Math.sin(time * 9 + a.seed);
      c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, x, y, 26 + a.st * 6, '255,230,130', .22 * k);
      if (rnd() < .55) { c.strokeStyle = `rgba(255,248,200,${.8 * k})`; c.lineWidth = 1.3; for (let n = 0; n < 1 + (a.st >> 1); n++) { const an = rnd() * TAU, r0 = 6 + rnd() * 6, r1 = 16 + a.st * 4 + rnd() * 8; c.beginPath(); let px = x + Math.cos(an) * r0, py = y + Math.sin(an) * r0 * 1.4; c.moveTo(px, py);
        for (let q = 1; q <= 4; q++) { const f = q / 4, rr = r0 + (r1 - r0) * f, aa = an + (rnd() - .5) * .7; px = x + Math.cos(aa) * rr; py = y + Math.sin(aa) * rr * 1.4; c.lineTo(px, py); } c.stroke(); } }
      c.restore(); } catch (_) { } }
    return r; };
  // the Water Queen: graceful standing breath when all is calm, both hands gathering magic when enemies are near
  const DAq = drawAlly; drawAlly = function (c, a) {
    if (a && a.kind === 'water' && a.st === 4 && A8['ally_water4_idle_SE'] && A8['ally_water4_move_SE']) {
      const calm = !nearestMon(a.x, a.y, 6.5) && (a.actT || 0) > 1.2; if (calm) { const sv = {}; for (const d of ['SE', 'NE']) { sv[d] = A8['ally_water4_move_' + d]; A8['ally_water4_move_' + d] = A8['ally_water4_idle_' + d] || sv[d]; }
        try { return DAq.apply(this, arguments); } finally { for (const d of ['SE', 'NE']) A8['ally_water4_move_' + d] = sv[d]; } } }
    return DAq.apply(this, arguments); };
  const DAh = drawAlly; drawAlly = function (c, a) {
    const H = a && a.spHide; if (!H) return DAh.apply(this, arguments);
    if (time < H.until) { a.cd = Math.max(a.cd, H.until - time); return; }
    const k = (time - H.until) / .4; if (k >= 1) { a.spHide = null; return DAh.apply(this, arguments); }
    if (!H.pop) { H.pop = 1; const X0 = a.x, Y0 = a.y; spxAdd({ dur: .45, td: (c2, q) => { const f = q.t / q.dur, X = sX(X0, Y0), Y = sY(X0, Y0) - 34; c2.globalCompositeOperation = 'lighter'; rgGlow(c2, X, Y, 16 + 40 * f, SP_RGB2[a.kind] || '255,255,255', .7 * (1 - f)); c2.strokeStyle = `rgba(255,255,255,${.6 * (1 - f)})`; c2.lineWidth = 2; c2.beginPath(); c2.ellipse(X, Y + 30, 10 + 26 * f, (10 + 26 * f) * .4, 0, 0, TAU); c2.stroke(); } }); }
    c.save(); c.globalAlpha *= k; try { return DAh.apply(this, arguments); } finally { c.restore(); } };
  const SU0 = spiritUlt; spiritUlt = function (a, t, pw) { return (SPMR.on() ? spUltNew : SU0).apply(this, arguments); };
  const SC0 = spiChain; spiChain = function () { return (SPMR.on() ? spiChainNew : SC0).apply(this, arguments); };
  const AS0 = allyShoot; allyShoot = function (a, t) { const n = projs.length, r = AS0.apply(this, arguments); if (SPMR.on() && a && a.perm && SPI_IDX[a.kind] != null && projs.length > n) spShotTrack(a, projs[projs.length - 1]); return r; };
  const DPr0 = drawProj; drawProj = function (c, p) { if (p && p.spHide) return; return DPr0.apply(this, arguments); };
  const PT0 = particle; particle = function (o) { if (o && o.life === .25 && o.grav === 0 && SP_SHOTS.length && SP_SHOTS.some(p => p.x === o.x && p.y === o.y)) return; return PT0.apply(this, arguments); };
  const FX0 = fx; fx = function (k, x, y, o) { if (SPMR.on() && (FXC || SP_REAL || (SP_REALFX[k] && k !== 'fx_smoke') || (k === 'fx_smoke' && o && o.size > 90))) { const R = SP_REALFX[k]; if (R) { R(x, y, o || {}); return; } const p = FXC; FXC = 0; try { return FX0.apply(this, arguments); } finally { FXC = p; } } return FX0.apply(this, arguments); };
  const LT0 = later; later = function (t, fn) { if (SP_REAL && typeof fn === 'function') { const f = fn; fn = function () { const p = SP_REAL; SP_REAL = 1; try { return f.apply(this, arguments); } finally { SP_REAL = p; } }; } return LT0.call(this, t, fn); };
  const real = f => function () { const p = SP_REAL; SP_REAL = 1; try { return f.apply(this, arguments); } finally { SP_REAL = p; } };
  spiritUlt = real(spiritUlt); { const SH1 = spiritHit; spiritHit = real(SH1); } spiChain = real(spiChain);
  const DP0 = drawPlayer; drawPlayer = function (c) { const F = P && P.spForm; if (F && time < F.until && SPMR.on() && P.alive) {
      if (F.ghosts) { F.ghosts = F.ghosts.filter(g => time - g.t0 < .4); const sv = [P.x, P.y, P.fdx, P.fdy]; for (const g of F.ghosts) { const k = (time - g.t0) / .4; P.x = g.x; P.y = g.y; P.fdx = g.fdx; P.fdy = g.fdy; P.spForm = null;
          c.save(); try { c.globalAlpha = .6 * (1 - k); c.filter = 'sepia(1) hue-rotate(185deg) saturate(4) brightness(1.5)'; DP0.call(this, c); } catch (_) { } finally { c.restore(); P.spForm = F; [P.x, P.y, P.fdx, P.fdy] = sv; } } }
      c.save(); try { spFormDraw(c); } finally { c.restore(); } return; } if (F && time >= F.until) P.spForm = null; return DP0.apply(this, arguments); };
  const UA0 = updAllies; updAllies = function (dt) { UA0(dt); try { spTick(dt); } catch (e) { console.warn('spTick', e); } };
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.sp6 = P.sp6 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments);
    P.sp6 = save ? (save.sp6 || 0) : 1; P.spKing = null; P.spMana = null;
    if (P.cls === 'tamer' && P.sp6 < 1) {   // the spirit tree replaced the old one: its points come back once
      let n = 0; for (const k in P.skills) if (k.startsWith('1:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      if (n) { P.skills['1:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1); }
      if (P.bars && P.bars[1]) P.bars[1] = P.bars[1].map(() => null); if (P.atk && P.atk[1]) P.atk[1] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('1:')) delete P.tog[k];
      P.spSel = []; if (n) setTimeout(() => toast('정령사 스킬이 불·물·바람·번개·토글·버프 24개로 새로 바뀌어 정령사 스킬 포인트를 모두 돌려받았어요', 'gold'), 2600);
    }
    P.sp6 = 1; return r;
  };
}
