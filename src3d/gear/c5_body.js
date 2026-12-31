/* ===== 5장 · 하늘의 절망 (2026-12-18, 1단계: 이야기·퀘스트·지역 15곳 · 그림은 다른 장 것을 임시로 빌려 씀) ==========
   4장 바못 북쪽 젖은 갱도 → 먹구름 산맥 → 절벽 마을 미그달 → 하늘에 닿으려는 탑. 마을 1 · 필드 8 · 지하 6.
     [12,2] 바람의 능선   [13,2] 구름 계단   [14,2] 낙석 고개   [15,2] 탑 내부(지하)     [16,2] 탑 꼭대기(지하·최종)
     [12,3] 잠든 비탈     [13,3] 미그달      [14,3] 탑 기슭 공사장 [15,3] 하늘 기사단 납골당 [16,3] 젖은 갱도(4장에서 오는 길)
     [12,4] 안개 계곡     [13,4] 밧줄 다리 협곡 [14,4] 채석 절벽  [15,4] 깊은 잠의 동굴   [16,4] 첫 탑 기초
   이야기 (2026-12-31 시작·마무리 영상에 맞춰 다시 씀): 사십 년 전 그치지 않는 비에 살려고 쌓은 탑이 어느새 엘의 자리에 앉았다. 니므는 떠밀려 쌓다가 아들을 잃었고, 회색 망토의 푸른 돌을 비석에 박은 뒤로 손을 멈추지 못한다.
   탑이 높아질수록 사람들은 하나둘 쓰러진다. 탑돌의 기도 7개가 감사 → 두려움 → 탑을 섬김으로 바뀌어 간다. 니므는 죽지 않고, 푸른 돌이 떨어지자 사십 년 만에 탑에서 내려온다. */
const C5_TOWN = 'c5town';
try { const b5 = WORLD.chapters.find(c => c.n === 5); b5.name = '5장 · 하늘의 절망'; } catch (_) { }
Object.assign(C1_GATES.c4town, { A: [100, W_, 'c5d0', 'T'] });
Object.assign(C1_GATES, {
  c5d0: { T: [W_, 64, 'c4town', 'A'], E: [E_, 64, 'c5mist', 'T'] },
  c5mist: { T: [64, E_, 'c5d0', 'E'], E: [E_, 64, 'c5rope', 'W'] },
  c5rope: { W: [W_, 64, 'c5mist', 'E'], N: [64, W_, 'c5town', 'T'], E: [E_, 64, 'c5quarry', 'T'] },
  c5quarry: { T: [W_, 64, 'c5rope', 'E'], N: [64, W_, 'c5site', 'S'] },
  c5town: { T: [64, E_, 'c5rope', 'N'], W: [W_, 64, 'c5ash', 'T'], E: [E_, 64, 'c5site', 'T'], N: [64, W_, 'c5stair', 'S'] },
  c5ash: { T: [E_, 64, 'c5town', 'W'], N: [64, W_, 'c5ridge', 'T'], A: [30, E_, 'c5d1', 'T'] },
  c5site: { T: [W_, 64, 'c5town', 'E'], S: [64, E_, 'c5quarry', 'N'], N: [64, W_, 'c5fall', 'T'], A: [E_, 40, 'c5d3', 'E'] },
  c5ridge: { T: [64, E_, 'c5ash', 'N'], E: [E_, 64, 'c5stair', 'W'], A: [100, W_, 'c5d3', 'T'] },
  c5stair: { S: [64, E_, 'c5town', 'N'], W: [W_, 64, 'c5ridge', 'E'], E: [E_, 64, 'c5fall', 'W'], N: [64, W_, 'c5d4', 'T'] },
  c5fall: { T: [64, E_, 'c5site', 'N'], W: [W_, 64, 'c5stair', 'E'] },
  c5d1: { T: [W_, 64, 'c5ash', 'A'], E: [E_, 64, 'c5d2', 'T'] },
  c5d2: { T: [W_, 64, 'c5d1', 'E'] },
  c5d3: { T: [W_, 64, 'c5ridge', 'A'], E: [E_, 64, 'c5site', 'A'] },
  c5d4: { T: [64, E_, 'c5stair', 'N'], N: [64, W_, 'c5d5', 'T'] },
  c5d5: { T: [64, E_, 'c5d4', 'N'] }
});
const C5_IDS = ['c5town', 'c5mist', 'c5rope', 'c5quarry', 'c5site', 'c5ash', 'c5ridge', 'c5fall', 'c5stair', 'c5d0', 'c5d1', 'c5d2', 'c5d3', 'c5d4', 'c5d5'];
for (const k of C5_IDS) C1_SIZE[k] = 128;

// ground: wet slate and moss under low cloud (grey-blue), dark caves
const C5_HIGH = { 0: 'tex5_gravel', 1: 'tex5_mosspath', 4: 'tex5_crag', 9: 'tex5_slate' };
const C5_STONE = { 0: 'tex5_slate', 1: 'tex5_mosspath', 4: 'tex5_crag', 9: 'tex5_gravel' };
const C5_CTINT = { 0: '#3e444c', 1: '#383e46', 9: '#343a40', 4: '#0a0c10', 3: '#28343c' };

/* ---------- 몬스터 10종 · 보스 6 (임시 몸은 2~4장 3D 그림) ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) base = 'raider'; if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], o); };
  mk('c5mason', MT.c3mob ? 'c3mob' : 'raider', { name: '광신 석공' });
  mk('c5sleep', MT.c2run ? 'c2run' : 'zom1', { name: '구름 몽유자', spd: .9 });
  mk('c5watch', MT.c3xbow ? 'c3xbow' : 'raider', { name: '탑 감시병', ranged: true, range: 6, cd: 1.6 });
  mk('c5whip', MT.c3whip ? 'c3whip' : 'raider', { name: '채찍 감독' });
  mk('c5crow', MT.c2jack ? 'c2jack' : 'wolf1', { name: '폭풍 까마귀', spd: 2.4 });
  mk('c5spider', MT.c3rat ? 'c3rat' : 'dog1', { name: '절벽 거미', spd: 2 });
  mk('c5mist', MT.c4wraith ? 'c4wraith' : 'ghost', { name: '안개 망령' });
  mk('c5golem', MT.c3glad2 ? 'c3glad2' : 'raider', { name: '낙석 골렘', spd: .85, armor: .3 });
  mk('c5knight', MT.c2guard ? 'c2guard' : 'skl3', { name: '몰락한 하늘 기사', range: 2 });
  mk('c5yak', MT.c3hyena ? 'c3hyena' : 'wolf1', { name: '짐 끄는 산양소' });
  const lord = (id, base, o) => mk(id, base, Object.assign({ boss: true, elite: true, deadT: 2, scale: (MT[base] && MT[base].scale || 1) * 1.5 }, o));
  lord('c5mbQ', MT.c3mbM ? 'c3mbM' : 'raider', { name: '채석 감독 바르갈', hp: 160000, dmg: 340, spd: 1.2, range: 2.2, cd: 1.2, xp: 3400, r: .95, sb: 'c5quarry' });
  lord('c5mbS', MT.c2mbW ? 'c2mbW' : 'raider', { name: '잠의 파수꾼', hp: 168000, dmg: 350, spd: 1.1, range: 2, cd: 1.2, xp: 3600, r: .95, sb: 'c5sleep' });
  lord('c5mbK', MT.c4mbG ? 'c4mbG' : 'raider', { name: '꺾인 날개의 하늘 기사', hp: 176000, dmg: 360, spd: 1.35, range: 2.3, cd: 1.1, xp: 3800, r: 1, sb: 'c5knight' });
  lord('c5mbD', MT.c4mbJ ? 'c4mbJ' : 'raider', { name: '구름 계단 문지기', hp: 184000, dmg: 370, spd: 1.2, range: 2, cd: 1.15, xp: 4000, r: 1, sb: 'c5door' });
  lord('c5mbM', MT.c4mbS ? 'c4mbS' : 'raider', { name: '첫 탑의 석공', hp: 192000, dmg: 380, spd: 1.15, range: 2.2, cd: 1.2, xp: 4200, r: 1, sb: 'c5mason' });
  lord('nimr', MT.c4mbF ? 'c4mbF' : 'raider', { name: '탑 건축장 니므', hp: 265000, dmg: 410, spd: 1.3, range: 2.3, cd: 1.0, xp: 11000, r: 1.05, sb: 'c5nimr', aura: '120,170,255', deadT: 2.6 });
  Object.assign(STORY_BOSS, {
    c5quarry: { col: '170,170,190', fx: 'fx_dust', strike: '쉬는 자가 모두를 물에 빠뜨린다!', wave: '돌덩이를 굴려라!', call: '일꾼들, 더 빨리 깨라!', adds: ['c5mason', 'c5whip'], lv: 50, rage: '돌이 모자라면 너를 쌓겠다!' },
    c5sleep: { col: '150,150,160', fx: 'fx_dark', strike: '눈을 감아라…', wave: '잿빛 안개가 내려온다…', call: '잠든 자들아, 일어나 걸어라…', adds: ['c5sleep', 'c5sleep'], lv: 52, rage: '모두 잠들면 아무도 절망하지 않는다!' },
    c5knight: { col: '190,210,255', fx: 'fx_lightning', strike: '하늘은 닫혔다!', wave: '날개가 없어도 내려찍을 수는 있다!', call: '기사단이여, 무덤에서 일어나라!', adds: ['c5knight', 'c5crow'], lv: 54, rage: '날지 못한다면 함께 떨어져라!' },
    c5door: { col: '160,170,190', fx: 'fx_dust', strike: '이 계단은 일하는 자만 오른다!', wave: '방패벽을 세워라!', call: '감시병, 쏘아라!', adds: ['c5watch', 'c5watch'], lv: 55, rage: '아무도 꼭대기를 어지럽히지 못한다!' },
    c5mason: { col: '150,160,175', fx: 'fx_explosion', strike: '우리도… 살 줄 알았다', wave: '돌기둥이 무너진다!', call: '무너진 자들아, 다시 쌓아라…', adds: ['c5golem', 'c5mist'], lv: 56, rage: '또 무너질 것이다! 전부!' },
    c5nimr: { col: '120,170,255', fx: 'fx_lightning', strike: '한 층만 더!', wave: '먹구름이여, 이 탑을 감싸라!', call: '석공들아, 더 높이 쌓아라!', adds: ['c5mason', 'c5watch', 'c5golem'], lv: 57, rage: '여기서 멈추면… 그 아이가 헛되이 죽은 것이 된다!' }
  });
  try { Object.assign(BOSS_LINES, {
    c5quarry: { sp1: '그 자리로 돌덩이를 굴린다!', sp3: '채찍이 사방을 휘감는다!', sp2: '일꾼들, 더 빨리 깨라!' },
    c5sleep: { sp1: '네 발밑에 잿빛 잠을 내린다…', sp3: '안개가 사방으로 퍼진다…', sp2: '잠든 자들아, 일어나 걸어라…' },
    c5knight: { sp1: '하늘에서 그 자리로 내리꽂힌다!', sp3: '창이 사방을 휩쓴다!', sp2: '기사단이여, 무덤에서 일어나라!' },
    c5door: { sp1: '그 자리에 방패를 내리찍는다!', sp3: '방패로 사방을 밀어낸다!', sp2: '감시병, 쏘아라!' },
    c5mason: { sp1: '네 머리 위로 탑돌이 떨어진다!', sp3: '돌기둥이 사방으로 쓰러진다!', sp2: '무너진 자들아, 다시 쌓아라…' },
    c5nimr: { sp1: '네가 선 곳에 벼락을 내린다!', sp3: '구름이 사방을 덮친다!', sp2: '석공들아, 더 높이 쌓아라!' }
  }); } catch (_) { }
  setTimeout(() => { try { Object.assign(BP_LINE, {
    c5mbQ: ['쉬는 자가 모두를 물에 빠뜨린다!', '돌이 모자라면 너를 쌓겠다!'],
    c5mbS: ['자거라… 깨어나면 아프다', '모두 잠들면 아무도 절망하지 않는다!'],
    c5mbK: ['하늘은… 닫혔다!', '날지 못한다면 함께 떨어져라!'],
    c5mbD: ['이 계단은 일하는 자만 오른다!', '아무도 꼭대기를 어지럽히지 못한다!'],
    c5mbM: ['우리도… 살 줄 알았다', '또 무너질 것이다! 전부!'],
    nimr: ['비가 오기 전에… 한 층만 더!', '여기서 멈추면… 그 아이가 헛되이 죽은 것이 된다!']
  }); } catch (_) { } }, 0);
})();
Object.assign(C1X_LORD, {
  c5quarry: { type: 'c5mbQ', x: 64, y: 54, lv: 50 },
  c5d1: { type: 'c5mbS', x: 64, y: 62, lv: 52 },
  c5d3: { type: 'c5mbK', x: 64, y: 62, lv: 54 },
  c5stair: { type: 'c5mbD', x: 64, y: 40, lv: 55 },
  c5d4: { type: 'c5mbM', x: 64, y: 60, lv: 56 }
});

/* ---------- 5장 지형 (기존 3D 소품 중 회색 바위·절벽·소나무·마른 나무·돌무더기·비계로) ---------- */
{ const P3 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop3_' + k]), P5 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop5_' + k]), L = (...g) => [].concat(...g);
  // 2026-12-18 2단계: 5장 전용 3D 소품(prop5_*) — 젖은 점판암 바위·절벽, 탑돌 케른, 젖은 침엽수, 누운 관목, 이끼 풀
  const RK = w => P5(w, 'srockA', 'srockA_b', 'srockB', 'srockB_b'), CL = w => P5(w, 'scliffA', 'scliffA_b', 'scliffB', 'scliffB_b'), PN = w => P5(w, 'pine5', 'pine5_b');
  const SH = w => P5(w, 'shrub5', 'shrub5_b'), MS = w => P5(w, 'moss5', 'moss5_b'), CR = w => P5(w, 'cairnA', 'cairnA_b'), BL = w => P5(w, 'blocksA', 'blocksA_b');
  const DD = w => P3(w, 'deadA', 'deadA_b', 'deadB', 'deadB_b');
  const T5 = (edge, far, o) => Object.assign({ edge, far, farD: 3, deep: 0, edgeP: .62 }, o || {});
  C1_THEME.mtn5 = T5(L(PN(.28), RK(.24), SH(.12), MS(.14), CR(.06), P3(.06, 'stumpA', 'stumpA_b'), DD(.1)), L(CL(.55), PN(.3), RK(.15)));
  C1_THEME.ash5 = T5(L(DD(.28), RK(.2), CR(.12), P5(.12, 'bedA', 'bedA_b'), MS(.12), P3(.16, 'debrisA', 'debrisA_b')), L(CL(.6), DD(.4)));
  C1_THEME.site5 = T5(L(BL(.22), P5(.12, 'scaffA', 'scaffA_b'), P5(.1, 'cartA', 'cartA_b'), RK(.18), CR(.08), P3(.1, 'logA', 'logA_b'), MS(.1), SH(.1)), L(CL(.6), RK(.25), BL(.15)), { edgeP: .55 });
  C1_THEME.ridge5 = T5(L(RK(.3), P5(.08, 'flagA', 'flagA_b'), CR(.14), SH(.18), DD(.14), MS(.16)), L(CL(.75), RK(.25)), { edgeP: .55 });
}

/* ---------- 지역 ---------- */
const C5W = (o) => c1Web(Object.assign({ walkTile: 0, base: 0, alt: 9, dirt: .45, lake: 2, gap: 15, blob: [4.5, 8], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0] }, o));
function genC5Town() {   // 미그달: 절벽에 붙은 계단식 마을, 북쪽 끝에서 탑이 구름 속으로 올라간다
  c1Web({ seed: 5505, theme: 'mtn5', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .35, lake: 2, gap: 19, blob: [6.5, 9.5], corr: [3.8, 4.8], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'T',
    spots: [{ id: 'square', name: '탑 아래 광장', x: 64, y: 60, r: 12, t: 0 }, { id: 'tower', name: '구름으로 오르는 탑', x: 64, y: 22, r: 9, t: 0 },
      { id: 'porters', name: '짐꾼들의 쉼터', x: 32, y: 82, r: 7, t: 0 }, { id: 'store', name: '돌 쌓는 마당', x: 98, y: 82, r: 8, t: 9 }],
    mons: [[]],
    decor: ({ R, put }) => {
      const near = (k, x, y, w, d, o) => { for (let r = 0; r <= 8; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU; if (put(k, x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), w, d, 1, o)) return true; } return false; };
      near(ART_MAN.prop5_towerA ? 'prop5_towerA' : 'bld_watchtower_w', 62, 16, 4, 4, ART_MAN.prop5_towerA ? {} : { sc: 2.2 }); near('prop5_scaffA', 54, 24, 2, 2); near('prop5_scaffA_b', 72, 24, 2, 2, { flip: true });
      for (const [x, y] of [[56, 52], [72, 52], [56, 68], [72, 68]]) near(x > 64 ? 'prop5_cairnA_b' : 'prop5_cairnA', x, y, 1, 1, { flip: x > 64 });
      // 2026-12-18 3단계: 미그달 전용 3D 건물 — 순례자 숙소·짐꾼 쉼터·점판암 돌집, 잿빛 잠에 빠진 마을 사람들(청옥을 정화하면 깨어 사라짐)
      const A5 = k => !!ART_MAN[k];
      { let ok = 0; for (const [x, y] of [[26, 76], [34, 68], [24, 88], [40, 96], [90, 70], [100, 88]]) if (!ok && A5('prop5_hallA') && near('prop5_hallA_b', x, y, 3, 3, { flip: x > 64 })) ok = 1; if (!ok) near('bld_u_inn', 26, 76, 4, 4); }
      if (A5('prop5_shelterA')) near('prop5_shelterA', 38, 88, 3, 2); else near('prop_tent', 38, 86, 2, 2);
      if (A5('prop5_houseA')) for (const [x, y, k, f] of [[44, 44, 'A', 0], [84, 44, 'B', 1], [42, 64, 'B', 0], [88, 62, 'A', 1], [50, 90, 'A', 0], [80, 92, 'B', 1], [104, 46, 'A', 1], [24, 50, 'B', 0], [106, 100, 'B', 1], [22, 100, 'A', 0]])
        near('prop5_house' + k + (f ? '_b' : ''), x, y, 3, 3, { flip: !!f });
      if (A5('prop5_sleepA') && !(Q.stage >= 20)) {
        for (const [x, y, k, f] of [[57, 64, 'sleepA', 0], [71, 57, 'sleepA', 1], [61, 72, 'sleepB', 0], [36, 84, 'sleepA', 1], [95, 84, 'sleepB', 1], [99, 77, 'sleepB', 0], [46, 50, 'sleepA', 0], [82, 50, 'sleepB', 1]])
          near('prop5_' + k + (f ? '_b' : ''), x, y, 1, 1, { flip: !!f });
      }
      for (let k = 0; k < 6; k++) near(k % 2 ? 'prop5_blocksA' : 'prop5_blocksA_b', 92 + (k % 3) * 5, 78 + Math.floor(k / 3) * 6, 1, 1, { flip: k % 2 === 0 });
      for (const [x, y] of [[8, 56], [8, 70], [118, 56], [118, 70], [56, 118], [70, 118]]) near('bld_watchtower_w', x, y, 2, 2, { flip: x > 64 });
    } });
}
function genC5Mist() {   // 안개 계곡: 바못에서 올라오는 젖은 계곡, 무너진 첫 번째 탑 터
  C5W({ seed: 5511, theme: 'mtn5', dirt: .5, lv: [47, 49], root: 'T',
    mons: [['c5mist', 'c5yak'], ['c5mist', 'c5spider'], ['c5mist', 'c5yak', 'c5mason']],
    spots: [{ id: 'ruin', name: '무너진 첫 번째 탑 터', x: 64, y: 50, r: 9, t: 9 }, { id: 'ford', name: '안개 낀 여울', x: 34, y: 92, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 8; k++) put(k % 2 ? 'prop3_blocksA' : 'prop3_debrisA', 64 + (R() - .5) * 18, 50 + (R() - .5) * 14, 1, 1, 1, { flip: R() < .5 }); put('prop5_cairnA', 64, 46, 1, 1, 1, { sc: 1.3 }); } });
}
function genC5Rope() {   // 밧줄 다리 협곡: 깎아지른 협곡을 잇는 밧줄 다리들
  C5W({ seed: 5522, theme: 'mtn5', dirt: .45, gap: 14, blob: [4, 7], corr: [3, 4], lv: [48, 50], root: 'W',
    mons: [['c5spider', 'c5crow'], ['c5spider', 'c5mason'], ['c5crow', 'c5spider', 'c5yak']],
    spots: [{ id: 'bridge', name: '밧줄 다리 기둥', x: 60, y: 64, r: 7, t: 9 }, { id: 'nest', name: '까마귀 둥지 바위', x: 96, y: 30, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('prop5_ropeA', 58, 62, 1, 1, 1); put('prop5_ropeA_b', 64, 66, 1, 1, 1, { flip: true }); } });
}
function genC5Quarry() {   // 채석 절벽: 탑에 쓸 돌을 깨는 절벽, 끌려온 일꾼들
  C5W({ seed: 5533, theme: 'site5', dirt: .4, gap: 15, blob: [5.5, 9], lv: [49, 51],
    mons: [['c5mason', 'c5whip'], ['c5mason', 'c5golem'], ['c5whip', 'c5mason', 'c5golem']],
    spots: [{ id: 'face', name: '돌 깨는 절벽', x: 64, y: 50, r: 10, t: 9 }, { id: 'pray', name: '돌 깨는 자리', x: 96, y: 92, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 8; k++) put(k % 2 ? 'prop3_blocksA' : 'prop3_blocksA_b', 64 + (R() - .5) * 18, 54 + (R() - .5) * 14, 1, 1, 1, { flip: R() < .5 }); put('prop5_scaffA', 30, 30, 2, 2, 1); put('prop5_cartA', 90, 90, 1, 1, 1); } });
}
function genC5Site() {   // 탑 기슭 공사장: 비계와 도르래, 돌 수레, 바못에서 온 순례자들
  C5W({ seed: 5544, theme: 'site5', dirt: .35, gap: 15, blob: [5.5, 9], lv: [50, 52],
    mons: [['c5mason', 'c5watch'], ['c5mason', 'c5whip'], ['c5watch', 'c5mason', 'c5yak']],
    spots: [{ id: 'yard', name: '돌 수레 마당', x: 64, y: 64, r: 10, t: 9 }, { id: 'pulley', name: '큰 도르래', x: 30, y: 36, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (const [x, y] of [[58, 58], [70, 58], [58, 70], [70, 70]]) put(x > 64 ? 'prop5_scaffA_b' : 'prop5_scaffA', x, y, 2, 2, 1, { flip: x > 64 }); put('prop5_cartA', 64, 64, 1, 1, 1); put('prop5_cartA_b', 30, 38, 1, 1, 1); } });
}
function genC5Ash() {   // 잠든 비탈: 잿빛 잠에 빠진 사람들, 구름이 땅까지 내려옴
  C5W({ seed: 5555, theme: 'ash5', dirt: .55, lv: [51, 53], root: 'T',
    mons: [['c5sleep', 'c5mist'], ['c5sleep', 'c5crow'], ['c5sleep', 'c5mist', 'c5mason']],
    spots: [{ id: 'sleepers', name: '잠든 사람들의 담요', x: 64, y: 64, r: 9, t: 9 }, { id: 'cave', name: '깊은 잠의 동굴 입구', x: 30, y: 116, r: 5, t: 9 }],
    decor: ({ R, put }) => { for (let k = 0; k < 6; k++) put(k % 2 ? 'prop5_bedA' : 'prop5_bedA_b', 58 + (k % 3) * 5, 60 + Math.floor(k / 3) * 6, 1, 1, 1, { flip: R() < .5 }); } });
}
function genC5Ridge() {   // 바람의 능선: 강풍, 하늘 기사단의 옛 초소와 꺾인 깃발
  C5W({ seed: 5566, theme: 'ridge5', dirt: .5, gap: 14, blob: [4.5, 7.5], corr: [3, 4], lv: [52, 54], root: 'T',
    mons: [['c5crow', 'c5knight'], ['c5crow', 'c5mist'], ['c5knight', 'c5crow', 'c5golem']],
    spots: [{ id: 'post', name: '하늘 기사단 옛 초소', x: 64, y: 54, r: 8, t: 9 }, { id: 'flag', name: '꺾인 깃발', x: 36, y: 30, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('prop3_palisA', 60, 50, 1, 1, 1); put('prop3_palisA_b', 68, 50, 1, 1, 1, { flip: true }); put('prop5_flagA', 36, 28, 1, 1, 1); put('prop5_flagA_b', 64, 56, 1, 1, 1); } });
}
function genC5Fall() {   // 낙석 고개: 탑에서 떨어진 돌이 쌓인 고개, 탑으로 가는 옆길
  C5W({ seed: 5577, theme: 'ridge5', dirt: .5, gap: 14, blob: [4.5, 7.5], lv: [53, 55], root: 'T',
    mons: [['c5golem', 'c5crow'], ['c5golem', 'c5watch'], ['c5golem', 'c5watch', 'c5knight']],
    spots: [{ id: 'pile', name: '떨어진 탑돌 무더기', x: 64, y: 54, r: 9, t: 9 }],
    decor: ({ R, put }) => { for (let k = 0; k < 10; k++) put(['prop5_blocksA', 'prop3_debrisA', 'prop5_blocksA_b'][k % 3], 64 + (R() - .5) * 22, 54 + (R() - .5) * 16, 1, 1, 1, { flip: R() < .5 }); } });
}
function genC5Stair() {   // 구름 계단: 탑 문으로 오르는 마지막 돌계단, 구름 속을 걸음
  C5W({ seed: 5588, theme: 'ridge5', dirt: .3, gap: 15, blob: [5, 8], lv: [54, 56], root: 'S',
    mons: [['c5watch', 'c5knight'], ['c5watch', 'c5golem'], ['c5watch', 'c5knight', 'c5golem']],
    spots: [{ id: 'gate', name: '탑 문', x: 64, y: 30, r: 9, t: 0 }, { id: 'steps', name: '구름 속 돌계단', x: 64, y: 80, r: 7, t: 0 }],
    decor: ({ R, put }) => { for (let k = 0; k < 6; k++) { put('prop5_cairnA', 58, 70 + k * 5, 1, 1, 1); put('prop5_cairnA_b', 70, 70 + k * 5, 1, 1, 1, { flip: true }); } } });
}
// 2026-12-18 점검: 3장 사막 동굴의 갈색 바닥 대신 5장 젖은 점판암 바닥 (어두운 색조는 C5_CTINT)
const C5_CAVE = { 0: 'tex5_slate', 1: 'tex5_gravel', 3: 'tex5_mosspath', 4: 'tex5_crag', 9: 'tex5_slate' };
const C5D = (id, name, gen, o) => Object.assign({ name, town: name, cave: 1, dark: true, big: true, size: 128, bg: 'tex5_slate', tex: C5_CAVE, tint: C5_CTINT, ch1: 1, ch2: 1, gen: () => { gen(); try { c5Grey(); } catch (_) { } } }, o || {});
const C5Z = {
  c5town: { name: '미그달', town: '미그달', big: true, size: 128, bg: 'tex5_slate', tex: C5_STONE, tint: { 4: '#2c3238' }, gen: genC5Town, safe: { x: 64, y: 62, r: 34 }, spawn: { x: 64, y: 70 }, peaceful: true, ch1: 1, ch2: 1 },
  c5mist: { name: '안개 계곡', town: '안개 계곡', big: true, size: 128, bg: 'tex5_gravel', tex: C5_HIGH, tint: { 4: '#2e343a' }, gen: genC5Mist, ch1: 1, ch2: 1 },
  c5rope: { name: '밧줄 다리 협곡', town: '밧줄 다리 협곡', big: true, size: 128, bg: 'tex5_slate', tex: C5_STONE, tint: { 4: '#262c32' }, gen: genC5Rope, ch1: 1, ch2: 1 },
  c5quarry: { name: '채석 절벽', town: '채석 절벽', big: true, size: 128, bg: 'tex5_slate', tex: C5_STONE, tint: { 4: '#3a4046' }, gen: genC5Quarry, ch1: 1, ch2: 1 },
  c5site: { name: '탑 기슭 공사장', town: '탑 기슭 공사장', big: true, size: 128, bg: 'tex5_slate', tex: C5_STONE, tint: { 4: '#343a40' }, gen: genC5Site, ch1: 1, ch2: 1 },
  c5ash: { name: '잠든 비탈', town: '잠든 비탈', big: true, size: 128, bg: 'tex5_gravel', tex: C5_STONE, tint: { 4: '#2a2e32' }, gen: genC5Ash, ch1: 1, ch2: 1 },
  c5ridge: { name: '바람의 능선', town: '바람의 능선', big: true, size: 128, bg: 'tex5_gravel', tex: C5_HIGH, tint: { 4: '#2e343a' }, gen: genC5Ridge, ch1: 1, ch2: 1 },
  c5fall: { name: '낙석 고개', town: '낙석 고개', big: true, size: 128, bg: 'tex5_slate', tex: C5_STONE, tint: { 4: '#30363c' }, gen: genC5Fall, ch1: 1, ch2: 1 },
  c5stair: { name: '구름 계단', town: '구름 계단', big: true, size: 128, bg: 'tex5_gravel', tex: C5_HIGH, tint: { 4: '#363c44' }, gen: genC5Stair, ch1: 1, ch2: 1 },
  c5d0: C5D('c5d0', '젖은 갱도', () => dgBuild({ seed: 5600, style: 'procession', lv: [47, 48], floor: 9, mons: [['c5spider'], ['c5spider', 'c5mist']], edge: [[.5, 'prop3_crockA'], [.3, 'prop_timbers'], [.2, 'prop3_stalA']], edgeP: .4,
    spots: [{ id: 'drip', name: '물이 떨어지는 굴', x: 64, y: 64, r: 6, t: 9 }] })),
  c5d1: C5D('c5d1', '깊은 잠의 동굴', () => dgBuild({ seed: 5611, style: 'cellar', lv: [50, 52], floor: 9, mons: [['c5sleep'], ['c5sleep', 'c5mist']], edge: [[.4, 'prop3_crockA'], [.35, 'prop3_stalA'], [.25, 'prop_timbers']], edgeP: .4,
    spots: [{ id: 'beds', name: '옮겨진 잠든 사람들', x: 64, y: 64, r: 7, t: 9 }] })),
  c5d2: C5D('c5d2', '첫 탑 기초', () => dgBuild({ seed: 5622, style: 'rings', lv: [51, 53], floor: 9, mons: [['c5mist', 'c5golem'], ['c5mist']], edge: [[.4, 'prop3_crockA'], [.3, 'prop_orepile'], [.3, 'prop_timbers']], edgeP: .4,
    spots: [{ id: 'base', name: '무너진 기초석', x: 64, y: 62, r: 8, t: 9 }] })),
  c5d3: C5D('c5d3', '하늘 기사단 납골당', () => dgBuild({ seed: 5633, style: 'catacomb', lv: [52, 54], floor: 9, mons: [['c5knight', 'c5mist'], ['c5knight']], edge: [[.4, 'prop3_crockA'], [.3, 'prop3_stalA'], [.3, 'prop_grave']], edgeP: .35,
    spots: [{ id: 'tomb', name: '기사단장의 관', x: 64, y: 62, r: 7, t: 9 }] })),
  c5d4: C5D('c5d4', '탑 내부', () => dgBuild({ seed: 5644, style: 'rings', lv: [54, 56], floor: 9, mons: [['c5mason', 'c5watch'], ['c5golem', 'c5watch']], edge: [[.5, 'prop3_crockA'], [.5, 'pillar']], edgeP: .4,
    spots: [{ id: 'floor3', name: '탑 3층 · 쓰러진 일꾼의 자리', x: 64, y: 60, r: 8, t: 9 }] })),
  c5d5: C5D('c5d5', '탑 꼭대기', () => dgBuild({ seed: 5655, style: 'summit', lv: [56, 57], floor: 9, cap: 8, mons: [['c5watch', 'c5mason']], edge: [[.3, 'prop5_flagA'], [.25, 'prop5_blocksA'], [.2, 'prop3_crockA'], [.15, 'prop5_cairnA'], [.1, 'prop5_scaffA']], edgeP: .55,
    spots: [{ id: 'top', name: '구름 바로 아래 난간', x: 64, y: 60, r: 9, t: 9 }] }),
    { boss: { type: 'nimr', x: 64, y: 58, lvl: 57 }, bossAt: 19, stone: 'sapphire', down: '탑 건축장 니므가 무릎을 꿇었습니다. 탑을 쌓던 소리가 멎습니다!' })
};
for (const [id, z] of Object.entries(C5Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, Object.keys(C1_GATES[id])[0]); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } if (!z.spawn) z.spawn = { x: 64, y: 66 }; ZONES[id] = z; }
try { Object.assign(WORLD.zones, { c5ridge: [12, 2], c5stair: [13, 2], c5fall: [14, 2], c5d4: [15, 2], c5d5: [16, 2], c5ash: [12, 3], c5town: [13, 3], c5site: [14, 3], c5d3: [15, 3], c5d0: [16, 3],
  c5mist: [12, 4], c5rope: [13, 4], c5quarry: [14, 4], c5d1: [15, 4], c5d2: [16, 4] }); WORLD.towns.c5town = 1; } catch (_) { }
try { const B = {}; for (const k of C5_IDS) B[k] = k === 'c5town' ? 'c5town' : k === 'c5d5' ? 'c5boss' : C5Z[k].cave ? 'c5cave' : 'c5field'; Object.assign(BGM_ZONE, B); } catch (_) { }   // 5장 전용 곡 (2026-12-19)
try { const t = STONES.find(s => s.id === 'sapphire'); if (t) { t.where = '먹구름 산맥 · 미그달의 탑 꼭대기'; t.foe = '절망의 가디언 · 탑 건축장 니므'; } } catch (_) { }
try { if (!TV_CH.some(c => c[0] === 'c5')) TV_CH.push(['c5', '5장 · 하늘의 절망']); } catch (_) { }

/* ---------- 미그달 사람들 (그림은 예전 5장·4장 3D 사람을 빌려 씀) ---------- */
setTimeout(() => {
  const N5 = (id, name, spr, x, y, fx, lines) => { NPC_NAME[id] = name; return { id, name, spr, x, y, reach: 1.6, fx, lines }; };
  npcList(C5_TOWN, [
    N5('c5bar', '늙은 짐꾼 바르', 'npc_c5bar', 58.6, 70.4, 1, () => Q.stage >= 20 ? '<p>짐을 내려놓으니 허리가 펴지는구먼. 하늘이 이렇게 넓은 줄 몰랐네.</p>' : '<p>가랑비만 내려도 다들 돌을 한 짐씩 더 진다네. 그해 여름 비를 아직 못 잊은 게지. 나도… 그렇고.</p>'),
    N5('c5teo', '탑 감독관 테오', 'npc_c5teo', 66.4, 56.4, -1, () => Q.stage >= 20 ? '<p>쌓는 소리가 멎으니 처음으로 바람 소리가 들리오.</p>' : '<p>일꾼이 모자라오. 다들 잿빛 잠에 빠져 버리니까. 쉬면 끝이오. 쉬면 하늘이 비었다는 걸 인정해야 하니까.</p>'),
    N5('c5mika', '깨어 있는 아이 미카', 'npc_c5mika', 70.4, 66.4, -1, () => Q.stage >= 20 ? '<p>엄마가 깼어요! 일어나서 제일 먼저 하늘을 봤어요.</p>' : '<p>다들 잠들었어요. 엄마도요. 저는… 무서워서 못 자요. 잠들면 안 깨어날까 봐요.</p>'),
    N5('c5nathan', '바못에서 온 순례자 나단', 'npc_c4nathan', 60.4, 54.4, 1, () => Q.stage >= 20 ? '<p>언덕에 제단을 다시 쌓는다기에 돌을 나르고 있소. 이상하지. 이번 돌은 하나도 무겁지 않구려.</p>' : '<p>바못에서는 사람에게 엎드리더니, 여기서는 탑에 엎드리고 있소. …엎드리는 곳만 바뀌었구려.</p>')
  ]);
  npcList('c5d5', [N5('c5grey', '회색 망토의 사내', 'npc_bel', 64.4, 56.4, 1, () => '<p>(대답이 없다. 두건 그늘 속에서 시선만 느껴진다.)</p>')].map(n => Object.assign(n, { show: () => !Q.c5bel && !C5_CSON && !Q.cs5top })));
}, 0);

/* ---------- 5장 이야기 (제17~20단계) ---------- */
setTimeout(() => {
  const T = C5_TOWN, H = C1_TOWN, PR = (n, txt) => `<p class="lore">— 탑돌의 기도 ${n} —</p>${txt}`;
  STORY[17] = [
    { t: 'talk', npc: 'orna', zone: H, title: '길잡이 오르나에게 아벨의 마지막 일지 받기', hint: '하울 마을 광장 · 제단 옆',
      d: `<p>바못의 남은 신자들이 대신전 성소를 치우다가 이걸 찾아 보냈네. 아벨의 일지… 마지막 한 장일세.</p><p class="lore">— 아벨의 일지 8 —</p><p class="lore">회색 망토의 그가 북쪽 구름 끝으로 간다 했다. 그곳 사람들은 제 손으로 쌓은 탑이 저희를 지켜 준다고 믿는다 한다. 나는… 따라가지 않겠다. 나는 이미 너무 높이 올라왔다.</p><p>아벨이 쓰러지자 바못 사람들은 엘이 처음부터 없었다고 말하기 시작했네. 그러고는 저마다 제 소견에 옳은 대로, 믿고 싶은 것을 만들어 믿더군. 그중 몇이 북쪽 산의 높은 탑을 찾아 떠났다네. 그 탑이라면 지켜 줄 거라며.</p><p>그 산 위로 먹구름이 걷히지 않은 지 사십 년일세. 하늘의 청옥이 거기 있을 게야. 바못 북쪽 젖은 갱도로 가 보게.</p>` },
    { t: 'go', zone: 'c5d0', x: 64, y: 64, r: 10, title: '바못 북쪽 젖은 갱도로 들어가기', hint: '바못(4장 마을) 북쪽 끝 동편 갱도 입구' },
    { t: 'read', zone: 'c5mist', x: 64, y: 50, name: '무너진 첫 번째 탑 터', title: '안개 계곡의 무너진 첫 번째 탑 터 살펴보기', hint: '젖은 갱도 동쪽 → 안개 계곡 · 빛기둥',
      d: `<p>안개 속에 거대한 돌무더기가 있다. 탑이었던 것이다. 돌마다 이름이 새겨져 있다. 맨 아래 깔린 큰 돌만은 탑보다 훨씬 오래되었다. 불에 그을린 자국이 있는, 옛 제단의 돌이다.</p>` + PR(1, '<p class="lore">엘이여, 오늘 아침에도 해를 주셔서 고맙습니다. 저희는 아무것도 한 것이 없는데.</p>') },
    { t: 'kill', zone: 'c5mist', n: 20, title: '안개 계곡의 망령과 짐승 쫓아내기', hint: '안개 계곡 어디서든' },
    { t: 'read', zone: 'c5rope', x: 60, y: 64, name: '밧줄 다리 기둥', title: '밧줄 다리 협곡의 다리 기둥 살펴보기', hint: '안개 계곡 동쪽 → 밧줄 다리 협곡 · 빛기둥',
      d: `<p>밧줄 다리를 붙든 굵은 나무 기둥. 칼로 새긴 글씨가 빗물에 번져 있다.</p>` + PR(2, '<p class="lore">비가 그치지 않는다. 밭이 잠기고 집이 잠겼다. 엘께서는 말씀이 없으시다. 더 높은 곳으로 가야 산다.</p>') },
    { t: 'talk', npc: 'c5bar', zone: T, title: '미그달 입구의 늙은 짐꾼 바르 만나기', hint: '밧줄 다리 협곡 북쪽 → 미그달',
      d: `<p>순례자인가? 아니, 짐을 안 졌구먼. …여기 오는 사람은 다 돌을 지러 오지. 저 탑 보이나? 구름 속으로 들어간 저 끝 말일세.</p><p>사십 년 전 여름에 큰비가 왔네. 밭도 집도 다 잠겼지. 높이 쌓아야 산다기에 너도나도 돌을 졌어. 비는 진작 그쳤는데… 손은 못 멈추겠더군. 언제 또 쏟아질지 모르니까.</p><p>이제는 다들 저 탑에 대고 절을 하네. 탑이 우리를 지키신다고. …나도 한다네. 안 하면 잠이 안 와서.</p>`,
      ch: [{ label: '해가 마지막으로 뜬 게 언제였나요?', reply: `<p>…큰비가 오기 전이었지. 그때는 아침마다 언덕에 올라 다 같이 노래를 했네. 해를 주셔서 고맙다고. 무슨 노래였더라… 이제는 가락도 가물가물하구먼.</p>` }] },
    { t: 'talk', npc: 'c5teo', zone: T, title: '탑 감독관 테오 만나기', hint: '미그달 · 탑 아래 광장',
      d: `<p>일꾼이 모자라오. 반은 잿빛 잠에 빠졌고, 나머지 반은 채석 절벽에서 돌을 깨다 쓰러지오. 감독 바르갈은 쉬는 자를 채찍으로 깨우지.</p><p>당신이 정말 가디언이라면, 채석 절벽부터 가 보시오. 거기 끌려간 사람들이… 아니, 돌이 더 필요하단 뜻이오. 돌이.</p>`,
      done: () => { Q.stage = 18; $('quest').dataset.sig = ''; persist(); toast('임무: 채석 절벽의 감독 바르갈 막기', 'gold'); } }
  ];
  STORY[18] = [
    { t: 'kill', zone: 'c5quarry', n: 1, only: 'c5mbQ', title: '채석 절벽에서 채석 감독 바르갈 쓰러뜨리기', hint: '밧줄 다리 협곡 동쪽 → 채석 절벽 · 돌 깨는 절벽' },
    { t: 'read', zone: 'c5quarry', x: 96, y: 92, name: '돌 깨는 자리', title: '일꾼들이 돌 깨던 자리 살펴보기', hint: '채석 절벽 남동쪽 · 빛기둥',
      d: `<p>쇠사슬이 풀린 일꾼들이 주저앉아 숨을 고른다. 그들이 앉아 있던 돌에 끌로 판 글이 있다.</p>` + PR(3, '<p class="lore">돌을 하나 쌓을 때마다 물에서 한 걸음 멀어진다. 쉬는 자는 모두를 물에 빠뜨리는 자다.</p>') },
    { t: 'talk', npc: 'c5nathan', zone: T, title: '바못에서 온 순례자 나단 만나기', hint: '미그달 · 탑 아래 광장 서쪽',
      d: `<p>가디언! 바못에서 보았지요. 나단이오, 빵 팔던. …대언자가 쓰러진 날, 우리는 엘이 처음부터 없었다고 생각했소. 그래서 저마다 믿고 싶은 것을 만들어 믿었지. 나는 이 탑을 골랐소. 저 탑이라면 우릴 지켜 줄 것 같아서.</p><p>그런데 탑이 한 층 높아질 때마다 사람이 하나씩 쓰러지오. 옆 사람이 쓰러져도 아무도 돌아보지 않소. 다들 손에 든 돌만 보고 있거든. …그 쓰러진 여인의 딸이 저기서 며칠째 도와 달라고 외치고 있소. 나도… 못 들은 척했소.</p>` },
    { t: 'kill', zone: 'c5site', n: 20, title: '탑 기슭 공사장의 감시병과 석공 쫓아내기', hint: '미그달 동쪽 → 탑 기슭 공사장 어디서든' },
    { t: 'talk', npc: 'c5mika', zone: T, title: '깨어 있는 아이 미카의 부탁 듣기', hint: '미그달 · 탑 아래 광장 동쪽',
      d: `<p>엄마가 잠들었어요. 잠든 비탈에서 돌을 지다가요. 잠든 사람들은 다 비탈 아래 동굴로 옮겨졌어요. 파수꾼이 지킨대요. "자는 게 낫다, 깨어나면 아프니까" 그런대요.</p><p>…저는 무서워서 못 자요. 잠들면 안 깨어날까 봐요. 엄마를 깨워 주세요.</p>` },
    { t: 'kill', zone: 'c5d1', n: 1, only: 'c5mbS', title: '깊은 잠의 동굴에서 잠의 파수꾼 쓰러뜨리기', hint: '미그달 서쪽 → 잠든 비탈 → 남쪽 동굴 입구' },
    { t: 'read', zone: 'c5d1', x: 64, y: 64, name: '옮겨진 잠든 사람들', title: '잠든 사람들 곁 살펴보기', hint: '깊은 잠의 동굴 · 빛기둥',
      d: `<p>담요를 덮은 사람들이 줄지어 누워 있다. 숨은 쉬지만 눈을 뜨지 않는다. 한 사람의 손에 쥔 돌조각에 글이 있다.</p>` + PR(6, '<p class="lore">탑이 높아질수록 구름도 짙어진다. 이제 아무도 하늘을 보지 않는다. 탑을 본다. 탑이 우리를 지키신다.</p>') },
    { t: 'read', zone: 'c5d2', x: 64, y: 62, name: '무너진 기초석', title: '동굴 동쪽 첫 탑 기초 살펴보기', hint: '깊은 잠의 동굴 동쪽 → 첫 탑 기초 · 빛기둥',
      d: `<p>지금 탑보다 훨씬 오래된 기초석. 첫 번째 탑의 밑동이다. 무너질 때 묻힌 사람들의 연장이 그대로 흩어져 있다. 지금 탑이 처음이 아니었다. 그 전에도 사람들은 쌓았고, 무너졌고, 다시 쌓았다.</p>` },
    { t: 'read', zone: 'c5ridge', x: 36, y: 30, name: '꺾인 깃발', title: '바람의 능선 하늘 기사단 옛 초소 살펴보기', hint: '잠든 비탈 북쪽 → 바람의 능선 · 북서쪽 빛기둥',
      d: `<p>강풍에 꺾인 깃대. 하늘 기사단의 날개 문장이 찢어진 채 펄럭인다. 깃대 아래 돌에 새긴 글.</p>` + PR(5, '<p class="lore">회색 망토의 손님이 푸른 돌을 주었다. 비석에 박자 비가 그쳤다. 그러나 구름은 걷히지 않았다.</p>') },
    { t: 'kill', zone: 'c5d3', n: 1, only: 'c5mbK', title: '하늘 기사단 납골당에서 꺾인 날개의 하늘 기사 쓰러뜨리기', hint: '바람의 능선 북동쪽 → 하늘 기사단 납골당',
      done: () => { Q.stage = 19; $('quest').dataset.sig = ''; persist(); toast('임무: 구름 계단을 올라 탑으로', 'gold'); } }
  ];
  STORY[19] = [
    { t: 'kill', zone: 'c5fall', n: 20, title: '낙석 고개의 골렘과 감시병 쫓아내기', hint: '탑 기슭 공사장 북쪽 → 낙석 고개 어디서든' },
    { t: 'kill', zone: 'c5stair', n: 1, only: 'c5mbD', title: '구름 계단의 문지기 쓰러뜨리기', hint: '미그달 북쪽 → 구름 계단 · 탑 문' },
    { t: 'kill', zone: 'c5d4', n: 1, only: 'c5mbM', title: '탑 내부에서 첫 탑의 석공 쓰러뜨리기', hint: '구름 계단 북쪽 → 탑 내부' },
    { t: 'read', zone: 'c5d4', x: 64, y: 60, name: '쓰러진 일꾼의 자리', title: '탑 3층 쓰러진 일꾼의 자리 살펴보기', hint: '탑 내부 · 빛기둥',
      d: `<p>계단참 구석, 돌가루 위에 작은 신발 한 짝. 다시 쌓아 올린 벽 한가운데에 벽돌 하나가 빠져 있다. 누군가 그 벽돌만 꺼내 간 자리다.</p>` + PR(4, '<p class="lore">벽이 무너졌다. 아이가 그 아래에 있었다. 여기서 멈추면, 그 아이는 무엇을 위해 죽은 것인가.</p>') },
    { t: 'read', zone: 'c5d5', x: 64, y: 60, r: 3, name: '구름 바로 아래 난간', title: '탑 꼭대기에 오르기', hint: '탑 내부 북쪽 → 탑 꼭대기', d: c5Top() },
    { t: 'boss', zone: 'c5d5', type: 'nimr', title: '탑 꼭대기에서 탑 건축장 니므 막기', hint: '탑 꼭대기' }
  ];
  STORY[20] = [...PURIFY_STEPS('sapphire'),
    { t: 'talk', npc: 'c5mika', zone: T, title: '미그달의 미카에게 돌아가기', hint: '미그달 · 탑 아래 광장 동쪽',
      d: `<p>엄마가 깼어요! 니므 할아버지가 엄마를 업고 언덕까지 같이 올라가 줬어요. 할아버지가 탑에서 내려온 건 사십 년 만이래요.</p><p>탑에서 헐어 낸 돌로 무너진 집을 고치고, 언덕에는 제단도 다시 쌓았어요. 오늘 아침에 다 같이 거기서 노래했어요. 해가 떠서요.</p><p>제가 할아버지한테 물어봤어요. 이제 탑이 없는데 안 무섭냐고요. 그랬더니 웃으면서 그랬어요. "아무것도 안 했는데 먼저 와 계시더구나. 그래서 고마워서 노래하는 거란다."</p>` }
  ];
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage < 17 || Q.stage > 20) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage === 20) showDialog('길잡이 오르나', sub, `<p>하늘의 청옥이 맑아졌구먼. 살려고 쌓은 탑이 어느새 엘의 자리에 앉아 있었네. 두려움이 그런 게야. 한 층만 더, 한 층만 더… 그러느라 위를 볼 틈이 없어지지.</p><p>해는 그들이 무얼 해서 받은 것이 아니었네. 쌓기 전에도, 쌓는 동안에도, 구름 위에 늘 떠 있었지. 엘은 우리가 올라가 닿는 분이 아니라, 먼저 와 계신 분일세.</p><p>그러니 받은 사람이 할 일은 하나뿐이지. 고맙다고 노래하는 것. …이것도 받아 두게.</p>`,
      [{ label: '받기', fn: () => { P.gold += 3800; P.pots.hp += 6; P.pots.mp += 6; Q.stage = 21; persist(); toast('제5장 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); try { stvCh6(); } catch (e) { console.warn('stv', e); } } }]);
    else ot();
  };
}, 80);

/* ---------- 탑 꼭대기: 회색 망토의 첫 등장 → 건축장 니므 (보스는 이 장면이 끝나야 나타남) ---------- */
function c5Top() {
  if (Q.cs5top) return `<p>(회색 망토의 사내는 구름 속으로 사라졌다. 난간에는 푸른빛이 스민 깃털 하나만 남았다.)</p>` + PR7();
  return `<p>구름이 바로 머리 위까지 내려앉은 탑 꼭대기. 바람 소리뿐이다. 난간 끝에 회색 망토의 사내가 등을 돌린 채 서 있다.</p>`
    + `<p><b>회색 망토의 사내</b>: "여기까지 올라왔군. 가디언."</p>`
    + `<p>(그가 돌아선다. 얼굴은 두건 그늘에 가려 보이지 않는다.)</p>`
    + `<p><b>회색 망토의 사내</b>: "보석을 네 개나 모았지. 그래서, 세상은 나아졌나?"</p>`
    + `<p><b>회색 망토의 사내</b>: "바르톨은 백성을 지키려 했고, 아벨은 사람들을 살리려 했다. 이들은 그저 살고 싶었을 뿐이다. 나는 비를 그치게 해 주었을 뿐이야."</p>`
    + `<p><b>회색 망토의 사내</b>: "그는 스스로 높아지려 했고, 이들은 스스로 올라가려 한다. …너는 어디로 가고 있지?"</p>`
    + `<p>(당신이 다가서자, 그는 구름 속으로 한 걸음 물러나 사라진다. 그 자리에 푸른빛이 스민 깃털 하나가 떨어져 있다.)</p>`
    + PR7() + `<p><b>건축장 니므</b>(탑 안쪽에서 걸어 나오며): "언제 또… 그 비가 쏟아질지 몰라. …한 층만 더."</p>`;
}
function PR7() { return `<p class="lore">— 탑돌의 기도 7 —</p><p class="lore">언제 또 그 비가 쏟아질지 모른다. 한 층만 더. 한 층만… (글이 끊김)</p>`; }
{ const bw = bossWanted; bossWanted = function () { if (zoneId === 'c5d5' && !Q.c5bel) return false; return bw.apply(this, arguments); }; }
// 탑 꼭대기 장면을 읽고 나면 회색 망토는 사라지고 건축장이 나타난다
{ const sc = storyCur; let fired = 0;
  setInterval(() => { try { if (zoneId !== 'c5d5' || Q.stage !== 19 || Q.c5bel) { fired = 0; return; } const s = sc(); if (s && s.t === 'boss' && s.zone === 'c5d5' && !fired) { fired = 1; Q.c5bel = 1; persist(); flash(.3, '160,190,255'); shake(6);
      later(1.2, () => { try { if (!monsters.some(m => m.alive && m.type === 'nimr')) spawnBoss(); } catch (_) { } }); } } catch (_) { } }, 300); }
// 니므의 마지막 말 (청옥이 빠지고 제 모습으로 돌아와 쓰러진다)
let C5_LAST = 0;
{ const k0 = kill; kill = function (m) { if (m && m.type === 'nimr' && zoneId === 'c5d5' && Q.stage === 19) C5_LAST = 1; return k0.apply(this, arguments); }; }
{ const sg = stoneGain; stoneGain = function (id) {
    if (!(id === 'sapphire' && C5_LAST)) return sg.apply(this, arguments); C5_LAST = 0;
    DLG_MODE = 'npc'; showDialog('니므', '탑 꼭대기', `<p>(비석에 박혀 있던 푸른 돌이 떨어져 구른다. 탑을 쌓던 소리가 한꺼번에 멎는다. 돌가루를 뒤집어쓴 늙은 석공이 무릎을 꿇는다. 품에 낡은 벽돌 하나를 안고 있다.)</p><p>…조용하구먼. 이 탑이 조용한 건, 사십 년 만이오.</p><p>살려고 쌓았소. 그해 여름에는 정말 모두 잠길 것 같았으니까. 그런데 비가 그친 뒤에도 손을 멈출 수가 없었소. 멈추면… 이 벽돌이… (말을 잇지 못하고 벽돌을 쓰다듬는다. 서툰 글씨로 이름 하나가 새겨져 있다.)</p><p>가디언. 저 푸른 돌 속에 무엇이 들었는지, 나는 차마 보지 못했소. 당신이… 보아 주시오.</p>`,
      [{ label: '…', fn: () => { closeDialog(); toast('니므가 사십 년 만에 손을 멈추었습니다', 'gold'); tgStoneDrop(id, sg); } }]); }; }
{ const t0 = toast; toast = function (msg) { if (msg === '하울 마을의 오르나에게 돌아가세요.' && zoneId === 'c5d5') msg = '하울 마을 제단으로 돌아가 하늘의 청옥을 정화하세요.'; return t0.apply(this, [msg, ...[].slice.call(arguments, 1)]); }; }

/* ---------- 비와 낮은 구름 (5장 바깥 지역) ---------- */
const C5RAIN = []; for (let i = 0; i < 110; i++) C5RAIN.push([Math.random(), Math.random(), .6 + Math.random() * .6]);
{ const R5 = render; render = function () { const r = R5.apply(this, arguments);
    try { if (zoneId && /^c5/.test(zoneId) && !(ZONE && ZONE.cave) && typeof ctx !== 'undefined') { const W = ctx.canvas.width, H = ctx.canvas.height, t = (typeof time === 'number' ? time : 0);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .1; ctx.fillStyle = '#5a6878'; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = .28; ctx.strokeStyle = '#c8d4e0'; ctx.lineWidth = 1; ctx.beginPath();
        for (const [a, b, s] of C5RAIN) { const x = ((a * W + t * 90 * s) % (W + 60)) - 30, y = ((b * H + t * 620 * s) % (H + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 5 * s, y + 16 * s); }
        ctx.stroke(); ctx.restore(); } } catch (_) { }
    return r; }; }

/* ===== 2026-12-18 장마다 마지막 선택: 엘의 길 / 회색 망토의 길 =====
   보석을 엘의 제단에 올리면 두 길 중 하나를 고른다(되돌릴 수 없음).
   엘의 길: 보석을 엘께 맡겨 정화 — 은혜 +1 (최대 생명력 +5%).
   회색 망토의 길: 보석의 속삭임을 받아들여 그 힘을 제 것으로 — 그림자 +1 (공격력 +8%, 최대 생명력 -3%).
   쌓인 은혜·그림자는 마지막 장의 결말을 가른다. */
PURIFY.sapphire = PURIFY.sapphire || { w: '아무도 너를 지켜 주지 않는다. 그러니 네 손으로 쌓아라. 한 층만 더.', good: '제가 쌓은 것이 아니라, 먼저 와 계신 엘을 의지합니다', bad: '그래, 내 손으로 쌓은 것만 믿겠다', ok: '먼저 와 계셨다는 고백에 보석을 덮은 구름이 걷히고, 맑은 하늘빛이 돌아옵니다.' };
function pathCount(k) { const p = (Q && Q.path) || {}; return Object.values(p).filter(v => v === k).length; }
{ const pd = purifyDialog; purifyDialog = function (id) {
    const st = STONES.find(x => x.id === id), p = PURIFY[id]; if (!st || !p) return pd.apply(this, arguments);
    Q.path = Q.path || {};
    DLG_MODE = 'npc';
    showDialog('엘의 제단 · 마지막 선택', st.n0, `<div class="stoneGot"><span class="gem corrupt" style="${stoneCss(id)}"></span><div><p>제단 위에 보석을 올려놓자, 보석 속에서 ${st.sin}이 속삭입니다.</p><p class="q">"${p.w}"</p><p>당신 앞에 두 길이 있습니다. 이 선택은 되돌릴 수 없습니다.</p>
      <p style="font-size:12px;color:#b8a888">엘의 길 · 은혜 +1 (최대 생명력 +5%)<br>회색 망토의 길 · 그림자 +1 (공격력 +8%, 최대 생명력 -3%)<br>쌓인 은혜와 그림자는 마지막 장의 결말을 가릅니다.</p></div></div>`,
      [{ label: `엘의 길 — ${p.good}`, fn: () => { Q.path[id] = 'el'; purifyOk(id); try { recalc(); } catch (_) { } } },
       { label: `회색 망토의 길 — ${p.bad}`, fn: () => showDialog('회색 망토의 길', st.n0, `<p>보석의 속삭임이 커집니다. 손안의 보석이 따뜻하게 맥박칩니다. 이 힘이면 무엇이든 할 수 있을 것 같습니다.</p><p class="lore">정말 이 길을 따르겠습니까? 되돌릴 수 없습니다.</p>`,
           [{ label: '이 힘을 내 것으로 삼는다', fn: () => pathBel(id) }, { label: '다시 생각한다', ghost: true, fn: () => purifyDialog(id) }]) }]);
  }; }
function pathBel(id) {
  const st = STONES.find(x => x.id === id), p = PURIFY[id]; Q.path = Q.path || {}; Q.path[id] = 'bel';
  purifyOk(id); try { recalc(); } catch (_) { }
  flash(.4, '90,90,110'); sfx('boom');
  showDialog('회색 망토의 길', `${st.ch} · ${st.el}의 보석`, `<div class="stoneGot"><span class="gem" style="${stoneCss(id)};filter:grayscale(.7) brightness(.75)"></span><div><p class="lore">보석의 속삭임이 잦아들지 않은 채 당신 손안으로 스며듭니다. 빛 대신 회색 안개가 보석을 감쌉니다. 어디선가 낮은 웃음소리가 들린 것 같습니다.</p><h3 style="color:#a8a8b8">${st.n}</h3>
    <p><b>보석의 힘</b> · ${st.bt}</p><p><b>그림자 +1</b> · 공격력 +8% · 최대 생명력 -3% (지금까지 그림자 ${pathCount('bel')} · 은혜 ${pathCount('el')})</p><p class="res">엘의 인장에 끼워야 힘이 깨어납니다.</p></div></div>`,
    [{ label: '확인', fn: closeDialog }]);
}
{ const rc = recalc; recalc = function () { rc.apply(this, arguments); try { if (!P || !Q || !Q.path) return; const el = pathCount('el'), bel = pathCount('bel'); if (!el && !bel) return;
      const f = 1 + .05 * el - .03 * bel; P.maxhp = Math.max(1, Math.round(P.maxhp * f)); if (P.hp > P.maxhp) P.hp = P.maxhp; P.power = P.power * (1 + .08 * bel); } catch (_) { } }; }

/* ---------- 2026-12-18 2단계: 지도 밖 테두리 ----------
   4장에서 복사해 온 ch2(사막) 표시를 떼어 낸다: 그대로 두면 테두리 바위·마른 나무가 모래빛으로 물들고 화면에 따뜻한 사막빛이 덮인다.
   지도 밖은 숲 대신 젖은 점판암 바위·절벽·젖은 침엽수로 그린다. */
for (const k of C5_IDS) if (ZONES[k]) delete ZONES[k].ch2;
{ const dt = drawTree; drawTree = function (c, o) {
    if (!ZONE || typeof zoneId !== 'string' || !zoneId.startsWith('c5') || ZONE.cave) return dt.apply(this, arguments);
    const v = o.v, w = v * 11 % 1, pick = v < .3 ? 'srockA' : v < .55 ? 'srockB' : v < .74 ? 'scliffB' : v < .8 ? 'scliffA' : 'pine5';
    const k = 'prop5_' + pick + (w > .5 ? '_b' : ''), S = SPR[k]; if (!S || !S.img) return dt.apply(this, arguments);
    const tree = pick === 'pine5', cliff = pick.startsWith('scliff');
    const sc = (tree ? .78 + w * .2 : cliff ? .85 + w * .2 : 1.15 + (v * 13 % 1) * .35) * o.s, sx = isoX(o.x, o.y), sy = isoY(o.x, o.y);
    shadow(c, sx, sy, (tree ? 14 : cliff ? 26 : 20) * o.s);
    const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * sc * .42, S.h * sc * .92));
    drawSpr(c, k, sx, sy + (tree ? 3 : 6), { scale: sc, flip: v * 7 % 1 > .5, alpha: al == null ? undefined : al });
  }; }

/* ---------- 2026-12-18 3단계: 탑 꼭대기 회색 망토 장면을 음성 컷신으로 ----------
   난간에 닿으면 글 대화창 대신 장면이 흐른다: 회색 망토가 말을 걸고, 다가오고, 안개 속으로 사라진다. 그 뒤 니므의 목소리가 탑 안에서 울린다.
   이름은 끝까지 '회색 망토의 사내'로만 나온다. 장면은 한 번만(Q.cs5top), 건너뛰면 남은 글만 보인다. */
var C5_CSON = 0;
// 장면 동안 새로 다가오는 몬스터도 난간 근처에서 물린다
setInterval(() => { try { if (!C5_CSON) return; for (let i = monsters.length - 1; i >= 0; i--) { const m = monsters[i]; if (m.alive && !m.def.boss && dxy(m.x, m.y, 64.4, 56.4) < 18) monsters.splice(i, 1); } } catch (_) { } }, 250);
setTimeout(() => { try { CS_KEYS.c5top = ['c5v_bel1', 'c5v_bel2', 'c5v_bel3', 'c5v_bel4b', 'c5v_bel5', 'c5v_nimr2']; } catch (_) { } }, 0);
function csC5Top(done) {
  const bx = 64.4, by = 56.4; let bel; C5_CSON = 1;
  csRun('c5top', async () => {
    // 장면 동안 난간 둘레의 몬스터는 물러난다(조용히 사라짐, 전리품 없음)
    for (let i = monsters.length - 1; i >= 0; i--) { const m = monsters[i]; if (m.alive && !m.def.boss && dxy(m.x, m.y, bx, by) < 16) monsters.splice(i, 1); }
    csLockPlayer(bx, by); csCamTo((P.x + bx) / 2, (P.y + by) / 2, 1.3);
    bel = csActor({ base: 'npc_bel', x: bx, y: by, scale: 1.25, spd: .55 }); csFaceTo(bel, bx - 2, by - 2);
    await csWait(1.5);
    csSay(bel, '회색 망토의 사내', '여기까지 올라왔군. 가디언.', 2.9, 'c5v_bel1'); await csWait(3.1);
    csFaceTo(bel, P.x, P.y); await csWait(.5);
    csSay(bel, '회색 망토의 사내', '보석을 네 개나 모았지. 그래서, 세상은 나아졌나?', 4.9, 'c5v_bel2'); await csWait(5.2);
    csWalk(bel, [[bx + (P.x - bx) * .35, by + (P.y - by) * .35]], .5); await csUntil(() => !bel.path, 3); csFaceTo(bel, P.x, P.y);
    csSay(bel, '회색 망토의 사내', '바르톨은 백성을 지키려 했고, 아벨은 사람들을 살리려 했다.', 4.9, 'c5v_bel3'); await csWait(5.2);
    csSay(bel, '회색 망토의 사내', '이들은 그저 살고 싶었을 뿐이다. 나는 비를 그치게 해 주었을 뿐이야.', 5.7, 'c5v_bel4b'); await csWait(6.0);
    csSay(bel, '회색 망토의 사내', '그는 스스로 높아지려 했고, 이들은 스스로 올라가려 한다. …너는 어디로 가고 있지?', 7.1, 'c5v_bel5'); await csWait(7.5);
    csCap('', ''); csMistAt(bel.x, bel.y, 28, '150,170,210'); bel.fade = -1.1; await csWait(1.6);
    try { flash(.18, '160,190,255'); } catch (_) { }
    csCap('', '(그 자리에 푸른빛이 스민 깃털 하나가 떨어져 있다.)'); await csWait(2.6);
    csCamTo(64, 50, 1.2); csCap('건축장 니므 (탑 안쪽에서)', '언제 또… 그 비가 쏟아질지 몰라. …한 층만 더.'); csVo('c5v_nimr2'); await csWait(7.2);
    csCap('', '');
  }, () => { C5_CSON = 0; Q.cs5top = 1; persist(); if (done) Promise.resolve().then(done); });
}
{ const sd = storyDialog; storyDialog = function (s, who) {
    if (s && s.zone === 'c5d5' && s.t === 'read') { if (C5_CSON) return; if (!Q.cs5top && typeof csRun === 'function' && !CS.on) { csC5Top(() => sd(Object.assign({}, s, { d: c5Top() }), who)); return; } if (Q.cs5top) return sd(Object.assign({}, s, { d: c5Top() }), who); }
    return sd.apply(this, arguments); }; }

// 2026-12-18 3단계: 미그달 NPC 3D (바르·테오·미카) 대기 동작
setTimeout(() => { const M = {"npc_c5bar_idle_SE": {"ax": 44.7, "ay": 132.8, "fw": 60, "fh": 134, "ms": 143, "n": 24, "cols": 6}, "npc_c5teo_idle_SE": {"ax": 20.8, "ay": 139.1, "fw": 47, "fh": 140, "ms": 154, "n": 24, "cols": 6}, "npc_c5mika_idle_SE": {"ax": 24.7, "ay": 103.7, "fw": 58, "fh": 104, "ms": 192, "n": 24, "cols": 6}};
  Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);

/* ===== 2026-12-18 3·4·5장 퀘스트 대사 음성 (51개, vo/q5_<h>.mp3) =====
   1·2장은 quest_pack에 있고, 이야기를 새로 쓴 3·4·5장 대화창·선택지 답은 이 목록에서 찾는다. 무대 지시문(괄호)은 읽지 않는다. */
const Q5V = [["tw4ea055ef", "당신이 그때 물었지. 양쪽에 다 팔았냐고. …그 말이 자꾸 귀에 남아서, 쌓아 둔 곡식을 마을 사람들에게 풀었소. 금화보다 고맙다는 말이 더 오래 남더구려. 그건 그렇고, 동쪽 돌문 너머 사막 한가운데 오아시스 마을이 있다오. 물이 마르지 않고 곡식이 넘친다고, 바르톨도 그 땅을 노렸다지. …그런데 요즘 그쪽에서 오는 장사꾼이 하나도 없소. 낙타 방울 소리가 끊긴 지 꽤 됐다오."], ["tw1678fda7", "가디언이로구먼. 엘께서 아직 이 땅을 잊지 않으셨어. …보다시피 하울은 이제 폐허일세. 불탄 집, 무너진 성벽, 아무도 돌보지 않는 밭. 밤이면 죽은 병사들이 일어나 걸어 다니네. 마을까지 내려온 적도 있어. 남은 사람은 몇 되지 않아."], ["tw71c38ac6", "하울이 처음부터 이랬던 건 아닐세. 숲과 들이 넉넉했고, 이웃 나라 사람들이 장을 보러 오던 땅이었지. 젊은 군주가 왕좌에 오르던 날을 기억하네. 백성을 아끼는 좋은 군주였어. 우리는 다 기뻐했지. …그런데 어느 날 회색 망토를 쓴 자 가 성에 다녀간 뒤로, 모든 게 달라졌다네."], ["tw90392fe3", "전쟁에서 돌아오지 못한 우리 아들들일세. 군주가 일으켜 세웠다는 소문이 있어. …자세한 건 마을 사람들에게 들어 보게. 다들 하나씩 잃은 게 있으니."], ["tw5e7e2aa8", "어서 와요. 전쟁터에서 돌아온 사람들을 돌보고 있어요. 돌아온 사람이 몇 안 돼요. 약보다 붕대가 더 빨리 떨어져요. 군주님은 나라를 지키려는 거라고 했어요. 그래서 다들 보냈죠. 남편도, 아들도, 오빠도… 지켜야 할 마을은 이렇게 비어 가는데."], ["twa9876ffd", "…이 망치로 쟁기를 만들던 때가 있었지. 군주의 명령이 내려온 뒤로는 창날과 칼만 두드렸어. 밤낮으로. 내가 만든 창을 들고 나간 아이들이 하나도 돌아오지 않더군. 그래서 손을 놓았네. 이제는 무엇을 만들어야 할지 모르겠어. 자네 무기라면… 손봐 주지."], ["tw26197653", "장사요? 하고말고. 전쟁 통에도 장사는 됐소. 이쪽에도 곡식을 팔고, 저쪽에도 칼을 팔았지. 덕분에 금화는 넉넉하오. …그런데 이상하지. 금화가 쌓일수록 살 사람이 없어지더군. 손님이 다 전쟁터에 누워 있으니."], ["tw1935d164", "…다들 그랬소. 군주님도 더 많이, 나도 더 많이. 그게 그때는 당연했소."], ["twa4b14172", "좋소, 좋소. 언제든 들르시오. 금화는 이제 별 쓸모가 없지만, 그래도 받기는 하오."], ["tw1a4b637f", "주인들이 전쟁에 끌려가고 남은 짐승들을 돌보고 있어요. 아빠도 끌려갔어요. 밤에 숲 쪽에서 발소리가 들리면 아빠인가 싶어서 나가 봐요. …근데 아빠는 그렇게 쇳소리를 내면서 걷지 않았어요."], ["tw3bdd01ff", "금화는 여전히 넉넉하오. 쓸 데가 없어서 그렇지. 전쟁이 끝나니 칼은 안 팔리고, 곡식은 사 갈 사람이 없소. 그건 그렇고, 동쪽 돌문 너머 사막 한가운데 오아시스 마을이 있다오. 물이 마르지 않고 곡식이 넘친다고, 바르톨도 그 땅을 노렸다지. …그런데 요즘 그쪽에서 오는 장사꾼이 하나도 없소. 낙타 방울 소리가 끊긴 지 꽤 됐다오."], ["tw515e0511", "숲 밑 굴에 커다란 늑대가 살아요. 밤마다 우리 짐승들을 물어 가요. 아빠 말 '바람이'도 그날 밤 사라졌어요. 굴은 벌목장 숲길 북쪽 끝에서 땅 밑으로 내려가면 있어요. …그 늑대 좀 쫓아내 주세요."], ["tw16023ba9", "밤엄니는 뿌리 아래 굴 한가운데 굴방에 있대요. 벌목장 숲길 북쪽 끝으로 내려가세요."], ["twfde63b79", "이건… 바람이 굴레예요. 바람이는 돌아오지 못했지만, 이제 늑대가 우리 짐승을 물어 가진 않겠죠. 아빠가 돌아오면 꼭 말할게요. 가디언이 지켜 줬다고. 고마워요."], ["twc9f6e495", "농가 들판 창고 밑에 곡식이 산더미처럼 쌓여 있다오. 전쟁 때 군주의 창고지기가 마을 곡식을 다 거둬 숨겨 둔 거지. 그자가 죽어서도 그걸 지키고 있다는군. 열쇠를 가져오면… 반은 내가, 반은— 아니, 아니오. 마을에 나눠 주겠소. 정말이오."], ["tw0e98313b", "곡식 창고 지하는 버려진 농가 들판 동쪽 끝으로 내려가면 있소. 창고지기 그로브가 열쇠를 차고 있을 거요."], ["twdfe77dfe", "열쇠로구먼. …그자도 처음엔 마을을 먹이려고 모았겠지. 모을수록 나눌 줄을 몰랐을 뿐. 곡식은 전부 마을에 풀겠소. 이번만큼은 셈을 안 하겠소. 이건 내 몫에서 떼어 드리는 거요."], ["twbae4eb99", "묘지 언덕 아래 납골 회랑에 이름 없는 병사들의 뼈가 쌓여 있대요. 징집될 때 목에 걸었던 나무패가 거기 있을 거예요. 그걸 찾아오면 가족들에게 이름을 돌려줄 수 있어요. 납골당지기가 그 패들을 쥐고 놓지 않는대요."], ["tw7a6603d3", "납골 회랑은 옛 묘지 언덕 남쪽 끝으로 내려가면 있어요. 조심하세요."], ["tw36b73708", "…스물일곱 개. 하나하나 다 이름이 있어요. 한나 아주머니 아들 이름도 있을까요? 오늘 밤 다 읽어 볼게요. 이건 치료소에서 아껴 둔 거예요. 가져가세요."], ["tw64e838d4", "전장 밑 참호 갱도에 징집관 하우겐이 아직 버티고 있다지. 그자가 든 명부에 우리 아이들 이름이 다 적혀 있어. 내가 만든 창을 그 아이들 손에 쥐여 준 명부 말이야. 가져와. 이 화로에 넣어 버릴 거야."], ["tw986befc2", "참호 갱도는 시든 전장 서쪽 끝으로 내려가면 있어. 하우겐은 갱도 한가운데 지휘 참호에 있다."], ["twa93f6459", "…이제 이 망치로 다시 쟁기를 만들 거야. 받아, 내가 마지막으로 만든 칼날이야. 칼은 이걸로 끝이야."], ["yh6b61dff9", "…쉿, 목소리를 낮춰요. 제사장들이 들어요. 아버지는 이제 엘을 부르지 않아요. 땅을 '어머니'라 부르며 피를 붓죠. 마을을 살리려는 거라고 했어요. 처음엔 정말 그랬어요. 그런데 제물을 바칠 때마다 땅은 더 갈라지고, 아버지는 더… 웃어요. \"피가 모자라서 그렇다\"고. 지금도 사람들이 들판으로 끌려가고 있어요. 강바닥 우리에, 가시덤불 밭에, 무너진 수로에. 제발 그들을 데려와 주세요. 그리고 땅이 왜 이렇게 됐는지 알아내 주세요."], ["yh68e45fa7", "아버지는… 마지막에 저를 알아봤어요. 제 손을 놓으며 그러셨어요. \"야엘, 미안하다. 물이 아니라 내가 말라 있었구나.\" 그리고 비가 왔어요. 아버지가 그렇게 바라던 비가, 피를 멈춘 날에요. 샘 바닥이 다시 젖기 시작했대요. 오벳 할아버지께 가 보세요."], ["yh65c5810a", "아버지는 좋은 족장이었어요. 가뭄이 든 첫 해에는 자기 몫의 물을 아이들에게 나눠 줬어요. 지금은… 밤새 제단 쪽을 보며 웃어요."], ["yhdc540078", "비 냄새가 나요. 아버지가 그렇게 바라던 비가… 피를 멈춘 날 왔어요."], ["yh7a2b896d", "카르세드에서 보석을 읽을 줄 아는 사람은 나 하나요. 그래서 다들 나를 미워하지. 가짜를 가짜라고 말하니까."], ["yhebc7be72", "보석은 거짓말을 못 하오. 깎은 손의 버릇이 그대로 남지. 그 일곱 개는… 한 사람의 손이오."], ["ab4last3", "…그대구려. …보지 마시오. 이런 꼴. 나… 정말, 돕고 싶었소. 그 아이가 눈을 떴을 때… 어찌나 기쁘던지. 나도 울고, 요압도 울고."], ["obbmap", "\"아인샘. 마르지 않는 샘, 넘치는 곡식. 이 땅을 얻으면 하울은 다시 굶지 않는다.\""], ["hn247d376b", "우리 아이는 열여섯이었어요. 징집 명령서에 이름이 적혀 있었죠. 군주님이 나라를 지키려는 거라고 했어요. 그런데 밤마다 저 언덕에서 그 아이 목소리가 들려요. \"엄마, 아직 싸워야 해요.\" …무덤 속에서도 싸우고 있어요. 제발, 그 아이를 쉬게 해 주세요."], ["hn2b44bcaf", "…조용해졌어요. 그 아이 목소리가 마지막으로 들렸어요. \"엄마, 이제 집에 가도 돼요?\" 네가 지키려던 건 이 나라가 아니라 나였구나. 이제 됐다. 이제 쉬어라, 아가. 잘 가거라. …고마워요. 전쟁이 시작되고 처음으로 작별을 말했어요."], ["hna14f9718", "우리 아이는 열여섯이었어요. 징집 명령서에 이름이 적혀 있었죠. 군주님이 나라를 지키려는 거라고 했어요. 그런데 밤마다 저 언덕에서 아이가 저를 부르는 소리가 들려요. 떠날 수가 없어요."], ["svff2e2eff", "재 속에서 그을린 가죽 표지의 일기가 나온다. 군주의 시종이 쓴 것이다. \"오늘 밤도 군주께서는 잠들지 못하신다. 나는 촛불을 들고 문가에 서 있다. 회색 망토를 쓴 자가 다녀간 뒤로 같은 말만 되뇌신다. '나라가 불탈 것이다. 나는 아무것도 아닌 자가 될 것이다.' 물잔을 드려도 받지 않으신다. 그자가 남긴 초록 보석만, 손이 하얘지도록 쥐고 계신다.\""], ["sv6e9d194f", "수레 바퀴 아래 찢겨 나간 일기의 마지막 장이 끼어 있다. \"이기고 돌아오신 밤일수록 군주의 손은 더 떨린다. 어제는 내 이름을 부르지 못하셨다. 열다섯 해를 곁에서 모신 이름을. 보석을 놓으시라 했더니, 나를 처음 보는 사람처럼 보셨다. 이제는 군주께서 보석을 쥔 것이 아니다. 보석이 군주를 쥐고 있다. 지금도 벽 너머로 들린다. 더… 더… 더…\""], ["cf96faf5", "일기의 마지막 장이라… 그렇구먼. 군주는 예언이 두려워 나라를 지키려 했고, 지키려고 싸울수록 나라는 불탔어. 예언을 이룬 건 그 예언을 피하려던 그의 선택들이었네. 들었나, 남쪽 전장의 쇳소리를. 하울의 군주, 바르톨 이 아직도 싸움을 끝내지 못하고 있는 걸세. 죽은 병사들까지 다시 일으켜 세우고, 홀로 왕좌를 지키고 있지. 그를 멈춰 세우지 않으면, 하울에는 아침이 오지 않을 걸세."], ["bdfd8c34", "전장의 쇳소리가 그쳤어요! 밤새 아무도 걸어 다니지 않았대요. 한나 아주머니는 오늘 아침에 처음으로 무덤에 꽃을 놓았어요. 그 초록 보석… 군주님이 지니고 있던 거예요? 이상해요. 보고 있으면 자꾸 더 갖고 싶어져요. 제단에 가져가 보세요."], ["6c46b725", "보석이 맑아졌구먼. 군주의 가슴에서 나온 그 보석은, 갈망이었네. 갈망은 채울수록 더 비어 가지. 왕좌에 오르던 날, 그는 이 제단 앞에서 맹세했어. 백성을 제 목숨처럼 지키겠다고. 그 맹세가 그렇게 무너질 줄은, 아무도 몰랐네. …불쌍한 아이. 이제는 편히 쉬게 두세. 미로에게 가 보게. 동쪽 돌문 너머 소식을 듣고 있다더군."], ["a1f74ecc", "왔구먼. 보다시피 남아난 나무가 없네. 방책을 세워라, 창을 만들어라. 군주님 명령이라는데 내가 별수 있나. 그래서 이 숲을 다 베었지. 그 창을 우리 아들 녀석이 들고 나갔어. 내가 벤 나무로 만든 창을 말일세. 그 뒤로는 도끼만 잡으면 그 녀석 얼굴이 떠올라. 저기 그루터기 옆에 명령서가 아직 박혀 있을 걸세. 붉은 봉인이 찍힌 거. 가서 한번 보게."], ["69db937f", "여길 떠나질 못하겠어. 아들 녀석이 돌아오면 여기부터 들를 것 같아서 말이야. …실없는 소리지. 조심해서 다니게."], ["mapbt", "돌문 기둥에 찢어진 양피지가 못 박혀 있다. 흑철 기사단의 출정 지도다. 동쪽 사막 한가운데 푸른 동그라미 하나. \"아인샘. 마르지 않는 샘, 넘치는 곡식. 이 땅을 얻으면 하울은 다시 굶지 않는다.\" 그 아래 작은 글씨 — \"백성의 밥그릇을 채우는 것이 군주의 첫째 의무다. 빼앗는 것이라 해도. — 바르톨\" 돌문 틈으로 마른 바람이 모래를 실어 온다."], ["cd7ec650", "땅의 호박을 인장에 끼운 뒤로, 밤마다 보석 속에 낯선 무늬가 비친다고? …어디 보세. 맑아진 호박 깊은 곳에 붉은 실 같은 금이 하나 있구먼. 상처가 아니야. 누군가 일부러 새긴 표식이지. 그 회색 망토의 손일세. 나는 보석의 속을 읽지 못하네. 동쪽 사막 너머, 소금 호수를 지나면 "], ["5e429e60", "낙타 방울이 끊이지 않는 부자 도시였지. 요즘은 소문이 흉흉하네. 도적떼가 길을 막자, 도시 사람들이 서로의 것을 빼앗기 시작했다고. 사람이 사람을 사고판다는 말도 들리고."], ["c7b4e0fc", "마차 여섯 대가 길가에 쓰러져 있다. 짐은 하나도 남지 않았다. 그런데 이상하다. 도적의 화살 자국은 앞의 두 대뿐이다. 뒤의 네 대는 상인들끼리 짐을 두고 싸운 흔적이다. 바퀴 밑에 깔린 장부 한 장 — 서로의 짐 값이 빼곡히 적혀 있다. \"도적이 먼저 빼앗았고, 그다음엔 우리가 서로"], ["73af4709", "하울의 가디언이라고? 허, 이 도시에 가디언이 올 일이 있나. 보석을 보여 주시오. (하이람이 확대경을 눈에 대고 한참 숨을 멈춘다.) …이건 혼자 깎인 보석이 아니오. 속에 붉은 실이 있지? 짝이 있다는 표시요. 같은 손이 깎은 붉은 보석이 어딘가 있고, 이 둘은 서로를 부르고 있소."], ["08b42584", "루비겠지. 루비는 피와 본능의 돌이오. 짐승이 배고플 때 눈에 비치는 빛 말이오. …요즘 이 도시 사람들 눈이 꼭 그렇소."], ["cb159dcc", "믿는다는 말, 이 도시에서 오랜만에 듣는구려. 걱정 마시오. 문 세 개, 자물쇠 일곱 개요."], ["71fbf755", "곱게 쪼갠 연마석이 쌓여 있다. 쓸 만한 것을 골라 자루에 담는다. 더미 뒤에 사람 키만 한 구덩이가 줄지어 파여 있다. 일하던 노예들이 묻힌 자리다. 돌을 캐던 손이 이제 돌 밑에 있다. \"돌 한 수레에 빵 반 덩이.\" — 감독관 막사 문짝의 셈표"], ["7f96f5bc", "사냥꾼들이 버리고 간 가마솥에 뼈 기름이 굳어 있다. 칼로 떠서 병에 담는다. 뼈 무더기가 지나치게 높다. 가죽만 벗기고 고기는 그대로 버린 짐승이 수십 마리다. 먹으려고 잡은 게 아니다. 남이 잡기 전에 잡은 것이다."], ["519159fc", "(공방 문이 부서져 있다. 하이람이 붕대 감은 손으로 깨진 진열장 앞에 주저앉아 있다.) …미안하오. 어젯밤 도적떼가 들이닥쳤소. 문 세 개, 자물쇠 일곱 개가 다 열렸지. 그런데 문을 연 자가 보이지 않았소. 문이 저절로 열리고, 숨소리만 들렸소. 다른 건 다 두고 당신 보석만 가져갔"], ["922d1914", "하이람의 공방이 털렸다고? …그 보이지 않는 자로군. 사람들은 그를 라칸 이라 부르오. 도적 두목이지. 석 달 전 라칸이 무역로를 막았소. 물건이 끊기자 값이 뛰었고, 값이 뛰자 부자들은 창고를 잠갔소. 가난한 사람들은 서로의 빵을 빼앗았고, 빚진 사람은 노예 시장에 팔렸지. 도적은 하"], ["653a4c75", "내가 가진 걸 지키려고 남을 가두고 있었소. 그런데 가둔 건 나 자신이었소. 담이 높아질수록 밤에 잠을 못 잤으니까."], ["64064547", "고맙소. 내 사람들이 망루 언덕 아래서 길을 지킬 거요. 그대는 흔적을 따라가 주시오."], ["4b80d1b3", "철창 자물쇠가 안쪽에서 열려 있다. 진흙 위에 발자국이 여럿인데, 그 사이로 발자국 없이 진흙만 눌린 자리가 이어진다. 보이지 않는 발이다. 철창 틈에 하이람 공방의 확대경 끈이 걸려 있다."], ["5b3420cf", "반쯤 가라앉은 배 안에 상자들이 젖어 있다. 상자마다 붉은 손자국 표식 — 라칸 무리의 것이다. 선장실 탁자에 지도가 펼쳐져 있다. 망루 언덕의 봉화대 셋에 동그라미, 그 남쪽에 굵게 그린 목책. 지도 귀퉁이 — \"두목은 요즘 잠을 안 잔다.\""], ["bbb4064d", "봉화대 기둥에 커다란 나무판이 박혀 있다. 붉은 칠로 쓴 도적들의 규칙. \"하나, 배고프면 먹는다. 둘, 갖고 싶으면 빼앗는다. 셋, 막는 자는 짐승이다.\""], ["70f9b8d2", "호박을 되찾았구려! 그리고 이건… (하이람이 붉은 보석을 보자마자 손을 뗀다.) 이게 그 짝이오. 두 보석을 나란히 놓으니 붉은 실이 하나로 이어지오. 보시오, 같은 칼자국, 같은 손버릇. …이 손은 보석을 깎은 게 아니오. 보석에 목마름 을 새겼소. 호박에는 땅의 목마름을, 루비에는 "], ["23a32a1e", "라칸이 쓰러졌다는 소식이 벌써 시장에 퍼졌소. 오늘 아침엔 창고 문을 연 상인이 셋이나 되오. 셋! 이 도시에선 기적이지. …그런데 그대에게 말할 게 있소. 어젯밤 편지가 왔소. 동쪽 먼 마을에 도움이 필요하다고. 굶주림도 도적도 아닌, 더 깊은 병이 들었다고. 편지를 가져온 나그네가 "], ["6e25b8d7", "(아벨이 잠시 웃는다.) 그대도 그자를 아는구려. …걱정 마시오. 나는 이 도시에서 배운 게 있소. 가진 걸 움켜쥐면 내가 갇힌다는 것. 나는 아무것도 움켜쥐지 않을 거요. 도우러 가는 것뿐이오."], ["b87cc5cd", "이름은 말해 주지 않았소. 가 보면 안다고 하더군. 빛이 가장 밝은 곳이라고."], ["2904471f", "카르세드에서 전갈이 왔네. 회색 망토를 따라 떠난 아벨에게서 석 달째 소식이 없다는구먼. 그런데 이상한 소문이 하나 들려. 동쪽 고원 너머에 밤이 없는 도시가 생겼다고. 그곳 사람들은 대언자 라는 이를 엘처럼 섬긴다더군. 빛의 황옥… 첫째 날 지어진 빛이 사람의 손에 들리면, 가장 먼저"], ["533f1f1b", "\"바못까지 반나절\"이라고 새긴 돌이 넘어져 있다. 그 아래 기름종이에 싼 공책 한 권. 첫 장에 반듯한 글씨로 이름이 적혀 있다. 아벨 . — 아벨의 일지 1 — 바못에 도착했다. 사람들이 너무 아프다. 해가 들지 않는 도시, 기침이 그치지 않는 아이들. 엘이여, 저를 통해 이들을 도우"], ["1eca4f20", "순례자시오? 잘 오셨소! 빛이 함께하기를. 이곳은 한때 어둠과 역병의 도시였소. 그런데 대언자 헬렐께서 오셔서 기도하시자, 해가 들고 병이 나았지. 그분은 처음엔 이름도 밝히지 않으셨소. 그러나 우리가 그분을 섬기자 엘께서 그분께 새 이름을 주셨다 하오. 헬렐 , 빛나는 자."], ["48b52895", "(야긴이 잠시 머뭇거린다.) 대언자께서는 대신전 깊은 곳에서 엘의 말씀을 받으시오. 얼굴을 뵌 사람은… 많지 않소. 대신 광장의 상을 보시오. 그분의 빛이 거기 있소."], ["048d575e", "금으로 입힌 사람의 상이 광장을 내려다본다. 두 팔을 벌린 채 이마에서 빛이 난다. 얼굴을 올려다본다. 낯익다. 카르세드에서 노예들을 풀어 주던 그 얼굴. 아벨 이다."], ["de63fccf", "금을 내려놓자 상의 이마가 잠시 밝아진다. 사람들이 \"빛이 그대를 받으셨다!\" 하고 외친다. 그러나 당신 마음은 조금도 밝아지지 않는다."], ["4e80dfc4", "등 뒤에서 수군거림이 들린다. \"빛을 흐리는 자다.\" 경비병 하나가 당신 얼굴을 오래 바라본다."], ["aadb12d9", "(소녀가 눈물을 훔치며 당신 소매를 잡고 광장 구석으로 끈다.) 방금… 보셨죠. 우리 아버지예요. 아까 고개를 안 숙이셨죠? 아버지도 그걸 봤어요. 아버지는 대장장이예요. 대언자의 상에 입힐 금을 녹이다가 \"그분은 신이 아니야. 우리와 같은 사람이야\"라고 한마디 했어요. 그 한마디로 빛을 흐린 죄 래요. 아버지가 "], ["7224e92a", "창고에는 밀자루가 천장까지 쌓여 있다. 도시 사람들 몫은 없다. 자루마다 같은 도장 — 이마에 빛을 단 사람 얼굴. 장부 사이에 아벨의 일지 한 장이 끼어 있다. — 아벨의 일지 3 — 이제 사람들은 엘보다 내 말을 먼저 묻는다. 그편이 빠르니까. 엘께 여쭙고 기다리는 동안 아이가 죽을"], ["2c624441", "우물 아래 좁은 굴에 사람들이 숨어 있다. 등불 하나, 돌 제단 하나. 백발의 노인이 당신을 보고 손을 든다. \"우리는 대언자가 아니라 엘께 기도하오. 그래서 숨어야 하지.\" 노인이 제단 밑에서 종이 한 장을 꺼낸다. \"대언자가 처음 이 도시에 왔을 때, 여기서 함께 기도했소. 이건 그"], ["6244dc47", "노인이 말했다. \"침묵의 마을 사람들은 대언자를 의심했소. 경비병들이 그들의 혀를 묶었지. 촌장은 아직 거기 있소. 말 대신 종을 치면서.\""], ["dca42732", "흰 돌먼지를 뒤집어쓴 사람들이 쇠사슬에 묶여 있다. 사슬을 끊자 한 남자가 말한다. \"대장장이 요압을 찾소? 공방으로 끌려갔다가, 거기서도 상을 부수려다 감옥으로 갔소.\""], ["6fa10a2c", "용광로 옆 탁자에 틀이 놓여 있다. 상의 얼굴을 뜨는 틀이다. 틀 안쪽에 종이 한 장이 붙어 있다. — 아벨의 일지 5 — 사람들이 빛을 잊지 않도록 상을 세운다. 얼굴은… 그들이 가장 잘 아는 얼굴로. 내 얼굴이면 어떤가. 그들에게 빛을 가져다준 얼굴이 아닌가."], ["5d8fc42a", "감방 구석에서 대장장이 요압이 고개를 든다. \"미갈이 보냈소? …고맙소.\" 그가 벽을 가리킨다. 벽에 붙은 종이, 대언자가 간수에게 내린 명령문이라 했다. 뒷면에 다른 글씨가 있다. — 아벨의 일지 6 — 의심하는 자들 때문에 빛이 흐려진다. 그들은 빛을 해치는 자들이다. 심판해야 한다"], ["5e1c0013", "아버지! (미갈이 요압의 품에 뛰어든다.) …아빠, 손이 왜 이래요. 요압이 말한다. \"괜찮다. 망치는 다시 들면 된다. 그런데 가디언이여, 감옥에서 들었소. 대언자가 기도하던 밤에, 회색 망토의 사내가 그의 방에 찾아와 돌을 주었다고. 그 사내는 거울 호수 쪽으로 사라졌다 하오.\""], ["6392321f", "버려진 천막 하나. 회색 털실 몇 가닥이 말뚝에 걸려 있다. 바닥에 아벨의 일지 한 장이 젖은 채 떨어져 있다. — 아벨의 일지 4 — 회색 망토의 그가 돌 하나를 주었다. 노란 빛의 돌. 내가 말할 때마다 빛난다. 이것이 엘이 나를 택하셨다는 표시다. 그는 \"그대가 곧 빛이 될 것\"이"], ["69a8e853", "먼지가 손가락 마디만큼 쌓인 제단. 바못 사람들이 대신전을 지은 뒤로 아무도 오지 않은 엘의 옛 성소다. 제단 위에 마지막 일지가 놓여 있다. 글씨가 심하게 떨린다. — 아벨의 일지 7 — 엘은 더 이상 이 제단에서 말하지 않는다. 이제 그는 내 입으로만 말한다. 아니, 내가 곧— (글"], ["34164fae", "일꾼이 모자라오. 반은 잿빛 잠에 빠졌고, 나머지 반은 채석 절벽에서 돌을 깨다 쓰러지오. 감독 바르갈은 쉬는 자를 채찍으로 깨우지. 당신이 정말 가디언이라면, 채석 절벽부터 가 보시오. 거기 끌려간 사람들이… 아니, 돌이 더 필요하단 뜻이오. 돌이."], ["fceb3a3e", "엄마가 잠들었어요. 잠든 비탈에서 돌을 지다가요. 잠든 사람들은 다 비탈 아래 동굴로 옮겨졌어요. 파수꾼이 지킨대요. \"자는 게 낫다, 깨어나면 아프니까\" 그런대요. …저는 무서워서 못 자요. 잠들면 안 깨어날까 봐요. 엄마를 깨워 주세요."], ["beabe549", "지금 탑보다 훨씬 오래된 기초석. 첫 번째 탑의 밑동이다. 무너질 때 묻힌 사람들의 연장이 그대로 흩어져 있다. 지금 탑이 처음이 아니었다. 그 전에도 사람들은 쌓았고, 무너졌고, 다시 쌓았다."], ["285db346", "방책을 세운다고, 창을 만든다고, 군주님 명령이라고… 이 숲을 다 베어 냈지. 산 나무를 벨 때마다 내 아들 녀석이 저 나무로 만든 창을 들고 나갔다는 생각이 들어."], ["a14f9718", "우리 아이는 열여섯이었어요. 징집 명령서에 이름이 적혀 있었죠. 군주님이 나라를 지키려는 거라고 했어요. 그런데 밤마다 저 언덕에서 아이가 저를 부르는 소리가 들려요. 떠날 수가 없어요."], ["11566a61", "남편이 끌려간 날도 하늘은 저렇게 맑았어요. 구름 한 점 없이."], ["d383d17a", "동생은 겁이 많은 애였어요. 그런데 제단으로 갈 때는 울지 않았대요. 마을이 산다면 괜찮다고."], ["795e6d3b", "이 도시의 부자들은 담을 높이 쌓소. 도적이 무서워서. 그리고 담 안에서 노예를 부리지. 도적이 하는 짓과 무엇이 다르오?"], ["9f5c993a", "노예 시장엔 매일 아침 새 사람이 와요. 빚 때문에, 빵 한 덩이 때문에. …내 아들은 빵 한 덩이였어요."], ["78735c0d", "예전엔 먹을 만큼만 잡았지. 지금은 남이 잡기 전에 다 잡아 버려. 숲이 비어 가는데도."], ["6e1b8623", "모래판 위에선 살려고 죽이고, 죽이면 박수를 받지. 저 아래 함성은 아직도 꿈에 들리오."], ["f3b7da88", "아버지 마차가 협곡에서 털렸어요. 도적들 말고도… 지나가던 사람들이 남은 짐까지 다 가져갔대요."], ["b4b245a0", "빛이 함께하기를! 대언자 헬렐께서 이 도시에 오신 뒤로 밤이 사라졌소. 그분의 말씀이 곧 엘의 말씀이지."], ["8d6b9c8f", "아버지는 \"대언자는 신이 아니다, 우리와 같은 사람이다\"라고 한마디 했을 뿐이에요. 그 말 한마디로 끌려갔어요."], ["95d999ff", "순례자들은 금을 바치러 오고, 나는 그들에게 빵을 팔지. 금은 신전으로 가고, 빵값은 해마다 오른다오."], ["60b96235", "일꾼이 모자라오. 다들 잿빛 잠에 빠져 버리니까. 쉬면 끝이오. 쉬면 하늘이 비었다는 걸 인정해야 하니까."], ["f7868792", "다들 잠들었어요. 엄마도요. 저는… 무서워서 못 자요. 잠들면 안 깨어날까 봐요."], ["36c1242c", "등잔 하나에 불씨 한 톨. 요즘은 불씨가 금보다 귀해요."], ["d56ad62b", "별이 없으니 배를 못 띄우지. 바다에서 길을 알려 주던 건 늘 위에 있는 것들이었네."], ["46411e2e", "달은 제 빛이 없다네. 해를 받아 비추는 게지. 사람도 그렇다는 걸 다들 잊었어."], ["c5082070", "불은 모두의 것이에요. 누구도 혼자 쥐어서는 안 돼요."], ["d853fedf", "요새로 가는 길은 망루 언덕 남쪽이오. 내 사람들이 언덕 아래서 기다리고 있소."], ["92996d92", "짐을 내려놓으니 허리가 펴지는구먼. 하늘이 이렇게 넓은 줄 몰랐네."], ["1352842e", "쌓는 소리가 멎으니 처음으로 바람 소리가 들리오."], ["6157a460", "엄마가 깼어요! 일어나서 제일 먼저 하늘을 봤어요."], ["ff41a099", "오늘 밤엔 등잔을 하나도 못 팔았어요. 다들 달빛 아래 그냥 앉아 있거든요. 그래도 좋아요."], ["f1a0e73a", "별을 보고 배를 띄운 게 몇 해 만인지. 바다가 길을 다시 보여 주는구먼."], ["ccbf6e95", "보게, 달이 해를 받아 비추고 있네. 처음부터 그렇게 지어진 게지."], ["3c5c9eae", "다친 사람이 많지만 다들 살아 있어요. 약초는 다 타 버렸어요. 그래도 손은 남았잖아요."], ["cef60229", "불이 났을 때 짐승들 우리 문을 다 열어 줬어요. 몇 마리는 돌아왔어요. 돌아온 애들 보니까 눈물이 나요."], ["994956f7", "샘이 마르니 물 대신 돌을 캐는 집이 늘었지요. 빛나는 돌은 많은데, 그 돌을 제대로 다룰 줄 아는 손은 드물어요."], ["5dda7f04", "모래바람에 날이 금방 무뎌져. 두드려 줄 테니 무기든 갑옷이든 이리 내놔."], ["1d2429fb", "물 한 모금이 금보다 비싼 땅이오. 그래도 물약만큼은 넉넉히 들여 놨지."], ["c396f553", "광산에서 나온 쇠는 다 이 모루를 거쳐 간다. 부자들 칼이든 광부 곡괭이든 똑같이 두드리지."], ["39f982f9", "순례자들은 금붙이를 바치러 오지만, 나는 돌에 새긴 이름이 더 오래 간다고 믿소."], ["9348fc49", "탑 아래 돌에서 가끔 맑은 수정이 나와요. 높이 쌓는 것보다 곱게 깎는 게 내 일이에요."], ["fdc0c252", "산바람에 쇠가 쉬이 언다. 불을 세게 지펴 두었으니 맡길 게 있으면 말해라."], ["2de4d806", "짐꾼들이 오르내리며 사 가는 건 늘 같소. 물약, 밧줄, 그리고 따뜻한 것."], ["1858c762", "바다가 주는 진주와 바위틈의 돌을 다듬어요. 등불 아래에서 보면 둘 다 꼭 별 같지요."], ["a4db612c", "닻이든 칼이든 소금물에 녹슬기 전에 가져와. 내가 새것처럼 만들어 주지."], ["ob6ebb5f77", "샘이 마르던 해, 나는 마지막 씨앗 한 자루를 옛 우물 바닥에 숨겼소. 비가 오면 심으려고. 그런데 광신도들이 그 우물을 성소로 삼았다오. 물 대신 피를 부으면 샘이 다시 솟는다나. 씨앗이 피에 젖기 전에 찾아 주시오."], ["ob80a1f777", "피의 우물 성소는 가시덤불 황무지 동쪽 끝에서 내려가오. 사제 메렘이 우물 곁을 떠나지 않는다오."], ["ob6f543454", "씨앗이… 아직 마르지 않았구려. 쥐고 있으면 썩고, 묻어야 산다더니. 비가 오는 날, 이걸 마을 사람들과 함께 심겠소. 이건 내가 아껴 둔 것이오."], ["ob56b8911a", "이 샘은 내 할아버지의 할아버지 때부터 마른 적이 없었소. 밤마다 샘 바닥에 귀를 대 보오. 아주 깊은 곳에서, 무언가 물을 마시는 소리가 나오."], ["ob464aa388", "하울에서 왔다고? 군주의 군대가 아니라, 혼자서? …허허, 마침 잘 왔소. 아니, 늦게 왔다고 해야 하나. 석 달 전, 샘이 줄기 시작해 사흘 만에 바닥이 드러났소. 꽃도, 야자나무도 다 말라 죽었소. 회색 망토를 쓴 나그네가 하룻밤 묵어 갔소. 족장님과 밤새 이야기를 나누더니 새벽에 떠났지. 그리고 족장님이… 비를 부르겠다며 기우제를 시작했소. 흰 옷을 입은 무리가 족장님을 따르오. 엘께 드리던 기도를 버리고 땅에게 비는 광신도들이지. 마른 땅을 '어머니'라 부르며, 땅 밑 옛 수로와 우물과 납골당에 모여 피의 노래를 부르오."], ["ob3abeae31", "얼굴은 못 봤소. 목소리가 아주 부드러웠다는 것만 기억하오. 떠나면서 족장님께 이렇게 말했다더군. \"땅은 피를 마셔야 물을 낸다.\""], ["obac6c1f8f", "처음엔 엘께 비를 구했소. 비가 오지 않자 족장님이 말했지. \"엘은 대답하지 않는다. 땅과 거래하자.\" 족장님 딸 야엘에게 가 보시오. 그 아이가 제일 잘 알 거요."], ["ob2aeacc10", "…늦었소. 야엘이 끌려갔소! 족장님이 직접 와서 그 아이 손목을 잡아끌었소. 웃으면서. \"이번엔 정말 온다, 내 피를 나눈 아이니까. 비가 온다!\" 하고. 남쪽 제단 언덕 끝, 큰 제단이오. 부탁하오. 그 아이마저 바치면, 족장님은 영영 돌아오지 못하오."], ["ob198d7a75", "샘 밑에서 무언가 물을 마시던 소리가 그쳤소. 족장님 손에서 나온 그 호박빛 보석… 우리 할아버지들은 '땅의 호박'이라 불렀지. 그 나그네가 보석을 목마르게 만들어 놓고 간 거요. 하울의 제단으로 가져가시오. 엘께서 다시 맑게 하실 거요."], ["e5orna1", "바못의 남은 신자들이 대신전 성소를 치우다가 이걸 찾아 보냈네. 아벨의 일지… 마지막 한 장일세."], ["e5bar1", "순례자인가? 아니, 짐을 안 졌구먼. …여기 오는 사람은 다 돌을 지러 오지. 저 탑 보이나? 구름 속으로 들어간 저 끝 말일세."], ["e5bar2", "…큰비가 오기 전이었지. 그때는 아침마다 언덕에 올라 다 같이 노래를 했네. 해를 주셔서 고맙다고. 무슨 노래였더라… 이제는 가락도 가물가물하구먼."], ["e5bar3", "가랑비만 내려도 다들 돌을 한 짐씩 더 진다네. 그해 여름 비를 아직 못 잊은 게지. 나도… 그렇고."], ["e5nat1", "가디언! 바못에서 보았지요. 나단이오, 빵 팔던. …대언자가 쓰러진 날, 우리는 엘이 처음부터 없었다고 생각했소. 그래서 저마다 믿고 싶은 것을 만들어 믿었지. 나는 이 탑을 골랐소. 저 탑이라면 우릴 지켜 줄 것 같아서."], ["e5nat2", "바못에서는 사람에게 엎드리더니, 여기서는 탑에 엎드리고 있소. …엎드리는 곳만 바뀌었구려."], ["e5nat3", "언덕에 제단을 다시 쌓는다기에 돌을 나르고 있소. 이상하지. 이번 돌은 하나도 무겁지 않구려."], ["e5mika1", "엄마가 깼어요! 니므 할아버지가 엄마를 업고 언덕까지 같이 올라가 줬어요. 할아버지가 탑에서 내려온 건 사십 년 만이래요."], ["e5orna2", "하늘의 청옥이 맑아졌구먼. 살려고 쌓은 탑이 어느새 엘의 자리에 앉아 있었네. 두려움이 그런 게야. 한 층만 더, 한 층만 더… 그러느라 위를 볼 틈이 없어지지."], ["e5nimr1", "…조용하구먼. 이 탑이 조용한 건, 사십 년 만이오."], ["e5n1", "안개 속에 거대한 돌무더기가 있다. 탑이었던 것이다. 돌마다 이름이 새겨져 있다. 맨 아래 깔린 큰 돌만은 탑보다 훨씬 오래되었다. 불에 그을린 자국이 있는, 옛 제단의 돌이다."], ["e5n2", "밧줄 다리를 붙든 굵은 나무 기둥. 칼로 새긴 글씨가 빗물에 번져 있다."], ["e5n3", "쇠사슬이 풀린 일꾼들이 주저앉아 숨을 고른다. 그들이 앉아 있던 돌에 끌로 판 글이 있다."], ["e5n6", "담요를 덮은 사람들이 줄지어 누워 있다. 숨은 쉬지만 눈을 뜨지 않는다. 한 사람의 손에 쥔 돌조각에 글이 있다."], ["e5n5", "강풍에 꺾인 깃대. 하늘 기사단의 날개 문장이 찢어진 채 펄럭인다. 깃대 아래 돌에 새긴 글."], ["e5n4", "계단참 구석, 돌가루 위에 작은 신발 한 짝. 다시 쌓아 올린 벽 한가운데에 벽돌 하나가 빠져 있다. 누군가 그 벽돌만 꺼내 간 자리다."], ["e5n7", "언제 또 그 비가 쏟아질지 모른다. 한 층만 더."]];
// 2026-12-24 샘지기 오벳: 새 목소리(A) 녹음이 있는 대사는 예전 묶음 녹음을 쓰지 않는다
setTimeout(() => { for (const e of Q5V) if (/^(ob|hn|sv|yh|tw)/.test(e[0])) { for (const [L, X] of [[NV_LIST, NV_IDX], [QV_LIST, QV_IDX]]) for (const o of L) if (e[1].includes(o[1]) || o[1].includes(e[1])) delete X[o[0]]; } }, 0);
const Q5_END = { '5b3420cf': 20.95, bbb4064d: 13.7 };   // 뒷말을 뺀 문구는 여기까지만 들려준다 (2026-12-29)
function q5Play(html) {
  if (typeof html !== 'string' || !AUD.ctx || !AUD.on) return; const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  let hit = null; for (const e of Q5V) if (t.includes(e[1]) && (!hit || e[1].length > hit[1].length)) hit = e;
  if (!hit) return; const h = 'q5_' + hit[0]; nvLast = h;
  const go = buf => { try { nvStop(); const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.35; s.buffer = buf; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(0, 0, Q5_END[hit[0]] || 999); NV_CUR = { s, g, h }; s.onended = () => { if (NV_CUR && NV_CUR.s === s) NV_CUR = null; }; } catch (_) { } };
  if (NV_BUF[h]) return go(NV_BUF[h]);
  fetch('vo/' + h + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(ab => AUD.ctx.decodeAudioData(ab)).then(b => { NV_BUF[h] = b; if ($('dialog') && !$('dialog').hidden && nvLast === h) go(b); }).catch(() => { });
}
{ const SD = showDialog; showDialog = function (title, sub, body) { const r = SD.apply(this, arguments); try { if (nvLast === null) q5Play(body); } catch (_) { } return r; }; }

/* ---------- 5장 몬스터 새 몸 (Ludo 3D 시트 · 무기는 따로 만들어 주먹에 쥐여 줌) 2026-12-18 ---------- */
const C5_MAN = __C5MAN__;
Object.assign(SK_SPR, { ms5: 1, sl5: 1, wa5: 1, wh5: 1, cr5: 1, sp5: 1, mi5: 1, go5: 1, kn5: 1, yk5: 1, bq5: 1, bs5: 1, bk5: 1, bd5: 1, bm5: 1, bn5: 1 });
setTimeout(() => { Object.assign(A8_MAN, C5_MAN); for (const k in C5_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d || !C5_MAN['mon_' + spr + '_move_SE']) return; d.spr = spr; delete d.tint; Object.assign(d, o); };
  look('c5mason', 'ms5', { scale: 1.4, h: 120, r: .56, standF: 11 });   // 광신 석공 · 석공 망치 (서 있을 때 망치를 옆으로 늘어뜨린 칸)
  look('c5sleep', 'sl5', { scale: 1.4, h: 114, r: .52 });   // 구름 몽유자 · 맨손
  look('c5watch', 'wa5', { scale: 1.4, h: 120, r: .55 });   // 탑 감시병 · 석궁 (멀리서 쏜다)
  look('c5whip', 'wh5', { scale: 1.4, h: 122, r: .56, range: 2.4 });    // 채찍 감독 · 가죽 채찍
  look('c5crow', 'cr5', { scale: 1.3, h: 96, r: .5, flyer: true });  // 폭풍 까마귀 · 떠서 날고 내리꽂는다
  look('c5spider', 'sp5', { scale: 1.3, h: 70, r: .55 });   // 절벽 거미
  look('c5mist', 'mi5', { scale: 1.4, h: 124, r: .55 });    // 안개 망령
  look('c5golem', 'go5', { scale: 1.4, h: 150, r: .7 });    // 낙석 골렘
  look('c5knight', 'kn5', { scale: 1.4, h: 128, r: .6, standA: 'move', standF: 0 });   // 몰락한 하늘 기사 · 검
  look('c5yak', 'yk5', { scale: 1.3, h: 74, r: .62 });      // 짐 끄는 산양소
  // 5장 보스 전용 몸 (2026-12-19) — 무기는 몸과 따로 만들어 손잡이 가운데를 쥐게 맞춤. 서 있을 때는 걷기 첫 칸(무기를 든 자세)
  look('c5mbQ', 'bq5', { scale: 1.75, h: 168, r: .95, standA: 'move' });  // 채석 감독 바르갈 · 돌 깨는 큰 메 (내려찍기 / 달려들어 내려찍기)
  look('c5mbS', 'bs5', { scale: 1.75, h: 176, r: .95, standA: 'move' });  // 잠의 파수꾼 · 등불 지팡이
  look('c5mbK', 'bk5', { scale: 1.75, h: 176, r: 1, standA: 'move' });    // 꺾인 날개의 하늘 기사 · 긴 창 (찌르기 / 휩쓸기)
  look('c5mbD', 'bd5', { scale: 1.75, h: 176, r: 1, standA: 'move' });    // 구름 계단 문지기 · 철퇴 + 큰 방패 (내리치기 / 방패 밀치기)
  look('c5mbM', 'bm5', { scale: 1.75, h: 176, r: 1, standA: 'move' });    // 첫 탑의 석공 · 나무 메 (내려찍기 / 땅 울리기)
  look('nimr', 'bn5', { scale: 1.85, h: 184, r: 1.05, standA: 'move' });  // 탑 건축장 니므 · 청옥 나침반 지팡이 (내밀기 / 치켜들어 부르기)
})();

/* ---------- 2026-12-18 5장 점검 보완 ----------
   1) 동굴 벽·바위·종유석이 3장 사막 동굴의 갈색 그대로였다 → 같은 모양을 회청색 점판암 빛으로 바꾼 사본을 한 번 만들어 쓴다.
   2) 동굴·탑 안 지도 가장자리에 초록 숲 나무가 그려졌다 → 회색 바위·절벽으로.
   3) 탑 꼭대기는 구름 바로 아래 — 가장자리에 흐르는 구름. */
const C5_GREY = {};
function c5GreyKey(k) {
  if (C5_GREY[k]) return C5_GREY[k]; const S = SPR[k]; if (!S || !S.img || !(S.img.naturalWidth || S.img.width)) return null;
  try {
    const im = S.img, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) * .86;   // 밝기만 남기고 회청색 점판암으로
      d[i] = Math.min(255, l * .9); d[i + 1] = Math.min(255, l * .97); d[i + 2] = Math.min(255, l * 1.1); }
    g.putImageData(D, 0, 0); const nk = 'c5g_' + k; SPR[nk] = Object.assign({}, S, { img: cv }); return C5_GREY[k] = nk;
  } catch (_) { return C5_GREY[k] = k; }
}
function c5Grey() { }
const C5_GREYOK = {};
{ const ds5 = drawSpr; drawSpr = function (c, k, x, y, o) {   // 5장 동굴 안에서만, 갈색 동굴 소품을 회청색 사본으로 바꿔 그린다
    if (ZONE && ZONE.cave && typeof zoneId === 'string' && zoneId.charCodeAt(0) === 99 && zoneId.startsWith('c5') && typeof k === 'string') {
      let ok = C5_GREYOK[k]; if (ok === undefined) ok = C5_GREYOK[k] = /^(prop3_(ccliff|crock|stal)|prop_(orepile|rocks|rocks2|timbers))/.test(k);
      if (ok) { const nk = C5_GREY[k] || c5GreyKey(k); if (nk && nk !== k) return ds5.call(this, c, nk, x, y, o); }
    }
    return ds5.apply(this, arguments); }; }
{ const dt5 = drawTree; drawTree = function (c, o) {   // 5장 동굴·탑 안: 나무 대신 회색 바위·절벽
    if (!ZONE || !ZONE.cave || typeof zoneId !== 'string' || !zoneId.startsWith('c5')) return dt5.apply(this, arguments);
    const v = o.v, w = v * 11 % 1, pick = v < .35 ? 'srockA' : v < .6 ? 'srockB' : v < .85 ? 'scliffB' : 'scliffA';
    const k = 'prop5_' + pick + (w > .5 ? '_b' : ''), S = SPR[k]; if (!S || !S.img) return;
    const cliff = pick.startsWith('scliff'), sc = (cliff ? .85 + w * .2 : 1.15 + (v * 13 % 1) * .35) * o.s, sx = isoX(o.x, o.y), sy = isoY(o.x, o.y);
    shadow(c, sx, sy, (cliff ? 26 : 20) * o.s);
    const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * sc * .42, S.h * sc * .92));
    drawSpr(c, k, sx, sy + 6, { scale: sc * .82, flip: v * 7 % 1 > .5, alpha: al == null ? undefined : al });
  }; }
const C5CLOUD = []; for (let i = 0; i < 14; i++) C5CLOUD.push([Math.random(), Math.random(), .5 + Math.random() * .8]);
{ const R6 = render; render = function () { const r = R6.apply(this, arguments);
    try { if (zoneId === 'c5d5' && typeof ctx !== 'undefined') { const W = ctx.canvas.width, H = ctx.canvas.height, t = (typeof time === 'number' ? time : 0);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        const g = ctx.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .32, W / 2, H * .45, Math.max(W, H) * .72);
        g.addColorStop(0, 'rgba(170,185,205,0)'); g.addColorStop(1, 'rgba(170,185,205,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const [a, b, s] of C5CLOUD) { const x = ((a * W + t * 14 * s) % (W + 400)) - 200, y = b < .5 ? b * H * .35 : H - (1 - b) * H * .3, R = 140 * s + 60;
          const cg = ctx.createRadialGradient(x, y, 0, x, y, R); cg.addColorStop(0, 'rgba(205,214,226,.22)'); cg.addColorStop(1, 'rgba(205,214,226,0)'); ctx.fillStyle = cg; ctx.fillRect(x - R, y - R, R * 2, R * 2); }
        ctx.restore(); } } catch (_) { }
    return r; }; }
/* 2026-12-18 무기 점검: 채찍 감독의 채찍은 감긴 채찍 모델이라 휘두를 때 펴지지 않는다 → 내리치는 순간 손에서 대상까지 채찍 줄기를 그려 준다 */
{ const dm5 = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    const r = dm5.apply(this, arguments);
    try { if (m.alive && m.type === 'c5whip' && m.def.spr === 'wh5') { const AD = a8Dur('mon_wh5_atk_S'), at = m.actT ?? 99, a = at / AD;
        if (a > .3 && a < .66) { const k = a < .42 ? (a - .3) / .12 : 1, fade = a > .54 ? 1 - (a - .54) / .12 : 1;
          let vx = m.skx ?? 1, vy = m.sky ?? .5; const L = Math.hypot(vx, vy) || 1; vx /= L; vy /= L;
          const hx = x + vx * 12, hy = y - (m.def.h || 120) * .55 * ((m.def.scale || 1) / 1.4);
          let tx = isoX(P.x, P.y), ty = isoY(P.x, P.y) - 26; const ex = isoX(m.x + vx * 3.2, m.y + vy * 3.2), ey = isoY(m.x + vx * 3.2, m.y + vy * 3.2) - 20;
          if (Math.hypot(tx - hx, ty - hy) > 150 || !P.alive) { tx = ex; ty = ey; }
          const ex2 = hx + (tx - hx) * k, ey2 = hy + (ty - hy) * k, mx = (hx + ex2) / 2 + (ey2 - hy) * .18, my = Math.min(hy, ey2) - 34 * k;
          c.save(); c.globalAlpha *= fade; c.lineCap = 'round';
          c.strokeStyle = 'rgba(30,22,16,.95)'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mx, my, ex2, ey2); c.stroke();
          c.strokeStyle = 'rgba(140,110,80,.55)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hx, hy - 1); c.quadraticCurveTo(mx, my - 1, ex2, ey2 - 1); c.stroke();
          if (k >= 1 && a < .5) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,230,190,.5)'; c.beginPath(); c.arc(ex2, ey2, 5, 0, 6.283); c.fill(); }
          c.restore(); } } } catch (_) { }
    return r; }; }

/* ===== 2026-12-19 5장 보스: 2·3단계에서 부르는 부하를 그 보스의 부하(STORY_BOSS adds)로 — 니므도 부하를 부르게 ===== */
setTimeout(() => { try { if (typeof bpSummon !== 'function') return; const S0 = bpSummon;
  bpSummon = function (m) {
    const B = m && m.def && m.def.sb && /^c5/.test(m.def.sb) && STORY_BOSS[m.def.sb];
    if (!B || !B.adds || !B.adds.length || !m.bp) return S0.apply(this, arguments);
    const n = m.bp.ph === 3 ? 3 : 2;
    for (let k = 0; k < n; k++) { let x, y, ok = false;
      for (let tr = 0; tr < 12 && !ok; tr++) { const an = rnd() * TAU, rr = 1.6 + rnd() * 1.8; x = m.x + Math.cos(an) * rr; y = m.y + Math.sin(an) * rr; ok = canStand(x, y, false); }
      if (!ok) continue;
      const s = spawnMonster(B.adds[k % B.adds.length], x, y, Math.max(1, (m.lvl || 1) - 2)); if (s) { s.aggro = true; s.bpAdd = 1; fx('fx_dark', x, y, { z: 10, size: 120 }); } } };
} catch (_) { } }, 0);

/* ===== 2026-12-19 탑 건축장 니므 전용 기술 (바닥 경고 없음 · 사실적인 효과)
   ① 먹구름: 플레이어 머리 위에 먹구름이 피어나 그 범위 안에 벼락이 여러 번 떨어짐. 단계마다 먹구름 1→2→3개
   ② 토네이도: 하늘에서 회오리가 내려와 플레이어를 쫓아감. 휘말리면 한 번 맞고, 잠시 공격·기술을 못 쓰고 경직
   ③ 부하 부르기: 그대로 (공용)
   ④ 3단계: 지팡이에서 부채꼴로 빛의 파동 ===== */
const C5N = { tw: null };
function c5nPh(m) { return (m.bp && m.bp.ph) || 1; }
function c5nPx(x, y, r) { return Math.hypot(sX(x + r, y) - sX(x, y), sY(x + r, y) - sY(x, y)); }   // 땅 위 r칸이 화면에서 몇 px인지
function c5nStrike(cl, x, y, m) {   // 먹구름 밑면에서 땅으로 벼락 한 줄기
  const sx = cl.x + (x - cl.x) * .55 + (rnd() - .5) * .6, sy = cl.y + (y - cl.y) * .55 + (rnd() - .5) * .6;
  realBolt([sx, sy, cl.z - 20], [x, y, 2], { w: 1.15, dur: .3 });
  cl.fl = 1; cl.fx = x; cl.fy = y;
  spxAdd({ x, y, dur: .55, td: (c, q) => { const X = sX(q.x, q.y), Y = sY(q.x, q.y), k = q.t / q.dur; c.globalCompositeOperation = 'lighter';
    rgGlow(c, X, Y - 6, 80 * (1 - k * .5), '195,210,255', .8 * (1 - k)); rgGlow(c, X, Y - 4, 24, '255,255,255', 1 - k); } });
  for (let i = 0; i < 12; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 4; particle({ x, y, z: 6, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 90, grav: 260, life: .3 + rnd() * .25, size: 1.6 + rnd() * 1.6, color: rnd() < .5 ? '#ffffff' : '#dfe8ff', glow: true, streak: true }); }
  try { mgScorch(x, y, .55, 3); mgSmoke(x, y, 5, 2, '80,82,92'); } catch (_) { }
  flash(.05, '205,215,255'); shake(4); sfx('hit');
  if (m.alive && P.alive && dxy(P.x, P.y, x, y) < .95) hurtPlayer(m.dmg * 1.1, m);
}
function c5nCloud(m, x, y) {
  const puffs = []; for (let i = 0; i < 26; i++) { const an = rnd() * TAU, d = Math.sqrt(rnd()); puffs.push({ dx: Math.cos(an) * d, dy: Math.sin(an) * d, s: .55 + rnd() * .55, vv: (rnd() * 3) | 0, sp: (rnd() - .5) * .5, ph: rnd() * TAU, top: rnd() }); }
  puffs.sort((a, b) => a.dy - b.dy);
  const cl = { x, y, r: 2.3, z: 165, dur: 5.6, puffs, next: .95, n: 0, fl: 0 };
  const pick = () => { const inside = P.alive && dxy(P.x, P.y, cl.x, cl.y) < cl.r; if (inside && rnd() < .45) return [P.x + (rnd() - .5) * .5, P.y + (rnd() - .5) * .5]; const an = rnd() * TAU, d = Math.sqrt(rnd()) * cl.r * .85; return [cl.x + Math.cos(an) * d, cl.y + Math.sin(an) * d]; };
  bTele({ type: 'circle', x, y, r: cl.r, dur: .95 }); [cl.nx, cl.ny] = pick(); bTele({ type: 'circle', x: cl.nx, y: cl.ny, r: .95, dur: .95 });
  cl.upd = (q, dt) => { q.fl = Math.max(0, q.fl - dt * 4);
    if (q.t > q.next && q.n < 10 && m.alive && q.nx != null) { q.n++; c5nStrike(q, q.nx, q.ny, m); q.nx = null;
      const gap = .42 + rnd() * .22; if (q.t + gap < q.dur - .9 && q.n < 10) { q.next = q.t + gap; [q.nx, q.ny] = pick(); bTele({ type: 'circle', x: q.nx, y: q.ny, r: .95, dur: gap }); } } };
  const life = q => Math.min(1, q.t / .7) * Math.min(1, (q.dur - q.t) / .8);
  cl.gd = (c, q) => {   // 구름 그림자와 빗발
    const a = life(q), X = sX(q.x, q.y), Y = sY(q.x, q.y), R = c5nPx(q.x, q.y, q.r);
    const g = c.createRadialGradient(X, Y, R * .1, X, Y, R * 1.05); g.addColorStop(0, `rgba(6,8,14,${.55 * a})`); g.addColorStop(.7, `rgba(6,8,14,${.3 * a})`); g.addColorStop(1, 'rgba(8,10,16,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, R * 1.05, R * .55, 0, 0, TAU); c.fill(); };
  cl.td = (c, q) => {
    const a = life(q), X = sX(q.x, q.y), Y = sY(q.x, q.y) - q.z, R = c5nPx(q.x, q.y, q.r), tm = time;
    // 빗발: 구름 밑에서 땅까지 가늘게
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(185,195,215,${.28 * a})`; c.lineWidth = 1;
    c.beginPath(); for (let i = 0; i < 26; i++) { const u = ((i * 37 + Math.floor(tm * 9) * 13) % 100) / 100 - .5, v = ((i * 61) % 100) / 100 - .5, gx = X + u * R * 1.7, gy0 = Y + 18 + v * R * .4, L = 40 + (i % 5) * 18, off = ((tm * 900 + i * 47) % (q.z)); c.moveTo(gx - 3, gy0 + off); c.lineTo(gx - 6, gy0 + off + L); } c.stroke();
    // 구름 덩어리: 아래는 짙은 먹색, 위는 살짝 밝은 회색 (노이즈 질감)
    for (const p of q.puffs) { const s = R * .78 * p.s * (.85 + .15 * Math.min(1, q.t / .7)), px = X + p.dx * R * .85 + Math.sin(tm * .6 + p.ph) * 6, py = Y + p.dy * R * .34 + Math.cos(tm * .5 + p.ph) * 3;
      const img = spTex('smoke', p.top > .62 ? '118,124,140' : '20,22,30', p.vv);
      c.save(); c.translate(px, py); c.rotate(p.ph + tm * p.sp * .3); c.globalAlpha = a; for (let L = 0; L < (p.top > .62 ? 1 : 3); L++) c.drawImage(img, -s, -s * .7, s * 2, s * 1.4); c.restore(); }
    // 번개가 칠 때 구름 속이 번쩍임
    if (q.fl > 0) { c.globalCompositeOperation = 'lighter'; const fx = X + (sX(q.fx, q.fy) - sX(q.x, q.y)) * .6, fy = Y + 6;
      rgGlow(c, fx, fy, R * .9, '160,180,255', .55 * q.fl * a); rgGlow(c, fx, fy, R * .35, '235,240,255', .6 * q.fl * a); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; };
  spxAdd(cl); return cl;
}
function c5nTornado(m) {
  const back = Math.atan2(m.y - P.y, m.x - P.x); let sx = P.x, sy = P.y;   // 플레이어에게서 4.5칸쯤 떨어진 곳(니므 쪽)에 내려앉는다
  for (let k = 0; k < 10; k++) { const a = back + (k ? (rnd() - .5) * 2.2 : 0), x = P.x + Math.cos(a) * 4.5, y = P.y + Math.sin(a) * 4.5; if (canStand(x, y, true)) { sx = x; sy = y; break; } }
  const an = Math.atan2(P.y - sy, P.x - sx);
  const tw = { x: sx, y: sy, dur: 7, ang: an, hit: 0, end: 7, seed: rnd() * 100 };
  bTele({ type: 'circle', x: sx, y: sy, r: .85, dur: 1 }); const fol = bTele({ type: 'circle', x: sx, y: sy, r: .85, dur: 7, full: 1 }); tw.fol = fol;
  tw.upd = (q, dt) => { const F = q.fol; if (F) { F.x = q.x; F.y = q.y; if (q.t < 1) F.t0 = time + 99; else if (F.t0 > time) F.t0 = time - 1; if (q.hit || q.t > q.end) F.dur = Math.min(F.dur, time - F.t0); }
    if (q.t < 1 || q.hit) { if (q.hit && q.end > q.t + .9) q.end = q.t + .9; return; }
    if (q.t > q.end) return;
    const want = Math.atan2(P.y - q.y, P.x - q.x); let d = want - q.ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; q.ang += Math.max(-1.6 * dt, Math.min(1.6 * dt, d));
    const sp = 2.1 * dt, nx = q.x + Math.cos(q.ang) * sp, ny = q.y + Math.sin(q.ang) * sp; if (canStand(nx, ny, true)) { q.x = nx; q.y = ny; } else q.ang += 1.2;
    if (rnd() < dt * 14) sps({ kind: 'smoke', col: ['120,112,100', '150,142,128'][(rnd() * 2) | 0], gnd: true, X: sX(q.x, q.y) + (rnd() - .5) * 30, Y: sY(q.x, q.y) - 4, vx: (rnd() - .5) * 60, vy: -10 - rnd() * 20, size: 14 + rnd() * 10, grow: 2.2, life: .7 + rnd() * .4, a: .35 });
    if (m.alive && P.alive && dxy(P.x, P.y, q.x, q.y) < .8) { q.hit = 1; hurtPlayer(m.dmg * 1.4, m);
      c5nTwist(1.8); floater(P.x, P.y, '회오리에 휘말렸다!', '#cfd8e8', 16, 90); shake(7); } };
  const life = q => Math.min(1, q.t / .9) * Math.max(0, Math.min(1, (q.end - q.t) / .7));
  tw.td = (c, q) => { const a = life(q); if (a <= 0) return; const X = sX(q.x, q.y), Y = sY(q.x, q.y), H = 290, tm = time * 9 + q.seed;
    const reach = Math.min(1, q.t / .9);   // 하늘에서 땅으로 내려옴
    const yTop = Y - H, yBot = yTop + H * reach;
    for (let i = 0; i <= 46; i++) { const k = i / 46, yy = yTop + (yBot - yTop) * k; if (yy > yBot) break;
      const w = 22 + (1 - k) * (1 - k) * 120, sway = Math.sin(tm * .35 + k * 4) * 12 * (1 - k * .3), col = k > .78 ? '196,186,168' : k > .4 ? '172,174,182' : '128,134,148';
      for (let j = 0; j < 3; j++) { const rot = tm + k * 6 + j * 2.1, ox = Math.cos(rot) * w * .3, img = spTex('smoke', col, (i + j) % 3);
        c.save(); c.translate(X + sway + ox, yy); c.globalAlpha = a * (.8 + .2 * Math.sin(rot)); c.drawImage(img, -w * .75, -w * .34, w * 1.5, w * .68); c.drawImage(img, -w * .6, -w * .28, w * 1.2, w * .56); c.restore(); } }
    // 휘감긴 돌·먼지 조각
    c.fillStyle = `rgba(60,54,46,${.9 * a})`; for (let i = 0; i < 16; i++) { const k = ((i * 0.13 + time * .25) % 1), yy = Y - k * H * .7 * reach, rr = 14 + k * 60, an = tm * 1.4 + i * 2.1;
      c.fillRect(X + Math.cos(an) * rr, yy + Math.sin(an) * rr * .25, 3, 3); }
    c.globalAlpha = 1; };
  tw.gd = (c, q) => { const a = life(q), X = sX(q.x, q.y), Y = sY(q.x, q.y), g = c.createRadialGradient(X, Y, 2, X, Y, 46); g.addColorStop(0, `rgba(30,26,22,${.5 * a})`); g.addColorStop(1, 'rgba(30,26,22,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 46, 22, 0, 0, TAU); c.fill(); };
  spxAdd(tw); return tw;
}
function c5nFan(m) {   // 3단계: 지팡이 끝에서 부채꼴 빛의 파동
  const an = Math.atan2(P.y - m.y, P.x - m.x), half = .62, R = 7.2;
  m.actT = 0; m._skAlt = false; m._hold = time + 1.8; bTele({ type: 'cone', x: m.x, y: m.y, ang: an, half, r: R, dur: 1 });
  spxAdd({ dur: 1, td: (c, q) => { const k = q.t / q.dur, X = sX(m.x, m.y), Y = sY(m.x, m.y) - 130; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 20 + 50 * k, '255,236,180', .5 + .5 * k); rgGlow(c, X, Y, 10 + 14 * k, '255,255,255', .8 * k); } });
  later(1, () => { if (!m.alive) return; sfx('boom'); flash(.12, '255,240,200'); shake(6);
    const ox = m.x, oy = m.y; let hit = 0;
    spxAdd({ dur: .75, upd: (q) => { const r = .4 + (R - .4) * (q.t / q.dur); if (!hit && P.alive) { const d = dxy(P.x, P.y, ox, oy); let da = Math.atan2(P.y - oy, P.x - ox) - an; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
          if (Math.abs(da) < half && d < r && d > r - 1.4) { hit = 1; hurtPlayer(m.dmg * 1.6, m); } } },
      gd: (c, q) => { const k = q.t / q.dur, r = .4 + (R - .4) * k, a = 1 - k * .8;
        const band = (r0, r1, col, al) => { c.fillStyle = `rgba(${col},${al})`; c.beginPath(); for (let s = 0; s <= 24; s++) { const t = an - half + 2 * half * s / 24; const xx = ox + Math.cos(t) * r1, yy = oy + Math.sin(t) * r1; s ? c.lineTo(sX(xx, yy), sY(xx, yy)) : c.moveTo(sX(xx, yy), sY(xx, yy)); }
          for (let s = 24; s >= 0; s--) { const t = an - half + 2 * half * s / 24; const xx = ox + Math.cos(t) * r0, yy = oy + Math.sin(t) * r0; c.lineTo(sX(xx, yy), sY(xx, yy)); } c.closePath(); c.fill(); };
        c.globalCompositeOperation = 'lighter'; band(Math.max(.3, r - 2), r - .5, '255,214,140', .22 * a); band(Math.max(.3, r - .5), r - .12, '255,236,190', .6 * a); band(Math.max(.3, r - .12), r, '255,252,236', 1 * a); band(Math.max(.3, r - .12), r, '255,252,236', .6 * a); c.globalCompositeOperation = 'source-over'; },
      td: (c, q) => { const k = q.t / q.dur, r = .4 + (R - .4) * k; c.globalCompositeOperation = 'lighter';
        for (let s = 0; s < 7; s++) { const t = an - half + 2 * half * (s + .5) / 7, xx = ox + Math.cos(t) * r, yy = oy + Math.sin(t) * r; rgGlow(c, sX(xx, yy), sY(xx, yy) - 12, 40, '255,240,200', .8 * (1 - k * .6)); } } });
    for (let i = 0; i < 26; i++) { const t = an + (rnd() * 2 - 1) * half, sp = 6 + rnd() * 6; particle({ x: ox + Math.cos(t) * .6, y: oy + Math.sin(t) * .6, z: 40 + rnd() * 50, vx: Math.cos(t) * sp, vy: Math.sin(t) * sp, vz: rnd() * 20, grav: 0, life: .5 + rnd() * .3, size: 1.5 + rnd() * 1.5, color: rnd() < .5 ? '#fff6dc' : '#ffe2a0', glow: true, streak: true }); } });
}
// 회오리에 휘말린 동안: 제자리에 묶이고 공격·기술 불가
{ const U = useSkill; useSkill = function () { if (C5N.tw && time < C5N.tw.until && P.alive) return; return U.apply(this, arguments); }; }
{ const B = basicAttack; basicAttack = function () { if (C5N.tw && time < C5N.tw.until && P.alive) return; return B.apply(this, arguments); }; }
function c5nTwist(dur) {   // 휘말린 플레이어: 제자리에 묶이고 주위로 먼지 회오리
  C5N.tw = { until: time + dur, x: P.x, y: P.y };
  spxAdd({ dur, upd: () => { const T = C5N.tw; if (!T) return; if (time > T.until || !P.alive) { C5N.tw = null; return; } P.x = T.x; P.y = T.y; },
    td: (c, q) => { const T = C5N.tw; if (!T) return; const X = sX(T.x, T.y), Y = sY(T.x, T.y), tm = time * 12, a = Math.min(1, (q.dur - q.t) / .4) * .9;
      for (let i = 0; i < 5; i++) { const k = i / 5, w = 26 + k * 30; c.save(); c.globalAlpha = a; c.translate(X + Math.cos(tm + i) * 6, Y - 10 - k * 70); c.drawImage(spTex('smoke', '176,168,152', i % 3), -w, -w * .3, w * 2, w * .6); c.drawImage(spTex('smoke', '176,168,152', (i + 1) % 3), -w, -w * .3, w * 2, w * .6); c.restore(); } } });
}
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    if (!m || !m.def || m.def.sb !== 'c5nimr') return sb.apply(this, arguments);
    m.sp1 = 99; m.sp3 = 99; const r = sb.apply(this, arguments);   // 부하 부르기·분노 대사는 공용 그대로
    if (!P.alive) return r; const ph = c5nPh(m), low = m.hp < m.maxhp * .4;
    m.n1 = (m.n1 ?? 3) - dt * (low ? 1.3 : 1); m.n3 = (m.n3 ?? 8) - dt; m.n4 = (m.n4 ?? 4) - dt;
    if (m.n1 <= 0) { m.n1 = 8; m.actT = 0; m._skAlt = true; m._hold = time + .9;
      try { bossSay(m, (BOSS_LINES.c5nimr || {}).sp1 || '네가 선 곳에 벼락을 내린다!', '#c8d4ff'); } catch (_) { }
      const n = Math.min(3, ph); c5nCloud(m, P.x, P.y);
      for (let k = 1; k < n; k++) { const a = rnd() * TAU, d = 3.2 + rnd() * 1.2; let x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (!canStand(x, y, false)) { x = P.x - Math.cos(a) * d; y = P.y - Math.sin(a) * d; } later(k * .5, () => { if (m.alive) c5nCloud(m, x, y); }); } }
    if (m.n3 <= 0) { m.n3 = 11; m.actT = 0; m._skAlt = true; m._hold = time + .9;
      try { bossSay(m, (BOSS_LINES.c5nimr || {}).sp3 || '구름이 사방을 덮친다!', '#c8d4ff'); } catch (_) { }
      c5nTornado(m); }
    if (ph >= 3 && m.n4 <= 0) { m.n4 = 7; try { bossSay(m, '하늘의 빛이여, 모두 쓸어버려라!', '#ffe6a8'); } catch (_) { } c5nFan(m); }
    return r; }; }


/* ===== 2026-12-19 탑 꼭대기(니므 보스방) 새로 짓기: 넓은 원형 꼭대기 광장 + 남쪽에서 올라오는 의식의 길
   광장(반지름 16): 가장자리에 부서진 돌기둥 고리, 화로 여섯, 짓다 만 비계·쌓인 탑돌·수레·깃발 (아직 다 못 쌓은 꼭대기)
   바닥: 청옥 나침반 무늬(금빛 고리·방위선·가운데 청옥이 숨 쉬듯 빛남), 그 위로 구름 자락이 바람에 흘러감 ===== */
const C5TOP = { cx: 64, cy: 57, r: 16 };
DG_STYLE.summit = function (e) {
  const { rooms, disc, line, paths, RT } = e, C = C5TOP; e.pillars = []; e.lamps = [];
  disc(C.cx, C.cy, C.r); rooms.push({ x: C.cx, y: C.cy, r: C.r, kind: 'lord' });
  // 의식의 길: 입구에서 광장까지 넓게
  line(RT.x, RT.y, C.cx, C.cy + C.r - 1, 3.2); paths.push([[RT.x, RT.y - 6], [C.cx, C.cy + C.r + 3]]);
  for (let y = RT.y - 8; y > C.cy + C.r + 2; y -= 7) { e.pillars.push({ x: C.cx - 4.6, y }, { x: C.cx + 4.6, y }); e.lamps.push({ x: C.cx - 2.9, y: y - 3.5, r: 70 }, { x: C.cx + 2.9, y: y - 3.5, r: 70 }); }
  // 광장 가장자리 돌기둥 (입구 쪽은 비움)
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + .22; if (Math.abs(Math.sin(a) - 1) < .25 && Math.cos(a) > -.5 && Math.cos(a) < .5) continue; e.pillars.push({ x: C.cx + Math.cos(a) * (C.r - 2.4), y: C.cy + Math.sin(a) * (C.r - 2.4) }); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; e.lamps.push({ x: C.cx + Math.cos(a) * 10.5, y: C.cy + Math.sin(a) * 10.5, r: 95 }); }
  e.decor = ({ put }) => {
    const at = (a, r) => [C.cx + Math.cos(a) * r, C.cy + Math.sin(a) * r];
    [[-2.3, 'prop5_scaffA', 2], [-1.2, 'prop5_scaffA', 2], [-.4, 'prop5_blocksA', 2], [-2.9, 'prop5_blocksA', 2], [3.6, 'prop5_cartA', 2], [-.9, 'prop5_blocksA', 2], [2.6, 'prop5_cairnA', 2], [.35, 'prop5_cairnA', 2]]
      .forEach(([a, k, w]) => { const [x, y] = at(a, C.r - 4.6); put(k, x, y, w, w, 1, { sc: 1.25 }); });
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * .42, [x, y] = at(a, C.r - .9); put('prop5_flagA', x, y, 1, 1, 1, { sc: 1.1 }); }
  };
};
{ const bg = btGround; btGround = function (c) { const r = bg.apply(this, arguments);
    try { if (zoneId === 'c5d5') { const C = C5TOP, t = typeof time === 'number' ? time : 0, X = isoX(C.cx, C.cy), Y = isoY(C.cx, C.cy), ell = (rr) => { c.beginPath(); for (let s = 0; s <= 64; s++) { const a = s / 64 * TAU, x = C.cx + Math.cos(a) * rr, y = C.cy + Math.sin(a) * rr; s ? c.lineTo(isoX(x, y), isoY(x, y)) : c.moveTo(isoX(x, y), isoY(x, y)); } c.closePath(); };
        c.save();
        // 넓은 바닥 원판: 조금 밝은 돌로 깔고 두 겹 금빛 띠
        ell(C.r - 1.2); c.fillStyle = 'rgba(150,160,178,.10)'; c.fill();
        c.lineWidth = 3; c.strokeStyle = 'rgba(196,168,96,.55)'; ell(10.8); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(196,168,96,.35)'; ell(10.1); c.stroke(); ell(6.2); c.stroke();
        // 방위선 여덟 줄과 눈금
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, L = k % 2 ? 9.4 : 10.6; c.lineWidth = k % 2 ? 1.2 : 2.4; c.strokeStyle = 'rgba(205,178,104,.5)';
          c.beginPath(); c.moveTo(isoX(C.cx + Math.cos(a) * 1.6, C.cy + Math.sin(a) * 1.6), isoY(C.cx + Math.cos(a) * 1.6, C.cy + Math.sin(a) * 1.6)); c.lineTo(isoX(C.cx + Math.cos(a) * L, C.cy + Math.sin(a) * L), isoY(C.cx + Math.cos(a) * L, C.cy + Math.sin(a) * L)); c.stroke(); }
        for (let k = 0; k < 48; k++) { const a = k / 48 * TAU, r1 = 10.1, r2 = k % 4 ? 10.45 : 10.8; c.lineWidth = 1; c.strokeStyle = 'rgba(205,178,104,.45)'; c.beginPath(); c.moveTo(isoX(C.cx + Math.cos(a) * r1, C.cy + Math.sin(a) * r1), isoY(C.cx + Math.cos(a) * r1, C.cy + Math.sin(a) * r1)); c.lineTo(isoX(C.cx + Math.cos(a) * r2, C.cy + Math.sin(a) * r2), isoY(C.cx + Math.cos(a) * r2, C.cy + Math.sin(a) * r2)); c.stroke(); }
        // 가운데 청옥: 숨 쉬듯 빛남
        const p = .55 + .25 * Math.sin(t * 1.6); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(X, Y, 2, X, Y, 70); g.addColorStop(0, `rgba(120,170,255,${.55 * p})`); g.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 70, 36, 0, 0, TAU); c.fill();
        c.strokeStyle = `rgba(150,195,255,${.6 * p})`; c.lineWidth = 2; ell(1.4); c.stroke();
        c.globalCompositeOperation = 'source-over';
        // 바람에 흘러가는 구름 자락 (바닥 위로 엷게)
        for (let k = 0; k < 7; k++) { const ph = ((t * .035 + k / 7) % 1), wx = C.cx - C.r - 4 + ph * (C.r * 2 + 8), wy = C.cy - C.r * .7 + (k * 37 % 100) / 100 * C.r * 1.4, a = Math.sin(ph * Math.PI) * .22;
          const WX = isoX(wx, wy), WY = isoY(wx, wy), img = (typeof spTex === 'function') ? spTex('mist', '220,228,240', k % 3) : null; if (img) { c.globalAlpha = a; c.drawImage(img, WX - 160, WY - 40, 320, 80); c.globalAlpha = 1; } }
        c.restore(); } } catch (_) { }
    return r; }; }

/* ===== 2026-12-19 채석 감독 바르갈 · 돌사태 (피하고 때리는 미니게임) =====
   화면 가로(왼→오) 또는 세로(위→아래)로 끝에서 끝까지 큰 돌덩이가 줄지어 굴러온다. 한 줄만 비어 있다.
   빨간 줄이 차는 2.4초 동안 빈 줄(1~3줄 옆)로 들어가 피하면, 바르갈은 돌을 다 굴리고 숨을 헐떡인다(4초 멈춤, 받는 피해 2배 · 늘어난 몫은 '추가 피해'로 따로 표시).
   3단계: 가로 → 세로 두 번 연달아. */
const C5RB = { img: null };
function c5rbImg() { if (C5RB.img) return C5RB.img; const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), R = mulberry32(5051), c = S / 2, r = S * .46;
  g.save(); g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, rr = r * (1 + (R() - .5) * .06); k ? g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.closePath(); g.clip();
  const gr = g.createRadialGradient(c - r * .35, c - r * .4, r * .1, c, c, r * 1.05); gr.addColorStop(0, '#a49c92'); gr.addColorStop(.55, '#6f6860'); gr.addColorStop(1, '#2c2824'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const x = R() * S, y = R() * S, w = 3 + R() * 14; g.fillStyle = `rgba(${R() < .5 ? '30,26,22' : '190,182,170'},${.06 + R() * .1})`; g.beginPath(); g.ellipse(x, y, w, w * (.4 + R() * .5), R() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 6; i++) { let x = c + (R() - .5) * r, y = c + (R() - .5) * r, a = R() * TAU; g.strokeStyle = 'rgba(20,16,12,.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (R() - .5) * 1.1; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); } g.stroke(); }
  g.restore(); g.strokeStyle = 'rgba(15,12,10,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); C5RB.img = cv; return cv; }
function c5rbVolley(m, vert, onEnd) {
  const s2 = Math.SQRT1_2, DOWN = [s2, -s2], RIGHT = [s2, s2], dir = vert ? DOWN : RIGHT, lat = vert ? RIGHT : DOWN, K = vert ? 9 : 10, L = vert ? 20 : 16, LW = 1.6, TELE = 2.4, SPD = vert ? 10 : 13;   // 화면 기준: (1,1)=오른쪽, (1,-1)=아래
  const C = { x: P.x, y: P.y }, ang = Math.atan2(dir[1], dir[0]), lanes = [];
  // 빈 줄은 플레이어가 막힘 없이 걸어 들어갈 수 있는 곳에만 (비계·바위·벽 너머 금지)
  const reach = k => { const gx = C.x + lat[0] * k * LW, gy = C.y + lat[1] * k * LW, d = Math.abs(k) * LW; for (let s = .3; s <= d; s += .3) { const f = s / d; if (!canStand(C.x + (gx - C.x) * f, C.y + (gy - C.y) * f)) return false; } return canStand(gx, gy); };
  const cand = [1, -1, 2, -2, 3, -3].sort(() => rnd() - .5); let gap = cand.find(reach); if (gap === undefined) gap = [4, -4, 5, -5].find(reach) ?? (rnd() < .5 ? 1 : -1); C5RB.last = { C, dir, lat, o: gap * LW };
  for (let k = -K; k <= K; k++) { if (k === gap) continue; const o = k * LW; lanes.push({ o, d0: rnd() * .25, hit: false });
    bTele({ type: 'line', x: C.x - dir[0] * L + lat[0] * o, y: C.y - dir[1] * L + lat[1] * o, ang, len: L * 2, w: LW * .92, dur: TELE }); }
  const ROLL = (2 * L) / SPD + .3;
  later(TELE, () => { for (const ln of lanes) bTele({ type: 'line', x: C.x - dir[0] * L + lat[0] * ln.o, y: C.y - dir[1] * L + lat[1] * ln.o, ang, len: L * 2, w: LW * .92, dur: ROLL, full: true }); shake(5); try { sfx('boom'); } catch (_) { } });
  const pos = (ln, t) => -L + Math.max(0, t - TELE - ln.d0) * SPD;
  const at = (ln, s) => [C.x + dir[0] * s + lat[0] * ln.o, C.y + dir[1] * s + lat[1] * ln.o];
  spxAdd({ dur: TELE + ROLL + .3,
    upd: (q) => { if (q.t < TELE) return; if (!m.alive) { q.t = q.dur; return; } const ax = P.x - C.x, ay = P.y - C.y, a = ax * dir[0] + ay * dir[1], b = ax * lat[0] + ay * lat[1];
      for (const ln of lanes) { const s = pos(ln, q.t); if (ln.hit || s >= L || s <= -L + .01) continue; if (Math.abs(b - ln.o) < LW / 2 + .15 && Math.abs(a - s) < .8 && P.alive) { ln.hit = true; hurtPlayer(m.dmg * 1.6, m); shake(9);
          const nx = P.x + dir[0] * 1.8, ny = P.y + dir[1] * 1.8; if (canStand(nx, ny)) { P.x = nx; P.y = ny; } floater(P.x, P.y, '깔렸다!', '#ff8a6a', 15, 90); } }
      if (q.t > TELE && !q.dusted) q.dusted = 0; q.dusted = (q.dusted || 0) + 1; },
    gd: (c, q) => { if (q.t < TELE) return; for (const ln of lanes) { const s = pos(ln, q.t); if (s >= L) continue; const [x, y] = at(ln, s), X = sX(x, y), Y = sY(x, y);
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X, Y + 4, 34, 14, 0, 0, TAU); c.fill();
        for (let k = 1; k <= 3; k++) { const [px, py] = at(ln, s - k * .7), PX = sX(px, py), PY = sY(px, py); c.globalAlpha = .22 / k; c.drawImage(spTex('smoke', '170,160,145', k % 3), PX - 44, PY - 40, 88, 60); } c.globalAlpha = 1; } },
    td: (c, q) => { if (q.t < TELE) return; const im = c5rbImg(), arr = [];
      for (const ln of lanes) { const s = pos(ln, q.t); if (s >= L) continue; const [x, y] = at(ln, s); arr.push([sX(x, y), sY(x, y), s]); }
      arr.sort((p, r2) => p[1] - r2[1]);
      for (const [X, Y, s] of arr) { const bob = Math.abs(Math.sin(s * 2.1)) * 4; c.save(); c.translate(X, Y - 30 - bob); c.rotate(vert ? Math.sin(s * .9) * .25 : s / .75); c.drawImage(im, -36, -36, 72, 72); c.restore(); } } });
  later(TELE + ROLL, () => { if (onEnd) onEnd(); });
  return TELE + ROLL;
}
function c5rbTired(m) { if (!m.alive) return; m._rbTired = time + 4; m._hold = time + 4; m.actT = 0;
  try { bossSay(m, '헉… 헉… 돌이… 모자라…', '#d8d0c4'); } catch (_) { } floater(m.x, m.y, '지쳤다! 피해 2배', '#ffd36a', 17, 170); ring(m.x, m.y, 1.6, 'rgba(200,190,170,.8)', .5, 4);
  spxAdd({ dur: 4, td: (c, q) => { if (!m.alive) return; if (q.t < 3.9) { const X0 = sX(m.x, m.y), Y0 = sY(m.x, m.y), pu = .5 + .5 * Math.sin(q.t * 9); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,200,80,${.35 + .3 * pu})`; c.lineWidth = 3; c.beginPath(); c.ellipse(X0, Y0, 48 + pu * 6, 22 + pu * 3, 0, 0, TAU); c.stroke(); c.restore(); } const X = sX(m.x, m.y), Y = sY(m.x, m.y) - 150; for (let i = 0; i < 3; i++) { const k = ((q.t * .9 + i / 3) % 1); c.globalAlpha = (1 - k) * .45; c.drawImage(spTex('smoke', '230,228,222', i), X - 20 + i * 14, Y - k * 40, 34, 30); } c.globalAlpha = 1; } }); }
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    if (!m || !m.def || m.def.sb !== 'c5quarry') return sb.apply(this, arguments);
    if (m._rbBusy) { m.sp1 = Math.max(m.sp1, 2); m.sp3 = Math.max(m.sp3 ?? 0, 2); return; }
    const r = sb.apply(this, arguments); if (!P.alive || !m.aggro) return r;
    const ph = (m.bp && m.bp.ph) || 1; m.rb = (m.rb ?? 6) - dt;
    if (m.rb <= 0 && dxy(m.x, m.y, P.x, P.y) < 14) { m.rb = ph >= 3 ? 12 : 15; m._rbBusy = 1; m.actT = 0; m._skAlt = true; const vert = rnd() < .5;
      try { bossSay(m, ph >= 3 ? '돌사태다! 한 번으로 끝날 줄 알았나!' : '돌덩이를 굴려라! 빈 틈이 보이면 살아남겠지!', '#e0d6c4'); } catch (_) { }
      const fin = () => { m._rbBusy = 0; c5rbTired(m); };
      const d1 = c5rbVolley(m, vert, ph >= 3 ? () => { if (m.alive) c5rbVolley(m, !vert, fin); else m._rbBusy = 0; } : fin);
      m._hold = time + d1 + (ph >= 3 ? 5 : 0); }
    return r; }; }
// 돌사태를 다 넘긴 뒤 지친 동안: 받는 피해 2배, 늘어난 몫은 금빛 '추가 피해' 숫자로 따로 띄운다 (여러 번 맞는 기술은 0.15초씩 모아서)
{ const dm = dmgMonster; dmgMonster = function (m, base, o) {
    if (!(m && m._rbTired && time < m._rbTired && typeof base === 'number' && m.alive)) return dm.call(this, m, base, o);
    const a = dm.call(this, m, base * 2, o); const bonus = (typeof a === 'number' ? a : 0) / 2;
    if (bonus > 0) { m._rbBon = (m._rbBon || 0) + bonus; if (!m._rbBonT || time > m._rbBonT) { m._rbBonT = time + .15; later(.15, () => { const v = Math.round(m._rbBon || 0); m._rbBon = 0; if (v > 0) floater(m.x + 1.3, m.y + 1.1, '추가 피해 +' + v, '#ffcf4a', 18, 70); }); }
      for (let i = 0; i < 4; i++) { const an = rnd() * TAU, sp = 2 + rnd() * 3; particle({ x: m.x, y: m.y, z: 60 + rnd() * 50, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 40 + rnd() * 60, grav: 1, life: .35, size: 3, color: '#ffd36a' }); } }
    return a; }; }

/* ===== 2026-12-19 메인 보스 싸움터 다듬기 (2장 아자르 · 3장 라칸) =====
   들판 안의 보스 자리를 넓게 비우고(반지름 13칸, 바위·나무·잡동사니 치움), 무리 사냥터는 싸움터 밖으로 밀어내고,
   보스에 맞는 장식(고리 모양으로)과 바닥 무늬·분위기를 새로 깐다. */
const ARENA = {};
function arenaDef(zone, A) { ARENA[zone] = A; const Z = ZONES[zone]; if (!Z) return; const g0 = Z.gen;
  Z.gen = function () { const r = g0.apply(this, arguments);
    try { const { cx, cy, r: R } = A;
      for (let y = Math.floor(cy - R - 1); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) { if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue; if (Math.hypot(x + .5 - cx, y + .5 - cy) > R) continue; const i = y * N + x; block[i] = 0; tile[i] = A.floor ?? 0; }
      for (let k = statics.length - 1; k >= 0; k--) { const s = statics[k]; if (s.k === 'portal' || s.k === 'npc') continue; const sx = s.x + ((s.w || 1) - 1) / 2, sy = s.y + ((s.d || 1) - 1) / 2; if (Math.hypot(sx - cx, sy - cy) < R + .4) statics.splice(k, 1); }
      if (typeof BM !== 'undefined' && BM.packs) BM.packs = BM.packs.filter(p => Math.hypot(p.x - cx, p.y - cy) > R + 6);
      const put = (spr, x, y, w = 1, d = 1, sol = 1, o = {}) => propAt(spr, Math.floor(x), Math.floor(y), w, d, sol, o);
      const fire = (x, y, rr = 100) => { const L = { k: 'brazier', x, y, z: 22, r: rr, a: .62, fire: true }; statics.push(L); LAMPS.push(L); block[Math.floor(y) * N + Math.floor(x)] = 1; };
      A.decor({ put, fire, at: (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] });
    } catch (e) { console.warn('arena', zone, e); }
    return r; }; }
{ const bg = btGround; btGround = function (c) { const r = bg.apply(this, arguments); const A = ARENA[zoneId]; if (A && A.paint) try { c.save(); A.paint(c, time, A); c.restore(); } catch (_) { } return r; }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); const A = ARENA[zoneId]; if (A && A.top) try { c.save(); A.top(c, time, A); c.restore(); } catch (_) { } }; }
function arenaEll(c, A, rr) { c.beginPath(); for (let s = 0; s <= 64; s++) { const a = s / 64 * TAU, x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr; s ? c.lineTo(isoX(x, y), isoY(x, y)) : c.moveTo(isoX(x, y), isoY(x, y)); } c.closePath(); }
function arenaSeg(c, A, a, r0, r1) { c.beginPath(); c.moveTo(isoX(A.cx + Math.cos(a) * r0, A.cy + Math.sin(a) * r0), isoY(A.cx + Math.cos(a) * r0, A.cy + Math.sin(a) * r0)); c.lineTo(isoX(A.cx + Math.cos(a) * r1, A.cy + Math.sin(a) * r1), isoY(A.cx + Math.cos(a) * r1, A.cy + Math.sin(a) * r1)); }
const ARENA_N = a => Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < .42;   // 북쪽(입구) 방향은 비워 둔다

// 2장 · 광기의 족장 아자르: 기우제 피의 제단 — 핏물 밴 모래 위 의식의 원, 돌무덤 고리, 해골 토템, 불 피운 화로, 붉은 하늘 아래 모래바람
arenaDef('c2altar', { cx: 64, cy: 108, r: 13, floor: 0,
  decor: ({ put, fire, at }) => {
    put('prop_throne', 63, 118, 2, 2, 1, { sc: 1.15 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 11.6); put(k % 3 === 1 ? 'prop3_cairn' : 'prop_cairn', x, y, 1, 1, 1, { flip: k % 2 === 0 }); }
    for (const a of [.8, 2.35, 3.9, 5.5]) { const [x, y] = at(a, 8.6); put('prop3_totemA', x, y, 1, 1, 1, { sc: 1.2, flip: a > 3 }); }
    for (const a of [.3, 1.5, 2.8, 4.4, 5.1, 3.4]) { const [x, y] = at(a, 10.2); put('prop3_bonesA', x, y, 1, 1, 0, { flip: a > 2 }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; if (ARENA_N(a)) continue; const [x, y] = at(a, 9.6); fire(Math.floor(x) + .5, Math.floor(y) + .5, 110); }
    for (const [x, y] of [[55, 113], [73, 113]]) put('prop_shrine', x, y, 1, 1, 1, { flip: x > 64 });
  },
  paint: (c, t, A) => {
    const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy);
    const g = c.createRadialGradient(X, Y, 20, X, Y, 360); g.addColorStop(0, 'rgba(110,20,10,.34)'); g.addColorStop(.7, 'rgba(90,24,12,.16)'); g.addColorStop(1, 'rgba(90,24,12,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 360, 180, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(232,214,180,.5)'; c.lineWidth = 2.4; arenaEll(c, A, 7.4); c.stroke(); c.lineWidth = 1.4; arenaEll(c, A, 6.8); c.stroke(); arenaEll(c, A, 2.4); c.stroke();
    for (let k = 0; k < 7; k++) { const a0 = k / 7 * TAU + t * .05; c.beginPath(); for (let s = 0; s <= 20; s++) { const a = a0 + s * .09, rr = 2.6 + s * .23, x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr; s ? c.lineTo(isoX(x, y), isoY(x, y)) : c.moveTo(isoX(x, y), isoY(x, y)); } c.strokeStyle = 'rgba(160,30,20,.55)'; c.lineWidth = 2; c.stroke(); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, x = A.cx + Math.cos(a) * 7.1, y = A.cy + Math.sin(a) * 7.1; c.fillStyle = 'rgba(232,214,180,.6)'; c.beginPath(); c.ellipse(isoX(x, y), isoY(x, y), 7, 3.5, 0, 0, TAU); c.fill(); }
  },
  top: (c, t, A) => { c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 50; k++) { const ph = ((t * (.12 + (k % 5) * .03) + k * .21) % 1), y0 = A.cy - 14 + (k * 5.3 % 28), x = A.cx - 16 + ph * 32, y = y0 + Math.sin(t + k) * .5, X = isoX(x, y), Y = isoY(x, y) - 20 - (k % 7) * 9, al = Math.sin(ph * Math.PI) * .3;
      c.fillStyle = `rgba(230,180,120,${al})`; c.fillRect(X, Y, 3, 1.4); }
    c.globalCompositeOperation = 'source-over'; } });

// 3장 · 보이지 않는 도적 두목 라칸: 도적 소굴 — 짓밟힌 흙마당, 천막과 약탈품, 전리품 걸이, 모닥불 화로, 가장 안쪽에 두목의 자리
arenaDef('c3fort', { cx: 64, cy: 100, r: 13, floor: 9,
  decor: ({ put, fire, at }) => {
    put('prop_throne', 63, 110, 2, 2, 1, { sc: 1.1 });
    for (const [x, y] of [[58, 111], [61, 112], [67, 112], [70, 111]]) put('prop_trophy', x, y, 1, 1, 1, { flip: x > 64 });
    for (const a of [.25, 2.9, 3.6, -.45]) { const [x, y] = at(a, 10.8); put(a > 1.6 && a < 4.7 ? 'prop4_tentA' : 'prop_tent', x - .5, y - .5, 2, 2, 1, { flip: Math.cos(a) > 0 }); }
    for (const [a, k] of [[.95, 'prop3_junkA'], [2.2, 'prop_cart_broken'], [4.2, 'prop3_junkA_b'], [5.4, 'prop3_junkA'], [1.4, 'prop3_campruin']]) { const [x, y] = at(a, 11.2); put(k, x, y, 1, 1, 1, { flip: a > 3 }); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 12.6); put('prop3_palisA', x, y, 1, 1, 1, { flip: k % 2 === 0 }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; if (ARENA_N(a)) continue; const [x, y] = at(a, 8.8); fire(Math.floor(x) + .5, Math.floor(y) + .5, 120); }
  },
  paint: (c, t, A) => {
    const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy);
    const g = c.createRadialGradient(X, Y, 20, X, Y, 340); g.addColorStop(0, 'rgba(40,24,14,.3)'); g.addColorStop(1, 'rgba(40,24,14,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 340, 170, 0, 0, TAU); c.fill();
    const R = mulberry32(777); for (let k = 0; k < 26; k++) { const a = R() * TAU, rr = 2 + R() * 9, x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr; c.strokeStyle = 'rgba(30,18,10,.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(isoX(x, y), isoY(x, y)); c.lineTo(isoX(x + (R() - .5) * 1.6, y + (R() - .5) * 1.6), isoY(x + (R() - .5) * 1.6, y + (R() - .5) * 1.6)); c.stroke(); }
    c.strokeStyle = 'rgba(150,40,30,.38)'; c.lineWidth = 3; arenaEll(c, A, 4.2); c.stroke();
    for (let k = 0; k < 8; k++) { arenaSeg(c, A, k / 8 * TAU + .2, 4.6, 6.2); c.stroke(); }
  },
  top: (c, t, A) => { c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 36; k++) { const life = ((t * (.1 + (k % 4) * .03) + k * .137) % 1), a = k * 2.399, rr = 3 + (k * 5.1 % 9), x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr, X = isoX(x, y) + Math.sin(t * 1.3 + k) * 8, Y = isoY(x, y) - life * 180, al = Math.sin(life * Math.PI) * .5;
      c.fillStyle = `rgba(255,${130 + (k % 6) * 15},60,${al})`; c.fillRect(X, Y, 2, 2); }
    c.globalCompositeOperation = 'source-over'; } });
