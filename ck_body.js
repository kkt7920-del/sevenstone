/* ===== 1장: 야영지에서 군주의 폐성으로 들어가는 길 (2026-12-15) ================================================
   오스의 야영지(1,13) ─남쪽─ 폐성 아랫마을(1,14) ─동쪽─ 군주의 폐성(2,14) ─성 안─ 왕좌의 방
   - 폐성 아랫마을: 성 아래 불탄 성읍. 북문에서 내려오는 큰길과 동문으로 가는 큰길이 가운데 광장에서 만난다.
     골목마다 무너진 집, 불탄 수레, 깨진 울타리. 성읍 둘레는 잿빛 숲
   - 군주의 폐성: 해자 위 둑길 → 성문 계단 → 바깥 성마당(1단, 돌바닥) → 안쪽 성채 계단 → 성채 위(2단) → 왕좌의 방 문
     성벽은 바르톨 왕좌의 방과 같은 검은 성돌로 쌓은 단으로 만든다 (계단으로만 오른다)                              */
try {
  Object.assign(WORLD.zones, { c1burg: [1, 14], c1keep: [2, 14] });
  WORLD.planned = (WORLD.planned || []).filter(p => !['폐성 아랫마을', '군주의 폐성'].includes(p.name));
} catch (_) { }
C1_GATES.c1camp.S = [64, 125.4, 'c1burg', 'T'];
C1_GATES.c1burg = { T: [64, 2.6, 'c1camp', 'S'], E: [125.4, 64, 'c1keep', 'T'] };
C1_GATES.c1keep = { T: [2.6, 40, 'c1burg', 'E'] };
C1_SIZE.c1burg = 128; C1_SIZE.c1keep = 48;

// ---------- 폐성 아랫마을 ----------
function genC1Burg() {
  c1Web({ seed: 9331, theme: 'battle', base: 0, alt: 9, dirt: .6, lake: .86, gap: 14, blob: [4, 7], corr: [2.8, 3.8], maxE: 30, deg: 4, wither: [.45, .35], lv: [12, 15],
    mons: [['zom1', 'dog1', 'skl1'], ['zom2', 'skl2', 'dog1'], ['zom3', 'skl2', 'skl3'], ['zom3', 'skl3', 'zom4']],
    spots: [{ id: 'clr1', name: '불탄 과수원', x: 16, y: 18, r: 6, t: 10, pack: 1 }, { id: 'clr2', name: '성읍 묘지', x: 112, y: 20, r: 6, t: 9, pack: 1 },
      { id: 'clr3', name: '무너진 방앗간 터', x: 18, y: 110, r: 6, t: 9, pack: 1 }, { id: 'clr4', name: '성벽 그늘 잿밭', x: 110, y: 110, r: 6, t: 10, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 7; k++) put('prop_grave', 106 + (k % 4) * 2.2, 17 + Math.floor(k / 4) * 3, 1, 1, 1, { flip: k % 2 === 0 });
      put('bld_ruin', 15, 106, 3, 3, 1, { flip: true }); } });
  const R = mulberry32(9332), nC = makeNoise(9333, 5), nS = makeNoise(9334, 3);
  // the town: a rough block in the middle of the cell, with the two high streets running out to the gates
  const inCore = (x, y) => { const e = (nC(Math.floor(x), Math.floor(y)) - .5) * 5; return (x > 33 + e && x < 101 - e && y > 29 + e && y < 99 - e) || (x > 57 && x < 71 && y < 32) || (y > 57 && y < 71 && x > 98); };
  for (let k = statics.length - 1; k >= 0; k--) { const s = statics[k]; if (s.k !== 'portal' && inCore(s.x, s.y) && !(dxy(s.x, s.y, 65.2, 4.4) < 1)) statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) { const s = LAMPS[k]; if (inCore(s.x, s.y) && !(dxy(s.x, s.y, 65.2, 4.4) < 1)) LAMPS.splice(k, 1); }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (!inCore(x + .5, y + .5)) continue; const i = y * N + x; block[i] = 0; treeTile[i] = 0;
    tile[i] = nS(x, y) > .68 ? 10 : nS(x, y) > .45 ? 9 : 0; }
  const paint = (x0, y0, x1, y1, t) => { for (let y = Math.max(1, y0); y <= Math.min(N - 2, y1); y++) for (let x = Math.max(1, x0); x <= Math.min(N - 2, x1); x++) { const i = y * N + x; tile[i] = t; block[i] = 0; treeTile[i] = 0; } };
  paint(62, 1, 66, 98, 2); paint(34, 62, 126, 66, 2);                                  // the high streets (cobbles)
  for (let y = 54; y <= 74; y++) for (let x = 54; x <= 74; x++) if (dxy(x + .5, y + .5, 64.5, 64.5) < 9.5) paint(x, y, x, y, 2);   // the square
  paint(38, 43, 98, 44, 1); paint(38, 84, 98, 85, 1); paint(45, 34, 46, 96, 1); paint(83, 34, 84, 96, 1);   // the lanes
  // houses down both sides of every street and lane; most of them burnt out
  const free = (x, y, w, d) => { for (let yy = y - 1; yy <= y + d; yy++) for (let xx = x - 1; xx <= x + w; xx++) { const i = yy * N + xx; if (!inCore(xx + .5, yy + .5) || block[i] || tile[i] === 1 || tile[i] === 2) return false; } return true; };
  // every street is lined the same way: a row of houses at a fixed spacing, all turned to face the street;
  // behind each, a fence along the back of the lot; beside each, one thing from the yard
  const HOUSE = ['bld_ruin', 'bld_ruin', 'bld_ruin', 'bld_house_a', 'bld_ruin', 'bld_house_c', 'bld_ruin', 'bld_house_b', 'bld_ruin', 'bld_house_d'];
  const YARD = ['prop_cart_broken', 'prop_timbers', 'prop_logs', 'prop_wreck'];
  const houses = []; let hn = 0;
  const row = (horiz, along0, along1, at, side) => {   // side -1: the lot lies before the street (smaller x/y), +1: after it
    for (let a = along0; a + 3 <= along1; a += 6) {
      const x = horiz ? a : (side < 0 ? at - 4 : at + 2), y = horiz ? (side < 0 ? at - 4 : at + 2) : a;
      if (!free(x, y, 3, 3)) continue; const spr = HOUSE[hn++ % HOUSE.length], fl = horiz ? side > 0 : side < 0;
      propAt(spr, x, y, 3, 3, 1, { flip: fl }); houses.push([x, y, 3, 3]);
      // the fence on the far side of the lot, two pieces
      const fx = horiz ? x : (side < 0 ? x - 1 : x + 3), fy = horiz ? (side < 0 ? y - 1 : y + 3) : y;
      for (let k = 0; k < 2; k++) { const px = horiz ? fx + k : fx, py = horiz ? fy : fy + k; if (free(px, py, 1, 1)) propAt('prop_fence', px, py, 1, 1, 1, { flip: !horiz }); }
      // one yard thing beside the house, always on the same side
      const yx = horiz ? x + 3 : x + 1, yy = horiz ? y + 1 : y + 3; if (free(yx, yy, 1, 1)) propAt(YARD[hn % YARD.length], yx, yy, 1, 1, 1, { flip: fl });
    } };
  row(true, 38, 60, 62, -1); row(true, 68, 98, 62, -1); row(true, 38, 60, 67, 1); row(true, 68, 98, 67, 1);
  row(true, 48, 82, 43, -1); row(true, 48, 82, 45, 1); row(true, 48, 82, 84, -1); row(true, 48, 82, 86, 1);
  row(false, 32, 58, 62, -1); row(false, 32, 58, 67, 1); row(false, 70, 96, 62, -1); row(false, 70, 96, 67, 1);
  // street fires at a steady step down both high streets
  for (let k = 36; k <= 96; k += 12) for (const [x, y] of [[61.5, k + .5], [67.5, k + .5], [k + .5, 61.5], [k + .5, 67.5]]) {
    if (dxy(x, y, 64.5, 64.5) < 11) continue; const i = Math.floor(y) * N + Math.floor(x); if (block[i] || !inCore(x, y)) continue;
    block[i] = 1; const o = { k: 'brazier', x, y, z: 22, r: 80, a: .45, fire: true }; statics.push(o); LAMPS.push(o); }
  propAt('prop_fountain', 63, 63, 2, 2, 1); propAt('bld_well', 57, 58, 1, 1, 1);
  // the east gate of the town: two old watchtowers where the road leaves for the castle
  propAt('bld_watchtower_w', 104, 59, 2, 2, 1); propAt('bld_watchtower_w', 104, 68, 2, 2, 1, { flip: true });
  for (const [x, y] of [[101, 60], [101, 68]]) propAt('prop_timbers', x, y, 1, 1, 1);
  // houses still smouldering
  for (const [x, y, w, d] of houses) if (R() < .14) { const o = { k: 'brazier', x: x + w / 2, y: y + d + .6, z: 6, r: 70, a: .38, fire: true }; if (!block[Math.floor(o.y) * N + Math.floor(o.x)]) { statics.push(o); LAMPS.push(o); block[Math.floor(o.y) * N + Math.floor(o.x)] = 1; } }
  ZONE.spots = (ZONE.spots || []).concat([{ id: 'sq', name: '불탄 광장', x: 64, y: 64, r: 9, t: 2 }, { id: 'eg', name: '폐성으로 가는 동문', x: 106, y: 64, r: 5, t: 2 }, { id: 'ng', name: '성읍 북문', x: 64, y: 34, r: 4, t: 2 }]);
  // monsters: the packs c1Web put in the town are moved onto the town's own corners
  BM.packs = BM.packs.filter(p => !inCore(p.x, p.y));
  const T = [['zom2', 'skl2'], ['zom3', 'skl2', 'dog1'], ['zom3', 'skl3', 'zom4']];
  for (const [x, y, f] of [[46, 44, 0], [84, 44, 1], [46, 85, 1], [84, 85, 2], [64, 50, 0], [52, 64, 1], [78, 64, 1], [64, 80, 2], [94, 64, 2], [40, 74, 1], [90, 36, 1], [92, 94, 2]]) {
    const tier = T[f].filter(t => MT[t]); if (!tier.length) continue;
    BM.packs.push({ x: x + .5, y: y + .5, r: 2.8, n: 6 + Math.floor(R() * 5), types: tier, lvl: 12 + f + (R() < .5 ? 1 : 0), lead: R() < .35 ? tier[tier.length - 1] : null, on: 0 }); }
}

// ---------- 군주의 폐성 (48칸 성터: 단 지형으로 성벽을 쌓는다) ----------
// 성은 칸의 북쪽 바위 위에 서고, 남쪽 들판에서 해자 둑길을 건너 올라간다 (보이는 성벽 면이 다가오는 쪽을 향하게)
function genC1Keep() {
  const R = mulberry32(7301), nV = makeNoise(7302, 2);
  tile.fill(0); block.fill(0); treeTile.fill(0);
  const B = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; block[i] = 1; tile[i] = 4; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = nV(x, y); tile[y * N + x] = v > .6 ? 10 : 9;   // 9 grass, 10 bare earth (see the zone's textures)
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) B(x, y);
    else if (y < 29 && (y < 4 || x < 6 || x > 42)) B(x, y);                                   // the crag round the castle
    else if (y >= 32 && (y > 45 - (v > .55 ? 1 : 0) || x > 45 - (v > .55 ? 1 : 0))) B(x, y);   // woods round the field
  }
  // the moat before the wall, crossed by one causeway
  for (let y = 29; y <= 31; y++) for (let x = 1; x <= 46; x++) { const i = y * N + x; if (x >= 21 && x <= 27) { tile[i] = 1; block[i] = 0; continue; } tile[i] = 3; block[i] = 1; }
  // the road from the town gate across the field to the causeway
  for (let x = 1; x <= 25; x++) for (let y = 39; y <= 41; y++) tile[y * N + x] = 1;
  for (let y = 32; y <= 41; y++) for (let x = 23; x <= 25; x++) tile[y * N + x] = 1;
  // the bailey (raised 1) paved, the keep (raised 2) flagged, a way straight up through both
  for (let y = 4; y <= 28; y++) for (let x = 6; x <= 42; x++) { const i = y * N + x; if (!block[i]) tile[i] = 0; }   // 0: the bailey's cobbles
  for (let y = 5; y <= 16; y++) for (let x = 14; x <= 34; x++) tile[y * N + x] = 8;
  for (let y = 17; y <= 28; y++) for (let x = 23; x <= 25; x++) tile[y * N + x] = 1;
  // the crag's rock faces behind, the woods round the field in front
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!block[i] || tile[i] === 3) continue;
    let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && !block[ny * N + nx]) { near = true; break; } }
    if (!near) continue;
    if (y >= 32) { if (R() < .75) { treeTile[i] = 1; statics.push({ k: 'tree', x: x + .5, y: y + .5, s: .8 + R() * .2, v: R(), mist: false }); } else propAt('prop_deadtree', x, y, 1, 1, 1, { flip: R() < .5 }); }
    else statics.push({ k: 'rock', x: x + .5, y: y + .5, h: y < 6 || x < 8 ? 70 + R() * 30 : 18 + R() * 10, v: R() });
  }
  const put = (spr, x, y, w = 1, d = 1, o = {}) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { const i = yy * N + xx; if (block[i] || tile[i] === 1 || tile[i] === 3) return; } propAt(spr, x, y, w, d, 1, o); };
  const piece = (spr, x, y, o = {}) => { if (o.solid !== 0) block[Math.floor(y) * N + Math.floor(x)] = 1; statics.push(Object.assign({ k: 'btspr', spr, x, y }, o)); };
  const pil = (x, y) => { const i = y * N + x; if (!block[i]) { block[i] = 1; statics.push({ k: 'pillar', x: x + .5, y: y + .5 }); } };
  // the field before the wall, laid out in order: the besiegers' camp in one row on the west, their carts lined up beside it,
  // and the fallen buried in straight rows on the east
  for (const x of [4, 8, 12]) put('prop_tent', x, 33, 2, 2, { flip: true });
  for (const x of [4, 7, 10, 13]) put(x === 13 ? 'prop_timbers' : 'prop_cart_broken', x, 36, 1, 1, { flip: true });
  put('prop_campruin', 8, 43, 2, 1); put('prop_logs', 11, 43, 1, 1);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) put(k === 0 ? 'prop_cairn' : 'prop_grave', 31 + k * 2, 34 + r * 3, 1, 1);
  for (const x of [30, 42]) put('prop_deadtree3', x, 43, 1, 1, { flip: x > 36 });
  // the bailey mirrors itself across the way up: barracks ruins, wall towers, pillars, the black knights, stacked timber
  for (const [x, y] of [[8, 6], [8, 18]]) { put('bld_ruin', x, y, 3, 3, { flip: true }); put('bld_ruin', 49 - x - 3, y, 3, 3); }
  put('bld_watchtower_w', 7, 25, 2, 2); put('bld_watchtower_w', 40, 25, 2, 2, { flip: true });
  for (const [x, y] of [[13, 21], [13, 26], [18, 24], [13, 10], [18, 10]]) { pil(x, y); pil(48 - x, y); }
  for (const x of [21.5]) { piece('bt_statue', x, 21.5, { oy: 14 }); piece('bt_statue', 49 - x, 21.5, { oy: 14 }); }
  for (const [x, y] of [[15, 14], [15, 17]]) { put('prop_timbers', x, y, 1, 1); put('prop_timbers', 48 - x, y, 1, 1, { flip: true }); }
  // on the keep: banners down its front and either side of the throne-room door
  for (const [x, y, fl] of [[20.6, 15.4, 0], [28.4, 15.4, 1], [21.6, 6.4, 0], [27.4, 6.4, 1], [15.6, 10.4, 0], [33.4, 10.4, 1]]) piece('bt_banner', x, y, { flip: !!fl, oy: 8, solid: 0 });
  for (const [x, y] of [[20.5, 31.5], [28.5, 31.5], [21.5, 26.5], [27.5, 26.5], [21.5, 14.5], [27.5, 14.5], [22.5, 8.5], [26.5, 8.5]]) { const i = Math.floor(y) * N + Math.floor(x); if (block[i]) continue; block[i] = 1; const L = { k: 'brazier', x, y, z: 22, r: 100, a: .55, fire: true }; statics.push(L); LAMPS.push(L); }
  // the door of the throne room at the back of the keep
  statics.push({ k: 'portal', id: 'c1keepIn', to: 'c1throne', at: { x: 43.2, y: 43.2 }, name: '왕좌의 방', x: 24.5, y: 6.4, reach: 1.4, ax: 24.5, ay: 6.4, hh: 44, hw: 50, hue: '255,90,70' });
  for (let i = 0; i < N * N; i++) { const t = tile[i], v = R(), x = i % N, y = (i / N) | 0, ck = ((x + y) & 1) * 2;
    tcol[i] = t === 4 ? `hsl(30,8%,${8 + v * 4}%)` : t === 0 ? `hsl(30,6%,${26 + v * 5 + ck}%)` : t === 8 ? `hsl(25,5%,${22 + v * 4 + ck}%)` : t === 1 ? `hsl(32,22%,${28 + v * 4}%)` : t === 3 ? `hsl(200,20%,${16 + v * 4}%)` : `hsl(${70 + v * 15},18%,${22 + v * 6}%)`; }
  c1Portals('c1keep');
  ZONE.spots = [{ id: 'gate', name: '해자 둑길', x: 24, y: 33, r: 3 }, { id: 'bailey', name: '바깥 성마당', x: 24, y: 22, r: 4 }, { id: 'keep', name: '성채 · 왕좌의 방 문', x: 24, y: 9, r: 3 }];
}

const C1K_NEW = {
  c1burg: { name: '폐성 아랫마을', town: '폐성 아랫마을', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#5e6646', 9: '#66563f', 10: '#3a3430', 4: '#2e3324', 2: '#77706a' }, gen: genC1Burg, boss: null, dark: false, ch1: 1 },
  c1keep: { name: '군주의 폐성', town: '군주의 폐성', bg: 'tex_grass', tex: { 0: 'tex_g_cobble', 9: 'tex_g_grass', 10: 'tex_g_dirt', 8: 'tex_pave' }, gen: genC1Keep, boss: null, dark: false, ch1: 1, hue: '255,120,90',
    mons: [['skl2', 3], ['skl3', 3], ['zom3', 2], ['skl4', 1], ['dog1', 1]], lv: [13, 15],
    terrain: { seed: 53, faceTex: 'tex_bt_face', cragTex: 'tex_bt_face', faceMul: ['#ffffff', '#d8cfc4', '#7a7268'], lip: 'rgba(200,170,120,.85)', stair: '#6e6458',
      plates: [{ r: [6, 4, 42, 27], h: 1, rough: 0, stairs: [[23, 28, 4], [24, 28, 4], [25, 28, 4]] },
               { r: [14, 5, 34, 16], h: 2, rough: 0, stairs: [[23, 17, 4], [24, 17, 4], [25, 17, 4]] }] } }
};
Object.assign(C1Z, C1K_NEW);
for (const [id, z] of Object.entries(C1K_NEW)) { const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; ZONES[id] = z; }
// the throne room: whoever came in through the castle goes back out to the keep
let C1K_FROM = null;
{ const tv = travel; travel = function (id) { if (id === 'c1throne' && zoneId !== 'c1throne') C1K_FROM = zoneId; return tv.apply(this, arguments); }; }
{ const g0 = ZONES.c1throne.gen; ZONES.c1throne.gen = function () { const r = g0.apply(this, arguments);
    if (C1K_FROM === 'c1keep') { const o = statics.find(s => s.id === 'c1throneOut'); if (o) { o.to = 'c1keep'; o.at = { x: 24.5, y: 9.2 }; o.name = '군주의 폐성'; } }
    return r; }; }
