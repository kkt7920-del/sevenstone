/* ===== 2장: 제단으로 가는 길과 따로 된 보스 방 (2026-12-15) =====================================================
   1장(잿빛 전장 끝 → 왕좌의 방)처럼, 제단 언덕에서 바로 싸우지 않고:
   제단 언덕(5,12) ─남쪽─ 피의 행렬길(5,13) ─길 끝 큰 제단 계단─ 큰 제단(보스 방, 족장 아자르)
   - 피의 행렬길: 북문에서 남쪽 큰 제단까지 곧게 뻗은 행렬길. 같은 간격으로 돌무더기 쌍·화로·제물 우리가 늘어서고,
     길 양옆 모래 언덕은 광신도들의 사냥터
   - 큰 제단: 모래 바위로 둘러싸인 둥근 마당과 계단 위 제단. 모든 것은 가운데 길을 축으로 좌우가 똑같다          */
try { Object.assign(WORLD.zones, { c2road: [5, 13] }); } catch (_) { }
C1_GATES.c2altar.S = [64, 125.4, 'c2road', 'T'];
C1_GATES.c2road = { T: [64, 2.6, 'c2altar', 'S'] };
C1_SIZE.c2road = 128;

// 제단 언덕: the fight is no longer here; its south end now opens onto the procession road
function genC2Altar2() {
  c1Web({ seed: 9504, theme: 'desert', walkTile: 0, base: 0, alt: 10, dirt: .56, lake: 2, gap: 16, blob: [5.5, 9], corr: [3, 4], maxE: 32, deg: 4, wither: [0, 0], lv: [17, 20],
    mons: [['c2bone', 'c2cult'], ['c2cult', 'c2arch', 'c2bone'], ['c2zeal', 'c2guard', 'c2priest'], ['c2guard', 'c2zeal', 'c2priest', 'c2bone']],
    spots: [{ id: 'pillars', name: '제물들의 이름 새긴 돌기둥', x: 72, y: 60, r: 8, t: 9 }, { id: 'small', name: '작은 기우제 제단들', x: 98, y: 36, r: 6, t: 9, pack: 1 },
      { id: 'clr1', name: '말라 죽은 제물의 숲', x: 34, y: 74, r: 6, t: 9, pack: 1 }, { id: 'clr2', name: '피 묻은 북', x: 96, y: 92, r: 5, t: 9, pack: 1 },
      { id: 'south', name: '행렬길 어귀', x: 64, y: 108, r: 6, t: 9 }],
    decor: ({ R, put }) => {
      for (let k = 0; k < 8; k++) put('prop_cairn', 68 + (k % 4) * 2.4, 57 + Math.floor(k / 4) * 5, 1, 1, 1, { flip: k % 2 === 0 });
      for (const [x, y] of [[96, 34], [100, 34], [98, 38]]) put('prop_shrine', x, y, 1, 1, 1);
      for (let k = 0; k < 6; k++) put('prop_deadtree', 31 + (k % 3) * 3, 72 + Math.floor(k / 3) * 3, 1, 1, 1, { flip: k % 2 === 0 });
      // the mouth of the procession road: two rows of cairns lead to the south edge
      for (let k = 0; k < 4; k++) { put('prop_cairn', 60, 104 + k * 4, 1, 1, 1); put('prop_cairn', 68, 104 + k * 4, 1, 1, 1, { flip: true }); }
    } });
}

// 피의 행렬길
function genC2Road() {
  c1Web({ seed: 9705, theme: 'desert', walkTile: 0, base: 0, alt: 10, dirt: .56, lake: 2, gap: 15, blob: [5, 8.5], corr: [3, 4], maxE: 30, deg: 4, wither: [0, 0], lv: [19, 22],
    mons: [['c2cult', 'c2bone'], ['c2cult', 'c2arch', 'c2zeal'], ['c2zeal', 'c2guard', 'c2priest'], ['c2guard', 'c2priest', 'c2zeal', 'c2arch']],
    spots: [{ id: 'camp1', name: '광신도의 천막 터', x: 26, y: 40, r: 6, t: 9, pack: 1 }, { id: 'camp2', name: '북을 치는 모래 언덕', x: 102, y: 44, r: 6, t: 9, pack: 1 },
      { id: 'pit', name: '제물을 고르던 구덩이', x: 24, y: 92, r: 6, t: 10, pack: 1 }, { id: 'bones', name: '마른 뼈 언덕', x: 104, y: 92, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (const [cx, cy] of [[26, 40], [102, 44]]) { for (const dx of [-4, 4]) put('prop_tent', cx + dx - 1, cy - 3, 2, 2, 1, { flip: dx > 0 }); put('prop_shrine', cx, cy - 4, 1, 1, 1); }
      for (let k = 0; k < 5; k++) put('prop_grave', 100 + k * 2, 96, 1, 1, 1, { flip: k % 2 === 0 });
    } });
  const R = mulberry32(9706);
  // the procession road: a straight avenue from the north gate to the great altar, cleared of everything the wilds put on it
  const onRoad = (x, y) => (x > 58 && x < 70 && y < 112) || dxy(x, y, 64, 112) < 12;
  for (let k = statics.length - 1; k >= 0; k--) { const s = statics[k]; if (s.k !== 'portal' && onRoad(s.x, s.y) && !(dxy(s.x, s.y, 65.2, 4.4) < 1)) statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) { const s = LAMPS[k]; if (onRoad(s.x, s.y) && !(dxy(s.x, s.y, 65.2, 4.4) < 1)) LAMPS.splice(k, 1); }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (!onRoad(x + .5, y + .5)) continue; const i = y * N + x; block[i] = 0; treeTile[i] = 0; tile[i] = (x >= 62 && x <= 66 && y < 112) || dxy(x + .5, y + .5, 64, 112) < 6 ? 1 : 0; }
  BM.packs = BM.packs.filter(p => !onRoad(p.x, p.y));
  // on both sides, at one steady step: a pair of cairns, then a fire bowl, then a cage of the chosen, again and again
  const lamp = (x, y, r = 90) => { const i = Math.floor(y) * N + Math.floor(x); if (block[i]) return; block[i] = 1; const o = { k: 'brazier', x, y, z: 22, r, a: .5, fire: true }; statics.push(o); LAMPS.push(o); };
  for (let y = 12, k = 0; y <= 96; y += 7, k++) {
    const kind = k % 3;
    for (const side of [-1, 1]) { const x = side < 0 ? 60 : 68, fl = side > 0;
      if (kind === 0) propAt('prop_cairn', x, y, 1, 1, 1, { flip: fl });
      else if (kind === 1) lamp(x + .5, y + .5);
      else propAt('prop_hiderack', x, y, 1, 1, 1, { flip: fl }); }
  }
  // the plaza below the great altar: a ring of shrines, fires at the four quarters, the altar stair at the far end
  for (let k = 0; k < 10; k++) { const a = Math.PI * (.1 + k * .2); if (Math.abs(Math.cos(a)) < .2 && Math.sin(a) < 0) continue; const x = Math.round(64 + Math.cos(a) * 9.5), y = Math.round(112 - Math.sin(a) * 9.5);
    if (y < 104) continue; propAt('prop_shrine', x, y, 1, 1, 1, { flip: x > 64 }); }
  for (const [x, y] of [[57.5, 105.5], [70.5, 105.5], [57.5, 118.5], [70.5, 118.5]]) lamp(x, y, 110);
  for (const dx of [-3, 3]) propAt('prop_throne', 64 + dx - (dx > 0 ? 0 : 1), 118, 1, 1, 1, { flip: dx > 0, sc: .8 });
  statics.push({ k: 'portal', id: 'c2greatIn', to: 'c2great', at: { x: 24.5, y: 40.5 }, name: '큰 제단', x: 64.5, y: 119.5, reach: 1.4, ax: 64.5, ay: 119.5, hh: 44, hw: 50, hue: '255,110,70' });
  ZONE.spots = (ZONE.spots || []).concat([{ id: 'road', name: '피의 행렬길', x: 64, y: 50, r: 4, t: 1 }, { id: 'plaza', name: '큰 제단 앞 광장', x: 64, y: 110, r: 8, t: 1 }]);
}

// 큰 제단: the boss room
function genC2Great() {
  const R = mulberry32(9811), nV = makeNoise(9812, 2), cx = 24.5, cy = 26;
  tile.fill(0); block.fill(1); treeTile.fill(0);   // the rock outside keeps the sand floor under it (the dominant ground is painted first)
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x, d = dxy(x + .5, y + .5, cx, cy);
    if (d < 16.5 || (Math.abs(x + .5 - cx) < 3.2 && y > 30)) { block[i] = 0; tile[i] = 0; }
  }
  for (let y = 30; y < N - 1; y++) for (let x = 23; x <= 25; x++) tile[y * N + x] = 1;   // the way in
  for (let y = 10; y <= 20; y++) for (let x = 16; x <= 32; x++) tile[y * N + x] = 9;      // the altar top: cracked stone
  for (let y = 21; y <= 30; y++) for (let x = 23; x <= 25; x++) tile[y * N + x] = 1;
  // sandstone all round
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!block[i]) continue;
    let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && !block[ny * N + nx]) { near = true; break; } }
    if (near && R() < .7) { treeTile[i] = 1; statics.push({ k: 'tree', x: x + .5 + (R() - .5) * .2, y: y + .5 + (R() - .5) * .2, s: .5 + R() * .15, v: R() * .86, mist: false }); } }   // sandstone (a 'tree' is drawn as desert rock in 2장)
  const put = (spr, x, y, w = 1, d = 1, o = {}) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { const i = yy * N + xx; if (block[i] || tile[i] === 1) return; } propAt(spr, x, y, w, d, 1, o); };
  const lamp = (x, y, r = 110) => { const i = Math.floor(y) * N + Math.floor(x); if (block[i]) return; block[i] = 1; const o = { k: 'brazier', x, y, z: 22, r, a: .6, fire: true }; statics.push(o); LAMPS.push(o); };
  // everything mirrored across the way in (x = 24.5)
  put('prop_throne', 23, 11, 2, 2, { sc: 1.15, flip: true, fixFace: 1 });   // faces down-left toward the stairs, the way the shrines face
  for (const [x, y] of [[19, 12], [17, 16], [17, 19]]) { put('prop_shrine', x, y, 1, 1, { flip: false, fixFace: 1 }); put('prop_shrine', 48 - x, y, 1, 1, { flip: false, fixFace: 1 }); }
  for (let k = 0; k < 6; k++) { const a = Math.PI * (.12 + k * .152), x = Math.round(cx + Math.cos(a) * 13), y = Math.round(cy + Math.sin(a) * 10); if (Math.abs(x + .5 - cx) < 3.5) continue; put('prop_cairn', x, y, 1, 1, { flip: x > cx }); }
  for (const [x, y] of [[13, 26], [12, 30]]) { put('prop_hiderack', x, y, 1, 1); put('prop_hiderack', 48 - x, y, 1, 1, { flip: true }); }
  for (const [x, y] of [[21.5, 21.5], [27.5, 21.5], [21.5, 34.5], [27.5, 34.5], [15.5, 10.5], [33.5, 10.5]]) lamp(x, y);
  statics.push({ k: 'portal', id: 'c2greatOut', to: 'c2road', at: { x: 64.5, y: 114.5 }, name: '피의 행렬길', x: 24.5, y: 44.2, reach: 1.3, ax: 24.5, ay: 44.2, hh: 40, hw: 50, hue: '190,230,160' });
  for (let i = 0; i < N * N; i++) { const t = tile[i], v = R(); tcol[i] = t === 4 ? `hsl(24,30%,${12 + v * 4}%)` : t === 1 ? `hsl(18,40%,${30 + v * 4}%)` : t === 9 ? `hsl(26,22%,${32 + v * 4}%)` : `hsl(32,42%,${44 + v * 6}%)`; }
  ZONE.spots = [{ id: 'altar', name: '큰 제단', x: 24, y: 15, r: 6 }];
}

C1Z.c2road = ZONES.c2road = { name: '피의 행렬길', town: '피의 행렬길', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 0: '#c09060', 4: '#5a3a28', 1: '#8e5a40' }, gen: genC2Road, ch1: 1, ch2: 1 };
{ const a = c1Arrive('c2road', 'T'); ZONES.c2road.safe = { x: a.x, y: a.y, r: 3.6 }; ZONES.c2road.spawn = { x: a.x, y: a.y }; }
// the boss moves from the hill to the room of its own
{ const A = ZONES.c2altar, Bz = { type: A.boss.type, x: 24.5, y: 25.5, lvl: A.boss.lvl };
  ZONES.c2great = { name: '큰 제단', town: '큰 제단', bg: 'tex_dirt', tex: { 0: 'tex_d_path', 1: 'tex_g_dirt', 9: 'tex_d_crack', 4: 'tex_crag' }, gen: genC2Great, safe: { x: 24.5, y: 41.5, r: 2 }, spawn: { x: 24.5, y: 40.5 }, boss: Bz, bossAt: A.bossAt, stone: A.stone, down: A.down,
    dark: false, ch1: 1, ch2: 1, hue: '255,110,70',
    terrain: { seed: 61, rock: ['#e8c9a0', '#b08a60', '#6e5236'], lip: 'rgba(210,150,90,.9)', stair: '#a08060', plates: [{ r: [16, 10, 32, 20], h: 1, rough: 0, stairs: [[23, 21, 4], [24, 21, 4], [25, 21, 4]] }] } };
  A.boss = null; delete A.bossAt; delete A.stone; delete A.down; A.gen = genC2Altar2; }
// the story: the climb is the procession road, the fight is in the great altar
setTimeout(() => { const L = STORY[7]; if (!L) return;
  for (const s of L) { if (s.t === 'go' && s.zone === 'c2altar') Object.assign(s, { zone: 'c2road', x: 64, y: 108, r: 8, title: '피의 행렬길을 지나 큰 제단 앞에 서기', hint: '제단 언덕 남쪽 끝 → 피의 행렬길 · 큰 제단 앞 광장' });
    if (s.t === 'boss' && s.zone === 'c2altar') Object.assign(s, { zone: 'c2great', hint: '피의 행렬길 끝 · 큰 제단 계단 위 (야엘을 구하라)' }); }
  try { $('quest').dataset.sig = ''; } catch (_) { } }, 120);
{ const k0 = kill; kill = function (m) { if (m && m.type === 'azar' && zoneId === 'c2great' && Q.stage === 7) C2_LAST = 1; return k0.apply(this, arguments); }; }
// the way to a room that only a portal reaches: go to the zone the portal stands in first
{ const qz = qaZoneRoute; qaZoneRoute = function (to) {
    if (to === 'c2great' && zoneId !== 'c2road' && zoneId !== 'c2great') return qz.call(this, 'c2road');
    if (to === 'c2great' && zoneId === 'c2road') return statics.find(o => o.id === 'c2greatIn') || null;
    return qz.apply(this, arguments); }; }
// the boss room keeps no wandering monsters: only the chieftain and whom he calls
{ const ts = trySpawn; trySpawn = function () { if (zoneId === 'c2great') return; return ts.apply(this, arguments); }; }
