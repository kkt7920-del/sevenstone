/* ===== 1장 지도 다시 짜기 (2026-12-15) ==========================================================================
   1장은 4×5 = 20칸(마을 1 · 야영지 1 · 사냥터 18자리)으로 정한다. 나중에 대륙 지도를 칸에 맞춰 그릴 수 있게 모든 지역은 칸 하나를 꽉 채운다.
   다른 지역으로 갈 때는 이웃한 칸끼리 걸어서 이어진다:
     - 오스의 야영지(칸 전체): 잿빛 전장 남쪽 끝 → 야영지
     - 돌문 고갯길: 옛 묘지 언덕 동쪽 끝 → 고갯길 → 2장 마른 강바닥 서쪽 (하울 돌문은 지름길로 그대로 둔다)
   아직 만들지 않은 칸은 지도에 점선 칸으로 자리만 잡아 둔다.                                                         */
try {
  const ch1 = WORLD.chapters.find(c => c.n === 1); if (ch1) ch1.block = [0, 10, 4, 5];
  Object.assign(WORLD.zones, { c1camp: [1, 13], c1pass: [3, 11] });
  WORLD.planned = [
    { name: '무너진 망루', cell: [3, 10] }, { name: '모래 언덕 굴 · 지하', cell: [3, 12] },
    { name: '잿더미 숲', cell: [0, 13] }, { name: '징집소 터', cell: [2, 13] }, { name: '폐광 갱도 · 지하', cell: [3, 13] },
    { name: '무너진 성벽 마을', cell: [0, 14] }, { name: '폐성 아랫마을', cell: [1, 14] }, { name: '군주의 폐성', cell: [2, 14], kind: 'boss' }, { name: '성벽 아래 수로 · 지하', cell: [3, 14] }];
} catch (_) { }

// gates: each new zone is joined to the cells beside it
Object.assign(C1_GATES.c1grave, { E: [125.4, 64, 'c1pass', 'T'] });
Object.assign(C1_GATES.c1seed, { S: [64, 125.4, 'c1camp', 'T'] });
C1_GATES.c1pass = { T: [2.6, 64, 'c1grave', 'E'], E: [125.4, 64, 'c2river', 'H'] };
C1_GATES.c1camp = { T: [64, 2.6, 'c1seed', 'S'] };
C1_GATES.c2river.H = [2.6, 64, 'c1pass', 'E'];   // the river's west edge now opens onto the pass (it used to jump back to 하울)
C1_SIZE.c1pass = 128; C1_SIZE.c1camp = 128;

function genC1Pass() {   // 돌문 고갯길: 풀밭이 모래로 바뀌는 바위 고개. 서쪽은 마른 풀, 동쪽으로 갈수록 모래와 바위
  c1Web({ seed: 9107, theme: 'desert', base: 0, alt: 9, dirt: .62, lake: 2, gap: 14, blob: [4.5, 7.5], corr: [3, 4], maxE: 30, deg: 4, wither: [.35, .2], lv: [10, 13],
    mons: [['dog1', 'wolf1'], ['wolf1', 'c2jack', 'skl2'], ['c2jack', 'c2zom', 'skl3'], ['c2zom', 'c2dog', 'zom3', 'c2jack']],
    spots: [{ id: 'crest', name: '돌문 고갯마루', x: 64, y: 60, r: 8, t: 9 }, { id: 'post', name: '모래에 묻힌 이정표', x: 96, y: 70, r: 4, t: 9, pack: 1 },
      { id: 'clr1', name: '바람에 깎인 바위', x: 34, y: 30, r: 5, t: 9, pack: 1 }, { id: 'clr2', name: '마른 풀 언덕', x: 30, y: 100, r: 5, t: 0, pack: 1 }, { id: 'clr3', name: '낙타 뼈 무덤', x: 100, y: 106, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      put('prop_cairn', 64, 58, 1, 1, 1); put('prop_shrine', 62, 61, 1, 1, 1);
      for (const [x, y] of [[59, 56], [69, 63], [66, 54]]) put(R() < .5 ? 'prop_rocks' : 'prop_rocks2', x, y, 1, 1, 1);
      put('prop_cairn', 96, 69, 1, 1, 1); put('prop_cart_broken', 98, 72, 1, 1, 1, { flip: true });
      for (const [x, y] of [[100, 105], [103, 108]]) put('prop_deadtree3', x, y, 1, 1, 1, { flip: R() < .5 });
    } });
}
function genC1Camp() {   // 오스의 야영지: 칸 한가운데 천막과 모닥불이 있는 쉼터. 둘레 숲에는 아직 괴물이 다닌다
  c1Web({ seed: 9213, theme: 'forest', base: 0, alt: 9, dirt: .6, lake: .82, gap: 14, blob: [4, 7], corr: [2.8, 3.8], maxE: 30, deg: 4, wither: [.25, .4], lv: [10, 13],
    mons: [['wolf1', 'dog1', 'zom1'], ['wolf1', 'skl2', 'zom2'], ['skl2', 'skl3', 'zom3'], ['skl3', 'skl4', 'zom3', 'wolf1']],
    spots: [{ id: 'camp', name: '오스의 야영지', x: 64, y: 64, r: 11, t: 9 }, { id: 'clr1', name: '베어 낸 그루터기 밭', x: 24, y: 36, r: 6, t: 9, pack: 1 },
      { id: 'clr2', name: '불탄 사냥꾼 오두막', x: 104, y: 34, r: 5, t: 9, pack: 1 }, { id: 'clr3', name: '안개 낀 웅덩이', x: 28, y: 100, r: 5, t: 10, pack: 1 }, { id: 'clr4', name: '남쪽 숲 어귀', x: 100, y: 104, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('bld_ruin', 103, 32, 3, 3, 1, { flip: true }); put('prop_deadtree2', 27, 98, 1, 1, 1); } });
  // the camp itself: tents round the fire, placed even where a path runs through (the paths lead into the camp)
  const own = (spr, x, y, w, d, o) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) if (block[yy * N + xx]) return; propAt(spr, x, y, w, d, 1, o || {}); };
  for (const [x, y, f] of [[58, 58, 0], [68, 57, 1], [57, 68, 0], [69, 68, 1]]) own('prop_tent', x, y, 2, 2, { flip: !!f });
  own('prop_logs', 62, 61, 1, 1); own('prop_logs', 66, 66, 1, 1, { flip: true }); own('prop_hiderack', 71, 63, 1, 1); own('prop_timbers', 56, 63, 1, 1); own('prop_cart_broken', 64, 71, 1, 1);
  // no monster packs in or right around the camp
  if (BM && BM.packs) BM.packs = BM.packs.filter(pk => dxy(pk.x, pk.y, 64, 64) > 17);
  for (const [x, y] of [[64, 64]]) { const o = { k: 'brazier', x, y, z: 22, r: 120, a: .55, fire: true }; statics.push(o); LAMPS.push(o); }
}
const C1_NEW = {
  c1pass: { name: '돌문 고갯길', town: '돌문 고갯길', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#8a8450', 9: '#8e7448', 10: '#6e5a3e', 4: '#5a4a30' }, gen: genC1Pass, boss: null, dark: false, ch1: 1 },
  c1camp: { name: '오스의 야영지', town: '오스의 야영지', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#66784a', 9: '#76603f', 10: '#3b3632', 4: '#2c3822' }, gen: genC1Camp, boss: null, dark: false, ch1: 1,
    safe: { x: 64, y: 64, r: 7 }, spawn: { x: 64, y: 8 } }
};
Object.assign(C1Z, C1_NEW);
for (const [id, z] of Object.entries(C1_NEW)) { if (!z.safe) { const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } ZONES[id] = z; }
