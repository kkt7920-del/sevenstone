/* ===== 전체 지도 (2026-12-12) =================================================================================
   대륙 하나를 18×18 격자(한 칸 = 사냥 지역 하나, 128칸)로 나누고, 장마다 자기 구역을 미리 정해 둔다.
   지역은 정해진 칸에 놓이고, 지도는 각 지역의 실제 맵(미리 그려 둔 축소 그림)을 그 자리에 이어 붙여 그린다.
   7장까지 만들어도 같은 지도에 칸만 채우면 된다. M 키 또는 '전체' 버튼으로 연다. */
const WORLD = {
  cell: 128, size: 18,
  // each chapter's block of cells [x, y, w, h] on the continent; 1장 is in the south-west
  chapters: [   // the blocks tile the whole continent, so neighbouring chapters share their borders
    { n: 1, name: '1장 · 무너진 맹세', block: [0, 10, 4, 8] },
    { n: 2, name: '2장 · 땅의 심장', block: [4, 10, 6, 8] },
    { n: 3, name: '3장 · 본능의 땅', block: [10, 10, 8, 8] },
    { n: 4, name: '4장 · 빛의 우상', block: [13, 0, 5, 10] },
    { n: 5, name: '5장 · 하늘의 절망', block: [6, 0, 7, 5] },
    { n: 6, name: '6장 · 꺼진 별과 달', block: [0, 0, 6, 10] },
    { n: 7, name: '7장 · 가디언의 자수정', block: [6, 5, 7, 5] }
  ],
  // the zones made so far, by cell
  zones: { c1farm: [1, 10], c1saw: [0, 11], c1town: [1, 11], c1grave: [2, 11], c1seed: [1, 12], c1d1: [0, 10], c1d2: [2, 10], c1d3: [2, 12], c1d4: [0, 12] },
  // places still to make in 1장 (shown as dotted cells)
  planned: [{ name: '오스의 야영지', cell: [1, 13], kind: 'camp' }, { name: '무너진 성벽 마을', cell: [0, 14] }, { name: '징집소 터', cell: [1, 14] },
    { name: '잿더미 숲', cell: [0, 15] }, { name: '폐성 아랫마을', cell: [1, 15] }, { name: '군주의 폐성', cell: [2, 15], kind: 'boss' }],
  towns: { c1town: 1 }
};
const WM = { s: 3, open: false, zoom: .55, cx: 0, cy: 0, land: null, drag: null, el: null, cv: null };
// world tile → map pixels (the same iso slant as the game, so up on the map is up on the screen)
const wmIso = (wx, wy) => [(wx - wy) * WM.s, (wx + wy) * WM.s / 2];
const wmZoneOrigin = id => { const c = WORLD.zones[id], n = (ZONES[id] && ZONES[id].size) || 128; return [c[0] * WORLD.cell + (WORLD.cell - n) / 2, c[1] * WORLD.cell + (WORLD.cell - n) / 2]; };
function wmSeen() { Q.wvis = Q.wvis || {}; return Q.wvis; }
// the land: every chapter's block, a little wider, with a ragged coast
function wmLand() {
  if (WM.land) return WM.land;
  const S = WORLD.size * WORLD.cell, q = 4, W = Math.ceil(S * 2 * WM.s / q) + 40, H = Math.ceil(S * WM.s / q) + 40, ox = S * WM.s / q + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const P = (wx, wy) => { const [x, y] = wmIso(wx, wy); return [x / q + ox, y / q + 20]; };
  const R = mulberry32(77);
  g.fillStyle = '#000';
  for (const ch of WORLD.chapters) { const [bx, by, bw, bh] = ch.block, m = 40, C = WORLD.cell;
    for (let k = 0; k < 26; k++) { const wx = (bx + R() * bw) * C, wy = (by + R() * bh) * C, r = C * (.9 + R() * .8); const [x, y] = P(wx, wy); g.beginPath(); g.ellipse(x, y, r * 2 * WM.s / q * .72, r * WM.s / q * .72, 0, 0, TAU); g.fill(); }
    const a = P(bx * C - m, by * C - m), b = P((bx + bw) * C + m, by * C - m), d = P((bx + bw) * C + m, (by + bh) * C + m), e = P(bx * C - m, (by + bh) * C + m);
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); g.lineTo(...e); g.fill(); }
  // 2026-12-20 바다로 남길 칸(WORLD.sea): 장 땅을 그린 뒤 그 칸을 둥글게 파내 해안선을 만든다 (6장 바닷가가 대륙 바다와 맞게)
  if (WORLD.sea && WORLD.sea.length) { const C = WORLD.cell; g.globalCompositeOperation = 'destination-out';
    for (const [sx, sy] of WORLD.sea) { const e = 10; const pts = [[sx * C - e, sy * C - e], [(sx + 1) * C + e, sy * C - e], [(sx + 1) * C + e, (sy + 1) * C + e], [sx * C - e, (sy + 1) * C + e]].map(([a, b]) => P(a, b));
      g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
      for (let k = 0; k < 3; k++) { const [x, y] = P((sx + .2 + R() * .6) * C, (sy + .2 + R() * .6) * C), r = C * (.5 + R() * .4); g.beginPath(); g.ellipse(x, y, r * 2 * WM.s / q * .72, r * WM.s / q * .72, 0, 0, TAU); g.fill(); } }
    g.globalCompositeOperation = 'source-over'; }
  const B = document.createElement('canvas'); B.width = W; B.height = H; const bg = B.getContext('2d'); try { bg.filter = 'blur(10px)'; } catch (_) { } bg.drawImage(c, 0, 0);
  const id = bg.getImageData(0, 0, W, H), d = id.data, hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
    nz = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy, sm = t => t * t * (3 - 2 * t), a = hs(ix, iy), b = hs(ix + 1, iy), c = hs(ix, iy + 1), e = hs(ix + 1, iy + 1); return a + (b - a) * sm(u) + (c - a) * sm(v) + (a - b - c + e) * sm(u) * sm(v); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, a = d[i + 3] + (nz(x / 14, y / 14) - .5) * 70 + (nz(x / 4, y / 4) - .5) * 30; d[i + 3] = a > 128 ? 255 : 0; }
  bg.putImageData(id, 0, 0);
  WM.land = { c: B, q, ox }; return WM.land;
}
// parchment: a warm paper tone with blotches, drawn once
let WM_PAPER = null;
function wmPaper() {
  if (WM_PAPER) return WM_PAPER; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#c8b18a'; g.fillRect(0, 0, 512, 512); const R = mulberry32(9);
  try { g.filter = 'blur(14px)'; } catch (_) { } for (let k = 0; k < 90; k++) { const x = R() * 512, y = R() * 512, r = 10 + R() * 40; g.fillStyle = `rgba(${R() < .5 ? '120,90,55' : '235,215,175'},${.03 + R() * .04})`; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill(); } } g.filter = 'none';
  for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(80,55,30,${R() * .08})`; g.fillRect(R() * 512, R() * 512, 1, 1); }
  WM_PAPER = c; return c;
}
function wmEnsureUI() {
  if (WM.el) return;
  const el = document.createElement('div'); el.id = 'wmap'; el.hidden = true;
  el.innerHTML = `<canvas id="wmCv"></canvas><div class="wmTop"><b>대륙 지도</b><span id="wmSub"></span></div><div class="wmBtns"><button id="wmIn" type="button">＋</button><button id="wmOut" type="button">－</button><button id="wmHere" type="button">내 위치</button><button id="wmX" type="button">닫기</button></div>`;
  const st = document.createElement('style');
  st.textContent = `#wmap{position:fixed;inset:0;z-index:80;background:#1a140d}#wmap[hidden]{display:none}#wmCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#wmap .wmTop{position:absolute;left:50%;top:10px;transform:translateX(-50%);text-align:center;color:#3a2412;font:700 18px "IBM Plex Sans KR",sans-serif;text-shadow:0 1px 0 rgba(255,240,210,.6);pointer-events:none}#wmap .wmTop span{display:block;font-size:12px;font-weight:500;color:#5a3a1e}
#wmap .wmBtns{position:absolute;right:10px;top:10px;display:flex;gap:6px}#wmap .wmBtns button{height:32px;min-width:40px;padding:0 10px;border-radius:7px;border:1px solid #6a4a28;background:linear-gradient(#3a2c1c,#1e160d);color:#ecd08f;font:700 13px "IBM Plex Sans KR",sans-serif}`;
  document.head.appendChild(st); document.getElementById('app').appendChild(el);
  WM.el = el; WM.cv = el.querySelector('#wmCv');
  const zoomBy = (f, px, py) => { const cv = WM.cv, w = cv.clientWidth, h = cv.clientHeight, mx = px ?? w / 2, my = py ?? h / 2, z0 = WM.zoom, z1 = clamp(z0 * f, .12, 2.2);
    WM.cx += (mx - w / 2) / z0 - (mx - w / 2) / z1; WM.cy += (my - h / 2) / z0 - (my - h / 2) / z1; WM.zoom = z1; wmDraw(); };
  el.querySelector('#wmIn').onclick = () => zoomBy(1.35); el.querySelector('#wmOut').onclick = () => zoomBy(1 / 1.35);
  el.querySelector('#wmHere').onclick = () => { wmCenterOnPlayer(); wmDraw(); }; el.querySelector('#wmX').onclick = () => wmToggle(false);
  WM.cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
  const pts = new Map(); let pinch = 0, moved = 0;
  WM.cv.addEventListener('pointerdown', e => { WM.cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  WM.cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomBy(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved = 9; return; }
    if (Math.abs(dx) + Math.abs(dy) > 0) { moved += Math.abs(dx) + Math.abs(dy); WM.cx -= dx / WM.zoom; WM.cy -= dy / WM.zoom; wmDraw(); } });
  const up = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (p && moved < 6) wmClick(e.offsetX, e.offsetY); };
  WM.cv.addEventListener('pointerup', up); WM.cv.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  addEventListener('resize', () => { if (WM.open) wmDraw(); });
}
function wmPlayerWorld() { if (!P || !WORLD.zones[zoneId]) return null; const [ox, oy] = wmZoneOrigin(zoneId); return [ox + P.x, oy + P.y]; }
function wmCenterOnPlayer() { const w = wmPlayerWorld() || [1.5 * WORLD.cell, 12 * WORLD.cell]; const [x, y] = wmIso(w[0], w[1]); WM.cx = x; WM.cy = y; }
function wmToggle(v) {
  wmEnsureUI(); WM.open = v === undefined ? !WM.open : !!v; WM.el.hidden = !WM.open;
  if (WM.open) { if (WORLD.zones[zoneId]) wmSeen()[zoneId] = 1; wmCenterOnPlayer(); wmDraw(); WM.anim = setInterval(() => WM.open && wmDraw(), 120); } else clearInterval(WM.anim);
}
// screen ↔ map
const wmS = (mx, my) => { const cv = WM.cv; return [(mx - WM.cx) * WM.zoom + cv.clientWidth / 2, (my - WM.cy) * WM.zoom + cv.clientHeight / 2]; };
// 2026-12-20 지하 던전은 땅 위 지역과 똑같아 보이지 않게: 어두운 바위 굴빛으로 칠하고, 걸을 수 있는 굴길만 흐린 돌빛으로 남긴다
function wmCaveImg(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255;
    if (l > .55) { p[i] = 96 + l * 40; p[i + 1] = 90 + l * 36; p[i + 2] = 96 + l * 44; } else { p[i] = 34 + l * 30; p[i + 1] = 30 + l * 26; p[i + 2] = 38 + l * 30; } }
  g.putImageData(d, 0, 0);
  // 바위 결: 굴길 둘레에 어두운 돌 점
  g.globalCompositeOperation = 'source-atop'; const R = mulberry32(im.width + im.height);
  for (let k = 0; k < 900; k++) { const x = R() * c.width, y = R() * c.height; g.fillStyle = `rgba(${R() < .5 ? '20,18,24' : '120,112,120'},${.18 + R() * .25})`; g.beginPath(); g.arc(x, y, 1 + R() * 3, 0, TAU); g.fill(); }
  return c; }
function wmDraw() {
  const cv = WM.cv, dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const z = WM.zoom, T = performance.now() / 1000;
  // sea, then the land on parchment
  { const sg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .7); sg.addColorStop(0, '#71827f'); sg.addColorStop(1, '#3f4b4a'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  const L = wmLand(), [lx, ly] = wmS(-L.ox * L.q, -20 * L.q);
  const lay = document.createElement('canvas'); lay.width = cv.width; lay.height = cv.height; const lg = lay.getContext('2d'); lg.setTransform(dpr, 0, 0, dpr, 0, 0);
  lg.imageSmoothingEnabled = true; lg.drawImage(L.c, lx, ly, L.c.width * L.q * z, L.c.height * L.q * z);
  lg.globalCompositeOperation = 'source-in'; lg.fillStyle = lg.createPattern(wmPaper(), 'repeat'); lg.fillRect(0, 0, w, h);
  g.save(); g.filter = 'blur(3px)'; g.globalAlpha = .55; g.drawImage(L.c, lx, ly + 3, L.c.width * L.q * z, L.c.height * L.q * z); g.restore();
  g.drawImage(lay, 0, 0, w, h);
  // the coast: a dark line just outside the land
  g.save(); g.globalCompositeOperation = 'destination-over'; g.restore();
  const seen = wmSeen(), C = WORLD.cell;
  // each zone's real map where it lies; a zone not yet visited is only a faint shape
  for (const [id, cell] of Object.entries(WORLD.zones)) {
    const th = typeof WM_THUMB !== 'undefined' && WM_THUMB[id]; if (!th) continue;
    if (!th.im) { th.im = new Image(); th.im.onload = () => WM.open && wmDraw(); th.im.src = th.img; }
    const [ox, oy] = wmZoneOrigin(id), n = (ZONES[id] && ZONES[id].size) || 128, [ax, ay] = wmIso(ox, oy), [sx, sy] = wmS(ax - n * WM.s, ay);
    if (th.im.complete && th.im.width) { const dg = /d\d$/.test(id) || (ZONES[id] && ZONES[id].cave); if (dg && !th.dk) th.dk = wmCaveImg(th.im); g.globalAlpha = seen[id] ? 1 : .32; g.drawImage(dg ? th.dk : th.im, sx, sy, n * 2 * WM.s * z, n * WM.s * z); g.globalAlpha = 1; }
  }
  wmLinks(g);
  // the chapters' borders (red, like a campaign map) and names
  g.lineWidth = Math.max(1.5, 3 * z); g.lineJoin = 'round';
  for (const ch of WORLD.chapters) { const [bx, by, bw, bh] = ch.block, made = Object.values(WORLD.zones).some(([x, y]) => x >= bx && x < bx + bw && y >= by && y < by + bh), pts = [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]].map(([a, b]) => wmS(...wmIso(a * C, b * C)));
    g.strokeStyle = made ? 'rgba(180,40,30,.9)' : 'rgba(150,40,30,.45)'; g.setLineDash(made ? [] : [10, 7]); g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.setLineDash([]);
    let [cx, cy] = wmS(...wmIso((bx + bw / 2) * C, (by + bh / 2) * C));
    if (made) { // 2026-12-20 장 이름은 그 장 지역들의 한가운데 위쪽에 (다른 장 칸 위에 겹쳐 뜨지 않게), 바탕을 깔아 읽히게
      const zs = Object.values(WORLD.zones).filter(([x, y]) => x >= bx && x < bx + bw && y >= by && y < by + bh); let ax = 0, ay = 0, top = 1e9;
      for (const [x, y] of zs) { const [px, py] = wmS(...wmIso((x + .5) * C, (y + .5) * C)); ax += px; ay += py; const t = wmS(...wmIso(x * C, y * C))[1]; if (t < top) top = t; }
      cx = ax / zs.length; cy = Math.min(ay / zs.length, top - 6); g.font = '700 16px "IBM Plex Sans KR",serif'; const tw = g.measureText(ch.name).width + 16;
      g.fillStyle = 'rgba(244,228,190,.82)'; g.strokeStyle = 'rgba(160,42,32,.75)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect ? g.roundRect(cx - tw / 2, cy - 13, tw, 24, 6) : g.rect(cx - tw / 2, cy - 13, tw, 24); g.fill(); g.stroke(); }
    wmText(g, ch.name, cx, cy, made ? '#a02a20' : 'rgba(120,40,30,.75)', made ? 16 : 14);
    if (!made) wmText(g, '아직 열리지 않은 땅', cx, cy + 18, 'rgba(90,60,35,.7)', 11); }
  // the places still to make in 1장
  for (const p of WORLD.planned) { const [cx, cy] = p.cell, n = p.kind === 'camp' ? 32 : 128, o = (C - n) / 2, pts = [[0, 0], [n, 0], [n, n], [0, n]].map(([a, b]) => wmS(...wmIso(cx * C + o + a, cy * C + o + b)));
    g.strokeStyle = 'rgba(90,60,35,.55)'; g.setLineDash([5, 5]); g.lineWidth = 1.2; g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke(); g.setLineDash([]);
    const [mx, my] = wmS(...wmIso(cx * C + C / 2, cy * C + C / 2)); if (p.kind === 'boss') wmIcon(g, 'boss', mx, my, 12); wmText(g, p.name, mx, my + (p.kind === 'boss' ? 16 : 0), 'rgba(80,55,30,.75)', 12); }
  // icons for the zones made: names, towns, bosses, story places (once seen)
  WM.hits = [];
  for (const [id, cell] of Object.entries(WORLD.zones)) { const th = typeof WM_THUMB !== 'undefined' && WM_THUMB[id], z0 = ZONES[id]; if (!z0) continue; const [ox, oy] = wmZoneOrigin(id), n = z0.size || 128;
    const [cx, cy] = wmS(...wmIso(ox + n / 2, oy + n / 2));
    if (WORLD.towns[id]) { wmIcon(g, 'town', cx, cy, 13); WM.hits.push({ x: cx, y: cy, r: 18, id }); }
    if (z0.cave) wmIcon(g, 'dungeon', cx, cy - 14, 11);
    if (th && seen[id]) { for (const sp of th.meta.spots || []) { const [sx, sy] = wmS(...wmIso(ox + sp[0], oy + sp[1])); wmIcon(g, 'spot', sx, sy, 6); if (z > .45) wmText(g, sp[2], sx, sy + 12, '#4a2e16', 10.5); }
      if (th.meta.boss) { const [bx, by] = wmS(...wmIso(ox + th.meta.boss[0], oy + th.meta.boss[1])); wmIcon(g, 'boss', bx, by, 11); } }
    wmText(g, z0.name + (z0.cave ? ' · 지하' : ''), cx, cy + (WORLD.towns[id] ? 18 : 0), seen[id] ? '#2e1a0a' : 'rgba(70,45,25,.6)', WORLD.towns[id] ? 15 : 13.5); }
  // the quest, and where the player is
  try { const s = typeof storyCur === 'function' ? storyCur() : null; if (s && s.npc && ZONES.c1town && (ZONES.c1town.npcs || []).some(n => n.id === s.npc)) { const [ox, oy] = wmZoneOrigin('c1town'), [qx, qy] = wmS(...wmIso(ox + 64, oy + 64)); g.save(); g.translate(qx, qy - 26 - Math.abs(Math.sin(T * 4)) * 5); g.fillStyle = '#ffcf3a'; g.strokeStyle = '#3a2410'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 9); g.lineTo(-8, -5); g.lineTo(8, -5); g.closePath(); g.fill(); g.stroke(); g.restore(); WM.sub = '지금 할 일 · ' + s.title; } else WM.sub = s ? '지금 할 일 · ' + s.title : ''; } catch (_) { }
  const pw = wmPlayerWorld(); if (pw) { const [px, py] = wmS(...wmIso(pw[0], pw[1])); for (let k = 0; k < 3; k++) { const f = (T * .7 + k / 3) % 1; g.strokeStyle = `rgba(30,90,190,${(1 - f) * .9})`; g.lineWidth = 2; g.beginPath(); g.ellipse(px, py, 5 + f * 26, (5 + f * 26) * .5, 0, 0, TAU); g.stroke(); }
    g.fillStyle = '#fff'; g.strokeStyle = '#1f5fb8'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 5, 0, TAU); g.fill(); g.stroke(); }
  const sub = document.getElementById('wmSub'); if (sub) sub.textContent = (WM.sub || '') + (WORLD.zones[zoneId] ? '' : '  · 지금 있는 곳은 새 대륙 지도 밖이에요');
  // a compass rose, top left
  wmCompass(g, 60, 90, 38);
}
function wmText(g, t, x, y, col, size) { g.font = `700 ${size}px "IBM Plex Sans KR",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(240,225,190,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
function wmIcon(g, k, x, y, r) {
  g.save(); g.translate(x, y);
  if (k === 'town') { g.fillStyle = '#1e6fb0'; g.strokeStyle = '#e8f6ff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8f6ff'; g.beginPath(); g.arc(0, 0, r * .35, 0, TAU); g.fill(); }
  else if (k === 'boss') { g.fillStyle = '#7a1410'; g.strokeStyle = '#ffb0a0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r, -r * .3); g.lineTo(-r * .55, -r); g.lineTo(-r * .2, -r * .45); g.lineTo(r * .2, -r * .45); g.lineTo(r * .55, -r); g.lineTo(r, -r * .3); g.quadraticCurveTo(r, r, 0, r); g.quadraticCurveTo(-r, r, -r, -r * .3); g.fill(); g.stroke(); g.fillStyle = '#ffcf6a'; g.beginPath(); g.arc(-r * .35, 0, r * .16, 0, TAU); g.arc(r * .35, 0, r * .16, 0, TAU); g.fill(); }
  else if (k === 'dungeon') { g.fillStyle = '#3a2a4a'; g.strokeStyle = '#d8c8f0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r, r * .8); g.lineTo(-r, -r * .1); g.arc(0, -r * .1, r, Math.PI, 0); g.lineTo(r, r * .8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#0c0810'; g.beginPath(); g.moveTo(-r * .45, r * .8); g.lineTo(-r * .45, 0); g.arc(0, 0, r * .45, Math.PI, 0); g.lineTo(r * .45, r * .8); g.closePath(); g.fill(); }
  else { g.fillStyle = '#d8b25a'; g.strokeStyle = '#4a2e16'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 0); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function wmCompass(g, x, y, r) { g.save(); g.translate(x, y); g.strokeStyle = 'rgba(70,45,25,.7)'; g.fillStyle = 'rgba(70,45,25,.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, r * .7, 0, TAU); g.stroke();
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 - Math.PI / 2, l = k % 2 ? r * .55 : r * 1.05; g.beginPath(); g.moveTo(Math.cos(a - .18) * r * .18, Math.sin(a - .18) * r * .18); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + .18) * r * .18, Math.sin(a + .18) * r * .18); g.closePath(); g.fill(); }
  g.restore(); }
// a tap on a town you have been to takes you there
function wmClick(x, y) {
  for (const h of WM.hits || []) if (dxy(x, y, h.x, h.y) < h.r) {
    if (!wmSeen()[h.id]) { toast('아직 가 보지 않은 곳이에요'); return; }
    if (zoneId === h.id) { toast('지금 있는 곳이에요'); return; }
    if (!P.alive) { toast('쓰러진 동안에는 이동할 수 없어요'); return; }
    wmToggle(false); travel(h.id); return;
  }
}
// remember the zones the player has walked
{ const lz = loadZone; loadZone = function (id) { const r = lz.apply(this, arguments); if (WORLD.zones[id]) wmSeen()[id] = 1; return r; }; }
// M opens the continent map (the sound switch moves to Shift+M); a '전체' button sits beside '지도'
window.addEventListener('keydown', e => { if (!started || e.code !== 'KeyM') return; e.stopImmediatePropagation(); e.preventDefault();
  if (e.shiftKey) { AUD.on = !AUD.on; applyVol(); saveAudio(); toast(AUD.on ? '소리를 켰습니다' : '소리를 껐습니다'); return; }
  if (!paused() || WM.open) wmToggle(); }, true);
window.addEventListener('keydown', e => { if (WM.open && e.code === 'Escape') { e.stopImmediatePropagation(); wmToggle(false); } }, true);
{ const wb = document.querySelector('#mapWin .wbtns'); if (wb) { const b = document.createElement('button'); b.id = 'btnWorld'; b.type = 'button'; b.title = '대륙 지도 (M)'; b.textContent = '전체'; b.style.fontWeight = '700'; b.onclick = e => { e.stopPropagation(); if (started) wmToggle(); };
  const m = document.getElementById('btnMapO'); if (m) m.after(b); else wb.insertBefore(b, wb.firstChild); } }
// the zone's picture for the continent map: only the ground you can walk (cream, inked edge), roads, water and a stipple of woods along the paths.
// Made offline from the generated zone (the zones are seeded, so the picture always matches) and kept in WM_THUMB.
function wmMakeThumb() {
  const s = WM.s * 2, W = N * 2 * s, H = N * s, iso = g => g.setTransform(s, s / 2, -s, s / 2, N * s, 0);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const mask = (f, blur) => { const m = document.createElement('canvas'); m.width = m.height = N; const mg = m.getContext('2d'), id = mg.createImageData(N, N);
    for (let i = 0; i < N * N; i++) if (f(i)) id.data[i * 4 + 3] = 255; mg.putImageData(id, 0, 0);
    const c = mk(), g = c.getContext('2d'); try { g.filter = `blur(${blur}px)`; } catch (_) { } iso(g); g.imageSmoothingEnabled = true; g.drawImage(m, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    const d = g.getImageData(0, 0, W, H); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0); return c; };
  const fill = (m, col) => { const c = mk(), g = c.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); return c; };
  const out = mk(), g = out.getContext('2d');
  const ok = i => !block[i] && tile[i] !== 3, wk = mask(ok, 2), rd = mask(i => ok(i) && tile[i] === 1, 1.4), wt = mask(i => tile[i] === 3, 2);
  // woods: dots just outside the walkable ground
  const near = new Uint8Array(N * N); for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const i = y * N + x; if (ok(i)) continue; let k = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (ok(i + dy * N + dx)) k = 1; near[i] = k; }
  const cave = ZONES[zoneId] && ZONES[zoneId].cave, R = mulberry32(3); g.fillStyle = cave ? 'rgba(60,52,44,.6)' : 'rgba(70,80,45,.55)';
  for (let i = 0; i < N * N; i++) if (near[i] && R() < .5) { const x = i % N + R(), y = (i / N | 0) + R(), px = (x - y) * s + N * s, py = (x + y) * s / 2; g.beginPath(); g.arc(px, py, s * (.35 + R() * .3), 0, TAU); g.fill(); }
  g.drawImage(fill(wt, 'rgba(70,105,120,.85)'), 0, 0);
  // the ink edge: the walk mask grown by a pixel, in dark brown, then the cream ground on top
  const ink = fill(wk, cave ? '#2a2018' : '#4a2e16'); for (const [dx, dy] of [[-1.6, 0], [1.6, 0], [0, -1.2], [0, 1.2]]) g.drawImage(ink, dx, dy);
  g.drawImage(fill(wk, cave ? '#a99d8a' : '#ead9ae'), 0, 0); 
  const meta = { spots: (ZONE.spots || []).filter(o => o.name).map(o => [o.x, o.y, o.name]), boss: ZONE.boss ? [ZONE.boss.x, ZONE.boss.y] : null };
  return { img: out.toDataURL('image/webp', .82), meta };
}
// lines between linked gates of neighbouring zones (the ground between the cells)
function wmLinks(g) {
  if (typeof C1_GATES === 'undefined') return; g.strokeStyle = 'rgba(110,70,35,.85)'; g.lineWidth = Math.max(1.5, 4 * WM.zoom); g.setLineDash([6, 4]); g.lineCap = 'round';
  const done = {};
  for (const [a, gs] of Object.entries(C1_GATES)) for (const [k, v] of Object.entries(gs)) { const b = v[2], key = [a, b].sort().join(); if (done[key + k]) continue; done[key + v[3]] = 1;
    if (!WORLD.zones[a] || !WORLD.zones[b] || !C1_GATES[b] || !C1_GATES[b][v[3]]) continue; const o1 = wmZoneOrigin(a), o2 = wmZoneOrigin(b), w = C1_GATES[b][v[3]];
    const p = wmS(...wmIso(o1[0] + v[0], o1[1] + v[1])), q = wmS(...wmIso(o2[0] + w[0], o2[1] + w[1])); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  g.setLineDash([]);
}
