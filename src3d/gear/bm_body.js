/* ===== 큰 맵 엔진 (2026-12-12): zones larger than 48x48 ===================================================
   - the map size is chosen per zone (ZONE.size); the tile grids are reallocated when it changes
   - the ground of a big zone is painted in 16x16-tile chunks around the camera instead of one huge canvas
     (128 tiles as one canvas would be 8192x4096, past what a phone can hold)
   - monsters come in packs that wake when the player comes near; far packs that are not chasing sleep
   - the minimap of a big zone has a fog that clears where the player has been */
window.BM_TEXSC = { 2: 1.8 };   // 2026-12-15: 돌바닥(2) 돌을 사람 크기에 맞게 약 0.55배로

function setMapSize(n) {
  if (n === N && tile.length === n * n) return;
  N = n; const S = n * n;
  tile = new Uint8Array(S); block = new Uint8Array(S); treeTile = new Uint8Array(S); townNav = new Uint8Array(S); AREA = new Uint8Array(S);
  nG = new Float32Array(S); nPar = new Int32Array(S); nSeen = new Uint32Array(S); nClosed = new Uint32Array(S);
  HGT = new Uint8Array(S); RAMP = new Uint8Array(S);
}
const BM = { CS: 16, cache: new Map(), max: window.MB_BUILD === 'mobile' ? 14 : 24, job: null, queue: [], noise: {}, mini: null, fog: null, fogT: 0, packs: [], wakeT: 0, key: '' };
const BM_TEX = { 0: 'tex_g_grass', 4: 'tex_mistgrass', 1: 'tex_g_path', 2: 'tex_g_cobble', 3: 'tex_water', 5: 'tex_foundry', 7: 'tex_molten', 8: 'tex_pave', 9: 'tex_g_dirt', 10: 'tex_swamp', 11: 'tex_wood' };
const BM_ORDER = [0, 4, 10, 9, 11, 5, 7, 8, 1, 2, 3];
const BM_MINICOL = { 0: '#4b6b3a', 4: '#3f5d58', 1: '#8a7454', 2: '#8e8676', 3: '#2c5468', 9: '#6e5a3e', 10: '#3e4a34', 5: '#4a4038', 7: '#c8582a', 8: '#9a9284', 11: '#6a4a30' };
// called by renderGround() for a big zone: forget the old chunks, build the minimap and paint what the camera sees now
function bmPrep() {
  BM.cache.clear(); BM.queue.length = 0; BM.job = null; BM.noise = {}; BM.key = zoneId + ':' + N;
  const tex = Object.assign({}, BM_TEX, ZONE.tex || {});
  BM.tex = tex;
  for (const t of BM_ORDER) { const n1 = makeNoise(t * 7 + 3, 1.3), n2 = makeNoise(t * 7 + 5, 3.4); BM.noise[t] = (x, y) => n1(x, y) * .55 + n2(x, y) * .45; }
  BM.mott = [makeNoise(91, 7), makeNoise(97, 2.6), makeNoise(103, 15)];
  // minimap: the iso ground at 1/8 scale, one diamond per tile
  const mini = BM.mini = document.createElement('canvas'); mini.width = N * 8; mini.height = N * 4 + 2;
  const mg = mini.getContext('2d'), ox = N * HW / 8;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = tile[y * N + x], sx = (x - y) * HW / 8 + ox, sy = (x + y) * HH / 8;
    mg.fillStyle = block[y * N + x] && t !== 3 ? (ZONE && ZONE.ch2 ? '#6e4e2c' : '#26381f') : (ZONE && ZONE.ch2 && ZONE.tint && ZONE.tint[t]) || BM_MINICOL[t] || '#4b6b3a';
    mg.beginPath(); mg.moveTo(sx, sy - .3); mg.lineTo(sx + 4.3, sy + 2); mg.lineTo(sx, sy + 4.3); mg.lineTo(sx - 4.3, sy + 2); mg.fill();
  }
  const fog = BM.fog = document.createElement('canvas'); fog.width = mini.width; fog.height = mini.height;
  const fg = fog.getContext('2d'); fg.fillStyle = '#05070a'; fg.fillRect(0, 0, fog.width, fog.height);
}
function bmChunkBox(cx, cy) {
  const CS = BM.CS, x0 = cx * CS, y0 = cy * CS, M = 2;
  return { x0, y0, left: (x0 - y0 - CS) * HW - M, top: (x0 + y0) * HH - M, W: 2 * CS * HW + 2 * M, H: 2 * CS * HH + 2 * M + 2 };
}
const bmTileAt = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? (ZONE.edgeTile ?? 0) : tile[y * N + x];
function bmRenderChunk(cx, cy) { const j = bmChunkJob(cx, cy); let r; do r = j.next(); while (!r.done); return r.value; }
function* bmChunkJob(cx, cy) {
  const CS = BM.CS, B = bmChunkBox(cx, cy), { x0, y0, left, top, W, H } = B, ppt = 128, Q = 4, PAD = 3, MS = CS + 2 * PAD;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const P = (x, y) => [(x - y) * HW - left, (x + y) * HH - top];
  // the chunk's own diamond, a little wider so neighbouring chunks meet without a hairline between them
  const [ax, ay] = P(x0, y0), [bx, by] = P(x0 + CS, y0), [qx, qy] = P(x0 + CS, y0 + CS), [dx, dy] = P(x0, y0 + CS);
  g.beginPath(); g.moveTo(ax, ay - .8); g.lineTo(bx + .8, by); g.lineTo(qx, qy + .8); g.lineTo(dx - .8, dy); g.closePath(); g.clip();
  // which kinds of ground are here (with the margin the soft edges reach into)
  const cnt = {};
  for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) { const t = bmTileAt(x0 - PAD + i, y0 - PAD + j); cnt[t] = (cnt[t] || 0) + 1; }
  const kinds = BM_ORDER.filter(t => cnt[t] && SPR[BM.tex[t]]);
  let base = kinds[0]; for (const t of kinds) if (cnt[t] > cnt[base]) base = t;
  // a texture laid on the iso grid in world coordinates, so it runs on across chunk borders without a seam
  // 2026-12-15: 바닥 무늬마다 크기를 따로 둘 수 있게 (돌바닥 돌이 사람 발보다 커 보여서 돌만 작게): BM_TEXSC[바닥 종류] = 한 칸에 담는 무늬 배수
  const isoFill = (ctx, t) => { const S = SPR[BM.tex[t]]; if (!S) return; const pp = ppt * ((window.BM_TEXSC && BM_TEXSC[t]) || 1); ctx.save(); ctx.setTransform(HW / pp, HH / pp, -HW / pp, HH / pp, -left, -top); ctx.fillStyle = ctx.createPattern(S.img, 'repeat');
    ctx.fillRect((x0 - PAD) * pp, (y0 - PAD) * pp, MS * pp, MS * pp); ctx.restore();
    if (ZONE.tint && ZONE.tint[t]) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = .8; ctx.fillStyle = ZONE.tint[t]; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  if (base !== undefined) isoFill(g, base); else { g.fillStyle = '#3f5a33'; g.fillRect(0, 0, W, H); }
  yield;
  const hw = Math.ceil(W / Q), hh = Math.ceil(H / Q);
  const m = document.createElement('canvas'); m.width = m.height = MS; const mc = m.getContext('2d');
  const hc = Object.assign(document.createElement('canvas'), { width: hw, height: hh }).getContext('2d', { willReadFrequently: true });   // 2026-12-22: 읽어 오는 판은 CPU 쪽에 두어 그래픽 카드에서 되읽는 멈칫거림을 없앰
  const L = Object.assign(document.createElement('canvas'), { width: W, height: H }), lc = L.getContext('2d');
  for (const t of kinds) {
    if (t === base) continue;
    // the tile grid of this kind (one pixel per tile) stretched onto the iso ground with smoothing, then its edge tightened with a little noise
    const d = mc.createImageData(MS, MS);
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) d.data[(j * MS + i) * 4 + 3] = bmTileAt(x0 - PAD + i, y0 - PAD + j) === t ? 255 : 0;
    mc.putImageData(d, 0, 0);
    hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, hw, hh); hc.imageSmoothingEnabled = true; hc.imageSmoothingQuality = 'high';
    hc.setTransform(HW / Q, HH / Q, -HW / Q, HH / Q, ((x0 - y0) * HW - left) / Q, ((x0 + y0 - 2 * PAD) * HH - top) / Q); hc.drawImage(m, 0, 0); hc.setTransform(1, 0, 0, 1, 0, 0);
    const id = hc.getImageData(0, 0, hw, hh), px = id.data, nz = BM.noise[t], lo = t === 3 ? .4 : .34, hi = lo + .22;
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const k = (y * hw + x) * 4 + 3, a0 = px[k]; if (!a0 || a0 === 255) continue;
      const X = x * Q + left, Y = y * Q + top, gx = clamp((X / HW + Y / HH) / 2, 0, N), gy = clamp((Y / HH - X / HW) / 2, 0, N), a = a0 / 255 + (nz(gx, gy) - .5) * (t === 3 ? .22 : .5);
      const s = Math.max(0, Math.min(1, (a - lo) / (hi - lo))); px[k] = Math.round(s * s * (3 - 2 * s) * 255); }
    hc.putImageData(id, 0, 0);
    if (t === 3) {   // a damp, darker bank just outside the water
      g.save(); g.globalAlpha = .5; try { g.filter = 'blur(3px)'; } catch (_) { }
      const sh = Object.assign(document.createElement('canvas'), { width: hw, height: hh }), sc = sh.getContext('2d'); sc.drawImage(hc.canvas, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = 'rgb(28,32,22)'; sc.fillRect(0, 0, hw, hh);
      g.drawImage(sh, 0, 0, hw, hh, 0, 0, hw * Q, hh * Q); g.restore();
    }
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H); isoFill(lc, t);
    lc.globalCompositeOperation = 'destination-in'; lc.imageSmoothingEnabled = true; lc.drawImage(hc.canvas, 0, 0, hw, hh, 0, 0, hw * Q, hh * Q); lc.globalCompositeOperation = 'source-over';
    g.drawImage(L, 0, 0); yield;
  }
  // soft light and dark patches across the ground (worn spots, damp shade, sun-bleached stretches) so wide fields don't look printed
  { const R = 12, mw = Math.ceil(W / R) + 1, mh = Math.ceil(H / R) + 1, mc2 = Object.assign(document.createElement('canvas'), { width: mw, height: mh }), mx = mc2.getContext('2d'), id = mx.createImageData(mw, mh), d = id.data, [A, Bn, C] = BM.mott;
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const X = x * R + left, Y = y * R + top, gx = (X / HW + Y / HH) / 2, gy = (Y / HH - X / HW) / 2;
      const v = A(gx, gy) * .5 + Bn(gx, gy) * .3 + C(gx, gy) * .2, k = (y * mw + x) * 4, l = Math.round(clamp(128 + (v - .5) * 330, 0, 255)); d[k] = d[k + 1] = d[k + 2] = l; d[k + 3] = 255; }
    mx.putImageData(id, 0, 0); g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .75; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(mc2, 0, 0, mw * R, mh * R); g.restore(); }
  return { cv, left, top };
}
function bmChunkKey(cx, cy) { return cx * 4096 + cy; }
// paint the ground chunks the camera sees. Missing chunks are painted a step at a time (a few ms a frame), the visible ones
// first, then a ring around the view, so walking on never waits on a whole chunk; a plain fill stands in until one is ready
function bmDrawGround(c) {
  if (BM.key !== zoneId + ':' + N) bmPrep();
  const CS = BM.CS, nc = Math.ceil(N / CS), corners = [[0, 0], [VW, 0], [0, VH], [VW, VH]].map(([X, Y]) => { const wx = X - camOX, wy = Y - camOY; return [(wx / HW + wy / HH) / 2, (wy / HH - wx / HW) / 2]; });
  const xs = corners.map(q => q[0]), ys = corners.map(q => q[1]);
  const cx0 = Math.floor((Math.min(...xs) - 2) / CS), cx1 = Math.floor((Math.max(...xs) + 2) / CS), cy0 = Math.floor((Math.min(...ys) - 2) / CS), cy1 = Math.floor((Math.max(...ys) + 2) / CS);
  const want = [], ring = [], seen = new Set();
  for (let cy = cy0 - 1; cy <= cy1 + 1; cy++) for (let cx = cx0 - 1; cx <= cx1 + 1; cx++) {
    if (cx < 0 || cy < 0 || cx >= nc || cy >= nc) continue;
    const B = bmChunkBox(cx, cy), vis = cx >= cx0 && cx <= cx1 && cy >= cy0 && cy <= cy1 && !(camOX + B.left > VW || camOX + B.left + B.W < 0 || camOY + B.top > VH || camOY + B.top + B.H < 0);
    const k = bmChunkKey(cx, cy), ch = BM.cache.get(k);
    if (vis) seen.add(k);
    if (vis) { if (ch) { BM.cache.delete(k); BM.cache.set(k, ch); c.drawImage(ch.cv, camOX + ch.left, camOY + ch.top); }
      else { want.push([cx, cy]); c.fillStyle = '#3f5a33'; c.beginPath(); const ax = camOX + (B.x0 - B.y0) * HW, ay = camOY + (B.x0 + B.y0) * HH; c.moveTo(ax, ay); c.lineTo(ax + CS * HW, ay + CS * HH); c.lineTo(ax, ay + 2 * CS * HH); c.lineTo(ax - CS * HW, ay + CS * HH); c.fill(); } }
    else if (!ch) ring.push([cx, cy]);
  }
  // keep every chunk on screen plus a few spare; ring chunks are only painted ahead while there is room for them,
  // so a wide screen never paints and throws away the same chunks over and over (which kept a slow machine busy)
  const cap = Math.max(BM.max, seen.size + (window.MB_BUILD === 'mobile' ? 4 : 8)), t0 = performance.now(), budget = LD.up ? 40 : want.length ? 8 : 3;   // 2026-12-22: 한 프레임에 쓰는 시간을 줄여 걷는 중 끊김 완화
  while (performance.now() - t0 < budget) {
    if (!BM.job) { const nx = want.shift() || (BM.cache.size < cap ? ring.shift() : null); if (!nx) break; BM.job = { k: bmChunkKey(nx[0], nx[1]), it: bmChunkJob(nx[0], nx[1]) }; }
    const r = BM.job.it.next(); if (r.done) { BM.cache.set(BM.job.k, r.value); BM.job = null; }
  }
  BM.left = want.length + (BM.job && seen.has(BM.job.k) ? 1 : 0);   // 아직 못 칠한 보이는 바닥 (불러오기 막이 기다린다)
  if (BM.cache.size > cap) for (const k of [...BM.cache.keys()]) { if (BM.cache.size <= cap) break; if (!seen.has(k)) BM.cache.delete(k); }
}
// minimap of a big zone: the 1/8 ground plus the fog of places not yet seen
function bmMini(m, gx, gy, sc, W, H) {
  if (!BM.mini) return;
  const s8 = sc * 8, sx = gx / 8 - W / 2 / s8, sy = gy / 8 - H / 2 / s8;
  m.imageSmoothingEnabled = true; m.drawImage(BM.mini, sx, sy, W / s8, H / s8, 0, 0, W, H);
  m.globalAlpha = .92; m.drawImage(BM.fog, sx, sy, W / s8, H / s8, 0, 0, W, H); m.globalAlpha = 1;
}
function bmTick(dt) {
  // clear the fog around the player
  BM.fogT -= dt; if (BM.fog && BM.fogT <= 0) { BM.fogT = .25; const fg = BM.fog.getContext('2d'), x = ((P.x - P.y) * HW + N * HW) / 8, y = (P.x + P.y) * HH / 8, r = 14 * HW / 8;
    fg.save(); fg.globalCompositeOperation = 'destination-out'; const gr = fg.createRadialGradient(x, y, r * .5, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fg.fillStyle = gr; fg.setTransform(1, 0, 0, .5, 0, y * .5); fg.beginPath(); fg.arc(x, y, r, 0, TAU); fg.fill(); fg.restore(); }
  // packs wake as the player comes near; far monsters that are not chasing anyone sleep
  BM.wakeT -= dt; if (BM.wakeT <= 0) { BM.wakeT = .3; bmSpawn();
    for (const m of monsters) m.sleep = m.alive && !m.aggro && !m.def.boss && dxy(P.x, P.y, m.x, m.y) > 30; }
}
function bmSpawn() {
  if (!ZONE.big || !P) return;
  for (const p of BM.packs) {
    if (p.on || dxy(P.x, P.y, p.x, p.y) > 26) continue;
    p.on = 1;
    for (let k = 0; k < p.n; k++) for (let tries = 0; tries < 12; tries++) {
      const a = rnd() * TAU, r = .6 + rnd() * p.r, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
      if (!canStand(x, y, true)) continue;
      const m = spawnMonster(k === 0 && p.lead ? p.lead : p.types[k % p.types.length], x, y, p.lvl + (k === 0 && p.lead ? 2 : 0)); m.pack = p; m.hx = p.x; m.hy = p.y; break;
    }
  }
}

/* ---------- 시험 평원: a 128x128 test field for the big-map engine (a winding road, side paths, lakes, woods, 30-odd packs) ---------- */
function genBigTest() {
  const R = mulberry32(9127), nD = makeNoise(31, 9), nF = makeNoise(57, 7), nL = makeNoise(13, 14), nV = makeNoise(5, 2);
  const S = { x: 10.5, y: 117.5 }, E = { x: 117.5, y: 10.5 };
  // the main road: a wavy line from the camp to the far corner
  const road = []; for (let k = 0; k <= 14; k++) { const t = k / 14, bx = S.x + (E.x - S.x) * t, by = S.y + (E.y - S.y) * t, w = Math.sin(t * Math.PI) * (Math.sin(t * Math.PI * 3 + .7) * 20 + (R() - .5) * 8); road.push([clamp(bx + w * .7071, 6, N - 7), clamp(by + w * .7071, 6, N - 7)]); }
  road[0] = [S.x, S.y]; road[road.length - 1] = [E.x, E.y];
  // side paths that end in clearings (places for mini dungeons and events later)
  const sides = [];
  for (const k of [3, 6, 9, 12]) { const [px, py] = road.at(k), [qx, qy] = road.at(k + 1), ddx = qx - px, ddy = qy - py, l = Math.hypot(ddx, ddy) || 1, sg = k % 2 ? 1 : -1;
    const ex = clamp(px - ddy / l * 17 * sg, 8, N - 9), ey = clamp(py + ddx / l * 17 * sg, 8, N - 9); sides.push([[px, py], [(px + ex) / 2 + (R() - .5) * 6, (py + ey) / 2 + (R() - .5) * 6], [ex, ey]]); }
  const BMT = BM.test = { road, sides, clear: sides.map(s => s.at(-1)) };
  const lineD = (pts, x, y) => { let d = 1e9; for (let k = 0; k + 1 < pts.length; k++) d = Math.min(d, segDist(x, y, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1])); return d; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5, rd = lineD(road, cx, cy), sd = Math.min(...sides.map(s => lineD(s, cx, cy))), cl = Math.min(...BMT.clear.map(([a, b]) => dxy(cx, cy, a, b)));
    const camp = dxy(cx, cy, S.x, S.y);
    let t = 0;
    if (camp < 4.2) t = 2;
    else if (rd < 1.5 || sd < 1.1) t = 1;
    else if (cl < 3.5) t = 9;
    else if (nL(x, y) > .7 && rd > 4 && sd > 3 && cl > 6 && camp > 10) { t = 3; block[i] = 1; }
    else if (nD(x, y) > .63) t = 9;
    tile[i] = t;
    const v = nV(x, y) * .6 + R() * .4;
    tcol[i] = t === 0 ? `hsl(${88 + v * 16},${26 + v * 8}%,${24 + v * 8}%)` : t === 1 ? `hsl(${30 + v * 6},${22 + v * 5}%,${31 + v * 6}%)` : t === 2 ? `hsl(${34 + v * 6},${7 + v * 4}%,${44 + v * 8}%)` : t === 9 ? `hsl(${28 + v * 8},${24 + v * 6}%,${26 + v * 6}%)` : `hsl(${196 + v * 8},34%,${19 + v * 4}%)`;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) { block[i] = 1; if (t !== 3) { treeTile[i] = 1; statics.push({ k: 'tree', x: cx, y: cy, s: 1 + R() * .35, v: R(), mist: false }); } continue; }
    if (t !== 0 && t !== 9) continue;
    if (rd < 3 || sd < 2.2 || cl < 4.5 || camp < 7) continue;
    const dens = .02 + (nF(x, y) > .58 ? .42 : 0) + clamp((rd - 8) / 20, 0, 1) * .07;
    if (R() < dens) { block[i] = 1; treeTile[i] = 1; statics.push({ k: 'tree', x: cx + (R() - .5) * .3, y: cy + (R() - .5) * .3, s: .8 + R() * .5, v: R(), mist: false }); }
  }
  for (let k = 0; k < 6; k++) { const a = (k + .5) * TAU / 6; LAMPS.push({ k: 'lamp', x: S.x + Math.cos(a) * 3.6, y: S.y + Math.sin(a) * 3.6, z: 37, r: 60, a: .32 }); }
  LAMPS.forEach(l => statics.push(l));
  statics.push({ k: 'portal', id: 'bigback', to: 'city', at: { x: 24.5, y: 30.5 }, name: '루멘 교역도시', x: S.x - 2.6, y: S.y + 1.2, reach: 1.2, ax: S.x - 2.6, ay: S.y + 1.2, hh: 40, hw: 50, hue: '255,220,140' });
  statics.push({ k: 'portal', id: 'bigend', to: 'city', at: { x: 24.5, y: 30.5 }, name: '루멘 교역도시 (평원 끝)', x: E.x, y: E.y, reach: 1.2, ax: E.x, ay: E.y, hh: 40, hw: 50, hue: '255,220,140' });
  // packs: spread over the field, the far ones stronger; a few led by a stronger leader
  BM.packs = [];
  const tiers = [['slime', 'drop'], ['slime', 'raider'], ['raider', 'spider'], ['spider', 'shade', 'croc'], ['ghost', 'shade', 'croc']].map(a => a.filter(t => MT[t]));
  for (let gy = 6; gy < N - 6; gy += 11) for (let gx = 6; gx < N - 6; gx += 11) {
    const x = gx + R() * 8, y = gy + R() * 8, i = Math.floor(y) * N + Math.floor(x);
    if (block[i] || dxy(x, y, S.x, S.y) < 16) continue;
    if (lineD(road, x, y) > 15 && Math.min(...sides.map(s => lineD(s, x, y))) > 9) continue;
    const f = clamp(1 - dxy(x, y, E.x, E.y) / dxy(S.x, S.y, E.x, E.y), 0, 1), tier = tiers[Math.min(tiers.length - 1, Math.floor(f * tiers.length))];
    BM.packs.push({ x, y, r: 2.6, n: 6 + Math.floor(R() * 6), types: tier, lvl: 1 + Math.floor(f * 8), lead: R() < .2 ? tier[tier.length - 1] : null, on: 0 });
  }
}
ZONES.bigtest = { name: '시험 평원', town: '시험 평원 야영지', big: true, size: 128, bg: 'tex_grass', tint: { 9: '#7a6446' }, gen: genBigTest, safe: { x: 10.5, y: 117.5, r: 4.2 }, spawn: { x: 10.5, y: 116.2 }, boss: null, dark: false };
const BIG_GATE = { x: 27, y: 32.5 };

/* ===== 카메라 거리 (2026-12-12): the view is closer by default; settings and the mouse wheel change it ===== */
const CAM_STEPS = [1, 1.2, 1.35, 1.55];
// default: a phone keeps a wider view (보통), a PC comes closer (가깝게)
function camZ() { const v = OPT.camZ; return typeof v === 'number' && v >= .9 && v <= 1.8 ? v : document.body.classList.contains('mob') ? 1.2 : 1.35; }
{ let wt = 0; cv.addEventListener('wheel', e => { if (!started) return; e.preventDefault(); OPT.camZ = clamp(Math.round((camZ() - Math.sign(e.deltaY) * .05) * 100) / 100, .9, 1.8); resize(); clearTimeout(wt); wt = setTimeout(saveOpt, 400); }, { passive: false }); }

/* ===== 가로 휴대폰 HUD (2026-12-12): one slim strip so the field shows more =====
   skills in one row, the menu buttons folded into one ≡ button (능력치 and 스킬 go in there too), the form swap beside the
   life bar; the camera keeps the hero in the middle of the part of the screen the strip leaves open */
{
  const st = document.createElement('style');
  st.textContent = `#menuTog,.menu .mx{display:none} #dock .hl,#dock .hr{display:contents}
@media (max-height:520px) and (orientation:landscape){
 body.mob.hud1 #dock{--hs:max(20px,min(calc(30px * var(--hk,1)),calc((100vw - 90px) / 22)));display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;height:auto!important;gap:clamp(3px,.7vw,6px)!important;padding-top:3px!important;padding-bottom:max(3px,env(safe-area-inset-bottom,0px))!important;align-items:center!important;flex-wrap:nowrap!important;justify-content:center!important}
 body.mob.hud1 #dock .cap{display:flex!important;flex-direction:row!important;align-items:center!important;gap:3px!important;height:auto!important}
 body.mob.hud1 #dock .cap .aslot,body.mob.hud1 #dock .cap .aslot.sub{width:var(--hs)!important;height:var(--hs)!important;margin:0!important}
 body.mob.hud1 #dock #bar.grid{display:flex!important;flex-wrap:nowrap!important;gap:2px!important;padding:2px 3px!important;height:auto!important;width:auto!important}
 body.mob.hud1 #dock #bar .sk{width:calc(var(--hs) - 2px)!important;height:calc(var(--hs) - 2px)!important}
 body.mob.hud1 #chatTick{bottom:calc(var(--dockH,48px) + 42px)!important}
 body.mob.hud1 #dock .hl{display:flex!important;justify-content:flex-end;align-items:center;gap:clamp(3px,.7vw,6px)}
 body.mob.hud1 #dock .hr{display:flex!important;justify-content:flex-start;align-items:center;gap:clamp(3px,.7vw,6px)}
 body.mob.hud1 #dock #bar{position:relative!important;overflow:visible!important}
 body.mob.hud1 #dock #bar #b6,body.mob.hud1 #dock #bar #b7,body.mob.hud1 #dock #bar #b8,body.mob.hud1 #dock #bar #b9,body.mob.hud1 #dock #bar #b10{position:absolute!important;bottom:calc(100% + 5px);background:rgba(12,9,6,.32)!important;border:1px solid rgba(255,232,190,.3)!important;box-shadow:0 1px 3px rgba(0,0,0,.35)!important;backdrop-filter:blur(1px)}
 body.mob.hud1 #dock #bar #b6{left:3px} body.mob.hud1 #dock #bar #b7{left:calc(3px + var(--hs))} body.mob.hud1 #dock #bar #b8{left:calc(3px + 2 * var(--hs))} body.mob.hud1 #dock #bar #b9{left:calc(3px + 3 * var(--hs))} body.mob.hud1 #dock #bar #b10{left:calc(3px + 4 * var(--hs))}
 body.mob.hud1 #dock .core{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;grid-template-rows:auto auto auto!important;column-gap:4px!important;row-gap:2px!important;align-items:center!important;flex:0 0 calc(var(--hs) * 7)!important;width:calc(var(--hs) * 7)!important;height:auto!important;padding:0!important;position:relative}
 body.mob.hud1 #dock .core .modes{display:none!important}
 body.mob.hud1 #dock .core .xprow{display:contents!important}
 body.mob.hud1 #dock .core .hudfr{display:none!important}
 body.mob.hud1 #dock .core .lvb{grid-column:1;grid-row:1 / span 3;transform:none!important;min-width:0!important;width:calc(var(--hs) - 8px);height:calc(var(--hs) - 8px);line-height:calc(var(--hs) - 10px)!important;font-size:11px!important;border-radius:6px!important;background:linear-gradient(#8a68e0,#3a2a7a)!important;border:1px solid #d4af6a!important;box-shadow:0 0 0 1px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.25);padding:0!important;margin:0!important}
 body.mob.hud1 #dock .core .gem{grid-column:2;grid-row:1;height:auto!important;margin:0!important;display:block!important}
 body.mob.hud1 #dock .core .hex{margin:0!important;height:13px!important;clip-path:none!important;border-radius:4px!important;background:#1a0807!important;border:1px solid #5a2a22!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.7);overflow:hidden}
 body.mob.hud1 #dock .core #hpFill{position:absolute!important;left:0!important;right:0!important;top:0!important;bottom:0!important;width:100%!important;height:100%!important;margin:0!important;border-radius:3px;background:linear-gradient(#ff6a55,#c42a1e 55%,#8e1610)!important}
 body.mob.hud1 #dock .core .hex::before,body.mob.hud1 #dock .core .hex::after,body.mob.hud1 #dock .core .gem::before,body.mob.hud1 #dock .core .gem::after{display:none!important}
 body.mob.hud1 #dock .core #hpTxt{font-size:10px!important;line-height:11px!important;letter-spacing:.02em}
 body.mob.hud1 #dock .core .bar.mp{grid-column:2;grid-row:2;height:8px!important;margin:0!important;border-radius:3px!important;border:1px solid #1c3150!important;background:#08101c!important;overflow:hidden!important}
 body.mob.hud1 #dock .core .bar.mp i{background:linear-gradient(#6aaef0,#2a62a8)!important}
 body.mob.hud1 #dock .core .bar.mp b{font-size:7.5px!important;line-height:6px!important}
 body.mob.hud1 #dock .core .bar.xp{grid-column:2;grid-row:3;height:5px!important;margin:0!important;border-radius:3px!important;border:1px solid #2e2250!important;background:#0c0816!important;overflow:hidden!important}
 body.mob.hud1 #dock .core .bar.xp b{display:none!important}
 body.mob.hud1 #dock #bar2 .sk{width:calc(var(--hs) - 2px)!important;height:calc(var(--hs) - 2px)!important;min-width:0!important}
 body.mob.hud1 #dock #bar2{gap:2px!important;padding:2px 3px!important;flex:0 0 auto!important}
 body.mob.hud1 #dock #bar.grid,body.mob.hud1 #dock .cap{flex:0 0 auto!important}
 body.mob.hud1 #dock .core .cmdbar{grid-column:3;grid-row:1 / span 3;position:static!important;transform:none!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;display:flex!important}
 body.mob.hud1 #dock .core .cmdbar #btnStats,body.mob.hud1 #dock .core .cmdbar #btnSkills{display:none!important}
 body.mob.hud1 #dock .core .cmdbar #bF{width:calc(var(--hs) - 4px)!important;height:calc(var(--hs) - 4px)!important;border-radius:6px!important}
 body.mob.hud1 #dock .rightp{display:flex!important;flex-direction:row!important;align-items:center!important;gap:4px!important;width:auto!important;height:auto!important;position:relative}
 body.mob.hud1 #dock .rightp .items{width:auto!important;height:auto!important}
 body.mob.hud1 #dock .menu{display:none!important}
 body.mob.hud1 #dock .menu.pop{display:grid!important;position:absolute!important;right:0;bottom:calc(100% + 8px);grid-template-columns:repeat(4,auto)!important;gap:5px!important;padding:7px!important;width:auto!important;height:auto!important;background:linear-gradient(#2d241b,#140f0b)!important;border:1px solid #7a6038!important;border-radius:9px!important;box-shadow:0 6px 18px rgba(0,0,0,.6)!important;z-index:60}
 body.mob.hud1 #dock .menu.pop .mx{display:block}
 body.mob.hud1 #dock .menu.pop button{height:30px!important;min-width:58px!important;font-size:12.5px!important;padding:0 8px!important}
 body.mob.hud1 #menuTog{display:flex;align-items:center;justify-content:center;width:calc(var(--hs) + 2px);height:var(--hs);font-size:17px;line-height:1;color:#ecd08f;background:linear-gradient(#3a2e20,#1c160f);border:1px solid #7a6038;border-radius:7px;position:relative}
 body.mob.hud1 #menuTog.has::after{content:'';position:absolute;top:2px;right:2px;width:7px;height:7px;border-radius:50%;background:#ff6a3a;box-shadow:0 0 5px #ff6a3a}
}`;
  document.head.appendChild(st);
  { const dock = $('dock'), capL = dock && dock.querySelector('.capL'), bar = $('bar'), core = dock && dock.querySelector('.core'), rpp = dock && dock.querySelector('.rightp'), capR = dock && dock.querySelector('.capR');
    // the strip's two wings, so the life bars sit in the middle of the screen with equal room each side
    if (dock && capL && bar && core && rpp && capR) { const hl = document.createElement('div'), hr = document.createElement('div'); hl.className = 'hl'; hr.className = 'hr'; dock.insertBefore(hl, capL); hl.append(capL, bar); core.after(hr); hr.append(rpp, capR); } }
  hudApply();
  const rp = document.querySelector('#dock .rightp'), mn = document.querySelector('#dock .menu');
  if (rp && mn) {
    const tog = document.createElement('button'); tog.id = 'menuTog'; tog.type = 'button'; tog.textContent = '≡'; tog.setAttribute('aria-label', '메뉴'); rp.appendChild(tog);
    const ref = mn.querySelector('button'), mk = (t, id) => { const b = document.createElement('button'); b.type = 'button'; b.className = (ref ? ref.className + ' ' : '') + 'mx'; b.textContent = t; b.onclick = () => { const o = $(id); if (o) o.click(); }; mn.insertBefore(b, mn.firstChild); };
    mk('스킬', 'btnSkills'); mk('능력치', 'btnStats');
    tog.onclick = e => { e.stopPropagation(); mn.classList.toggle('pop'); };
    mn.addEventListener('click', () => setTimeout(() => mn.classList.remove('pop'), 0));
    document.addEventListener('pointerdown', e => { if (mn.classList.contains('pop') && !mn.contains(e.target) && e.target !== tog) mn.classList.remove('pop'); }, true);
    setInterval(() => { const h = ['btnStats', 'btnSkills'].some(id => { const o = $(id); return o && o.classList.contains('has'); }); tog.classList.toggle('has', h); }, 800);
  }
}
// how far the bottom strip reaches up, so the camera can centre the hero in the open part of the screen
let HUD_OFF = 0;
setInterval(() => { const d = $('dock'); if (!d || !ZOOM) return; const r = d.getBoundingClientRect(), H = cv.clientHeight || innerHeight; HUD_OFF = r.height && r.top > H * .5 ? Math.max(0, H - r.top) / 2 / ZOOM : 0; }, 400);

// 정보창 설정: the one-row strip or the old two rows on a landscape phone, and its size
function hudApply() { document.body.classList.toggle('hud1', OPT.hudRow !== 'two'); document.body.style.setProperty('--hk', String(OPT.hudSz || 1)); }

/* ===== 이동 (2026-12-12): the 임무 menu button becomes 이동 — straight to a town or a hunting ground =====
   (the quest stays one tap away in the window at the top right) */
// 2026-12-16 예전 시험용 지역(하울 변경 숲·루멘·구릉·첨탑·호수 등)은 이동 목록에서 지우고, 지금 이야기의 장별 지역만 보인다.
// 가 본 곳만 바로 갈 수 있고(전체 지도와 같은 기준), 예전 지역에 저장된 캐릭터는 마지막 장의 마을로 옮겨 준다.
const OLD_ZONES = ['mist', 'foundry', 'city', 'guild', 'idolfane', 'hills', 'sky', 'spire', 'lake', 'observ', 'grove', 'roots', 'mine', 'minetown', 'huntvil', 'bigtest'];
const TRAVEL_TOWNS = [], TRAVEL_HUNT = [];
const TV_CH = [['c1', '1장 · 무너진 맹세'], ['c2', '2장 · 땅의 심장'], ['c3', '3장 · 본능의 땅'], ['c4', '4장 · 빛의 우상']];
function tvLatestTown() { const seen = (Q && Q.wvis) || {}; for (const t of ['c4town', 'c3town', 'c2town']) if (seen[t] && ZONES[t]) return t; return 'c1town'; }
function openTravel() {
  if (!started || !P) return;
  const seen = (typeof wmSeen === 'function' ? wmSeen() : (Q.wvis || {}));
  const btn = id => { const z = ZONES[id]; if (!z) return ''; const here = zoneId === id, town = /town$/.test(id), dg = /d\d$/.test(id);
    const sub = here ? '지금 있는 곳' : town ? '마을' : dg ? '던전' : (z.boss && z.boss.lvl ? `보스 Lv ${z.boss.lvl}` : '사냥터');
    return `<button class="tvb${here ? ' here' : ''}" data-tv="${id}"${here ? ' disabled' : ''}><b>${town ? (z.town || z.name) : z.name}</b><small>${sub}</small></button>`; };
  const ids = Object.keys((typeof WORLD === 'object' && WORLD.zones) || {});
  let body = `<style>.tvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px;margin:4px 0 10px}.tvh{font-size:12px;color:#ecd08f;margin:2px 0 4px;letter-spacing:.05em}
.tvb{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:7px 9px;border-radius:8px;border:1px solid #6a5434;background:linear-gradient(#2d241b,#17120d);color:#efe4cc;text-align:left;cursor:pointer}
.tvb b{font-size:13px;font-weight:700}.tvb small{font-size:10.5px;color:#b8a888}.tvb:active{filter:brightness(1.25)}.tvb.here{opacity:.45;cursor:default}.tvn{font-size:11px;color:#8a7a60;margin:-2px 0 8px}</style>`;
  let any = 0;
  for (const [pre, title] of TV_CH) {
    const L = ids.filter(id => id.startsWith(pre) && ZONES[id] && (seen[id] || id === zoneId || id === 'c1town'))
      .sort((a, b) => (/town$/.test(b) - /town$/.test(a)) || (/d\d$/.test(a) - /d\d$/.test(b)) || ids.indexOf(a) - ids.indexOf(b));
    if (!L.length) continue; any++;
    body += `<div class="tvh">${title}</div><div class="tvg">${L.map(btn).join('')}</div>`;
  }
  body += '<div class="tvn">한 번 가 본 곳만 바로 갈 수 있어요.</div>';
  showDialog('이동', '가고 싶은 곳을 누르면 바로 이동해요', body, [{ label: '닫기', ghost: true, fn: closeDialog }]);
  document.querySelectorAll('#dlgBody .tvb').forEach(b => b.onclick = () => {
    const id = b.dataset.tv; if (!ZONES[id] || b.disabled) return;
    if (!P.alive) { toast('쓰러진 동안에는 이동할 수 없어요'); return; }
    closeDialog(); travel(id);
  });
}
{ const lzO = loadZone; loadZone = function (id) { if (OLD_ZONES.includes(id) && id !== 'mist' && !window.__allowOld) { id = tvLatestTown(); setTimeout(() => { try { if (P && ZONE && ZONE.spawn) { P.x = ZONE.spawn.x; P.y = ZONE.spawn.y; P.path = null; P.moveTo = null; } } catch (_) { } }, 0); } return lzO.apply(this, [id].concat(Array.prototype.slice.call(arguments, 1))); }; }
const MIST_FIELD = { x: 24.5, y: 37.5 };
