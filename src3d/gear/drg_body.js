/* ===== 드래곤 슬래시 (2026-12-24): 선으로 그리던 만화풍 용 대신, 입체로 그려 둔 푸른 기운의 용 =====
   머리는 24방향 그림(art/drg_head.webp), 몸은 비늘 띠(art/drg_body.webp)를 뱀처럼 휘는 길을 따라 잘게 잘라 입힌다.
   몸을 감고 도는 기운 두 가닥은 뒤쪽 반은 몸 뒤에, 앞쪽 반은 몸 앞에 그린다. 피해량과 날아가는 거리는 예전과 같고, 맞는 자리는 용이 보이는 만큼이다(2026-12-24). (그림 만드는 법: src3d/dragon) */
const DRG = { S: 232, SC: 112, AX: 57, BH: 96, LEN: 5.4, W: 10.5, V: 13, D: 8, h: null, b: null };
function drgImg() { if (DRG.h) return DRG.h.naturalWidth && DRG.b.naturalWidth; DRG.h = new Image(); DRG.b = new Image(); DRG.h.src = 'art/drg_head.webp'; DRG.b.src = 'art/drg_body.webp'; return false; }
setInterval(() => { try { if (!DRG.h && started && P && P.cls === 'sword') drgImg(); } catch (_) { } }, 1500);
let DRG_OFF = null;
const swDragonOld = swDragon;
swDragon = function (x0, y0, dx, dy) {
  if (!drgImg()) return swDragonOld(x0, y0, dx, dy);
  const lx = dy, ly = -dx, R = DRG, HOFF = .62, TAIL = R.LEN, FD = .42, sd = rnd() * 6;
  const env = d => Math.min(1, Math.max(0, d / 1.7)), off = d => .40 * Math.sin(d * 1.62 - .4) * env(d), zz = d => 31 + 8 * Math.sin(d * 1.05 + .3) * env(d);
  const wp = d => [x0 + dx * d + lx * off(d), y0 + dy * d + ly * off(d), zz(d)], pt = d => { const [x, y, z] = wp(d); return [isoX(x, y), isoY(x, y) - z]; };
  const e0 = pfx({ x: x0, y: y0, dur: 9, h: 0, hEnd: R.D, tEnd: -1, hit: new Set(), em: 0,
    upd: (e, dt) => { e.h += R.V * dt;
      if (e.tEnd < 0) { const [hx, hy] = wp(Math.min(e.h, e.hEnd)); if (e.h >= e.hEnd || solidAt(hx, hy)) { e.hEnd = Math.min(e.h, e.hEnd); e.tEnd = e.t; drgEnd(wp(e.hEnd), dx, dy); } }
      { const Hn = Math.min(e.h, e.hEnd), front = Hn + (e.tEnd < 0 ? 1.15 : Math.min(1.9, 1.15 + (e.t - e.tEnd) * 5)), back = e.tEnd < 0 ? Hn - TAIL : Hn - TAIL * .5;   // 눈에 보이는 만큼 맞는다: 주둥이 끝부터 꼬리까지, 끝에서는 흩어지는 기운까지
        if (e.tEnd < 0 || e.t - e.tEnd < .24) for (const m of monsters) if (m.alive && !e.hit.has(m)) {
        const rx = m.x - x0, ry = m.y - y0, al = rx * dx + ry * dy, pp = Math.abs(rx * lx + ry * ly - off(al));
        const wd = al > Hn - .6 ? (e.tEnd < 0 ? 1.3 : 1.6) : al > Hn - TAIL * .6 ? 1.15 : .8;   // 머리(뿔·수염)와 흩어지는 끝은 넓고 꼬리는 좁다
          if (al > Math.max(-.5, back) && al < front + m.def.r * .5 && pp < wd + m.def.r * .6) { e.hit.add(m);
          dmgMonster(m, P.power * 3.2, { color: '#9fe0ff' }); applyO(m, { knock: 5, kx: m.x - dx, ky: m.y - dy }); drgHit(m.x, m.y, zz(al), dx, dy); } } }
      e.em -= dt; if (e.em <= 0 && (e.tEnd < 0 || e.t - e.tEnd < .22)) { e.em = .034; const H = Math.min(e.h, e.hEnd);
        { const [px, py] = wp(H); if (e.tEnd < 0 && rnd() < .7) mgPuff({ x: px + lx * (rnd() - .5), y: py + ly * (rnd() - .5), z: 3, vx: (rnd() - .5) * 1.8 - dx * .6, vy: (rnd() - .5) * 1.8 - dy * .6, vz: 5 + rnd() * 9, life: .55 + rnd() * .4, size: 8 + rnd() * 7, grow: 1.9, col: '172,168,160', a: .13 }); }   // 지나간 자리에서 이는 흙먼지
        for (let q = 0; q < 2; q++) { const d = Math.max(0, H - rnd() * TAIL); if (d <= .2) continue; const [px, py, pz] = wp(d);
          if (q) mgPuff({ x: px, y: py, z: pz - 4, vx: (rnd() - .5) * .7, vy: (rnd() - .5) * .7, vz: 8 + rnd() * 12, life: .5 + rnd() * .5, size: 7 + rnd() * 8, grow: 1.9, col: '96,150,205', a: .11 });
          particle({ x: px, y: py, z: pz + (rnd() - .5) * 12, vx: (rnd() - .5) * 1.2 - dx * .8, vy: (rnd() - .5) * 1.2 - dy * .8, vz: 6 + rnd() * 26, grav: -14, life: .3 + rnd() * .5, size: .7 + rnd() * 1, color: rnd() < .4 ? '#f2fbff' : '#7fc4f2', glow: true }); } }
      return e.tEnd >= 0 && e.t - e.tEnd > FD; },
    top: (c, e) => drgDraw(c, e, pt, wp, TAIL, HOFF, FD, sd) });
  // 바닥: 머리를 따라 미끄러지는 푸른 빛과, 스치고 간 자리에 잠깐 남았다 식는 빛줄기
  pfx({ x: x0, y: y0, dur: 9, ground: 1, upd: e => e0.tEnd >= 0 && e0.t - e0.tEnd > .9, draw: (c, e) => { const H = Math.min(e0.h, e0.hEnd), cool = e0.tEnd < 0 ? 0 : Math.min(1, (e0.t - e0.tEnd) / .9); c.save(); c.globalCompositeOperation = 'lighter';
      const [hx, hy] = wp(H), X = isoX(hx, hy), Y = isoY(hx, hy); c.save(); c.translate(X, Y); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 0, 0, 0, 74); g.addColorStop(0, `rgba(70,150,225,${.34 * (1 - cool)})`); g.addColorStop(.5, `rgba(40,100,190,${.13 * (1 - cool)})`); g.addColorStop(1, 'rgba(20,60,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill(); c.restore();
      c.lineCap = 'round'; for (const [w, col, a] of [[13, '30,90,170', .10], [4.5, '80,165,230', .16], [1.3, '205,238,255', .42]]) { let p = null; for (let d = .3; d <= H; d += .22) { const [x, y] = wp(d), q = [isoX(x, y), isoY(x, y)]; if (p) { const age = Math.min(1, (H - d) / 6.5), k = a * Math.pow(1 - age, 1.4) * (1 - cool) * (w < 2 ? .55 + .45 * Math.sin(d * 9 + sd * 3) : 1) * Math.min(1, d); if (k > .008) { c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = w * (1 - age * .5); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } } p = q; } }
      c.restore(); } });
  // 칼끝: 둥근 섬광 대신 앞으로 갈라지는 바람과 안개
  for (let i = 0; i < 12; i++) { const an = Math.atan2(dy, dx) + (rnd() - .5) * 2.1, sp = 1.4 + rnd() * 3.4; particle({ x: x0, y: y0, z: 28 + rnd() * 8, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 8 + rnd() * 40, grav: 120, life: .2 + rnd() * .3, size: .8 + rnd() * 1.1, color: rnd() < .5 ? '#ffffff' : '#9ad4fa', glow: true }); }
  for (let i = 0; i < 9; i++) { const an = Math.atan2(dy, dx) + (i - 4) * .33; mgPuff({ x: x0, y: y0, z: 20, vx: Math.cos(an) * 2, vy: Math.sin(an) * 2, vz: 3 + rnd() * 7, life: .5 + rnd() * .35, size: 8 + rnd() * 7, grow: 2, col: '165,195,225', a: .13 }); }
  try { swDust(x0, y0, 3, .5); } catch (_) { }
};
function drgHit(x, y, z, dx, dy) {   // 물어뜯고 지나가는 타격: 짧은 흰 섬광, 진행 방향으로 튀는 불티, 푸른 안개
  pfx({ x, y, dur: .24, top: (c, e) => { const k = e.t / e.dur; if (k >= 1) return; const X = isoX(x, y), Y = isoY(x, y) - z, a = Math.atan2((dx + dy) * HH, (dx - dy) * HW); c.save(); c.globalCompositeOperation = 'lighter'; c.translate(X, Y); c.rotate(a); c.scale(1.9 - k * .5, .62); rgGlow(c, 0, 0, 15 + 20 * k, '70,150,225', .55 * (1 - k)); rgGlow(c, 0, 0, 7 + 5 * k, '245,252,255', .95 * (1 - k)); c.restore(); c.globalAlpha = 1; } });
  const A = Math.atan2(dy, dx); for (let i = 0; i < 10; i++) { const an = A + (rnd() - .5) * 1.5, sp = 2.5 + rnd() * 5; particle({ x, y, z: z + (rnd() - .5) * 10, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 20 + rnd() * 80, grav: 300, life: .22 + rnd() * .28, size: .9 + rnd() * 1.3, color: rnd() < .55 ? '#ffffff' : '#86c8f5', glow: true }); }
  for (let i = 0; i < 3; i++) mgPuff({ x, y, z: z - 4, vx: dx * 1.6 + (rnd() - .5), vy: dy * 1.6 + (rnd() - .5), vz: 8 + rnd() * 10, life: .45 + rnd() * .3, size: 8 + rnd() * 7, grow: 2, col: '120,165,210', a: .15 });
}
function drgEnd([x, y, z], dx, dy) {   // 끝: 용이 흩어지며 위로 피어오른다
  shake(3); for (let i = 0; i < 22; i++) { const an = rnd() * TAU, sp = .6 + rnd() * 2.6; particle({ x, y, z: z + (rnd() - .5) * 16, vx: Math.cos(an) * sp + dx * 1.8, vy: Math.sin(an) * sp + dy * 1.8, vz: 20 + rnd() * 70, grav: 20, life: .4 + rnd() * .6, size: .8 + rnd() * 1.3, color: rnd() < .5 ? '#ffffff' : '#7cc3f2', glow: true }); }
  for (let i = 0; i < 9; i++) { const an = i / 9 * TAU; mgPuff({ x, y, z: z - 6, vx: Math.cos(an) * 1.5 + dx, vy: Math.sin(an) * 1.5 + dy, vz: 8 + rnd() * 14, life: .6 + rnd() * .4, size: 9 + rnd() * 9, grow: 2.2, col: '110,160,212', a: .14 }); }
}
function drgDraw(c, e, pt, wp, TAIL, HOFF, FD, sd) {
  const R = DRG, H = Math.min(e.h, e.hEnd + .25), k = e.tEnd < 0 ? 0 : Math.min(1, (e.t - e.tEnd) / FD), fade = (1 - k) * (1 - k * .3), grow = .45 + .55 * Math.min(1, e.t / .17), step = .055;
  const W = R.W * grow, kk = W / (.205 * R.SC), hd = H, L = Math.min(TAIL, hd) * (1 - .55 * k), pts = []; for (let d = hd; d >= hd - L && d >= 0; d -= step) pts.push(pt(d)); const n = pts.length; if (n < 6) return;
  // 겹쳐 비치지 않게 따로 한 장에 그린 뒤 얹는다 (용이 있는 자리만큼만)
  const T = c.getTransform(), z = T.a || 1; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; for (const p of pts) { if (p[0] < x1) x1 = p[0]; if (p[0] > x2) x2 = p[0]; if (p[1] < y1) y1 = p[1]; if (p[1] > y2) y2 = p[1]; } const pad = 74 * Math.max(1, R.W / 10.5); x1 -= pad; y1 -= pad; x2 += pad; y2 += pad;
  const bw = Math.ceil((x2 - x1) * z), bh = Math.ceil((y2 - y1) * z); if (!DRG_OFF) DRG_OFF = document.createElement('canvas'); if (DRG_OFF.width < bw || DRG_OFF.height < bh) { DRG_OFF.width = Math.max(DRG_OFF.width, bw); DRG_OFF.height = Math.max(DRG_OFF.height, bh); }
  const o = DRG_OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, bw, bh); o.setTransform(z, 0, 0, z, -x1 * z, -y1 * z); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
  const wAt = u => (u < .06 ? .92 : u < .4 ? 1 + .10 * Math.sin((u - .06) / .34 * Math.PI) : Math.max(.05, 1 - Math.pow((u - .4) / .6, 1.35) * .95)), tan = i => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(n - 1, i + 2)]; return Math.atan2(a[1] - b[1], a[0] - b[0]); };
  // 몸을 감고 도는 기운
  const wisp = (front) => { o.globalCompositeOperation = front ? 'lighter' : 'source-over'; o.lineCap = 'round'; for (let s = 0; s < 2; s++) { let p = null; for (let i = 6; i < n; i += 2) { const u = i / n, ph = i * .115 + s * Math.PI + sd - e.t * 5, up = Math.sin(ph), fr = Math.cos(ph) > 0, a = tan(i), r = W * (1.55 + .35 * Math.sin(i * .07 + s)) * (1 - u * .35), q = [pts[i][0] - Math.sin(a) * up * r, pts[i][1] + Math.cos(a) * up * r]; if (p && fr === front) { const al = Math.sin(Math.min(1, u * 1.05) * Math.PI) * (.35 + .65 * Math.abs(Math.cos(ph))); o.strokeStyle = `rgba(90,165,232,${.28 * al})`; o.lineWidth = 3.4 * (1 - u * .5); o.beginPath(); o.moveTo(p[0], p[1]); o.lineTo(q[0], q[1]); o.stroke(); o.strokeStyle = `rgba(222,243,255,${.75 * al})`; o.lineWidth = 1.05 * (1 - u * .4); o.stroke(); } p = q; } } };
  wisp(false); o.globalCompositeOperation = 'source-over';
  // 몸통: 꼬리부터 목까지
  const i0 = Math.max(1, Math.round(HOFF * R.SC * kk / Math.max(1, Math.hypot(pts[0][0] - pts[Math.min(n - 1, 10)][0], pts[0][1] - pts[Math.min(n - 1, 10)][1]) / 10))), BW = R.b.naturalWidth; let acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let i = n - 1; i >= Math.min(i0, n - 1); i--) { const u = i / Math.max(1, (n - 1)), a = tan(i), w = wAt(u * L / TAIL + (1 - L / TAIL) * u) * kk, sl = acc[i] - acc[i - 1], sw = Math.max(1, sl / kk); let sx = BW - ((acc[i] / kk) % (BW - 8)) - sw; if (sx < 0) sx = 0; o.save(); o.translate((pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2); o.rotate(a); if (Math.cos(a) < 0) o.scale(1, -1); o.drawImage(R.b, sx, 0, sw + 1.5, R.BH, -sl / 2 - .5, -R.AX * w, sl + 1.4, R.BH * w); o.restore(); }
  wisp(true); o.globalCompositeOperation = 'source-over';
  // 머리: 나아가는 쪽에 가장 가까운 그림을 고르고 남는 각도만 살짝 돌린다
  const [ax, ay] = wp(hd), [bx, by] = wp(hd - .25), tx = ax - bx, ty = ay - by, yw = Math.atan2(-(tx - ty), tx + ty), idx = ((Math.round(yw / (Math.PI / 12)) % 24) + 24) % 24, yq = idx * Math.PI / 12, fr = Math.atan2(.5 * Math.cos(yq), -Math.sin(yq)); let rs = tan(0) - fr; rs = Math.atan2(Math.sin(rs), Math.cos(rs)); rs = Math.max(-.45, Math.min(.45, rs));
  const hk = kk * 1.12, S = R.S; o.save(); o.translate(pts[0][0], pts[0][1]); o.rotate(rs + Math.sin(e.t * 11) * .035);
  o.drawImage(R.h, (idx % 6) * S, Math.floor(idx / 6) * S, S, S, -S / 2 * hk, -S / 2 * hk, S * hk, S * hk); o.restore();
  { const a = tan(0), cx = Math.cos(a), cy = Math.sin(a), bx0 = pts[0][0] + cx * W * 3, by0 = pts[0][1] + cy * W * 3; o.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) { const w1 = Math.sin(e.t * 13 + s) * 4, w2 = Math.sin(e.t * 9 + s * 2) * 7, q = [bx0 - cx * W * 2 - cy * s * W * 1.6, by0 - cy * W * 2 + cx * s * W * 1.6 + w1], r = [bx0 - cx * W * 6 - cy * s * W * 1.9, by0 - cy * W * 6 + cx * s * W * 1.9 + w2]; const g = o.createLinearGradient(bx0, by0, r[0], r[1]); g.addColorStop(0, 'rgba(225,245,255,.95)'); g.addColorStop(1, 'rgba(90,170,235,0)'); o.strokeStyle = g; o.lineWidth = 1.15; o.beginPath(); o.moveTo(bx0, by0); o.quadraticCurveTo(q[0], q[1], r[0], r[1]); o.stroke(); } }   // 수염
  if (k > 0) { o.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i += 5) { const j = Math.sin(i * 12.9 + sd) * .5 + .5, a = Math.max(0, Math.min(1, k * 2.3 - j * 1.1)); if (a > 0) rgGlow(o, pts[i][0] + Math.sin(i * 7) * W, pts[i][1] + Math.cos(i * 5) * W, W * 2.1, '0,0,0', a); } o.globalAlpha = 1; }   // 비늘이 듬성듬성 흩어지며 사라진다
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const X = x1 * z + T.e, Y = y1 * z + T.f - k * 10 * z; c.globalCompositeOperation = 'source-over'; c.globalAlpha = .93 * fade; c.drawImage(DRG_OFF, 0, 0, bw, bh, X, Y, bw, bh); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .07 * fade; c.drawImage(DRG_OFF, 0, 0, bw, bh, X, Y, bw, bh); c.restore();
}
