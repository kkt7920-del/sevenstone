/* ===== 7장 · 가디언의 자수정 (2026-12-25, 1단계: 이야기 · 퀘스트 · 지역 12곳 · 보스 3명 · 그림은 다른 장 것을 임시로 빌려 씀) =====
   무너진 하울 북쪽 언덕의 어둠의 흔적 → 북녘 오르막 → 농촌 마을 길갈 → 애덤의 흔적 다섯 → 동굴 어귀 → 의식의 동굴 → 비석의 땅 → 옛 신전.
     [12,0] 할아버지의 밭  [13,0] 포도원 언덕  [14,0] 선돌 고개   [15,0] 무너진 망루  [16,0] 비석의 땅   [17,0] 옛 신전
     [12,1] 돌담 들판      [13,1] 길갈         [14,1] 옛 나루터   [15,1] 동굴 어귀    [16,1] 의식의 동굴
                           [13,2] 북녘 오르막
   이야기: "내 것이니 나 혼자 지킨다"는 마음은 결국 지키지 못한다. 맡은 것은 함께 지키고, 맡기신 분께 돌려 드린다.
   단계: 26 = 1막(흔적을 쫓아 길갈로 · 애덤) · 27 = 2막(애덤의 흔적 다섯) · 28 = 3막(의식의 동굴 · 비석의 땅 · 옛 신전) · 29 = 맺음(불탄 길갈) · 30 = 8장을 기다림
   회색 망토의 사내는 이름 없이만 나온다. 애덤 할아버지의 정체는 보류(드러내지 않는다). */
const C7_TOWN = 'c7town';
try { WORLD.chapters.find(c => c.n === 7).name = '7장 · 가디언의 자수정'; } catch (_) { }
Object.assign(C1_GATES, {
  c7rise: { S: [64, E_, 'c1town', 'N'], N: [64, W_, 'c7town', 'T'] },
  c7town: { T: [64, E_, 'c7rise', 'N'], W: [W_, 64, 'c7wall', 'E'], E: [E_, 64, 'c7ferry', 'W'], N: [64, W_, 'c7vine', 'S'] },
  c7wall: { E: [E_, 64, 'c7town', 'W'], N: [64, W_, 'c7farm', 'S'] },
  c7farm: { S: [64, E_, 'c7wall', 'N'], E: [E_, 64, 'c7vine', 'W'] },
  c7ferry: { W: [W_, 64, 'c7town', 'E'], N: [64, W_, 'c7pass', 'S'] },
  c7vine: { S: [64, E_, 'c7town', 'N'], W: [W_, 64, 'c7farm', 'E'], E: [E_, 64, 'c7pass', 'W'] },
  c7pass: { W: [W_, 64, 'c7vine', 'E'], S: [64, E_, 'c7ferry', 'N'], E: [E_, 64, 'c7tower', 'W'] },
  c7tower: { W: [W_, 64, 'c7pass', 'E'], S: [64, E_, 'c7mouth', 'N'] },
  c7mouth: { N: [64, W_, 'c7tower', 'S'], E: [E_, 64, 'c7cave', 'T'] },
  c7cave: { T: [W_, 64, 'c7mouth', 'E'], N: [64, W_, 'c7stone', 'T'] },
  c7stone: { T: [64, E_, 'c7cave', 'N'], E: [E_, 64, 'c7temple', 'T'] },
  c7temple: { T: [W_, 64, 'c7stone', 'E'] }
});
const C7_IDS = ['c7town', 'c7rise', 'c7wall', 'c7farm', 'c7ferry', 'c7vine', 'c7pass', 'c7tower', 'c7mouth', 'c7cave', 'c7stone', 'c7temple'];
for (const k of C7_IDS) C1_SIZE[k] = 128;
const c7Burned = () => !!(Q && Q.stage >= 29 && Q.stage < HF.END_STAGE && !Q.haulRest);   // 마지막 보스를 쓰러뜨린 뒤 길갈은 불탄다
// 하울 북쪽 언덕의 '어둠의 흔적': 6장 뒤의 불탄 하울에서만 열린다 (지도 · 자동 진행도 이 길을 안다)
const C7GATE = [52, 5.5];
function c7Gate() { const on = !!(Q && Q.stage >= 26), g = C1_GATES.c1town; if (on && !g.X) g.X = [C7GATE[0], C7GATE[1], 'c7rise', 'S']; else if (!on && g.X) delete g.X; C1_GATES.c7rise.S[3] = on ? 'X' : 'N'; }
{ const lz = loadZone; loadZone = function (id) { try { c7Gate(); } catch (_) { } return lz.apply(this, arguments); }; }
setInterval(() => { try { if (P && Q) c7Gate(); } catch (_) { } }, 1000);

const C7_GRN = { 0: 'tex_g_grass', 1: 'tex_d_path', 3: 'tex_water', 4: 'tex_crag', 9: 'tex_g_path', 10: 'tex_g_dirt' };
const C7_HILL = { 0: 'tex_g_path', 1: 'tex_d_path', 3: 'tex_water', 4: 'tex_crag', 9: 'tex_g_grass' };
const C7_ROCK = { 0: 'tex5_gravel', 1: 'tex_d_path', 3: 'tex_water', 4: 'tex5_crag', 9: 'tex5_mosspath' };
const C7_CAVE = { 0: 'tex5_slate', 1: 'tex5_gravel', 3: 'tex_water', 4: 'tex5_crag', 9: 'tex_d_crack' };
const C7_STONE = { 0: 'tex5_slate', 1: 'tex5_gravel', 3: 'tex_water', 4: 'tex5_crag', 8: 'tex_pave', 9: 'tex5_gravel' };
const C7_CT = { 0: '#34303c', 1: '#302c38', 9: '#2c2834', 4: '#0a080e', 3: '#17141f' }, C7_ST = { 0: '#3a3844', 1: '#3c3a46', 9: '#36343f', 4: '#100e16', 3: '#17141f', 8: '#4a4852' };

/* ---------- 몬스터 10종 (임시 몸) · 보스 2명 ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) return console.warn('c7 mt', base); MT[id] = Object.assign({}, MT[base], o); delete MT[id].sb; if (o.sb) MT[id].sb = o.sb; };
  const LG = { tint: '#1a0c12', tintA: .42 };   // 군단: 검붉게 그을린 빛
  mk('c7boar', 'c5yak', { name: '성난 멧돼지', spd: 2.2, tint: '#2a1a10', tintA: .45 });
  mk('c7viper', 'c6snake', { name: '돌담 독사', tint: '#5a5030', tintA: .4 });
  mk('c7raid', 'c3axe', Object.assign({ name: '군단 약탈병' }, LG));
  mk('c7arch', 'c3xbow', Object.assign({ name: '군단 궁수', ranged: true, range: 6.5 }, LG));
  mk('c7spear', 'c6guard', Object.assign({ name: '군단 창병', armor: .25 }, LG));
  mk('c7hound', 'c6hound', { name: '어둠에서 빚은 사냥개', tint: '#0a0510', tintA: .84, shade: 0 });
  mk('c7spid', 'c5spider', { name: '동굴 거미', tint: '#1c1420', tintA: .5 });
  mk('c7acol', 'c2priest', { name: '의식의 시종', ranged: true, range: 6, tint: '#160a24', tintA: .6, pcol: '#a070ff' });
  mk('c7stat', 'c4statue', { name: '비석 파수상', armor: .35, tint: '#5c5a66', tintA: .72 });
  mk('c7dead', 'c5knight', { name: '옛 전장의 망자', tint: '#3a3450', tintA: .5 });
  const lord = (id, base, o) => mk(id, base, Object.assign({ boss: true, elite: true, deadT: 2.4 }, o));
  lord('c7sum', 'c5golem', { name: '어둠의 소환체', hp: 275000, dmg: 470, spd: 1.15, range: 2.4, cd: 1.15, xp: 7200, r: 1.1, sb: 'c7sum', scale: 1.9, h: 205, armor: .2, tint: '#0a0510', tintA: .86, aura: '130,70,220' });
  lord('c7great', 'c5golem', { name: '깨어난 큰 소환체', hp: 430000, dmg: 510, spd: 1.2, range: 2.9, cd: 1.05, xp: 16000, r: 1.35, sb: 'c7great', scale: 2.55, h: 275, armor: .25, tint: '#0a0510', tintA: .88, aura: '170,80,255', deadT: 3 });
})();
Object.assign(BOSS_BAL, { c7sum: [0.299, 0.187], lostg: [0.336, 0.187], c7great: [0.52, 0.242] });   // 6장 끝 보스와 같은 기준: 한 대에 체력의 4분의 1 남짓, 두세 분
  Object.assign(C1X_LORD, { c7cave: { type: 'c7sum', x: 64, y: 54, lv: 78 }, c7stone: { type: 'lostg', x: 64, y: 52, lv: 79 } });

/* ---------- 지형 테마 ---------- */
{ const S = (w, ...ks) => ks.map(k => [w / ks.length, k]), L = (...g) => [].concat(...g), T7 = (edge, far, o) => Object.assign({ edge, far, farD: 3, deep: 0, edgeP: .6 }, o || {});
  const OAK = w => S(w, 'prop3_oakA', 'prop3_oakA_b', 'prop3_oakB', 'prop3_oakB_b'), OLV = w => S(w, 'prop4_oliveA', 'prop4_oliveA_b'), CYP = w => S(w, 'prop4_cypA', 'prop4_cypA_b'), RK = w => S(w, 'prop4_lrockA', 'prop4_lrockA_b'), MEN = w => S(w, 'c7_men', 'c7_men_b'),
    CLF = w => S(w, 'prop4_lcliffA', 'prop4_lcliffA_b'), GR = w => S(w, 'prop4_grassA', 'prop4_grassA_b', 'prop4_herbA', 'prop4_herbA_b'), BU3 = w => S(w, 'prop3_bushA', 'prop3_bushA_b'), DD = w => S(w, 'prop3_deadA', 'prop3_deadA_b', 'prop3_deadB', 'prop3_deadB_b'), SR = w => S(w, 'prop5_srockA', 'prop5_srockA_b', 'prop5_srockB', 'prop5_srockB_b'), SC = w => S(w, 'prop5_scliffA', 'prop5_scliffA_b', 'prop5_scliffB', 'prop5_scliffB_b');
  C1_THEME.rise7 = T7(L(OAK(.26), RK(.2), GR(.2), DD(.16), S(.1, 'prop3_stumpA', 'prop3_logA'), BU3(.08)), L(CLF(.5), OAK(.3), DD(.2)));
  C1_THEME.field7 = T7(L(OAK(.18), OLV(.14), S(.16, 'prop3_fenceA', 'prop3_fenceA_b'), S(.12, 'prop3_hayA', 'prop3_hayA_b'), S(.14, 'prop4_wheatA', 'prop4_wheatA_b'), RK(.12), GR(.14)), L(OAK(.4), OLV(.3), CYP(.2), RK(.1)), { crops: .55 });
  C1_THEME.river7 = T7(L(S(.34, 'prop3_reedA', 'prop3_reedA_b'), OAK(.16), RK(.18), GR(.18), S(.14, 'prop3_logA', 'prop3_logA_b')), L(OAK(.45), S(.2, 'prop3_reedA', 'prop3_reedA_b'), CLF(.35)));
  C1_THEME.vine7 = T7(L(OLV(.24), CYP(.2), BU3(.16), GR(.16), RK(.14), S(.1, 'prop3_fenceA', 'prop3_fenceA_b')), L(CYP(.36), OLV(.3), CLF(.34)));
  C1_THEME.pass7 = T7(L(MEN(.22), S(.08, 'c7_stA', 'c7_stC'), RK(.24), GR(.2), CYP(.12), DD(.14)), L(CLF(.66), MEN(.18), RK(.16)), { edgeP: .55 });
  C1_THEME.ruin7 = T7(L(S(.16, 'prop4_burntA', 'prop4_burntA_b'), RK(.22), DD(.2), S(.16, 'prop3_debrisA', 'prop3_debrisA_b'), GR(.16), MEN(.1)), L(CLF(.6), DD(.2), RK(.2)), { edgeP: .55 });
  C1_THEME.mouth7 = T7(L(SR(.36), DD(.24), MEN(.12), GR(.12), S(.16, 'prop5_cairnA', 'prop5_cairnA_b')), L(SC(.7), SR(.3)), { edgeP: .6 });
  const STE = w => S(w, 'c7_stA', 'c7_stB', 'c7_stA_b', 'c7_stC', 'c7_stB_b', 'c7_stC_b'), PIL = w => S(w, 'c7_pillar', 'c7_pillar_b');
  C1_THEME.stone7 = T7(L(STE(.46), S(.1, 'prop3_graveA', 'prop3_graveA_b'), SR(.2), PIL(.14), S(.1, 'prop3_debrisA', 'prop3_debrisA_b')), L(STE(.4), SC(.4), SR(.2)), { edgeP: .55 });
  C1_THEME.temple7 = T7(L(PIL(.36), STE(.34), SR(.2), S(.1, 'prop3_graveA', 'prop3_graveA_b')), L(SC(.6), PIL(.2), STE(.2)), { edgeP: .55 });
}

/* ---------- 지역 ---------- */
const C7W = o => c1Web(Object.assign({ walkTile: 0, base: 0, alt: 9, dirt: .45, lake: 2, gap: 15, blob: [4.8, 8.2], corr: [3.4, 4.6], maxE: 32, deg: 4, wither: [0, 0] }, o));
const c7Row = (put, k, x, y, n, dx, dy) => { for (let i = 0; i < n; i++) put(i % 2 ? k + '_b' : k, x + dx * i, y + dy * i, 1, 1, 1, { flip: i % 2 === 1 }); };
function genC7Town() {   // 길갈: 둥글게 세운 돌들 안의 농촌 마을 (마을 자체는 twGen 이 짓는다)
  c1Web({ seed: 7701, theme: 'field7', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .35, lake: 2, gap: 19, blob: [6.5, 9.5], corr: [3.8, 4.8], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'T',
    spots: [{ id: 'square', name: '둥근 돌 마당', x: 64, y: 62, r: 12, t: 0 }, { id: 'field', name: '보리밭', x: 28, y: 92, r: 7, t: 9 }, { id: 'hill', name: '동네 어귀 언덕', x: 100, y: 34, r: 6, t: 9 }], mons: [[]],
    decor: ({ put }) => { c7Row(put, 'prop4_wheatA', 23, 88, 6, 2, 0); c7Row(put, 'prop4_wheatA', 23, 95, 6, 2, 0); put('prop_scarecrow', 28, 91, 1, 1, 1); } });
}
function genC7Rise() {   // 북녘 오르막: 하울에서 어둠의 흔적을 쫓아 올라오는 길
  C7W({ seed: 7711, theme: 'rise7', lv: [69, 70], root: 'S', mons: [['c7hound', 'c7boar'], ['c7raid', 'c7hound'], ['c7raid', 'c7arch', 'c7hound']],
    spots: [{ id: 'trail', name: '검게 그을린 길', x: 60, y: 70, r: 7, t: 9 }, { id: 'camp', name: '약탈병들의 쉼자리', x: 92, y: 40, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop4_tentA', 90, 37, 2, 2, 1); put('prop3_debrisA', 95, 42, 1, 1, 1); put('prop5_cairnA', 56, 66, 1, 1, 1); } });
}
function genC7Wall() {   // 돌담 들판: 낮은 돌담과 보리밭
  C7W({ seed: 7722, theme: 'field7', lv: [70, 71], root: 'E', mons: [['c7boar', 'c7viper'], ['c7raid', 'c7arch'], ['c7raid', 'c7viper', 'c7raid']],
    spots: [{ id: 'wall', name: '무너진 돌담 문', x: 62, y: 60, r: 8, t: 9 }, { id: 'barley', name: '베다 만 보리밭', x: 34, y: 92, r: 7, t: 9, pack: 1 }],
    decor: ({ put }) => { c7Row(put, 'prop4_lrockA', 55, 54, 4, 2, 0); c7Row(put, 'prop4_lrockA', 65, 54, 3, 2, 0); c7Row(put, 'prop4_wheatA', 29, 88, 6, 2, 0); c7Row(put, 'prop4_wheatA', 29, 96, 6, 2, 0); put('prop3_hayA', 38, 92, 1, 1, 1); } });
}
function genC7Farm() {   // 할아버지의 밭: 애덤의 빈집 (흔적 1)
  C7W({ seed: 7733, theme: 'field7', lv: [71, 72], root: 'S', mons: [['c7boar', 'c7viper'], ['c7boar', 'c7hound'], ['c7viper', 'c7boar', 'c7hound']],
    spots: [{ id: 'house', name: '애덤의 빈집', x: 62, y: 56, r: 9, t: 0 }, { id: 'plot', name: '할아버지의 이랑', x: 94, y: 88, r: 6, t: 9 }],
    decor: ({ put }) => { put('c7_adam', 58, 48, 3, 3, 1); put('bld_well', 68, 52, 1, 1, 1); put('prop_crops', 54, 60, 2, 2, 1); put('prop_crops', 54, 57, 2, 2, 1); put('prop_scarecrow', 52, 60, 1, 1, 1); c7Row(put, 'prop4_wheatA', 89, 84, 5, 2, 0); c7Row(put, 'prop4_wheatA', 89, 92, 5, 2, 0); } });
}
function genC7Ferry() {   // 옛 나루터: 강가의 버려진 나루 (흔적 2)
  C7W({ seed: 7744, theme: 'river7', lake: .52, lv: [72, 73], root: 'W', mons: [['c7viper', 'c7arch'], ['c7raid', 'c7arch'], ['c7viper', 'c7raid', 'c7arch']],
    spots: [{ id: 'dock', name: '낡은 나루', x: 68, y: 58, r: 8, t: 9 }, { id: 'nets', name: '뒤집힌 배들', x: 38, y: 94, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop_boat', 72, 54, 2, 2, 1); put('prop_boat', 36, 91, 2, 2, 1); put('prop6_boat', 41, 96, 2, 1, 1); put('prop3_reedA', 64, 53, 1, 1, 0); put('prop3_reedA_b', 76, 58, 1, 1, 0); } });
}
function genC7Vine() {   // 포도원 언덕: 계단식 포도밭 (흔적 3)
  C7W({ seed: 7755, theme: 'vine7', lv: [73, 74], root: 'S', mons: [['c7viper', 'c7spear'], ['c7spear', 'c7arch'], ['c7raid', 'c7spear', 'c7arch']],
    spots: [{ id: 'tree', name: '글을 새긴 늙은 올리브나무', x: 64, y: 58, r: 8, t: 0 }, { id: 'press', name: '포도즙 틀', x: 98, y: 92, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop4_oliveA', 64, 54, 1, 1, 1, { sc: 1.25 }); for (const y of [50, 66]) { c7Row(put, 'prop3_bushA', 55, y, 4, 2, 0); c7Row(put, 'prop3_bushA', 68, y, 4, 2, 0); } put('prop3_cart', 100, 89, 1, 1, 1); put('bld_well', 95, 90, 1, 1, 1); } });
}
function genC7Pass() {   // 선돌 고개: 비석이 처음 보이는 고개 (흔적 4)
  C7W({ seed: 7766, theme: 'pass7', gap: 14, blob: [4.5, 7.8], lv: [74, 75], root: 'W', mons: [['c7spear', 'c7arch'], ['c7hound', 'c7spear'], ['c7spear', 'c7arch', 'c7hound']],
    spots: [{ id: 'stones', name: '나란히 선 선돌', x: 62, y: 60, r: 8, t: 9 }, { id: 'post', name: '군단의 길목', x: 98, y: 38, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { for (const [x, y] of [[55, 54], [59, 52], [64, 52], [68, 54], [70, 58]]) put(x === 64 ? 'c7_stB' : x % 2 ? 'c7_stA' : 'c7_stA_b', x, y, 1, 1, 1, { sc: x === 64 ? 1 : .92 + (x % 3) * .08 }); put('prop4_tentA', 96, 35, 2, 2, 1); put('prop3_debrisA', 101, 40, 1, 1, 1); } });
}
function genC7Tower() {   // 무너진 망루: 애덤이 밤을 지샌 자리 (흔적 5)
  C7W({ seed: 7777, theme: 'ruin7', gap: 14, blob: [4.5, 7.8], lv: [75, 76], root: 'W', mons: [['c7hound', 'c7hound'], ['c7spear', 'c7hound'], ['c7spear', 'c7arch', 'c7hound']],
    spots: [{ id: 'fire', name: '꺼진 모닥불', x: 64, y: 62, r: 9, t: 9 }, { id: 'wall', name: '무너진 성벽', x: 32, y: 32, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop4_towerA', 59, 53, 2, 2, 1); put('prop4_burntA', 69, 55, 2, 2, 1); put('prop3_campruin', 66, 61, 2, 2, 1); put('prop4_burntA_b', 30, 29, 2, 2, 1); } });
}
function genC7Mouth() {   // 동굴 어귀: 쓰러진 애덤을 만나는 곳
  C7W({ seed: 7788, theme: 'mouth7', gap: 14, blob: [4.5, 7.5], lv: [76, 77], root: 'N', mons: [['c7spid', 'c7hound'], ['c7hound', 'c7acol'], ['c7spid', 'c7hound', 'c7acol']],
    spots: [{ id: 'fall', name: '애덤이 쓰러진 자리', x: 84, y: 64, r: 8, t: 9 }, { id: 'bones', name: '거미줄 친 바위틈', x: 36, y: 84, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop5_srockB', 80, 58, 1, 1, 1); put('prop5_srockA', 90, 59, 1, 1, 1); put('prop5_cairnA', 88, 70, 1, 1, 1); } });
}
function genC7Stone() {   // 비석의 땅: 동굴 안이라고 믿기 어려운 드넓은 옛 전장
  C7W({ seed: 7799, theme: 'stone7', gap: 16, blob: [6, 10], corr: [4.2, 5.8], lv: [78, 79], root: 'T', nofire: 1, mons: [['c7stat', 'c7dead'], ['c7dead', 'c7dead'], ['c7stat', 'c7dead', 'c7acol']],
    spots: [{ id: 'field', name: '이름 새긴 비석들', x: 64, y: 88, r: 9, t: 9 }, { id: 'ring', name: '이름 잊은 자의 자리', x: 64, y: 52, r: 12, t: 9 }, { id: 'pit', name: '부러진 창의 언덕', x: 28, y: 60, r: 7, t: 9, pack: 1 }],
    decor: ({ put }) => { for (let k = 0; k < 9; k++) { const x = 56 + (k % 5) * 4, y = 83 + Math.floor(k / 5) * 9; put(['c7_stA', 'c7_stB', 'c7_stA_b', 'c7_stC', 'c7_stB_b'][k % 5], x, y, 1, 1, 1, { sc: 1 + (k % 3) * .08 }); } put('c7_stD', 63, 85, 2, 2, 1); put('prop3_debrisA', 26, 57, 1, 1, 1); put('prop3_debrisA_b', 31, 62, 1, 1, 1); } });
}
function genC7Temple() {   // 옛 신전: 회색 망토와 마주치는 곳
  C7W({ seed: 7808, theme: 'temple7', gap: 26, blob: [6, 8], corr: [5, 6], maxE: 60, deg: 2, lv: [79, 80], root: 'T', nofire: 1, peace: 1, mons: [[]],
    spots: [{ id: 'front', name: '옛 신전 앞', x: 64, y: 64, r: 15, t: 8 }, { id: 'way', name: '비석 사이 길', x: 30, y: 64, r: 7, t: 9 }] });
}
const C7F = (name, gen, tex, tint) => ({ name, town: name, big: true, size: 128, bg: tex[0], tex, tint: Object.assign({ 4: '#4a4634', 10: '#3b3632' }, tint || {}), gen, ch1: 1 });
const C7Z = {
  c7town: Object.assign(C7F('길갈', genC7Town, C7_GRN), { safe: { x: 64, y: 62, r: 34 }, spawn: { x: 64, y: 72 }, peaceful: true }),
  c7rise: C7F('북녘 오르막', genC7Rise, C7_HILL), c7wall: C7F('돌담 들판', genC7Wall, C7_GRN), c7farm: C7F('할아버지의 밭', genC7Farm, C7_GRN), c7ferry: C7F('옛 나루터', genC7Ferry, C7_GRN),
  c7vine: C7F('포도원 언덕', genC7Vine, C7_GRN), c7pass: C7F('선돌 고개', genC7Pass, C7_HILL), c7tower: C7F('무너진 망루', genC7Tower, C7_HILL), c7mouth: C7F('동굴 어귀', genC7Mouth, C7_ROCK, { 4: '#23222a' }),
  c7cave: { name: '의식의 동굴', town: '의식의 동굴', cave: 1, dark: true, big: true, size: 128, bg: 'tex5_slate', tex: C7_CAVE, tint: C7_CT, ch1: 1, gen: () => dgBuild({ seed: 7790, style: 'rings', lv: [77, 78], floor: 9, mons: [['c7acol', 'c7spid'], ['c7spid', 'c7hound'], ['c7acol', 'c7hound']], edge: [[.4, 'prop3_stalA'], [.3, 'prop3_crockA'], [.3, 'prop5_srockA']], edgeP: .4,
    spots: [{ id: 'rite', name: '의식의 자국', x: 64, y: 76, r: 6, t: 9 }] }) },
  c7stone: Object.assign(C7F('비석의 땅', genC7Stone, C7_STONE, C7_ST), { cave: 1, dark: true }),
  c7temple: Object.assign(C7F('옛 신전', genC7Temple, C7_STONE, C7_ST), { cave: 1, dark: true, peaceful: true })
};
for (const [id, z] of Object.entries(C7Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, Object.keys(C1_GATES[id])[0]); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } ZONES[id] = z; }
try { Object.assign(WORLD.zones, { c7farm: [12, 0], c7vine: [13, 0], c7pass: [14, 0], c7tower: [15, 0], c7stone: [16, 0], c7temple: [17, 0], c7wall: [12, 1], c7town: [13, 1], c7ferry: [14, 1], c7mouth: [15, 1], c7cave: [16, 1], c7rise: [13, 2] }); WORLD.towns.c7town = 1; if (typeof WM !== 'undefined') WM.land = null; } catch (_) { }
try { const B = { c7town: 'c5town', c7cave: 'c6cave', c7stone: 'c5cave', c7temple: 'c5cave' }; for (const k of C7_IDS) BGM_ZONE[k] = B[k] || 'c4field'; } catch (_) { }   // 7장 전용 곡이 생길 때까지 빌려 쓴다
try { if (!TV_CH.some(c => c[0] === 'c7')) TV_CH.push(['c7', '7장 · 가디언의 자수정']); } catch (_) { }
// 지도 밖 테두리: 들판은 참나무·올리브·사이프러스와 흰 바위, 동굴 쪽은 바위와 절벽
{ const dt = drawTree; drawTree = function (c, o) {
    if (typeof zoneId !== 'string' || !zoneId.startsWith('c7')) return dt.apply(this, arguments);
    const v = o.v, w = v * 11 % 1, rock = ZONE.cave || zoneId === 'c7mouth', pick = rock ? (v < .4 ? 'prop5_srockA' : v < .6 ? 'prop5_srockB' : v < .8 ? 'prop5_scliffA' : 'prop5_scliffB') : (v < .3 ? 'prop3_oakA' : v < .5 ? 'prop3_oakB' : v < .68 ? 'prop4_cypA' : v < .82 ? 'prop4_oliveA' : 'prop4_lcliffA');
    const k = pick + (w > .5 ? '_b' : ''), S = SPR[k]; if (!S || !S.img) return dt.apply(this, arguments);
    const cl = /cliff/.test(pick), sc = (cl ? .85 + w * .2 : rock ? 1.15 + w * .3 : .8 + w * .22) * o.s, sx = isoX(o.x, o.y), sy = isoY(o.x, o.y);
    shadow(c, sx, sy, (cl ? 26 : 16) * o.s); const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * sc * .42, S.h * sc * .92));
    drawSpr(c, k, sx, sy + 4, { scale: sc, flip: v * 7 % 1 > .5, alpha: al == null ? undefined : al }); }; }

/* ---------- 보스 싸움터 ---------- */
arenaDef('c7cave', { cx: 64, cy: 54, r: 13, floor: 9,
  decor: ({ put, fire, at }) => { for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; if (ARENA_N(a) || Math.abs(Math.atan2(Math.sin(a - 1.57), Math.cos(a - 1.57))) < .42) continue; const [x, y] = at(a, 12); if (Math.abs(a - 3.927) < .4) continue; put(k % 2 ? 'prop3_stalA' : 'prop5_srockB', x, y, 1, 1, 1, { flip: k % 3 === 0 }); } put('c7_altar', 55, 45, 2, 2, 1);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12, [x, y] = at(a, 9.4); if (ARENA_N(a)) continue; fire(Math.floor(x) + .5, Math.floor(y) + .5, 100); } },
  paint: (c, t, A) => { const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy), pu = .7 + .3 * Math.sin(t * 1.4), g = c.createRadialGradient(X, Y, 20, X, Y, 330); g.addColorStop(0, `rgba(90,40,170,${.3 * pu})`); g.addColorStop(1, 'rgba(40,16,90,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 330, 165, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(12,6,20,.75)'; c.lineWidth = 5; for (const r of [3, 7.6]) { arenaEll(c, A, r); c.stroke(); } c.strokeStyle = `rgba(150,96,240,${.34 * pu})`; c.lineWidth = 1.6; for (const r of [3, 7.6]) { arenaEll(c, A, r); c.stroke(); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU - Math.PI / 2, x = A.cx + Math.cos(a) * 7.6, y = A.cy + Math.sin(a) * 7.6, sx = isoX(x, y), sy = isoY(x, y), last = k === 0; c.fillStyle = '#120c18'; c.beginPath(); c.ellipse(sx, sy, 30, 15, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,110,130,.5)'; c.lineWidth = 2; c.stroke();   // 보석 일곱이 놓였던 움푹 팬 자리. 마지막 하나에만 보랏빛 온기
      if (last) { const q = c.createRadialGradient(sx, sy, 2, sx, sy, 34); q.addColorStop(0, `rgba(176,110,255,${.75 * pu})`); q.addColorStop(1, 'rgba(120,60,220,0)'); c.fillStyle = q; c.beginPath(); c.ellipse(sx, sy, 34, 17, 0, 0, TAU); c.fill(); } } } });
arenaDef('c7stone', { cx: 64, cy: 52, r: 13, floor: 9,
  decor: ({ put, at }) => { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + .1; if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < .4) continue; const [x, y] = at(a, 12.3); put(['c7_stA', 'c7_stB', 'c7_stA_b', 'c7_stB_b'][k % 4], x, y, 1, 1, 1, { sc: 1.18 }); } },
  paint: (c, t, A) => { c.strokeStyle = 'rgba(170,160,220,.16)'; c.lineWidth = 2; for (const r of [4, 8, 11]) { arenaEll(c, A, r); c.stroke(); } } });
arenaDef('c7temple', { cx: 64, cy: 64, r: 15, floor: 8,
  decor: ({ put, at }) => { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .35 || Math.abs(Math.atan2(Math.sin(a + 2.356), Math.cos(a + 2.356))) < .5) continue; const [x, y] = at(a, 14.2); put(k % 2 ? 'c7_pillar' : 'c7_pillar_b', x, y, 1, 1, 1, { sc: .95 + (k % 3) * .1 }); }
    put('c7_temple', 44, 42, 8, 10, 1); for (let k = statics.length - 1; k >= 0; k--) { const s = statics[k]; if (s.k !== 'portal' && s.spr !== 'c7_temple' && s.x > 40 && s.x < 56 && s.y > 40 && s.y < 56 && Math.abs(s.x - s.y) < 9) statics.splice(k, 1); } },   // 싸움터 위쪽(화면 위 한가운데)에 신전
  paint: (c, t, A) => { const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy), g = c.createRadialGradient(X, Y, 20, X, Y, 380); g.addColorStop(0, 'rgba(120,70,210,.16)'); g.addColorStop(1, 'rgba(60,30,120,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 380, 190, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(10,8,16,.4)'; c.lineWidth = 3; for (const r of [5, 10]) { arenaEll(c, A, r); c.stroke(); } } });

/* ---------- 들판의 작은 일들 ---------- */
Object.assign(C1X_EV, {
  c7rise: [{ k: 'ambush', x: 34, y: 40, name: '오르막의 매복', types: ['c7raid', 'c7hound', 'c7arch'], lv: 70 }, { k: 'cache', x: 100, y: 96, name: '버려진 봇짐 속 상자', lv: 70 }],
  c7wall: [{ k: 'shrine', x: 98, y: 98, name: '돌담 모퉁이의 작은 제단', txt: '돌담에 손을 얹자 볕에 데워진 온기가 스민다. 엘이 이 밭을 지켜보고 계신다.' }, { k: 'ambush', x: 34, y: 36, name: '보리밭의 매복', types: ['c7raid', 'c7arch', 'c7raid'], lv: 71 },
    { k: 'lore', x: 96, y: 34, name: '돌담에 새긴 약속', id: 'c7_wall', xp: 2200, txt: '<p>돌담 맨 아랫돌에 여러 사람의 손자국이 나란히 찍혀 있다.</p><p class="lore">"이 담은 한 사람이 쌓지 않았다. 무너지면 다 같이 다시 쌓는다." — 길갈 사람들</p>' }],
  c7farm: [{ k: 'cache', x: 30, y: 34, name: '헛간 아래 숨긴 상자', lv: 72 }, { k: 'shrine', x: 34, y: 92, name: '밭머리 우물', txt: '맑은 우물물을 한 모금 마신다. 몸이 가벼워진다.' }],
  c7ferry: [{ k: 'ambush', x: 98, y: 92, name: '갈대밭의 매복', types: ['c7viper', 'c7raid', 'c7arch'], lv: 73 }, { k: 'cache', x: 96, y: 30, name: '뒤집힌 배 밑의 상자', lv: 73 }],
  c7vine: [{ k: 'shrine', x: 30, y: 32, name: '포도원지기의 쉼터', txt: '그늘에 앉아 숨을 고른다. 포도잎 사이로 바람이 지나간다.' }, { k: 'cache', x: 32, y: 96, name: '포도주 창고의 상자', lv: 74 }],
  c7pass: [{ k: 'ambush', x: 34, y: 94, name: '선돌 그늘의 매복', types: ['c7spear', 'c7arch', 'c7hound'], lv: 75 },
    { k: 'lore', x: 34, y: 34, name: '글자가 닳은 선돌', id: 'c7_menhir', xp: 2600, txt: '<p>비바람에 닳은 돌에 이름이 빼곡하다. 거의 읽을 수 없지만 끝줄 한 마디는 남아 있다.</p><p class="lore">"우리는 이겨서 산 것이 아니다. 붙들려서 살았다."</p>' }],
  c7tower: [{ k: 'ambush', x: 96, y: 94, name: '무너진 성벽의 매복', types: ['c7hound', 'c7spear', 'c7hound'], lv: 76 }, { k: 'cache', x: 96, y: 34, name: '망루지기의 상자', lv: 76 }],
  c7mouth: [{ k: 'shrine', x: 34, y: 34, name: '동굴 앞 돌무덤', txt: '돌 하나를 얹고 잠시 고개를 숙인다. 엘은 어두운 데서도 보고 계신다.' }]
});
// 대륙 지도의 지역 그림
{ const M = {"c7farm":{"spots":[[62,56,"애덤의 빈집"],[94,88,"할아버지의 이랑"]],"boss":null},"c7vine":{"spots":[[64,58,"글을 새긴 늙은 올리브나무"],[98,92,"포도즙 틀"]],"boss":null},"c7pass":{"spots":[[62,60,"나란히 선 선돌"],[98,38,"군단의 길목"]],"boss":null},"c7tower":{"spots":[[64,62,"꺼진 모닥불"],[32,32,"무너진 성벽"]],"boss":null},"c7stone":{"spots":[[64,88,"이름 새긴 비석들"],[64,52,"이름 잊은 자의 자리"],[28,60,"부러진 창의 언덕"]],"boss":null},"c7temple":{"spots":[[64,64,"옛 신전 앞"],[30,64,"비석 사이 길"]],"boss":null},"c7wall":{"spots":[[62,60,"무너진 돌담 문"],[34,92,"베다 만 보리밭"]],"boss":null},"c7town":{"spots":[[64,62,"둥근 돌 마당"],[28,92,"보리밭"],[100,34,"동네 어귀 언덕"]],"boss":null},"c7ferry":{"spots":[[68,58,"낡은 나루"],[38,94,"뒤집힌 배들"]],"boss":null},"c7mouth":{"spots":[[84,64,"애덤이 쓰러진 자리"],[36,84,"거미줄 친 바위틈"]],"boss":null},"c7cave":{"spots":[[64,76,"의식의 자국"]],"boss":null},"c7rise":{"spots":[[60,70,"검게 그을린 길"],[92,40,"약탈병들의 쉼자리"]],"boss":null}};
  if (typeof WM_THUMB !== 'undefined') for (const id in M) if (!WM_THUMB[id]) WM_THUMB[id] = { img: 'art/wm_' + id + '.webp', meta: M[id] }; }
