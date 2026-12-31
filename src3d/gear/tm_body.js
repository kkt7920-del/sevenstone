/* ===================== 조련사 (tamer form 0): whip & flute 5-direction sheets, 24 skills, whip lashes drawn in code ===================== */
const TMR = { on: () => !!P && P.cls === 'tamer' && P.form === 0 };
const TMK = 'char_tamer_0_', TM_ROOT = /^(combo|ovh|spin|pull|point|cheer|pet|throw|flute)$/;
let TM_MGR = null;
function tmMo(act) { if (!P.alive || !TMR.on()) return; P.skT = 0; P.skA = act; if (!A8[TMK + act + '_SE']) a8Want(TMK + act + '_'); }
const tmDur = act => { const A = A8_MAN[TMK + act + '_SE']; return A ? A.n * A.ms / 1000 : .8; };
const tmEase = f => 1 - Math.pow(1 - clamp(f, 0, 1), 3);
// the whip hand on screen: a little ahead of the body toward where she faces, at chest height
function tmScrDir() { const x0 = isoX(P.x, P.y), y0 = isoY(P.x, P.y), x1 = isoX(P.x + P.fdx, P.y + P.fdy), y1 = isoY(P.x + P.fdx, P.y + P.fdy), l = Math.hypot(x1 - x0, y1 - y0) || 1; return [(x1 - x0) / l, (y1 - y0) / l]; }
function tmHand(up = 33, fw = 12) { const [sx, sy] = tmScrDir(); return [isoX(P.x, P.y) + sx * fw, isoY(P.x, P.y) - (P.z || 0) - up + sy * fw * .4]; }
const tmTo = (m, zk = .55) => { let lx = m.x, ly = m.y; const lz = (m.def.h || 40) * zk; return () => { if (m.alive) { lx = m.x; ly = m.y; } return [lx, ly, lz]; }; };
const tmPt = (x, y, z = 26) => () => [x, y, z];
function tmFrontPt(d, z = 24) { let x = P.x, y = P.y; for (let s = .25; s <= d + 1e-3; s += .25) { const nx = P.x + P.fdx * s, ny = P.y + P.fdy * s; if (solidAt(nx, ny)) break; x = nx; y = ny; } return tmPt(x, y, z); }
function tmMons(x, y, dx, dy, len, w) { const o = []; for (const m of monsters) if (m.alive) { const vx = m.x - x, vy = m.y - y, s = vx * dx + vy * dy; if (s > -.3 && s < len + m.def.r * .5 && Math.abs(vx * dy - vy * dx) < w + m.def.r * .5) o.push(m); } return o; }
function tmNear(x, y, r) { return monsters.filter(m => m.alive && dxy(x, y, m.x, m.y) < r + m.def.r * .5); }
function tmPick(r, half = .75) { let best = null, bd = 1e9; for (const m of monsters) if (m.alive) { const dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy); if (d > r + m.def.r * .5 || d < 1e-3) continue; const an = Math.abs(angDiff(Math.atan2(dy, dx), Math.atan2(P.fdy, P.fdx))); if (an > half) continue; const sc = d + an * 2; if (sc < bd) { bd = sc; best = m; } } return best; }
function tmBrand(m, lv) { if (!m.alive) return; const fresh = !(m.brandP > 0); m.brandP = 8 + .5 * (lv - 1); m.brandPL = Math.max(m.brandPL || 0, lv - 1); if (fresh) { m.tmBrT = time; tmBrandFx(m); tmSizzleSnd(); } }
function tmSnd(fn) { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') fn(); } catch (_) { } }
function tmCrackSnd(v = 1) { tmSnd(() => { noiz(.035, .5 * v, 'highpass', 2600, 7000); noiz(.08, .2 * v, 'bandpass', 2200, 900, .01, 2.2); tone('triangle', 1500, 320, .04, .06 * v); }); }
function tmSwishSnd(v = 1) { tmSnd(() => noiz(.18, .13 * v, 'bandpass', 420, 2400, 0, 1.3)); }
function tmThudSnd(v = 1) { tmSnd(() => { tone('sine', 90, 38, .28, .3 * v); noiz(.2, .3 * v, 'lowpass', 1300, 120); }); }
function tmFx(k, x, y, o) { const p = FXC; FXC = 0; try { fx(k, x, y, o); } finally { FXC = p; } }
function tmRun(fn) { return function () { if (!P.alive || !TMR.on()) return; fn.apply(this, arguments); }; }

/* ----- the whip itself: a braided leather rope from the hand to its tip, with its shadow on the ground ----- */
// the quadratic from the hand A through C to the tip B, plus a loop that rolls down the lash (pulse at s = wc, height wa)
function tmRopePts(A, C, B, n = 18, wa = 0, wc = .5, ww = .22) {
  const o = [], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
  for (let i = 0; i <= n; i++) { const s = i / n, u = 1 - s, d = (s - wc) / ww, w = wa ? wa * Math.exp(-d * d) * Math.sin(d * 2.2) : 0;
    o.push([u * u * A[0] + 2 * u * s * C[0] + s * s * B[0] + px * w, u * u * A[1] + 2 * u * s * C[1] + s * s * B[1] + py * w]); }
  return o;
}
function tmRopeDraw(c, pts, al = 1, w = 4.2, shadow) {
  const n = pts.length; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (shadow) {   // the lash's shadow on the ground
    c.strokeStyle = `rgba(20,12,6,${.22 * al})`; c.lineWidth = 2.4; c.beginPath();
    for (let i = 0; i < n; i++) { const s = i / (n - 1), y = pts[i][1] + shadow[0] * (1 - s) + shadow[1] * s; i ? c.lineTo(pts[i][0], y) : c.moveTo(pts[i][0], y); } c.stroke(); }
  // body (dark leather), a lighter lit side, then the plaited ridges
  for (const [col, k, oy] of [['30,17,8', 1, 0], ['118,74,38', .62, -.3], ['196,146,88', .26, -.9]]) for (let i = 1; i < n; i++) {
    const f = i / (n - 1); c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = Math.max(.55, w * k * (1 - f * .78)); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1] + oy); c.lineTo(pts[i][0], pts[i][1] + oy); c.stroke(); }
  c.strokeStyle = `rgba(24,13,6,${.75 * al})`; c.lineWidth = .8;
  for (let i = 1; i < n - 3; i++) { const f = i / (n - 1), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], tx = x1 - x0, ty = y1 - y0, l = Math.hypot(tx, ty) || 1, r = w * (1 - f * .78) * .5;
    for (const q of [.25, .75]) { const mx = x0 + tx * q, my = y0 + ty * q; c.beginPath(); c.moveTo(mx - ty / l * r + tx / l * 1.2, my + tx / l * r + ty / l * 1.2); c.lineTo(mx + ty / l * r - tx / l * 1.2, my - tx / l * r - ty / l * 1.2); c.stroke(); } }
  // the frayed cracker at the very tip
  const [ax, ay] = pts[n - 2], [bx, by] = pts[n - 1], tx = bx - ax, ty = by - ay, l = Math.hypot(tx, ty) || 1;
  c.strokeStyle = `rgba(222,200,160,${al})`; c.lineWidth = .9; c.beginPath();
  for (const sp of [-.5, 0, .5]) { c.moveTo(bx, by); c.lineTo(bx + (tx / l * 5 - ty / l * sp * 3), by + (ty / l * 5 + tx / l * sp * 3)); } c.stroke(); c.restore();
}
// the crack: a hard white pop, a thin shock ring in the air, torn air and a puff of dust
function tmCrackDraw(c, X, Y, k) {
  if (k >= 1) return; const a = 1 - k; c.save(); c.globalCompositeOperation = 'lighter';
  if (k < .35) { const q = 1 - k / .35; rgGlow(c, X, Y, 16 * q + 4, '255,244,220', .9 * q); rgGlow(c, X, Y, 5, '255,255,255', q); }
  c.strokeStyle = `rgba(255,252,240,${.75 * a * a})`; c.lineWidth = 1.4 * a + .3; const r = 5 + 30 * tmEase(k);
  c.beginPath(); c.ellipse(X, Y, r, r * .62, 0, 0, TAU); c.stroke();
  c.strokeStyle = `rgba(255,255,255,${.6 * a})`; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 5; i++) { const an = i * 1.256 + .3, r0 = 3 + 10 * k, r1 = r0 + 7 * a; c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0 * .6); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1 * .6); }
  c.stroke(); c.restore();
}
// kinds: snap (out and back), spin (round the body), wrap (snap, then coils round the prey), swing (taut to an anchor while she flies), slam (overhead onto the ground)
function tmLash(o) {
  const e = pfx(Object.assign({ x: P.x, y: P.y, dur: .32, ext: .11, hold: .05, bend: .35, side: 1, hist: [], top: tmLashTop }, o));
  if (o.crack !== false && o.kind !== 'spin') later(e.ext, () => { tmCrackSnd(o.vol || 1); const T = e.to(); tmCrackPuff(T[0], T[1], T[2]); }); else tmSwishSnd();
  return e;
}
function tmCrackPuff(x, y, z) {
  for (let i = 0; i < 3; i++) { const an = rnd() * TAU; mgPuff({ x: x + Math.cos(an) * .1, y: y + Math.sin(an) * .1, z: z + (rnd() - .5) * 8, vx: Math.cos(an) * .6, vy: Math.sin(an) * .4, vz: 6 + rnd() * 10, life: .45 + rnd() * .25, size: 5 + rnd() * 4, grow: 2.2, col: '205,195,180', a: .22 }); }
  for (let i = 0; i < 6; i++) { const an = rnd() * TAU, s = 2 + rnd() * 3; particle({ x, y, z, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .7, vz: 20 + rnd() * 60, grav: 260, life: .22 + rnd() * .15, size: 1.2 + rnd() * .8, color: rnd() < .5 ? '#fff6e0' : '#c8a070', streak: true }); }
}
function tmLashTop(c, e) {
  if (!P || !P.alive) return; const u = e.t, H = tmHand(e.up, e.fw); let tip, C, crack = -1, al = 1, wa = 0, wc = .5, zt = 30;
  const W = (x, y, z) => [isoX(x, y), isoY(x, y) - z], zh = (e.up || 33) + (P.z || 0);
  if (e.kind === 'spin') {
    const f = clamp(u / e.dur, 0, 1), th = e.a0 + e.dir * e.turns * TAU * (f * f * (3 - 2 * f)), R = e.R * Math.min(1, u / .07) * (f > .9 ? 1 - (f - .9) * 6 : 1);
    zt = 14; tip = W(P.x + Math.cos(th) * R, P.y + Math.sin(th) * R, zt); const tc = th - e.dir * .75; C = W(P.x + Math.cos(tc) * R * .55, P.y + Math.sin(tc) * R * .55, 24);
    // blurred copies of the lash behind it, the way a fast rope smears
    for (let q = 4; q >= 1; q--) { const a = th - e.dir * q * .16, ac = a - e.dir * .75, tp = W(P.x + Math.cos(a) * R, P.y + Math.sin(a) * R, zt), cc = W(P.x + Math.cos(ac) * R * .55, P.y + Math.sin(ac) * R * .55, 24);
      tmRopeDraw(c, tmRopePts(H, cc, tp, 12), .16 / q, 3); }
    if (rnd() < .7 && f < .92) { const gx = P.x + Math.cos(th) * R, gy = P.y + Math.sin(th) * R; if (!solidAt(gx, gy)) mgPuff({ x: gx, y: gy, z: 3, vx: -Math.sin(th) * e.dir * 1.2, vy: Math.cos(th) * e.dir * .8, vz: 10 + rnd() * 12, life: .7 + rnd() * .4, size: 7 + rnd() * 6, grow: 1.8, col: '150,124,92', a: .28 }); }
  } else {
    const T = e.to(), B = W(T[0], T[1], T[2]); zt = T[2];
    if (e.kind === 'slam') {
      // the lash rises behind her head and comes down hard onto the ground in front
      if (u < e.ext) { const f = tmEase(u / e.ext), hx = P.x - P.fdx * .6, hy = P.y - P.fdy * .6, top = W(hx, hy, 150);
        tip = [top[0] + (B[0] - top[0]) * f, top[1] + (B[1] - top[1]) * f * f]; C = [(H[0] + tip[0]) / 2, Math.min(H[1], tip[1]) - 50 * (1 - f)]; zt = 150 * (1 - f); wa = 14 * (1 - f); wc = .3 + .6 * f; }
      else { const r = clamp((u - e.ext - e.hold) / (e.dur - e.ext - e.hold), 0, 1); tip = [B[0] + (H[0] - B[0]) * tmEase(r), B[1] + (H[1] - B[1]) * tmEase(r)]; C = [(H[0] + tip[0]) / 2, (H[1] + tip[1]) / 2 + 10 * (1 - r)]; al = 1 - r * .3; zt = r * zh; }
    } else if (u < e.ext) {
      const f = tmEase(u / e.ext), dx = B[0] - H[0], dy = B[1] - H[1], L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
      tip = [H[0] + dx * f, H[1] + dy * f]; const b = e.bend * (1 - f) * L * e.side; C = [(H[0] + tip[0]) / 2 + px * b, (H[1] + tip[1]) / 2 + py * b - L * .12 * (1 - f)];
      wa = 10 * e.side * (1 - f * .6); wc = .25 + .75 * f; zt = zh + (T[2] - zh) * f;   // the loop rolls out toward the tip
    } else if (e.kind === 'wrap' || e.kind === 'swing' || u < e.ext + e.hold) {
      tip = B; const w = Math.sin(u * 46) * 3.5 * Math.max(0, 1 - (u - e.ext) * 7); C = [(H[0] + B[0]) / 2 + w, (H[1] + B[1]) / 2 + w * .5]; crack = (u - e.ext) / .2;
      if ((e.kind === 'wrap' || e.kind === 'swing') && e.rel != null && u > e.rel) { const r = clamp((u - e.rel) / Math.max(.05, e.dur - e.rel), 0, 1); tip = [B[0] + (H[0] - B[0]) * tmEase(r), B[1] + (H[1] - B[1]) * tmEase(r)]; C = [(H[0] + tip[0]) / 2, (H[1] + tip[1]) / 2 + 14 * (1 - r)]; al = 1 - r * .3; wa = 6 * (1 - r); wc = 1 - r; }
    } else {
      const r = clamp((u - e.ext - e.hold) / (e.dur - e.ext - e.hold), 0, 1); tip = [B[0] + (H[0] - B[0]) * tmEase(r), B[1] + (H[1] - B[1]) * tmEase(r)];
      C = [(H[0] + tip[0]) / 2 - e.side * 8 * (1 - r), (H[1] + tip[1]) / 2 + 18 * (1 - r)]; crack = (u - e.ext) / .2; al = 1 - r * .35; wa = -7 * e.side * (1 - r); wc = .6 - .4 * r; zt = T[2] + (zh - T[2]) * r;
    }
    if (e.kind === 'wrap' && u >= e.ext && (e.rel == null || u <= e.rel)) {   // coils of leather tightening round the prey
      const k = Math.min(1, (u - e.ext) / .1), sq = 1 - .15 * Math.min(1, (u - e.ext) / .3); c.save(); c.lineCap = 'round';
      for (let q = 0; q < 3; q++) { const zz = B[1] + (q - 1) * 9, rx = (14 + q * 2) * sq, ph = u * 9 + q;
        for (const [col, lw] of [['30,17,8', 3.2], ['118,74,38', 2], ['196,146,88', .8]]) { c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = lw; c.beginPath(); c.ellipse(B[0], zz, rx * k, rx * .38 * k, 0, ph, ph + TAU * .85 * k); c.stroke(); } }
      c.restore();
    }
  }
  const pts = tmRopePts(H, C, tip, 18, wa, wc);
  if (e.kind === 'snap' || e.kind === 'slam') { e.hist.unshift(pts); if (e.hist.length > 3) e.hist.length = 3; for (let i = 1; i < e.hist.length; i++) tmRopeDraw(c, e.hist[i], .18 / i, 3.2); }
  tmRopeDraw(c, pts, al, 4.2, [zh, zt]);
  if (crack >= 0 && crack < 1) tmCrackDraw(c, tip[0], tip[1], crack);
}

/* ----- hits and the ground ----- */
function tmAoe(x, y, r, mult, o = {}) { r *= (P && P.areaMul) || 1; for (const m of monsters) if (m.alive && dxy(x, y, m.x, m.y) < r + m.def.r * .5) { tmHit(m, mult, Object.assign({ noJolt: 1 }, o)); applyO(m, Object.assign({ kx: x, ky: y }, o)); } }
// a lash landing on a body: a red welt across it, grit and a little blood thrown off, the body jolts away
function tmHit(m, mult, o = {}) {
  if (!m.alive) return 0; const r = dmgMonster(m, P.power * mult, Object.assign({ nofx: true, color: '#ffc890' }, o)); m.flash = 0; m.mgTint = 'rgb(150,46,28)'; m.mgTintT = time + .13;
  if (!m.alive && !o.always) return r; const z = (m.def.h || 40) * .5, an = Math.atan2(m.y - P.y, m.x - P.x);
  if (!m.def.boss && !o.noJolt) { m.kx = (m.kx || 0) + Math.cos(an) * .8; m.ky = (m.ky || 0) + Math.sin(an) * .8; }
  const sd = rnd() * 9, tilt = (rnd() - .5) * 1.2;
  pfx({ mon: m, x: m.x, y: m.y, dur: .45, top: (c, q) => { const mm = q.mon, k = q.t / q.dur, X = isoX(mm.x, mm.y), Y = isoY(mm.x, mm.y) - z, L = 12 + (mm.def.r || .5) * 10, a = k < .1 ? k / .1 : 1 - (k - .1) / .9;
    c.save(); c.translate(X, Y); c.rotate(tilt); c.lineCap = 'round'; c.strokeStyle = `rgba(150,20,14,${.85 * a})`; c.lineWidth = 3; c.beginPath(); c.moveTo(-L, -3); c.quadraticCurveTo(0, 4, L, -2); c.stroke();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,170,120,${.7 * a * (1 - k)})`; c.lineWidth = 1.2; c.stroke(); c.restore(); } });
  for (let i = 0; i < 5; i++) { const a2 = an + (rnd() - .5) * 1.4, s = 1.5 + rnd() * 2.5; particle({ x: m.x, y: m.y, z: z + (rnd() - .5) * 10, vx: Math.cos(a2) * s, vy: Math.sin(a2) * s * .7, vz: 30 + rnd() * 70, grav: 320, life: .35 + rnd() * .25, size: 1.5 + rnd() * 1.5, color: rnd() < .55 ? '#7a1410' : '#b89a74' }); }
  mgPuff({ x: m.x, y: m.y, z: z * .6, vx: Math.cos(an) * .8, vy: Math.sin(an) * .5, vz: 8, life: .5, size: 7, grow: 1.8, col: '170,150,120', a: .22 });
  return r;
}
// the ground struck hard: radiating cracks, earth thrown up, a ring of dust rolling outward
function tmQuake(x, y, R = 1.4, big = 1) {
  const cr = [...Array(9)].map((_, i) => [i / 9 * TAU + (rnd() - .5) * .5, .5 + rnd() * .6, rnd()]);
  pfx({ x, y, dur: 2.6, ground: 1, draw: (c, q) => { const X = isoX(q.x, q.y), Y = isoY(q.x, q.y), A = Math.min(1, q.t / .04, (q.dur - q.t) / .9), rx = mgRX(R);
    c.save(); c.translate(X, Y); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 2, 0, 0, rx * .55); g.addColorStop(0, `rgba(40,28,18,${.55 * A})`); g.addColorStop(1, 'rgba(40,28,18,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * .55, 0, TAU); c.fill();
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [an, L, s] of cr) { const p1 = [Math.cos(an) * rx * L * .5, Math.sin(an) * rx * L * .5], p2 = [Math.cos(an + (s - .5) * .5) * rx * L, Math.sin(an + (s - .5) * .5) * rx * L];
      c.strokeStyle = `rgba(28,18,10,${.8 * A})`; c.lineWidth = 2.4 - s; c.beginPath(); c.moveTo(0, 0); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
      c.strokeStyle = `rgba(190,165,125,${.35 * A})`; c.lineWidth = .8; c.beginPath(); c.moveTo(1, -1.5); c.lineTo(p1[0] + 1, p1[1] - 1.5); c.lineTo(p2[0] + 1, p2[1] - 1.5); c.stroke(); }
    c.restore(); } });
  pfx({ x, y, dur: .7, ground: 1, draw: (c, q) => { const k = q.t / q.dur, e = 1 - Math.pow(1 - k, 2.4), X = isoX(q.x, q.y), Y = isoY(q.x, q.y), r0 = mgRX(.3 + R * 1.5 * e);
    c.save(); c.translate(X, Y); c.scale(1, .5); const g = c.createRadialGradient(0, 0, r0 * .7, 0, 0, r0); g.addColorStop(0, 'rgba(160,135,100,0)'); g.addColorStop(.8, `rgba(160,135,100,${.4 * (1 - k)})`); g.addColorStop(1, 'rgba(160,135,100,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill(); c.restore(); } });
  for (let i = 0; i < 10 * big; i++) { const an = rnd() * TAU, s = 1.5 + rnd() * 2.5; mgPuff({ x: x + Math.cos(an) * .3, y: y + Math.sin(an) * .3, z: 3 + rnd() * 6, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .8, vz: 8 + rnd() * 18, life: .9 + rnd() * .7, size: 9 + rnd() * 10, grow: 1.6, col: rnd() < .5 ? '150,126,96' : '120,100,78', a: .3 }); }
  for (let i = 0; i < 14 * big; i++) { const an = rnd() * TAU, s = 1 + rnd() * 3.5; particle({ x, y, z: 4, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .75, vz: 90 + rnd() * 170, grav: 420, life: .55 + rnd() * .4, size: 1.8 + rnd() * 2.6, color: rnd() < .5 ? '#5a4632' : '#8a7052' }); }
}
function tmSizzleSnd() { tmSnd(() => { noiz(.35, .09, 'highpass', 4000, 7000, 0, .7); noiz(.12, .06, 'bandpass', 2500, 1800, .02, 3); }); }
// a brand burned onto the prey: embers and a hiss of steam when it takes
function tmBrandFx(m) { const z = (m.def.h || 40) * .55; mgEmbers(m.x, m.y, z, '255,120,40', 6, 1.4, 70); mgSmoke(m.x, m.y, z, 2, '120,110,105'); }

/* ----- persistent layers: brands on the prey, the weather, the companions' auras ----- */
function tmMgr() {
  if (TM_MGR && SKFX.includes(TM_MGR)) return;
  TM_MGR = pfx({ x: -99, y: -99, dur: 1e9, mgr: 1, ground: 1, draw: (c, e, mode) => { if (mode === 'ground') tmGround(c); }, top: c => tmTop(c) });
}
function tmWeather() { if (!TMR.on() || typeof stanceLv !== 'function') return ''; return stanceLv('rain') ? 'rain' : stanceLv('agg') ? 'sun' : stanceLv('def') ? 'fog' : ''; }
function tmGround(c) {
  if (!TMR.on() || !P.alive) return; const X = isoX(P.x, P.y), Y = isoY(P.x, P.y), w = tmWeather();
  c.save();
  if (w === 'rain') {   // wet ground: darker, with rings where the drops land
    c.save(); c.translate(X, Y); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 40, 0, 0, 330); g.addColorStop(0, 'rgba(20,30,45,.22)'); g.addColorStop(1, 'rgba(20,30,45,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 330, 0, TAU); c.fill(); c.restore();
    c.lineWidth = 1; for (let i = 0; i < 18; i++) { const ph = (time * 1.6 + i * .618) % 1, sx = ((i * 211) % 520) - 260, sy = ((i * 97) % 200) - 80, r = 2 + ph * 9; c.strokeStyle = `rgba(210,228,255,${.5 * (1 - ph)})`; c.beginPath(); c.ellipse(X + sx, Y + sy, r, r * .42, 0, 0, TAU); c.stroke(); } }
  for (const p of petAllies()) { const px = isoX(p.x, p.y), py = isoY(p.x, p.y), r = 22 + (p.def.r || .5) * 18; c.globalCompositeOperation = 'lighter';
    const auras = []; if (P.song && P.song.atk > time) auras.push('255,150,90'); if (p.giant > time) auras.push('255,80,40'); if ((P.awaken || 0) > time) auras.push('255,206,110'); if (P.tb && P.tb['유대의 맹세'] && P.tb['유대의 맹세'].until > time) auras.push('255,140,190');
    auras.forEach((rgb, k) => { c.save(); c.translate(px, py); c.scale(1, .5); rgGlow(c, 0, 0, r * (1.15 + .06 * Math.sin(time * 4 + k)), rgb, .2); c.restore(); }); }
  c.restore();
}
function tmTop(c) {
  if (!P) return;
  // brands: a claw mark seared into the body, glowing like hot iron and cooling as it runs out
  for (const m of monsters) if (m.alive && (m.brandP > 0 || m.brandE > 0)) {
    const T = m.brandP || m.brandE, X = isoX(m.x, m.y), Y = isoY(m.x, m.y) - (m.def.h || 40) * .55, age = time - (m.tmBrT || 0), heat = Math.min(1, T / 3) * (.8 + .2 * Math.sin(time * 9 + m.x)), flare = age < .3 ? 1 - age / .3 : 0, s = .8 + (m.def.r || .5) * .5;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const ox = (i - 1) * 4.5 * s, path = () => { c.beginPath(); c.moveTo(X + ox - 2.5 * s, Y - 6 * s); c.quadraticCurveTo(X + ox + 1.5 * s, Y, X + ox + 2 * s, Y + 6 * s); };
      path(); c.strokeStyle = 'rgba(40,10,4,.75)'; c.lineWidth = 2.6 * s; c.stroke(); }
    c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 14 * s + 18 * flare, '255,110,30', (.35 * heat + .6 * flare));
    for (let i = 0; i < 3; i++) { const ox = (i - 1) * 4.5 * s; c.beginPath(); c.moveTo(X + ox - 2.5 * s, Y - 6 * s); c.quadraticCurveTo(X + ox + 1.5 * s, Y, X + ox + 2 * s, Y + 6 * s);
      c.strokeStyle = `rgba(255,${120 + 80 * heat},40,${.9 * heat})`; c.lineWidth = 1.5 * s; c.stroke(); c.strokeStyle = `rgba(255,240,200,${.6 * heat * heat})`; c.lineWidth = .6; c.stroke(); }
    c.restore();
    if (rnd() < .06) particle({ x: m.x, y: m.y, z: (m.def.h || 40) * .55, vx: (rnd() - .5) * .6, vy: (rnd() - .5) * .4, vz: 25 + rnd() * 25, grav: -10, life: .6, size: 1.4, color: '#ff9a40', glow: true });
    if (rnd() < .025) mgPuff({ x: m.x, y: m.y, z: (m.def.h || 40) * .6, vx: 0, vy: 0, vz: 18, life: 1, size: 4, grow: 2.2, col: '110,100,96', a: .16 });
  }
  if (!TMR.on() || !P.alive) return;
  const w = tmWeather(), X = isoX(P.x, P.y), Y = isoY(P.x, P.y);
  if (w === 'rain') {   // slanting rain, longer and brighter near the camera, and a cold wash over the scene
    c.save(); c.fillStyle = 'rgba(30,45,70,.10)'; c.fillRect(X - 700, Y - 500, 1400, 1000); c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const sx = ((i * 137.5) % 640) - 320, ph = ((time * 2.1 + i * .618) % 1), near = (i % 3) / 2, yy = -280 + ph * 380, xx = sx - ph * 60;
      c.strokeStyle = `rgba(205,222,255,${.25 + .3 * near})`; c.lineWidth = .8 + near * .9; c.beginPath(); c.moveTo(X + xx, Y + yy); c.lineTo(X + xx - 4 - near * 3, Y + yy + 12 + near * 12); c.stroke(); }
    c.restore();
  } else if (w === 'fog') {   // low banks of mist drifting past at knee height
    c.save(); for (let i = 0; i < 12; i++) { const an = i * .52 + time * .08 * (i % 2 ? 1 : -1), r = 60 + (i % 4) * 50, fx0 = X + Math.cos(an) * r * 1.3, fy0 = Y + Math.sin(an) * r * .4 - 6;
      c.save(); c.translate(fx0, fy0); c.scale(1.8, .55); rgGlow(c, 0, 0, 55 + (i % 3) * 18, '220,226,232', .2); c.restore(); } c.restore();
  } else if (w === 'sun') {   // slanting shafts of warm light and motes drifting in them
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const ox = X - 260 + i * 150 + Math.sin(time * .3 + i) * 20, g = c.createLinearGradient(ox, Y - 320, ox + 140, Y + 120); g.addColorStop(0, 'rgba(255,226,150,.0)'); g.addColorStop(.5, `rgba(255,222,150,${.07 + .02 * Math.sin(time * .7 + i * 2)})`); g.addColorStop(1, 'rgba(255,222,150,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(ox, Y - 320); c.lineTo(ox + 60, Y - 320); c.lineTo(ox + 200, Y + 120); c.lineTo(ox + 120, Y + 120); c.closePath(); c.fill(); }
    for (let i = 0; i < 16; i++) { const ph = (time * .25 + i * .37) % 1, an = i * 2.4, r = 30 + (i % 4) * 30; rgGlow(c, X + Math.cos(an) * r + ph * 20, Y + Math.sin(an) * r * .45 - ph * 80, 3, '255,236,180', .6 * Math.sin(ph * Math.PI)); }
    c.restore();
  }
}

/* ----- basic attack: a stepping lash ----- */
function tmBasic(t) {
  P.skT = 99; legBasic(); const b = curForm().basic; P.swing = .25; P.actT = 0; setFace(t.x - P.x, t.y - P.y);
  later(.24, () => togHit(t)); const to = tmTo(t);
  later(.07, () => { if (P.alive) tmLash({ kind: 'snap', to, ext: .12, dur: .34, bend: .45, side: P.atkN % 2 ? 1 : -1, vol: .8 }); });
  later(.19, () => { if (!P.alive) return; const T = to(), dx = T[0] - P.x, dy = T[1] - P.y, l = Math.hypot(dx, dy) || 1, pb = BASIC; BASIC = 1;
    try { if (t.alive) tmHit(t, b.mult); for (const m of tmMons(P.x, P.y, dx / l, dy / l, Math.min(3.4, l + .6), .35)) if (m !== t) tmHit(m, b.mult * .5); } finally { BASIC = pb; } });
}

/* ----- ① 채찍술 ----- */
function tmCombo(a, lv) {
  const plan = [[.03, .12, -1, .55, 40], [.25, .35, 1, .35, 30], [.7, .82, -1, .5, 36]];
  plan.forEach(([s, h, side, bend, up], k) => later(s, () => {
    if (!P.alive) return; const t = tmPick(3.4) || null; if (t) setFace(t.x - P.x, t.y - P.y);
    const to = t ? tmTo(t) : tmFrontPt(3.1, 26); tmLash({ kind: 'snap', to, ext: h - s, dur: .3, bend, side, up });
    later(h - s, () => { if (!P.alive) return; const T = to(), dx = T[0] - P.x, dy = T[1] - P.y, l = Math.hypot(dx, dy) || 1;
      for (const m of tmMons(P.x, P.y, dx / l, dy / l, Math.min(3.4, l + .5), .45)) { tmHit(m, .9); applyDot(m, 3, P.power * .12, SKM); tmBrand(m, lv); if (!m.def.boss && k === 2) applyO(m, { knock: 2.4 }); }
      if (k === 2) { shake(3); stopFrame(.04); } });
  }));
}
function tmPull(a, lv) {
  const t = nearestMon(a.x, a.y, 2.4) || tmPick(6, 1.1) || nearestMon(P.x, P.y, 6); if (!t) return noTarget();
  setFace(t.x - P.x, t.y - P.y); const to = tmTo(t, .5), boss = !!t.def.boss;
  later(.08, () => { if (P.alive) tmLash({ kind: 'wrap', to, ext: .12, dur: boss ? .9 : .62, rel: boss ? .62 : .45, bend: .3 }); });
  later(.2, () => { if (!t.alive) return; tmHit(t, 1.6, { noJolt: 1 });
    if (boss) { t.tmRoot = time + 2; applyO(t, { chill: 2 }); floater(t.x, t.y, '묶임', '#ffb070', 14, t.def.h + 18); return; }
    const sx = t.x, sy = t.y, d = Math.hypot(P.x - sx, P.y - sy) || 1, ex = P.x - (P.x - sx) / d * (1.1 + t.def.r * .5), ey = P.y - (P.y - sy) / d * (1.1 + t.def.r * .5);
    tmDrag(sx, sy, ex, ey);
    for (let q = 1; q <= 8; q++) later(.12 + q * .03, () => { if (!t.alive) return; const f = tmEase(q / 8), x = sx + (ex - sx) * f, y = sy + (ey - sy) * f; if (canStand(x, y, true)) { t.x = x; t.y = y; } t.kx = 0; t.ky = 0;
      mgPuff({ x: t.x, y: t.y, z: 2, vx: (sx - ex) / d * .8, vy: (sy - ey) / d * .5, vz: 8 + rnd() * 8, life: .7, size: 6 + rnd() * 5, grow: 1.8, col: '150,126,96', a: .3 }); });
    later(.4, () => { if (!t.alive) return; applyO(t, { stun: 1.5 }); tmQuake(t.x, t.y, .7, .5); tmThudSnd(.7); shake(3); }); });
}
// two furrows ploughed into the ground where the prey was dragged
function tmDrag(sx, sy, ex, ey) {
  const dx = ex - sx, dy = ey - sy, l = Math.hypot(dx, dy) || 1, px = -dy / l * .13, py = dx / l * .13, N = 10;
  pfx({ x: Math.min(sx, ex), y: Math.min(sy, ey), dur: 1.6, ground: 1, draw: (c, q) => { const f = Math.min(1, (q.t - .12) / .26); if (f <= 0) return; const A = Math.min(1, (q.dur - q.t) / .7);
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < N; i++) { const f0 = i / N * f, f1 = (i + 1) / N * f, a = A * (.15 + .85 * (i + 1) / N); if (f1 <= f0) continue;
      for (const sgn of [-1, 1]) { const x0 = sx + dx * f0 + px * sgn, y0 = sy + dy * f0 + py * sgn, x1 = sx + dx * f1 + px * sgn, y1 = sy + dy * f1 + py * sgn;
        c.strokeStyle = `rgba(48,34,20,${.38 * a})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(isoX(x0, y0), isoY(x0, y0)); c.lineTo(isoX(x1, y1), isoY(x1, y1)); c.stroke();
        c.strokeStyle = `rgba(175,150,112,${.22 * a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(isoX(x0, y0), isoY(x0, y0) - 1.4); c.lineTo(isoX(x1, y1), isoY(x1, y1) - 1.4); c.stroke(); } }
    c.restore(); } });
}
function tmSpin(a, lv) {
  const a0 = Math.atan2(P.fdy, P.fdx) + 2.4;
  later(.2, () => { if (P.alive) tmLash({ kind: 'spin', to: tmPt(P.x, P.y), dur: .55, a0, dir: -1, turns: 2, R: 2.5, crack: false }); });
  for (const h of [.36, .63]) later(h, () => { if (!P.alive) return; tmCrackSnd(.8);
    for (const m of tmNear(P.x, P.y, 2.6)) { tmHit(m, 1.3); applyO(m, { knock: 3, kx: P.x, ky: P.y }); tmBrand(m, lv); }
    shake(3); });
}
function tmBrandBlast(a, lv) {
  const n = petAllies().length, fx0 = P.x + P.fdx * 1.8, fy0 = P.y + P.fdy * 1.8;
  later(.28, () => { if (P.alive) tmLash({ kind: 'slam', to: tmPt(fx0, fy0, 0), ext: .16, dur: .5, hold: .08 }); });
  later(.44, () => { if (!P.alive) return; tmThudSnd(1); shake(5); stopFrame(.05); tmQuake(fx0, fy0, 1.6);
    const ts = monsters.filter(m => m.alive && dist(m, P) < 8 && (m.brandP > 0 || m.brandE > 0));
    if (!ts.length) { tmAoe(fx0, fy0, 1.4, 1.5, { stun: .6 }); floater(P.x, P.y, '낙인 없음 · 내려치기', '#ffb070', 13, 70); return; }
    floater(P.x, P.y, `낙인 폭발 · ${ts.length}`, '#ffb070', 17, 86);
    ts.forEach((m, k) => later(.08 + .08 * k, () => { if (!m.alive) return; const x = m.x, y = m.y, z = (m.def.h || 40) * .55;
      tmAoe(x, y, 1.6, 2.2 * (1 + .6 * n), { stun: 1, color: '#ffd080' }); m.brandP = 0; m.brandE = 0;
      tmBrandBurst(x, y, z); tmSizzleSnd(); tmThudSnd(.6); }));
  });
}
// a brand bursting: a flare of white-hot iron, a shock of heat along the ground, embers, black smoke, a scorched patch
function tmBrandBurst(x, y, z) {
  pfx({ x, y, dur: .5, top: (c, q) => { const k = q.t / q.dur, X = isoX(q.x, q.y), Y = isoY(q.x, q.y) - z; c.save(); c.globalCompositeOperation = 'lighter';
    rgGlow(c, X, Y, 26 + 40 * k, '255,120,30', .8 * (1 - k)); rgGlow(c, X, Y, 12 * (1 - k) + 2, '255,245,220', 1 - k);
    c.strokeStyle = `rgba(255,190,110,${.8 * (1 - k)})`; c.lineWidth = 2; const r = 8 + 40 * tmEase(k); c.beginPath(); c.ellipse(X, Y + z, r * 1.6, r * .8, 0, 0, TAU); c.stroke(); c.restore(); } });
  mgEmbers(x, y, z, '255,120,40', 14, 2.6, 120); mgSmoke(x, y, z, 5, '48,40,36'); mgScorch(x, y, .8, 3);
  for (let i = 0; i < 8; i++) { const an = rnd() * TAU, s = 1.5 + rnd() * 2; mgPuff({ x, y, z: 4, vx: Math.cos(an) * s, vy: Math.sin(an) * s * .8, vz: 6 + rnd() * 10, life: .8 + rnd() * .5, size: 8 + rnd() * 8, grow: 1.6, col: '140,118,92', a: .26 }); }
}

/* ----- ③ 치료·이동 ----- */
function tmSwing(a, lv) {
  const [bx, by] = landingPoint(a); if (Math.hypot(bx - P.x, by - P.y) < .8) return noTarget();
  setFace(bx - P.x, by - P.y); const anc = tmPt(bx + P.fdx * .6, by + P.fdy * .6, 95);
  later(.26, () => { if (P.alive) tmLash({ kind: 'swing', to: anc, ext: .1, dur: .78, rel: .5, bend: .25 }); });
  later(.38, () => { if (!P.alive) return; P.target = null; P.moveTo = null; P.leap = { fx: P.x, fy: P.y, tx: bx, ty: by, t: 0, dur: .36, h: 70, quiet: 1 }; P.btFastT = time + .5; tmSwishSnd(1.2);
    mgPuff({ x: P.x, y: P.y, z: 3, vx: -P.fdx, vy: -P.fdy * .6, vz: 10, life: .8, size: 12, grow: 1.6, col: '150,126,96', a: .3 }); });
  later(.76, () => { if (!P.alive) return; tmAoe(P.x, P.y, 1.6, 1.4, { stun: .5, knock: 2 }); tmQuake(P.x, P.y, 1.6); tmThudSnd(.8); shake(4); });
}
function tmHealSong(a, lv) {
  P.stun = 0; P.slow = 0; for (const p of petAllies()) { p.stun = 0; }
  P.tmChan = { until: time + 6, walk: 1, next: time + .5, lv, heal: .06 }; recalc();
  sonic(P.x, P.y, 0, 'rgba(190,240,170,.7)', { half: Math.PI, r1: 2.6, n: 2, dur: .7 }); floater(P.x, P.y, '치유의 선율', '#9fe39a', 16, 84);
}
function tmBeastRun(a, lv) {
  const ps = petAllies(), D = ps.length ? 8 : 4, sp = 16, T = D / sp; const l = Math.hypot(a.dx, a.dy) || 1, dir = { dx: a.dx / l, dy: a.dy / l };
  startDash(dir, T, sp, 0, 0, ['#8a7052', '#6a5440']); P.btFastT = time + T + .1;
  P.dash.end = () => { tmQuake(P.x, P.y, 1.1, .6); };
  P.tmRun = { until: time + T, dx: dir.dx, dy: dir.dy, pets: ps.map((p, k) => ({ p, off: k ? -1 : 1, hit: new Set() })), m: SKM, hit: new Set() };
  tmSwishSnd(1.4); floater(P.x, P.y, ps.length ? '야수 질주!' : '질주', '#ffd27a', 15, 80);
}

/* ----- ⑥ 버프 ----- */
function tmCheer(a, lv) {
  const ps = petAllies(); if (!ps.length) return noPets();
  P.song = P.song || {}; for (const k of ['atk', 'spd']) { P.song[k] = time + 20 + (lv - 1); P.song[k + 'L'] = lv; }
  sfx('song'); floater(P.x, P.y, '격려하기!', '#ff9a7a', 16, 84); sonic(P.x, P.y, 0, 'rgba(255,170,120,1)', { half: Math.PI, r1: 3, n: 3, dur: .6 });
  for (const p of ps) { notes(p.x, p.y, 6, '#ff9a7a'); ring(p.x, p.y, (p.def.r || .5) + .5, 'rgba(255,170,120,.9)', .5, 3); }
}
// throws land when the hand lets go, not when the button is pressed
function tmLater(fn, t, check) { return function (a, lv) { if (check && !check()) return false; const args = arguments, self = this; later(t, () => { if (P.alive && TMR.on()) fn.apply(self, args); }); }; }
function tmToss(tx, ty, col) { const sx = P.x, sy = P.y; pfx({ x: sx, y: sy, dur: .32, top: (c, e) => { const f = e.t / e.dur, x = sx + (tx - sx) * f, y = sy + (ty - sy) * f, z = 40 + Math.sin(f * Math.PI) * 60 - 34 * f, X = isoX(x, y), Y = isoY(x, y) - z;
  c.save(); c.fillStyle = col; c.strokeStyle = 'rgba(40,24,12,.9)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(X, Y, 5, 4, f * 8, 0, TAU); c.fill(); c.stroke(); c.restore(); } }); }

/* ----- per frame ----- */
function tmTick(dt) {
  if (!P) return; tmMgr(); tmbLoad();
  if (P.tmChan) { const C = P.tmChan;
    if (!P.alive || time >= C.until || P.cls !== 'tamer' || (P.skA !== 'flute' && P.skT < 50)) { P.tmChan = null; recalc(); }
    else { if (P.skA === 'flute' && P.skT > tmDur('flute') - .06) P.skT = .12;
      if (C.heal && time >= C.next) { C.next += 1; const h = Math.round(P.maxhp * C.heal); P.hp = Math.min(P.maxhp, P.hp + h); floater(P.x, P.y, '+' + h, '#8fe39a', 13, 60);
        for (const p of petAllies()) { p.hp = Math.min(p.maxhp, p.hp + p.maxhp * C.heal); notes(p.x, p.y, 2, '#9fe39a'); } notes(P.x, P.y, 3, '#c8f0a0', { z: 70 }); }
      if (C.heal && rnd() < dt * 14) { const an = rnd() * TAU, r = rnd() * 1.6, tg = rnd() < .35 && petAllies().length ? petAllies()[Math.floor(rnd() * petAllies().length)] : P; particle({ x: tg.x + Math.cos(an) * r * .5, y: tg.y + Math.sin(an) * r * .5, z: 6 + rnd() * 20, vx: 0, vy: 0, vz: 22 + rnd() * 26, grav: -6, life: .9 + rnd() * .6, size: 1.6 + rnd() * 1.4, color: rnd() < .5 ? '#d8f8b0' : '#fff0b8', glow: true }); }
      else if (!C.heal && rnd() < dt * 6) notes(P.x, P.y, 1, '#ffe08a', { z: 70 }); } }
  if (P.tmRun) { const R = P.tmRun;
    if (time > R.until + .05 || !P.alive) P.tmRun = null;
    else if (rnd() < .8) mgPuff({ x: P.x - R.dx * .3, y: P.y - R.dy * .3, z: 3, vx: -R.dx * 1.5 + (rnd() - .5), vy: -R.dy + (rnd() - .5) * .5, vz: 8 + rnd() * 12, life: .7 + rnd() * .4, size: 7 + rnd() * 7, grow: 1.7, col: '150,126,96', a: .3 });
    if (P.tmRun) for (const m of monsters) if (m.alive && !R.hit.has(m) && dist(m, P) < m.def.r * .5 + .8) { R.hit.add(m); const pm = SKM; SKM = R.m; try { tmHit(m, 2, { noJolt: 1 }); } finally { SKM = pm; } applyO(m, { stun: 1, knock: m.def.boss ? 0 : 4, kx: P.x - R.dx, ky: P.y - R.dy }); tmQuake(m.x, m.y, .6, .4); shake(2); }
    if (P.tmRun) for (const q of R.pets) { const p = q.p; if (p.dead) continue; const x = P.x - R.dx * .5 - R.dy * .95 * q.off, y = P.y - R.dy * .5 + R.dx * .95 * q.off; if (!solidAt(x, y)) { p.x = x; p.y = y; } p.lunge = .2; p.tgt = null;
      if (rnd() < .6) mgPuff({ x: p.x - R.dx * .3, y: p.y - R.dy * .3, z: 3, vx: -R.dx * 1.2 + (rnd() - .5), vy: -R.dy * .8 + (rnd() - .5) * .5, vz: 6 + rnd() * 12, life: .6 + rnd() * .4, size: 6 + rnd() * 6, grow: 1.7, col: '150,126,96', a: .26 });
      for (const m of monsters) if (m.alive && !q.hit.has(m) && dist(m, p) < m.def.r + .8) { q.hit.add(m); const pm = SKM; SKM = R.m; try { petStrike(p, m, 1.4); } finally { SKM = pm; } if (!m.def.boss) applyO(m, { knock: 3, kx: p.x, ky: p.y }); } } }
}
// her feet stay planted while a whip or flute move plays (the healing song lets her walk slowly)
function tmRoot() {
  if (!TMR.on() || !P.alive) return false; if (P.tmChan && P.tmChan.walk && P.skA === 'flute') return false;
  if (TM_ROOT.test(P.skA || '') && (P.skT ?? 99) < tmDur(P.skA)) { P.moveTo = null; P.walk = 0; return true; } return false;
}

/* ----- 정령사 spirits: the 3D fire spirit's face sits under its flame hair, so its eyes glow through ----- */
function spEyes(c, a) {
  if (a.dead || a.kind !== 'fire' || !(a.st >= 1 && a.st <= 4) || !A8['ally_fire' + a.st + '_move_SE']) return; const sk = [1, 1, 118 / 104, 132 / 104, 146 / 104][a.st]; const sdy = a.sdy ?? .5; if (sdy < -.05) return;
  const D = ALLY[a.kind], x = isoX(a.x, a.y), y = isoY(a.x, a.y) - (D.fly || 0) - (a.z || 0), atk = a.actT < .35, fl = (a.sdx ?? 1) < 0 ? -1 : 1, hy = y - (atk ? 41 : 37) * sk, hx = x + fl * (atk ? 2 : 3) * sk; if (a.st >= 2) { c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, x, y - 26 * sk, 20 + (a.st - 2) * 6, '255,120,40', .3 + .1 * Math.sin(time * 5 + a.seed)); c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; const k = .75 + .25 * Math.sin(time * 6 + a.seed);
  for (const ex of [-3.2, 3.2]) { rgGlow(c, hx + ex, hy, 5, '255,200,80', .7 * k); rgGlow(c, hx + ex, hy, 1.8, '255,250,210', k); }
  c.restore();
}
// the 3D spirits hover: a slow rise and fall, a little quicker while they fly after her, a glow and falling embers beneath
const spIs3D = a => !!a && a.perm && !a.dead && a.st && !!A8_MAN['ally_' + a.kind + a.st + '_move_SE'] && !A8_MAN['ally_' + a.kind + a.st + '_move_SE'].pack;
function spBob(a) { const sp = Math.hypot(a.vx || 0, a.vy || 0), k = 1; return (7 + 3 * Math.sin(time * .7 + a.seed)) * (.5 + .5 * Math.sin(time * (2.2 + Math.min(1.5, sp * .3)) + a.seed * 3)) * k + 6; }
const SP_RGB = { fire: '255,140,50', water: '90,180,255', wind: '150,240,180', thunder: '170,190,255' };
function spUnder(c, a, b) {
  const D = ALLY[a.kind], x = isoX(a.x, a.y), y = isoY(a.x, a.y), h = (D.fly || 0) + b, rgb = SP_RGB[a.kind] || '255,255,255';
  c.save(); c.translate(x, y); c.scale(1, .45); c.globalCompositeOperation = 'lighter'; rgGlow(c, 0, 0, 22 - h * .15, rgb, .28 - h * .003); c.restore();
  if (a.kind === 'fire' && rnd() < .35) particle({ x: a.x + (rnd() - .5) * .25, y: a.y + (rnd() - .5) * .25, z: h + 4, vx: (rnd() - .5) * .4, vy: (rnd() - .5) * .3, vz: -10 - rnd() * 20, grav: -20, life: .5 + rnd() * .4, size: 1.4 + rnd() * 1.4, color: rnd() < .5 ? '#ffb050' : '#ff7a30', glow: true });
}
/* ===== 야수가 직접 나서는 다섯 기술 (2026-12-31 규디: 조련사 스킬이 미흡) =====
   공격 명령 = 늑대 넷의 연속 물어뜯기 · 유인 먹이 = 사방에서 덮치는 늑대 떼 · 겁 주기 = 야수왕의 포효 · 광상곡 = 멧돼지 떼의 질주 · 유대의 맹세 = 야수왕 강림 */
const TMB_K = ['mon_qwo_', 'mon_qbo_', 'mon_qb_', 'mon_qbe_'];
const tmbHit = (x, y, r, m, o) => aoe(x, y, r, P.power * m, Object.assign({ ally: true, color: '#ffd27a' }, o || {}));
function tmbDust(x, y, n = 1, big = 1) { for (let i = 0; i < n; i++) mgPuff({ x: x + (rnd() - .5) * .4, y: y + (rnd() - .5) * .4, z: 3, vx: (rnd() - .5) * 1.4, vy: rnd() - .5, vz: 8 + rnd() * 12, life: .6 + rnd() * .5, size: (7 + rnd() * 7) * big, grow: 1.7, col: '150,126,96', a: .28 }); }
// 한 마리가 (x0,y0)에서 (x1,y1)까지 내달린다. leap: 마지막에 뛰어올라 문다
function tmbRun(k, x0, y0, x1, y1, D, s, leap, cb) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ph = rnd() * 16, u0 = leap ? .62 : 2, out = leap ? .28 : 0;
  pfx({ x: x0, y: y0, dur: D + out, upd: e => { const u = Math.min(1, e.t / D); e.x = x0 + dx * u; e.y = y0 + dy * u; if (u < 1 && rnd() < .35) tmbDust(e.x, e.y); if (cb) cb(e, u); return e.t >= D + out; },
    draw: (c, e) => { const u = Math.min(1, e.t / D), jump = u > u0, al = Math.min(1, e.t / .1, (D + out - e.t) / .16), h = jump ? Math.sin((u - u0) / (1 - u0) * Math.PI) * 30 : 0;
      drawA8(c, k, jump ? 'atk' : 'move', jump ? 4 + (u - u0) / (1 - u0) * 7 : ph + e.t * 24, isoX(e.x, e.y), isoY(e.x, e.y) - h, (dx - dy) / l, (dx + dy) / l * .5, { scale: s, alpha: Math.max(0, al) }); } });
}
// 발톱 자국: 살을 가르는 세 줄기가 휙 그어지고 핏방울이 튄다
function tmbClaw(x, y, z, S = 1, fl = 1) { const an = (.55 + rnd() * .35) * fl; pfx({ x, y, dur: .34, top: (c, e) => { const u = e.t / e.dur, a = u < .35 ? 1 : 1 - (u - .35) / .65, g = Math.min(1, u / .28); c.save(); c.translate(isoX(x, y), isoY(x, y) - z); c.rotate(an); c.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { const L = (30 - Math.abs(i) * 5) * S, y0 = -L, y1 = -L + 2 * L * g, X = i * 10 * S, b = 7 * S * fl; for (const [w, col] of [[6.5, `rgba(70,6,4,${.75 * a})`], [3.2, `rgba(214,44,26,${.9 * a})`], [1.3, `rgba(255,232,205,${a})`]]) { c.strokeStyle = col; c.lineWidth = w * S * (.6 + .4 * a); c.beginPath(); c.moveTo(X, y0); c.quadraticCurveTo(X + b, (y0 + y1) / 2, X, y1); c.stroke(); } } c.restore(); } });
  for (let i = 0; i < 6; i++) particle({ x, y, z, vx: (rnd() - .5) * 3, vy: (rnd() - .5) * 3, vz: 20 + rnd() * 50, grav: 190, life: .5, size: 1.6 + rnd() * 1.8, color: '#a81c10' }); }
function tmbBite(t, m) { if (!t.alive) return; dmgMonster(t, P.power * m, { ally: true, color: '#ffd27a' }); applyDot(t, 3, P.power * .1, SKM); tmbClaw(t.x, t.y, t.def.h * .5, .8, rnd() < .5 ? 1 : -1); tmSwishSnd(.7); }
// ① 공격 명령: 동료의 돌격 뒤로 늑대 넷이 좌우에서 차례로 뛰어들어 문다
function tmHunt(fn0) { return function (a, lv) {
  const t = nearestMon(a.x, a.y, 2.6) || nearestMon(P.x, P.y, 7); if (!t) return noTarget(); if (petAllies().length) fn0(a, lv); else sfx('flute');
  const dx = t.x - P.x, dy = t.y - P.y, l = Math.hypot(dx, dy) || 1;
  for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, w = 1.5 + (i >> 1) * .9, x0 = P.x - dy / l * sd * w - dx / l * 1.6, y0 = P.y + dx / l * sd * w - dy / l * 1.6;
    later(.1 + i * .16, () => { const q = t.alive ? t : nearestMon(t.x, t.y, 5); if (!q) return; tmbRun('mon_qwo', x0, y0, q.x - dy / l * sd * .3, q.y + dx / l * sd * .3, .46, 1.75, 1); later(.4, () => { tmbBite(q, .8); shake(2); }); }); } }; }
// ② 유인 먹이: 모인 먹잇감을 늑대 여섯이 사방에서 가로지르며 덮친다
function tmBait(fn0) { return function (a, lv) { fn0.apply(this, arguments); const [bx, by] = landingPoint(a);
  for (let i = 0; i < 6; i++) later(.55 + i * .11, () => { const an = i * 2.4 + .5, X = Math.cos(an) * 4.2, Y = Math.sin(an) * 4.2; tmbRun('mon_qwo', bx + X, by + Y, bx - X * .35, by - Y * .35, .5, 1.75, 1); later(.36, () => { tmbHit(bx, by, 2.1, .55, {}); tmbClaw(bx + (rnd() - .5) * 1.4, by + (rnd() - .5) * 1.4, 26, .9, i % 2 ? 1 : -1); if (i % 2) shake(3); tmSwishSnd(.8); }); }); }; }
// 야수왕을 그린다: act = walk·run·atk·atk2·stand
function tmbKing(c, x, y, z, act, f, dx, dy, al, s = 3.15) {
  const X = isoX(x, y), Y = isoY(x, y), sx = dx - dy, sy = (dx + dy) * .5, o = { scale: s, alpha: al }, B = Math.sin(time * 2.4);
  if (z > 2) { c.save(); c.fillStyle = `rgba(0,0,0,${.3 * al})`; c.beginPath(); c.ellipse(X, Y, 46, 19, 0, 0, TAU); c.fill(); c.restore(); }
  if (act === 'walk' || act === 'run') return drawA8(c, 'mon_qbe', act === 'run' ? 'move' : 'walk', f, X, Y - z, sx, sy, o);
  if (act === 'stand') { c.save(); c.translate(X, Y); c.scale(1 - B * .006, 1 + B * .012); drawA8(c, 'mon_qb', 'atk', 0, 0, 0, sx, sy, o); c.restore(); return; }
  drawA8(c, 'mon_qb', act, f, X, Y - z, sx, sy, o);
}
function tmbRoar(x, y, R) { sfx('roar'); shake(7); for (let i = 0; i < 3; i++) later(i * .12, () => sonic(x, y, 0, 'rgba(255,214,140,.95)', { half: Math.PI, r1: R, n: 2, dur: .5 })); tmbDust(x, y, 10, 1.3); }
// ③ 겁 주기: 야수왕이 등 뒤에서 뛰어넘어 와 앞을 막고 포효한 뒤 사라진다
function tmScare(fn0) { return function (a, lv) { fn0.apply(this, arguments); const dx = P.fdx, dy = P.fdy, x0 = P.x - dx * 2.6, y0 = P.y - dy * 2.6, x1 = P.x + dx * 1.9, y1 = P.y + dy * 1.9, T = 1.75;
  pfx({ x: x0, y: y0, dur: T, upd: e => { const u = clamp(e.t / .42, 0, 1); e.x = x0 + (x1 - x0) * u; e.y = y0 + (y1 - y0) * u; return e.t >= T; },
    draw: (c, e) => { const u = e.t / .42, al = Math.max(0, Math.min(1, e.t / .12, (T - e.t) / .3)); if (u < 1) tmbKing(c, e.x, e.y, Math.sin(u * Math.PI) * 86, 'atk', 4 + u * 9, dx, dy, al); else tmbKing(c, e.x, e.y, 0, 'atk2', Math.min(20, 3 + (e.t - .42) * 17), dx, dy, al); } });
  later(.42, () => { tmQuake(x1, y1, 1.7); tmThudSnd(1); tmbHit(x1, y1, 2.2, 1.4, { stun: .5 }); shake(5); });
  later(.75, () => { if (!P.alive) return; tmbRoar(x1, y1, 4.6); tmbHit(x1, y1, 4.2, 1.2, { stun: 1, knock: 3 }); for (const m of tmNear(x1, y1, 4.2)) scare(m, 6 + .5 * (lv - 1)); }); }; }
// ④ 광상곡의 끝: 멧돼지 떼가 세 물결로 화면을 가로질러 짓밟는다
function tmStampede() { const dx = P.fdx, dy = P.fdy, px = P.x, py = P.y; sfx('roar');
  for (let w = 0; w < 3; w++) for (let i = 0; i < 5; i++) later(w * .3 + (i % 2) * .09, () => { const s = (i - 2) * 1.15 + (w % 2 ? .5 : 0), X = px - dy * s - dx * 6.5, Y = py + dx * s - dy * 6.5, S = new Set(), pm = SKM;
    tmbRun('mon_qbo', X, Y, X + dx * 14, Y + dy * 14, 1.05, 2.25 + (i % 2) * .15, 0, e => { for (const m of monsters) if (m.alive && !S.has(m) && dxy(m.x, m.y, e.x, e.y) < .85 + m.def.r * .5) { S.add(m); const q = SKM; SKM = pm; try { dmgMonster(m, P.power * 1.1, { ally: true, color: '#ffd27a' }); } finally { SKM = q; } if (!m.def.boss) applyO(m, { stun: .7, knock: 3.5, kx: m.x - dx, ky: m.y - dy }); } });
    if (i === 2) { shake(6); tmThudSnd(.8); } }); }
// ⑤ 유대의 맹세: 야수왕 강림. 곁을 따라다니며 후려치기 → 돌진 → 포효를 차례로 쓴다
function tmKing(fn0) { return function (a, lv) {
  if (petAllies().length) { if (fn0.apply(this, arguments) === false) return false; } const T = 15 + .5 * (lv - 1), id = P.tmKingId = (P.tmKingId || 0) + 1, sm = SKM;
  const K = { x: P.x - P.fdx * 1.8, y: P.y - P.fdy * 1.8, dx: P.fdx, dy: P.fdy, st: 'fall', t0: time, n: 0, next: time + 1.5, f: 0, mv: 0 }; floater(P.x, P.y, '야수왕 강림', '#ffd27a', 20, 112); sfx('transform');
  const hit = (x, y, r, m, o) => { const q = SKM; SKM = sm; try { tmbHit(x, y, r, m, o); } finally { SKM = q; } }, go = (st, x) => Object.assign(K, { st, t0: time }, x || {}), face = (x, y) => { const l = Math.hypot(x - K.x, y - K.y) || 1; K.dx = (x - K.x) / l; K.dy = (y - K.y) / l; return l; };
  pfx({ x: K.x, y: K.y, dur: T + 1, upd: e => { const dt = Math.min(.05, Math.max(0, time - (K.pt ?? time))); K.pt = time; const u = time - K.t0; if (P.tmKingId !== id || !P.alive || !TMR.on() || e.t >= T + .9) return true;
      if (K.st === 'fall') { if (u >= .5 && !K.land) { K.land = 1; tmQuake(K.x, K.y, 2.2, 1.4); tmThudSnd(1.2); hit(K.x, K.y, 3, 2.5, { stun: 1, knock: 4 }); shake(9); tmbDust(K.x, K.y, 14, 1.5); } if (u > .75) go('idle'); }
      else if (K.st === 'idle') { const tx = P.x - P.fdx * 1.2 + P.fdy * 1.5, ty = P.y - P.fdy * 1.2 - P.fdx * 1.5, d = Math.hypot(tx - K.x, ty - K.y); K.mv = d > .5 ? d : 0;
        if (d > 14) { K.x = tx; K.y = ty; } else if (K.mv) { face(tx, ty); const sp = Math.min(d, Math.min(9, 2 + d * 2.2) * dt); K.x += K.dx * sp; K.y += K.dy * sp; K.f += dt * (d > 1.6 ? 24 : 17); if (rnd() < .15) tmbDust(K.x, K.y); }
        if (e.t < T && time >= K.next) { const t = nearestMon(K.x, K.y, 8); if (!t) K.next = time + .3; else { const l = face(t.x, t.y), k = K.n++ % 3; if (k === 1) go('dash', { fx: K.x, fy: K.y, tx: K.x + K.dx * Math.min(9, l + 2.5), ty: K.y + K.dy * Math.min(9, l + 2.5), S: new Set() }); else if (k === 2) go('roar', { done: 0 }); else go('leap', { fx: K.x, fy: K.y, tx: t.x - K.dx * (t.def.r * .5 + .7), ty: t.y - K.dy * (t.def.r * .5 + .7), done: 0 }); } } }
      else if (K.st === 'leap') { const q = Math.min(1, u / .5); K.x = K.fx + (K.tx - K.fx) * q; K.y = K.fy + (K.ty - K.fy) * q; if (q >= 1 && !K.done) { K.done = 1; const X = K.x + K.dx * .8, Y = K.y + K.dy * .8; hit(X, Y, 2.1, 3, { stun: .6, knock: 2 }); tmQuake(X, Y, 1.7); tmThudSnd(1); tmbClaw(X, Y, 30, 1.7, 1); shake(6); } if (u > .85) { go('idle'); K.next = time + .6; } }
      else if (K.st === 'dash') { const D = .55, q = Math.min(1, u / D); K.x = K.fx + (K.tx - K.fx) * q; K.y = K.fy + (K.ty - K.fy) * q; K.f += dt * 30; tmbDust(K.x, K.y, 1, 1.3); for (const m of monsters) if (m.alive && !K.S.has(m) && dxy(m.x, m.y, K.x, K.y) < 1.25 + m.def.r * .5) { K.S.add(m); const z = SKM; SKM = sm; try { dmgMonster(m, P.power * 2.4, { ally: true, color: '#ffd27a' }); } finally { SKM = z; } if (!m.def.boss) applyO(m, { stun: .6, knock: 5, kx: K.fx, ky: K.fy }); tmQuake(m.x, m.y, .7, .5); shake(4); } if (q >= 1) { go('idle'); K.next = time + .6; } }
      else if (K.st === 'roar') { if (u > .4 && !K.done) { K.done = 1; tmbRoar(K.x, K.y, 4.4); hit(K.x, K.y, 4, 1.6, { stun: 1 }); for (const p of petAllies()) { p.spCd = 0; p.cd = Math.min(p.cd, .1); p.buffT = Math.max(p.buffT || 0, 3); } } if (u > 1.05) { go('idle'); K.next = time + .6; } }
      e.x = K.x; e.y = K.y; return false; },
    draw: (c, e) => { const u = time - K.t0, al = Math.max(0, Math.min(1, e.t / .15, (T + .9 - e.t) / .6));
      if (K.st === 'fall') tmbKing(c, K.x, K.y, u < .5 ? 190 * (1 - (u / .5) ** 2) : 0, 'atk', Math.min(14, 5 + u * 14), K.dx, K.dy, al); else if (K.st === 'leap') tmbKing(c, K.x, K.y, Math.sin(Math.min(1, u / .5) * Math.PI) * 60, 'atk', Math.min(23, 3 + u * 22), K.dx, K.dy, al); else if (K.st === 'dash') tmbKing(c, K.x, K.y, 0, 'run', K.f, K.dx, K.dy, al); else if (K.st === 'roar') tmbKing(c, K.x, K.y, 0, 'atk2', Math.min(22, 2 + u * 19), K.dx, K.dy, al); else tmbKing(c, K.x, K.y, 0, K.mv > 1.6 ? 'run' : K.mv ? 'walk' : 'stand', K.f, K.dx, K.dy, al); } });
}; }
let TMB_T = 0; function tmbLoad() { if (!TMR.on() || time < TMB_T) return; TMB_T = time + 4; const L = i => (P.skills['0:' + i] || 0) > 0; if (L(5) || L(6)) a8Want('mon_qwo_'); if (L(15)) a8Want('mon_qbo_'); if (L(14) || L(23)) { a8Want('mon_qb_'); if (L(23)) a8Want('mon_qbe_'); } }

/* ----- the tree ----- */
function tamerRework() {
  const C = CLASSES.tamer, F = C.forms[0], S = F.s, OI = {}; for (let i = 0; i < 26; i++) OI[i] = ICONS[`tamer:0:${i}`];
  const by = n => Object.assign({}, S.find(s => s && s.name === n) || {});
  const M = (act, x) => Object.assign({ tmMo: act }, x || {});
  Object.assign(C, { tag: '근접 채찍 · 피리 · 동료 둘 ⇄ 정령 소환', weapon: '채찍',
    desc: '채찍과 피리로 싸우는 조련사. 채찍으로 적에게 낙인을 찍고 끌어오며, 길들인 동료 둘을 피리로 지휘하고 돌봅니다. 낙인 찍힌 적은 동료에게 더 큰 피해를 받고, 날씨에 따라 동료의 싸움 방식이 바뀝니다. 변신하면 정령과 계약한 정령사가 되어 불·물·바람·번개의 정령을 부립니다.' });
  F.basic = { type: 'melee', range: 3, cd: .72, mult: 1, delay: .19, spark: '#ffe2b0' };
  // 소환사 → 정령사: the second form is now called the spirit master everywhere it is shown
  Object.assign(C, { alt: '정령사', altRo: '정령사로' }); C.desc = C.desc.replace(/소환사/g, '정령사');
  const spRen = () => { for (const s of C.forms[1].s) if (s && s.desc) s.desc = s.desc.replace(/소환사/g, '정령사'); }; spRen(); setTimeout(spRen, 0);
  const D = [
    // ① 채찍술
    M('combo', { name: '채찍 연타', g: '鞭', mp: 8, cd: 3, rng: 3.4, fn: tmCombo, desc: '채찍을 세 번 휘둘러 앞쪽 3.4칸 줄 위의 적에게 각 90% 피해와 출혈. 맞은 적에게 8초 동안 낙인(동료에게 받는 피해 35% 증가)' }),
    M('pull', { name: '휘감아 끌기', g: '纏', mp: 12, cd: 8, rng: 6, fn: tmPull, desc: '채찍을 뻗어 6칸 안의 적을 휘감아 내 앞으로 끌어오며 160% 피해와 1.5초 기절. 보스는 끌려오지 않고 2초 동안 그 자리에 묶임' }),
    M('spin', { name: '회전 채찍', g: '旋', mp: 16, cd: 9, fn: tmSpin, desc: '채찍을 크게 두 바퀴 휘둘러 주변 2.5칸의 적에게 130%씩 두 번 피해, 밀쳐내고 낙인' }),
    M('ovh', { name: '낙인 폭발', g: '爆', mp: 26, cd: 16, fn: tmBrandBlast, desc: '채찍으로 땅을 내려쳐 주변 8칸 안의 낙인을 한꺼번에 터뜨림: 낙인마다 반경 1.6칸에 220% 피해와 1초 기절, 곁의 동료 하나마다 피해 +60%. 낙인이 없으면 앞쪽 땅만 내려쳐 150%' }),
    // ② 지휘
    M('flute', by('테이밍')), M('point', Object.assign(by('공격 명령'), { fn: tmHunt(by('공격 명령').fn), desc: '피리 신호로 동료 모두가 조준한 적에게 달려들어 각 250% 피해와 1초 기절, 8초 동안 그 적만 노림. 이어서 늑대 넷이 좌우에서 차례로 뛰어들어 각 80% 피해와 출혈 · 동료가 없어도 늑대는 달려감' })),
    M('throw', Object.assign(by('유인 먹이'), { fn: tmLater(tmBait(baitThrow), .4), desc: by('유인 먹이').desc + ' · 뒤이어 늑대 여섯이 사방에서 가로지르며 각 55% 범위 피해' })), M('flute', by('귀환의 휘파람')),
    // ③ 치료·이동
    M('pet', by('쓰다듬기')),
    M('leap', { name: '채찍 그네', g: '鞦', mp: 12, cd: 7, rng: 7, fn: tmSwing, desc: '채찍을 최대 7칸 앞에 걸고 그네 타듯 날아가 내려앉으며 주변 1.6칸에 140% 피해와 0.5초 기절 · 날아가는 동안 보스의 기술을 받지 않음' }),
    M('flute', { name: '치유의 선율', g: '癒', mp: 22, cd: 20, fn: tmHealSong, desc: '6초 동안 피리를 불며 천천히 걸음. 나와 동료 모두 매초 생명력 6% 회복, 시작할 때 기절 해제' }),
    M('sprint', { name: '야수 질주', g: '疾', mp: 18, cd: 10, rng: 8, fn: tmBeastRun, desc: '동료와 함께 앞으로 8칸 내달려 길 위의 적에게 200% 피해와 넘어뜨림(1초 기절), 곁에서 달리는 동료도 140%로 들이받음. 동료가 없으면 4칸 · 달리는 동안 보스의 기술을 받지 않음' }),
    // ④ 피리 협동
    M('flute', Object.assign(by('협동: 음표 세례'), { name: '음표 세례' })), M('flute', Object.assign(by('협동: 사냥 신호'), { name: '사냥 신호' })),
    M('flute', Object.assign(by('겁 주기'), { fn: tmScare(by('겁 주기').fn), desc: '피리를 날카롭게 불면 야수왕이 등 뒤에서 뛰어넘어 와 앞을 막아섬: 내려앉으며 140% 피해, 이어 포효로 주변 4.2칸에 120% 피해·1초 기절·밀쳐내기. 겁먹은 적은 6초 동안 주는 피해 30% 감소' })), M('flute', by('광상곡')),
    // ⑤ 날씨 (toggles)
    by('맑은 날'), by('안개 낀 새벽'), by('비바람 치는 날'), by('변덕스러운 날'),
    // ⑥ 버프
    M('cheer', { name: '격려하기', g: '鬪', mp: 18, cd: 22, fn: tmCheer, desc: '잘한다고 북돋아 20초 동안 동료의 공격력 35%·치명타 확률 20%, 공격 속도·이동 속도 35% 증가 (레벨이 오를수록 더 강해짐)' }),
    M('throw', Object.assign(by('매운 먹이'), { fn: tmLater(spicyFood, .4, () => petAllies().length || noPets()) })),
    M('cheer', Object.assign(by('야성 각성'), { desc: (by('야성 각성').desc || '') + ' · 동료가 특수 기술을 쓸 때마다 정신력 2% 회복' })),
    M('cheer', Object.assign(by('유대의 맹세'), { cd: 45, fn: tmKing(by('유대의 맹세').fn), desc: '유대에 응답해 거대한 야수왕이 하늘에서 내려앉아(250%) 15초 동안 함께 싸움: 뛰어올라 후려치기 300% → 들이받는 돌진 240% → 포효 160%·기절을 차례로 씀 · 12초 동안 살아 있는 동료 하나마다 내 공격력 8%·치명타 4%·받는 피해 감소 5%, 동료 생명력 15% 회복 · 쓸 때 곁의 동료 하나마다 정신력 15% 회복' }))
  ];
  if (D[4].fn !== tame) D[4].fn = tame;
  const IC = [OI[16], OI[17], OI[9], OI[19], OI[0], OI[1], OI[2], OI[3], OI[4], OI[5], OI[13], OI[10], OI[12], OI[14], OI[18], OI[15], OI[20], OI[21], OI[22], OI[23], OI[6], OI[7], OI[24], OI[25]];
  for (let i = 0; i < 24; i++) { const o = D[i], s = S[i] || (S[i] = {}); for (const k of Object.keys(s)) delete s[k]; Object.assign(s, { cd: 0 }, o); delete s.req; delete s.pre; if (IC[i] != null) ICONS[`tamer:0:${i}`] = IC[i]; }
  S.length = 24;
  const LINES = [['채찍술', '#ffb070', [0, 1, 2, 3]], ['지휘', '#ffd27a', [4, 5, 6, 7]], ['치료·이동', '#9fe39a', [8, 9, 10, 11]], ['피리 협동', '#ffe08a', [12, 13, 14, 15]], ['날씨', '#9fc8ff', [16, 17, 18, 19]], ['버프', '#ff9ac8', [20, 21, 22, 23]]];
  for (const [, , L] of LINES) L.forEach((i, k) => { S[i].req = [1, 3, 6, 9][k]; S[i].pre = k ? [[L[k - 1], 2]] : []; });
  for (const i of [3, 15, 19]) S[i].req = 10;
  SK_LINES.tamer[0] = LINES;
  try { const o = {}; for (const [nm, col, ids] of LINES) { LINE_COL[nm] = col; for (const i of ids) o[S[i].name] = nm; } SK_LINE.tamer[0] = o; } catch (_) { }
  try { FORM_W.tamer[0] = ['가죽 채찍', '가시 채찍', '흑철 채찍', '맹수왕의 채찍']; } catch (_) { }
  CHAR_OPT.char_tamer_0 = { real: 1, sh: 13 };
  // hooks
  const FX0 = fx; fx = function (k, x, y, o) { if (k === 'fx_slash' && TMR.on()) return tmbClaw(x, y, (o && o.z) || 24, Math.min(1.4, ((o && o.size) || 110) / 125), o && o.flip ? -1 : 1); return FX0.apply(this, arguments); };   // beasts leave claw marks, not sword light
  const SM0 = skMotion; skMotion = function (sk) { if (TMR.on() && sk) { if (sk.tog || !sk.tmMo) { P.skT = 99; return; } if (sk.tmMo === 'sprint' || sk.tmMo === 'leap' || !P.dash) { tmMo(sk.tmMo); return; } } return SM0.apply(this, arguments); };
  const BA0 = basicAttack; basicAttack = function (t) { if (TMR.on() && t && t.alive && !(mainSkillIdx() >= 0)) return tmBasic(t); return BA0.apply(this, arguments); };
  const DA0 = drawAlly; drawAlly = function (c, a) {
    const f3 = spIs3D(a); let z0 = a.z;
    if (f3) { const b = spBob(a); a.z = (a.z || 0) + b; try { spUnder(c, a, b); } catch (_) { } }
    let r; try { r = DA0.apply(this, arguments); } finally { if (f3) a.z = z0; }
    try { if (f3) { const b = spBob(a); a.z = (z0 || 0) + b; spEyes(c, a); a.z = z0; } } catch (_) { a.z = z0; } return r; };
  const UA0 = updAllies; updAllies = function (dt) { UA0(dt); try { tmTick(dt); } catch (e) { console.warn('tmTick', e); } };
  const RC0 = recalc; recalc = function () { const r = RC0.apply(this, arguments); if (P && P.tmChan && P.tmChan.walk && time < P.tmChan.until) P.speed *= .4; return r; };
  const UM0 = updMonster; updMonster = function (m, dt) { if (m.tmRoot > time) { const x = m.x, y = m.y, r = UM0.apply(this, arguments); m.x = x; m.y = y; return r; } return UM0.apply(this, arguments); };
  const PS0 = petSpecial; petSpecial = function (a, t) { const r = PS0.apply(this, arguments); if (TMR.on() && (P.awaken || 0) > time) P.mp = Math.min(P.maxmp, P.mp + P.maxmp * .02); return r; };
  const rh = S[15].fn; S[15].fn = function () { const r = rh.apply(this, arguments); if (r !== false) { P.tmChan = { until: time + 3.3, walk: 0 }; later(3.2, () => { if (P.alive && TMR.on()) tmStampede(); }); } return r; }; S[15].desc = (S[15].desc || '').replace('연속 80% 피해', '연속 80% 피해, 끝에 멧돼지 떼가 세 물결로 화면을 가로질러 각 110%로 짓밟음');
  const bo = S[23].fn; S[23].fn = function (a, lv) { const r = bo.apply(this, arguments); if (r !== false) { const n = petAllies().length; if (n) { const g = Math.round(P.maxmp * .15 * n); P.mp = Math.min(P.maxmp, P.mp + g); floater(P.x, P.y, `+${g} MP`, '#8fb6e6', 14, 96); } } return r; };
  const SD0 = saveData; saveData = function () { const d = SD0.apply(this, arguments); if (d && P) d.tm5 = P.tm5 || 0; return d; };
  const SG0 = startGame; startGame = function (cls, save) {
    const r = SG0.apply(this, arguments); try { for (const s of CLASSES.tamer.forms[1].s) if (s && s.desc) s.desc = s.desc.replace(/소환사/g, '정령사'); } catch (_) { }
    P.tm5 = save ? (save.tm5 || 0) : 1;
    if (P.cls === 'tamer' && P.tm5 < 1) {   // the whip tree replaced the old one: its points come back once
      let n = 0; for (const k in P.skills) if (k.startsWith('0:')) { n += P.skills[k] || 0; delete P.skills[k]; }
      P.skills['0:0'] = 1; P.spts = (P.spts || 0) + Math.max(0, n - 1);
      if (P.bars && P.bars[0]) P.bars[0] = P.bars[0].map(() => null); if (P.atk && P.atk[0]) P.atk[0] = [null, null, null, null];
      if (P.tog) for (const k in P.tog) if (k.startsWith('0:')) delete P.tog[k];
      setTimeout(() => toast('조련사 스킬이 채찍술·지휘·치료·이동·피리 협동·날씨·버프 24개로 새로 바뀌어 조련사 스킬 포인트를 모두 돌려받았어요', 'gold'), 1800);
    }
    P.tm5 = 1; return r;
  };
}

/* tamed companions follow the tamer into towns: the monsters' "keep out of the safe ring" rule does not apply to them */
{ const ME0 = moveEntity; moveEntity = function (e, dx, dy, mon) { return ME0.call(this, e, dx, dy, mon && !(e && e.kind === 'pet')); };
  const NT0 = navTo; navTo = function (e, gx, gy, step, mon, dt) { return NT0.call(this, e, gx, gy, step, mon && !(e && e.kind === 'pet'), dt); }; }
// companions keep a little room between each other (and from the tamer) instead of stacking on one spot
{ const UAp = updAllies; updAllies = function (dt) { UAp.apply(this, arguments); try { if (!P || P.cls !== 'tamer') return; const ps = allies.filter(a => a.kind === 'pet' && !a.dead);
    for (let i = 0; i < ps.length; i++) { const a = ps[i];
      for (let j = i + 1; j < ps.length; j++) { const b = ps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), want = (a.def.r + b.def.r) * .5 + .45; if (d < want) { const ux = d > 1e-3 ? dx / d : Math.cos(i + j), uy = d > 1e-3 ? dy / d : Math.sin(i + j), push = Math.min(.08, (want - d) * .5);
        moveEntity(a, -ux * push, -uy * push, false); moveEntity(b, ux * push, uy * push, false); } }
      const dx = a.x - P.x, dy = a.y - P.y, d = Math.hypot(dx, dy), want = a.def.r * .5 + .55; if (d < want) { const ux = d > 1e-3 ? dx / d : 1, uy = d > 1e-3 ? dy / d : 0; moveEntity(a, ux * Math.min(.06, want - d), uy * Math.min(.06, want - d), false); } } } catch (e) { } }; }
