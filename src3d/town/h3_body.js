/* ===== 새 하울 (2026-12-21) · 언덕 위 제단 마을 =====
   둥근 언덕을 네 단(바닥 0 · 2 · 4 · 6)으로 깎았다. 꼭대기에 엘의 제단, 둘째 단에 예배당 · 오르나의 집 · 세공사 공방,
   셋째 단의 둥근 길가에 대장간 · 잡화 상점 · 조련사 우리, 아래 단에 집 무리와 밭. 남문 바로 위 입구 광장(우물 · 세린).
   단마다 돌 옹벽이 서고, 길이 단을 넘는 곳마다 돌계단(경사 칸 둘)이 있다. 건물은 3D 모델을 게임 각도로 그린 그림(h3_*). */
const H3_ART = __H3ART__;
setTimeout(function () { for (const k in H3_ART) { const [w, h] = H3_ART[k]; ART_MAN[k] = [w, h]; const img = new Image(); img.onload = () => { SPR[k] = { img, w: w / 2, h: h / 2 }; }; img.src = 'art/' + k + '.webp'; } }, 0);
const H3 = { C: 64, E: [24, 14.5, 7.5], ST: [], on: false, BK: 5, SK: new Map(), last: null,
  // 계단: 어느 단의 가장자리(E)를 어느 쪽(S 남 · N 북 · W 서 · E 동)에서 오르는가
  STAIRS: [[24, 'S'], [24, 'N'], [24, 'W'], [24, 'E'], [14.5, 'S'], [14.5, 'N'], [14.5, 'W'], [14.5, 'E'], [7.5, 'S']] };
const h3Lev = (x, y) => { const d = Math.hypot(x + .5 - H3.C, y + .5 - H3.C); return d < H3.E[2] ? 6 : d < H3.E[1] ? 4 : d < H3.E[0] ? 2 : 0; };
const h3On = () => zoneId === 'c1town' && H3.on;

/* ---------- 마을 짓기 ---------- */
function genHaul3() {
  const C = H3.C, RV = 32.5, ends = [[C - 33.5, C], [C, C - 33.5], [C + 33.5, C], [C, C + 33.5]], inV = (x, y, m) => dxy(x, y, C, C) < RV + m;
  // 바깥 들판: 예전 그대로(숲길 · 빈터 · 다른 장으로 가는 옛길), 둥근 마을 자리만 비운다
  c1Web({ seed: 4471, theme: 'farm', root: 'W', nofire: 1, fields: 4, base: 0, alt: 9, dirt: .7, lake: .86, gap: 15, blob: [4, 7], corr: [2.8, 3.8], lv: [1, 2], mons: [['zom1', 'dog1'], ['zom1', 'skl1', 'dog1']], maxE: 30, deg: 3, wither: [0, .05],
    spots: [...ends.map(([x, y], k) => ({ id: 'e' + k, x, y, r: 1.8, t: 1 })), ...(typeof HUB_EXITS !== 'undefined' ? HUB_EXITS.map(e => ({ id: e.id, name: e.name, x: e.x, y: e.y, r: 3, t: 9 })) : [])], avoid: (x, y, m) => inV(x, y, m) });
  ZONE.spots = []; ZONE.web = 0;
  if (typeof HUB_EXITS !== 'undefined') for (const e of HUB_EXITS) statics.push(Object.assign({ k: 'portal', reach: 1.2, ax: e.x, ay: e.y, hh: 40, hw: 50 }, e));
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k !== 'portal' && inV(o.x + (o.w || 1) / 2, o.y + (o.d || 1) / 2, .5)) statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) if (inV(LAMPS[k].x, LAMPS[k].y, .5)) LAMPS.splice(k, 1);
  const R = mulberry32(4408), nV = makeNoise(9, 2), nP = makeNoise(17, 3), walk = new Uint8Array(N * N);
  // 바닥: 단마다 풀, 꼭대기 제단 마당과 입구 광장은 돌, 둥근 길 · 네 방향 길은 흙길
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cx = x + .5, cy = y + .5, d = dxy(cx, cy, C, C); if (d >= RV) continue; const i = y * N + x; block[i] = 0; treeTile[i] = 0;
    let t = nP(x, y) > .62 ? 9 : 0; const ax = Math.abs(cx - C) < 2.05, ay = Math.abs(cy - C) < 2.05;
    if (d < H3.E[2]) t = 2; else if (d < 9.0) t = 1; else if (d >= 16 && d < 17.9) t = 1;
    if ((ax || ay) && d >= H3.E[2]) t = (ax && cy > C) || d < H3.E[0] ? 2 : 1;
    if (dxy(cx, cy, C, C + 26) < 4.2) t = 2;
    if (t === 1 || t === 2) walk[i] = 1; tile[i] = t; const v = nV(x, y); tcol[i] = `hsl(${80 + v * 20},25%,${26 + v * 6}%)`; }
  // 마을 밖 네 길: 둥근 마을 끝에서 바깥 길 끝까지
  for (const [ex, ey] of ends) { const sx = Math.sign(ex - C), sy = Math.sign(ey - C); for (let s = 28; s <= 34; s++) for (let w = -2; w < 2; w++) { const x = Math.floor(C + sx * s + (sy ? w : 0)), y = Math.floor(C + sy * s + (sx ? w : 0)); if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue; const i = y * N + x; block[i] = 0; treeTile[i] = 0; tile[i] = 1; walk[i] = 1; } }
  const free = (x, y, w, d) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { const j = yy * N + xx; if (walk[j] || block[j]) return false; } return true; };
  const put = (spr, x, y, w, d, o) => { if (!free(x, y, w, d)) { console.warn('h3: no room', spr, x, y); return null; } propAt(spr, x, y, w, d, 1, o || {}); return statics[statics.length - 1]; };
  // 꼭대기: 엘의 제단 (6×6), 둘레 여섯 등불
  for (let yy = C - 3; yy < C + 3; yy++) for (let xx = C - 3; xx < C + 3; xx++) walk[yy * N + xx] = 0;
  propAt('h3_altar', C - 3, C - 3, 6, 6, 1, { h3k: 'altar' });
  for (let k = 0; k < 6; k++) { const a = (k + .5) * TAU / 6 + .26; LAMPS.push({ k: 'lamp', x: C + Math.cos(a) * 6.4, y: C + Math.sin(a) * 6.4, z: 37, r: 60, a: .32 }); }
  // 둘째 단: 예배당(뒤) · 오르나의 집(오른쪽) · 세공사 공방(왼쪽)
  H3.bld = {};
  H3.bld.chapel = put('h3_chapel_b', 54, 54, 4, 4, { label: '종탑 예배당' });
  H3.bld.orna = put('h3_orna_b', 70, 55, 3, 3, { label: '오르나의 집', flip: true });
  H3.bld.gem = put('h3_gemcutter_b', 55, 70, 3, 3, { label: '세공사 공방' });
  // 셋째 단: 둥근 길가의 대장간 · 잡화 상점 · 조련사 우리, 집 세 채
  H3.bld.smithy = put('h3_smithy_b', 42, 69, 4, 4, { label: '대장간' });
  H3.bld.store = put('h3_store_b', 55, 42, 4, 4, { label: '잡화 상점', flip: true });
  H3.bld.pen = put('h3_pen_b', 82, 55, 4, 4, { label: '조련사 우리', flip: true });
  for (const [x, y, k, f] of [[43, 54, 'a', 0], [69, 42, 'b', 1], [54, 82, 'a', 1]]) put('h3_house_' + k + '_b', x, y, 3, 3, { flip: !!f, h3house: 1 });
  // 아래 단: 집 무리 (왼쪽 아래 · 뒤 왼쪽 · 뒤 오른쪽) 와 앞쪽 밭
  const ring = (a, r) => [Math.round(C + Math.cos(a * Math.PI / 180) * r - 1.5), Math.round(C + Math.sin(a * Math.PI / 180) * r - 1.5)];
  let hk = 0; for (const a of [108, 126, 144, 162, 198, 216, 234, 252, 288, 306, 324, 342]) { const [x, y] = ring(a, 27.6); if (put('h3_house_' + (hk % 2 ? 'b' : 'a') + '_b', x, y, 3, 3, { flip: hk % 4 > 1, h3house: 1 })) hk++; }
  for (const a of [22, 44, 66]) { const [x, y] = ring(a, 27.2); for (const [dx, dy] of [[0, 0], [2, 0], [0, 2], [2, 2]]) if (free(x + dx, y + dy, 2, 2)) propAt('prop_crops', x + dx, y + dy, 2, 2, 1); }
  // 입구 광장: 우물, 둘레 등불
  { const mx = C, my = C + 26; put('bld_well', mx + 4, my + 1, 2, 2); for (const [lx, ly] of [[mx - 3.6, my - 3.2], [mx + 3.6, my + 3.2]]) LAMPS.push({ k: 'lamp', x: lx, y: ly, z: 37, r: 66, a: .34 }); }
  // 둥근 길 둘레 등불 (계단 길은 비켜서)
  for (let k = 0; k < 8; k++) { const a = (k + .5) * TAU / 8, x = C + Math.cos(a) * 18.6, y = C + Math.sin(a) * 18.6, i = Math.floor(y) * N + Math.floor(x); if (block[i]) continue; LAMPS.push({ k: 'lamp', x, y, z: 37, r: 60, a: .3 }); block[i] = 1; }
  LAMPS.forEach(l => { if (inV(l.x, l.y, 0)) statics.push(l); });
  // 빈 풀밭에 덤불 몇 포기 (길 · 계단 · 단 가장자리는 비운다)
  for (let k = 0, tries = 0; k < 26 && tries < 600; tries++) { const a = R() * TAU, r = 8 + R() * 23, x = Math.floor(C + Math.cos(a) * r), y = Math.floor(C + Math.sin(a) * r), i = y * N + x;
    if (walk[i] || block[i] || Math.abs(x + .5 - C) < 3.5 || Math.abs(y + .5 - C) < 3.5) continue; const d = dxy(x + .5, y + .5, C, C); if (H3.E.some(e => Math.abs(d - e) < 1.6) || d > 31) continue;
    let near = 0; for (const o of statics) if (o.k === 'prop' && dxy(o.x + o.w / 2, o.y + o.d / 2, x + .5, y + .5) < 3) { near = 1; break; } if (near) continue;
    propAt(R() < .5 ? 'prop3_bushA' : 'prop3_bushA_b', x, y, 1, 1, 1, { flip: R() < .5 }); k++; }
  ZONE.cemetery = null;
}

/* ---------- 높이: 네 단과 계단 ---------- */
function h3Heights() {
  HGT.fill(0); RAMP.fill(0); if (typeof TPL !== 'undefined') TPL.fill(0); H3.ST = [];
  const C = H3.C; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) HGT[y * N + x] = h3Lev(x, y);
  const set = (x, y, h, r) => { const i = y * N + x; HGT[i] = h; RAMP[i] = r; block[i] = 0; };
  for (const [E, dir] of H3.STAIRS) {
    const lane = [62, 63, 64, 65];
    if (dir === 'S' || dir === 'N') { const sg = dir === 'S' ? 1 : -1; let y = C; const Lhi = h3Lev(63, Math.floor(C + sg * (E - .8))); while (h3Lev(63, y) >= Lhi) y += sg; const lo = Lhi - 2;
      for (const x of lane) { set(x, y, lo + 1, dir === 'S' ? 4 : 3); set(x, y + sg, lo, dir === 'S' ? 4 : 3); HGT[(y - sg) * N + x] = Lhi; RAMP[(y - sg) * N + x] = 0; }
      if (dir === 'N') for (let q = 2; q < H3.BK; q++) for (const x of lane) set(x, y - q, lo, 3);
      H3.ST.push({ E, dir, lo, x0: 62, x1: 66, y0: dir === 'N' ? y + 1 - H3.BK : y, y1: dir === 'N' ? y + 1 : y + 2 }); }
    else { const sg = dir === 'E' ? 1 : -1; let x = C; const Lhi = h3Lev(Math.floor(C + sg * (E - .8)), 63); while (h3Lev(x, 63) >= Lhi) x += sg; const lo = Lhi - 2;
      for (const y of lane) { set(x, y, lo + 1, dir === 'E' ? 2 : 1); set(x + sg, y, lo, dir === 'E' ? 2 : 1); HGT[y * N + x - sg] = Lhi; RAMP[y * N + x - sg] = 0; }
      if (dir === 'W') for (let q = 2; q < H3.BK; q++) for (const y of lane) set(x - q, y, lo, 1);
      H3.ST.push({ E, dir, lo, y0: 62, y1: 66, x0: dir === 'W' ? x + 1 - H3.BK : x, x1: dir === 'W' ? x + 1 : x + 2 }); }
  }
  TERR = true; LV = 24; TERR_OCC = []; H3.SK = new Map(); H3.last = null;
}
{ const g0 = ZONES.c1town.gen; ZONES.c1town.gen = function () { H3.on = true; try { return genHaul3.apply(this, arguments); } catch (e) { console.warn('genHaul3', e); H3.on = false; return g0.apply(this, arguments); } }; }
{ const rg = renderGround; renderGround = function () { const r = rg.apply(this, arguments); if (h3On()) h3Heights(); return r; }; }
{ const tb = terrBake; terrBake = function () { if (h3On()) { TERR_OCC = []; return; } return tb.apply(this, arguments); }; }
{ const lz = loadZone; loadZone = function (id) { if (zoneId === 'c1town' && H3.on) { TERR = false; LV = 30; } if (id !== 'c1town' && !(id === 'mist')) H3.on = false; const r = lz.apply(this, arguments);
    try { if (h3On()) { statics.unshift({ k: 'h3draw', ground: 1, x: -99, y: -99, w: 1, d: 1 }); h3Fit(); } } catch (e) { console.warn('h3 fit', e); } return r; }; }
/* 2026-12-26 경계: 전에는 네모 칸으로 막아서 그림의 둥근 가장자리와 반 칸 넘게 어긋났고, 돌진·도약 기술로는 그냥 넘어갔다.
   이제 높이와 막힘을 모두 그림과 같은 원으로 잰다. 단을 넘는 길은 돌계단뿐이다 */
const h3St = (x, y) => { for (const s of H3.ST) if (x >= s.x0 && x < s.x1 && y >= s.y0 && y < s.y1) return s; return null; };
const h3Tier = (x, y) => { const d = Math.hypot(x - H3.C, y - H3.C); return d < H3.E[2] ? 6 : d < H3.E[1] ? 4 : d < H3.E[0] ? 2 : 0; };
function h3H(x, y) { const s = h3St(x, y); if (!s) return h3Tier(x, y); const f = s.dir === 'S' ? (s.y1 - y) / (s.y1 - s.y0) : s.dir === 'E' ? (s.x1 - x) / (s.x1 - s.x0) : s.dir === 'N' ? (y - s.y0) / (s.y1 - s.y0) : (x - s.x0) / (s.x1 - s.x0); return s.lo + 2 * Math.max(0, Math.min(1, f)); }
// 계단 앞 트인 자리인가 (난간·옹벽이 비어 있는 곳)
const h3Gap = (E, x, y) => { const dx = x - H3.C, dy = y - H3.C; for (const s of H3.ST) if (s.E === E && (s.dir === 'S' ? dy > 0 && Math.abs(dx) < 2 : s.dir === 'N' ? dy < 0 && Math.abs(dx) < 2 : s.dir === 'E' ? dx > 0 && Math.abs(dy) < 2 : dx < 0 && Math.abs(dy) < 2)) return true; return false; };
const h3Near = (x, y) => { const d = Math.hypot(x - H3.C, y - H3.C); let m = 9; for (const E of H3.E) { const q = Math.abs(d - E); if (q < m && !h3Gap(E, x, y)) m = q; } return m; };
// 아주 짧은 한 걸음(0.1칸)을 디딜 수 있는가
function h3Ok1(x0, y0, x1, y1) { const a = h3St(x0, y0), b = h3St(x1, y1); if (a && a === b) return true; if (Math.abs(h3H(x0, y0) - h3H(x1, y1)) > .3) return false; if (a || b) return true; const n1 = h3Near(x1, y1); return n1 >= .3 || n1 >= h3Near(x0, y0); }
// 얼마나 갈 수 있나 (0~1)
function h3Reach(x0, y0, x1, y1) { const n = Math.max(1, Math.ceil(dxy(x0, y0, x1, y1) / .1)); let px = x0, py = y0; for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (!h3Ok1(px, py, x, y)) return (k - 1) / n; px = x; py = y; } return 1; }
{ const h0 = hAt; hAt = function (x, y) { return TERR && h3On() && H3.ST.length ? h3H(x, y) : h0(x, y); }; }
setTimeout(() => { const m0 = moveEntity; moveEntity = function (e, dx, dy, mon) { if (!TERR || !h3On()) return m0.apply(this, arguments); const nx = e.x + dx, ny = e.y + dy, ok = (x, y) => canStand(x, y, mon) && h3Reach(e.x, e.y, x, y) === 1;
    if (ok(nx, ny)) { e.x = nx; e.y = ny; return true; } if (Math.abs(dx) > 1e-4 && ok(nx, e.y)) { e.x = nx; return true; } if (Math.abs(dy) > 1e-4 && ok(e.x, ny)) { e.y = ny; return true; }
    // 둥근 가장자리를 따라 미끄러진다
    const rx = e.x - H3.C, ry = e.y - H3.C, l = Math.hypot(rx, ry) || 1, t = (dx * -ry + dy * rx) / l; if (Math.abs(t) > 1e-4 && h3Near(e.x, e.y) < .8) { const a = Math.atan2(ry, rx) + t / l, x = H3.C + Math.cos(a) * l, y = H3.C + Math.sin(a) * l; if (ok(x, y)) { e.x = x; e.y = y; return true; } }
    return false; }; }, 0);   // 바탕 코드가 뒤에서 다시 정하므로 그다음에 씌운다
setTimeout(() => { const l0 = los; los = function (x1, y1, x2, y2, mon) { if (!TERR || !h3On()) return l0.apply(this, arguments); const n = Math.ceil(dxy(x1, y1, x2, y2) / .2); for (let k = 1; k <= n; k++) if (!canStand(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, mon)) return false; return h3Reach(x1, y1, x2, y2) === 1; }; }, 0);   // 바탕 코드가 뒤에서 다시 정하므로 그다음에 씌운다
// 돌진 · 도약 · 순간 이동으로도 옹벽을 넘지 못한다: 가장자리에서 멈춘다 (문이나 귀환처럼 멀리 옮기는 것은 그대로)
{ const u0 = update; update = function () { const r = u0.apply(this, arguments); try { if (TERR && h3On() && P) { const L = H3.last; if (L && L.z === ZONE) { const d = dxy(L.x, L.y, P.x, P.y); if (d > .02 && d < 9 && h3Reach(L.x, L.y, P.x, P.y) < 1 && Math.abs(h3H(L.x, L.y) - h3H(P.x, P.y)) > .3 && !h3Walk(L, P)) { const f = h3Reach(L.x, L.y, P.x, P.y), x = L.x + (P.x - L.x) * f, y = L.y + (P.y - L.y) * f; if (canStand(x, y)) { P.x = x; P.y = y; } else { P.x = L.x; P.y = L.y; } } } H3.last = { x: P.x, y: P.y, z: ZONE }; } } catch (e) { console.warn('h3 edge', e); } return r; }; }
// 한 순간에 계단 모서리를 꺾어 지나간 것은 봐준다 (둘 중 하나가 계단 위이고 높이 차가 한 걸음 거리에 맞을 때)
const h3Walk = (a, b) => !!(h3St(a.x, a.y) || h3St(b.x, b.y)) && Math.abs(h3H(a.x, a.y) - h3H(b.x, b.y)) <= dxy(a.x, a.y, b.x, b.y) * 1.05 + .05;
// 길찾기: 칸 가운데에서 칸 가운데로 실제로 걸을 수 있는가
{ const so = stepOk; stepOk = function (i, j) { if (!TERR || i === j || !h3On() || !H3.ST.length) return so(i, j); const k = i * N * N + j; let v = H3.SK.get(k); if (v === undefined) { const x1 = j % N + .5, y1 = ((j / N) | 0) + .5; v = (h3St(x1, y1) || h3Near(x1, y1) >= .34) && h3Reach(i % N + .5, ((i / N) | 0) + .5, x1, y1) === 1; if (H3.SK.size > 60000) H3.SK.clear(); H3.SK.set(k, v); } return v; }; }
// 누른 곳: 가장 높은 단부터 맞춰 본다
setTimeout(() => { const wv = worldFromView; worldFromView = function (px, py) {
    if (!h3On() || !TERR) return wv(px, py);
    const base = (X, Y) => { const a = (X - camOX) / HW, b = (Y - camOY) / HH; return [(a + b) / 2, (b - a) / 2]; };
    for (let h = 6; h >= 0; h--) { const [x, y] = base(px, py + h * LV); if (x >= 0 && y >= 0 && x < N && y < N && Math.abs(hAt(x, y) - h) < .55) return [x, y]; }
    return base(px, py); }; }, 0);   // 바탕 코드가 뒤에서 다시 정하므로 그다음에 씌운다
// 사람 · 상자 · 문 자리: 새 마을에 맞춘다
function h3Fit() {
  const B = H3.bld || {};
  // 예전 마을의 여관 · 세공소 건물은 없다: 쉬기는 오르나의 집 문 앞에서
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.id === 'inn' || (o.spr === 'bld_shop' && o.label === '세공소')) statics.splice(k, 1); }
  if (B.orna) Object.assign(B.orna, { id: 'inn', useA: 1, ax: B.orna.x + 1.5, ay: B.orna.y + 3.6, reach: 1.7 });
  const stash = statics.find(o => o.id === 'stash'); if (stash) { stash.x = 59.4; stash.y = 66.9; if (stash.ax != null) { stash.ax = 59.9; stash.ay = 67.6; } }
  Object.assign(BELL, { x: 64, y: 64, ax: 64.2, ay: 67.8, reach: 4.3 });
  const at = { orna: [72.2, 59.4], miro: [60.4, 47.6], hana: [47.0, 72.4], serin: [66.9, 88.4], pona: [81.4, 60.6], gem: [58.6, 73.8] };
  for (const n of (ZONES.c1town.npcs || [])) if (at[n.id]) { n.x = at[n.id][0]; n.y = at[n.id][1]; }
}

/* ---------- 그리기: 단 위 땅을 들어 올리고, 앞쪽 옹벽과 계단을 그린다 ---------- */
{ const dp = drawProp; drawProp = function (c, o) { if (o && o.k === 'h3draw') { try { h3Draw(c); } catch (e) { if (!window.__h3Err) { window.__h3Err = 1; console.warn('h3Draw', e); } } return; } return dp.apply(this, arguments); }; }
function h3Draw(c) {
  if (!h3On() || !TERR) return;
  const C = H3.C, S = (x, y, h) => [(x - y) * HW + camOX, (x + y) * HH + camOY - h * LV];
  const poly = pts => { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const arc = (R, h, a0, a1, n) => { const o = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push(S(C + Math.cos(a) * R, C + Math.sin(a) * R, h)); } return o; };
  const base = dy => { for (const ch of BM.cache.values()) { const X = camOX + ch.left, Y = camOY + ch.top + dy; if (X > VW || Y > VH || X + ch.cv.width < 0 || Y + ch.cv.height < 0) continue; c.drawImage(ch.cv, X, Y); } };
  const TX = SPR.tex_terf_c4 || SPR.tex_terf_c2, pat = TX && (c.__h3Pat && c.__h3PatK === TX ? c.__h3Pat : (c.__h3PatK = TX, c.__h3Pat = c.createPattern(TX.img, 'repeat')));
  if (pat && pat.setTransform) { const sc = 2 * LV / 200; pat.setTransform(new DOMMatrix([sc, 0, 0, sc, camOX, camOY])); }
  const gapOf = (E, a) => { const x = Math.cos(a) * E, y = Math.sin(a) * E; for (const s of H3.ST) if (s.E === E && ((s.dir === 'S' && y > 0 && Math.abs(x) < 2.02) || (s.dir === 'E' && x > 0 && Math.abs(y) < 2.02))) return true; return false; };
  for (let k = 0; k < 3; k++) {
    const E = H3.E[k], h = 2 * (k + 1), lo = h - 2;
    // 0. 뒤쪽(북 · 서) 계단: 윗면보다 먼저 그려야 언덕에 가릴 곳이 가려진다
    for (const st of H3.ST) if (st.E === E && (st.dir === 'N' || st.dir === 'W')) h3StairB(c, st, S, poly, pat);
    // 1. 들어 올린 단 윗면
    const top = arc(E, h, 0, TAU, 120);
    c.save(); poly(top); c.clip(); c.fillStyle = '#4a5c3a'; c.fill(); base(-h * LV); c.fillStyle = `rgba(255,246,226,${.03 * h})`; c.fill(); c.restore();
    // 2. 앞쪽 옹벽: 카메라를 향한 반원 (계단 자리는 비운다)
    const A0 = -Math.PI / 4 - .12, A1 = Math.PI * .75 + .12, n = 90, runs = []; let cur = null;
    for (let s = 0; s <= n; s++) { const a = A0 + (A1 - A0) * s / n; if (gapOf(E, a)) { if (cur) { runs.push(cur); cur = null; } continue; } (cur = cur || []).push(a); }
    if (cur) runs.push(cur);
    for (const run of runs) { if (run.length < 2) continue;
      const tp = run.map(a => S(C + Math.cos(a) * E, C + Math.sin(a) * E, h)), bt = run.map(a => S(C + Math.cos(a) * E, C + Math.sin(a) * E, lo));
      // 벽 발치 그늘
      const sh = run.map(a => S(C + Math.cos(a) * (E + .9), C + Math.sin(a) * (E + .9), lo));
      c.save(); poly([...bt, ...sh.slice().reverse()]); c.fillStyle = 'rgba(12,10,8,.2)'; c.fill(); c.restore();
      c.save(); poly([...tp, ...bt.slice().reverse()]); c.clip();
      c.fillStyle = '#8a8276'; c.fill(); if (pat) { c.fillStyle = pat; c.fill(); }
      // 면 방향에 따른 밝기 (오른쪽 앞이 밝고 왼쪽 앞이 어둡다) + 아래로 갈수록 어둡게
      for (let s = 0; s + 1 < run.length; s++) { const a = (run[s] + run[s + 1]) / 2, lit = .5 + .5 * Math.cos(a + Math.PI / 4 - .5);
        c.fillStyle = `rgba(10,8,6,${.42 - .32 * lit})`; poly([tp[s], tp[s + 1], bt[s + 1], bt[s]]); c.fill(); }
      const ys = tp.concat(bt).map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), gr = c.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, 'rgba(255,248,230,.05)'); gr.addColorStop(1, 'rgba(8,6,4,.25)'); c.fillStyle = gr; c.fillRect(-10, y0 - 2, VW + 20, y1 - y0 + 4);
      c.restore();
      c.strokeStyle = 'rgba(255,250,236,.5)'; c.lineWidth = 1.6; c.beginPath(); tp.forEach((p, i) => i ? c.lineTo(p[0], p[1] + 1) : c.moveTo(p[0], p[1] + 1)); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.38)'; c.lineWidth = 1.5; c.beginPath(); bt.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
    // 2-2. 뒤쪽 가장자리의 돌난간 (계단 자리는 트여 있다): 여기가 낭떠러지라는 것이 보이게
    h3Rail(c, E, h, S, poly, pat);
    // 3. 이 단을 오르는 앞쪽 계단 (남 · 동). 뒤쪽 계단은 언덕에 가려 보이지 않는다
    for (const st of H3.ST) if (st.E === E && (st.dir === 'S' || st.dir === 'E')) h3Stair(c, st, S, poly, pat);
  }
}
// 뒤로 내려가는 계단: 디딤판이 위쪽으로 멀어지며 낮아진다
function h3StairB(c, st, S, poly, pat) {
  const n = 10, d = 2 / n, lo = st.lo, hi = lo + 2, N0 = st.dir === 'N', L = N0 ? st.y1 - st.y0 : st.x1 - st.x0, w0 = N0 ? st.x0 : st.y0, w1 = N0 ? st.x1 : st.y1, far = N0 ? st.y0 : st.x0, q = (w, u, h) => N0 ? S(w, u, h) : S(u, w, h);
  const paint = (pts, col, a) => { c.save(); poly(pts); c.clip(); c.fillStyle = col; c.fill(); if (pat) { c.globalAlpha = a; c.fillStyle = pat; c.fill(); } c.restore(); };
  // 바깥으로 보이는 옆벽 (카메라 쪽 면)
  const side = [q(w1 + .3, far + L, hi + .3), q(w1 + .3, far, lo + .3), q(w1 + .3, far, lo), q(w1 + .3, far + L, lo)]; paint(side, '#7c7468', .7); c.fillStyle = 'rgba(0,0,0,.3)'; poly(side); c.fill();
  for (let s = 0; s < n; s++) { const u0 = far + L * s / n, u1 = far + L * (s + 1) / n, h = lo + (s + 1) * d, t = [q(w0, u1, h), q(w1, u1, h), q(w1, u0, h), q(w0, u0, h)];
    paint(t, '#a8a090', .5); c.fillStyle = `rgba(${s % 2 ? '255,250,236,.12' : '20,14,10,.1'})`; poly(t); c.fill();
    c.strokeStyle = 'rgba(14,10,8,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(...t[0]); c.lineTo(...t[1]); c.stroke();   // 다음 단이 드리운 그늘
    c.strokeStyle = 'rgba(255,250,236,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...t[3]); c.lineTo(...t[2]); c.stroke(); }
  // 양옆 낮은 돌턱
  for (const w of [w0 - .3, w1]) { const tp = [q(w, far + L, hi + .3), q(w + .3, far + L, hi + .3), q(w + .3, far, lo + .3), q(w, far, lo + .3)]; if (w < w0) { const f = [q(w0, far + L, hi + .3), q(w0, far, lo + .3), q(w0, far, lo + .1), q(w0, far + L, hi)]; paint(f, '#6f675c', .6); c.fillStyle = 'rgba(0,0,0,.25)'; poly(f); c.fill(); }
    paint(tp, '#b0a898', .45); c.strokeStyle = 'rgba(255,250,236,.4)'; c.lineWidth = 1; poly(tp); c.stroke(); }
}
// 뒤쪽 돌난간: 가장자리 바로 안쪽의 낮은 돌담과 계단 양옆 돌기둥
const H3_RH = .5;
function h3Rail(c, E, h, S, poly, pat) {
  const C = H3.C, a0 = Math.PI * .75 - .1, a1 = Math.PI * 1.75 + .1, n = Math.round(E * 7), at = (a, r, z) => S(C + Math.cos(a) * r, C + Math.sin(a) * r, z), paint = (pts, col, a, sh) => { c.save(); poly(pts); c.clip(); c.fillStyle = col; c.fill(); if (pat) { c.globalAlpha = a; c.fillStyle = pat; c.fill(); } c.restore(); if (sh) { c.fillStyle = sh; poly(pts); c.fill(); } };
  const post = (x, y) => { const r = .24, z = h + .95, b = [S(x - r, y - r, z), S(x + r, y - r, z), S(x + r, y + r, z), S(x - r, y + r, z)], l = [S(x - r, y + r, z), S(x + r, y + r, z), S(x + r, y + r, h), S(x - r, y + r, h)], q = [S(x + r, y + r, z), S(x + r, y - r, z), S(x + r, y - r, h), S(x + r, y + r, h)]; paint(l, '#7a7266', .6, 'rgba(0,0,0,.28)'); paint(q, '#948b7d', .6, 'rgba(0,0,0,.08)'); paint(b, '#c4bcab', .35); c.strokeStyle = 'rgba(255,250,236,.45)'; c.lineWidth = 1; poly(b); c.stroke(); };
  const posts = []; let on = false;
  for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n, b = a0 + (a1 - a0) * (k + 1) / n, m = (a + b) / 2, gap = h3Gap(E, C + Math.cos(m) * E, C + Math.sin(m) * E); if (gap) { on = false; continue; } on = true; const r0 = E - .34, z = h + H3_RH;
    const sh = [at(a, r0, h), at(b, r0, h), at(b, r0 - .4, h), at(a, r0 - .4, h)]; c.fillStyle = 'rgba(12,10,8,.2)'; poly(sh); c.fill();
    paint([at(a, r0, z), at(b, r0, z), at(b, r0, h), at(a, r0, h)], '#857c70', .6, `rgba(0,0,0,${k % 5 === 0 ? .34 : .2})`); paint([at(a, E, z), at(b, E, z), at(b, r0, z), at(a, r0, z)], '#b6ae9e', .4);
    c.strokeStyle = 'rgba(255,250,236,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...at(a, r0, z)); c.lineTo(...at(b, r0, z)); c.stroke(); }
  for (const s of H3.ST) if (s.E === E && (s.dir === 'N' || s.dir === 'W')) { const v = Math.sqrt(E * E - 4.8) - .1; for (const w of [-2.2, 2.2]) posts.push(s.dir === 'N' ? [C + w, C - v] : [C - v, C + w]); }
  posts.sort((p, q) => p[0] + p[1] - q[0] - q[1]); for (const p of posts) post(p[0], p[1]);
}
// 언덕 너머 아래에 선 사람과 집은 언덕 윗면(과 난간)에 가린다
function h3Hide(c, x, y, h, fn) {
  if (!TERR || !h3On() || !H3.ST.length) return fn(); const C = H3.C, dx = x - C, dy = y - C, d = Math.hypot(dx, dy); if ((dx + dy) / (d || 1) > -.15) return fn();
  const K = []; for (let k = 0; k < 3; k++) if (2 * (k + 1) > h + .05 && d > H3.E[k] - .6 && d < H3.E[k] + 7) K.push(k); if (!K.length) return fn();
  c.save(); for (const k of K) { const E = H3.E[k], z = 2 * (k + 1); c.beginPath(); c.rect(-200, -200, VW + 400, VH + 400); for (let q = 0; q < 96; q++) { const a = q * TAU / 96, px = C + Math.cos(a) * E, py = C + Math.sin(a) * E, zz = z + (Math.cos(a) + Math.sin(a) < 0 && !h3Gap(E, px, py) ? H3_RH : 0), X = (px - py) * HW + camOX, Y = (px + py) * HH + camOY - zz * LV; q ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.clip('evenodd'); }
  try { return fn(); } finally { c.restore(); }
}
{ const p0 = drawPlayer; drawPlayer = function (c) { const T = this, A = arguments; return h3On() && P ? h3Hide(c, P.x, P.y, h3H(P.x, P.y), () => p0.apply(T, A)) : p0.apply(T, A); }; }
{ const n0 = drawNpc; drawNpc = function (c, n) { const T = this, A = arguments; return h3On() && n ? h3Hide(c, n.x, n.y, h3H(n.x, n.y), () => n0.apply(T, A)) : n0.apply(T, A); }; }
{ const m0 = drawMonster; drawMonster = function (c, m) { const T = this, A = arguments; return h3On() && m ? h3Hide(c, m.x, m.y, h3H(m.x, m.y), () => m0.apply(T, A)) : m0.apply(T, A); }; }
{ const d0 = drawProp; drawProp = function (c, o) { const T = this, A = arguments; if (!h3On() || !o || o.k !== 'prop' || o.ground) return d0.apply(T, A); const x = o.x + (o.w || 1) / 2, y = o.y + (o.d || 1) / 2; return h3Hide(c, x, y, h3H(x, y), () => d0.apply(T, A)); }; }
function h3Stair(c, st, S, poly, pat) {
  const n = 8, d = 2 / n, lo = st.lo, tread = '#a8a090', cheek = '#7c7468';
  for (let s = n - 1; s >= 0; s--) { const h1 = lo + (s + 1) * d, h0 = lo + s * d; let t, r;
    if (st.dir === 'S') { const yf = st.y1 - s * d, yk = yf - d; t = [S(st.x0, yf, h1), S(st.x1, yf, h1), S(st.x1, yk, h1), S(st.x0, yk, h1)]; r = [t[0], t[1], S(st.x1, yf, h0), S(st.x0, yf, h0)]; }
    else { const xf = st.x1 - s * d, xk = xf - d; t = [S(xf, st.y0, h1), S(xf, st.y1, h1), S(xk, st.y1, h1), S(xk, st.y0, h1)]; r = [t[0], t[1], S(xf, st.y1, h0), S(xf, st.y0, h0)]; }
    c.save(); poly(t); c.clip(); c.fillStyle = tread; c.fill(); if (pat) { c.globalAlpha = .5; c.fillStyle = pat; c.fill(); } c.restore();
    c.fillStyle = 'rgba(255,250,236,.12)'; poly(t); c.fill();
    c.save(); poly(r); c.clip(); c.fillStyle = cheek; c.fill(); if (pat) { c.globalAlpha = .45; c.fillStyle = pat; c.fill(); } c.restore();
    c.fillStyle = 'rgba(20,14,10,.3)'; poly(r); c.fill();
    c.strokeStyle = 'rgba(255,250,236,.34)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...t[0]); c.lineTo(...t[1]); c.stroke(); }
  // 옆면: 카메라 쪽으로 보이는 계단 몸통
  const hi = lo + 2; let f;
  if (st.dir === 'S') f = [S(st.x1, st.y0, hi), S(st.x1, st.y1, lo), S(st.x1, st.y0, lo)];
  else f = [S(st.x0, st.y1, hi), S(st.x1, st.y1, lo), S(st.x0, st.y1, lo)];
  c.save(); poly(f); c.clip(); c.fillStyle = cheek; c.fill(); if (pat) { c.globalAlpha = .7; c.fillStyle = pat; c.fill(); } c.restore(); c.fillStyle = 'rgba(0,0,0,.28)'; poly(f); c.fill();
}

// 엘의 제단 누르기: 새 제단 그림 전체를 누를 수 있게
{ const ah = altarHit; altarHit = function (px, py) {
    if (!h3On()) return ah.apply(this, arguments);
    const o = statics.find(s => s.k === 'prop' && /^h3_altar/.test(s.spr || '')), S = o && SPR[o.spr]; if (!o) return false;
    const fx = isoX(o.x + o.w, o.y + o.d), fy = isoY(o.x + o.w, o.y + o.d) + 10, w = S ? S.w * .5 : 140, h = S ? S.h : 300, pad = pointer.mouse ? 0 : 14;
    return Math.abs(px - fx) < w + pad && py < fy + 12 + pad && py > fy - h - pad; }; }

/* 2026-12-22 최적화: 하울 언덕(세 단의 윗면 · 옹벽 · 계단)은 움직이지 않으므로 마을에 들어오면 조금씩(한 프레임 몇 ms) 바닥 조각을 준비해
   한 장으로 미리 그려 두고, 그 뒤로는 매 프레임 그 한 장만 찍는다 (전에는 한 프레임에 칠하기 700번 + 바닥 그림 세 겹). 해상도는 그대로 */
{ const H3D = h3Draw; let BK = null, ZN = 0;
  const lz = loadZone; loadZone = function () { ZN++; BK = null; return lz.apply(this, arguments); };
  { const rg = renderGround; renderGround = function () { ZN++; BK = null; H3.left = 1; return rg.apply(this, arguments); }; }   // 바닥 그림이 늦게 오면 언덕도 새로 굽는다 (그 전에는 풀빛 민바닥으로 남아 있었다)
  const start = () => {
    if (BM.key !== zoneId + ':' + N) bmPrep();
    const C = H3.C, E = Math.max(...H3.E) + 6, CS = BM.CS, c0 = Math.floor((C - E) / CS), c1 = Math.floor((C + E) / CS), need = [];
    for (let cy = c0; cy <= c1; cy++) for (let cx = c0; cx <= c1; cx++) need.push([cx, cy]);
    return { zn: ZN, E, need, LC: new Map(), job: null };
  };
  const step = (b, ms) => { const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      if (!b.job) { const nx = b.need.shift(); if (!nx) return true; const k = bmChunkKey(nx[0], nx[1]), ch = BM.cache.get(k); if (ch) { b.LC.set(k, ch); continue; } b.job = { k, it: bmChunkJob(nx[0], nx[1]) }; }
      const r = b.job.it.next(); if (r.done) { b.LC.set(b.job.k, r.value); b.job = null; } }
    return false; };
  const bake = b => {
    const C = H3.C, E = b.E, x0 = -2 * E * HW - 8, x1 = 2 * E * HW + 8, y0 = (2 * C - 2 * E) * HH - 7 * LV - 8, y1 = (2 * C + 2 * E) * HH + 8, W = Math.ceil(x1 - x0), Hh = Math.ceil(y1 - y0);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d');
    const sv = [camOX, camOY, VW, VH, BM.cache]; camOX = -x0; camOY = -y0; VW = W; VH = Hh; BM.cache = b.LC;
    try { H3D(g); } finally { [camOX, camOY, VW, VH] = sv; BM.cache = sv[4]; }
    b.cv = cv; b.x0 = x0; b.y0 = y0; b.LC = null; };
  h3Draw = function (c) {
    if (!h3On() || !TERR) return;
    try { if (!BK || BK.zn !== ZN) BK = start();
      if (!BK.cv && !BK.fail && step(BK, LD.up ? 40 : 6)) bake(BK); H3.left = BK.cv || BK.fail ? 0 : 1; } catch (e) { console.warn('h3 bake', e); if (BK) BK.fail = 1; }
    if (!BK || !BK.cv) return H3D(c);
    c.drawImage(BK.cv, camOX + BK.x0, camOY + BK.y0);
  }; }
