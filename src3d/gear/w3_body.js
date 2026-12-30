/* ===== 입은 모습 (2026-12-31): 새 장비 그림에서 만든 3D 갑옷을 몸에 맞춰 입힌다 =====
   원본 조각(w3_<이름>)은 단위 크기다. 직업마다 몸의 치수를 재서 맞추고, 뼈를 따라 휘도록 무게를 매긴다. 투구와 손목 보호대는 뼈에 붙는다 */
const W3 = { raw: {}, m: new Map() }, w3S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// f(x,y,z) → [x,y,z], w(x,y,z) → [[뼈, 무게]…]
function w3Bake(r, key, f, w) {
  const n = r.n, z = r.q / 32767, A = new Int16Array(r.pos.buffer, r.pos.byteOffset, n * 4), N = new Int8Array(r.nor.buffer, r.nor.byteOffset, n * 4), F = new Float32Array(n * 3), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), len = r.idx.byteLength / 2; let q = 0;
  for (let i = 0; i < n; i++) { const p = f(A[i * 4] * z, A[i * 4 + 1] * z, A[i * 4 + 2] * z); for (let k = 0; k < 3; k++) { F[i * 3 + k] = p[k]; q = Math.max(q, Math.abs(p[k])); }
    if (w) { let s = 0; const L = w(p[0], p[1], p[2]).filter(e => e[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4), t = L.reduce((a, e) => a + e[1], 0); L.forEach((e, c) => { J[i * 4 + c] = e[0]; const v = Math.round(e[1] / t * 255); W[i * 4 + c] = v; s += v; }); W[i * 4] += 255 - s; } }
  // 노말: 늘어난 만큼 다시 잰다
  const e = 1e-3, P = new Int16Array(n * 4), O = new Int8Array(n * 4), nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let i = 0; i < n; i++) { const p = [A[i * 4] * z, A[i * 4 + 1] * z, A[i * 4 + 2] * z], a = nrm([N[i * 4], N[i * 4 + 1], N[i * 4 + 2]]), t = nrm(X(a, Math.abs(a[1]) < .8 ? [0, 1, 0] : [1, 0, 0])), b = X(a, t), g = f(...p), d = v => { const h = f(p[0] + v[0] * e, p[1] + v[1] * e, p[2] + v[2] * e); return [h[0] - g[0], h[1] - g[1], h[2] - g[2]]; }, R = nrm(X(d(t), d(b))); for (let k = 0; k < 3; k++) { P[i * 4 + k] = Math.round(F[i * 3 + k] / q * 32767); O[i * 4 + k] = Math.round(R[k] * 127); } }
  return { n, q, k: key, w3: 1, pos: new Uint8Array(P.buffer), nor: new Uint8Array(O.buffer), uv: r.uv, idx: r.idx, tex: r.tex, ranges: [[0, len], [0, len], [0, len], [0, len]], ...(w ? { J, W } : {}) }; }
// 좌우를 뒤집은 조각은 면의 앞뒤와 노말을 되돌린다
function w3Flip(m) { const I = new Uint16Array(m.idx.slice().buffer), N = new Int8Array(m.nor.buffer); for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } for (let i = 0; i < N.length; i++) N[i] = -N[i]; m.idx = new Uint8Array(I.buffer); return m; }
function w3Join(a, b) { const n = a.n + b.n, q = Math.max(a.q, b.q), P = new Int16Array(n * 4), u8 = x => new Uint8Array(x.buffer, x.byteOffset, x.byteLength), cat = (x, y) => { const o = new Uint8Array(x.byteLength + y.byteLength); o.set(u8(x)); o.set(u8(y), x.byteLength); return o; }, u16 = m => new Uint16Array(m.idx.slice().buffer); let o = 0;
  for (const m of [a, b]) { const A = new Int16Array(m.pos.buffer), k = m.q / q; for (let i = 0; i < A.length; i++) P[o++] = Math.round(A[i] * k); }
  const Ia = u16(a), Ib = u16(b), I = new Uint16Array(Ia.length + Ib.length), R = [0, I.length]; I.set(Ia); for (let i = 0; i < Ib.length; i++) I[Ia.length + i] = Ib[i] + a.n;
  return { ...a, n, q, pos: new Uint8Array(P.buffer), nor: cat(a.nor, b.nor), uv: cat(a.uv, b.uv), idx: new Uint8Array(I.buffer), J: cat(a.J, b.J), W: cat(a.W, b.W), ranges: [R, R, R, R] }; }
const w3J = () => GR_SB.map(b => [b[1], b[2], b[3]]);
// 갑옷: 어깨 관절과 목·골반 높이에 맞춘다
function w3Body(r, D) {
  const J = w3J(), F = gkFit(D), o = r.fit || {}, cw = F.c[1][0], g = Math.max(.92, cw / .085), sx = (o.sx || .385) * g, sy = o.sy || .375, sz = (o.sz || .40) * g, y0 = J[7][1] - (o.sh || .27) * sy, cx = -.0017, zc = o.zc || -.006;
  const f = (x, y, z) => [cx + x * sx, y0 + y * sy, zc + z * sz];
  const w = (x, y) => { const X = Math.abs(x - cx), L = x > cx, dn = w3S(.02, -.03, y), arm = y > -.075 ? w3S(.066 + .034 * dn, .128 - .020 * dn, X - Math.max(0, y - .09) * .35) : 0, t = []; const cl = arm * (1 - arm) * 1.8, b = (1 - arm) * (1 - cl); if (arm > .004) { t.push([L ? 7 : 11, arm * (1 - cl)]); if (cl > .004) t.push([L ? 6 : 10, cl]); } if (b < .004) return t;
    if (y > .03) t.push([3, b]); else if (y > -.02) { const k = w3S(-.02, .03, y); t.push([3, b * k], [2, b * (1 - k)]); } else if (y > -.07) { const k = w3S(-.07, -.02, y); t.push([2, b * k], [0, b * (1 - k)]); }
    else { const s = w3S(-.10, -.20, y), k = s * .62 * w3S(.004, .035, X), h = s * .22 * (1 - w3S(.004, .035, X)); t.push([L ? 14 : 18, b * k], [L ? 18 : 14, b * h / 2], [0, b * (1 - k - h / 2)]); } return t; };
  return w3Bake(r, 'w3b' + D.k, f, w); }
// 신발: 무릎에서 발바닥까지 (왼발은 오른발을 뒤집는다)
function w3Boot(r, D) {
  const J = w3J(), o = r.fit || {}, z0 = D.q / 32767, P = new Int16Array(D.pos.buffer, D.pos.byteOffset, D.n * 4); let fy = 1; for (let i = 0; i < D.n; i++) fy = Math.min(fy, P[i * 4 + 1] * z0);
  const mk = (k, a, t, sg) => { const A = J[a], K = J[k], T = J[t], s = K[1] + (o.top || .012) - fy, yaw = Math.atan2(T[0] - A[0], T[2] - A[2]), c = Math.cos(yaw), q = Math.sin(yaw), R = o.r || .30, ax = o.ax || 0, az = o.az || -.12, lean = (y, i) => A[i] + (K[i] - A[i]) * Math.max(0, Math.min(1.1, (y - A[1]) / (K[1] - A[1])));
    const f = (x, y, z) => { const Y = fy - .004 + (y + .5) * s, X = (x - ax) * R * sg, Z = (z - az) * R * (o.len || .92); return [lean(Y, 0) + X * c + Z * q, Y, lean(Y, 2) - X * q + Z * c]; };
    const w = (x, y, z) => { const u = w3S(A[1] - .012, A[1] + .035, y), d = (x - A[0]) * q + (z - A[2]) * c, e = w3S(.055, .095, d) * (1 - u); return [[k, u], [a, 1 - u - e], [t, e]]; }; return w3Bake(r, 'w3f' + D.k, f, w); };
  return w3Join(mk(15, 16, 17, 1), w3Flip(mk(19, 20, 21, -1))); }
// 손목 보호대: 팔뚝 뼈에 붙는다 (위 0 → 손목 -1)
function w3Gaunt(r, D) { const o = r.fit || {}, R = o.r || 6.2, a = o.y0 || .5, b = o.y1 || -.13; return w3Bake(r, 'w3g' + D.k, (x, y, z) => [x * R, -((a - y) / (a - b) * 1.02 - .02), (z - (o.zc || 0) - (y - b) * (o.sl || 0)) * R]); }
// 투구: 머리 크기에 맞춘다 (머리 뼈에 붙는다)
function w3Helm(r, D) { const M = gkFit(D).h[1], o = r.fit || {}, HX = M[0], HY = M[5], HZ = M[10], s = Math.max(HX / (o.hx || .255), HZ / (o.hz || .33)) * (o.s || 1), sy = s * (o.sy || 1), top = M[7] + HY + .010; return w3Bake(r, 'w3h' + D.k, (x, y, z) => [M[3] + x * s * (o.sx || 1), top + (y - (o.top || .40)) * sy, M[11] - HZ - .010 + (z + (o.back || .43)) * s]); }
// 갑옷 밑에 입은 옷: 몸통·어깨·치맛자락을 갑옷 안쪽 두께로 눌러 밖으로 비어져 나오지 않게 한다
function w3Under(D, o = {}) {
  const J = w3J(), z = D.q / 32767, A = new Int16Array(D.pos.buffer, D.pos.byteOffset, D.n * 4), B = A.slice(), I = new Uint16Array(D.idx.buffer, D.idx.byteOffset, D.idx.byteLength / 2), use = new Uint8Array(D.n), R = D.ranges[0];
  for (let i = 0; i < R[1]; i++) use[I[R[0] + i]] = 1;
  const X = o.x || .064, Z = o.z || .044, LA = o.arm || .030, LL = o.leg || .044;
  for (let i = 0; i < D.n; i++) if (use[i]) { let x = A[i * 4] * z, y = A[i * 4 + 1] * z, c = A[i * 4 + 2] * z; let ar = 0, lg = 0; for (let k = 0; k < 4; k++) { const b = D.J[i * 4 + k], w = D.W[i * 4 + k] / 255; if (b === 7 || b === 11 || b === 8 || b === 12 || (b === 6 || b === 10) && Math.abs(x) > .072) ar += w; if (b === 14 || b === 18 || b === 15 || b === 19) lg += w; }
    const L = x > -.0017, seg = (a, b, lim) => { const d = [0, 1, 2].map(k => b[k] - a[k]), u = Math.max(-.15, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (c - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]))), p = d.map((v, k) => a[k] + v * u), r = Math.hypot(x - p[0], y - p[1], c - p[2]), l = typeof lim === 'function' ? lim(u) : lim, k = r > l ? l / r : 1; return [p[0] + (x - p[0]) * k, p[1] + (y - p[1]) * k, p[2] + (c - p[2]) * k]; };
    let q;
    if (ar > .5 && y > -.09) q = seg(J[L ? 7 : 11], J[L ? 8 : 12], u => .016 + (LA - .016) * w3S(.35, .85, u));
    else if (y > -.125 && lg < .6) { const t = w3S(.055, .10, y), e = Math.hypot((x + .0017) / (X - .022 * t), (c - .002) / (Z - .012 * t)), k = e > 1 ? 1 / e : 1; q = [-.0017 + (x + .0017) * k, Math.min(y, .098), .002 + (c - .002) * k]; }
    else if (y > -.279) q = seg(J[L ? 14 : 18], J[L ? 15 : 19], LL - .010 * w3S(-.21, -.16, y) - .004 * w3S(-.225, -.265, y)); else q = seg(J[L ? 15 : 19], J[L ? 16 : 20], .030);
    for (let k = 0; k < 3; k++) B[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, q[k] / D.q)) * 32767); }
  return { ...D, pos: new Uint8Array(B.buffer), k: D.k + 'u' }; }
