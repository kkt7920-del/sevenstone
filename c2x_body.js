/* ===== 2장 넓히기 (2026-12-15): 사냥터 4곳 · 지하 2곳 · 새 이벤트 2가지 ==============================================
   2장 지도(6×8칸)에 비어 있던 자리를 채운다. 이웃 칸끼리 걸어서 이어진다.
     소금 호수        [7,11]  무너진 수로 동쪽 끝 → 호수.  북쪽 끝 → 말라붙은 지하 저수조, 남쪽 끝 → 모래폭풍 언덕
     모래폭풍 언덕    [7,12]  소금 호수 남쪽. 늘 모래바람이 분다. 남쪽 끝 → 광신도 납골 미궁
     바위 협곡        [6,13]  피의 행렬길 동쪽 → 협곡. 붙잡힌 마을 사람들을 우리에서 풀어 주는 일(구출)
     낙타 대상의 무덤길 [4,13] 피의 행렬길 서쪽 → 무덤길. 길을 잃은 대상 상인을 오아시스 샘터까지 지켜 주는 일(호위)
     말라붙은 지하 저수조 [7,10] 반듯한 저수 칸들을 곧은 물길이 잇는 지하
     광신도 납골 미궁  [7,13]  바위 협곡 동쪽 끝과 모래폭풍 언덕 남쪽 끝을 땅 밑으로 잇는 납골 회랑
   레벨은 18~24: 2장 이야기 길(11~22)보다 조금 높아, 족장 아자르(25) 앞에서 더 단련하고 장비를 모으는 곳이다. */
Object.assign(C1_GATES.c2aqua, { E: [125.4, 64, 'c2salt', 'T'] });
Object.assign(C1_GATES.c2road, { W: [2.6, 64, 'c2caravan', 'T'], E: [125.4, 64, 'c2canyon', 'T'] });
Object.assign(C1_GATES, {
  c2salt: { T: [2.6, 64, 'c2aqua', 'E'], A: [100, 2.6, 'c2d5', 'T'], S: [64, 125.4, 'c2storm', 'T'] },
  c2storm: { T: [64, 2.6, 'c2salt', 'S'], S: [64, 125.4, 'c2d6', 'A'] },
  c2canyon: { T: [2.6, 64, 'c2road', 'E'], E: [125.4, 64, 'c2d6', 'T'] },
  c2caravan: { T: [125.4, 64, 'c2road', 'W'] },
  c2d5: { T: [100, 125.4, 'c2salt', 'A'] },
  c2d6: { T: [2.6, 64, 'c2canyon', 'E'], A: [64, 2.6, 'c2storm', 'S'] }
});
for (const k of ['c2salt', 'c2storm', 'c2canyon', 'c2caravan', 'c2d5', 'c2d6']) C1_SIZE[k] = 128;

function genC2Salt() {   // 소금 호수: 물이 빠진 하얀 소금 바닥, 소금을 캐던 사람들의 천막과 소금 더미, 가장자리에 아직 남은 얕은 물
  c1Web({ seed: 9811, theme: 'desert', walkTile: 0, base: 0, alt: 9, dirt: .5, lake: .62, gap: 15, blob: [5.5, 9], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0], lv: [18, 21],
    mons: [['c2zom', 'c2jack'], ['c2work', 'c2run', 'c2jack'], ['c2bone', 'c2arch', 'c2run'], ['c2guard', 'c2bone', 'c2arch']],
    spots: [{ id: 'flat', name: '하얀 소금 바닥', x: 62, y: 62, r: 10, t: 9 }, { id: 'camp', name: '소금 캐는 이들의 천막', x: 92, y: 34, r: 6, t: 9, pack: 1 },
      { id: 'pile', name: '버려진 소금 더미', x: 34, y: 96, r: 6, t: 9, pack: 1 }, { id: 'shore', name: '마지막 얕은 물가', x: 98, y: 96, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (let k = 0; k < 7; k++) put(k % 2 ? 'prop_rocks2' : 'prop_cairn', 58 + (R() - .5) * 14, 60 + (R() - .5) * 12, 1, 1, 1, { flip: k % 2 === 0 });
      for (const dx of [-3, 3]) put('prop_tent', 92 + dx - 1, 31, 2, 2, 1, { flip: dx > 0 });
      for (const [x, y] of [[32, 94], [35, 95], [33, 98]]) put('prop_orepile', x, y, 1, 1, 1);
      for (const [x, y] of [[96, 92], [100, 94]]) put('prop_boat', x, y, 1, 1, 1, { flip: x > 97 });
    } });
}
function genC2Storm() {   // 모래폭풍 언덕: 굽이진 모래 언덕과 반쯤 묻힌 기둥, 바람에 깎인 바위
  c1Web({ seed: 9822, theme: 'desert', walkTile: 0, base: 0, alt: 10, dirt: .5, lake: 2, gap: 14, blob: [5, 8.5], corr: [3, 4.2], maxE: 30, deg: 4, wither: [0, 0], lv: [20, 23],
    mons: [['c2run', 'c2jack'], ['c2zom', 'c2work', 'c2run'], ['c2cult', 'c2zeal', 'c2run'], ['c2zeal', 'c2guard', 'c2priest']],
    spots: [{ id: 'pillars', name: '모래에 묻힌 옛 기둥들', x: 64, y: 58, r: 8, t: 9 }, { id: 'eye', name: '바람의 눈', x: 30, y: 34, r: 6, t: 9, pack: 1 },
      { id: 'carcass', name: '쓰러진 낙타의 뼈', x: 100, y: 84, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (let k = 0; k < 6; k++) put('prop_cairn', 60 + (k % 3) * 3, 55 + Math.floor(k / 3) * 5, 1, 1, 1, { flip: k % 2 === 0 });
      for (let k = 0; k < 5; k++) put('prop_rocks', 27 + (R() - .5) * 8, 32 + (R() - .5) * 8, 1, 1, 1);
      put('prop_trophy', 100, 82, 1, 1, 1); put('prop_grave', 98, 86, 1, 1, 1);
    } });
}
function genC2Canyon() {   // 바위 협곡: 높은 바위벽 사이 좁은 길, 광신도들이 붙잡은 사람들을 가둔 우리
  c1Web({ seed: 9833, theme: 'desert', walkTile: 0, base: 0, alt: 10, dirt: .55, lake: 2, gap: 13, blob: [4, 7], corr: [2.4, 3.2], maxE: 28, deg: 3, wither: [0, 0], lv: [21, 24],
    mons: [['c2cult', 'c2bone'], ['c2cult', 'c2arch', 'c2zeal'], ['c2zeal', 'c2guard', 'c2priest'], ['c2guard', 'c2priest', 'c2zeal', 'c2arch']],
    spots: [{ id: 'cages', name: '붙잡힌 사람들의 우리', x: 64, y: 64, r: 9, t: 9 }, { id: 'watch', name: '광신도의 망루 터', x: 96, y: 30, r: 6, t: 9, pack: 1 },
      { id: 'fall', name: '무너진 바위 비탈', x: 30, y: 98, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      for (const [x, y] of [[96, 28], [99, 31]]) put('prop_tent', x, y, 2, 2, 1, { flip: x > 97 });
      for (let k = 0; k < 6; k++) put(k % 2 ? 'prop_rocks' : 'prop_rocks2', 28 + (R() - .5) * 10, 96 + (R() - .5) * 8, 1, 1, 1);
    } });
}
function genC2Caravan() {   // 낙타 대상의 무덤길: 모래바람에 쓰러진 대상들의 돌무덤이 늘어선 옛 교역로, 부서진 수레, 끝에 작은 오아시스 샘터
  c1Web({ seed: 9844, theme: 'desert', walkTile: 0, base: 0, alt: 9, dirt: .58, lake: 2, gap: 15, blob: [5, 8.5], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0], lv: [19, 22], root: 'T',
    mons: [['c2dog', 'c2jack'], ['c2zom', 'c2run', 'c2dog'], ['c2bone', 'c2arch', 'c2jack'], ['c2guard', 'c2arch', 'c2zeal']],
    spots: [{ id: 'stuck', name: '길을 잃은 대상의 천막', x: 98, y: 66, r: 7, t: 9 }, { id: 'graves', name: '대상들의 돌무덤', x: 64, y: 40, r: 7, t: 9, pack: 1 },
      { id: 'carts', name: '부서진 수레들', x: 44, y: 92, r: 6, t: 9, pack: 1 }, { id: 'oasis', name: '작은 오아시스 샘터', x: 22, y: 60, r: 7, t: 9 }],
    decor: ({ R, put }) => {
      put('prop_tent', 99, 62, 2, 2, 1); put('prop_cart_broken', 102, 66, 1, 1, 1, { flip: true });
      for (let k = 0; k < 8; k++) put('prop_grave', 60 + (k % 4) * 2.4, 38 + Math.floor(k / 4) * 4, 1, 1, 1, { flip: k % 2 === 0 });
      for (const [x, y] of [[42, 90], [46, 93], [43, 95]]) put(R() < .5 ? 'prop_cart_broken' : 'prop_wreck', x, y, 1, 1, 1, { flip: x > 43 });
      put('prop_spring', 21, 57, 2, 2, 1, { sc: .9 }); for (const [x, y] of [[18, 56], [25, 62], [19, 63]]) put('c2_palm', x, y, 1, 1, 1, { flip: x > 21 });
    } });
}
const C2X_Z = {
  c2salt: { name: '소금 호수', town: '소금 호수', big: true, size: 128, bg: 'tex_dirt', tex: Object.assign({}, C2_TEX, { 3: 'tex_water' }), tint: { 0: '#d9d2c4', 9: '#cfc6b4', 4: '#7a6a58', 3: '#8fb4b0' }, gen: genC2Salt, ch1: 1, ch2: 1 },
  c2storm: { name: '모래폭풍 언덕', town: '모래폭풍 언덕', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 0: '#d0a46a', 4: '#6a4a2a' }, gen: genC2Storm, ch1: 1, ch2: 1, storm: 1 },
  c2canyon: { name: '바위 협곡', town: '바위 협곡', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 0: '#b08058', 4: '#4e3424', 9: '#9a6a48' }, gen: genC2Canyon, ch1: 1, ch2: 1 },
  c2caravan: { name: '낙타 대상의 무덤길', town: '낙타 대상의 무덤길', big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_SAND, gen: genC2Caravan, ch1: 1, ch2: 1 },
  c2d5: { name: '말라붙은 지하 저수조', town: '말라붙은 지하 저수조', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: { 0: '#6a5a4a', 1: '#5e5040', 9: '#544638', 4: '#120c08' }, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9855, style: 'cellar', lv: [20, 22], floor: 9, mons: [['c2work', 'c2zom'], ['c2work', 'c2run', 'c2bone'], ['c2bone', 'c2arch', 'c2work'], ['c2guard', 'c2bone', 'c2arch']],
      edge: [[.5, 'prop_rocks2'], [.3, 'prop_timbers'], [.2, 'prop_rocks']], edgeP: .4,
      spots: [{ id: 'basin', name: '바닥이 드러난 큰 저수 칸', x: 64, y: 62, r: 7, t: 9, pack: 1 }, { id: 'gate', name: '녹슨 수문', x: 34, y: 36, r: 6, t: 9, pack: 1 }],
      decor: ({ put }) => { put('bld_well', 64, 64, 1, 1, 1); put('prop_spring', 60, 60, 2, 2, 1, { sc: .85 }); } }) },
  c2d6: { name: '광신도 납골 미궁', town: '광신도 납골 미궁', cave: 1, dark: true, big: true, size: 128, bg: 'tex_dirt', tex: C2_TEX, tint: C2_CAVE, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9866, style: 'catacomb', lv: [22, 24], floor: 9, mons: [['c2cult', 'c2bone'], ['c2bone', 'c2priest', 'c2cult'], ['c2zeal', 'c2priest', 'c2bone'], ['c2priest', 'c2guard', 'c2zeal']],
      edge: [[.5, 'prop_grave'], [.25, 'prop_cairn'], [.25, 'prop_rocks2']], edgeP: .35,
      spots: [{ id: 'ossuary', name: '제물들의 뼈를 모신 큰 방', x: 64, y: 64, r: 7, t: 9, pack: 1 }, { id: 'niche', name: '이름 없는 벽감', x: 96, y: 92, r: 6, t: 9, pack: 1 }],
      decor: ({ put }) => { put('prop_throne', 63, 60, 2, 2, 1, { sc: .85 }); for (const [x, y] of [[59, 62], [69, 62]]) put('prop_trophy', x, y, 1, 1, 1, { flip: x > 64 }); } }) }
};
for (const [id, z] of Object.entries(C2X_Z)) { C1Z[id] = z; const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; ZONES[id] = z; }
try { Object.assign(WORLD.zones, { c2salt: [7, 11], c2storm: [7, 12], c2canyon: [6, 13], c2caravan: [4, 13], c2d5: [7, 10], c2d6: [7, 13] }); } catch (_) { }
try { Object.assign(BGM_ZONE, { c2salt: 'c2field', c2storm: 'c2field', c2canyon: 'c2field', c2caravan: 'c2field', c2d5: 'c2cave', c2d6: 'c2cave' }); } catch (_) { }

// field events: the usual four, and two new kinds (구출 · 호위)
Object.assign(C1X_EV, {
  c2salt: [{ k: 'ambush', x: 92, y: 36, name: '소금 천막의 습격', types: ['c2work', 'c2run', 'c2bone'], lv: 19 }, { k: 'cache', x: 34, y: 98, name: '소금 더미 속 상자', lv: 20 },
    { k: 'shrine', x: 98, y: 98, name: '마지막 얕은 물가', txt: '소금기 섞인 물이지만 손을 적시자 마음이 맑아진다. 엘이 이 호수를 아직 다 말리지 않으셨다.' },
    { k: 'lore', x: 60, y: 60, name: '소금 바닥의 발자국', id: 'c2_salt', xp: 700, txt: '<p>하얀 소금 위에 한 줄로 이어진 발자국이 있다. 맨발이다. 발자국은 호수 한가운데에서 멈춰 있다.</p><p class="lore">"물이 있던 곳까지 걸어가면 물이 돌아올 줄 알았다." 누군가 소금 위에 손가락으로 쓴 글씨가 바람에 반쯤 지워져 있다.</p>' }],
  c2storm: [{ k: 'ambush', x: 64, y: 58, name: '모래바람 속의 습격', types: ['c2run', 'c2zeal', 'c2jack'], lv: 21 }, { k: 'cache', x: 100, y: 86, name: '낙타 뼈 아래 상자', lv: 22 },
    { k: 'lore', x: 30, y: 34, name: '바람의 눈', id: 'c2_storm', xp: 800, txt: '<p>사방에서 모래바람이 몰아치는데 이 한가운데만 고요하다. 바닥에 돌을 둥글게 놓아 만든 작은 자리가 있다.</p><p class="lore">"폭풍이 그치기를 기다리지 말고, 폭풍 속에서 고요한 자리를 찾으라." — 아인샘 옛 노래</p>' }],
  c2canyon: [{ k: 'rescue', x: 64, y: 64, name: '붙잡힌 사람들의 우리', lv: 22, n: 4, types: ['c2cult', 'c2zeal', 'c2guard'] }, { k: 'ambush', x: 96, y: 30, name: '망루 터의 습격', types: ['c2guard', 'c2priest', 'c2zeal'], lv: 23 },
    { k: 'cache', x: 30, y: 98, name: '무너진 비탈의 상자', lv: 23 }],
  c2caravan: [{ k: 'escort', x: 98, y: 68, tx: 24, ty: 62, name: '길 잃은 대상 상인 호위', who: '대상 상인 바룩', lv: 20, types: ['c2dog', 'c2jack', 'c2bone', 'c2arch'] },
    { k: 'lore', x: 64, y: 42, name: '대상들의 돌무덤', id: 'c2_caravan', xp: 750, txt: '<p>돌무덤마다 낙타 방울이 하나씩 얹혀 있다. 바람이 불면 무덤들이 함께 운다.</p><p class="lore">"우리는 오아시스를 찾아 떠났고, 오아시스는 우리를 기다렸다. 다만 우리가 조금 늦었을 뿐." — 맨 앞 무덤의 글</p>' },
    { k: 'cache', x: 44, y: 94, name: '부서진 수레의 상자', lv: 21 }]
});

// 구출: 우리를 지키는 광신도들을 먼저 물리치면, 우리 곁에 다가가 하나씩 열어 준다
// 호위: 상인 곁에 있으면 상인이 오아시스 쪽으로 걷는다. 길에서 세 번 덮쳐 오는 적을 막고, 상인 곁의 적이 상인을 다치게 한다
const C2X_NPC = { spr: 'npc_c2ethan' };
// the full reward only the first time; after that a quarter (the events can be done again on every visit)
const c2xFirst = k => { Q.c2x = Q.c2x || {}; const f = !Q.c2x[k]; Q.c2x[k] = 1; return f ? 1 : .25; };
function c2xEvTick(dt) {
  if (!P || !ZONE || !ZONE.ch1 || !C1X || !C1X.ev) return;
  for (const e of C1X.ev) {
    if (e.k === 'rescue') {
      if (!e.cages) { e.cages = []; for (let k = 0; k < e.n; k++) { const a = k / e.n * TAU + .4, [x, y] = c1xOpen(e.x + Math.cos(a) * 4.5, e.y + Math.sin(a) * 3.5); const o = { k: 'prop', spr: 'prop_hiderack', x: x - .5, y: y - .5, w: 1, d: 1, cx: x, cy: y }; statics.push(o); e.cages.push(o); } e.freed = 0; }
      const d = dxy(P.x, P.y, e.x, e.y);
      if (!e.st && d < 9) { e.st = 1; e.mobs = []; for (let k = 0; k < 7; k++) for (let t = 0; t < 12; t++) { const a = rnd() * TAU, r = 2 + rnd() * 4, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (!canStand(x, y, true)) continue; const m = spawnMonster(e.types[k % e.types.length], x, y, e.lv + (k === 0 ? 2 : 0)); m.aggro = true; m.hx = e.x; m.hy = e.y; e.mobs.push(m); break; }
        floater(P.x, P.y, e.name + '!', '#ffb08a', 17, 100); logMsg(`[구출] ${e.name} · 지키는 광신도들을 물리치고 우리를 열어 주세요.`, 'gold'); }
      if (e.st === 1) { e.mobs = e.mobs.filter(m => m.alive);
        if (!e.mobs.length) for (const c of e.cages) if (!c.open && dxy(P.x, P.y, c.cx, c.cy) < 1.6) { c.open = 1; e.freed++; const i = statics.indexOf(c); if (i >= 0) statics.splice(i, 1);
          fx('fx_holy', c.cx, c.cy, { z: 20, size: 120 }); sparks(c.cx, c.cy, '#ffe9a8', 14, 40); sfx('chime'); floater(c.cx, c.cy, `풀려났다 ${e.freed} / ${e.n}`, '#ffe9a8', 15, 80);
          if (e.freed >= e.n) { e.st = 2; const fr = c2xFirst(zoneId + ':rescue'); P.gold += Math.round(1500 * fr); gainXp(Math.round(4200 * fr)); c1xChest(e.x, e.y, { lv: e.lv + 1, name: '마을 사람들이 숨겨 둔 상자' }); logMsg(`[구출] 붙잡힌 사람들을 모두 풀어 주었습니다 · 금화 ${Math.round(1500 * fr)} · 경험치 ${Math.round(4200 * fr)} · 고마움의 상자`, 'gold'); floater(P.x, P.y, '모두 구출했다!', '#ffe08a', 18, 110); persist(); } }
        if (d > 26) { e.st = 0; for (const m of e.mobs) m.alive = false; } }
    } else if (e.k === 'escort') {
      if (e.mx == null) { e.mx = e.x; e.my = e.y; e.hp = 100; }
      const dm = dxy(P.x, P.y, e.mx, e.my);
      if (!e.st && dm < 2.6) { e.st = 1; e.path = findPath(e.mx, e.my, e.tx, e.ty) || [{ x: e.tx, y: e.ty }]; e.pi = 0; e.total = e.path.length; e.waves = 0; e.mobs = []; e.hp = 100;
        DLG_MODE = 'npc'; showDialog(e.who, '낙타 대상의 무덤길', '<p>모래바람에 동료들을 다 잃었소. 낙타도 쓰러지고… 서쪽 오아시스 샘터까지만 가면 살 수 있소. 혼자서는 들개들 때문에 한 발짝도 못 가겠구려.</p><p>부탁이오, 거기까지만 같이 가 주시오.</p>', [{ label: '함께 가자', fn: closeDialog }]);
        logMsg(`[호위] ${e.who}을(를) 서쪽 오아시스 샘터까지 지켜 주세요 · 곁에 있어야 걸어갑니다.`, 'gold'); }
      if (e.st === 1) {
        e.mobs = e.mobs.filter(m => m.alive);
        // walks while the guardian is near
        if (dm < 6 && e.pi < e.path.length) { const p = e.path[e.pi], dd = dxy(e.mx, e.my, p.x, p.y), sp = 1.5 * dt * (e.mobs.length ? .5 : 1);
          if (dd <= sp) { e.mx = p.x; e.my = p.y; e.pi++; } else { e.mx += (p.x - e.mx) / dd * sp; e.my += (p.y - e.my) / dd * sp; e.fx = p.x < e.mx ? -1 : 1; } }
        const prog = e.pi / Math.max(1, e.total);
        if (e.waves < 3 && prog > [.18, .48, .78][e.waves]) { e.waves++; floater(e.mx, e.my, `습격 ${e.waves} / 3 · 상인을 지켜라!`, '#ffb090', 16, 90); shake(4); sfx('boom');
          for (let k = 0; k < 4 + e.waves * 2; k++) for (let t = 0; t < 12; t++) { const a = rnd() * TAU, r = 4 + rnd() * 3, x = e.mx + Math.cos(a) * r, y = e.my + Math.sin(a) * r; if (!canStand(x, y, true)) continue; const m = spawnMonster(e.types[k % e.types.length], x, y, e.lv + (e.waves === 3 && k === 0 ? 2 : 0)); m.aggro = true; e.mobs.push(m); fx('fx_dust', x, y, { z: 4, size: 90 }); break; } }
        // enemies at his side hurt him
        let hit = 0; for (const m of e.mobs) if (dxy(m.x, m.y, e.mx, e.my) < 1.8) hit++;
        if (hit) { e.hp -= hit * 3.2 * dt; if ((e.hurtT || 0) < time) { e.hurtT = time + .6; floater(e.mx, e.my, '으악!', '#ff8a7a', 12, 60); } }
        if (e.hp <= 0) { e.st = 0; e.mx = e.x; e.my = e.y; e.hp = 100; for (const m of e.mobs) m.alive = false; e.mobs = []; logMsg(`[호위] ${e.who}이(가) 쓰러져 천막으로 실려 갔습니다 · 다시 말을 걸면 처음부터 함께 갑니다.`, 'gold'); floater(P.x, P.y, '호위 실패', '#ff9a8a', 17, 100); }
        else if (e.pi >= e.path.length && !e.mobs.length) { e.st = 2; const fr = c2xFirst(zoneId + ':escort'); P.gold += Math.round(1400 * fr); gainXp(Math.round(4000 * fr)); logMsg(`[호위] ${e.who}을(를) 오아시스까지 지켜 냈습니다 · 금화 ${Math.round(1400 * fr)} · 경험치 ${Math.round(4000 * fr)}`, 'gold'); c1xChest(e.mx + 1, e.my, { lv: e.lv + 2, name: '대상 상인의 감사 상자' }); persist();
          DLG_MODE = 'npc'; showDialog(e.who, '작은 오아시스 샘터', '<p>물이오… 진짜 물이오! 당신이 아니었으면 나도 저 돌무덤 하나가 되었을 거요.</p><p>이 상자는 대상들이 마지막까지 지키던 짐이오. 이제 당신 것이오. 아인샘에 가거든, 대상 길이 아직 살아 있다고 전해 주시오.</p>', [{ label: '받기', fn: closeDialog }]); }
        if (dm > 30) { e.st = 0; e.mx = e.x; e.my = e.y; e.hp = 100; for (const m of e.mobs) m.alive = false; e.mobs = []; }
      }
    }
  }
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { c2xEvTick(dt); } catch (err) { console.error(err); } }; }
{ const t0 = c1xTop; c1xTop = function (c) { t0.apply(this, arguments); if (!ZONE || !ZONE.ch1 || !C1X.ev) return;
    for (const e of C1X.ev) {
      if (e.k === 'escort' && e.st !== 2 && e.mx != null) { const n = { x: e.mx, y: e.my, spr: C2X_NPC.spr, name: e.who, fx: e.fx || -1 }; try { drawNpc(c, n); } catch (_) { }
        const sx = isoX(e.mx, e.my), sy = isoY(e.mx, e.my);
        if (e.st === 1) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(sx - 26, sy - 98, 52, 6); c.fillStyle = e.hp > 40 ? '#7ad07a' : '#e07a5a'; c.fillRect(sx - 25, sy - 97, 50 * Math.max(0, e.hp) / 100, 4); }
        else marker(c, sx, sy - 104, '!'); }
      if (e.k === 'rescue' && e.st !== 2 && e.cages) for (const g of e.cages) if (!g.open && dxy(P.x, P.y, g.cx, g.cy) < 18) marker(c, isoX(g.cx, g.cy), isoY(g.cx, g.cy) - 70, e.st === 1 && !(e.mobs || []).length ? '!' : '?');
    } }; }

// 모래폭풍 언덕: 늘 모래바람 (화면 위로 비스듬히 흐르는 모래 줄기와 누런 먼지)
{ const lg = drawLampGlow; drawLampGlow = function (c) { const r = lg.apply(this, arguments);
    try { if (ZONE && ZONE.storm) { const W = c.canvas.width, H = c.canvas.height; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = 'rgba(200,150,90,.16)'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(230,190,130,.18)'; c.lineWidth = 2;
      for (let k = 0; k < 70; k++) { const s = (k * 97.13) % 1, x = ((s * W * 1.6 + time * (380 + (k % 7) * 40)) % (W * 1.6)) - W * .3, y = ((k * 53.7) % 1) * H + ((time * 60 + k * 31) % 40); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 60 - (k % 5) * 12, y + 8); c.stroke(); }
      c.restore(); } } catch (_) { }
    return r; }; }
