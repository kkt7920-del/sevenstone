/* ===== 3장 · 본능의 도시 (2026-12-15) ==========================================================================
   2장 동쪽 4×4칸(가로 8~11, 세로 10~13). 교역 대도시 카르세드와 필드 8곳, 지하 던전 6곳.
     [8,10] 노예 광산(지하)   [9,10] 버려진 채석장   [10,10] 짐승 굴(지하)   [11,10] 사냥꾼의 숲
     [8,11] 무역로 협곡       [9,11] 성벽 밖 빈민촌  [10,11] 카르세드        [11,11] 노예 농장
     [8,12] 갈대 늪           [9,12] 도시 하수도(지하) [10,12] 지하 투기장(지하) [11,12] 도적 망루 언덕
     [8,13] 도적 비밀 창고(지하) [9,13] (빈 칸)      [10,13] 요새 지하 감옥(지하) [11,13] 도적 요새 (최종 보스)
   2장 소금 호수 동쪽 끝 → 무역로 협곡. 몬스터·사람들의 3D 그림이 나오기 전까지는 옛 그림을 빌려 쓴다(임시). */
const C3_TOWN = 'c3town';
// the chapter blocks: 2장 keeps the four columns it uses, 3장 starts right after it
try { const b2 = WORLD.chapters.find(c => c.n === 2), b3 = WORLD.chapters.find(c => c.n === 3); b2.block = [4, 10, 4, 8]; b3.block = [8, 10, 10, 8]; b3.name = '3장 · 본능의 도시'; } catch (_) { }

Object.assign(C1_GATES.c2salt, { E: [125.4, 64, 'c3pass', 'T'] });
const W_ = 2.6, E_ = 125.4;
Object.assign(C1_GATES, {
  c3pass: { T: [W_, 64, 'c2salt', 'E'], E: [E_, 64, 'c3slum', 'T'], A: [64, W_, 'c3d1', 'S'], S: [64, E_, 'c3marsh', 'T'] },
  c3slum: { T: [W_, 64, 'c3pass', 'E'], E: [E_, 64, 'c3town', 'T'], N: [64, W_, 'c3quarry', 'T'], S: [64, E_, 'c3d3', 'T'] },
  c3town: { T: [W_, 64, 'c3slum', 'E'], E: [E_, 64, 'c3farm', 'T'], S: [64, E_, 'c3d4', 'T'] },
  c3quarry: { T: [64, E_, 'c3slum', 'N'], W: [W_, 64, 'c3d1', 'T'], E: [E_, 64, 'c3d2', 'T'] },
  c3forest: { T: [W_, 64, 'c3d2', 'E'], S: [64, E_, 'c3farm', 'N'] },
  c3farm: { T: [W_, 64, 'c3town', 'E'], N: [64, W_, 'c3forest', 'S'], S: [64, E_, 'c3hill', 'T'] },
  c3marsh: { T: [64, W_, 'c3pass', 'S'], E: [E_, 64, 'c3d3', 'W'], S: [64, E_, 'c3d5', 'T'] },
  c3hill: { T: [64, W_, 'c3farm', 'S'], S: [64, E_, 'c3fort', 'T'] },
  c3fort: { T: [64, W_, 'c3hill', 'S'], W: [W_, 64, 'c3d6', 'E'] },
  c3d1: { T: [E_, 64, 'c3quarry', 'W'], S: [64, E_, 'c3pass', 'A'] },
  c3d2: { T: [W_, 64, 'c3quarry', 'E'], E: [E_, 64, 'c3forest', 'T'] },
  c3d3: { T: [64, W_, 'c3slum', 'S'], W: [W_, 64, 'c3marsh', 'E'], E: [E_, 64, 'c3d4', 'W'] },
  c3d4: { T: [64, W_, 'c3town', 'S'], W: [W_, 64, 'c3d3', 'E'] },
  c3d5: { T: [64, W_, 'c3marsh', 'S'], E: [E_, 64, 'c3d6', 'T'] },
  c3d6: { T: [W_, 64, 'c3d5', 'E'], E: [E_, 64, 'c3fort', 'W'] }
});
const C3_IDS = ['c3town', 'c3pass', 'c3slum', 'c3quarry', 'c3forest', 'c3farm', 'c3marsh', 'c3hill', 'c3fort', 'c3d1', 'c3d2', 'c3d3', 'c3d4', 'c3d5', 'c3d6'];
for (const k of C3_IDS) C1_SIZE[k] = 128;

// ground: dry grassland and red earth east of the desert, a paved city, a reed marsh, dark wet caves
const C3_DRY = { 0: 'tex_g_path', 1: 'tex_d_path', 4: 'tex_crag', 9: 'tex_g_dirt' };
const C3_GRN = { 0: 'tex_g_grass', 1: 'tex_g_path', 4: 'tex_crag', 9: 'tex_g_dirt' };
const C3_MAR = { 0: 'tex_swamp', 1: 'tex_g_path', 3: 'tex_mistgrass', 4: 'tex_crag', 9: 'tex_g_dirt' };
const C3_CITY = { 0: 'tex_pave', 1: 'tex_g_cobble', 4: 'tex_crag', 9: 'tex_cobble' };
const C3_CAVE = { 0: 'tex_g_dirt', 1: 'tex_g_path', 3: 'tex_mistgrass', 4: 'tex_cliff', 9: 'tex_dirt' };
const C3_CTINT = { 0: '#5a4a3c', 1: '#4e4034', 9: '#463a2e', 4: '#120c08', 3: '#2a3a30' };
C1_THEME.savanna = { edge: [[.3, 'prop_rocks'], [.25, 'prop_rocks2'], [.2, 'prop_deadtree'], [.15, 'prop_deadtree3'], [.1, 'prop_cairn']], deep: 0, edgeP: .5 };
C1_THEME.marsh = { edge: [[.4, 'prop_reeds'], [.25, 'prop_deadtree2'], [.2, 'prop_deadtree'], [.15, 'prop_rocks2']], deep: 0, edgeP: .55 };
/* 3D 지형 시험 (무역로 협곡): 3D 모델을 게임과 같은 각도·조명으로 그린 바위·고사목·잔해·절벽 + 새 바닥 질감 */
const C3_ART3 = __C3ART3__;
setTimeout(function () { for (const k in C3_ART3) { const [w, h] = C3_ART3[k]; ART_MAN[k] = [w, h]; const img = new Image();
  img.onload = () => { SPR[k] = { img, w: w / 2, h: h / 2 }; if (k.startsWith('tex')) groundDirty = performance.now() + 250; };
  img.src = 'art/' + k + (k.startsWith('tex') ? '.jpg' : '.webp'); } }, 0);
C1_THEME.canyon3d = { edge: [[.12, 'prop3_rockA'], [.12, 'prop3_rockA_b'], [.23, 'prop3_rockB'], [.23, 'prop3_rockB_b'], [.08, 'prop3_deadA'], [.06, 'prop3_deadA_b'], [.06, 'prop3_deadB'], [.05, 'prop3_deadB_b'], [.03, 'prop3_cairn'], [.02, 'prop3_cairn_b']],
  far: [[.26, 'prop3_cliffA'], [.22, 'prop3_cliffA_b'], [.18, 'prop3_cliffB'], [.16, 'prop3_cliffB_b'], [.04, 'prop3_cliffC'], [.03, 'prop3_cliffC_b'], [.06, 'prop3_deadA'], [.05, 'prop3_rockB']], farD: 3, deep: 0, edgeP: .5 };
C1_THEME.city = { edge: [[.5, 'prop_rocks2'], [.3, 'prop_rocks'], [.2, 'prop_timbers']], deep: 0, edgeP: .35 };

/* ---------- 임시 몬스터 (3D 그림이 나오기 전까지 옛 몸을 빌려 쓴다 · 이름과 능력은 3장 것) ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], o); };
  mk('c3pick', 'raider', { name: '소매치기', spd: 2.3, hp: (MT.raider.hp || 60) * .7 });
  mk('c3mob', 'raider', { name: '빈민 폭도' });
  mk('c3knife', 'raider', { name: '도적 단검수' });
  mk('c3xbow', 'raider', { name: '도적 석궁수', ranged: true, range: 6, cd: 1.6, pcol: '#d8c090' });
  mk('c3axe', 'raider', { name: '도적 도끼잡이', hp: (MT.raider.hp || 60) * 1.6, spd: (MT.raider.spd || 1.6) * .8, scale: (MT.raider.scale || 1) * 1.15 });
  mk('c3whip', 'raider', { name: '노예 감독관', range: 2.2 });
  mk('c3hyena', 'wolf1', { name: '굶주린 하이에나' });
  mk('c3rat', 'dog1', { name: '하수도 큰쥐', scale: (MT.dog1.scale || 1) * .7, hp: (MT.dog1.hp || 40) * .6 });
  mk('c3beast', 'croc', { name: '짐승이 된 도적' });
  mk('c3glad', 'raider', { name: '투기장 검투사', hp: (MT.raider.hp || 60) * 1.3 });
  mk('c3beast2', 'croc', { name: '털가죽 짐승 도적' });
  mk('c3rat2', 'dog1', { name: '하수도 작은쥐', scale: (MT.dog1.scale || 1) * .5, hp: (MT.dog1.hp || 40) * .35, spd: (MT.dog1.spd || 2) * 1.15 });
  mk('c3glad2', 'raider', { name: '철퇴 검투사', hp: (MT.raider.hp || 60) * 1.45, spd: (MT.raider.spd || 1.6) * .9 });
  // the six cave masters and the bandit chief (stand-in bodies, their own names and skills)
  const lord = (id, base, o) => mk(id, base, Object.assign({ boss: true, elite: true, deadT: 2, scale: (MT[base] && MT[base].scale || 1) * 1.5 }, o));
  lord('c3mbM', 'raider', { name: '쇠사슬 감독관 고르반', hp: 90000, dmg: 230, spd: 1.2, range: 2.2, cd: 1.2, xp: 1800, r: .9, sb: 'c3mine' });
  lord('c3mbB', 'wolf1', { name: '루비에 홀린 맹수', hp: 96000, dmg: 240, spd: 1.6, range: 1.8, cd: 1.0, xp: 1900, r: 1, sb: 'c3beast', scale: (MT.wolf1.scale || 1) * 1.9 });
  lord('c3mbS', 'raider', { name: '밀수꾼 두목 네브', hp: 99000, dmg: 245, spd: 1.3, range: 1.8, cd: 1.2, xp: 2000, r: .9, sb: 'c3sewer' });
  lord('c3mbA', 'raider', { name: '투기장 챔피언 다간', hp: 105000, dmg: 260, spd: 1.3, range: 2, cd: 1.1, xp: 2100, r: 1, sb: 'c3arena', scale: (MT.raider.scale || 1) * 1.7 });
  lord('c3mbF', 'raider', { name: '장물아비 셀렉', hp: 110000, dmg: 265, spd: 1.1, range: 6, ranged: true, cd: 1.5, xp: 2200, r: .9, sb: 'c3fence', pcol: '#ffd36a' });
  lord('c3mbJ', 'raider', { name: '간수장 오르', hp: 116000, dmg: 275, spd: 1.25, range: 2, cd: 1.2, xp: 2300, r: .95, sb: 'c3jail' });
  lord('rakan', 'raider', { name: '보이지 않는 도적 두목 라칸', hp: 150000, dmg: 300, spd: 1.55, range: 1.9, cd: 1.0, xp: 6000, r: 1, sb: 'c3rakan', scale: (MT.raider.scale || 1) * 1.6, aura: '200,40,40', deadT: 2.4 });
  Object.assign(STORY_BOSS, {
    c3mine: { col: '170,150,120', fx: 'fx_dust', strike: '곡괭이를 내려라, 노예들아!', wave: '사슬이 너를 묶는다!', call: '광부들아, 저놈을 막아라!', adds: ['c3whip', 'c3mob'], lv: 28, rage: '도망치는 놈은 갱도에 묻어 버린다!' },
    c3beast: { col: '200,60,50', fx: 'fx_dust', strike: '크르르르—', wave: '(피 냄새에 미쳐 울부짖는다)', call: '(무리를 부르는 긴 울음)', adds: ['c3hyena', 'c3hyena'], lv: 30, rage: '(루비빛 눈이 더 붉게 타오른다)' },
    c3sewer: { col: '120,160,90', fx: 'fx_smoke', strike: '하수도에선 내가 법이다!', wave: '썩은 물을 뒤집어써라!', call: '쥐새끼들아, 먹어 치워라!', adds: ['c3rat', 'c3rat2'], lv: 30, rage: '물길을 막아라! 아무도 못 나간다!' },
    c3arena: { col: '230,180,90', fx: 'fx_explosion', strike: '관중이 피를 원한다!', wave: '그물을 받아라!', call: '검투사들, 나와라!', adds: ['c3glad', 'c3glad2'], lv: 31, rage: '들리느냐, 저 함성이! 이제 끝이다!' },
    c3fence: { col: '255,210,100', fx: 'fx_explosion', strike: '금화 맛 좀 봐라!', wave: '이 창고 물건엔 다 주인이 있지. 바로 나!', call: '호위병! 돈값을 해라!', adds: ['c3axe', 'c3xbow'], lv: 32, rage: '내 금화! 내 금화를 건드려?!' },
    c3jail: { col: '160,160,180', fx: 'fx_dust', strike: '감방으로 돌아가라!', wave: '쇠고랑을 채워라!', call: '간수들, 문을 열어라!', adds: ['c3knife', 'c3axe'], lv: 33, rage: '전부 굶겨 죽일 테다!' },
    c3rakan: { col: '220,40,40', fx: 'fx_dark', strike: '어디 있는지 모르겠지?', wave: '냄새가 난다… 겁먹은 냄새가!', call: '형제들, 사냥이다!', adds: ['c3knife', 'c3xbow', 'c3axe'], lv: 35, rage: '배고프면 먹고, 갖고 싶으면 빼앗는다! 그게 사는 거다!' }
  });
  try { Object.assign(BOSS_LINES, {
    c3mine: { sp1: '네 머리 위로 바위를 떨어뜨려 주마!', sp3: '사슬이 사방으로 휘몰아친다!', sp2: '광부들아, 저놈을 막아라!' },
    c3beast: { sp1: '크르르… (네가 선 자리로 몸을 날린다)', sp3: '(울부짖음이 사방으로 퍼진다)', sp2: '(무리를 부르는 긴 울음)' },
    c3sewer: { sp1: '네 발밑에 썩은 물을 터뜨려 주마!', sp3: '독한 물안개가 퍼진다, 숨을 참아라!', sp2: '쥐새끼들아, 먹어 치워라!' },
    c3arena: { sp1: '그 자리에 삼지창을 꽂아 주마!', sp3: '관중의 함성이 땅을 울린다!', sp2: '검투사들, 나와라!' },
    c3fence: { sp1: '금화 자루를 네 머리 위로 던진다!', sp3: '금화가 사방으로 쏟아진다!', sp2: '호위병! 돈값을 해라!' },
    c3jail: { sp1: '그 자리에 쇠고랑을 내리친다!', sp3: '쇠사슬이 사방으로 휘감긴다!', sp2: '간수들, 문을 열어라!' },
    c3rakan: { sp1: '어디를 보느냐, 네 바로 옆이다!', sp3: '그림자가 사방에서 덮친다!', sp2: '형제들, 사냥이다!' }
  }); } catch (_) { }
})();

/* ---------- 3장 사람형 10종 그림 (Ludo 3D 시트 · 무기는 따로 만들어 손에 쥐여 줌) ---------- */
const C3_MAN = __C3MAN__;
Object.assign(SK_SPR, { tp: 1, tm: 1, tk: 1, tx: 1, ta: 1, tw: 1, tb: 1, tc: 1, tg: 1, th: 1, ty: 1, tr: 1, tq: 1, qg: 1, qb: 1, qs: 1, qa: 1, qf: 1, qj: 1, qk: 1 });
setTimeout(() => { Object.assign(A8_MAN, C3_MAN); for (const k in C3_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d) return; d.spr = spr; delete d.tint; Object.assign(d, o); };
  look('c3pick', 'tp', { scale: 1.4, h: 116, r: .52 });
  look('c3mob', 'tm', { scale: 1.4, h: 118, r: .55 });
  look('c3knife', 'tk', { scale: 1.4, h: 118, r: .55 });
  look('c3xbow', 'tx', { scale: 1.4, h: 118, r: .55 });
  look('c3axe', 'ta', { scale: 1.4, h: 132, r: .66 });
  look('c3whip', 'tw', { scale: 1.4, h: 130, r: .62 });
  look('c3beast', 'tb', { scale: 1.4, h: 122, r: .58 });
  look('c3beast2', 'tc', { scale: 1.4, h: 122, r: .58 });
  look('c3glad', 'tg', { scale: 1.4, h: 126, r: .6 });
  look('c3glad2', 'th', { scale: 1.4, h: 128, r: .62 });
  // 네 발 짐승 3종 (3D 모델 정지 그림 → 움직임 생성)
  look('c3hyena', 'ty', { scale: 1.2, h: 58, r: .5 });
  look('c3rat', 'tr', { scale: 1.15, h: 42, r: .45 });
  look('c3rat2', 'tq', { scale: 1.05, h: 30, r: .36 });
  // 3장 보스 7종 (각자 새 몸 · 무기는 따로 만들어 손에 쥐여 줌 · 공격 두 가지가 번갈아 나온다)
  look('c3mbM', 'qg', { scale: 1.9, h: 172 });   // 쇠사슬 감독관 고르반 · 곡괭이
  look('c3mbB', 'qb', { scale: 2.1, h: 124 });   // 루비에 홀린 맹수 · 네 발 늑대
  look('c3mbS', 'qs', { scale: 1.7, h: 155 });   // 밀수꾼 두목 네브 · 휜 쌍검
  look('c3mbA', 'qa', { scale: 1.9, h: 172 });   // 투기장 챔피언 다간 · 넓은 장검
  look('c3mbF', 'qf', { scale: 1.75, h: 158 });   // 장물아비 셀렉 · 금 지팡이
  look('c3mbJ', 'qj', { scale: 1.8, h: 164 });   // 간수장 오르 · 쇠 철퇴
  look('rakan', 'qk', { scale: 1.85, h: 168 });   // 보이지 않는 도적 두목 라칸 · 검은 쌍단검
})();
Object.assign(C1X_LORD, {
  c3d1: { type: 'c3mbM', x: 64, y: 60, lv: 29, q: 'c3mom' },
  c3d2: { type: 'c3mbB', x: 66, y: 62, lv: 31, q: 'c3gorm' },
  c3d3: { type: 'c3mbS', x: 64, y: 66, lv: 30 },
  c3d4: { type: 'c3mbA', x: 64, y: 64, lv: 32, q: 'c3glad' },
  c3d5: { type: 'c3mbF', x: 62, y: 64, lv: 33, q: 'c3toby' },
  c3d6: { type: 'c3mbJ', x: 64, y: 62, lv: 34 }
});

/* ---------- 지하 하수도: 곧은 물길이 격자로 놓이고, 양옆에 좁은 둑길, 군데군데 다리 ---------- */
DG_STYLE.sewer = function (e) {
  const { R, rooms, key, rect, pool, walk, paths, lord } = e;
  const unpool = (x0, y0, x1, y1) => { for (let y = Math.floor(Math.min(y0, y1)); y <= Math.max(y0, y1); y++) for (let x = Math.floor(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) if (e.inb(x, y)) { pool[y * N + x] = 0; walk[y * N + x] = 1; } };
  const ys = [22, 46, 70, 94, 110], xs = [20, 48, 80, 108];
  for (const y of ys) { rect(10, y - 3, 118, y + 3); rect(10, y - .6, 118, y + .6, pool); paths.push([[12, y - 2], [116, y - 2]]);
    for (let x = 16; x < 116; x += 14 + Math.floor(R() * 8)) unpool(x, y - 1, x + 1, y + 1); }
  for (const x of xs) { rect(x - 3, 10, x + 3, 118); rect(x - .6, 10, x + .6, 118, pool); paths.push([[x - 2, 12], [x - 2, 116]]);
    for (let y = 16; y < 116; y += 14 + Math.floor(R() * 8)) unpool(x - 1, y, x + 1, y + 1); }
  for (const y of ys) for (const x of xs) unpool(x - 2, y - 2, x + 2, y + 2);   // the crossings are dry landings
  for (const k of key) { const r = k.kind === 'gate' ? 3 : k.kind === 'lord' ? 8 : 6; rect(k.x - r, k.y - r, k.x + r, k.y + r); unpool(k.x - r + 1, k.y - r + 1, k.x + r - 1, k.y + r - 1); rooms.push({ x: k.x, y: k.y, r, kind: k.kind, w: r, h: r }); }
  for (let n = 0; n < 8; n++) { const x = xs[Math.floor(R() * xs.length)] + (R() < .5 ? -9 : 9), y = ys[Math.floor(R() * ys.length)] + (R() < .5 ? -8 : 8); rect(x - 4, y - 3, x + 4, y + 3); unpool(x - 3, y - 2, x + 3, y + 2); rooms.push({ x, y, r: 3, kind: 'room', w: 4, h: 3 }); }
  e.lamps = rooms.filter(o => o.kind === 'room').map(o => ({ x: o.x - o.w + 1, y: o.y - o.h + 1 }));
  e.decor = ({ R, put }) => { for (const o of rooms) if (o.kind === 'room') for (let k = 0; k < 3; k++) put(['prop_timbers', 'prop_logs', 'prop_wreck', 'prop_cart_broken'][Math.floor(R() * 4)], o.x + (R() - .5) * o.w * 1.6, o.y + (R() - .5) * o.h * 1.6, 1, 1, 1, { flip: R() < .5 }); };
};

/* ---------- 카르세드: 성문 셋, 가운데 분수 광장, 북쪽 부자 구역, 동쪽 노예 시장과 큰 시장, 서쪽 세공사 거리와 경비대 ---------- */
function genC3Town() {
  c1Web({ seed: 9905, theme: 'city', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .35, lake: 2, gap: 19, blob: [6.5, 9.5], corr: [3.8, 4.8], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'T',
    spots: [{ id: 'fount', name: '분수 광장', x: 64, y: 62, r: 12, t: 0 }, { id: 'rich', name: '부자 구역', x: 64, y: 28, r: 9, t: 0 },
      { id: 'slave', name: '노예 시장', x: 96, y: 40, r: 8, t: 9 }, { id: 'market', name: '큰 시장', x: 96, y: 86, r: 8, t: 0 },
      { id: 'smith', name: '세공사 거리', x: 32, y: 40, r: 7, t: 0 }, { id: 'guard', name: '경비대 막사', x: 32, y: 88, r: 7, t: 0 }, { id: 'arena', name: '투기장 입구', x: 64, y: 104, r: 6, t: 9 }],
    mons: [[]],
    decor: ({ R, put }) => {
      const near = (k, x, y, w, d, o) => { for (let r = 0; r <= 8; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU; if (put(k, x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), w, d, 1, o)) return true; } return false; };
      put('prop_fountain', 62, 56, 3, 3, 1, { sc: 1.2 });
      for (const [x, y] of [[55, 54], [71, 54], [55, 70], [71, 70]]) put('prop_shrine', x, y, 1, 1, 1, { flip: x > 64 });
      // 부자 구역: big houses behind the square to the north
      near('bld_mansion', 54, 20, 4, 4); near('bld_bank', 70, 20, 4, 4); near('bld_temple', 62, 14, 4, 4); near('prop_guildhall', 78, 28, 3, 3, { flip: true });
      // 노예 시장: cages around a wooden block
      near('prop_scaffold', 95, 37, 2, 2); for (const [x, y] of [[90, 34], [101, 34], [90, 45], [101, 45], [96, 47]]) near('prop_hiderack', x, y, 1, 1, { flip: x > 96 });
      near('prop_tent', 104, 40, 2, 2, { flip: true });
      // 큰 시장: stalls in rows, an inn and a shop at the side
      for (let k = 0; k < 8; k++) near(k % 2 ? 'prop_stall_a' : 'prop_stall_b', 88 + (k % 4) * 5, 82 + Math.floor(k / 4) * 7, 2, 2, { flip: k % 3 === 0 });
      near('bld_u_inn', 108, 92, 4, 4, { flip: true }); near('bld_shop', 84, 96, 3, 3);
      // 세공사 거리: the workshop (하이람) and the smithies
      near('bld_magic', 26, 34, 3, 3); near('bld_smithy', 38, 32, 3, 3, { flip: true }); near('bld_shop', 24, 46, 3, 3);
      // 경비대 막사 and a watchtower at each gate
      near('bld_knights', 26, 92, 4, 4); for (const [x, y] of [[8, 56], [8, 70], [118, 56], [118, 70], [56, 118], [70, 118]]) near('bld_watchtower_w', x, y, 2, 2, { flip: x > 64 });
    } });
  c3CityBlocks();
}
// the blocked ground outside the streets becomes rows of roofs (houses on rock, not trees): a walled city, not a wood
function c3CityBlocks() {
  const H = ['bld_house_a', 'bld_house_b', 'bld_house_c', 'bld_house_d', 'bld_l_house', 'bld_bakery', 'bld_house_d'], R = mulberry32(9906);
  const taken = new Uint8Array(N * N);
  const EDGE = { prop_rocks: 1, prop_rocks2: 1, prop_timbers: 1 };
  for (const o of statics) if ((o.k === 'prop' && !EDGE[o.spr]) || o.k === 'tree') { const x = Math.floor(o.x), y = Math.floor(o.y); for (let yy = y; yy < y + (o.d || 1); yy++) for (let xx = x; xx < x + (o.w || 1); xx++) if (xx >= 0 && yy >= 0 && xx < N && yy < N) taken[yy * N + xx] = 1; }
  for (let y = 2; y < N - 4; y += 3) for (let x = 2; x < N - 4; x += 3) {
    let ok = true, nearWalk = false;
    for (let yy = y - 1; yy < y + 4 && ok; yy++) for (let xx = x - 1; xx < x + 4; xx++) { const j = yy * N + xx; if (!block[j] || tile[j] === 1) { if (yy >= y && yy < y + 3 && xx >= x && xx < x + 3) ok = false; nearWalk = true; } if (taken[j]) ok = false; }
    if (!ok || !nearWalk) continue;
    for (let i = statics.length - 1; i >= 0; i--) { const o = statics[i]; if (o.k === 'prop' && EDGE[o.spr] && o.x >= x && o.x < x + 3 && o.y >= y && o.y < y + 3) statics.splice(i, 1); }
    statics.push({ k: 'prop', spr: H[Math.floor(R() * H.length)], x, y, w: 3, d: 3, flip: R() < .5 });
    for (let yy = y; yy < y + 3; yy++) for (let xx = x; xx < x + 3; xx++) taken[yy * N + xx] = 1;
  }
}

/* ---------- 필드 ---------- */
const C3W = (o) => c1Web(Object.assign({ walkTile: 0, base: 0, alt: 9, dirt: .55, lake: 2, gap: 15, blob: [5, 8.5], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0] }, o));
function genC3Pass() {   // 무역로 협곡: 붉은 바위 사이로 난 교역로, 습격당한 마차 행렬
  C3W({ seed: 9911, theme: 'canyon3d', gap: 14, blob: [4.5, 7.5], corr: [3, 4], lv: [25, 27],
    mons: [['c3knife', 'c3hyena'], ['c3knife', 'c3xbow'], ['c3knife', 'c3xbow', 'c3axe']],
    spots: [{ id: 'wreck', name: '습격당한 마차 행렬', x: 66, y: 60, r: 9, t: 9 }, { id: 'look', name: '도적들의 매복 바위', x: 92, y: 30, r: 6, t: 9, pack: 1 }, { id: 'well', name: '대상의 우물', x: 30, y: 96, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { [[60, 56, 'prop3_wreck'], [64, 58, 'prop3_cart_b'], [69, 61, 'prop3_wreck_b'], [72, 64, 'prop3_cart_b']].forEach(([x, y, k]) => put(k, x, y, 1, 1, 1, { flip: R() < .5 })); put('bld_well', 30, 94, 1, 1, 1); put('prop3_campruin', 90, 28, 2, 1, 1); } });
}
function genC3Slum() {   // 성벽 밖 빈민촌: 판잣집과 쓰레기 더미, 서로 빼앗는 사람들
  C3W({ seed: 9922, theme: 'slum3d', dirt: .7, gap: 13, blob: [5, 8], lv: [25, 27],
    mons: [['c3pick', 'c3mob', 'c3rat2'], ['c3mob', 'c3pick', 'c3rat'], ['c3mob', 'c3knife', 'c3pick']],
    spots: [{ id: 'shacks', name: '판잣집 골목', x: 64, y: 64, r: 10, t: 9 }, { id: 'dump', name: '쓰레기 언덕', x: 30, y: 30, r: 6, t: 9, pack: 1 }, { id: 'grate', name: '하수도 철창', x: 64, y: 108, r: 5, t: 9 }],
    decor: ({ R, put }) => { for (let k = 0; k < 14; k++) put(['bld_blind', 'prop_tent', 'prop_campruin', 'bld_ruin'][k % 4], 50 + (R() - .5) * 34, 52 + (R() - .5) * 30, k % 4 === 3 ? 3 : 2, k % 4 === 3 ? 3 : 2, 1, { flip: R() < .5 });
      for (let k = 0; k < 6; k++) put(k % 2 ? 'prop3_junkA' : 'prop3_junkA_b', 28 + (R() - .5) * 8, 28 + (R() - .5) * 8, 1, 1, 1, { flip: R() < .5 }); } });
}
function genC3Quarry() {   // 버려진 채석장: 깎인 절벽 계단, 연마석
  C3W({ seed: 9933, theme: 'quarry3d', dirt: .45, gap: 15, blob: [5.5, 9], lv: [26, 28], root: 'T',
    mons: [['c3hyena', 'c3mob'], ['c3whip', 'c3mob'], ['c3whip', 'c3axe', 'c3hyena']],
    spots: [{ id: 'pit', name: '깊은 채석 구덩이', x: 64, y: 54, r: 10, t: 9 }, { id: 'stone', name: '연마석 더미', x: 96, y: 92, r: 6, t: 9, pack: 1 }, { id: 'crane', name: '부서진 기중기', x: 30, y: 30, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 8; k++) put(k % 2 ? 'prop3_blocksA' : 'prop3_blocksA_b', 64 + (R() - .5) * 18, 54 + (R() - .5) * 14, 1, 1, 1, { flip: R() < .5 });
      put('prop_scaffold', 29, 28, 2, 2, 1); put('prop_orecart', 33, 31, 1, 1, 1); for (const [x, y] of [[94, 90], [98, 92], [96, 95]]) put('prop3_blocksA', x, y, 1, 1, 1, { flip: x > 95 }); } });
}
function genC3Forest() {   // 사냥꾼의 숲: 덫과 사냥 천막, 짐승 뼈 기름
  C3W({ seed: 9944, theme: 'forest', dirt: .5, gap: 15, blob: [5, 8], lv: [27, 29], wither: [0, .1],
    mons: [['c3hyena'], ['c3hyena', 'c3beast'], ['c3beast', 'c3beast2', 'c3hyena']],
    spots: [{ id: 'camp', name: '사냥꾼들의 천막', x: 60, y: 60, r: 8, t: 9 }, { id: 'traps', name: '덫이 놓인 짐승길', x: 98, y: 34, r: 6, t: 9, pack: 1 }, { id: 'bones', name: '짐승 뼈 무더기', x: 30, y: 98, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('prop_tent', 58, 57, 2, 2, 1); put('prop_hiderack', 63, 58, 1, 1, 1); put('prop_trophy', 60, 63, 1, 1, 1); for (let k = 0; k < 5; k++) put(k % 2 ? 'prop_trophy' : 'prop3_bonesA', 30 + (R() - .5) * 8, 98 + (R() - .5) * 8, 1, 1, 1, { flip: R() < .5 }); } });
}
function genC3Farm() {   // 노예 농장: 목화밭, 감시탑, 채찍 든 감독관
  C3W({ seed: 9955, theme: 'farm', dirt: .45, gap: 16, blob: [6, 9], lv: [28, 30], fields: 6,
    mons: [['c3whip', 'c3mob'], ['c3whip', 'c3knife'], ['c3whip', 'c3axe', 'c3xbow']],
    spots: [{ id: 'cotton', name: '목화밭', x: 64, y: 64, r: 11, t: 9 }, { id: 'tower', name: '감시탑', x: 98, y: 32, r: 6, t: 9, pack: 1 }, { id: 'hut', name: '노예 움막', x: 30, y: 96, r: 7, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (const [x, y] of [[58, 58], [62, 58], [66, 58], [58, 62], [66, 62]]) put('prop_crops', x, y, 2, 2, 1); put('bld_watchtower_w', 97, 29, 2, 2, 1);
      for (let k = 0; k < 5; k++) put(k % 2 ? 'bld_blind' : 'prop_tent', 26 + k * 3, 94 + (k % 2) * 3, 2, 2, 1, { flip: k % 2 === 0 }); } });
}
function genC3Marsh() {   // 갈대 늪: 하수도 물이 흘러드는 늪, 갈대숲 매복
  C3W({ seed: 9966, theme: 'marsh', dirt: .4, lake: .6, gap: 14, blob: [5, 8], lv: [28, 30],
    mons: [['c3rat', 'c3beast2'], ['c3beast', 'c3knife'], ['c3beast2', 'c3xbow', 'c3knife']],
    spots: [{ id: 'outfall', name: '하수도 물길 어귀', x: 104, y: 64, r: 7, t: 9 }, { id: 'reeds', name: '갈대숲', x: 50, y: 52, r: 9, t: 9 }, { id: 'boat', name: '가라앉은 밀수선', x: 36, y: 100, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 12; k++) put(k % 2 ? 'prop3_reedA' : 'prop3_reedA_b', 50 + (R() - .5) * 18, 52 + (R() - .5) * 16, 1, 1, 0, { flip: R() < .5 }); put('prop_boat', 35, 98, 1, 1, 1); put('prop_wreck', 38, 101, 1, 1, 1); } });
}
function genC3Hill() {   // 도적 망루 언덕: 바위 언덕 위 망루와 봉화대
  C3W({ seed: 9977, theme: 'savanna', dirt: .5, gap: 14, blob: [5, 8], lv: [30, 32],
    mons: [['c3knife', 'c3xbow'], ['c3xbow', 'c3axe', 'c3knife'], ['c3axe', 'c3xbow', 'c3knife']],
    spots: [{ id: 'beacon', name: '봉화대', x: 64, y: 56, r: 8, t: 9 }, { id: 'tower1', name: '서쪽 망루', x: 28, y: 40, r: 6, t: 9, pack: 1 }, { id: 'tower2', name: '동쪽 망루', x: 100, y: 88, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('bld_watchtower_w', 27, 37, 2, 2, 1); put('bld_watchtower_w', 99, 85, 2, 2, 1, { flip: true }); put('prop_campruin', 63, 53, 2, 1, 1); for (let k = 0; k < 4; k++) put('prop_tent', 56 + k * 4, 60, 2, 2, 1, { flip: k % 2 === 0 }); } });
}
function genC3Fort() {   // 도적 요새: 협곡을 막은 목책 요새, 가장 안쪽에 두목의 자리
  C3W({ seed: 9988, theme: 'fort3d', dirt: .55, gap: 14, blob: [5, 8], lv: [33, 35],
    boss: { x: 64, y: 100 },
    mons: [['c3knife', 'c3xbow', 'c3axe'], ['c3axe', 'c3xbow', 'c3beast'], ['c3axe', 'c3beast', 'c3xbow', 'c3knife']],
    spots: [{ id: 'gate', name: '목책 정문', x: 64, y: 24, r: 7, t: 9 }, { id: 'yard', name: '약탈품 마당', x: 40, y: 64, r: 7, t: 9, pack: 1 }, { id: 'den', name: '두목의 자리', x: 64, y: 100, r: 10, t: 9 }],
    decor: ({ R, put }) => { for (const [x, y] of [[56, 22], [72, 22]]) put('bld_watchtower_w', x, y, 2, 2, 1, { flip: x > 64 }); for (let k = 0; k < 8; k++) put(['prop3_junkA', 'prop_cart_broken', 'prop3_junkA_b'][k % 3], 40 + (R() - .5) * 12, 64 + (R() - .5) * 12, 1, 1, 1, { flip: R() < .5 });
      put('prop_throne', 63, 104, 2, 2, 1); for (let k = 0; k < 4; k++) put('prop_trophy', 58 + k * 4, 107, 1, 1, 1, { flip: k % 2 === 0 }); } });
}

const C3Z = {
  c3town: { name: '카르세드', town: '카르세드', big: true, size: 128, bg: 'tex_pave', tex: C3_CITY, tint: { 4: '#3a3028' }, gen: genC3Town, safe: { x: 64, y: 62, r: 34 }, spawn: { x: 64, y: 66 }, peaceful: true, ch1: 1, ch2: 1 },
  c3pass: { name: '무역로 협곡', town: '무역로 협곡', big: true, size: 128, bg: 'tex3_ground', tex: { 0: 'tex3_ground', 1: 'tex3_road', 4: 'tex_crag', 9: 'tex3_dirt' }, tint: { 4: '#5a3826' }, gen: genC3Pass, ch1: 1, ch2: 1 },
  c3slum: { name: '성벽 밖 빈민촌', town: '성벽 밖 빈민촌', big: true, size: 128, bg: 'tex_g_path', tex: C3_DRY, tint: { 4: '#4a3a2c' }, gen: genC3Slum, ch1: 1, ch2: 1 },
  c3quarry: { name: '버려진 채석장', town: '버려진 채석장', big: true, size: 128, bg: 'tex_g_path', tex: Object.assign({}, C3_DRY, { 0: 'tex_d_path' }), tint: { 4: '#5c4a3a' }, gen: genC3Quarry, ch1: 1, ch2: 1 },
  c3forest: { name: '사냥꾼의 숲', town: '사냥꾼의 숲', big: true, size: 128, bg: 'tex_g_grass', tex: C3_GRN, gen: genC3Forest, ch1: 1, ch2: 1 },
  c3farm: { name: '노예 농장', town: '노예 농장', big: true, size: 128, bg: 'tex_g_grass', tex: C3_GRN, gen: genC3Farm, ch1: 1, ch2: 1 },
  c3marsh: { name: '갈대 늪', town: '갈대 늪', big: true, size: 128, bg: 'tex_swamp', tex: C3_MAR, gen: genC3Marsh, ch1: 1, ch2: 1 },
  c3hill: { name: '도적 망루 언덕', town: '도적 망루 언덕', big: true, size: 128, bg: 'tex_g_path', tex: C3_DRY, tint: { 4: '#5a3826' }, gen: genC3Hill, ch1: 1, ch2: 1 },
  c3fort: { name: '도적 요새', town: '도적 요새', big: true, size: 128, bg: 'tex_g_path', tex: C3_DRY, tint: { 4: '#4a2e20' }, gen: genC3Fort,
    boss: { type: 'rakan', x: 64, y: 100, lvl: 35 }, bossAt: 11, stone: 'ruby', down: '보이지 않던 도적 두목 라칸이 쓰러졌습니다. 붉은 보석이 그의 가슴에서 굴러떨어집니다!', ch1: 1, ch2: 1 },
  c3d1: { name: '노예 광산', town: '노예 광산', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9811 + 200, style: 'trench', lv: [27, 29], floor: 9, mons: [['c3mob', 'c3whip'], ['c3whip', 'c3mob', 'c3rat'], ['c3whip', 'c3axe', 'c3mob']],
      edge: [[.45, 'prop_timbers'], [.3, 'prop_rocks2'], [.25, 'prop_orepile']], edgeP: .4,
      spots: [{ id: 'shaft', name: '노예들이 묶인 큰 갱도', x: 64, y: 60, r: 7, t: 9, pack: 1 }, { id: 'rails', name: '광차 길', x: 30, y: 90, r: 6, t: 9, pack: 1 }],
      decor: ({ put }) => { put('prop_orecart', 60, 58, 1, 1, 1); put('prop_orepile', 68, 58, 1, 1, 1); put('prop_rail', 30, 88, 1, 1, 0); put('prop_rail_end', 33, 90, 1, 1, 1); } }) },
  c3d2: { name: '짐승 굴', town: '짐승 굴', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9822 + 200, style: 'roots', lv: [29, 31], floor: 9, mons: [['c3hyena'], ['c3hyena', 'c3beast2'], ['c3beast', 'c3beast2', 'c3hyena']],
      edge: [[.5, 'prop_rocks2'], [.3, 'prop_deadtree3'], [.2, 'prop_trophy']], edgeP: .4,
      spots: [{ id: 'nest', name: '뼈 더미 굴방', x: 66, y: 62, r: 7, t: 9, pack: 1 }] }) },
  c3d3: { name: '도시 하수도', town: '도시 하수도', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9833 + 200, style: 'sewer', lv: [28, 30], floor: 9, mons: [['c3rat', 'c3rat2', 'c3pick'], ['c3rat', 'c3knife', 'c3rat2'], ['c3knife', 'c3xbow', 'c3rat']],
      edge: [[.5, 'prop_rocks2'], [.3, 'prop_timbers'], [.2, 'prop_rocks']], edgeP: .35,
      spots: [{ id: 'cistern', name: '밀수꾼의 저수 칸', x: 64, y: 66, r: 8, t: 9 }] }) },
  c3d4: { name: '지하 투기장', town: '지하 투기장', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9844 + 200, style: 'rings', lv: [30, 32], floor: 9, mons: [['c3glad', 'c3knife'], ['c3glad2', 'c3hyena'], ['c3glad', 'c3glad2', 'c3axe']],
      edge: [[.5, 'prop_rocks2'], [.3, 'prop_trophy'], [.2, 'prop_timbers']], edgeP: .35,
      spots: [{ id: 'pit', name: '피에 젖은 모래판', x: 64, y: 64, r: 9, t: 9 }] }) },
  c3d5: { name: '도적 비밀 창고', town: '도적 비밀 창고', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9855 + 200, style: 'maze', lv: [31, 33], floor: 9, mons: [['c3knife', 'c3pick'], ['c3knife', 'c3xbow', 'c3axe'], ['c3axe', 'c3xbow', 'c3knife']],
      edge: [[.4, 'prop_timbers'], [.3, 'prop_cart_broken'], [.3, 'prop_logs']], edgeP: .4,
      spots: [{ id: 'loot', name: '빼앗은 물건이 쌓인 방', x: 62, y: 64, r: 7, t: 9, pack: 1 }] }) },
  c3d6: { name: '요새 지하 감옥', town: '요새 지하 감옥', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C3_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 9866 + 200, style: 'procession', lv: [32, 34], floor: 9, mons: [['c3knife', 'c3whip'], ['c3axe', 'c3knife', 'c3whip'], ['c3axe', 'c3xbow', 'c3beast']],
      edge: [[.5, 'prop_rocks2'], [.3, 'prop_hiderack'], [.2, 'prop_timbers']], edgeP: .4,
      spots: [{ id: 'cells', name: '붙잡힌 상인들의 감방', x: 64, y: 62, r: 7, t: 9, pack: 1 }] }) }
};
for (const [id, z] of Object.entries(C3Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } if (!z.spawn) z.spawn = { x: 64, y: 62 }; ZONES[id] = z; }
try { Object.assign(WORLD.zones, { c3d1: [8, 10], c3quarry: [9, 10], c3d2: [10, 10], c3forest: [11, 10], c3pass: [8, 11], c3slum: [9, 11], c3town: [10, 11], c3farm: [11, 11],
  c3marsh: [8, 12], c3d3: [9, 12], c3d4: [10, 12], c3hill: [11, 12], c3d5: [8, 13], c3d6: [10, 13], c3fort: [11, 13] }); WORLD.towns.c3town = 1; } catch (_) { }
try { const B = {}; for (const k of C3_IDS) B[k] = k === 'c3town' ? 'c3town' : C3Z[k].cave ? 'c3cave' : 'c3field'; B.c3fort = 'c3field'; Object.assign(BGM_ZONE, B); } catch (_) { }

/* =====================================================================================================
   3장 이야기 (제9~12단계, 2026-12-15) · 카르세드 사람들 · 의뢰 네 가지
   흐름: 오르나(호박 속 낯선 무늬) → 무역로 협곡 → 세공사 하이람에게 호박을 맡김 → 채석장 연마석 · 사냥꾼의 숲 뼈 기름
        → 공방이 털리고 호박을 도둑맞음 → 부자 아벨 → 빈민촌 하수도 철창 · 갈대 늪 밀수선 · 망루 언덕 봉화대 → 도적 요새, 라칸
        → 라칸의 마지막 말(회색 망토가 준 루비, 보이지 않는 몸, 본능대로) → 하이람(호박을 돌려받음) → 아벨이 회색 망토를 따라 떠남
        → 루비 정화 → 오르나가 3장을 닫는다
   사람들 그림은 3D 모델이 나오기 전까지 1·2장의 3D 사람을 빌려 쓴다(임시). ===================================================== */
const C3_NPC = { hiram: 'npc_gem', abel: 'npc_miro', c3mom: 'npc_c2rahel', c3gorm: 'npc_os', c3glad: 'npc_c2ethan', c3toby: 'npc_pona' };
setTimeout(() => {
  const N3 = (id, name, x, y, fx, lines, show) => { NPC_NAME[id] = name; return { id, name, spr: C3_NPC[id], x, y, reach: 1.6, fx, lines, show }; };
  npcList(C3_TOWN, [
    N3('hiram', '세공사 하이람', 33.6, 43.4, 1, () => Q.stage >= 12 ? '<p>보석은 거짓말을 못 하오. 깎은 손의 버릇이 그대로 남지. 그 일곱 개는… 한 사람의 손이오.</p>' : Q.stage === 10 && Q.c3stolen ? '<p>(붕대를 감은 손으로 깨진 진열장을 쓸어 담고 있다.) 문이 저절로 열렸소. 아무도 없었는데, 숨소리가 들렸소.</p>' : '<p>카르세드에서 보석을 읽을 줄 아는 사람은 나 하나요. 그래서 다들 나를 미워하지. 가짜를 가짜라고 말하니까.</p>'),
    N3('abel', '부자 아벨', 62.4, 31.6, -1, () => Q.stage >= 11 ? '<p>요새로 가는 길은 망루 언덕 남쪽이오. 내 사람들이 언덕 아래서 기다리고 있소.</p>' : '<p>이 도시의 부자들은 담을 높이 쌓소. 도적이 무서워서. 그리고 담 안에서 노예를 부리지. 도적이 하는 짓과 무엇이 다르오?</p>', () => !Q.c3abel),
    N3('c3mom', '광부의 어머니 데보라', 93.4, 44.4, 1, () => '<p>노예 시장엔 매일 아침 새 사람이 와요. 빚 때문에, 빵 한 덩이 때문에. …내 아들은 빵 한 덩이였어요.</p>'),
    N3('c3gorm', '사냥꾼 레겜', 91.6, 89.6, -1, () => '<p>예전엔 먹을 만큼만 잡았지. 지금은 남이 잡기 전에 다 잡아 버려. 숲이 비어 가는데도.</p>'),
    N3('c3glad', '늙은 검투사 우리아', 61.6, 100.6, 1, () => '<p>모래판 위에선 살려고 죽이고, 죽이면 박수를 받지. 저 아래 함성은 아직도 꿈에 들리오.</p>'),
    N3('c3toby', '장사꾼 아들 엘단', 58.6, 64.6, -1, () => '<p>아버지 마차가 협곡에서 털렸어요. 도적들 말고도… 지나가던 사람들이 남은 짐까지 다 가져갔대요.</p>')
  ]);
}, 0);
// the errands of 카르세드 (the cave lords already hold them: c3d1 고르반 · c3d2 맹수 · c3d4 다간 · c3d5 셀렉)
Object.assign(C1X_Q, {
  c3mom: { who: '광부의 어머니 데보라', cave: 'c3d1', item: '아들의 쇠고랑 열쇠', title: '노예 광산의 아들', hint: '무역로 협곡 북쪽 끝 → 노예 광산', gold: 900, xp: 2200,
    offer: '<p>아들은 빵 한 덩이를 훔쳤어요. 굶는 동생들 때문에요. 그 값으로 노예 광산에 팔려 갔어요.</p><p>감독관 고르반이 노예들 쇠고랑 열쇠를 꾸러미째 허리에 차고 다닌대요. 그 열쇠만 있으면… 제발요.</p>',
    wait: '<p>노예 광산은 무역로 협곡 북쪽 끝으로 내려가면 있어요. 고르반은 노예들이 묶인 큰 갱도에 있대요.</p>',
    done: '<p>(데보라가 열쇠 꾸러미를 가슴에 꼭 안는다.) 이 열쇠로 내 아들만 푸는 게 아니에요. 갱도에 묶인 사람 모두예요.</p><p>빵 한 덩이 값으로 사람을 사는 도시… 이제 그 값은 내가 갚을 거예요. 받으세요, 우리 집에 남은 전부예요.</p>' },
  c3gorm: { who: '사냥꾼 레겜', cave: 'c3d2', item: '사냥꾼 형제의 뿔피리', title: '루비에 홀린 맹수', hint: '버려진 채석장 동쪽 끝 → 짐승 굴', gold: 950, xp: 2300,
    offer: '<p>짐승 굴에 붉은 눈의 맹수가 산다네. 내 동생이 그놈을 쫓아 들어가서 돌아오지 않았어. 뿔피리 소리만 사흘 밤 들리다 그쳤지.</p><p>그놈 눈이 루비처럼 빛난다더군. 굶주려서가 아니라… 뭔가에 홀려서 사냥한다는 거야.</p>',
    wait: '<p>짐승 굴은 버려진 채석장 동쪽 끝으로 내려가면 있네. 뼈 더미 굴방이 그놈 자리야.</p>',
    done: '<p>…동생 뿔피리군. (한참 말이 없다.)</p><p>동생은 그놈을 잡으면 가죽을 비싸게 팔 수 있다고 했어. 나도 말리지 않았지. 우리 둘 다 배가 고파서 사냥한 게 아니었어. 이건 내 화살 중 제일 좋은 걸세.</p>' },
  c3glad: { who: '늙은 검투사 우리아', cave: 'c3d4', item: '자유민 증서 묶음', title: '모래판의 챔피언', hint: '카르세드 남쪽 출구 → 지하 투기장', gold: 1000, xp: 2400,
    offer: '<p>지하 투기장의 챔피언 다간은 내 제자였소. 자유민 증서를 걸고 싸워서, 이기면 풀어 주겠다는 약속에 끌려온 아이들을 죽이고 그 증서를 모으고 있소.</p><p>증서를 되찾아 오시오. 그 아이들 이름이라도 자유롭게 해 주고 싶소.</p>',
    wait: '<p>지하 투기장은 카르세드 남쪽 출구로 내려가면 있소. 피에 젖은 모래판 한가운데서 다간이 기다릴 거요.</p>',
    done: '<p>(우리아가 증서를 한 장씩 넘긴다.) 이 아이들은 자유를 얻으려고 남을 죽여야 했소. 그런 자유는 쇠사슬보다 무겁지.</p><p>다간에게 처음 칼을 쥐여 준 게 나였소. …받으시오. 내가 모래판에서 마지막으로 쓴 방패요.</p>' },
  c3toby: { who: '장사꾼 아들 엘단', cave: 'c3d5', item: '아버지의 장부', title: '털린 마차의 장부', hint: '갈대 늪 남쪽 끝 → 도적 비밀 창고', gold: 1050, xp: 2500,
    offer: '<p>아버지 장부에는 빌려준 돈이 다 적혀 있어요. 그게 없으면 빚진 사람들이 다 모른 척할 거래요. 그러면 우리 식구가 노예 시장에 가야 해요.</p><p>도적들이 장물을 갈대 늪 아래 비밀 창고에 모은대요. 장물아비 셀렉이 장부를 가져갔어요.</p>',
    wait: '<p>도적 비밀 창고는 갈대 늪 남쪽 끝으로 내려가면 있어요. 빼앗은 물건이 쌓인 방에 셀렉이 있대요.</p>',
    done: '<p>아버지 장부예요! …그런데요, 펼쳐 보니까 빚진 사람들이 다 빈민촌 사람들이에요. 빵값, 약값.</p><p>(엘단이 장부를 한참 보다가 덮는다.) 이거, 아버지랑 같이 다시 읽어 볼게요. 받아야 할 것만 적힌 장부 말고, 다른 장부도 있을 것 같아서요.</p>' }
});
{ const oi = openInteract; openInteract = function (it) {
    const s = typeof storyCur === 'function' ? storyCur() : null;
    if (it && zoneId === C3_TOWN && C1X_Q[it.id] && !(s && s.t === 'talk' && s.npc === it.id)) { if (c1xQTalk(it.id, () => { }, it)) return; }
    return oi.apply(this, arguments); }; }

setTimeout(() => {
  const T = C3_TOWN, H = C1_TOWN;
  STORY[9] = [
    { t: 'talk', npc: 'orna', zone: H, title: '길잡이 오르나에게 돌아오지 않는 마차 이야기 듣기', hint: '하울 마을 광장 · 제단 옆',
      d: `<p>가디언, 마침 잘 왔네. 땅이 메마른 만큼 아인샘의 곡식 창고도 메말랐다는구먼. 그래서 빵과 씨앗을 구하러 동쪽의 큰 도시 <b>카르세드</b>로 마차를 보냈다네. 그런데 한 대도 돌아오지 않았어. 무역로 협곡으로 가서 <b>마차를 찾아 주게</b>.</p><p>그리고 카르세드에 가거든, 한 가지 더 알아볼 것이 있네.</p><p>땅의 호박을 인장에 끼운 뒤로, 밤마다 보석 속에 낯선 무늬가 비친다고? …어디 보세.</p><p>맑아진 호박 깊은 곳에 붉은 실 같은 금이 하나 있구먼. 상처가 아니야. 누군가 일부러 새긴 표식이지. 그 회색 망토의 손일세.</p><p>나는 보석의 속을 읽지 못하네. 동쪽 사막 너머, 소금 호수를 지나면 교역 대도시 <b>카르세드</b>가 있어. 거기 하이람이라는 세공사가 보석을 읽는다더군. 가서 이 표식이 무엇인지 알아 오게.</p>`,
      ch: [{ label: '카르세드는 어떤 곳입니까?', reply: `<p>낙타 방울이 끊이지 않는 부자 도시였지. 요즘은 소문이 흉흉하네. 도적떼가 길을 막자, 도시 사람들이 서로의 것을 빼앗기 시작했다고. 사람이 사람을 사고판다는 말도 들리고.</p>` }] },
    { t: 'go', zone: 'c3pass', x: 64, y: 64, r: 10, title: '돌아오지 않는 마차를 찾아 무역로 협곡으로 가기', hint: '아인샘 → 소금 호수 → 동쪽 끝 → 무역로 협곡' },
    { t: 'read', zone: 'c3pass', x: 66, y: 60, name: '습격당한 마차 행렬', title: '습격당한 마차 행렬 살펴보기', hint: '무역로 협곡 한가운데 · 빛기둥',
      d: `<p>마차 여섯 대가 길가에 쓰러져 있다. 짐은 하나도 남지 않았다. 그런데 이상하다. 도적의 화살 자국은 앞의 두 대뿐이다.</p><p>뒤의 네 대는 상인들끼리 짐을 두고 싸운 흔적이다. 바퀴 밑에 깔린 장부 한 장 — 서로의 짐 값이 빼곡히 적혀 있다.</p><p class="lore">"도적이 먼저 빼앗았고, 그다음엔 우리가 서로 빼앗았다." — 마차 옆구리에 칼로 긁은 글씨</p><p>앞의 두 대에는 아인샘의 물동이 표식이 찍혀 있다. <b>돌아오지 않던 그 마차다.</b> 사람은 아무도 없다. 끌려간 발자국이 동쪽, 카르세드로 이어진다.</p><p>그런데 바퀴 자국 하나가 행렬을 벗어나 있다. 서남쪽, 대상의 우물 쪽이다.</p>` },
    { t: 'kill', zone: 'c3pass', n: 20, title: '협곡을 막은 도적과 하이에나 쫓아내기', hint: '무역로 협곡 어디서든' },
    { t: 'cart', mode: 'hold', zone: 'c3pass', x: 32, y: 92, title: '우물가에 숨은 아인샘의 마차 지키기', hint: '무역로 협곡 서남쪽 · 대상의 우물' },
    { t: 'talk', npc: 'hiram', zone: T, title: '카르세드의 세공사 하이람에게 호박 맡기기', hint: '무역로 협곡 동쪽 → 성벽 밖 빈민촌 동쪽 → 카르세드 · 서쪽 세공사 거리',
      d: `<p>하울의 가디언이라고? 허, 이 도시에 가디언이 올 일이 있나. 보석을 보여 주시오.</p><p>(하이람이 확대경을 눈에 대고 한참 숨을 멈춘다.) …이건 혼자 깎인 보석이 아니오. 속에 붉은 실이 있지? 짝이 있다는 표시요. 같은 손이 깎은 붉은 보석이 어딘가 있고, 이 둘은 서로를 부르고 있소.</p><p>더 깊이 읽으려면 표면을 아주 곱게 갈아야 하오. <b>버려진 채석장의 연마석</b>과 <b>사냥꾼의 숲 짐승 뼈 기름</b>이 필요하오. 그동안 보석은 내 금고에 맡기시오. 이 도시에서 가장 튼튼한 금고요.</p>`,
      ch: [{ label: '붉은 보석이라니요?', reply: `<p>루비겠지. 루비는 피와 본능의 돌이오. 짐승이 배고플 때 눈에 비치는 빛 말이오. …요즘 이 도시 사람들 눈이 꼭 그렇소.</p>` },
           { label: '믿고 맡기겠습니다', reply: `<p>믿는다는 말, 이 도시에서 오랜만에 듣는구려. 걱정 마시오. 문 세 개, 자물쇠 일곱 개요.</p>` }],
      done: () => { Q.stage = 10; Q.c3lent = 1; $('quest').dataset.sig = ''; persist(); toast('임무: 채석장의 연마석과 사냥꾼의 숲의 짐승 뼈 기름 구해 오기', 'gold'); } }
  ];
  STORY[10] = [
    { t: 'read', zone: 'c3quarry', x: 96, y: 92, name: '연마석 더미', title: '버려진 채석장에서 연마석 구하기', hint: '성벽 밖 빈민촌 북쪽 → 버려진 채석장 · 남동쪽 빛기둥',
      d: `<p>곱게 쪼갠 연마석이 쌓여 있다. 쓸 만한 것을 골라 자루에 담는다.</p><p>더미 뒤에 사람 키만 한 구덩이가 줄지어 파여 있다. 일하던 노예들이 묻힌 자리다. 돌을 캐던 손이 이제 돌 밑에 있다.</p><p class="lore">"돌 한 수레에 빵 반 덩이." — 감독관 막사 문짝의 셈표</p>` },
    { t: 'kill', zone: 'c3quarry', n: 20, title: '채석장의 감독관과 폭도 쫓아내기', hint: '버려진 채석장 어디서든' },
    { t: 'read', zone: 'c3forest', x: 30, y: 98, name: '짐승 뼈 무더기', title: '사냥꾼의 숲에서 짐승 뼈 기름 구하기', hint: '채석장 동쪽 → 짐승 굴 → 사냥꾼의 숲 · 또는 노예 농장 북쪽 · 남서쪽 빛기둥',
      d: `<p>사냥꾼들이 버리고 간 가마솥에 뼈 기름이 굳어 있다. 칼로 떠서 병에 담는다.</p><p>뼈 무더기가 지나치게 높다. 가죽만 벗기고 고기는 그대로 버린 짐승이 수십 마리다. 먹으려고 잡은 게 아니다. 남이 잡기 전에 잡은 것이다.</p>` },
    { t: 'kill', zone: 'c3forest', n: 20, title: '숲을 헤매는 굶주린 짐승들 잠재우기', hint: '사냥꾼의 숲 어디서든' },
    { t: 'talk', npc: 'hiram', zone: T, title: '하이람에게 재료 가져가기', hint: '카르세드 · 서쪽 세공사 거리',
      d: `<p>(공방 문이 부서져 있다. 하이람이 붕대 감은 손으로 깨진 진열장 앞에 주저앉아 있다.)</p><p>…미안하오. 어젯밤 도적떼가 들이닥쳤소. 문 세 개, 자물쇠 일곱 개가 다 열렸지. 그런데 문을 연 자가 보이지 않았소. 문이 저절로 열리고, 숨소리만 들렸소.</p><p>다른 건 다 두고 당신 보석만 가져갔소. 처음부터 그것만 노린 거요. 짝이 서로를 부른다고 했지… 붉은 보석을 가진 자가 호박을 찾아온 거요.</p><p>도적을 쫓는 사람은 이 도시에 딱 한 명 있소. 북쪽 부자 구역의 <b>아벨</b>이오. 부자 중에 유일하게 담을 허문 사람이지.</p>`,
      done: () => { Q.c3stolen = 1; $('quest').dataset.sig = ''; persist(); toast('호박을 도둑맞았습니다 · 부자 구역의 아벨을 찾아가세요', 'gold'); } },
    { t: 'talk', npc: 'abel', zone: T, title: '부자 구역의 아벨 만나기', hint: '카르세드 · 북쪽 부자 구역',
      d: `<p>하이람의 공방이 털렸다고? …그 보이지 않는 자로군. 사람들은 그를 <b>라칸</b>이라 부르오. 도적 두목이지.</p><p>석 달 전 라칸이 무역로를 막았소. 물건이 끊기자 값이 뛰었고, 값이 뛰자 부자들은 창고를 잠갔소. 가난한 사람들은 서로의 빵을 빼앗았고, 빚진 사람은 노예 시장에 팔렸지. 도적은 하나인데, 도시 전체가 도적이 됐소.</p><p>나도 그랬소. 내 집에도 노예가 스물이 있었지. 어느 날 그 아이들 눈을 보니… 내가 라칸과 다를 게 없더군. 다 풀어 줬소. 그 뒤로 라칸의 흔적을 쫓고 있소.</p><p>흔적은 성벽 밖 빈민촌의 하수도 철창에서 시작해, 갈대 늪을 지나 망루 언덕으로 이어지오. 그 끝에 요새가 있소.</p>`,
      ch: [{ label: '왜 노예들을 풀어 주셨습니까?', reply: `<p>내가 가진 걸 지키려고 남을 가두고 있었소. 그런데 가둔 건 나 자신이었소. 담이 높아질수록 밤에 잠을 못 잤으니까.</p>` },
           { label: '함께 라칸을 쫓겠습니다', reply: `<p>고맙소. 내 사람들이 망루 언덕 아래서 길을 지킬 거요. 그대는 흔적을 따라가 주시오.</p>` }],
      done: () => { Q.stage = 11; $('quest').dataset.sig = ''; persist(); toast('임무: 라칸의 흔적을 따라 도적 요새로', 'gold'); } }
  ];
  STORY[11] = [
    { t: 'read', zone: 'c3slum', x: 64, y: 108, name: '하수도 철창', title: '빈민촌 하수도 철창 살펴보기', hint: '카르세드 서쪽 → 성벽 밖 빈민촌 · 남쪽 빛기둥',
      d: `<p>철창 자물쇠가 안쪽에서 열려 있다. 진흙 위에 발자국이 여럿인데, 그 사이로 발자국 없이 진흙만 눌린 자리가 이어진다. 보이지 않는 발이다.</p><p>철창 틈에 하이람 공방의 확대경 끈이 걸려 있다.</p>` },
    { t: 'kill', zone: 'c3slum', n: 20, title: '빈민촌의 소매치기와 폭도 쫓아내기', hint: '성벽 밖 빈민촌 어디서든' },
    { t: 'read', zone: 'c3marsh', x: 36, y: 100, name: '가라앉은 밀수선', title: '갈대 늪의 가라앉은 밀수선 살펴보기', hint: '빈민촌 남쪽 → 도시 하수도 → 갈대 늪 · 또는 무역로 협곡 남쪽 · 남서쪽 빛기둥',
      d: `<p>반쯤 가라앉은 배 안에 상자들이 젖어 있다. 상자마다 붉은 손자국 표식 — 라칸 무리의 것이다.</p><p>선장실 탁자에 지도가 펼쳐져 있다. 망루 언덕의 봉화대 셋에 동그라미, 그 남쪽에 굵게 그린 목책.</p><p class="lore">지도 귀퉁이 — "두목은 요즘 잠을 안 잔다. 먹고 또 먹는다. 그래도 배가 고프단다."</p>` },
    { t: 'kill', zone: 'c3marsh', n: 20, title: '늪에 숨은 도적과 짐승들 쫓아내기', hint: '갈대 늪 어디서든' },
    { t: 'read', zone: 'c3hill', x: 64, y: 56, name: '봉화대의 규칙판', title: '망루 언덕 봉화대 살펴보기', hint: '카르세드 동쪽 → 노예 농장 남쪽 → 도적 망루 언덕 · 빛기둥',
      d: `<p>봉화대 기둥에 커다란 나무판이 박혀 있다. 붉은 칠로 쓴 도적들의 규칙.</p><p class="lore">"하나, 배고프면 먹는다. 둘, 갖고 싶으면 빼앗는다. 셋, 막는 자는 짐승이다."</p><p>그 아래 누군가 작게 덧붙였다. 글씨가 떨린다.</p><p class="lore">"넷, 아무리 먹어도 배가 고프다. 왜일까."</p>` },
    { t: 'kill', zone: 'c3hill', n: 25, title: '망루를 지키는 도적들 쓰러뜨리기', hint: '도적 망루 언덕 어디서든' },
    { t: 'go', zone: 'c3fort', x: 64, y: 24, r: 7, title: '도적 요새의 목책 정문으로', hint: '망루 언덕 남쪽 끝 → 도적 요새' },
    { t: 'kill', zone: 'c3fort', n: 25, title: '요새의 도적들 쓰러뜨리기', hint: '도적 요새 어디서든' },
    { t: 'boss', zone: 'c3fort', type: 'rakan', title: '보이지 않는 도적 두목 라칸 쓰러뜨리기', hint: '도적 요새 남쪽 끝 · 두목의 자리' }
  ];
  const old12 = (STORY[12] || []).filter(s => s.t === 'purify' || s.t === 'equip');
  STORY[12] = [
    { t: 'talk', npc: 'hiram', zone: T, title: '하이람에게 두 보석 보여 주기', hint: '카르세드 · 서쪽 세공사 거리',
      d: `<p>호박을 되찾았구려! 그리고 이건… (하이람이 붉은 보석을 보자마자 손을 뗀다.) 이게 그 짝이오.</p><p>두 보석을 나란히 놓으니 붉은 실이 하나로 이어지오. 보시오, 같은 칼자국, 같은 손버릇. …이 손은 보석을 깎은 게 아니오. 보석에 <b>목마름</b>을 새겼소. 호박에는 땅의 목마름을, 루비에는 짐승의 굶주림을.</p><p>일곱이라고 했소? 그렇다면 나머지 다섯에도 저마다 다른 목마름이 새겨져 있을 거요. 그리고 그건 전부 한 사람의 손이오.</p>`,
      done: () => { Q.c3lent = 0; persist(); } },
    { t: 'talk', npc: 'abel', zone: T, title: '아벨에게 라칸의 일 전하기', hint: '카르세드 · 북쪽 부자 구역',
      d: `<p>라칸이 쓰러졌다는 소식이 벌써 시장에 퍼졌소. 오늘 아침엔 창고 문을 연 상인이 셋이나 되오. 셋! 이 도시에선 기적이지.</p><p>…그런데 그대에게 말할 게 있소. 어젯밤 편지가 왔소. 동쪽 먼 마을에 도움이 필요하다고. 굶주림도 도적도 아닌, 더 깊은 병이 들었다고. 편지를 가져온 나그네가 길을 안내해 주겠다고 했소.</p><p>회색 망토를 두른, 목소리가 아주 부드러운 사람이었소. 나를 보며 이렇게 말하더군. "당신 같은 사람이 그 마을에 필요합니다. 당신은 깨어 있으니까요."</p>`,
      ch: [{ label: '회색 망토라니요? 그자를 따라가선 안 됩니다', reply: `<p>(아벨이 잠시 웃는다.) 그대도 그자를 아는구려. …걱정 마시오. 나는 이 도시에서 배운 게 있소. 가진 걸 움켜쥐면 내가 갇힌다는 것. 나는 아무것도 움켜쥐지 않을 거요. 도우러 가는 것뿐이오.</p>` },
           { label: '어느 마을입니까?', reply: `<p>이름은 말해 주지 않았소. 가 보면 안다고 하더군. 빛이 가장 밝은 곳이라고.</p>` }],
      done: () => { Q.c3abel = 1; persist(); toast('아벨이 회색 망토의 나그네를 따라 도시를 떠났습니다', 'gold'); later(1.6, () => toast('무역로 협곡 동쪽 입구에서 마부 요람이 기다립니다')); } },
    { t: 'cart', mode: 'send', zone: 'c3pass', x: 112, y: 64, tx: 13, ty: 64, title: '빵과 씨앗을 실은 마차를 아인샘으로 보내기', hint: '카르세드 서쪽 → 성벽 밖 빈민촌 → 무역로 협곡 동쪽 입구',
      done: () => { later(1.8, () => toast('하울 마을 제단으로 돌아가 루비를 정화하세요')); } },
    ...old12
  ];
  // 오르나 closes 3장 when its story is walked
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage < 9 || Q.stage > 12) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage === 12) showDialog('길잡이 오르나', sub, `<p>동물의 루비가 맑아졌구먼. 라칸은 보이지 않는 몸을 얻고서 가장 먼저 무엇을 했나? 빼앗았지. 아무도 자기를 보지 않으니 막을 것이 없었던 게야. 막는 것이 없는 것을 자유라 부르던 그 도시가… 사실은 가장 굶주린 곳이었네.</p><p>그런데 아벨이라… 깨어 있다는 말로 사람을 부르는 자. 회색 망토는 이번엔 보석이 아니라 <b>사람</b>을 데려갔구먼. 빛이 가장 밝은 곳이라고 했다지? 엘의 빛이 아닌 빛도 있다네. 마음을 단단히 하게.</p>`,
      [{ label: '받기', fn: () => { P.gold += 2500; P.pots.hp += 4; P.pots.mp += 4; Q.stage = 13; persist(); toast('제3장 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); try { stvCh4(); } catch (e) { console.warn('ch4v', e); } } }]);
    else ot();
  };
}, 60);
// 라칸의 마지막 말 (루비가 그의 가슴에서 굴러떨어지며 몸이 다시 보이게 된다) · 그 뒤에 보석
let C3_LAST = 0;
{ const k0 = kill; kill = function (m) { if (m && m.type === 'rakan' && zoneId === 'c3fort' && Q.stage === 11) C3_LAST = 1; return k0.apply(this, arguments); }; }
{ const sg = stoneGain; stoneGain = function (id) {
    if (!(id === 'ruby' && C3_LAST)) return sg.apply(this, arguments); C3_LAST = 0;
    DLG_MODE = 'npc'; showDialog('도적 두목 라칸', '도적 요새 · 두목의 자리', `<p>(붉은 보석이 그의 가슴에서 굴러떨어진다. 허공에서 사람의 몸이 천천히 드러난다. 뼈만 남은 손, 움푹 꺼진 볼. 품속에서 딱딱하게 굳은 빵 하나가 보인다.)</p><p>…아, 보이는군. 내 몸이. 얼마 만이지.</p><p>동생이 하나 있었다. 우리는 늘 배가 고팠고, 아무도 우리를 돌아보지 않았지. 그때 회색 망토가 이걸 줬다. "배고픈 것은 죄가 아니다. 너희를 지켜 주지 않은 자들이 죄인이다." 이걸 쥐자 몸이 사라졌어. 그날 밤, 처음으로 빵을 훔쳤다. 그 아이에게 주려고.</p><p>그런데 그 아이도… 나를 보지 못하더군. 바로 곁에 있었는데. 나를 찾겠다고 나가서… 길 위에서 혼자 죽었다더군. 더 부자가 되면 그 아이를 다시 만날 줄 알고… 다 빼앗았지.</p><p>호박은… 저 상자에 있다. 가져가라. 이 빵은… 두고 가라. 줄 사람이… 있다.</p>`,
      [{ label: '…', fn: () => { closeDialog(); toast('라칸이 숨을 거두었습니다 · 상자에서 땅의 호박을 되찾았습니다', 'gold'); tgStoneDrop(id, sg); } }]); }; }
// after 라칸 the next step is 하이람 in 카르세드, not 오르나
{ const t0 = toast; toast = function (msg) { if (msg === '하울 마을의 오르나에게 돌아가세요.' && zoneId === 'c3fort') msg = '카르세드의 세공사 하이람에게 돌아가세요.'; return t0.apply(this, [msg, ...[].slice.call(arguments, 1)]); }; }
// the quest arrow from 하울 / 1장 to 3장 goes through the stone gate and the desert
if (typeof qaZoneRoute === 'function') { const qz = qaZoneRoute; qaZoneRoute = function (to) { if (to && to.startsWith('c3') && zoneId.startsWith('c1')) return qz.call(this, 'c2river'); return qz.apply(this, arguments); }; }
// saves made in the old 3장(사냥꾼 마을): a place past the end of the new list starts the step again
{ const sc = storyCur; storyCur = function () {
    if (P && Q && Q.stage >= 9 && Q.stage <= 11 && Q.sq && Q.sq.s === Q.stage) { const L = STORY[Q.stage];
      if (L && L.length && Q.sq.i >= L.length) { Q.sq.i = Q.stage === 11 ? L.length - 1 : 0; Q.sq.c = 0; try { $('quest').dataset.sig = ''; persist(); } catch (_) { } } }
    return sc.apply(this, arguments); }; }

/* ===== 노예 감독관은 짐승(하이에나)을 데리고 다닌다 (2026-12-15) =====
   감독관이 나타나면 곁에 하이에나 한 마리가 함께 나타나, 감독관을 따라다니고(집 자리가 감독관을 따라감) 함께 덤빈다 */
{ const sm = spawnMonster; spawnMonster = function (type, x, y, lvl) {
    const m = sm.apply(this, arguments);
    try { if (type === 'c3whip' && MT.c3hyena && !m.def.boss) {
        for (let k = 0; k < 6; k++) { const a = rnd() * TAU, px = x + Math.cos(a) * 1.4, py = y + Math.sin(a) * 1.4; if (canStand(px, py, true)) { const h = sm.call(this, 'c3hyena', px, py, lvl); h.leash = m; h.lox = Math.cos(a) * 1.3; h.loy = Math.sin(a) * 1.3; break; } } } } catch (_) { }
    return m; }; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    const L = m.leash;
    if (L) { if (!L.alive) m.leash = null;
      else { m.hx = L.x + m.lox; m.hy = L.y + m.loy;
        if (L.aggro && !m.aggro) { m.aggro = true; m.returning = false; }
        if (!m.aggro && dxy(m.x, m.y, m.hx, m.hy) > 1.2) { m.wx = m.hx; m.wy = m.hy; m.wt = Math.max(m.wt, .5); } } }
    return um.apply(this, arguments); }; }

// ── 3D 지형 (1~3장): 숲·농가·묘지·전장·동굴·사막·빈민촌·채석장·요새·늪을 3D 렌더 소품으로 ──
{ const P3 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop3_' + k]), L = (...g) => [].concat(...g);
  const PINE = (w) => P3(w, 'pineA', 'pineA_b', 'pineB', 'pineB_b'), OAK = (w) => P3(w, 'oakA', 'oakA_b', 'oakB', 'oakB_b'), BUSH = (w) => P3(w, 'bushA', 'bushA_b');
  const GCL = (w) => P3(w, 'gcliffA', 'gcliffA_b', 'gcliffB', 'gcliffB_b'), GRK = (w) => P3(w, 'grockA', 'grockA_b', 'grockB', 'grockB_b');
  const DEAD = (w) => P3(w, 'deadA', 'deadA_b', 'deadB', 'deadB_b'), CAN = (w) => P3(w, 'cliffA', 'cliffA_b', 'cliffB', 'cliffB_b', 'cliffC');
  const RRK = (w) => P3(w, 'rockA', 'rockA_b', 'rockB', 'rockB_b'), DRK = (w) => P3(w, 'drockA', 'drockA_b', 'drockB', 'drockB_b');
  const CAVE = (w) => P3(w, 'crockA', 'crockA_b', 'stalA', 'stalA_b'), CCL = (w) => P3(w, 'ccliffA', 'ccliffA_b');
  const T3 = (edge, far, o) => Object.assign({ edge, far, farD: 3, deep: 0, edgeP: .6 }, o || {});
  C1_THEME.forest = T3(L(PINE(.42), OAK(.22), BUSH(.12), GRK(.07), P3(.06, 'logA', 'logA_b'), P3(.05, 'stumpA', 'stumpA_b'), DEAD(.04)), L(PINE(.62), OAK(.2), GCL(.12), GRK(.06)), { edgeP: .75 });
  C1_THEME.farm = T3(L(OAK(.28), BUSH(.16), P3(.14, 'fenceA', 'fenceA_b'), P3(.1, 'hayA', 'hayA_b'), PINE(.12), P3(.08, 'stumpA', 'stumpA_b'), GRK(.08), P3(.04, 'logA')), L(OAK(.42), PINE(.38), GCL(.12), GRK(.08)), { crops: .55, edgeP: .6 });
  C1_THEME.grave = T3(L(P3(.22, 'graveA', 'graveA_b'), DEAD(.2), PINE(.18), BUSH(.12), GRK(.1), P3(.08, 'oakB', 'oakB_b'), P3(.06, 'logA', 'logA_b'), P3(.04, 'stumpA')), L(PINE(.48), DEAD(.16), GCL(.22), OAK(.14)), { edgeP: .65 });
  C1_THEME.battle = T3(L(P3(.2, 'debrisA', 'debrisA_b'), DEAD(.2), GRK(.14), PINE(.14), BUSH(.1), P3(.1, 'logA', 'logA_b'), P3(.06, 'fenceA_b'), P3(.06, 'stumpA', 'stumpA_b')), L(PINE(.46), GCL(.24), DEAD(.18), GRK(.12)), { edgeP: .6 });
  C1_THEME.cave = T3(L(CAVE(.75), GRK(.15), P3(.1, 'logA')), L(CCL(.7), CAVE(.3)), { edgeP: .5 });
  C1_THEME.desert = T3(L(DRK(.4), P3(.2, 'thornA', 'thornA_b'), DEAD(.14), P3(.1, 'bonesA', 'bonesA_b'), P3(.06, 'cairn', 'cairn_b'), P3(.1, 'drockB')), L(P3(.56, 'dcliffA', 'dcliffA_b'), DRK(.22), P3(.12, 'cliffC', 'cliffC_b'), DEAD(.1)), { edgeP: .5 });
  C1_THEME.sandcave = T3(L(CAVE(.6), DRK(.25), P3(.15, 'bonesA', 'bonesA_b')), L(CCL(.6), P3(.4, 'dcliffA', 'dcliffA_b')), { edgeP: .45 });
  const DRY = (extra) => T3(L(RRK(.36), DEAD(.16), P3(.14, 'thornA', 'thornA_b'), P3(.06, 'cairn', 'cairn_b'), extra), L(CAN(.72), RRK(.2), DEAD(.08)), { edgeP: .5 });
  C1_THEME.savanna = DRY(P3(.1, 'palisA', 'palisA_b', 'blocksA'));
  C1_THEME.slum3d = DRY(P3(.22, 'junkA', 'junkA_b', 'palisA'));
  C1_THEME.quarry3d = DRY(P3(.24, 'blocksA', 'blocksA_b'));
  C1_THEME.fort3d = DRY(P3(.22, 'palisA', 'palisA_b', 'junkA'));
  C1_THEME.marsh = T3(L(P3(.34, 'reedA', 'reedA_b'), P3(.2, 'swampT', 'swampT_b'), P3(.16, 'mrockA', 'mrockA_b'), P3(.1, 'logA', 'logA_b'), BUSH(.1), P3(.1, 'oakB', 'oakB_b')), L(P3(.34, 'swampT', 'swampT_b'), PINE(.3), OAK(.2), GCL(.16)), { edgeP: .6 });
  // 1장 바닥: 새 풀·흙 바닥재 (동굴은 어두운 색조 유지)
  const G1 = { 0: 'tex_g_grass', 1: 'tex_g_path', 4: 'tex_crag', 9: 'tex_g_dirt' };
  for (const z of ['c1saw', 'c1farm', 'c1grave', 'c1seed', 'c1camp', 'c1town']) if (ZONES[z]) Object.assign(ZONES[z], { bg: 'tex_g_grass', tex: G1, tint: { 4: '#4e5a40', 10: '#3b3632' } });
  if (ZONES.c1pass) Object.assign(ZONES.c1pass, { bg: 'tex_g_path', tex: { 0: 'tex_g_path', 1: 'tex_d_path', 4: 'tex_crag', 9: 'tex_g_dirt' }, tint: { 4: '#5a4a30' } });
  for (const z of ['c1d1', 'c1d2', 'c1d3', 'c1d4']) if (ZONES[z]) ZONES[z].tex = { 0: 'tex_g_dirt', 1: 'tex_g_path', 4: 'tex_cliff', 9: 'tex_dirt' };
  // 3장 동굴: 3D 동굴 바위·석순
  const CE = { c3d1: [[.35, 'prop_timbers'], [.25, 'prop3_crockA'], [.15, 'prop3_crockA_b'], [.1, 'prop3_stalA'], [.15, 'prop_orepile']],
    c3d2: [[.3, 'prop3_crockA'], [.25, 'prop3_stalA'], [.2, 'prop3_bonesA'], [.1, 'prop3_stalA_b'], [.15, 'prop_trophy']],
    c3d3: [[.4, 'prop3_crockA'], [.2, 'prop3_crockA_b'], [.25, 'prop_timbers'], [.15, 'prop3_junkA']],
    c3d4: [[.35, 'prop3_crockA'], [.3, 'prop_trophy'], [.15, 'prop_timbers'], [.2, 'prop3_stalA']],
    c3d5: [[.3, 'prop_timbers'], [.3, 'prop3_junkA'], [.2, 'prop_cart_broken'], [.2, 'prop3_crockA']],
    c3d6: [[.4, 'prop3_crockA'], [.3, 'prop_hiderack'], [.2, 'prop_timbers'], [.1, 'prop3_stalA']],
    c1d1: [[.3, 'prop3_deadA'], [.3, 'prop3_crockA'], [.15, 'prop3_stalA'], [.25, 'prop3_grockA']],
    c1d2: [[.35, 'prop_timbers'], [.35, 'prop3_crockA'], [.3, 'prop_logs']],
    c1d3: [[.3, 'prop3_graveA'], [.2, 'prop_grave'], [.2, 'prop3_cairn'], [.3, 'prop3_crockA']],
    c1d4: [[.45, 'prop_timbers'], [.3, 'prop3_crockA'], [.25, 'prop_logs']],
    c2d1: [[.3, 'prop3_crockA'], [.25, 'prop3_drockA'], [.2, 'prop3_stalA'], [.25, 'prop3_drockB']],
    c2d2: [[.3, 'prop3_crockA'], [.25, 'prop3_drockA'], [.2, 'prop3_stalA'], [.25, 'prop3_drockB']],
    c2d3: [[.5, 'prop_grave'], [.25, 'prop3_cairn'], [.25, 'prop3_crockA']],
    c2d4: [[.3, 'prop3_crockA'], [.25, 'prop3_drockA'], [.2, 'prop3_stalA'], [.25, 'prop3_drockB']] };
  if (typeof dgBuild === 'function') { const dg0 = dgBuild; dgBuild = function (o) { if (o && CE[zoneId]) o = Object.assign({}, o, { edge: CE[zoneId] });
    const r = dg0.apply(this, [o].concat([].slice.call(arguments, 1)));
    // 막힌 바위 자리는 빈 바닥 대신 3D 동굴 바위벽으로 빽빽하게 채운다 (통로에서 4칸 깊이까지)
    try { const D = new Int16Array(N * N).fill(-1), q = [];
      for (let i = 0; i < N * N; i++) if (!block[i]) { D[i] = 0; q.push(i); }
      for (let h = 0; h < q.length; h++) { const i = q[h]; if (D[i] >= 4) continue; const x = i % N, y = (i / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = yy * N + xx; if (D[j] < 0) { D[j] = D[i] + 1; q.push(j); } } }
      const used = new Uint8Array(N * N); for (const t of statics) if (t.k === 'prop' || t.k === 'tree') for (let yy = Math.floor(t.y); yy < Math.floor(t.y) + (t.d || 1); yy++) for (let xx = Math.floor(t.x); xx < Math.floor(t.x) + (t.w || 1); xx++) if (xx >= 0 && yy >= 0 && xx < N && yy < N) used[yy * N + xx] = 1;
      const R = mulberry32(9001 + zoneId.length * 77 + zoneId.charCodeAt(zoneId.length - 1)), WALL = ['prop3_ccliffA', 'prop3_ccliffA_b', 'prop3_ccliffA', 'prop3_ccliffA_b', 'prop3_crockA', 'prop3_crockA_b', 'prop3_stalA'];
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x, d = D[i];
        if (!block[i] || d < 1 || tile[i] === 3 || used[i] || used[i - 1] || used[i - N] || used[i - 1 - N] || used[i + 1 - N]) continue;
        if (d === 1 && R() < .25) continue;
        used[i] = 1; statics.push({ k: 'prop', spr: d >= 3 ? (R() < .5 ? 'prop3_ccliffA' : 'prop3_ccliffA_b') : WALL[Math.floor(R() * WALL.length)], x, y, w: 1, d: 1, flip: R() < .5, wall: 1 }); } } catch (_) { }
    return r; }; }
}

// 늪 바닥: 보랏빛 옛 늪 바닥 대신 어두운 풀·흙
if (ZONES.c3marsh) Object.assign(ZONES.c3marsh, { bg: 'tex_g_grass', tex: { 0: 'tex_g_grass', 1: 'tex_g_path', 3: 'tex_mistgrass', 4: 'tex_crag', 9: 'tex_g_dirt' }, tint: { 0: '#4a5236', 9: '#4a4232' } });
// 맵 바깥 숲(그림 나무)도 3D 나무로: 풀밭 지역만 (사막 쪽은 바위로 그려지는 기존 방식 유지)
{ const GREEN = new Set(['c1d1', 'c1saw', 'c1farm', 'c1grave', 'c1seed', 'c1camp', 'c1town', 'c3forest', 'c3farm', 'c3marsh', 'c4road', 'c4wheat', 'c4lake', 'c4hill', 'c4silent', 'c4exile', 'c4court', 'c4quarry']);
  const TK = ['prop3_pineA', 'prop3_pineA_b', 'prop3_pineB', 'prop3_pineB_b', 'prop3_pineA', 'prop3_pineA_b', 'prop3_oakA', 'prop3_oakA_b', 'prop3_oakB', 'prop3_oakB_b'];
  const lz0 = loadZone; loadZone = function (id) { const r = lz0.apply(this, arguments);
    if (GREEN.has(id)) { const R = mulberry32(7717 + id.length * 31);
      for (let i = 0; i < statics.length; i++) { const o = statics[i]; if (o.k !== 'tree') continue;
        const k = id.startsWith('c4') ? ['prop4_cypA', 'prop4_cypA_b', 'prop4_cypA', 'prop4_oliveA', 'prop4_oliveA_b'][Math.floor(R() * 5)] : id === 'c3marsh' && R() < .4 ? (R() < .5 ? 'prop3_swampT' : 'prop3_swampT_b') : TK[Math.floor(R() * TK.length)];
        statics[i] = { k: 'prop', spr: k, x: Math.floor(o.x), y: Math.floor(o.y), w: 1, d: 1, flip: R() < .5, deco: o.deco }; } }
    return r; }; }
// 바람: 줄기는 가만히, 위쪽 가지·잎만 휘어짐(높이의 제곱만큼). 느린 흔들림(약 4초)에 돌풍이 숲을 물결처럼 지나감
let SWAY_K = 0, SWAY_F = 1.6;
{ const AMP = { pine: [.010, 1.5], oak: [.012, 1.3], bush: [.008, 2.0], reed: [.020, 2.3], swam: [.007, 1.2], thor: [.008, 1.8], cypA: [.008, 1.4], oliv: [.010, 1.3], herb: [.012, 2.0], gras: [.022, 2.2] }, cache = {};
  const amp = k => { if (k in cache) return cache[k]; let a = null; if (k && (k.startsWith('prop3_') || k.startsWith('prop4_'))) a = AMP[k.slice(6, 10)] || null; return (cache[k] = a); };
  const ds0 = drawSpr; drawSpr = function (c, k, x, y, o) { if (!SWAY_K) return ds0.apply(this, arguments); const S = SPR[k]; if (!S) return false; o = o || {};
    const sc = o.scale || 1, w = S.w * sc, h = S.h * sc, img = o.img || S.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); c.scale(o.sx || 1, o.sy || 1); if (o.alpha != null) c.globalAlpha *= o.alpha;
    // 2026-12-22 최적화: 예전엔 나무 한 그루를 4~8조각으로 잘라 그렸다(숲에서 한 화면 그림 호출 1000번 이상). 흔들림 폭이 꼭대기에서 1~3픽셀이라
    // 아래 절반은 그대로, 위 절반은 기울여(전단) 두 번만 그린다 — 줄기는 가만히, 위쪽이 더 크게 휘는 모양은 그대로
    const dir = o.flip ? -1 : 1, K = dir * SWAY_K, X0 = -w / 2 + (o.ox || 0), Y0 = -h + (o.oy || 0), hb = .5;
    c.drawImage(img, 0, ih * hb, iw, ih * (1 - hb), X0, Y0 + h * hb, w, h * (1 - hb));
    // 위 절반: 자른 경계(y = 절반)에서 0, 꼭대기에서 K*h 만큼 밀림 (원래 이차 곡선의 끝값과 같음)
    c.save(); c.transform(1, 0, -K / hb, 1, 0, 0); c.translate(K * (Y0 + h * hb) / hb, 0);
    c.drawImage(img, 0, 0, iw, ih * hb + 1, X0, Y0, w, h * hb + .6); c.restore();
    c.restore(); return true; };
  const T = () => (window.__swayT != null ? window.__swayT : performance.now() / 1000);
  const dp0 = drawProp; drawProp = function (c, o) { const a = amp(o.spr); if (!a) return dp0.apply(this, arguments);
    const t = T(), ph = (o.x + o.y) * .22 + ((o.x * 7.3 + o.y * 3.1) % 1) * .8;   // 돌풍이 지도를 대각선으로 지나가고, 나무마다 조금씩 늦게
    const gust = .55 + .45 * Math.sin(t * .23 - (o.x + o.y) * .05) * Math.sin(t * .37 + 1.3);
    SWAY_K = a[0] * (.35 * gust + gust * (.8 * Math.sin(t * a[1] - ph) + .2 * Math.sin(t * a[1] * 2.3 - ph * 1.9)));
    try { return dp0.apply(this, arguments); } finally { SWAY_K = 0; } }; }
// ── 게이트: 바닥 마법진 대신 장별 돌 아치문(3D) + 아치 안 빛의 막 ──
{ const chOf = id => /^c4/.test(id) ? (ART_MAN.gate3_c4 ? 4 : 1) : /^c3/.test(id) ? 3 : /^c2/.test(id) ? 2 : /^c1/.test(id) ? 1 : 0;
  const lz1 = loadZone; loadZone = function (id) { const r = lz1.apply(this, arguments); const ch = chOf(id);
    if (ch && ART_MAN['gate3_c' + ch]) for (const p of statics.filter(o => o.k === 'portal')) {
      let edgeWE = p.x < 7 || p.x > N - 7, edgeNS = p.y < 7 || p.y > N - 7;
      if (!edgeWE && !edgeNS) {   // a gate inside the map: it faces the way people walk up to it (more open ground along x → an east-west gate)
        const op = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !block[Math.floor(y) * N + Math.floor(x)] ? 1 : 0; let ax = 0, ay = 0;
        for (let k = 1; k <= 7; k++) for (const s of [-1, 1]) { ax += op(p.x + s * k, p.y) + op(p.x + s * k, p.y - 1) + op(p.x + s * k, p.y + 1); ay += op(p.x, p.y + s * k) + op(p.x - 1, p.y + s * k) + op(p.x + 1, p.y + s * k); }
        if (p.face) edgeWE = p.face === 'x'; else edgeWE = ax > ay; edgeNS = !edgeWE; }
      const side = edgeWE !== edgeNS;
      statics.push({ k: 'prop', spr: 'gate3_c' + ch + (side ? '_b' : ''), x: p.x - 1, y: p.y - 1, w: 1, d: 1, dz: 1, flip: side && edgeWE, gate: p }); { const A = ART_MAN['gate3_c' + ch + (side ? '_b' : '')]; p.hw = Math.max(p.hw || 0, A[0] / 2 * .42); p.hh = Math.max(p.hh || 0, A[1] / 2 * .9); }
      for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.gate) continue; const d = dxy(o.x + .5, o.y + .5, p.x, p.y); if (((o.deco || o.k === 'tree') && d < 4.2) || (o.k === 'prop' && o.spr && (o.spr.startsWith('prop3_') || o.spr.startsWith('prop4_')) && d < 3.2)) statics.splice(k, 1); } }
    return r; };
  const HOT = '90,170,255';
  const hotOf = (p, S) => { const x = isoX(p.x, p.y), y = isoY(p.x, p.y);
    const over = pointer.over && pointer.mouse !== false && S && Math.abs(pointer.x - x) < S.w * .42 && pointer.y < y + 16 && pointer.y > y - S.h * .92;
    const want = over || P.interact === p ? 1 : 0; p.hot = (p.hot || 0) + (want - (p.hot || 0)) * .2;
    if (over && pointer.mouse) cv.style.cursor = 'pointer'; return p.hot; };
  // 바닥: 아치가 있는 곳은 은은한 빛 웅덩이만 (마법진·빛기둥 없음)
  const dpo = drawPortal; drawPortal = function (c, o) { const ch = chOf(zoneId); if (!ch || !SPR['gate3_c' + ch]) return dpo.apply(this, arguments);
    const x = isoX(o.x, o.y), y = isoY(o.x, o.y); if (x < -120 || x > VW + 120 || y < -200 || y > VH + 90) return;
    const h = o.hot || 0, locked = o.id === 'gate' && Q.stage < 5, col = h > .5 ? HOT : locked ? '150,140,140' : o.hue || '120,220,255', pulse = (.8 + Math.sin(time * 1.6) * .2 * (locked ? .3 : 1)) * (1 + h * .9);
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, .5);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, `rgba(${col},${.42 * pulse})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.restore(); };
  // 아치: 먼저 안쪽 빛의 막(기둥 뒤에 가려지게), 그 위에 돌 아치
  const dpr = drawProp; drawProp = function (c, o) { if (!o.gate || !SPR[o.spr]) return dpr.apply(this, arguments);
    const p = o.gate, S = SPR[o.spr], [ax, ay] = P2(o.x + 1, o.y + 1, 0), h = hotOf(p, S), locked = p.id === 'gate' && Q.stage < 5 && h < .5, col = h > .5 ? HOT : locked ? '150,140,140' : p.hue || '120,220,255';
    const t = time, pulse = (.78 + Math.sin(t * 1.4) * .14 + Math.sin(t * 3.7) * .05) * (1 + h * .8), side = o.spr.endsWith('_b'), vw = S.w * (side ? .2 : .26), vh = S.h * .3, cy = ay + 6 - S.h * .36;
    c.save(); c.globalCompositeOperation = 'lighter';
    c.save(); c.translate(ax, cy); c.scale(vw / vh, 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, vh); g.addColorStop(0, `rgba(${col},${(locked ? .12 : .5) * pulse})`); g.addColorStop(.55, `rgba(${col},${(locked ? .05 : .22) * pulse})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, vh, 0, TAU); c.fill(); c.restore();
    if (!locked) for (let k = 0; k < 7; k++) { const ph = (t * .32 + k / 7) % 1, sx = ax + Math.sin(k * 2.4 + t * .7) * vw * .55, sy = ay + 4 - ph * S.h * .62;
      c.fillStyle = `rgba(${col},${Math.sin(ph * Math.PI) * .55})`; c.beginPath(); c.arc(sx, sy, 1.6 + (1 - ph), 0, TAU); c.fill(); }
    c.restore();
    if (h > .02) { c.save(); c.shadowColor = `rgba(${HOT},${.95 * h})`; c.shadowBlur = 14 + 6 * Math.sin(t * 3); const r = dpr.apply(this, arguments); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .16 * h; dpr.apply(this, arguments); c.restore(); return r; }
    return dpr.apply(this, arguments); };
}
