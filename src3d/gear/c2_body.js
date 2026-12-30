/* ===== 2장 · 마른 아인샘 (땅의 심장) — 새 큰 맵 (2026-12-14) =====================================================
   하울 돌문 너머 동쪽 사막. 마른 강바닥(서) → 아인샘 마을(가운데) → 가시덤불 황무지(북) · 무너진 수로(동) · 제단 언덕(남, 끝에 족장 아자르).
   네 귀퉁이 칸은 들판 두 곳을 땅 밑으로 잇는 지하 통로. 1장과 같은 짜임(c1Web)에 사막 땅과 사막 소품만 다르다.
   이야기: 바르톨이 노리던 '풍요의 오아시스'는 가뭄에 말라 버렸고, 회색 망토에게 돌을 받은 족장 아자르는 비를 부르려 사람들을 제물로 바친다. */
const C2_TOWN = 'c2town';
Object.assign(C1_GATES, {
  c2town: { W: [2.6, 64, 'c2river', 'T'], N: [64, 2.6, 'c2thorn', 'T'], E: [125.4, 64, 'c2aqua', 'T'], S: [64, 125.4, 'c2altar', 'T'] },
  c2river: { T: [125.4, 64, 'c2town', 'W'], A: [100, 2.6, 'c2d1', 'T'], B: [100, 125.4, 'c2d4', 'A'], H: [2.6, 64, 'c1town', 'HUB'] },
  c2thorn: { T: [64, 125.4, 'c2town', 'N'], B: [2.6, 100, 'c2d1', 'A'], A: [125.4, 100, 'c2d2', 'T'] },
  c2aqua: { T: [2.6, 64, 'c2town', 'E'], B: [28, 2.6, 'c2d2', 'A'], A: [28, 125.4, 'c2d3', 'T'] },
  c2altar: { T: [64, 2.6, 'c2town', 'S'], A: [125.4, 28, 'c2d3', 'A'], B: [2.6, 28, 'c2d4', 'T'] },
  c2d1: { T: [100, 125.4, 'c2river', 'A'], A: [125.4, 100, 'c2thorn', 'B'] },
  c2d2: { T: [2.6, 100, 'c2thorn', 'A'], A: [28, 125.4, 'c2aqua', 'B'] },
  c2d3: { T: [28, 2.6, 'c2aqua', 'A'], A: [2.6, 28, 'c2altar', 'A'] },
  c2d4: { T: [125.4, 28, 'c2altar', 'B'], A: [100, 2.6, 'c2river', 'B'] }
});
for (const k of Object.keys(C1_GATES)) if (k.startsWith('c2')) C1_SIZE[k] = 128;
// the way back to 하울: the river's west gate comes out by the stone gate of the village
{ const ca = c1Arrive; c1Arrive = function (zone, key) { if (zone === C1_TOWN && key === 'HUB') return hubNear('gate'); return ca.apply(this, arguments); }; }
// the stone gate of 하울 now opens onto the dry riverbed (it used to lead to the old mining town)
{ const e = HUB_EXITS.find(o => o.id === 'gate'); if (e) e.name = '돌문 · 마른 강바닥'; }
C1_THEME.desert = { edge: [[.32, 'prop_rocks'], [.26, 'prop_rocks2'], [.24, 'prop_deadtree3'], [.12, 'prop_deadtree'], [.06, 'prop_cairn']], deep: 0, edgeP: .5 };
C1_THEME.sandcave = { edge: [[.55, 'prop_rocks'], [.45, 'prop_rocks2']], deep: 0, edgeP: .45 };
const C2_TEX = { 0: 'tex_d_sand', 1: 'tex_d_path', 4: 'tex_crag', 9: 'tex_d_crack' };

/* ---------- 2장 몬스터 (새 몬스터 그림이 나오기 전까지 1장 몸에 사막빛을 입혀 쓴다) ---------- */
(function () {
  const mk = (id, from, o) => { if (MT[from]) MT[id] = Object.assign({}, MT[from], o); };
  mk('c2zom', 'zom1', { name: '갈증의 망자', tint: '#d8b070' });
  mk('c2work', 'zom3', { name: '모래에 말라붙은 일꾼', tint: '#c89a5a' });
  mk('c2run', 'zom4', { name: '물을 찾아 헤매는 망자', tint: '#e0bc80' });
  mk('c2jack', 'wolf1', { name: '굶주린 자칼', tint: '#d0a060' });
  mk('c2dog', 'dog1', { name: '사막 들개', tint: '#c8a070' });
  mk('c2bone', 'skl1', { name: '제물이 된 망자', tint: '#c87a5a' });
  mk('c2arch', 'skl2', { name: '제단의 해골 궁수', tint: '#b86a50' });
  mk('c2guard', 'skl3', { name: '피의 기우제 호위병', tint: '#a85a48' });
  mk('c2cult', 'zom3', { name: '땅에 비는 광신도', tint: '#7a2a24' });
  mk('c2zeal', 'zom4', { name: '피 묻은 칼의 광신도', tint: '#8a3020' });
  mk('c2priest', 'skl2', { name: '피의 사제', tint: '#6a1e2a' });
  // the chieftain (a stand-in body until his own model is made): bigger every time the blood fails to bring the rain
  const B = MT.zom3 || MT.zom1;
  MT.azar = Object.assign({}, B, { name: '광기의 족장 아자르', boss: true, elite: true, hp: 42000, dmg: 150, spd: 1.25, range: 1.7, cd: 1.15, xp: 4200, r: 1.05, h: 150,
    scale: (B.scale || 1) * 1.45, tint: '#b84a2a', aura: '255,110,60', deadT: 2.4, sb: 'c2azar' });
  const base = (k, o) => Object.assign({}, MT[k], { boss: true, elite: true, deadT: 2 }, o);
  MT.c2mbJ = base('zom3', { name: '제물 감독관 하솝', hp: 52000, dmg: 150, spd: 1.3, range: 1.5, cd: 1.1, xp: 900, r: .85, h: 100, scale: (MT.zom3.scale || 1) * 1.35, tint: '#8a3424', sb: 'c2fang' });
  MT.c2mbW = base('zom3', { name: '피의 우물 사제 메렘', hp: 58000, dmg: 165, spd: 1.1, range: 1.5, cd: 1.35, xp: 1000, r: .9, h: 104, scale: (MT.zom3.scale || 1) * 1.4, tint: '#a08060', sb: 'c2well' });
  MT.c2mbG = base('skl3', { name: '납골당의 대사제 시몬', hp: 61000, dmg: 172, spd: 1.25, range: 1.5, cd: 1.25, xp: 1100, r: .9, h: 108, scale: (MT.skl3.scale || 1) * 1.4, tint: '#c0a070', sb: 'c2grave' });
  MT.c2mbP = base('skl1', { name: '제물 통로의 문지기 아론', hp: 66000, dmg: 180, spd: 1.3, range: 1.6, cd: 1.15, xp: 1200, r: .9, h: 108, scale: (MT.skl1.scale || 1) * 1.4, tint: '#c05040', sb: 'c2gate' });
  Object.assign(STORY_BOSS, {
    c2fang: { col: '200,90,70', fx: 'fx_dust', strike: '제물은 도망치지 못한다!', wave: '어머니 땅이 목마르다, 피를 바쳐라!', call: '땅에 엎드려라, 형제들이여!', adds: ['c2cult', 'c2zeal'], lv: 15 },
    c2well: { col: '170,40,50', fx: 'fx_smoke', strike: '이 우물은 피로 채운다!', wave: '물 대신 피가 차오르면 비가 온다…', call: '우물에 무릎 꿇어라!', adds: ['c2cult', 'c2priest'], lv: 16 },
    c2grave: { col: '160,60,140', fx: 'fx_explosion', strike: '나그네께서 진리를 주셨다!', wave: '은잔이 말한다, 피를!', call: '죽은 제물들아, 일어나 섬겨라!', adds: ['c2bone', 'c2priest', 'c2zeal'], lv: 18 },
    c2gate: { col: '230,110,90', fx: 'fx_explosion', strike: '제물은 돌아가지 못한다!', wave: '족장님의 명이다!', call: '제단으로 끌고 가라!', adds: ['c2zeal', 'c2guard'], lv: 19, rage: '피를! 더 많은 피를!' },
    c2azar: { col: '255,120,70', fx: 'fx_explosion', strike: '피가 모자라다!', wave: '땅이 내게 말한다… 더, 더!', call: '제물들아, 일어나 춤춰라!', adds: ['c2bone', 'c2guard', 'c2arch'], lv: 24, rage: '비가 온다… 이번엔 정말 온다! 하하하하!' }
  });
})();


/* ---------- 2장 새 몬스터 그림 (Ludo 3D 시트): 광신도(cu) · 갈증의 망자(dz) · 광기의 족장 아자르(az) ---------- */
const C2_MAN = __C2MAN__;
Object.assign(SK_SPR, { cu: 1, dz: 1, az: 1, pr: 1, jk: 1, xb: 1, xa: 1, xg: 1, xs: 1, xr: 1, xz: 1, xw: 1, xu: 1, xh: 1, xm: 1, xd: 1 });
setTimeout(() => { Object.assign(A8_MAN, C2_MAN); for (const k in C2_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d) return; d.spr = spr; delete d.tint; Object.assign(d, o); };
  look('c2cult', 'cu', { scale: 1.4, h: 118, r: .55 });
  // 2026-12-14: every 2장 monster has its own body now (no shared or recoloured sprites)
  look('c2zeal', 'xz', { scale: 1.4, h: 118, r: .55, spd: (MT.c2zeal.spd || 1.6) * 1.15 });
  look('c2zom', 'dz', { scale: 1.45, h: 116, r: .55 });
  look('c2work', 'xw', { scale: 1.45, h: 120, r: .6 });
  look('c2run', 'xu', { scale: 1.45, h: 116, r: .52, spd: (MT.c2run.spd || 1.6) * 1.2 });
  look('c2bone', 'xb', { scale: 1.4, h: 116, r: .55 });
  look('c2arch', 'xa', { scale: 1.4, h: 116, r: .5 });
  look('c2guard', 'xg', { scale: 1.35, h: 124, r: .6 });
  look('c2dog', 'xd', { scale: 1.1, h: 46, r: .46 });
  look('azar', 'az', { scale: 1.5, h: 220, r: 1.0 });
  // the four cave masters
  look('c2mbJ', 'xh', { scale: 1.85, h: 170, r: .85 });
  look('c2mbW', 'xm', { scale: 1.9, h: 166, r: .8 });
  look('c2mbG', 'xs', { scale: 1.85, h: 172, r: .85, ranged: true, range: 6, cd: 1.7, pcol: '#c9a0ff' }); // 시몬은 마법사: 멀리서 뼈의 저주를 쏜다
  look('c2mbP', 'xr', { scale: 1.75, h: 182, r: .9 });
  look('c2priest', 'pr', { scale: 1.3, h: 120, r: .55 });
  look('c2jack', 'jk', { scale: 1.15, h: 46, r: .46 });
})();
// the chieftain roars when he calls his dead, and shakes with fury when the blood runs low (his own poses)
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) { const s2 = m.sp2, rg = m.raged; const r = sb.apply(this, arguments);
    if (m.def.spr === 'az') { if (!rg && m.raged) { m._pose = 'rage'; m._poseT = time; } else if (s2 != null && m.sp2 > s2 + 1) { m._pose = 'cry'; m._poseT = time; } } return r; }; }
{ const dm = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    if (m.def.spr === 'az' && m.alive && m._pose) { const k = 'mon_az', a = m._pose, M = A8[k + '_' + a + '_S'];
      if (!M) a8Want(k + '_' + a + '_');
      else { const D = a8Dur(k + '_' + a + '_S'), t = time - m._poseT;
        if (t < D) { shadow(c, x, y, Math.max(10, m.def.r * 26)); return drawA8(c, k, a, t / D * M.n, x, y, m.skx ?? 1, m.sky ?? .5, { scale: m.def.scale || 1, tints: fl ? [['#ffffff', .8]] : null }); }
        m._pose = null; } }
    return dm.apply(this, arguments); }; }

/* ---------- 사막 마을 그림 (한 장에 모은 그림을 잘라 쓴다) ---------- */
{ const R = __C2RECTS__, im = new Image();
  im.onload = () => { for (const [k, [x, y, w, h]] of Object.entries(R)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); SPR['c2_' + k] = { img: c, w: w / 2, h: h / 2 }; } };
  setTimeout(() => { im.src = 'art/c2_desert.webp'; }, 1200); }

/* ---------- 들판·마을·통로 만들기 ---------- */
function genC2Town() {   // 아인샘 마을: 가운데 마른 샘 웅덩이, 둘레에 흙집과 장터 터, 마을 밖으로 네 갈래 길
  c1Web({ seed: 9105, theme: 'desert', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .6, lake: 2, gap: 18, blob: [6, 9], corr: [3.6, 4.6], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'W',
    spots: [{ id: 'spring', name: '마른 샘', x: 64, y: 64, r: 14, t: 9 }, { id: 'yard', name: '족장의 집 앞마당', x: 64, y: 44, r: 7, t: 0 }],
    mons: [[]],
    decor: ({ R, put }) => {
      // the dry spring: the old stone basin with only dead leaves in it, a few stones and two dead palms beside it
      put('prop_spring', 63, 61, 2, 2, 1, { sc: 1.35 });
      for (const [x, y, sc] of [[58.5, 60, .7], [69, 59.5, .6], [59, 66.5, .55], [70.5, 66, .7]]) put(x < 64 ? 'prop_rocks2' : 'prop_rocks', x, y, 1, 1, 1, { sc, flip: x > 64 });
      for (const [x, y] of [[56.5, 56.5], [71.5, 56.5], [57.5, 71.5]]) put('c2_palm', x, y, 1, 1, 1, { flip: x > 64 });
      // the chieftain's hall on the north side of the square; mud-brick houses in a loose ring, some fallen in; the empty bazaar by the east road
      // each piece goes to the nearest free ground around where it is meant to stand (never on the roads)
      const near = (k, x, y, w, d, o) => { for (let r = 0; r <= 9; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU; if (put(k, x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), w, d, 1, o)) return true; } return false; };
      near('c2_hall', 61, 36, 4, 4);
      const H = [['c2_house', 50, 51], ['c2_house2', 75, 50], ['c2_ruin', 49, 74], ['c2_house', 77, 74], ['c2_house2', 46, 62], ['c2_ruin', 84, 56], ['c2_house', 54, 82], ['c2_ruin', 72, 83]];
      for (const [k, x, y] of H) near(k, x, y, 3, 3, { flip: x > 64 });
      near('c2_stall', 88, 63, 1, 1); near('c2_stall', 88, 70, 1, 1, { flip: true }); near('prop_cart_broken', 90, 66, 1, 1);
      put('prop_cairn', 68, 77, 1, 1, 1); put('prop_shrine', 66, 45, 1, 1, 1);
    } });
}
function genC2River() {   // 마른 강바닥: 물이 사라진 넓은 강줄기, 좌초한 배, 물고기 뼈
  c1Web({ seed: 9201, theme: 'desert', walkTile: 0, base: 0, alt: 9, dirt: .6, lake: 2, gap: 15, blob: [5, 8], corr: [3.2, 4.2], maxE: 32, deg: 4, wither: [0, 0], lv: [11, 14],
    mons: [['c2zom', 'c2dog'], ['c2zom', 'c2jack'], ['c2zom', 'c2work', 'c2jack'], ['c2work', 'c2run', 'c2jack']],
    spots: [{ id: 'bed', name: '말라붙은 강바닥', x: 44, y: 64, r: 9, t: 9 }, { id: 'boats', name: '좌초한 배들', x: 70, y: 40, r: 6, t: 9, pack: 1 },
      { id: 'cage', name: '제물들의 우리', x: 82, y: 92, r: 6, t: 9, pack: 1 }, { id: 'clr1', name: '물고기 뼈 무덤', x: 24, y: 24, r: 5, t: 9, pack: 1 }, { id: 'clr2', name: '마른 나루터', x: 26, y: 104, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (const [x, y, f] of [[68, 38, 0], [72, 42, 1], [70, 44, 0]]) put('prop_boat', x, y, 1, 1, 1, { flip: !!f });
      for (let k = 0; k < 6; k++) put(k % 2 ? 'prop_rocks2' : 'prop_reeds', 44 + (R() - .5) * 12, 64 + (R() - .5) * 10, 1, 1, k % 2);
      for (const [x, y] of [[80, 90], [84, 90], [82, 94]]) put('prop_campruin', x, y, 2, 1, 1);
      put('prop_wreck', 26, 104, 1, 1, 1); put('prop_cairn', 24, 22, 1, 1, 1);
      for (const [x, y] of [[38, 58], [50, 70], [36, 72], [76, 46]]) put('c2_palm', x, y, 1, 1, 1, { flip: x > 44 });
    } });
}
function genC2Thorn() {   // 가시덤불 황무지: 밭이었던 땅, 가시와 녹슨 결정이 돋은 길
  c1Web({ seed: 9302, theme: 'desert', walkTile: 0, base: 0, alt: 9, dirt: .6, lake: 2, gap: 14, blob: [4.5, 7.5], corr: [2.8, 3.8], maxE: 30, deg: 4, wither: [0, 0], lv: [13, 16],
    mons: [['c2zom', 'c2jack'], ['c2work', 'c2jack', 'c2dog'], ['c2work', 'c2run', 'c2bone'], ['c2run', 'c2bone', 'c2jack']],
    spots: [{ id: 'field', name: '가시에 덮인 밭', x: 60, y: 58, r: 9, t: 9 }, { id: 'crystal', name: '녹슨 호박빛 결정', x: 86, y: 30, r: 5, t: 9, pack: 1 },
      { id: 'clr1', name: '말라 죽은 과수원', x: 26, y: 30, r: 6, t: 9, pack: 1 }, { id: 'clr2', name: '버려진 씨앗 광', x: 100, y: 100, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (const [x, y] of [[56, 55], [60, 54], [64, 57], [57, 61]]) put('prop_crops', x, y, 2, 2, 1);
      for (let k = 0; k < 7; k++) put('prop_deadtree2', 24 + (k % 4) * 2.2, 27 + Math.floor(k / 4) * 3, 1, 1, 1, { flip: k % 2 === 0 });
      put('prop_cairn', 86, 29, 1, 1, 1); put('prop_rocks2', 88, 31, 1, 1, 1); put('c2_ruin', 99, 98, 3, 3, 1);
    } });
}
function genC2Aqua() {   // 무너진 수로: 샘물을 나르던 옛 돌수로를 따라 이어진 길, 끝에 나그네 쉼터
  c1Web({ seed: 9403, theme: 'desert', walkTile: 0, base: 0, alt: 9, dirt: .6, lake: 2, gap: 15, blob: [4.5, 8], corr: [2.9, 3.9], maxE: 32, deg: 4, wither: [0, 0], lv: [15, 18],
    mons: [['c2work', 'c2jack'], ['c2work', 'c2bone', 'c2jack'], ['c2bone', 'c2arch', 'c2run'], ['c2arch', 'c2guard', 'c2run']],
    spots: [{ id: 'canal', name: '무너진 돌수로', x: 70, y: 64, r: 8, t: 9 }, { id: 'rest', name: '나그네 쉼터', x: 104, y: 40, r: 6, t: 9 },
      { id: 'clr1', name: '말라붙은 저수지', x: 96, y: 98, r: 7, t: 9, pack: 1 }, { id: 'clr2', name: '부서진 물레방아', x: 40, y: 26, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (let k = 0; k < 9; k++) put(k % 3 ? 'prop_rail_broken' : 'prop_rocks2', 62 + k * 2, 64 + Math.sin(k) * 1.5, 1, 1, 1, { flip: k % 2 === 0 });
      put('c2_ruin', 102, 37, 3, 3, 1, { flip: true }); put('c2_palm', 99, 42, 1, 1, 1); put('prop_campruin', 106, 42, 2, 1, 1); put('bld_windmill', 39, 23, 3, 3, 1);
    } });
}
function genC2Altar() {   // 제단 언덕: 기우제 돌제단이 줄지어 선 언덕길, 끝에 큰 제단 (족장 아자르)
  c1Web({ seed: 9504, theme: 'desert', walkTile: 0, base: 0, alt: 10, dirt: .56, lake: 2, gap: 16, blob: [5.5, 9], corr: [3, 4], maxE: 32, deg: 4, wither: [0, 0], lv: [17, 20],
    mons: [['c2bone', 'c2cult'], ['c2cult', 'c2arch', 'c2bone'], ['c2zeal', 'c2guard', 'c2priest'], ['c2guard', 'c2zeal', 'c2priest', 'c2bone']],
    spots: [{ id: 'pillars', name: '제물들의 이름 새긴 돌기둥', x: 72, y: 60, r: 8, t: 9 }, { id: 'small', name: '작은 기우제 제단들', x: 98, y: 36, r: 6, t: 9, pack: 1 },
      { id: 'clr1', name: '말라 죽은 제물의 숲', x: 34, y: 74, r: 6, t: 9, pack: 1 }, { id: 'clr2', name: '피 묻은 북', x: 96, y: 92, r: 5, t: 9, pack: 1 }],
    boss: { x: 64, y: 110 },
    decor: ({ R, put }) => {
      for (let k = 0; k < 8; k++) put('prop_cairn', 68 + (k % 4) * 2.4, 57 + Math.floor(k / 4) * 5, 1, 1, 1, { flip: k % 2 === 0 });
      for (const [x, y] of [[96, 34], [100, 38], [97, 39]]) put('prop_shrine', x, y, 1, 1, 1);
      for (let k = 0; k < 5; k++) put('prop_deadtree', 32 + (k % 3) * 2.6, 72 + Math.floor(k / 3) * 3, 1, 1, 1, { flip: k % 2 === 0 });
      // the great altar: the chieftain's stone seat on the hilltop, a ring of cairns, the drums of the rain dance
      put('prop_throne', 63, 117, 2, 2, 1, { sc: 1.1 });
      for (let k = 0; k < 9; k++) { const a = Math.PI * (.08 + k * .105); put('prop_cairn', 64 + Math.cos(a) * 9.5, 110 + Math.sin(a) * 6.5 - 3, 1, 1, 1, { flip: k % 2 === 1 }); }
      for (const [x, y] of [[55, 112], [73, 112]]) put('prop_shrine', x, y, 1, 1, 1, { flip: x > 64 });
    } });
}
function c2Cave(seed, lv, spots, deco) {   // the rain cult's underground: prayer halls cut in sandstone, cages for the chosen, blood basins and bone niches
  c1Web({ seed, theme: 'sandcave', walkTile: 0, base: 0, alt: 9, dirt: .6, lake: 2, gap: 14, blob: [4, 7], corr: [2.2, 3], maxE: 26, deg: 3, wither: [0, 0], lv, spots,
    mons: [['c2cult', 'c2bone'], ['c2cult', 'c2zeal', 'c2bone'], ['c2zeal', 'c2priest', 'c2cult'], ['c2priest', 'c2guard', 'c2zeal']],
    decor: ({ R, put }) => {
      for (const sp of spots) {   // every hall: a stone altar ringed with cairns, offerings and the cult's camp gear
        put('prop_shrine', sp.x, sp.y - 3, 1, 1, 1);
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3; put(k % 2 ? 'prop_cairn' : 'prop_grave', sp.x + Math.cos(a) * 4.6, sp.y + Math.sin(a) * 3.6, 1, 1, 1, { flip: k % 2 === 0 }); }
        put('prop_campruin', sp.x + 6, sp.y + 4, 2, 1, 1); put('prop_tent', sp.x - 7, sp.y + 3, 2, 2, 1, { flip: true });
      }
      if (deco) deco({ R, put });
    } });
}
const C2_SAND = { 4: '#6e5236' }, C2_CAVE = { 0: '#6a4a3a', 1: '#5e3e32', 9: '#54382c', 4: '#140a08' };
const C2Z = {
  c2town: { name: '아인샘 마을', town: '아인샘 마을', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_SAND, gen: genC2Town, safe: { x: 64, y: 64, r: 30 }, peaceful: true, ch1: 1, ch2: 1 },
  c2river: { name: '마른 강바닥', town: '마른 강바닥', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_SAND, gen: genC2River, ch1: 1, ch2: 1 },
  c2thorn: { name: '가시덤불 황무지', town: '가시덤불 황무지', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 4: '#5e4630' }, gen: genC2Thorn, ch1: 1, ch2: 1 },
  c2aqua: { name: '무너진 수로', town: '무너진 수로', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 4: '#665040' }, gen: genC2Aqua, ch1: 1, ch2: 1 },
  c2altar: { name: '제단 언덕', town: '제단 언덕', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 0: '#c09060', 4: '#5a3a28' }, gen: genC2Altar,
    boss: { type: 'azar', x: 64, y: 110, lvl: 25 }, bossAt: 7, stone: 'amber', down: '광기의 족장 아자르가 무릎을 꿇었습니다. 마른 하늘에 먹구름이 모여듭니다!', ch1: 1, ch2: 1 },
  c2d1: { name: '광신도의 지하 기도처', town: '광신도의 지하 기도처', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_CAVE, gen: () => c2Cave(9611, [14, 16], [{ id: 'den', name: '제물들을 가둔 우리', x: 60, y: 58, r: 6, t: 9, pack: 1 }, { id: 'pray', name: '땅에 비는 기도처', x: 36, y: 40, r: 6, t: 9, pack: 1 }], ({ put }) => { for (const [x, y] of [[55, 62], [57, 64], [63, 63]]) put('prop_hiderack', x, y, 2, 1, 1); }), ch1: 1, ch2: 1 },
  c2d2: { name: '피의 우물 성소', town: '피의 우물 성소', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_CAVE, gen: () => c2Cave(9622, [15, 17], [{ id: 'well', name: '피를 붓는 우물', x: 66, y: 62, r: 6, t: 9, pack: 1 }, { id: 'robe', name: '사제들의 방', x: 90, y: 34, r: 6, t: 9, pack: 1 }], ({ put }) => { put('bld_well', 66, 65, 1, 1, 1); put('prop_spring', 70, 60, 2, 2, 1, { sc: .9 }); }), ch1: 1, ch2: 1 },
  c2d3: { name: '광신도의 납골당', town: '광신도의 납골당', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_CAVE, gen: () => c2Cave(9633, [17, 19], [{ id: 'tomb', name: '은잔을 모신 대사제의 방', x: 62, y: 66, r: 6, t: 9, pack: 1 }, { id: 'bones', name: '제물들의 뼈를 쌓은 벽감', x: 30, y: 86, r: 6, t: 9, pack: 1 }], ({ put }) => { put('prop_throne', 62, 60, 2, 2, 1, { sc: .9 }); put('prop_mirror', 66, 61, 1, 1, 1); }), ch1: 1, ch2: 1 },
  c2d4: { name: '제물의 통로', town: '제물의 통로', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_CAVE, gen: () => c2Cave(9644, [18, 21], [{ id: 'gate', name: '피 묻은 철창문', x: 64, y: 60, r: 6, t: 9, pack: 1 }, { id: 'drum', name: '기우제 북을 치는 방', x: 94, y: 90, r: 6, t: 9, pack: 1 }], ({ put }) => { put('prop_trophy', 60, 57, 1, 1, 1); put('prop_trophy', 68, 57, 1, 1, 1, { flip: true }); }), ch1: 1, ch2: 1 }
};
for (const [id, z] of Object.entries(C2Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } if (!z.spawn) z.spawn = { x: 64, y: 67 }; ZONES[id] = z; }
// the continent: 2장 east of 1장
try { Object.assign(WORLD.zones, { c2river: [4, 11], c2town: [5, 11], c2thorn: [5, 10], c2aqua: [6, 11], c2altar: [5, 12], c2d1: [4, 10], c2d2: [6, 10], c2d3: [6, 12], c2d4: [4, 12] }); } catch (_) { }
// the cave lords of 2장 and the errands of 아인샘
Object.assign(C1X_LORD, {
  c2d1: { type: 'c2mbJ', x: 60, y: 58, lv: 16, q: 'rahel' },
  c2d2: { type: 'c2mbW', x: 66, y: 62, lv: 17, q: 'obet' },
  c2d3: { type: 'c2mbG', x: 62, y: 66, lv: 19, q: 'yael' },
  c2d4: { type: 'c2mbP', x: 64, y: 60, lv: 21, q: 'ethan' }
});
Object.assign(C1X_Q, {
  rahel: { who: '라헬', cave: 'c2d1', item: '남편의 물통', title: '끌려간 남편', hint: '마른 강바닥 북쪽 끝 → 광신도의 지하 기도처', gold: 900, xp: 2600,
    offer: '<p>제 남편이 제물로 뽑혔어요. 흰 옷 입은 광신도들이 강바닥 아래 옛 수로로 끌고 갔대요. 거기서 밤마다 땅에 피를 바치는 노래가 들려요. 제물로 뽑힌 사람들을 가둬 두는 우리가 있다고요.</p><p>남편은 늘 허리에 가죽 물통을 차고 다녔어요. 물 한 방울 없어도요. …그거라도 찾아 주세요.</p>',
    wait: '<p>기도처는 강바닥 북쪽 끝에서 내려가요. 우리를 지키는 감독관 하솝이 열쇠를 차고 있대요.</p>',
    done: '<p>이 물통… 안에 쪽지가 있어요. "라헬, 나는 빈 물통을 마지막까지 들고 있을 거요. 언젠가 다시 채울 날을 믿으니까."</p><p>…그이는 끝까지 믿었네요. 저도 믿을게요. 고마워요.</p>' },
  obet: { who: '샘지기 오벳', cave: 'c2d2', item: '마지막 씨앗 자루', title: '메워진 우물의 씨앗', hint: '가시덤불 황무지 동쪽 끝 → 피의 우물 성소', gold: 1000, xp: 2900,
    offer: '<p>샘이 마르던 해, 나는 마지막 씨앗 한 자루를 옛 우물 바닥에 숨겼소. 비가 오면 심으려고.</p><p>그런데 광신도들이 그 우물을 성소로 삼았다오. 물 대신 피를 부으면 샘이 다시 솟는다나. 씨앗이 피에 젖기 전에 찾아 주시오.</p>',
    wait: '<p>피의 우물 성소는 가시덤불 황무지 동쪽 끝에서 내려가오. 사제 메렘이 우물 곁을 떠나지 않는다오.</p>',
    done: '<p>씨앗이… 아직 마르지 않았구려. 쥐고 있으면 썩고, 묻어야 산다더니.</p><p>비가 오는 날, 이걸 마을 사람들과 함께 심겠소. 이건 내가 아껴 둔 것이오.</p>' },
  yael: { who: '족장의 딸 야엘', cave: 'c2d3', item: '회색 망토의 은잔', title: '나그네가 남긴 잔', hint: '무너진 수로 남쪽 끝 → 광신도의 납골당', gold: 1100, xp: 3200,
    offer: '<p>그 나그네가 아버지와 마주 앉아 마신 은잔이 있어요. 광신도들은 그 잔을 신처럼 모셔요. 땅이 피를 원한다는 증표라면서요.</p><p>대사제 시몬이 납골당 깊은 방에 잔을 두고 매일 피를 채워요. 그 잔이 무엇인지 알아야 아버지를 멈출 수 있을 것 같아요.</p>',
    wait: '<p>납골당은 무너진 수로 남쪽 끝에서 내려가요. 시몬은 잔 곁을 한시도 떠나지 않아요.</p>',
    done: '<p>잔 바닥에 글이 새겨져 있어요. "목마른 자에게는 피도 물로 보인다."</p><p>…아버지는 처음부터 속은 거예요. 이걸 받으세요. 제가 숨겨 둔 거예요.</p>' },
  ethan: { who: '제물의 형 에단', cave: 'c2d4', item: '제물들의 이름패', title: '돌아오지 못한 이름들', hint: '제단 언덕 서쪽 끝 → 제물의 통로', gold: 1200, xp: 3500,
    offer: '<p>제 동생이 제단에 올라갔어요. 광신도들은 제물의 이름패를 떼어 통로 끝 철창문에 걸어 둔대요. 이름이 남으면 비가 안 온다나요.</p><p>이름이라도 돌려받고 싶어요. 동생 이름은 미가예요.</p>',
    wait: '<p>제물의 통로는 제단 언덕 서쪽 끝에서 내려가요. 철창문 앞에 문지기 아론이 있어요.</p>',
    done: '<p>미가… 여기 있네요. 다른 이름들도 다 마을 우물가에 걸어 둘 거예요. 아무도 잊히지 않게요.</p><p>고맙습니다. 이건 동생이 모으던 거예요. 당신이 가져가요.</p>' }
});
// field events of 2장 (ambush · hidden chest · El's blessing · a story to read)
Object.assign(C1X_EV, {
  c2river: [{ k: 'ambush', x: 70, y: 40, name: '좌초한 배의 습격', types: ['c2zom', 'c2jack', 'c2zom'], lv: 13 }, { k: 'cache', x: 26, y: 104, name: '마른 나루터의 상자', lv: 13 },
    { k: 'lore', x: 24, y: 24, name: '물고기 뼈 무덤', id: 'c2_fish', xp: 400, txt: '<p>물고기 뼈가 둥글게 쌓여 있고 가운데 작은 돌이 세워져 있다. 아이 글씨가 새겨져 있다.</p><p class="lore">"물고기야 미안해. 너희 집이 없어졌어. 비가 오면 꼭 돌아와."</p>' }],
  c2thorn: [{ k: 'ambush', x: 26, y: 30, name: '과수원의 습격', types: ['c2work', 'c2jack', 'c2run'], lv: 15 }, { k: 'shrine', x: 86, y: 30, name: '녹슨 결정 곁의 작은 샘터', txt: '바위 틈에 아직 남은 물 한 모금을 마신다. 몸이 가벼워진다.' },
    { k: 'cache', x: 100, y: 100, name: '버려진 씨앗 광의 상자', lv: 15 }],
  c2aqua: [{ k: 'ambush', x: 96, y: 98, name: '말라붙은 저수지의 습격', types: ['c2bone', 'c2arch', 'c2work'], lv: 17 }, { k: 'cache', x: 40, y: 26, name: '물레방아 아래 상자', lv: 17 },
    { k: 'lore', x: 104, y: 40, name: '나그네 쉼터의 방명록', id: 'c2_inn', xp: 500, txt: '<p>쉼터 벽에 지나간 나그네들의 이름이 새겨져 있다. 맨 마지막 줄에는 이름 대신 회색 실 한 가닥이 못에 걸려 있다.</p><p class="lore">그 아래 숯으로 쓴 글 — "그 손님이 떠난 다음 날부터, 족장님은 밤마다 땅에 귀를 대신다."</p>' }],
  c2altar: [{ k: 'ambush', x: 34, y: 74, name: '제물의 숲의 습격', types: ['c2bone', 'c2guard', 'c2bone'], lv: 19 }, { k: 'shrine', x: 96, y: 92, name: '부서진 북 곁의 그늘', txt: '그늘에 앉아 숨을 고른다. 엘이 이 메마른 땅도 잊지 않으셨다.' },
    { k: 'cache', x: 98, y: 36, name: '작은 제단 아래 숨긴 상자', lv: 19 }]
});

/* ---------- 아인샘 사람들 (3D 모델이 나오기 전까지 옛 그림을 빌려 쓴다) ---------- */
setTimeout(() => {
  const N2 = (id, name, spr, x, y, fx, lines, show) => { NPC_NAME[id] = name; return { id, name, spr, x, y, reach: 1.6, fx, lines, show }; };
  npcList(C2_TOWN, [
    N2('obet', '샘지기 오벳', 'npc_c2obet', 61.4, 66.2, 1, () => Q && Q.c3cart >= 2 ? '<p>마차가 돌아왔소! 빵도, 씨앗도 한가득 싣고 말이오. 요람이 그러더군. 가디언이 협곡 끝까지 곁을 지켜 주었다고.</p><p>빈 창고에 자루가 쌓이는 소리가, 샘에 물 고이는 소리만큼 좋구려. 봄이 오면 이 땅에 다시 씨를 뿌릴 거요.</p>' : '<p>이 샘은 내 할아버지의 할아버지 때부터 마른 적이 없었소.</p><p>밤마다 샘 바닥에 귀를 대 보오. 아주 깊은 곳에서, 무언가 물을 마시는 소리가 나오.</p>'),
    N2('yael', '족장의 딸 야엘', 'npc_c2yael', 66.6, 66.4, -1, () => Q.stage >= 8 ? '<p>비 냄새가 나요. 아버지가 그렇게 바라던 비가… 피를 멈춘 날 왔어요.</p>' : '<p>아버지는 좋은 족장이었어요. 가뭄이 든 첫 해에는 자기 몫의 물을 아이들에게 나눠 줬어요.</p><p>지금은… 밤새 제단 쪽을 보며 웃어요.</p>', () => Q.stage !== 7),
    N2('rahel', '라헬', 'npc_c2rahel', 56.6, 63.4, 1, () => '<p>남편이 끌려간 날도 하늘은 저렇게 맑았어요. 구름 한 점 없이.</p>'),
    N2('ethan', '제물의 형 에단', 'npc_c2ethan', 72.4, 63.2, -1, () => '<p>동생은 겁이 많은 애였어요. 그런데 제단으로 갈 때는 울지 않았대요. 마을이 산다면 괜찮다고.</p>')
  ]);
}, 0);
// the errands of 아인샘 are asked in the village too (the errand system knew only 하울)
{ const oi = openInteract; openInteract = function (it) {
    const s = typeof storyCur === 'function' ? storyCur() : null;
    if (it && zoneId === C2_TOWN && C1X_Q[it.id] && !(s && s.t === 'talk' && s.npc === it.id)) {
      if (c1xQTalk(it.id, () => { }, it)) return; }
    return oi.apply(this, arguments); }; }

/* ---------- 2장 이야기 (제5~8단계) ---------- */
setTimeout(() => {
  const T = C2_TOWN, H = C1_TOWN;
  const miro = (STORY[5] || []).find(s => s.npc === 'miro');
  // 2026-12-15: 1장의 미로는 양쪽에 곡식과 칼을 판 장사꾼이다 (옛 '씨앗 상자' 이야기는 쓰지 않는다). 1장에서 "양쪽에 다 팔았습니까?"라고 물었으면 마음이 바뀐 미로가 된다
  if (miro) { const tail = '<p>그건 그렇고, 동쪽 돌문 너머 사막 한가운데 오아시스 마을이 있다오. 물이 마르지 않고 곡식이 넘친다고, 바르톨도 그 땅을 노렸다지. …그런데 요즘 그쪽에서 오는 장사꾼이 하나도 없소. 낙타 방울 소리가 끊긴 지 꽤 됐다오.</p>';
    const k0 = (STORY[0] || []).findIndex(s => s.npc === 'miro');
    miro.d = () => (Q.choice && Q.choice['0:' + k0] === 0)
      ? '<p>당신이 그때 물었지. 양쪽에 다 팔았냐고. …그 말이 자꾸 귀에 남아서, 쌓아 둔 곡식을 마을 사람들에게 풀었소. 금화보다 고맙다는 말이 더 오래 남더구려.</p>' + tail
      : '<p>금화는 여전히 넉넉하오. 쓸 데가 없어서 그렇지. 전쟁이 끝나니 칼은 안 팔리고, 곡식은 사 갈 사람이 없소.</p>' + tail; }
  STORY[5] = [
    ...(miro ? [miro] : []),
    { t: 'read', zone: H, x: 108, y: 30, name: '바르톨의 출정 지도', title: '돌문 앞에서 바르톨의 출정 지도 살펴보기', hint: '하울 마을 동쪽 끝 돌문 앞 · 빛기둥',
      d: `<p>돌문 기둥에 찢어진 양피지가 못 박혀 있다. 흑철 기사단의 출정 지도다. 동쪽 사막 한가운데 푸른 동그라미 하나.</p><p class="lore">"아인샘. 마르지 않는 샘, 넘치는 곡식. 이 땅을 얻으면 하울은 다시 굶지 않는다."</p><p class="lore">그 아래 작은 글씨 — "백성의 밥그릇을 채우는 것이 군주의 첫째 의무다. 빼앗는 것이라 해도. — 바르톨"</p><p>돌문 틈으로 마른 바람이 모래를 실어 온다.</p>` },
    { t: 'go', zone: 'c2river', x: 44, y: 64, r: 6, title: '돌문 너머 마른 강바닥 살펴보기', hint: '하울 마을 돌문 → 마른 강바닥 · 강바닥 한가운데' },
    { t: 'read', zone: 'c2river', x: 44, y: 64, name: '말라붙은 강바닥', title: '말라붙은 강바닥 살펴보기', hint: '마른 강바닥 · 빛기둥',
      d: `<p>강물이 흐르던 자리가 거북 등처럼 갈라져 있다. 물고기 뼈가 하얗게 깔렸고, 배들은 모래 위에 기울어 서 있다.</p><p>배 밑창의 이끼가 아직 초록빛이다. 물이 사라진 건 그리 오래되지 않았다.</p><p class="lore">바르톨이 꿈꾸던 풍요의 땅은, 이미 목이 말라 죽어 가고 있었다.</p>` },
    { t: 'talk', npc: 'obet', zone: T, title: '아인샘 마을의 샘지기 오벳 만나기', hint: '마른 강바닥 동쪽 출구 → 아인샘 마을 · 마른 샘 곁',
      d: `<p>하울에서 왔다고? 군주의 군대가 아니라, 혼자서? …허허, 마침 잘 왔소. 아니, 늦게 왔다고 해야 하나.</p><p>석 달 전, 샘이 줄기 시작해 사흘 만에 바닥이 드러났소. 꽃도, 야자나무도 다 말라 죽었소.</p><p>회색 망토를 쓴 나그네가 하룻밤 묵어 갔소. 족장님과 밤새 이야기를 나누더니 새벽에 떠났지. 그리고 족장님이… 비를 부르겠다며 기우제를 시작했소. 흰 옷을 입은 무리가 족장님을 따르오. 엘께 드리던 기도를 버리고 땅에게 비는 광신도들이지. 마른 땅을 '어머니'라 부르며, 땅 밑 옛 수로와 우물과 납골당에 모여 피의 노래를 부르오.</p>`,
      ch: [{ label: '회색 망토는 누구였습니까?', reply: `<p>얼굴은 못 봤소. 목소리가 아주 부드러웠다는 것만 기억하오. 떠나면서 족장님께 이렇게 말했다더군. "땅은 피를 마셔야 물을 낸다."</p>` },
           { label: '기우제라니요?', reply: `<p>처음엔 엘께 비를 구했소. 비가 오지 않자 족장님이 말했지. "엘은 대답하지 않는다. 땅과 거래하자." 족장님 딸 야엘에게 가 보시오. 그 아이가 제일 잘 알 거요.</p>` }] },
    { t: 'talk', npc: 'yael', zone: T, title: '족장의 딸 야엘 만나기', hint: '아인샘 마을 · 마른 샘 곁',
      d: `<p>…쉿, 목소리를 낮춰요. 제사장들이 들어요.</p><p>아버지는 이제 엘을 부르지 않아요. 땅을 '어머니'라 부르며 피를 붓죠. 마을을 살리려는 거라고 했어요. 처음엔 정말 그랬어요. 그런데 제물을 바칠 때마다 땅은 더 갈라지고, 아버지는 더… 웃어요. "피가 모자라서 그렇다"고.</p><p>지금도 사람들이 들판으로 끌려가고 있어요. 강바닥 우리에, 가시덤불 밭에, 무너진 수로에. 제발 그들을 데려와 주세요. 그리고 땅이 왜 이렇게 됐는지 알아내 주세요.</p>`,
      done: () => { Q.stage = 6; $('quest').dataset.sig = ''; persist(); toast('임무: 들판으로 끌려간 사람들을 구하고 땅이 마른 까닭 찾기', 'gold'); } }
  ];
  STORY[6] = [
    { t: 'kill', zone: 'c2river', n: 20, title: '강바닥의 갈증의 망자 잠재우기', hint: '마른 강바닥 어디서든' },
    { t: 'read', zone: 'c2thorn', x: 60, y: 58, name: '가시에 덮인 밭', title: '가시덤불 밭 살펴보기', hint: '아인샘 마을 북쪽 출구 → 가시덤불 황무지 · 빛기둥',
      d: `<p>밭고랑마다 가시덤불이 빽빽하다. 가시 사이로 호박빛 결정이 버섯처럼 돋아 있다.</p><p>결정에 손을 대자 메마른 맥박이 느껴진다. 쿵… 쿵…</p><p class="lore">땅이 목마른 게 아니다. 땅이, 무언가에게 마셔지고 있다.</p>` },
    { t: 'kill', zone: 'c2thorn', n: 20, title: '황무지의 망자와 자칼 잠재우기', hint: '가시덤불 황무지 어디서든' },
    { t: 'read', zone: 'c2aqua', x: 104, y: 40, name: '수로 끝 나그네 쉼터', title: '무너진 수로 끝 나그네 쉼터 살펴보기', hint: '아인샘 마을 동쪽 출구 → 무너진 수로 · 나그네 쉼터',
      d: `<p>쉼터 기둥에 칼끝으로 새긴 글이 있다. 단정하고 아름다운 글씨다.</p><p class="lore">"땅은 피를 마셔야 물을 낸다."</p><p>그 아래, 거칠게 긁어 쓴 다른 손의 글씨.</p><p class="lore">"엘은 대답하지 않았다. 땅은 값을 말했다. 한 사람이면 된다고 했다. 비가 왔다. 분명히 왔다. 그런데 땅은 아직 목마르다고 한다. 둘. 셋. 열. 아직이다. 아직 모자라다. — 아자르"</p>` },
    { t: 'kill', zone: 'c2aqua', n: 25, title: '수로를 떠도는 망자들 잠재우기', hint: '무너진 수로 어디서든' },
    { t: 'talk', npc: 'obet', zone: T, title: '오벳에게 돌아가기', hint: '아인샘 마을 · 마른 샘 곁',
      d: `<p>…늦었소. 야엘이 끌려갔소!</p><p>족장님이 직접 와서 그 아이 손목을 잡아끌었소. 웃으면서. "이번엔 정말 온다, 내 피를 나눈 아이니까. 비가 온다!" 하고.</p><p>남쪽 제단 언덕 끝, 큰 제단이오. 부탁하오. 그 아이마저 바치면, 족장님은 영영 돌아오지 못하오.</p>`,
      done: () => { Q.stage = 7; $('quest').dataset.sig = ''; persist(); toast('임무: 제단 언덕 끝 큰 제단에서 족장 아자르를 막기', 'gold'); } }
  ];
  STORY[7] = [
    { t: 'read', zone: 'c2altar', x: 72, y: 60, name: '제물들의 이름 새긴 돌기둥', title: '이름 새긴 돌기둥 살펴보기', hint: '아인샘 마을 남쪽 출구 → 제단 언덕 · 빛기둥',
      d: `<p>돌기둥마다 이름이 빼곡하다. 미가, 엘단, 사라, 요셉… 맨 위의 이름은 이미 비바람에 지워져 간다. 비바람이 있던 시절에 새긴 것이다.</p><p>가장 아래, 피로 새로 쓴 이름 하나 — <b>야엘</b>.</p>` },
    { t: 'kill', zone: 'c2altar', n: 30, title: '제단을 지키는 망자들 잠재우기', hint: '제단 언덕 어디서든' },
    { t: 'go', zone: 'c2altar', x: 64, y: 102, r: 7, title: '큰 제단에서 족장 아자르 막기', hint: '제단 언덕 남쪽 끝 · 큰 제단' },
    // 아자르를 쓰러뜨리면 장이 8로 넘어가며 다음 이야기가 이어진다 (그 전까지 임무 창에 이 목표가 보인다)
    { t: 'boss', zone: 'c2altar', type: 'azar', title: '광기의 족장 아자르 쓰러뜨리기', hint: '제단 언덕 남쪽 끝 · 큰 제단 (야엘을 구하라)' }
  ];
  const old8 = (STORY[8] || []).filter(s => s.t === 'purify' || s.t === 'equip');
  STORY[8] = [
    { t: 'talk', npc: 'yael', zone: T, title: '아인샘으로 돌아가 야엘 만나기', hint: '아인샘 마을 · 마른 샘 곁',
      d: `<p>아버지는… 마지막에 저를 알아봤어요. 제 손을 놓으며 그러셨어요. "야엘, 미안하다. 물이 아니라 내가 말라 있었구나."</p><p>그리고 비가 왔어요. 아버지가 그렇게 바라던 비가, 피를 멈춘 날에요.</p><p>샘 바닥이 다시 젖기 시작했대요. 오벳 할아버지께 가 보세요.</p>` },
    { t: 'talk', npc: 'obet', zone: T, title: '샘지기 오벳에게 보석 이야기 듣기', hint: '아인샘 마을 · 마른 샘 곁',
      d: `<p>샘 밑에서 무언가 물을 마시던 소리가 그쳤소. 족장님 손에서 나온 그 호박빛 보석… 우리 할아버지들은 '땅의 호박'이라 불렀지.</p><p>그 나그네가 보석을 목마르게 만들어 놓고 간 거요. 하울의 제단으로 가져가시오. 엘께서 다시 맑게 하실 거요.</p>` },
    ...old8
  ];
  // 오르나 closes 2장 when its story is walked
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage < 5 || Q.stage > 8) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage === 8) showDialog('길잡이 오르나', sub, `<p>땅의 호박이 맑아졌구먼. 엘이 대답하지 않는다고 느낄 때, 사람은 가장 쉽게 다른 것과 거래하지. 바르톨이 빼앗으려던 땅도, 아자르가 피로 사려던 비도… 결국 둘 다 살기 위해 남의 목숨을 쓴 걸세. 살리려던 마음이 가장 먼저 사람을 죽이더군.</p><p>그 회색 망토가 또 있었다니. 그자는 늘 사람이 가장 두려워하는 것을 속삭이고 떠나네.</p><p>그런데 보석을 보게. 맑아졌는데도 속에 회색 실 같은 금이 한 가닥 남았어. 그자가 이 보석에 무슨 짓을 했는지, 내 눈으로는 읽을 수가 없네. 큰 도시의 세공사라면 알아낼지도 모르지.</p>`,
      [{ label: '받기', fn: () => { P.gold += 1500; P.pots.hp += 3; P.pots.mp += 3; Q.stage = 9; persist(); toast('제2장 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); try { stvCh3(); } catch (e) { console.warn('ch3v', e); } } }]);
    else ot();
  };
}, 50);
// the chieftain's last words when he falls (the stone leaves him, he knows his daughter again); the stone is shown after them
let C2_LAST = 0;
{ const k0 = kill; kill = function (m) { if (m && m.type === 'azar' && zoneId === 'c2altar' && Q.stage === 7) C2_LAST = 1; return k0.apply(this, arguments); }; }
{ const sg = stoneGain; stoneGain = function (id) {
    if (!(id === 'amber' && C2_LAST)) return sg.apply(this, arguments); C2_LAST = 0;
    DLG_MODE = 'npc'; showDialog('족장 아자르', '제단 언덕 · 큰 제단', `<p>(호박빛 보석이 그의 가슴에서 굴러떨어진다. 핏발 선 눈에 천천히 빛이 돌아온다.)</p><p>…야엘? 너, 거기 왜 묶여 있느냐. 누가 이런… 아. 아아. 내가. 내가 했구나.</p><p>엘께 비를 구하다 지쳐서… 땅과 값을 흥정했다. 아이들 입에 물 한 모금 넣어 주려고. 한 사람이면 된다고 했는데… 비는 오지 않았고, 나는 멈출 수가 없었다. 목마른 건 땅이 아니라 나였어.</p><p>가디언이여. 그 나그네를 찾거든 전해 주게. 나는 속았지만, 칼을 든 건 내 손이었다고.</p>`,
      [{ label: '…', fn: () => { closeDialog(); if (typeof tgAmber === 'function') tgAmber(sg); else { toast('마른 하늘에서 빗방울이 떨어지기 시작합니다.', 'gold'); later(1.6, () => sg(id)); } } }]); }; }
// the quest arrow and the map know the way between the chapters: from 1장 to the desert through the stone gate
if (typeof qaZoneRoute === 'function') { const qz = qaZoneRoute; qaZoneRoute = function (to) {
    if (to && to.startsWith('c2') && zoneId.startsWith('c1')) { if (zoneId === C1_TOWN) return statics.find(o => o.id === 'gate') || null; return statics.find(o => o.k === 'portal' && o.to === C1_TOWN) || null; }
    return qz.apply(this, arguments); }; }

/* ---------- 사막의 벽: 숲 대신 바람에 깎인 사암 바위와 마른 나무 (새 그림 없이 기존 바위 그림을 모래빛으로 물들여 쓴다) ---------- */
const C2_ROCK = {};
function c2RockSpr(k0) {
  const dim = ZONE && ZONE.cave, k = k0, ck = k0 + (dim ? '_d' : ''); if (C2_ROCK[ck]) return C2_ROCK[ck];
  const S = SPR[k], im = S && S.img, W = im && (im.naturalWidth || im.width), H = im && (im.naturalHeight || im.height); if (!W || !H) return null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.drawImage(im, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = dim ? '#8a5e44' : k.includes('tree') ? '#d9b68c' : '#f0bf7c'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-in'; c.drawImage(im, 0, 0);
  SPR['c2_' + ck] = { img: cv, w: S.w, h: S.h }; return C2_ROCK[ck] = 'c2_' + ck;
}
{ const dt = drawTree; drawTree = function (c, o) {
    if (!ZONE || !ZONE.ch2) return dt.apply(this, arguments);
    const v = o.v, pick = v < .44 ? 'prop_rocks' : v < .86 ? 'prop_rocks2' : v < .94 ? 'prop_deadtree3' : 'prop_deadtree2', k = c2RockSpr(pick); if (!k) return dt.apply(this, arguments);
    const tree = pick.includes('tree'), S = SPR[k], sc = (tree ? .72 : 1.5 + (v * 13 % 1) * .35) * o.s, sx = isoX(o.x, o.y), sy = isoY(o.x, o.y);
    shadow(c, sx, sy, (tree ? 12 : 18) * o.s);
    const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * sc * .42, S.h * sc * .92));
    drawSpr(c, k, sx, sy + (tree ? 3 : 6), { scale: sc, flip: v * 7 % 1 > .5, alpha: al == null ? undefined : al });
  }; }
// the bare rocks and dead trees standing about the desert get the same sand colour as its walls
{ const C2_TINT = new Set(['prop_rocks', 'prop_rocks2', 'prop_cairn', 'prop_deadtree', 'prop_deadtree2', 'prop_deadtree3']), ds = drawSpr;
  drawSpr = function (c, k, x, y, o) { if (ZONE && ZONE.ch2 && C2_TINT.has(k)) { const t = c2RockSpr(k); if (t) k = t; } return ds.call(this, c, k, x, y, o); }; }

/* ---------- 건물이 땅에 붙어 보이게: 발밑 어둑한 테두리 + 몬스터와 같은 빛 방향의 비스듬한 그림자 (땅을 그린 바로 뒤, 모든 물체보다 먼저) ---------- */
const BSHD = new Map(), BSHD_RE = /^(bld_|c2_(house|house2|hall|ruin|stall)$|prop_(inn|guildhall|tent|campruin|stall_a|stall_b|spring|throne|wreck)$)/;
function bShdImg(k) {
  let e = BSHD.get(k); if (e) return e; const S = SPR[k], im = S && S.img, W = im && (im.naturalWidth || im.width), H = im && (im.naturalHeight || im.height); if (!W || !H) return null;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(W / 3); cv.height = Math.ceil(H / 3); const g = cv.getContext('2d');
  try { g.filter = 'blur(2px)'; } catch (_) { } g.drawImage(im, 0, 0, cv.width, cv.height); try { g.filter = 'none'; } catch (_) { }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); BSHD.set(k, cv); return cv;
}
function drawBuildShadows(c) {
  for (const o of statics) {
    if (o.k !== 'prop' || o.ground || !o.spr || (o.w || 1) < 2 || !BSHD_RE.test(o.spr)) continue;
    const S = SPR[o.spr]; if (!S) continue; const sc = o.sc || 1, [ax, ay0] = P2(o.x + o.w, o.y + o.d, 0), ay = ay0 + (o.oy ?? 10);
    if (ax < -500 || ax > VW + 500 || ay < -120 || ay > VH + 600) continue;
    const [cx, cy] = P2(o.x + o.w / 2, o.y + o.d / 2, 0), R = (o.w + o.d) * HW * .62;
    c.save(); c.translate(cx, cy + 4); c.scale(1, .5); const gr = c.createRadialGradient(0, 0, R * .35, 0, 0, R); gr.addColorStop(0, 'rgba(24,14,6,.34)'); gr.addColorStop(1, 'rgba(24,14,6,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();
    const im = bShdImg(o.spr); if (!im) continue; const w = S.w * sc, h = S.h * sc;
    c.save(); c.translate(ax, ay); c.transform(1, 0, -.72, .36, 0, 0); if (o.flip) c.scale(-1, 1); c.globalAlpha *= .24; c.drawImage(im, -w / 2, -h, w, h); c.restore();
  }
}
{ const bg = bmDrawGround; bmDrawGround = function (c) { const r = bg.apply(this, arguments); try { drawBuildShadows(c); } catch (_) { } return r; }; }

/* ---------- 한 화면의 공기: 건물·땅·인물이 같은 빛과 먼지 속에 있게 (2장 사막은 따뜻한 먼지, 1장은 잿빛 그늘) + 가장자리 어둑하게 ---------- */
{ const lg = drawLampGlow; drawLampGlow = function (c) {
    try { if (ZONE && ZONE.big && !ZONE.cave && !ZONE.dark) {
      const W = c.canvas.width, H = c.canvas.height, desert = !!ZONE.ch2; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'soft-light'; c.globalAlpha = desert ? .22 : .16; c.fillStyle = desert ? '#d09a62' : '#6e6656'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      // 2026-12-22 최적화: 위쪽 먼지빛 + 가장자리 어둑함은 화면 크기가 같으면 늘 같으므로 한 장에 미리 그려 두고 한 번에 덮는다
      const key = W + 'x' + H + (desert ? 'd' : ''); let A = window.__airCv; if (!A || A.key !== key) { A = window.__airCv = document.createElement('canvas'); A.width = W; A.height = H; A.key = key; const q = A.getContext('2d');
        const hz = q.createLinearGradient(0, 0, 0, H * .55); hz.addColorStop(0, desert ? 'rgba(230,190,140,.12)' : 'rgba(150,150,140,.08)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = hz; q.fillRect(0, 0, W, H);
        const vg = q.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .42, W / 2, H * .46, Math.max(W, H) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, desert ? 'rgba(40,22,8,.34)' : 'rgba(10,12,10,.38)'); q.fillStyle = vg; q.fillRect(0, 0, W, H); }
      c.drawImage(A, 0, 0);
      c.restore(); } } catch (_) { }
    return lg.apply(this, arguments); }; }

/* ===== 아인샘 마을 사람들 3D 모델 (2026-12-15): 오벳·야엘·라헬·에단 — 1장 사람 그림을 빌려 쓰던 것을 새 모델로. SE 한 방향 24프레임 대기 ===== */
setTimeout(() => { const M = {"npc_c2obet_idle_SE":{"ax":31.5,"ay":139.9,"fw":91,"fh":142,"ms":165,"n":24,"cols":6},"npc_c2yael_idle_SE":{"ax":23.3,"ay":128.9,"fw":56,"fh":130,"ms":208,"n":24,"cols":6},"npc_c2rahel_idle_SE":{"ax":22.0,"ay":122.6,"fw":51,"fh":123,"ms":201,"n":24,"cols":6},"npc_c2ethan_idle_SE":{"ax":38.1,"ay":138.7,"fw":93,"fh":143,"ms":144,"n":24,"cols":6}}; Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);

/* ===== 2장 진행이 멈추는 문제 (2026-12-15): 옛 2장(광산 마을)을 하던 저장 파일은 단계 번호가 새 2장 목록보다 커서
   지금 할 일이 비어 버리고, 임무 창에 옛 목표("녹슨 주조장으로 가기")가 떠 진행이 멈췄다.
   새 2장 목록 밖에 있는 자리를 바로잡는다: 5단계는 처음부터, 6·7단계는 그 단계의 마지막 일로 ===== */
{ const sc = storyCur; storyCur = function () {
    if (P && Q && Q.stage >= 5 && Q.stage <= 7 && Q.sq && Q.sq.s === Q.stage) { const L = STORY[Q.stage];
      if (L && L.length && Q.sq.i >= L.length) { Q.sq.i = Q.stage === 5 ? 0 : L.length - 1; Q.sq.c = 0; try { $('quest').dataset.sig = ''; persist(); } catch (_) { } } }
    return sc.apply(this, arguments); }; }
