
/* ===== 창술사 · 피어스 스러스트 임팩트를 실제처럼 (2026-12-22) =====================================================
   전에는 만화식 노란 창빛(ln_pierce) · 네모 불티 · 맞은 몬스터가 0.4초 동안 파랗게 물듦 · 끝에 파란 별빛(fx_hit)이 겹쳐 가짜 같았다. 모두 걷어 내고:
   1) 창날이 지나간 짧은 쇠빛 잔상  2) 창끝이 찢고 나간 공기와 먼지 줄기  3) 바람에 긁힌 땅과 차례로 일어나는 흙먼지
   4) 창끝이 닿는 순서대로 몬스터 등 뒤로 뚫고 나가는 흙먼지·돌 부스러기, 쇠가 부딪친 작은 불똥
   먼지 그림은 3차원 유체 계산으로 만든 것(anim/prc_*.webp). 다른 스킬의 효과는 그대로다. */
const PRC = { on: 0, sup: 0, q: [], scars: [], sparks: [], SPD: 62 };   // SPD: 창끝 바람이 나아가는 빠르기(칸/초)
const PRC_BL = { prc_jet: '7cfff10d5b8ba5a8afce065e48d71a4f', prc_burst: 'a3b083834707f30f05f36ac8f4355a36', prc_puff: '8ec5fdfafc4b921815437a77313f17db', prc_scar: '27e0268a654c284ba7c80898e92bcb56', prc_bow: '538bfa639dd0b78922d02f54d9927b2f' };   // 아티팩트는 파일 칸이 가득 차 따로 올린 자료로 읽는다
const PRC_A = {};
(function () { const M = { prc_jet: { n: 14, fw: 640, fh: 140 }, prc_burst: { n: 14, fw: 308, fh: 224 }, prc_puff: { n: 14, fw: 220, fh: 150 }, prc_scar: { n: 1, fw: 640, fh: 64 }, prc_bow: { n: 12, fw: 420, fh: 228 } }, gh = /github\.io$|^127\.|^localhost$/.test(location.hostname);
  for (const k in M) { const img = new Image(); img.onload = () => { PRC_A[k] = Object.assign({ img }, M[k]); }; img.src = !gh && PRC_BL[k] ? '/_blob/' + PRC_BL[k] : 'anim/' + k + '.webp'; } })();
const prcReady = () => PRC_A.prc_jet && PRC_A.prc_burst && PRC_A.prc_puff;
// 처음 몇 장은 빠르게(터지는 순간), 뒤는 천천히(먼지가 가라앉음)
function prcFrame(t, dur, n) { const p = Math.min(1, t / dur); return Math.min(n - 1.001, Math.pow(p, .62) * (n - 1)); }
function prcPuff(x, y, s, at, al = 1) { if (PRC.q.length > 70) return; PRC.q.push({ k: 'puff', x, y, s, t0: at ?? time, d: .75 + rnd() * .35, v: (rnd() * 3) | 0, f: rnd() < .5 ? -1 : 1, al }); }
function prcSparks(x, y, z, dx, dy, n, at) { for (let i = 0; i < n; i++) { const a = (rnd() - .5) * 1.5, c = Math.cos(a), s = Math.sin(a), v = 3 + rnd() * 7.5;
  PRC.sparks.push({ x, y, z, vx: (dx * c - dy * s) * v, vy: (dy * c + dx * s) * v, vz: -10 + rnd() * 150, t0: at + rnd() * .02, d: .14 + rnd() * .3, w: .7 + rnd() * .8 }); } }
// 창을 내지르는 순간
function prcThrust(x, y, dx, dy, len) { const t0 = time, low = OPT && OPT.fxLow;
  PRC.q.push({ k: 'steel', x, y, dx, dy, t0, d: .13 }, { k: 'jet', x, y, dx, dy, len, t0, d: .72 });
  PRC.scars.push({ x, y, dx, dy, len, t0, d: 2.6, f: rnd() < .5 ? -1 : 1 }); if (PRC.scars.length > 5) PRC.scars.shift();
  prcPuff(x - dx * .75, y - dy * .75, .62, t0 - .02, .9);   // 뒷발이 땅을 박찬 자리
  if (!low) for (let s = 1.5; s < len - .4; s += 1.25 + rnd() * .5) { const o = (rnd() - .5) * .3; prcPuff(x + dx * s - dy * o, y + dy * s + dx * o, .36 + rnd() * .2, t0 + s / PRC.SPD + .015, .62); } }
// 창끝이 몬스터를 꿰뚫는 순간 (가까운 적부터 차례로)
function prcHit(m) { const dx = PRC.dx, dy = PRC.dy, d = Math.max(0, (m.x - PRC.x) * dx + (m.y - PRC.y) * dy), t0 = time + d / PRC.SPD, h = m.def.h || 44, z = Math.min(46, h * .5), big = clamp((m.def.scale || 1) * (.72 + (m.def.r || .4) * .6), .8, 1.7);
  m.prc = { t: t0, dx, dy }; m.flash = 0;
  PRC.q.push({ k: 'burst', x: m.x, y: m.y, z, dx, dy, s: big, t0, d: .7 + rnd() * .15, f: rnd() < .5 ? -1 : 1 });
  prcSparks(m.x - dx * .12, m.y - dy * .12, z, dx, dy, 7, t0); prcPuff(m.x + dx * .3, m.y + dy * .3, .5 * big, t0 + .03, .8); }

{ const L0 = lineHit; lineHit = function (x, y, dx, dy, len, w, mult, o) {
    if (!(P && P.cls === 'lance' && o && o.color === '#dfe8f2' && len > 5 && prcReady())) return L0.apply(this, arguments);
    PRC.on = 1; PRC.x = x; PRC.y = y; PRC.dx = dx; PRC.dy = dy; try { return L0.apply(this, arguments); } finally { PRC.on = 0; } }; }
{ const D0 = dmgMonster; dmgMonster = function (m, base, o) { const was = m && m.alive, ch = was && P && P.dash && P.prcCh && !(o && (o.dot || o.ally)) && PRC_A.prc_bow;
    if (ch) {   // 돌진으로 뚫고 지나갈 때: 앞의 적은 창길 양옆으로 갈라져 튕겨 난다
      const sd = (m.x - P.x) * -P.dash.dy + (m.y - P.y) * P.dash.dx, g = Math.abs(sd) < .3 ? (PRC.alt = -(PRC.alt || 1)) : sd > 0 ? 1 : -1; let dx = P.dash.dx * .88 - P.dash.dy * g * .47, dy = P.dash.dy * .88 + P.dash.dx * g * .47; const l = Math.hypot(dx, dy) || 1; PRC.on = 1; PRC.x = m.x; PRC.y = m.y; PRC.dx = dx / l; PRC.dy = dy / l; }
    let r; try { r = D0.apply(this, arguments); if (ch) { prcHit(m); if (!m.def.boss && !m.def.sb && !m.def.brk) { hhLaunch(m, m.x - PRC.dx, m.y - PRC.dy, m.alive ? 1.25 : 2, 0); m.hhUntil = 0; } } } finally { if (ch) PRC.on = 0; }
    if (ch) return r;
    try { if (PRC.on && was) prcHit(m); else if (m && m.prc && was && !(o && o.dot)) m.prc = null; } catch (_) { } return r; }; }
// 피어스가 맞는 동안, 그리고 피어스에 맞은 몬스터가 튕겨 날아갈 때는 만화식 별빛·고리·빛 알갱이·동그란 먼지를 쓰지 않는다
{ const F0 = fx; fx = function (key) { if (PRC.sup || PRC.on && key === 'fx_hit') return; return F0.apply(this, arguments); }; }
{ const Q0 = particle; particle = function (o) { if (o && o.glow && (PRC.sup || P && P.prcCh && P.dash && o.size === 5)) return; return Q0.apply(this, arguments); }; }
{ const R0 = hhRing; hhRing = function () { if (PRC.sup) return; return R0.apply(this, arguments); }; }
{ const U0 = hhDust; hhDust = function (x, y, n, s = 1) { if (!PRC.sup) return U0.apply(this, arguments); if (n >= 3) prcPuff(x, y, .5 + .22 * s, time, .85); }; }
{ const B0 = hhBurst; hhBurst = function (m) { if (!(m.prc && time < m.prc.t + 3)) return B0.apply(this, arguments); PRC.sup = 1; try { B0.apply(this, arguments); m.flash = 0; } finally { PRC.sup = 0; } }; }
{ const Y0 = hhFly; hhFly = function (m) { if (!(m.prc && time < m.prc.t + 3)) return Y0.apply(this, arguments); PRC.sup = 1; try { return Y0.apply(this, arguments); } finally { PRC.sup = 0; } }; }
// 맞은 몬스터: 파랗게 물들지 않고, 창끝이 닿는 순간만 아주 짧게 밝아졌다가 제 색으로 돌아온다
{ const A0 = drawA8; drawA8 = function (c, base, act, f, x, y, sdx, sdy, o) { const m = PRC.cur; if (m && o && o.tints) { const q = time - m.prc.t; o.tints = q >= 0 && q < .055 ? [['#fff3dc', .5 * (1 - q / .055)]] : null; } return A0.apply(this, arguments); };
  const M0 = drawMonSprite; drawMonSprite = function (c, m) { if (!(m.prc && time < m.prc.t + 1.2)) return M0.apply(this, arguments); PRC.cur = m; try { return M0.apply(this, arguments); } finally { PRC.cur = null; } }; }

// 창빛 원뿔(ln_real) 대신 새 효과로
{ const LL = lfxLance; lfxLance = function (o) { if (o && o.kind === 'pierce' && prcReady()) { prcThrust(o.x, o.y, o.dx, o.dy, o.len); return; } return LL.apply(this, arguments); }; }

/* 랜스 차지 · 돌격 찌르기 (2026-12-22): 노란 초승달과 별 대신, 돌진하는 쪽으로 공기가 눌려 원뿔 모양의 공기층이 생기고(초음속기의 수증기 원뿔과 같은 모양)
   몸이 그 안에서 적진을 뚫고 나간다. 지나간 길에는 먼지 줄기와 긁힌 땅, 양옆으로 갈라지는 흙먼지가 남고, 멈추는 순간 공기층이 앞으로 터져 나간다 */
{ const U0 = LFX_UPD.lcharge; LFX_UPD.lcharge = function (e, dt) {
    if (!PRC_A.prc_bow || !prcReady()) return U0.apply(this, arguments);
    if (!e.on0) { e.on0 = 1; P.prcCh = 1; e.ta = time; e.px = e.x; e.py = e.y; e.gap = 0; prcPuff(e.x - e.dx * .5, e.y - e.dy * .5, .95, time, 1); prcPuff(e.x - e.dx * .9 + e.dy * .3, e.y - e.dy * .9 - e.dx * .3, .7, time + .02, .9); }
    // 창을 돌리며 뛰던 동작 대신, 몸을 낮추고 창을 앞으로 뻗은 찌르기 자세(기본 찌르기 3~5번째 장면)를 유지한 채 곧게 나아간다
    if (P.dash && A8_MAN.char_lance_0_atk_SE) { const fd = skDur('char_lance_0_atk_SE') / A8_MAN.char_lance_0_atk_SE.n;
      if (!e.pose) { e.pose = 1; const d = P.dash; d.speed *= d.t / .44; d.t = .44; if (!A8.char_lance_0_atk_SE) a8Want('char_lance_0_atk_'); }
      P.skA = 'atk'; P.skT = (e.t < .06 ? 2.2 : 3.4 + Math.min(1.4, (e.t - .06) * 3.6)) * fd; P.fdx = e.dx; P.fdy = e.dy; }
    if (P.dash) { e.x1 = P.x; e.y1 = P.y; e.on = 1; e.gap += Math.hypot(P.x - e.px, P.y - e.py); e.px = P.x; e.py = P.y;
      if (e.gap > .55) { e.gap = 0; const low = OPT && OPT.fxLow; for (const g of low ? [rnd() < .5 ? 1 : -1] : [1, -1]) { const w = .42 + rnd() * .25; prcPuff(P.x - e.dx * .3 - e.dy * w * g, P.y - e.dy * .3 + e.dx * w * g, .42 + rnd() * .22, time + rnd() * .03, .8); } } }
    else if (e.on && !e.hitT) { e.hitT = e.t; e.tb = time; P.prcCh = 0; const L = Math.hypot(e.x1 - e.x, e.y1 - e.y);
      PRC.q.push({ k: 'burst', x: e.x1 + e.dx * .5, y: e.y1 + e.dy * .5, z: 26, dx: e.dx, dy: e.dy, s: 1.5, t0: time, d: .75, f: 1, al: .7 }); prcPuff(e.x1 + e.dx * .5, e.y1 + e.dy * .5, 1.05, time, .95); shake(3);
      if (L > 1) { PRC.scars.push({ x: e.x, y: e.y, dx: e.dx, dy: e.dy, len: L + .6, t0: time - 1, d: 3.2, f: 1 }); if (PRC.scars.length > 5) PRC.scars.shift(); } }
    if (!P.dash && !e.on && e.t > .4) P.prcCh = 0;
    return (e.hitT && e.t - e.hitT > .75) || e.t > 2.4; };
  const D0 = drawLCharge; drawLCharge = function (c, e) { const A = PRC_A.prc_bow, J = PRC_A.prc_jet; if (!A || !J) return D0.apply(this, arguments); if (!e.on) return;
    const xa = isoX(e.x, e.y), ya = isoY(e.x, e.y), xb = isoX(e.x1, e.y1), yb = isoY(e.x1, e.y1), sx = isoX(e.x + e.dx, e.y + e.dy) - xa, sy = isoY(e.x + e.dx, e.y + e.dy) - ya, ang = Math.atan2(sy, sx), up = Math.cos(ang) < 0 ? -1 : 1, D = Math.hypot(xb - xa, yb - ya), q = e.hitT ? e.t - e.hitT : 0;
    c.save(); c.globalCompositeOperation = 'source-over';
    // 지나온 길에 남는 먼지 줄기
    if (D > 20) { const fk = e.hitT ? Math.min(J.n - 1.01, 3 + (q / .75) * (J.n - 4)) : 2.6; c.save(); c.translate(xa, ya - 24); c.rotate(ang); c.scale(1, up); prcSheet(c, J, 0, fk, -14, -Math.max(74, D * .24) / 2, D + 30, Math.max(74, D * .24), .85); c.restore(); }
    // 눌린 공기층: 돌진하는 동안 창끝에서 몸을 감싸고, 멈추면 앞으로 빠져나가며 퍼져 사라진다
    const inn = Math.min(1, (time - e.ta) / .05), out = e.hitT ? 1 - q / .26 : 1;
    if (out > 0) { const g = e.hitT ? 1 + q * 1.7 : .82 + .18 * inn, W = 288 * g, H = W * A.fh / A.fw * 1.02, off = 94 + (e.hitT ? q * 330 : 0), fk = ((time - e.ta) * 34) % A.n;
      c.save(); c.translate(xb, yb - 27); c.rotate(ang); c.scale(1, up);
      const f = Math.floor(fk), w = fk - f, a0 = .92 * inn * out * out; c.globalAlpha = a0 * (1 - w * .5); c.drawImage(A.img, f * A.fw, 0, A.fw, A.fh, off - W * .905, -H / 2, W, H); c.globalAlpha = a0 * w * .5; c.drawImage(A.img, ((f + 1) % A.n) * A.fw, 0, A.fw, A.fh, off - W * .905, -H / 2, W, H);
      c.restore(); }
    c.restore(); }; }

// 그리기: 땅의 긁힌 자국은 바닥에, 먼지·불똥은 위에
{ const G0 = window.btGround; window.btGround = c => { if (G0) G0(c); const S = PRC_A.prc_scar; if (!S || !PRC.scars.length) return;
    for (let i = PRC.scars.length - 1; i >= 0; i--) { const e = PRC.scars[i], t = time - e.t0; if (t > e.d) { PRC.scars.splice(i, 1); continue; }
      const go = Math.min(1, t * PRC.SPD / e.len), k = t / e.d, a = Math.min(1, (1 - k) * 1.8) * .62; if (go <= 0) continue;
      const x0 = isoX(e.x + e.dx * .5, e.y + e.dy * .5), y0 = isoY(e.x + e.dx * .5, e.y + e.dy * .5), L = e.len - .5, ux = isoX(e.x + e.dx * (L + .5), e.y + e.dy * (L + .5)) - x0, uy = isoY(e.x + e.dx * (L + .5), e.y + e.dy * (L + .5)) - y0, W = .62 * e.f, vx = isoX(e.x - e.dy * W, e.y + e.dx * W) - isoX(e.x, e.y), vy = isoY(e.x - e.dy * W, e.y + e.dx * W) - isoY(e.x, e.y);
      c.save(); c.globalAlpha = a; c.transform(ux / S.fw, uy / S.fw, vx / S.fh, vy / S.fh, x0, y0); c.drawImage(S.img, 0, 0, S.fw * go, S.fh, 0, -S.fh / 2, S.fw * go, S.fh); c.restore(); } }; }
function prcSheet(c, A, row, fk, X, Y, W, H, al) { const f = Math.floor(fk), w = fk - f; c.globalAlpha = al * (1 - w * w); c.drawImage(A.img, f * A.fw, row * A.fh, A.fw, A.fh, X, Y, W, H); if (w > .03 && f + 1 < A.n) { c.globalAlpha = al * (1 - (1 - w) * (1 - w)); c.drawImage(A.img, (f + 1) * A.fw, row * A.fh, A.fw, A.fh, X, Y, W, H); } }
{ const T0 = window.btTop; window.btTop = c => { if (T0) T0(c); if (!PRC.q.length && !PRC.sparks.length) return;
    c.save();
    for (let i = 0; i < PRC.q.length; i++) { const e = PRC.q[i], t = time - e.t0; if (t > e.d || t < -1) { PRC.q.splice(i--, 1); continue; } if (t < 0) continue;
      if (e.k === 'puff') { const A = PRC_A.prc_puff, X = isoX(e.x, e.y), Y = isoY(e.x, e.y), s = e.s * .92, W = A.fw * s, H = A.fh * s; if (X < -W || X > VW + W || Y < -H || Y > VH + H) continue;
        c.save(); c.translate(X, Y - t * 7); c.scale(e.f, 1); prcSheet(c, A, e.v, prcFrame(t, e.d, A.n), -W / 2, -H * .66, W, H, e.al); c.restore(); continue; }
      const x0 = isoX(e.x, e.y), y0 = isoY(e.x, e.y), sx = isoX(e.x + e.dx, e.y + e.dy) - x0, sy = isoY(e.x + e.dx, e.y + e.dy) - y0, ang = Math.atan2(sy, sx), U = Math.hypot(sx, sy), up = Math.cos(ang) < 0 ? -1 : 1;
      if (e.k === 'jet') { const A = PRC_A.prc_jet, L = U * e.len * 1.02, H = Math.max(58, L * A.fh / A.fw * 1.05);
        c.save(); c.translate(x0, y0 - 30); c.rotate(ang); c.scale(1, up); prcSheet(c, A, 0, prcFrame(t, e.d, A.n), 0, -H / 2, L, H, .95); c.restore(); }
      else if (e.k === 'burst') { const A = PRC_A.prc_burst, s = .46 * e.s, W = A.fw * s, H = A.fh * s;
        c.save(); c.translate(x0, y0 - e.z); c.rotate(ang); c.scale(1, up); prcSheet(c, A, 0, prcFrame(t, e.d, A.n), -W * .07, -H / 2, W, H, e.al || 1); c.restore(); }
      else if (e.k === 'steel') { const k = t / e.d, b = U * (1.1 + 1.9 * Math.min(1, k * 2.6)), a = U * (.25 + 2.3 * Math.max(0, k - .15)), al = (1 - k) * (1 - k); if (b <= a) continue;   // 창날의 움직임 흐림
        c.save(); c.translate(x0, y0 - 31); c.rotate(ang);
        for (const [w, col, q] of [[5.2, '205,212,222', .30], [2.6, '232,237,243', .62], [1, '255,253,246', .9]]) { const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.72, `rgba(${col},${q * al})`); g.addColorStop(1, `rgba(${col},${q * al * .8})`); c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.moveTo(a, 0); c.lineTo(b - 16, -w); c.lineTo(b, 0); c.lineTo(b - 16, w); c.closePath(); c.fill(); }
        c.restore(); } }
    // 불똥: 백열 → 주황 → 검붉게 식으며 떨어지고 땅에서 한 번 튄다
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < PRC.sparks.length; i++) { const e = PRC.sparks[i], t = time - e.t0; if (t > e.d || t < -1) { PRC.sparks.splice(i--, 1); continue; } if (t < 0) continue;
      const at = q => { const g = (1 - Math.exp(-3.2 * q)) / 3.2; let z = e.z + e.vz * q - 260 * q * q; if (z < 0) z = -z * .3; const X = e.x + e.vx * g, Y = e.y + e.vy * g; return [isoX(X, Y), isoY(X, Y) - z]; }, k = t / e.d, A = at(Math.max(0, t - .018)), B = at(t), col = k < .25 ? '255,240,205' : k < .6 ? '255,176,84' : '205,84,30';
      c.globalAlpha = 1; c.strokeStyle = `rgba(${col},${(1 - k * k) * .95})`; c.lineWidth = e.w; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
    c.restore(); }; }
{ const z0 = loadZone; loadZone = function () { PRC.q.length = PRC.scars.length = PRC.sparks.length = 0; return z0.apply(this, arguments); }; }
