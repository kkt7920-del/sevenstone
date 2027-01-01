/* ===== 6장 · 별 없는 바닷가 (2026-12-19, 1단계: 이야기·퀘스트·지역 15곳·사라진 사람 7명·어둠·보스 패턴 6개 · 그림은 다른 장 것을 임시로 빌려 씀) =====
   5장 잠든 비탈 서쪽 → 내리막 솔숲 → 바닷가 마을 네르 → 곶 끝 남보라 등대. 마을 1 · 필드 8 · 지하 6. 서쪽(등대 쪽)으로 갈수록 어둡다.
     [7,2] 등대 내부(지하)   [8,2] 소금 광산(지하)   [9,2] 소금 습지     [10,2] 횃불 고개   [11,2] 파수대 언덕
     [7,3] 남보라 등대 꼭대기 [8,3] 해식 동굴(지하)  [9,3] 그림자 해안   [10,3] 네르       [11,3] 내리막 솔숲   ← 5장 잠든 비탈 [12,3]
     [7,4] 그림자 굴(지하)   [8,4] 가문의 불 창고(지하) [9,4] 난파선 해변 [10,4] 갯바위 곶 [11,4] 물안개 모래톱
   이야기: "나도 엘이 비추셔야 빛날 수 있다." 우리에게는 빛이 없다. 메샤르는 아이의 빛이 되어 주려고 돌을 받지만, 빛을 지키다 폭주해 아이까지 잃는다. 엘의 빛을 받아 서로에게 전할 뿐이다. (2027-01-01 규디 확정)
   단계: 21 = 1막(횃불의 마을 · 불의 파수대장) · 22 = 2막(남보라 빛 · 물에 비친 회색 망토 · 사람 1~3) · 23 = 3막(사람 4~7 · 마을 방어 · 등대) · 24 = 정화 */
const C6_TOWN = 'c6town';
try { const b6 = WORLD.chapters.find(c => c.n === 6); b6.name = '6장 · 별 없는 바닷가'; } catch (_) { }
try { const B = n => WORLD.chapters.find(c => c.n === n); B(5).block = [12, 0, 6, 5]; B(6).block = [0, 0, 12, 5]; B(7).block = [0, 5, 18, 5]; if (typeof WM !== 'undefined') WM.land = null; } catch (_) { }
Object.assign(C1_GATES.c5ash, { W: [W_, 64, 'c6pine', 'E'] });
Object.assign(C1_GATES, {
  c6pine: { E: [E_, 64, 'c5ash', 'W'], W: [W_, 64, 'c6town', 'T'], N: [64, W_, 'c6hill', 'S'], S: [64, E_, 'c6sand', 'N'] },
  c6town: { T: [E_, 64, 'c6pine', 'W'], N: [64, W_, 'c6pass', 'S'], S: [64, E_, 'c6cape', 'N'], W: [W_, 64, 'c6shore', 'E'] },
  c6hill: { S: [64, E_, 'c6pine', 'N'], W: [W_, 64, 'c6pass', 'E'], A: [30, W_, 'c6d0', 'T'] },
  c6pass: { E: [E_, 64, 'c6hill', 'W'], S: [64, E_, 'c6town', 'N'], W: [W_, 64, 'c6marsh', 'E'] },
  c6sand: { N: [64, W_, 'c6pine', 'S'], W: [W_, 64, 'c6cape', 'E'] },
  c6cape: { E: [E_, 64, 'c6sand', 'W'], N: [64, W_, 'c6town', 'S'], W: [W_, 64, 'c6wreck', 'E'], A: [64, E_, 'c6d1', 'T'] },
  c6wreck: { E: [E_, 64, 'c6cape', 'W'], N: [64, W_, 'c6shore', 'S'] },
  c6marsh: { E: [E_, 64, 'c6pass', 'W'], S: [64, E_, 'c6shore', 'N'], A: [W_, 40, 'c6d2', 'T'] },
  c6shore: { E: [E_, 64, 'c6town', 'W'], N: [64, W_, 'c6marsh', 'S'], S: [64, E_, 'c6wreck', 'N'], W: [W_, 64, 'c6d4', 'T'], A: [30, E_, 'c6d3', 'T'] },
  c6d0: { T: [64, E_, 'c6hill', 'A'] },
  c6d1: { T: [64, W_, 'c6cape', 'A'] },
  c6d2: { T: [E_, 64, 'c6marsh', 'A'] },
  c6d3: { T: [64, W_, 'c6shore', 'A'] },
  c6d4: { T: [E_, 64, 'c6shore', 'W'], N: [64, W_, 'c6d5', 'T'] },
  c6d5: { T: [64, E_, 'c6d4', 'N'] }
});
const C6_IDS = ['c6town', 'c6pine', 'c6hill', 'c6pass', 'c6sand', 'c6cape', 'c6wreck', 'c6marsh', 'c6shore', 'c6d0', 'c6d1', 'c6d2', 'c6d3', 'c6d4', 'c6d5'];
for (const k of C6_IDS) C1_SIZE[k] = 128;

// 바닥(임시): 젖은 검은 모래 · 갯벌 · 습지 · 자갈 · 바위 — 밤바다 빛은 어둠 덮개가 맡는다
const C6_SAND = { 0: 'tex6_sand', 1: 'tex5_gravel', 3: 'tex6_sea', 4: 'tex5_crag', 8: 'tex6_dock', 9: 'tex6_mud' };   // 2026-12-19 2단계: 6장 전용 바닥재(젖은 검은 모래 · 갯벌 · 소금꽃 습지 · 나무 부두)
const C6_MARSH = { 0: 'tex6_mud', 1: 'tex5_mosspath', 3: 'tex6_sea', 4: 'tex5_crag', 8: 'tex6_dock', 9: 'tex6_salt' };
const C6_PINE = { 0: 'tex5_mosspath', 1: 'tex5_gravel', 3: 'tex_water', 4: 'tex5_crag', 9: 'tex5_slate' };
const C6_CAVE = { 0: 'tex5_slate', 1: 'tex5_gravel', 3: 'tex_water', 4: 'tex5_crag', 9: 'tex_d_crack' };
const C6_FTINT = { 3: '#121a2a', 4: '#1c2028' };   // 물과 절벽만 밤빛으로 (바닥재는 처음부터 밤바다 빛깔)
const C6_CTINT = { 0: '#30343e', 1: '#2c3038', 9: '#2a2e36', 4: '#08090e', 3: '#141a26' };

/* ---------- 몬스터 10종 · 보스 6 (임시 몸은 5장 3D 그림) ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) base = 'raider'; if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], o); delete MT[id].sb; if (o && o.sb) MT[id].sb = o.sb; };
  const SH = { tint: '#07050f', tintA: .8, shade: 1 };   // 그림자 몸: 거의 검은 실루엣, 어둠 속에서 잘 맞지 않음
  mk('c6guard', 'c5knight', { name: '가문 파수병' });
  mk('c6taker', 'c5watch', { name: '불씨 징수원', ranged: true, range: 6, cd: 1.7 });
  mk('c6shade', 'c5mist', Object.assign({ name: '그림자 병사' }, SH));
  mk('c6hound', 'c5yak', Object.assign({ name: '그림자 사냥개', spd: 2.3 }, SH));
  mk('c6pale', 'c5sleep', { name: '빛바랜 사람', spd: .95, tint: '#8a86c8', tintA: .35 });
  mk('c6crab', 'c5spider', { name: '소금 게', armor: .25, tint: '#e8e4dc', tintA: .3 });
  mk('c6drown', 'c5mason', { name: '난파선 익사자', tint: '#2c4c4a', tintA: .45 });
  mk('c6snake', 'c5spider', { name: '갯바위 바다뱀', spd: 2.2, tint: '#1e3a40', tintA: .5 });
  mk('c6gull', 'c5crow', { name: '밤 갈매기', tint: '#141418', tintA: .5 });
  mk('c6mirror', 'c5knight', Object.assign({ name: '거울 그림자' }, SH));
  const lord = (id, base, o) => mk(id, base, Object.assign({ boss: true, elite: true, deadT: 2, scale: (MT[base] && MT[base].scale || 1) * 1.08 }, o));
  lord('c6esh', 'c5mbQ', { name: '불의 파수대장 에쉬', hp: 205000, dmg: 420, spd: 1.2, range: 2.2, cd: 1.15, xp: 4600, r: .95, sb: 'c6esh', tint: '#ff7a2a', tintA: .22 });
  lord('c6capt', 'c5mbK', { name: '난파선의 그림자 선장', hp: 215000, dmg: 430, spd: 1.25, range: 2.3, cd: 1.1, xp: 4900, r: 1, sb: 'c6capt', tint: '#0a0a16', tintA: .6 });
  lord('c6hunt', 'c5mbD', { name: '소금 광산의 그림자 사냥꾼', hp: 222000, dmg: 440, spd: 1.3, range: 2.1, cd: 1.1, xp: 5100, r: 1, sb: 'c6hunt', tint: '#0a0a16', tintA: .6 });
  lord('c6legion', 'c5mbM', { name: '그림자 군단장', hp: 232000, dmg: 450, spd: 1.15, range: 2.2, cd: 1.15, xp: 5400, r: 1, sb: 'c6legion', tint: '#06040e', tintA: .72 });
  lord('c6warden', 'c5mbS', { name: '등대 수문장', hp: 240000, dmg: 460, spd: 1.1, range: 2.1, cd: 1.15, xp: 5700, r: 1, sb: 'c6warden', tint: '#6a6cff', tintA: .3 });
  lord('meshar', 'nimr', { name: '메샤르', hp: 320000, dmg: 480, spd: 1.25, range: 2.3, cd: 1.0, xp: 13000, r: 1.05, sb: 'c6meshar', aura: '110,108,255', deadT: 2.6, scale: (MT.nimr && MT.nimr.scale || 1) });
  Object.assign(STORY_BOSS, {
    c6esh: { col: '255,140,60', fx: 'fx_explosion', strike: '불이 많은 가문만 살아남는다!', wave: '기름을 뿌려라!', call: '파수병들, 불씨를 지켜라!', adds: ['c6guard', 'c6taker'], lv: 61, rage: '내 불은 하나도 나눠 주지 않는다!' },
    c6capt: { col: '70,80,120', fx: 'fx_dark', strike: '바다도 어둠도 내 항로다!', wave: '검은 밀물이 온다!', call: '물에 빠진 자들아, 올라와라!', adds: ['c6drown', 'c6shade'], lv: 63, rage: '모두 물속으로 끌고 간다!' },
    c6hunt: { col: '90,90,130', fx: 'fx_dark', strike: '빛이 있는 곳에는 그림자가 있다', wave: '그물을 던져라!', call: '사냥개들아, 몰아라!', adds: ['c6hound', 'c6shade'], lv: 64, rage: '다 잡아서 어둠에 가둬 주마!' },
    c6legion: { col: '60,50,110', fx: 'fx_dark', strike: '빛을 꺼라. 그러면 아무도 다치지 않는다', wave: '어둠이 밀려간다!', call: '군단이여, 마을로!', adds: ['c6shade', 'c6shade', 'c6hound'], lv: 66, rage: '이 마을의 마지막 불까지!' },
    c6warden: { col: '110,108,255', fx: 'fx_lightning', strike: '남보라 빛은 꺼지지 않는다!', wave: '빛이 돈다!', call: '빛바랜 자들아, 올라와라!', adds: ['c6pale', 'c6shade'], lv: 67, rage: '그분의 빛에 다가오지 마라!' },
    c6meshar: { col: '110,108,255', fx: 'fx_dark', strike: '당신도… 빼앗으러 온 거죠?', wave: '더 밝게… 더 밝게!', call: '그림자들아, 아무도 들이지 마!', adds: ['c6shade', 'c6pale', 'c6hound'], lv: 68, rage: '내가 더 밝아져야 해! 그 애를, 찾아야 해!' }
  });
  try { Object.assign(BOSS_LINES, {
    c6esh: { sp1: '그 자리로 불씨 항아리를 던진다!', sp3: '불길이 사방으로 번진다!', sp2: '파수병들, 불씨를 지켜라!' },
    c6capt: { sp1: '닻을 그 자리로 내리친다!', sp3: '파도가 사방을 휩쓴다!', sp2: '물에 빠진 자들아, 올라와라!' },
    c6hunt: { sp1: '갈고리를 그 자리로 던진다!', sp3: '그물이 사방으로 펼쳐진다!', sp2: '사냥개들아, 몰아라!' },
    c6legion: { sp1: '그림자 칼이 그 자리에 꽂힌다!', sp3: '어둠이 사방으로 터진다!', sp2: '군단이여, 마을로!' },
    c6warden: { sp1: '남보라 빛을 그 자리에 내리꽂는다!', sp3: '빛이 사방으로 터진다!', sp2: '빛바랜 자들아, 올라와라!' },
    c6meshar: { sp1: '네가 선 곳의 빛을 꺼 버린다!', sp3: '어둠이 사방을 덮친다!', sp2: '그림자들아, 빛을 삼켜라!' }
  }); } catch (_) { }
  setTimeout(() => { try { Object.assign(BP_LINE, {
    c6esh: ['불이 많은 가문만 살아남는다!', '내 불은 하나도 나눠 주지 않는다!'],
    c6capt: ['바다도 어둠도 내 항로다!', '모두 물속으로 끌고 간다!'],
    c6hunt: ['빛이 있는 곳에는 그림자가 있다', '다 잡아서 어둠에 가둬 주마!'],
    c6legion: ['빛을 꺼라. 그러면 아무도 다치지 않는다', '이 마을의 마지막 불까지!'],
    c6warden: ['남보라 빛은 꺼지지 않는다!', '그분의 빛에 다가오지 마라!'],
    meshar: ['당신도… 빼앗으러 온 거죠?', '내가 더 밝아져야 해! 그 애를, 찾아야 해!']
  }); } catch (_) { } }, 0);
})();
Object.assign(C1X_LORD, {
  c6d0: { type: 'c6esh', x: 64, y: 60, lv: 61 },
  c6wreck: { type: 'c6capt', x: 64, y: 70, lv: 63 },
  c6d2: { type: 'c6hunt', x: 64, y: 60, lv: 64 },
  c6d4: { type: 'c6warden', x: 64, y: 58, lv: 67 }
});

/* ---------- 6장 지형 테마 (임시: 바닷바람에 누운 소나무·갯바위·갈대·난파선 조각) ---------- */
{ const P3 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop3_' + k]), P4 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop4_' + k]), P5 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop5_' + k]), L = (...g) => [].concat(...g);
  const T6 = (edge, far, o) => Object.assign({ edge, far, farD: 3, deep: 0, edgeP: .6 }, o || {});
  const RK = w => P5(w, 'srockA', 'srockA_b', 'srockB', 'srockB_b'), CL = w => P5(w, 'scliffA', 'scliffA_b', 'scliffB', 'scliffB_b');
  const P6 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop6_' + k]), RK6 = w => P6(w, 'rockA', 'rockA_b', 'rockB', 'rockB_b'), CL6 = w => P6(w, 'cliffA', 'cliffA_b', 'cliffB', 'cliffB_b');
  C1_THEME.pine6 = T6(L(P6(.32, 'pine', 'pine_b'), RK6(.24), P6(.16, 'grass', 'grass_b'), P3(.12, 'stumpA', 'stumpA_b'), P3(.16, 'pineA', 'pineB')), L(CL6(.5), P6(.5, 'pine', 'pine_b')));
  C1_THEME.coast6 = T6(L(RK6(.32), P6(.2, 'grass', 'grass_b'), P6(.14, 'kelp', 'kelp_b'), P3(.1, 'reedA', 'reedA_b'), P6(.12, 'pine', 'pine_b'), P3(.12, 'logA', 'logA_b')), L(CL6(.65), RK6(.35)), { edgeP: .55 });
  C1_THEME.marsh6 = T6(L(P3(.3, 'reedA', 'reedA_b'), P6(.2, 'grass', 'grass_b'), P6(.14, 'salt', 'salt_b'), P3(.12, 'swampT', 'swampT_b'), RK6(.14), P6(.1, 'kelp', 'kelp_b')), L(P3(.4, 'swampT', 'swampT_b'), CL6(.6)));
  C1_THEME.camp6 = T6(L(RK6(.22), P4(.12, 'tentA', 'tentA_b'), P6(.16, 'flag', 'flag_b'), P6(.16, 'jar', 'jar_b'), P3(.12, 'palisA', 'palisA_b'), P6(.22, 'pine', 'pine_b')), L(CL6(.6), RK6(.4)), { edgeP: .55 });
}

/* ---------- 지역 ---------- */
const C6W = (o) => c1Web(Object.assign({ walkTile: 0, base: 0, alt: 9, dirt: .45, lake: 2, gap: 15, blob: [4.5, 8], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0] }, o));
// 횃불(진짜 불빛): 어둠 덮개에서 이 둘레만 밝다
const C6TZ = 96;   // 횃불대 꼭대기 높이(화면 px)
const C6_TORCHES = [];   // 횃불대 꼭대기에서 타오르는 불꽃 (그림은 3D 횃불대, 불꽃은 코드로)
function c6Torch(x, y, r = 95) { x = Math.floor(x) + .5; y = Math.floor(y) + .5; const i = Math.floor(y) * N + Math.floor(x); if (block[i]) return null;
  propAt('prop6_torch' + ((x * 7 + y) % 2 > 1 ? '_b' : ''), Math.floor(x), Math.floor(y), 1, 1, 1);
  const L = { k: 'torch6', x, y, z: C6TZ, r, a: .62, fire: true }; LAMPS.push(L); C6_TORCHES.push(L); return L; }
function c6TorchNear(x, y, r) { for (let d = 0; d <= 5; d++) for (let a = 0; a < Math.max(1, d * 8); a++) { const t = a / Math.max(1, d * 8) * TAU, xx = x + Math.round(Math.cos(t) * d), yy = y + Math.round(Math.sin(t) * d); if (xx > 2 && yy > 2 && xx < N - 3 && yy < N - 3 && !block[yy * N + xx] && tile[yy * N + xx] !== 3) return c6Torch(xx, yy, r); } return null; }
function genC6Town() {   // 네르: 바닷가 계단식 어촌, 한가운데 횃불을 나누던 광장
  c1Web({ seed: 6606, theme: 'coast6', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .35, lake: .25, gap: 19, blob: [6.5, 9.5], corr: [3.8, 4.8], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'T',
    spots: [{ id: 'square', name: '불을 나누던 광장', x: 64, y: 60, r: 13, t: 0 }, { id: 'dock', name: '나무 부두', x: 30, y: 84, r: 7, t: 9 },
      { id: 'lamps', name: '등잔 가게 골목', x: 92, y: 80, r: 7, t: 0 }, { id: 'elder', name: '별을 기억하는 언덕', x: 98, y: 40, r: 6, t: 9 }],
    mons: [[]],
    decor: ({ R, put }) => {
      const near = (k, x, y, w, d, o) => { for (let r = 0; r <= 8; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU; if (put(k, x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), w, d, 1, o)) return true; } return false; };
      for (const [x, y, k, f] of [[44, 44, 'A', 0], [84, 44, 'B', 1], [42, 66, 'B', 0], [88, 64, 'A', 1], [50, 92, 'A', 0], [80, 94, 'B', 1], [104, 52, 'A', 1], [24, 52, 'B', 0], [104, 92, 'B', 1], [22, 100, 'A', 0]]) near('prop6_house' + k + (f ? '_b' : ''), x, y, 3, 3, { flip: !!f });   // 2026-12-19 3단계: 6장 어촌 집
      near('prop6_lamps_b', 96, 76, 3, 3); LAMPS.push({ k: 'shop6', x: 97.5, y: 79.5, z: 40, r: 90, a: .5, fire: true }); near('prop6_houseB_b', 70, 40, 3, 3, { flip: true });   // 등잔 가게 · 언덕 위 집
      near('prop6_hearth', 63, 59, 2, 2);   // 광장 한가운데 불을 나누던 화덕
      for (const [x, y, f] of [[24, 90, 0], [36, 92, 1], [20, 80, 1]]) near('prop6_boat' + (f ? '_b' : ''), x, y, 2, 1, { flip: !!f });
      for (const [x, y, f] of [[40, 80, 0], [44, 96, 1], [16, 92, 0]]) near('prop6_net' + (f ? '_b' : ''), x, y, 2, 1, { flip: !!f });
      near('prop6_wreck', 12, 68, 2, 2); for (const [x, y, k] of [[90, 84, 'jar'], [94, 86, 'jar_b'], [100, 82, 'jar'], [86, 88, 'salt'], [104, 86, 'salt_b']]) near('prop6_' + k, x, y, 1, 1, { flip: k.endsWith('_b') });
      for (const [x, y] of [[18, 76], [28, 96], [10, 86]]) near('prop6_kelp', x, y, 1, 1);
    } });
  for (let y = 78; y <= 94; y++) for (let x = 20; x <= 40; x++) { const i = y * N + x; if (!block[i] && Math.hypot(x - 30, (y - 86) * 1.3) < 9) tile[i] = 8; }   // 나무 부두
  for (const [x, y] of [[57, 54], [71, 54], [57, 67], [71, 67], [64, 50], [46, 58], [82, 58], [64, 76], [32, 80], [92, 74], [98, 44], [26, 60], [102, 60], [52, 88], [78, 90]]) c6TorchNear(x, y, 100);
}
function genC6Pine() {   // 내리막 솔숲: 5장에서 내려오는 어두운 솔숲길. 별 없는 하늘을 처음 본다
  C6W({ seed: 6611, theme: 'pine6', dirt: .5, lv: [58, 59], root: 'E',
    mons: [['c6gull', 'c6crab'], ['c6guard', 'c6gull'], ['c6guard', 'c6crab', 'c6gull']],
    spots: [{ id: 'view', name: '바다가 내려다보이는 바위', x: 40, y: 60, r: 7, t: 9 }, { id: 'camp', name: '버려진 횃불 자리', x: 84, y: 36, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop5_cairnA', 40, 56, 1, 1, 1); } });
  for (const [x, y] of [[100, 64], [70, 62], [42, 64], [86, 40], [64, 34], [64, 94]]) c6TorchNear(x, y, 90);
}
function genC6Hill() {   // 파수대 언덕: 불의 가문 본거지. 불씨를 거두는 파수대들
  C6W({ seed: 6622, theme: 'camp6', dirt: .4, lv: [59, 60], root: 'S',
    mons: [['c6guard', 'c6taker'], ['c6guard', 'c6guard'], ['c6taker', 'c6guard', 'c6guard']],
    spots: [{ id: 'tower', name: '불씨를 거두는 파수대', x: 64, y: 54, r: 10, t: 9 }, { id: 'store', name: '불 창고 입구', x: 30, y: 16, r: 5, t: 9 }],
    decor: ({ put }) => { for (const [x, y] of [[58, 48], [70, 48], [58, 60], [70, 60]]) put(x > 64 ? 'prop6_flag_b' : 'prop6_flag', x, y, 1, 1, 1, { flip: x > 64 }); put('bld_watchtower_w', 62, 46, 2, 2, 1); put('prop4_tentA', 76, 56, 2, 2, 1); for (const [x, y, k] of [[66, 62, 'jar'], [68, 63, 'jar_b'], [60, 62, 'jar'], [62, 64, 'jar_b']]) put('prop6_' + k, x, y, 1, 1, 1); } });
  for (const [x, y] of [[56, 52], [72, 52], [56, 58], [72, 58], [64, 64], [36, 20], [64, 100], [40, 70], [90, 60]]) c6TorchNear(x, y, 100);
}
function genC6Pass() {   // 횃불 고개: 가문에 끌려가는 사람들의 길
  C6W({ seed: 6633, theme: 'camp6', dirt: .45, gap: 14, blob: [4.5, 7.5], corr: [3, 4.2], lv: [59, 60], root: 'S',
    mons: [['c6guard', 'c6taker'], ['c6taker', 'c6gull'], ['c6guard', 'c6taker', 'c6guard']],
    spots: [{ id: 'line', name: '끌려가던 사람들의 자리', x: 64, y: 60, r: 8, t: 9 }, { id: 'post', name: '고개 검문소', x: 96, y: 64, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop4_chainA', 62, 58, 1, 1, 0); put('prop4_chainA_b', 66, 62, 1, 1, 0, { flip: true }); put('prop3_palisA', 94, 60, 1, 1, 1); put('prop3_palisA_b', 98, 60, 1, 1, 1, { flip: true }); } });
  for (const [x, y] of [[60, 56], [68, 64], [94, 66], [64, 100], [30, 64], [64, 26]]) c6TorchNear(x, y, 95);
}
function genC6Sand() {   // 물안개 모래톱: 바다 안개가 깔린 모래톱 (사람 1)
  C6W({ seed: 6644, theme: 'coast6', dirt: .5, lake: .3, lv: [60, 61], root: 'N',
    mons: [['c6crab', 'c6shade'], ['c6crab', 'c6gull'], ['c6shade', 'c6crab', 'c6hound']],
    spots: [{ id: 'bar', name: '안개 낀 모래톱 끝', x: 50, y: 84, r: 8, t: 9 }, { id: 'nets', name: '그물 말리던 자리', x: 88, y: 44, r: 6, t: 9, pack: 1 }],
    decor: ({ put }) => { put('prop6_boat', 54, 80, 2, 1, 1); put('prop6_net', 86, 46, 2, 1, 1); put('prop6_net_b', 90, 42, 2, 1, 1, { flip: true }); for (const [x, y] of [[46, 88], [58, 86], [40, 78]]) put('prop6_kelp', x, y, 1, 1, 0); } });
  for (const [x, y] of [[64, 30], [86, 40], [64, 60]]) c6TorchNear(x, y, 85);
}
function genC6Cape() {   // 갯바위 곶: 파도가 들이치는 바위 곶 (사람 4)
  C6W({ seed: 6655, theme: 'coast6', dirt: .45, lake: .25, gap: 14, blob: [4.5, 7.5], lv: [63, 64], root: 'N',
    mons: [['c6snake', 'c6gull'], ['c6snake', 'c6shade'], ['c6gull', 'c6snake', 'c6hound']],
    spots: [{ id: 'rock', name: '파도 치는 바위 끝', x: 40, y: 70, r: 7, t: 9 }, { id: 'cave', name: '해식 동굴 입구', x: 64, y: 112, r: 5, t: 9 }],
    decor: ({ put }) => { for (let k = 0; k < 6; k++) put(k % 2 ? 'prop6_rockA' : 'prop6_rockB_b', 34 + k * 3, 62 + (k % 3) * 3, 1, 1, 1, { flip: k % 2 === 0 }); for (const [x, y] of [[44, 74], [36, 76]]) put('prop6_kelp_b', x, y, 1, 1, 0); } });
  for (const [x, y] of [[64, 24], [100, 64], [64, 100]]) c6TorchNear(x, y, 80);
}
function genC6Wreck() {   // 난파선 해변: 부서진 배들이 박힌 해변 (사람 3) · 그림자 선장
  C6W({ seed: 6666, theme: 'coast6', dirt: .5, lake: .25, lv: [62, 63], root: 'E', boss: { x: 64, y: 70 },
    mons: [['c6drown', 'c6gull'], ['c6drown', 'c6shade'], ['c6drown', 'c6gull', 'c6hound']],
    spots: [{ id: 'hull', name: '모래에 박힌 배 밑창', x: 36, y: 40, r: 7, t: 9 }],
    decor: ({ put }) => { put('prop6_wreck', 32, 36, 2, 2, 1); put('prop6_wreck_b', 100, 96, 2, 2, 1, { flip: true }); put('prop6_boat_b', 96, 40, 2, 1, 1); for (const [x, y] of [[40, 44], [28, 46], [104, 90]]) put('prop6_kelp', x, y, 1, 1, 0); } });
}
function genC6Marsh() {   // 소금 습지: 소금꽃이 핀 갯벌 습지 (사람 2)
  C6W({ seed: 6677, theme: 'marsh6', dirt: .55, lake: .2, lv: [61, 62], root: 'E',
    mons: [['c6crab', 'c6shade'], ['c6crab', 'c6hound'], ['c6shade', 'c6crab', 'c6crab']],
    spots: [{ id: 'salt', name: '소금 더미 사이', x: 70, y: 76, r: 7, t: 9 }, { id: 'mine', name: '소금 광산 입구', x: 12, y: 40, r: 5, t: 9 }],
    decor: ({ put }) => { for (let k = 0; k < 5; k++) put(k % 2 ? 'prop6_salt' : 'prop6_salt_b', 64 + k * 3, 70 + (k % 2) * 3, 1, 1, 1, { flip: k % 2 === 0 }); } });
  for (const [x, y] of [[100, 64], [18, 40]]) c6TorchNear(x, y, 80);
}
function genC6Shore() {   // 그림자 해안: 남보라 빛 등대로 가는 마지막 해안길 (사람 5)
  C6W({ seed: 6688, theme: 'coast6', dirt: .4, lake: .2, gap: 15, blob: [5, 8], lv: [64, 66], root: 'E',
    mons: [['c6shade', 'c6pale'], ['c6shade', 'c6hound'], ['c6pale', 'c6shade', 'c6hound']],
    spots: [{ id: 'tide', name: '그림자가 고인 물가', x: 56, y: 92, r: 7, t: 9 }, { id: 'light', name: '등대로 가는 해안길', x: 20, y: 64, r: 6, t: 9 }],
    decor: ({ put }) => { put('prop6_wreck_b', 60, 96, 2, 2, 1); for (const [x, y] of [[50, 98], [64, 90]]) put('prop6_kelp', x, y, 1, 1, 0); for (let r = 0; r < 6; r++) if (put('prop6_light', 14 - r, 50 - r, 3, 3, 1)) break; } });
}
const C6D = (id, name, gen, o) => Object.assign({ name, town: name, cave: 1, dark: true, big: true, size: 128, bg: 'tex5_slate', tex: C6_CAVE, tint: C6_CTINT, ch1: 1, ch2: 1, gen }, o || {});
const C6Z = {
  c6town: { name: '네르', town: '네르', big: true, size: 128, bg: 'tex_d_sand', tex: C6_SAND, tint: C6_FTINT, gen: genC6Town, safe: { x: 64, y: 62, r: 34 }, spawn: { x: 64, y: 70 }, peaceful: true, ch1: 1, ch2: 1 },
  c6pine: { name: '내리막 솔숲', town: '내리막 솔숲', big: true, size: 128, bg: 'tex5_mosspath', tex: C6_PINE, tint: C6_FTINT, gen: genC6Pine, ch1: 1, ch2: 1 },
  c6hill: { name: '파수대 언덕', town: '파수대 언덕', big: true, size: 128, bg: 'tex5_gravel', tex: C6_PINE, tint: C6_FTINT, gen: genC6Hill, ch1: 1, ch2: 1 },
  c6pass: { name: '횃불 고개', town: '횃불 고개', big: true, size: 128, bg: 'tex5_gravel', tex: C6_PINE, tint: C6_FTINT, gen: genC6Pass, ch1: 1, ch2: 1 },
  c6sand: { name: '물안개 모래톱', town: '물안개 모래톱', big: true, size: 128, bg: 'tex_d_sand', tex: C6_SAND, tint: C6_FTINT, gen: genC6Sand, ch1: 1, ch2: 1 },
  c6cape: { name: '갯바위 곶', town: '갯바위 곶', big: true, size: 128, bg: 'tex5_crag', tex: C6_SAND, tint: C6_FTINT, gen: genC6Cape, ch1: 1, ch2: 1 },
  c6wreck: { name: '난파선 해변', town: '난파선 해변', big: true, size: 128, bg: 'tex_d_sand', tex: C6_SAND, tint: C6_FTINT, gen: genC6Wreck, ch1: 1, ch2: 1 },
  c6marsh: { name: '소금 습지', town: '소금 습지', big: true, size: 128, bg: 'tex_swamp', tex: C6_MARSH, tint: C6_FTINT, gen: genC6Marsh, ch1: 1, ch2: 1 },
  c6shore: { name: '그림자 해안', town: '그림자 해안', big: true, size: 128, bg: 'tex_d_sand', tex: C6_SAND, tint: C6_FTINT, gen: genC6Shore, ch1: 1, ch2: 1 },
  c6d0: C6D('c6d0', '가문의 불 창고', () => dgBuild({ seed: 6700, style: 'cellar', lv: [60, 61], floor: 9, mons: [['c6guard', 'c6taker'], ['c6taker']], edge: [[.5, 'prop3_crockA'], [.3, 'prop_timbers'], [.2, 'prop3_stalA']], edgeP: .45,
    spots: [{ id: 'jars', name: '거둔 불씨 항아리들', x: 64, y: 70, r: 6, t: 9 }] })),
  c6d1: C6D('c6d1', '해식 동굴', () => dgBuild({ seed: 6711, style: 'procession', lv: [61, 62], floor: 9, mons: [['c6snake'], ['c6snake', 'c6crab']], edge: [[.5, 'prop3_stalA'], [.3, 'prop3_crockA'], [.2, 'prop5_srockA']], edgeP: .4,
    spots: [{ id: 'pool', name: '조수 웅덩이', x: 64, y: 64, r: 6, t: 9 }] })),
  c6d2: C6D('c6d2', '소금 광산', () => dgBuild({ seed: 6722, style: 'rings', lv: [62, 64], floor: 9, mons: [['c6shade', 'c6hound'], ['c6crab', 'c6shade']], edge: [[.4, 'prop_orepile'], [.3, 'prop_timbers'], [.3, 'prop3_blocksA']], edgeP: .4,
    spots: [{ id: 'shaft', name: '무너진 갱도 끝', x: 64, y: 76, r: 6, t: 9 }] })),
  c6d3: C6D('c6d3', '그림자 굴', () => dgBuild({ seed: 6733, style: 'catacomb', lv: [64, 65], floor: 9, mons: [['c6shade', 'c6mirror'], ['c6shade', 'c6hound']], edge: [[.5, 'prop3_stalA'], [.5, 'prop4_chainA']], edgeP: .4,
    spots: [{ id: 'cell', name: '그림자 감옥', x: 64, y: 62, r: 7, t: 9 }] })),
  c6d4: C6D('c6d4', '등대 내부', () => dgBuild({ seed: 6744, style: 'rings', lv: [66, 67], floor: 9, mons: [['c6pale', 'c6shade'], ['c6pale']], edge: [[.5, 'prop3_crockA'], [.5, 'pillar']], edgeP: .4,
    spots: [{ id: 'stairs', name: '나선 계단참', x: 64, y: 76, r: 6, t: 9 }] })),
  c6d5: C6D('c6d5', '남보라 등대 꼭대기', () => dgBuild({ seed: 6755, style: 'rings', lv: [67, 68], floor: 9, cap: 6, mons: [['c6pale', 'c6shade']], edge: [[.5, 'prop3_crockA'], [.5, 'pillar']], edgeP: .4,
    spots: [{ id: 'lamp', name: '남보라 등불 앞', x: 64, y: 68, r: 6, t: 9 }] }),
    { boss: { type: 'meshar', x: 64, y: 56, lvl: 68 }, bossAt: 23, stone: 'indigo', down: '메샤르가 무릎을 꿇었습니다. 남보라 빛이 꺼졌습니다.' })
};
for (const [id, z] of Object.entries(C6Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, Object.keys(C1_GATES[id])[0]); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } if (!z.spawn) z.spawn = { x: 64, y: 66 }; ZONES[id] = z; delete z.ch2; }
try { Object.assign(WORLD.zones, { c6d4: [7, 2], c6d2: [8, 2], c6marsh: [9, 2], c6pass: [10, 2], c6hill: [11, 2], c6d5: [7, 3], c6d1: [8, 3], c6shore: [9, 3], c6town: [10, 3], c6pine: [11, 3],
  c6d3: [7, 4], c6d0: [8, 4], c6wreck: [9, 4], c6cape: [10, 4], c6sand: [11, 4] }); WORLD.towns.c6town = 1; } catch (_) { }
try { const B = {}; for (const k of C6_IDS) B[k] = k === 'c6town' ? 'c6town' : k === 'c6d5' ? 'c6boss' : C6Z[k].cave ? 'c6cave' : 'c6field'; Object.assign(BGM_ZONE, B); } catch (_) { }   // 6장 전용 곡 (2026-12-20)
try { const t = STONES.find(s => s.id === 'indigo'); if (t) { t.where = '별 없는 바닷가 · 남보라 등대 꼭대기'; t.foe = '어둠의 가디언 · 메샤르'; } } catch (_) { }
try { if (!TV_CH.some(c => c[0] === 'c6')) TV_CH.push(['c6', '6장 · 별 없는 바닷가']); } catch (_) { }
PURIFY.indigo = { w: '아무도 너를 비추지 않는다. 네가, 스스로 빛나라.', good: '저에게는 빛이 없습니다. 엘께 받은 빛을 전하겠습니다', bad: '누구도 비춰 주지 않는다. 내 힘으로 빛이 되겠다', ok: '스스로 빛날 수 없다는 고백에 남보라 빛이 걷히고, 보석이 위에서 오는 빛을 받아 맑은 남빛으로 비춥니다.' };
// 지도 밖 테두리: 숲 대신 젖은 바위·절벽·소나무
{ const dt = drawTree; drawTree = function (c, o) {
    if (!ZONE || typeof zoneId !== 'string' || !zoneId.startsWith('c6') || ZONE.cave) return dt.apply(this, arguments);
    const v = o.v, w = v * 11 % 1, pick = v < .32 ? 'prop6_rockA' : v < .55 ? 'prop6_rockB' : v < .75 ? 'prop6_cliffB' : v < .82 ? 'prop6_cliffA' : 'prop6_pine';
    const k = pick + (w > .5 ? '_b' : ''), S = SPR[k]; if (!S || !S.img) return dt.apply(this, arguments);
    const tree = pick === 'prop6_pine', cliff = pick.includes('cliff');
    const sc = (tree ? .8 + w * .2 : cliff ? .85 + w * .2 : 1.15 + (v * 13 % 1) * .35) * o.s, sx = isoX(o.x, o.y), sy = isoY(o.x, o.y);
    shadow(c, sx, sy, (tree ? 14 : cliff ? 26 : 20) * o.s);
    const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * sc * .42, S.h * sc * .92));
    drawSpr(c, k, sx, sy + (tree ? 3 : 6), { scale: sc, flip: v * 7 % 1 > .5, alpha: al == null ? undefined : al });
  }; }

/* ===== 넓은 보스 싸움터 (반지름 13~15칸) ===== */
arenaDef('c6d0', { cx: 64, cy: 60, r: 13, floor: 9,
  decor: ({ put, fire, at }) => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 11.8); put(k % 2 ? 'prop6_jar' : 'prop6_jar_b', x, y, 1, 1, 1); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; if (ARENA_N(a)) continue; const [x, y] = at(a, 9.4); fire(Math.floor(x) + .5, Math.floor(y) + .5, 120); }
    for (const a of [.5, 2.6, 3.7, 5.6]) { const [x, y] = at(a, 12.4); put(a > 3 ? 'prop6_flag_b' : 'prop6_flag', x, y, 1, 1, 1, { flip: a > 3 }); } },
  paint: (c, t, A) => { const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy), g = c.createRadialGradient(X, Y, 20, X, Y, 340); g.addColorStop(0, 'rgba(120,50,10,.3)'); g.addColorStop(1, 'rgba(60,20,8,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 340, 170, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(30,18,8,.5)'; c.lineWidth = 3; arenaEll(c, A, 5.5); c.stroke(); for (let k = 0; k < 10; k++) { arenaSeg(c, A, k / 10 * TAU, 5.8, 8.2); c.stroke(); } },
  top: (c, t, A) => { c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 40; k++) { const life = ((t * (.12 + (k % 4) * .03) + k * .137) % 1), a = k * 2.399, rr = 2 + (k * 5.1 % 10), x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr, X = isoX(x, y) + Math.sin(t * 1.3 + k) * 8, Y = isoY(x, y) - life * 170, al = Math.sin(life * Math.PI) * .55;
      c.fillStyle = `rgba(255,${120 + (k % 6) * 16},50,${al})`; c.fillRect(X, Y, 2, 2); } c.globalCompositeOperation = 'source-over'; } });
arenaDef('c6wreck', { cx: 64, cy: 70, r: 14, floor: 0,
  decor: ({ put, at }) => { for (const [a, k] of [[.4, 'prop6_wreck'], [2.4, 'prop6_wreck_b'], [3.6, 'prop6_boat'], [5.4, 'prop6_wreck']]) { const [x, y] = at(a, 13); put(k, x, y, 2, 2, 1, { flip: a > 3 }); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .3; if (ARENA_N(a)) continue; const [x, y] = at(a, 12.2); put(k % 2 ? 'prop6_rockA' : 'prop6_rockB_b', x, y, 1, 1, 1); } },
  paint: (c, t, A) => { for (let k = 0; k < 4; k++) { const rr = 4 + k * 2.6 + Math.sin(t * .8 + k) * .4; c.strokeStyle = `rgba(20,30,50,${.35 - k * .06})`; c.lineWidth = 3; arenaEll(c, A, rr); c.stroke(); } } });
arenaDef('c6d2', { cx: 64, cy: 60, r: 13, floor: 9,
  decor: ({ put, fire, at }) => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 12); put(k % 3 ? 'prop3_blocksA' : 'prop_orepile', x, y, 1, 1, 1, { flip: k % 2 === 0 }); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + TAU / 8; const [x, y] = at(a, 9.5); fire(Math.floor(x) + .5, Math.floor(y) + .5, 100); } },
  paint: (c, t, A) => { const R = mulberry32(6262); for (let k = 0; k < 40; k++) { const a = R() * TAU, rr = R() * 11, x = A.cx + Math.cos(a) * rr, y = A.cy + Math.sin(a) * rr; c.fillStyle = 'rgba(230,228,220,.18)'; c.beginPath(); c.ellipse(isoX(x, y), isoY(x, y), 10 + R() * 14, 4 + R() * 6, 0, 0, TAU); c.fill(); } } });
const C6WB = [[45], [135], [225], [315]].map(([d]) => d * Math.PI / 180);   // 수문장 방의 남보라 횃대 4개 (방 가운데에서 9.5칸)
arenaDef('c6d4', { cx: 64, cy: 58, r: 14, floor: 9,
  decor: ({ put, at }) => { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 13); put('prop4_pillarA', x, y, 1, 1, 1, { flip: k % 2 === 0 }); } for (const a of C6WB) { const [x, y] = at(a, 9.5); block[Math.floor(y) * N + Math.floor(x)] = 1; } },
  paint: (c, t, A) => { c.strokeStyle = 'rgba(110,108,255,.22)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { arenaEll(c, A, 3 + k * 3.2); c.stroke(); } } });
arenaDef('c6d5', { cx: 64, cy: 58, r: 15, floor: 9,
  decor: ({ put, at }) => { for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; if (ARENA_N(a)) continue; const [x, y] = at(a, 14.2); put('prop4_pillarA', x, y, 1, 1, 1, { flip: k % 2 === 0 }); } },
  paint: (c, t, A) => { const X = isoX(A.cx, A.cy), Y = isoY(A.cx, A.cy), g = c.createRadialGradient(X, Y, 10, X, Y, 300); g.addColorStop(0, 'rgba(110,108,255,.28)'); g.addColorStop(1, 'rgba(60,50,160,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 300, 150, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(150,150,255,.35)'; c.lineWidth = 2; arenaEll(c, A, 6); c.stroke(); arenaEll(c, A, 10.5); c.stroke(); for (let k = 0; k < 12; k++) { arenaSeg(c, A, k / 12 * TAU + t * .05, 6.3, 10.2); c.stroke(); } } });

/* ===== 어둠 (서쪽·등대 쪽일수록 짙다) · 남보라 횃대 · 위에서 내려오는 빛 ===== */
// 늘 그리는 바닥·위 그림은 spx(260개가 넘으면 오래된 것부터 빠짐) 대신 바닥/위 그리기에 직접 건다
const C6GD = [], C6TOP = [], C6LAY = o => { if (o.gd) C6GD.push(o.gd); if (o.td) C6TOP.push(o.td); };
{ const bg = btGround; btGround = function (c) { const r = bg.apply(this, arguments); if (typeof zoneId === 'string' && zoneId.startsWith('c6')) for (const f of C6GD) { c.save(); try { f(c); } catch (_) { } c.restore(); } return r; }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); if (typeof zoneId === 'string' && zoneId.startsWith('c6')) for (const f of C6TOP) { c.save(); try { f(c); } catch (_) { } c.restore(); } }; }
const C6DARK = { c6pine: .52, c6hill: .5, c6pass: .55, c6town: .44, c6sand: .58, c6cape: .62, c6marsh: .74, c6wreck: .76, c6shore: .82, c6d0: .66, c6d1: .78, c6d2: .8, c6d3: .86, c6d4: .8, c6d5: .76 };
const C6BZ = 62;   // 남보라 횃대 그릇 높이(화면 px)
const C6 = { off: null, braz: [], pillar: null, total: 0, sparkT: 0 };
function c6Clear() { return Q && Q.stage >= 25; }
function c6On() { return typeof zoneId === 'string' && zoneId.startsWith('c6') && ZONE && !(ZONE.tv); }
// 남보라 횃대: 마을(2막 장면 뒤~정화 전) · 수문장 방. 다가가 1초 서 있으면 꺼진다
function c6BrazSetup() {
  C6.braz = [];
  const stand = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); if (!statics.some(o => o.spr && o.spr.startsWith('prop6_braz') && o.x === X && o.y === Y)) propAt('prop6_braz' + ((X + Y) % 2 ? '_b' : ''), X, Y, 1, 1, 1); };
  if (zoneId === 'c6town' && Q.c6ind && Q.stage <= 23) for (const [x, y] of [[60, 56], [68, 56], [60, 64], [68, 64], [64, 52]]) { if (Q.c6douse && Q.c6douse[x + ',' + y]) continue; C6.braz.push({ x: x + .5, y: y + .5, on: 1, id: x + ',' + y, t: 0 }); }
  if (zoneId === 'c6d4') for (const a of C6WB) C6.braz.push({ x: Math.floor(64 + Math.cos(a) * 9.5) + .5, y: Math.floor(58 + Math.sin(a) * 9.5) + .5, on: 1, war: 1, t: 0 });
  for (const b of C6.braz) stand(b.x, b.y);
}
{ const lz = loadZone; loadZone = function () { C6_TORCHES.length = 0; const r = lz.apply(this, arguments); try { C6.pillar = null; C6.total = 0; c6BrazSetup(); c6Shore(); } catch (_) { } return r; }; }
function c6Lights() {   // [x, y, 반지름(칸)] — 그림자 몬스터가 '빛 안'에 있는지, 어둠 덮개를 어디서 걷을지
  const L = []; for (const l of LAMPS) { if (l.on && !l.on()) continue; L.push([l.x, l.y, Math.max(2.6, (l.r || 80) / 26)]); }
  for (const b of C6.braz) if (b.on) L.push([b.x, b.y, 4.2]);
  if (C6.pillar) L.push([C6.pillar.x, C6.pillar.y, C6.pillar.r + .6]);
  return L;
}
function c6Lit(x, y) { for (const [lx, ly, r] of c6Lights()) if (dxy(x, y, lx, ly) < r) return true; return false; }
function c6Dark(c) {
  let lv = C6DARK[zoneId] ?? .6; if (c6Clear()) lv *= .35; if (C6.total) lv = Math.max(lv, .95);
  const W = Math.ceil(VW / 4), H = Math.ceil(VH / 4); if (!C6.off) C6.off = document.createElement('canvas');
  const o = C6.off; if (o.width !== W || o.height !== H) { o.width = W; o.height = H; }
  const g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  g.fillStyle = `rgba(3,4,12,${lv})`; g.fillRect(0, 0, W, H); g.setTransform(.25, 0, 0, .25, 0, 0); g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => { const X = isoX(x, y), Y = isoY(x, y) - 18; if (X < -r || Y < -r || X > VW + r || Y > VH + r) return; const gr = g.createRadialGradient(X, Y, r * .15, X, Y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .55})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(X, Y, r, r * .62, 0, 0, TAU); g.fill(); };
  hole(P.x, P.y, C6.total ? 70 : 190, C6.total ? .5 : .95);
  for (const [x, y, r] of c6Lights()) hole(x, y, r * 44, 1);
  const s = storyCur(); if (s && (s.t === 'read' || s.t === 'go') && s.zone === zoneId) { const [x, y] = storyXY(s); hole(x, y, 110, .8); }
  c.save(); c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = true; c.drawImage(o, 0, 0, W, H, 0, 0, VW, VH); c.restore();
}
const C6POST = [];   // 어둠 덮개 위에 그리는 것들 (빛 자체: 빛기둥 · 수문장 빛줄기)
{ const dg = drawLampGlow; drawLampGlow = function (c) { try { if (c6On()) { c6Dark(c); for (const f of C6POST) { c.save(); try { f(c); } catch (_) { } c.restore(); } } } catch (_) { } return dg.apply(this, arguments); }; }
{ const dd = drawDarkness; drawDarkness = function () { if (c6On()) return; return dd.apply(this, arguments); }; }
// 남보라 횃대 · 빛기둥 그리기
C6LAY({ gd: (c) => { if (!c6On()) return;
    for (const b of C6.braz) { const X = isoX(b.x, b.y), Y = isoY(b.x, b.y);
      if (b.on && b.t > 0) { c.strokeStyle = 'rgba(255,230,160,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, 30, 15, 0, -Math.PI / 2, -Math.PI / 2 + TAU * b.t); c.stroke(); } }
    const pl = C6.pillar; if (pl) { const X = isoX(pl.x, pl.y), Y = isoY(pl.x, pl.y), k = Math.min(1, (time - pl.t0) / .5);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(X, Y, 4, X, Y, pl.r * 34); g.addColorStop(0, `rgba(255,252,235,${.55 * k})`); g.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, pl.r * 34, pl.r * 17, 0, 0, TAU); c.fill(); c.restore(); } },
  td: (c) => { if (!c6On()) return;
    for (const b of C6.braz) { const X = isoX(b.x, b.y), Y = isoY(b.x, b.y);
      if (!b.on) { c.globalAlpha = .4; c.drawImage(spTex('smoke', '120,120,130', 1), X - 12, Y - C6BZ - 30, 24, 30); c.globalAlpha = 1; continue; }
      c.save(); c.globalCompositeOperation = 'lighter'; const fl = .8 + Math.sin(time * 9 + b.x) * .12 + Math.sin(time * 23 + b.y) * .06;
      const H0 = Y - C6BZ, g = c.createRadialGradient(X, H0 - 8, 2, X, H0 - 8, 90); g.addColorStop(0, `rgba(170,165,255,${.8 * fl})`); g.addColorStop(.3, `rgba(110,108,255,${.35 * fl})`); g.addColorStop(1, 'rgba(60,40,200,0)'); c.fillStyle = g; c.fillRect(X - 90, H0 - 98, 180, 180);
      c.restore(); }
  } });
C6POST.push((c) => { const pl = C6.pillar; if (pl) { const X = isoX(pl.x, pl.y), Y = isoY(pl.x, pl.y), k = Math.min(1, (time - pl.t0) / .5), W = pl.r * 30;
      c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(X, Y, 4, X, Y, W * 1.3); gg.addColorStop(0, `rgba(255,252,235,${.5 * k})`); gg.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(X, Y, W * 1.3, W * .65, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(X - W, 0, X + W, 0); g.addColorStop(0, 'rgba(255,250,230,0)'); g.addColorStop(.5, `rgba(255,252,240,${.78 * k})`); g.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = g; c.fillRect(X - W, Y - 900, W * 2, 900);
      for (let i = 0; i < 14; i++) { const ph = (time * .5 + i / 14) % 1, x = X + Math.sin(i * 7.3) * W * .7, y = Y - ph * 600; c.fillStyle = `rgba(255,250,220,${(1 - ph) * .7 * k})`; c.fillRect(x, y, 2, 6); } c.restore(); } });
// 남보라 횃대 끄기: 곁에 1초 서 있으면 꺼진다
setInterval(() => { try { if (!c6On() || !P || !P.alive) return; for (const b of C6.braz) { if (!b.on) continue;
      if (dxy(P.x, P.y, b.x, b.y) < 1.9) { b.t = Math.min(1, b.t + .1); if (b.t >= 1) { b.on = 0; b.t = 0; b.off = time; ring(b.x, b.y, 1.2, 'rgba(160,160,255,.8)', .5, 3); floater(b.x, b.y, '남보라 빛을 껐다', '#b8b6ff', 15, 80); try { sfx('magic'); } catch (_) { }
          if (b.id) { Q.c6douse = Q.c6douse || {}; Q.c6douse[b.id] = 1; persist(); } } }
      else b.t = Math.max(0, b.t - .2); } } catch (_) { } }, 100);
// 그림자 몬스터: 빛 밖에서는 잘 맞지 않는다 · 메샤르 3단계 완전한 어둠에서는 빛기둥 안에서만 피해가 들어간다
{ const dm = dmgMonster; dmgMonster = function (m, base, o) {
    try { if (m && m.alive && c6On() && typeof base === 'number') {
      if (m.type === 'meshar' && C6.total) { if (!(C6.pillar && dxy(P.x, P.y, C6.pillar.x, C6.pillar.y) < C6.pillar.r)) { if (!m._c6missT || time > m._c6missT) { m._c6missT = time + .5; floater(m.x, m.y, '빛이 없다… 통하지 않는다', '#9a98c8', 14, 80); } return 0; } base *= 1.5; }
      else if (m.def.shade && !c6Clear() && !c6Lit(m.x, m.y) && rnd() < .35) { if (!m._c6missT || time > m._c6missT) { m._c6missT = time + .4; floater(m.x, m.y, '빗나감', '#8f8cb8', 13, 60); } return 0; } } } catch (_) { }
    return dm.call(this, m, base, o); }; }

// 사실적인 불꽃: 겹친 그라데이션 혀 몇 갈래 + 위로 날리는 불티 (indigo=true면 남보라 불꽃)
function c6Flame(c, X, Y, s, indigo) {
  const t = time, cols = indigo ? ['rgba(235,232,255,', 'rgba(150,145,255,', 'rgba(80,60,220,'] : ['rgba(255,246,210,', 'rgba(255,170,60,', 'rgba(200,60,10,'];
  c.save(); c.globalCompositeOperation = 'lighter';
  const gl = c.createRadialGradient(X, Y - 10 * s, 1, X, Y - 10 * s, 46 * s); gl.addColorStop(0, cols[1] + '.45)'); gl.addColorStop(1, cols[2] + '0)'); c.fillStyle = gl; c.fillRect(X - 46 * s, Y - 56 * s, 92 * s, 92 * s);
  for (let k = 0; k < 4; k++) { const ph = t * (7 + k) + k * 1.7 + X * .1, h = (22 + 8 * Math.sin(ph) + k * 3) * s, w = (8 - k * 1.2) * s, sw = Math.sin(ph * .7) * 3 * s, ox = (k - 1.5) * 2.2 * s;
    const g = c.createLinearGradient(0, Y, 0, Y - h); g.addColorStop(0, cols[0] + (k ? '.5)' : '.9)')); g.addColorStop(.45, cols[1] + '.55)'); g.addColorStop(1, cols[2] + '0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X + ox - w, Y); c.quadraticCurveTo(X + ox - w * .9, Y - h * .55, X + ox + sw, Y - h); c.quadraticCurveTo(X + ox + w * .9, Y - h * .55, X + ox + w, Y); c.closePath(); c.fill(); }
  for (let k = 0; k < 5; k++) { const ph = (t * (.7 + k * .13) + k * .23 + X * .01) % 1, x = X + Math.sin(k * 5.1 + t * 2) * 7 * s, y = Y - 18 * s - ph * 55 * s; c.fillStyle = cols[1] + (1 - ph) * .8 + ')'; c.fillRect(x, y, 1.6 * s, 1.6 * s); }
  c.restore(); }
C6POST.push((c) => { if (!c6On()) return; for (const b of C6.braz) if (b.on) { const X = isoX(b.x, b.y), Y = isoY(b.x, b.y) - C6BZ; if (X > -60 && X < VW + 60 && Y > -80 && Y < VH + 60) c6Flame(c, X, Y, 1.15, true); } });
C6POST.push((c) => { for (const L of C6_TORCHES) { const X = isoX(L.x, L.y), Y = isoY(L.x, L.y) - C6TZ; if (X < -60 || X > VW + 60 || Y < -80 || Y > VH + 60) continue; c6Flame(c, X, Y, 1, false); } });
// 밤바다 기슭: 물과 땅이 닿는 칸마다 하얀 물거품이 밀려왔다 빠진다 (그림 없이 코드로)
const C6SH = { edge: [] };
function c6Shore() { C6SH.edge = []; return;   // 2026-12-19: 안쪽 물가는 아래 c6Lagoon(부드러운 물가선 + 거품)이 맡는다
  if (!c6On() || ZONE.cave || C6SEA[zoneId]) return;
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const i = y * N + x; if (tile[i] !== 3) continue; let land = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * N + x + dx; if (tile[j] !== 3 && !block[j]) { land = [dx, dy]; break; } }
    if (land) C6SH.edge.push([x + .5, y + .5, land[0], land[1], (x * 13 + y * 7) % 10 / 10]); } }
C6LAY({ gd: (c) => { if (!c6On() || !C6SH.edge.length) return; const t = time;
    c.save(); c.lineCap = 'round';
    for (const [x, y, dx, dy, ph] of C6SH.edge) { const X = isoX(x, y), Y = isoY(x, y); if (X < -40 || X > VW + 40 || Y < -30 || Y > VH + 30) continue;
      const w = (Math.sin(t * 1.3 + ph * 6.28) + 1) / 2, ox = isoX(x + dx * (.15 + w * .3), y + dy * (.15 + w * .3)) - X, oy = isoY(x + dx * (.15 + w * .3), y + dy * (.15 + w * .3)) - Y, px = -oy, py = ox, n = Math.hypot(px, py) || 1;
      c.strokeStyle = `rgba(200,212,230,${.12 + w * .28})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X + ox - px / n * 22, Y + oy - py / n * 11); c.quadraticCurveTo(X + ox * 1.3, Y + oy * 1.3, X + ox + px / n * 22, Y + oy + py / n * 11); c.stroke(); }
    c.restore(); } });

/* ===== 사라진 사람 7명 · 그림자 사슬 끊기 (3초 · 그림자가 몰려옴, 사람 곁을 지켜야 함) ===== */
const C6P = [
  { n: 1, zone: 'c6sand', x: 50, y: 84, who: '모래톱의 어부 아내 한나', spr: 'npc_hanna', say: '별과 달이 사라진 밤부터 우리는 저마다 횃불을 들었어요. 서로 조금씩 불을 빌려 주면서요. 그때는… 그래도 서로를 보며 살았어요.' },
  { n: 2, zone: 'c6marsh', x: 70, y: 76, who: '소금 캐던 청년 오벳', spr: 'npc_c2obet', say: '파수대장이 우리 불씨를 거뒀어요. 가문에 들어가야 불을 돌려받을 수 있다며. 불이 없는 집은 밤마다 그림자가 문을 긁었어요.' },
  { n: 3, zone: 'c6wreck', x: 36, y: 40, who: '난파선 선원 에단', spr: 'npc_c2ethan', say: '돌이 켜진 날, 다들 둘러앉아 빵을 나눠 먹었어요. 정말 오랜만에 웃었죠. 그런데 나는… 빵보다 그 돌을 더 오래 보고 있었어요. 저것만 내 것이면, 하고요.' },
  { n: 4, zone: 'c6cape', x: 40, y: 70, who: '갯바위의 소녀 피오나', spr: 'npc_pona', say: '밤마다 사람들이 메샤르 언니 집 앞을 서성였어요. 문고리를 몰래 돌려 보는 사람도 있었고요. 언니 방은 밤새 환했어요. 빛을 가진 뒤로, 한숨도 못 잔 거예요.' },
  { n: 5, zone: 'c6shore', x: 56, y: 92, who: '해안의 형 요압', spr: 'npc_c4joab', say: '우리가 그 아이를 붙잡았어요. 돌만 내놓으면 돌려주려고 했어요. 겁만 주려고… 그런데 돌에서 빛이 터졌어요. 옆에 있던 내 동생이, 그림자가 되어 사라졌어요.' },
  { n: 6, zone: 'c6d2', x: 64, y: 76, who: '소금 광산 갱부 미로', spr: 'npc_miro', say: '빛이 걷히니까 그 아이도 없었어요. 메샤르는 빵 조각을 쥐고 아이를 불렀어요. 더 밝으면 찾을 수 있을 거라면서요. 그런데 밝아질 때마다, 사람이 또 사라졌어요.' },
  { n: 7, zone: 'c6d3', x: 64, y: 62, who: '그림자 굴의 소녀 하나', spr: 'npc_hana', say: '메샤르 언니가 밤마다 울면서 지나가요. 어디 있니, 어디 있니 하고요. 언니는 몰라요. 그 애도 여기 어딘가, 그림자가 되어서 언니를 부르고 있는데.' }
];
const C6R = { on: null };
setTimeout(() => { for (const p of C6P) { NPC_NAME['c6p' + p.n] = p.who;
    const prev = Object.getOwnPropertyDescriptor(ZONES[p.zone], 'npcs'), base = prev && prev.get ? prev.get : null;
    const me = { id: 'c6p' + p.n, name: p.who, spr: p.spr, x: p.x + .4, y: p.y + .4, reach: 1.6, fx: 1, lines: () => '<p>(검은 그림자 사슬에 묶여 있다. 사슬을 끊어야 한다.)</p>' };
    Object.defineProperty(ZONES[p.zone], 'npcs', { configurable: true, get: () => (base ? base() : []).concat(Q && Q.c6r && Q.c6r[p.n] ? [] : [me]) }); } }, 0);
function c6Rescue(p, s, done) {
  if (C6R.on) return; const R = C6R.on = { p, t: 0, need: 3, wave: 0, mons: [], born: time };
  floater(p.x, p.y, '그림자 사슬을 끊어라! 곁을 지켜라', '#d8d4ff', 16, 120); try { sfx('magic'); } catch (_) { }
  const spawnWave = k => { for (let i = 0; i < k; i++) { for (let tr = 0; tr < 12; tr++) { const a = rnd() * TAU, r = 6.5 + rnd() * 2.5, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!canStand(x, y)) continue;
        const m = spawnMonster(rnd() < .7 ? 'c6shade' : 'c6hound', x, y, Math.max(58, (ZONE.lv && ZONE.lv[0]) || 60)); m.aggro = true; R.mons.push(m); try { fx('fx_dark', x, y, { z: 0, size: 70, quiet: true }); } catch (_) { } break; } } };
  spawnWave(3);
  spxAdd({ dur: 60, upd: (q) => {
      if (C6R.on !== R) { q.t = q.dur; return; }
      if (!P.alive || zoneId !== p.zone || dxy(P.x, P.y, p.x, p.y) > 12) { for (const m of R.mons) if (m.alive) m.alive = false; C6R.on = null; s._cool = time + 2; q.t = q.dur; toast('사슬이 다시 조여듭니다. 다시 다가가 끊으세요.', 'red'); return; }
      const dt = 1 / 60, near = dxy(P.x, P.y, p.x, p.y) < 2.6, blocked = R.mons.some(m => m.alive && dxy(m.x, m.y, p.x, p.y) < 1.8);
      if (near && !blocked) R.t += dt; else if (blocked) R.t = Math.max(0, R.t - dt * .6);
      R.wave += dt; if (R.wave > 1.4 && R.mons.filter(m => m.alive).length < 7) { R.wave = 0; spawnWave(2); }
      if (R.t >= R.need) { C6R.on = null; q.t = q.dur; for (const m of R.mons) if (m.alive) { m.alive = false; try { fx('fx_dark', m.x, m.y, { z: 30, size: 60, quiet: true }); } catch (_) { } }
        flash(.25, '220,220,255'); ring(p.x, p.y, 2.2, 'rgba(255,250,220,.9)', .6, 4); floater(p.x, p.y, '사슬이 끊어졌다!', '#fff2c8', 18, 120);
        Q.c6r = Q.c6r || {}; Q.c6r[p.n] = 1; persist(); done(); } },
    gd: (c, q) => { if (C6R.on !== R) return; const X = isoX(p.x, p.y), Y = isoY(p.x, p.y), k = R.t / R.need;
      c.save(); c.strokeStyle = 'rgba(20,14,40,.85)'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + time * .4, x2 = p.x + Math.cos(a) * 2.6, y2 = p.y + Math.sin(a) * 2.6; c.beginPath(); c.moveTo(X, Y - 30); c.quadraticCurveTo((X + isoX(x2, y2)) / 2, (Y + isoY(x2, y2)) / 2 + 10, isoX(x2, y2), isoY(x2, y2)); c.stroke(); }
      c.strokeStyle = 'rgba(255,215,120,.95)'; c.lineWidth = 5; c.beginPath(); c.ellipse(X, Y, 64, 32, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
      c.strokeStyle = 'rgba(255,215,120,.3)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 2.6 * 32, 2.6 * 16, 0, 0, TAU); c.stroke(); c.restore(); } });
}
{ const sd = storyDialog; storyDialog = function (s, who) {
    if (s && s.resc) { const p = C6P[s.resc - 1]; if (!(Q.c6r && Q.c6r[p.n])) { if (!C6R.on) c6Rescue(p, s, () => sd.call(this, s, p.who)); s._cool = time + 1e6; return; } return sd.call(this, s, p.who); }
    return sd.apply(this, arguments); }; }
// 사슬이 끊겨도(빛기둥 쿨이 길어도) 다시 다가갈 수 있게
setInterval(() => { try { const s = storyCur(); if (s && s.resc && !C6R.on && s._cool > time + 100) s._cool = time + 1; } catch (_) { } }, 500);

/* ===== 네르 사람들 (그림은 다른 장 3D 사람을 빌려 씀) ===== */
setTimeout(() => {
  const N6 = (id, name, spr, x, y, fx, lines) => { NPC_NAME[id] = name; return { id, name, spr, x, y, reach: 1.6, fx, lines }; };
  npcList(C6_TOWN, [
    N6('c6sara', '등잔 장수 사라', 'npc_c6sara', 60.6, 66.4, 1, () => Q.stage >= 25 ? '<p>오늘 밤엔 등잔을 하나도 못 팔았어요. 다들 달빛 아래 그냥 앉아 있거든요. 그래도 좋아요.</p>' : '<p>등잔 하나에 불씨 한 톨. 요즘은 불씨가 금보다 귀해요.</p>'),
    N6('c6yona', '늙은 어부 요나', 'npc_c6yona', 34.4, 82.4, 1, () => Q.stage >= 25 ? '<p>별을 보고 배를 띄운 게 몇 해 만인지. 바다가 길을 다시 보여 주는구먼.</p>' : '<p>별이 없으니 배를 못 띄우지. 바다에서 길을 알려 주던 건 늘 위에 있는 것들이었네.</p>'),
    N6('c6elihu', '별을 기억하는 노인 엘리후', 'npc_c6elihu', 97.4, 42.4, -1, () => Q.stage >= 25 ? '<p>보게, 달이 해를 받아 비추고 있네. 처음부터 그렇게 지어진 게지.</p>' : '<p>달은 제 빛이 없다네. 해를 받아 비추는 게지. 사람도 그렇다는 걸 다들 잊었어.</p>'),
    Object.assign(N6('c6meshar', '네르의 메샤르', 'npc_c6meshar', 66.4, 60.4, -1, () => Q.stage >= 24 ? '<p>어젯밤엔 푹 잤어요. 그 애 옆에서요. 손에 아무것도 없는데… 하나도 무섭지 않았어요.</p><p>이제 어두운 데 있는 사람을 보면, 가서 손을 잡아 줘요. 받은 빛이니까요.</p>' : Q.c6ind ? '<p>(잠을 못 잔 얼굴이다. 돌을 품에 꼭 안고 있다가, 발소리가 날 때마다 고개를 든다.)</p><p>…아, 가디언. 당신이었군요.</p>' : '<p>불은 모두의 것이에요. 누구도 혼자 쥐어서는 안 돼요.</p>'), { show: () => Q.stage >= 24 || Q.stage < 22 || (Q.stage === 22 && !(Q.sq && Q.sq.s === 22 && Q.sq.i >= 2)) })
  ]);
}, 0);

/* ===== 6장 이야기 (제21~24단계) ===== */
function c6Scene(title, html, fn) { DLG_MODE = 'npc'; showDialog(title, '네르', html, [{ label: '계속', fn: () => { closeDialog(); if (fn) fn(); } }]); }
setTimeout(() => {
  const T = C6_TOWN, H = C1_TOWN, W = (n) => ({ t: 'read', resc: n, zone: C6P[n - 1].zone, x: C6P[n - 1].x, y: C6P[n - 1].y, r: 2.4, name: C6P[n - 1].who,
    title: `${ZONES[C6P[n - 1].zone].name}에서 사라진 사람 구하기 (${n} / 7)`, hint: `${ZONES[C6P[n - 1].zone].name} · 그림자 사슬에 묶인 사람`,
    d: () => `<p>사슬이 풀리자 ${C6P[n - 1].who}이(가) 주저앉아 숨을 고른다.</p><p class="lore">— 사라진 사람 ${n} —</p><p class="lore">${C6P[n - 1].say}</p>` });
  STORY[21] = [
    { t: 'talk', npc: 'orna', zone: H, title: '길잡이 오르나에게 서쪽 바닷가 소식 듣기', hint: '하울 마을 광장 · 제단 옆',
      d: `<p>미그달 위로 구름이 걷혔다는 소식이 왔네. 그런데 이상한 소식도 함께 왔어. 산맥 서쪽 바닷가 하늘만은 여전히 새카맣다는구먼. 별도 달도 안 보인대.</p><p>구름 때문이 아닐세. 거기 하늘은 맑은데 빛만 들지 않는 게야. …보석이 얽혀 있을지도 모르네. 잠든 비탈 서쪽 끝 솔숲길로 내려가 보게.</p>` },
    { t: 'go', zone: 'c6pine', x: 40, y: 60, r: 6, title: '잠든 비탈 서쪽 끝 내리막 솔숲으로 내려가기', hint: '미그달 서쪽 → 잠든 비탈 → 서쪽 끝 솔숲길' },
    { t: 'read', zone: 'c6pine', x: 40, y: 60, name: '바다가 내려다보이는 바위', title: '솔숲 바위에서 바닷가 내려다보기', hint: '내리막 솔숲 · 빛기둥',
      d: `<p>솔숲이 끝나는 바위에서 바닷가가 내려다보인다. 하늘에는 별 하나 없다. 달도 없다. 검은 바다 위로 작은 불빛들만 점점이 흔들린다. 사람들이 든 횃불이다.</p><p>그리고 저 멀리 곶 끝에, 불 꺼진 등대 하나가 서 있다.</p>` },
    { t: 'talk', npc: 'c6sara', zone: T, title: '네르의 등잔 장수 사라 만나기', hint: '내리막 솔숲 서쪽 → 네르 · 광장 남서쪽',
      d: `<p>바깥에서 온 분이네요! 횃불도 없이 어떻게 내려오셨어요? …여기선 다들 저마다 불을 들고 다녀요. 별도 달도 사라진 밤부터요.</p><p>처음엔 서로 조금씩 불을 빌려 줬어요. 그런데 요즘은 파수대 언덕의 <b>불의 가문</b>이 불씨를 거둬 가요. 가문에 들어오면 불을 돌려준다면서요.</p>`,
      ch: [{ label: '불의 가문이 뭔가요?', reply: `<p>파수대장 에쉬가 이끄는 집안이에요. "불이 많아야 가문이 커지고, 가문이 커야 어둠을 이긴다." 그게 그 사람 말이에요. 그래서 불을 거두고, 사람도 거둬요.</p>` }] },
    { t: 'read', zone: 'c6hill', x: 64, y: 54, name: '불씨를 거두는 파수대', title: '파수대 언덕에서 불씨를 거두는 파수대 살펴보기', hint: '내리막 솔숲 북쪽 → 파수대 언덕 · 빛기둥',
      d: `<p>파수대 아래 불씨 항아리가 줄지어 쌓여 있다. 항아리마다 집 이름이 적혀 있다. 그 옆 나무판에 새긴 글.</p><p class="lore">"불은 가문의 것이다. 가문에 든 자만 불을 쬔다. — 파수대장 에쉬"</p>` },
    { t: 'kill', zone: 'c6hill', n: 15, title: '파수대 언덕의 가문 파수병 물리치기', hint: '파수대 언덕 어디서든' },
    { t: 'read', zone: 'c6pass', x: 64, y: 60, name: '끌려가던 사람들의 자리', title: '횃불 고개에서 끌려가던 사람들의 자리 살펴보기', hint: '파수대 언덕 서쪽 → 횃불 고개 · 빛기둥',
      d: `<p>밧줄과 꺼진 횃불이 흩어져 있다. 불씨를 내놓지 않은 사람들이 이 고개를 넘어 가문의 불 창고로 끌려갔다. 발자국이 북쪽 언덕으로 이어진다.</p>` },
    { t: 'talk', npc: 'c6meshar', zone: T, title: '네르 광장에서 메샤르 만나기', hint: '횃불 고개 남쪽 → 네르 · 광장 한가운데',
      d: `<p>당신이 가디언이군요. 나는 메샤르예요. 이 광장에서 사람들이 횃불을 나누던 걸 기억하는 사람이에요.</p><p>에쉬는 불을 쥐었어요. 많이 쥘수록 강해진다고 믿죠. 하지만 평화롭기 위해서는 불을 <b>모두에게 공평하게</b> 나눠야 해요. 누구 불이 더 크지도, 작지도 않게.</p><p>가문의 불 창고에 끌려간 사람들이 있어요. 그들을 풀어 주고 불씨를 되찾아 주세요. 나눔은 제가 맡을게요.</p>`,
      ch: [{ label: '공평하게 나누면 어둠을 이길 수 있나요?', reply: `<p>…적어도 서로 싸우지는 않겠죠. 그거면 충분하지 않을까요? 지금 우리 손에 있는 건 이 불뿐이니까요.</p>` }] },
    { t: 'kill', zone: 'c6d0', n: 1, only: 'c6esh', title: '가문의 불 창고에서 불의 파수대장 에쉬 쓰러뜨리기', hint: '파수대 언덕 북서쪽 → 가문의 불 창고' },
    { t: 'read', zone: 'c6d0', x: 64, y: 70, name: '거둔 불씨 항아리들', title: '불 창고의 불씨 항아리 열기', hint: '가문의 불 창고 · 빛기둥',
      d: `<p>항아리 뚜껑을 열 때마다 작은 불씨가 깜박인다. 묶여 있던 사람들이 하나둘 일어나 제 집 이름이 적힌 항아리를 찾는다. 불씨는 생각보다 작다. 모두 모아도 마을 하나를 밝히기엔 모자라 보인다.</p>` },
    { t: 'talk', npc: 'c6sara', zone: T, title: '네르에 되찾은 불씨를 나누기', hint: '네르 · 광장 남서쪽 등잔 장수 사라',
      d: `<p>불씨가 돌아왔어요! 메샤르가 집집마다 똑같이 나눠 주고 있어요. 큰 집도 작은 집도 한 톨씩.</p><p>…오늘 밤은 다들 웃었어요. 정말 오랜만에요. 그런데 이상하죠. 불을 나누고 나니까, 거리가 전보다 조금 더 어두워진 것 같아요.</p>`,
      done: () => { Q.stage = 22; $('quest').dataset.sig = ''; persist(); toast('임무: 메샤르를 다시 찾아가기', 'gold'); } }
  ];
  STORY[22] = [
    { t: 'talk', npc: 'c6meshar', zone: T, title: '네르 광장의 메샤르 다시 찾아가기', hint: '네르 · 광장 한가운데',
      d: () => `<p>나눌수록 불이 작아졌어요. 사람들이 다시 불을 빼앗기 시작했고요. 어젯밤엔 불을 빼앗긴 아이가, 제 옆에서 밤새 떨었어요.</p><p>그때 회색 망토를 쓴 손님이 이 돌을 내밀었어요. <b>"네가, 저 아이의 빛이 되어 주면 되지 않느냐."</b> 그렇게 말하면서요.</p><p>(그녀가 손을 펴자, 푸른 돌에서 탁한 남보라 빛이 흘러나온다. 광장의 횃대들이 하나씩 남보라 불꽃으로 바뀐다. 사람들이 숨을 죽인다.)</p><p>보세요. 기름도 장작도 필요 없는, 꺼지지 않는 빛이에요. 이제 아무도 빼앗지 않아도 돼요. 이 빛이… 우리에게 평화를 가져다줄 거예요.</p>`,
      done: () => { Q.c6ind = 1; persist(); try { c6BrazSetup(); flash(.35, '110,108,255'); shake(4); } catch (_) { } } },
    { t: 'read', zone: 'c6d1', x: 64, y: 64, name: '조수 웅덩이', title: '해식 동굴의 조수 웅덩이 살펴보기', hint: '네르 남쪽 → 갯바위 곶 → 남쪽 해식 동굴',
      d: `<p>동굴 깊은 곳, 바닷물이 고인 웅덩이가 거울처럼 잔잔하다. 들여다보자 물에 비친 당신 뒤에 <b>회색 망토의 사내</b>가 서 있다. 돌아보면 아무도 없다.</p>`
        + `<p><b>회색 망토의 사내</b>(물속에서): "그녀는 모두에게 똑같은 빛을 원했다. 나는 꺼지지 않는 빛을 주었을 뿐이다."</p>`
        + `<p><b>회색 망토의 사내</b>: "파수대장은 불을 쥐었고, 그녀는 불을 나눴다. 둘 다 제 손으로 어둠을 이기려 했지."</p>`
        + `<p><b>회색 망토의 사내</b>: "가디언, 너는 누구의 빛으로 싸우지?"</p>`
        + `<p>(물이 출렁이며 모습이 흩어진다. 물 위에 푸른빛이 스민 깃털 하나가 떠 있다.)</p>` },
    { t: 'talk', npc: 'c6yona', zone: T, title: '네르 부두의 늙은 어부 요나 만나기', hint: '네르 · 서남쪽 나무 부두',
      d: `<p>처음엔 좋았지. 다들 돌빛 아래 모여 빵을 나눠 먹었으니까. 그런데 며칠 못 가더군. 밤마다 그 집 앞에 사람이 서성였어.</p><p>그러다 어젯밤, 빛이 터졌네. 온 거리가 하얘지더니… 거기 있던 사람들이 다 없어졌어. 그림자만 남기고.</p><p>모래톱, 소금 습지, 난파선 해변… 바닷가 곳곳에서 그림자가 사람들을 묶어 두고 있다네. 제발 찾아 주게.</p>` },
    W(1), W(2), W(3),
    { t: 'kill', zone: 'c6wreck', n: 1, only: 'c6capt', title: '난파선 해변에서 그림자 선장 쓰러뜨리기', hint: '갯바위 곶 서쪽 → 난파선 해변 · 해변 가운데' },
    { t: 'talk', npc: 'c6elihu', zone: T, title: '네르 언덕의 엘리후에게 소식 전하기', hint: '네르 · 동북쪽 별을 기억하는 언덕',
      d: `<p>빛을 가지면 행복할 줄 알았지. 그런데 가진 것이 많을수록, 지켜야 할 것도 많아지더군. 메샤르는 그날부터 한숨도 못 잤네.</p><p>그 밤에 무슨 일이 있었는지, 다 아는 사람은 없어. 다만 메샤르가 데리고 있던 꼬마도 함께 사라졌네. 저 아이는 꼬마 이름을 부르며 등대로 올라갔어. <b>"내가 더 밝아지면, 찾을 수 있어."</b> 그 말만 하면서.</p><p>달은 제 빛이 없다네, 가디언. 받아서 비추는 게지. 사람도 그래. 혼자서는 빛을 낼 수 없어. 저 아이를 말려 주게.</p>`,
      done: () => { Q.stage = 23; $('quest').dataset.sig = ''; persist(); toast('임무: 나머지 사라진 사람들을 구하고 등대로', 'gold'); } }
  ];
  STORY[23] = [
    W(4), W(6),
    { t: 'kill', zone: 'c6d2', n: 1, only: 'c6hunt', title: '소금 광산에서 그림자 사냥꾼 쓰러뜨리기', hint: '소금 습지 서쪽 → 소금 광산' },
    W(5),
    { t: 'kill', zone: 'c6town', n: 1, only: 'c6legion', title: '네르를 덮친 그림자 군단장 막기', hint: '네르 · 광장 (그림자 군대가 마을로 밀려온다)' },
    W(7),
    { t: 'douse', zone: 'c6town', n: 5, title: '네르 광장의 남보라 횃대 끄기', hint: '네르 · 광장 · 횃대 곁에 잠시 서 있으면 꺼진다' },
    { t: 'kill', zone: 'c6d4', n: 1, only: 'c6warden', title: '등대 내부에서 등대 수문장 쓰러뜨리기', hint: '그림자 해안 서쪽 끝 → 등대 내부 · 남보라 횃대를 끄면 수문장이 무너진다' },
    { t: 'read', zone: 'c6d5', x: 64, y: 68, r: 3, name: '남보라 등불 앞', title: '남보라 등대 꼭대기에 오르기', hint: '등대 내부 북쪽 → 등대 꼭대기',
      d: `<p>등대 꼭대기. 거대한 등불 자리에 남보라 돌이 박혀 있고, 그 앞에 메샤르가 서 있다. 그녀 둘레로 그림자들이 무릎을 꿇고 있다.</p><p>바닥에는 먹다 만 빵 조각 하나가 놓여 있다.</p><p><b>메샤르</b>: "다가오지 말아요… 당신도, 빼앗으러 온 거죠? 다들 그랬어요. 같이 빵을 나눠 먹던 사람들이."</p><p><b>메샤르</b>: "그 애가 어딘가에 있어요. 조금만 더 밝으면 보일 거예요. 내가… 더 밝아지기만 하면."</p>` },
    { t: 'boss', zone: 'c6d5', type: 'meshar', title: '남보라 등대 꼭대기에서 메샤르 막기', hint: '남보라 등대 꼭대기' }
  ];
  STORY[24] = [...PURIFY_STEPS('indigo'),
    { t: 'talk', npc: 'c6elihu', zone: T, title: '네르의 엘리후에게 돌아가기', hint: '네르 · 동북쪽 별을 기억하는 언덕',
      d: `<p>보게, 가디언. 달이 떴네. 별도. …저 달은 오늘도 제 빛이 하나도 없어. 해를 받아 비추고 있지. 그런데도 이렇게 밝지 않은가.</p><p>사람들이 광장에 횃불을 꽂아 두고 그냥 하늘을 보고 있네. 불을 쥐지도, 나누지도 않고. 위에서 오는 빛은 누가 나눠 주지 않아도 모두에게 똑같이 오니까.</p><p>메샤르는 꼬마 손을 잡고 등대에서 내려왔네. 꼬마 어머니는 아이를 붙잡아 갔던 사내에게, 먼저 손을 내밀더군.</p><p>…저기, 별 하나가 동쪽으로 흘러가는군. 만물의 중심 쪽이야.</p>` }
  ];
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage < 21 || Q.stage > 24) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage === 24) showDialog('길잡이 오르나', sub, `<p>별과 달의 남옥이 맑아졌구먼. 별과 달은 처음부터 스스로 빛나도록 지어지지 않았네. 받아서 비추도록 지어졌지. 그게 부끄러운 게 아니라 그게 그들의 영광이야.</p><p>불을 쥔 자도, 불을 나눈 자도 어둠을 이기지 못했어. 우리에게는 빛이 없으니까. 그런데 말일세, 그들이 제게 빛이 없다고 고백한 그 순간, 엘께서는 그들을 빛이 되게 하셨네. …얼마나 고마운 일인가.</p>`,
      [{ label: '받기', fn: () => { P.gold += 4400; P.pots.hp += 6; P.pots.mp += 6; Q.stage = 25; persist(); toast('제6장 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); } }]);
    else ot();
  };
}, 90);
// '남보라 횃대 끄기' 단계: 마을 광장의 남보라 횃대가 다 꺼지면 다음으로
{ const sq = storyQuest; storyQuest = function () { const s = storyCur(); if (s && s.t === 'douse') { const n = Object.keys(Q.c6douse || {}).length; return [`${s.title} ${Math.min(n, s.n)} / ${s.n}`, s.hint]; } return sq.apply(this, arguments); }; }
setInterval(() => { try { const s = storyCur(); if (s && s.t === 'douse' && Object.keys(Q.c6douse || {}).length >= s.n) storyAdvance(); } catch (_) { } }, 400);
{ const dsm = drawStoryMarks; drawStoryMarks = function (c) { const r = dsm.apply(this, arguments); try { const s = storyCur(); if (s && s.t === 'douse' && zoneId === s.zone) for (const b of C6.braz) if (b.on) marker(c, isoX(b.x, b.y), isoY(b.x, b.y) - 96, '!'); } catch (_) { } return r; }; }
// 등대 꼭대기: 장면을 읽어야 메샤르가 나타난다
{ const bw = bossWanted; bossWanted = function () { if (zoneId === 'c6d5' && Q.stage === 23 && !Q.c6top) return false; return bw.apply(this, arguments); }; }
setInterval(() => { try { if (zoneId !== 'c6d5' || Q.stage !== 23 || Q.c6top) return; const s = storyCur(); if (s && s.t === 'boss' && s.zone === 'c6d5') { Q.c6top = 1; persist(); flash(.3, '110,108,255'); shake(6); later(1.2, () => { try { if (!monsters.some(m => m.alive && m.type === 'meshar')) spawnBoss(); } catch (_) { } }); } } catch (_) { } }, 300);
// 싸움이 끝난 뒤: 메샤르는 살아서 먼저 찾아온 엘의 빛을 받는다 (2027-01-01 규디 확정)
let C6_LAST = 0;
{ const k0 = kill; kill = function (m) { if (m && m.type === 'meshar' && zoneId === 'c6d5' && Q.stage === 23) C6_LAST = 1; if (m && m.type === 'c6legion') { Q.c6legDown = 1; persist(); } return k0.apply(this, arguments); }; }
{ const sg = stoneGain; stoneGain = function (id) {
    if (!(id === 'indigo' && C6_LAST)) return sg.apply(this, arguments); C6_LAST = 0; C6.total = 0; C6.pillar = null;
    DLG_MODE = 'npc'; showDialog('메샤르', '남보라 등대 꼭대기', `<p>(돌이 그녀의 손을 떠나 구르고, 남보라 빛이 꺼진다. 등대가 캄캄해진다.)</p><p>나한테는… 빛이, 없었어.</p><p>(말이 끝나기도 전에, 하늘에서 내려온 빛이 그녀의 얼굴에 닿는다.)</p><p>…왜, 나를 비추세요?</p><p>(빛이 번지자 그림자들이 하나둘 사람의 모습으로 돌아온다. 그 사이에서 한 아이가 눈을 뜬다. 메샤르가 아이의 손을 잡는다.)</p><p><b>아이</b>: "누나가… 빛나요."</p><p>내 빛이 아니야. 엘께서, 비춰 주신 거야.</p>`,
      [{ label: '…', fn: () => { closeDialog(); toast('사라졌던 사람들이 돌아왔습니다', 'gold'); tgStoneDrop(id, sg); } }]); }; }
{ const t0 = toast; toast = function (msg) { if (msg === '하울 마을의 오르나에게 돌아가세요.' && zoneId === 'c6d5') msg = '하울 마을 제단으로 돌아가 별과 달의 남옥을 정화하세요.'; return t0.apply(this, [msg, ...[].slice.call(arguments, 1)]); }; }

/* ===== 마을 방어전: 그림자 군단장이 네르를 덮친다 ===== */
const C6TD = { wave: 0 };
setInterval(() => { try {
    if (zoneId !== 'c6town' || !P || !P.alive) return; const s = storyCur(); const on = s && s.t === 'kill' && s.only === 'c6legion';
    if (!on) return; SAFE = { x: -999, y: -999, r: 0 };
    if (!monsters.some(m => m.alive && m.type === 'c6legion')) { const [lx, ly] = nearestOpen(70, 50, false) || [70, 50]; const m = spawnMonster('c6legion', lx + .5, ly + .5, 66); m.aggro = true; m.sp1 = 4; m.sp2 = 9; m.hx = lx + .5; m.hy = ly + .5; toast('그림자 군단이 네르를 덮칩니다! 광장을 지키세요', 'red'); flash(.3, '40,30,80'); shake(6); }
    C6TD.wave += .5; if (C6TD.wave >= 7 && monsters.filter(m => m.alive && m.def.shade).length < 10) { C6TD.wave = 0;
      for (const [x, y] of [[22, 64], [106, 64], [64, 22], [64, 106]]) for (let k = 0; k < 2; k++) { const xx = x + (rnd() - .5) * 6, yy = y + (rnd() - .5) * 6; if (!canStand(xx, yy)) continue; const m = spawnMonster(rnd() < .7 ? 'c6shade' : 'c6hound', xx, yy, 64); m.aggro = true; } }
  } catch (_) { } }, 500);
{ const lz = loadZone; loadZone = function () { const r = lz.apply(this, arguments); try { if (zoneId === 'c6town') { C6TD.wave = 0; SAFE = ZONE.safe; } } catch (_) { } return r; }; }

/* ===== 보스마다 '피하고 때리는' 패턴 (다 피하면 지쳐서 4초 동안 받는 피해 2배 · 늘어난 몫은 '추가 피해'로 표시) ===== */
function c6Tired(m, line, dur = 4) { if (!m.alive) return; m._rbTired = time + dur; m._hold = time + dur; m.actT = 0;
  try { bossSay(m, line, '#d8d0c4'); } catch (_) { } floater(m.x, m.y, '지쳤다! 피해 2배', '#ffd36a', 17, 170); ring(m.x, m.y, 1.6, 'rgba(220,200,150,.8)', .5, 4);
  spxAdd({ dur, td: (c, q) => { if (!m.alive || q.t > dur - .1) return; const X0 = isoX(m.x, m.y), Y0 = isoY(m.x, m.y), pu = .5 + .5 * Math.sin(q.t * 9); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,200,80,${.35 + .3 * pu})`; c.lineWidth = 3; c.beginPath(); c.ellipse(X0, Y0, 48 + pu * 6, 22 + pu * 3, 0, 0, TAU); c.stroke(); c.restore(); } }); }
// 공통: 패턴 하나를 돌리고, 맞지 않았으면 지친다
function c6Pattern(m, run, tiredLine) { m._pBusy = 1; m.actT = 0; m._skAlt = true; const st = { hit: 0 }; const dur = run(st);
  m._hold = time + dur + .2; later(dur, () => { m._pBusy = 0; if (!m.alive) return; if (!st.hit) c6Tired(m, tiredLine); else bossSay(m, '…피할 수 없었겠지', '#c8c0e0'); }); }
const C6HIT = (st, m, mult, msg) => { if (!P.alive) return; st.hit = 1; hurtPlayer(m.dmg * mult, m); shake(7); if (msg) floater(P.x, P.y, msg, '#ff8a6a', 15, 90); };
const C6TELE = 2.4;
// 1) 불의 파수대장 에쉬 · 불길 줄: 기름 줄을 따라 불이 번진다. 줄 밖으로 피하기. 불씨 항아리를 건드리면 터져서 곁의 파수대장이 크게 다친다
function c6eshOil(m, two) { return (st) => {
  const C = { x: m.x, y: m.y }, lines = [], jars = [], n = two ? 8 : 5;
  for (let i = 0; i < n; i++) { const ang = (two && i >= n / 2 ? Math.PI / 2 : 0) + rnd() * Math.PI, off = (i - n / 4) * 2.6 + (rnd() - .5) * 1.4, L = 15,
      cx = C.x + Math.cos(ang + Math.PI / 2) * off, cy = C.y + Math.sin(ang + Math.PI / 2) * off;
    const f = { x: cx - Math.cos(ang) * L, y: cy - Math.sin(ang) * L, ang, len: L * 2, w: 1.5 }; lines.push(f); bTele(Object.assign({ type: 'line', dur: C6TELE }, f)); }
  for (let k = 0; k < 3; k++) { const a = rnd() * TAU, x = C.x + Math.cos(a) * 2.4, y = C.y + Math.sin(a) * 2.4; if (canStand(x, y)) jars.push({ x, y, ok: 1 }); }
  C6.last = { k: 'esh', lines, jars };
  try { bossSay(m, two ? '불길이 두 갈래로 간다! 다 태워라!' : '기름을 뿌려라! 불은 가문의 것이다!', '#ffb070'); } catch (_) { }
  const BURN = 2.6;
  later(C6TELE, () => { for (const f of lines) bTele(Object.assign({ type: 'line', dur: BURN, full: true }, f)); shake(5); try { sfx('boom'); } catch (_) { } });
  spxAdd({ dur: C6TELE + BURN, upd: (q) => {
      for (const j of jars) if (j.ok && q.t < C6TELE && dxy(P.x, P.y, j.x, j.y) < .9) { j.ok = 0; try { fx('fx_explosion', j.x, j.y, { z: 10, size: 120 }); } catch (_) { } shake(6);
        if (m.alive && dxy(m.x, m.y, j.x, j.y) < 3.4) { const v = Math.round(m.maxhp * .04); m.hp = Math.max(1, m.hp - v); floater(m.x, m.y, '불씨 항아리 폭발 -' + v, '#ffb040', 18, 110); } }
      if (q.t < C6TELE || !m.alive) return; q.tick = (q.tick || 0) - 1 / 60; if (q.tick > 0) return;
      if (lines.some(f => c2InLine(f, P.x, P.y))) { q.tick = .5; C6HIT(st, m, .9, '불길!'); } },
    gd: (c, q) => { for (const f of lines) { const x1 = f.x, y1 = f.y, x2 = f.x + Math.cos(f.ang) * f.len, y2 = f.y + Math.sin(f.ang) * f.len; c.strokeStyle = 'rgba(20,14,8,.55)'; c.lineWidth = 10; c.beginPath(); c.moveTo(isoX(x1, y1), isoY(x1, y1)); c.lineTo(isoX(x2, y2), isoY(x2, y2)); c.stroke(); }
      for (const j of jars) if (j.ok) { const X = isoX(j.x, j.y), Y = isoY(j.x, j.y); c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(X, Y - 12, 10, 13, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,${150 + Math.sin(time * 10) * 40},60,.9)`; c.beginPath(); c.ellipse(X, Y - 25, 5, 3, 0, 0, TAU); c.fill(); } },
    td: (c, q) => { if (q.t < C6TELE) return; c.save(); c.globalCompositeOperation = 'lighter';
      for (const f of lines) for (let s = 0; s < f.len; s += 1.1) { const x = f.x + Math.cos(f.ang) * s, y = f.y + Math.sin(f.ang) * s, X = isoX(x, y), Y = isoY(x, y), h = 18 + Math.sin(time * 12 + s * 3) * 8;
        const g = c.createRadialGradient(X, Y - h * .5, 1, X, Y - h * .5, h); g.addColorStop(0, 'rgba(255,220,140,.75)'); g.addColorStop(.5, 'rgba(255,110,30,.35)'); g.addColorStop(1, 'rgba(120,30,0,0)'); c.fillStyle = g; c.fillRect(X - h, Y - h * 1.6, h * 2, h * 1.8); }
      c.restore(); } });
  return C6TELE + BURN; }; }
// 2) 그림자 선장 · 검은 밀물: 그림자 파도가 해변을 줄지어 덮친다. 금빛 테두리 바위 위만 안전
function c6captTide(m, both) { return (st) => {
  const C = { x: P.x, y: P.y }, rocks = [], L = 16, SPD = 9, ang = rnd() * TAU, dir = [Math.cos(ang), Math.sin(ang)], lat = [-dir[1], dir[0]];
  for (let k = 0; k < 40 && rocks.length < 4; k++) { const a = rnd() * TAU, r = 2.5 + rnd() * 5.5, x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r; if (canStand(x, y) && rocks.every(o => dxy(o.x, o.y, x, y) > 3.2)) rocks.push({ x, y, r: 1.3 }); }
  if (!rocks.length) rocks.push({ x: C.x, y: C.y, r: 1.5 });
  C6.last = { k: 'capt', rocks };
  const waves = [0, 1.1, 2.2].map(d => ({ d, side: 1, hit: 0 })); if (both) for (const d of [0, 1.1, 2.2]) waves.push({ d, side: -1, hit: 0 });
  try { bossSay(m, both ? '양쪽에서 밀려온다! 바위를 찾아라!' : '검은 밀물이 온다! 바위 위로 기어올라 보아라!', '#a8b0d8'); } catch (_) { }
  for (let k = -5; k <= 5; k++) bTele({ type: 'line', x: C.x - dir[0] * L + lat[0] * k * 1.6, y: C.y - dir[1] * L + lat[1] * k * 1.6, ang, len: L * 2, w: 1.5, dur: C6TELE });
  const ROLL = 2 * L / SPD + 2.4;
  const pos = (w, t) => w.side * (-L + Math.max(0, t - C6TELE - w.d) * SPD);
  const safe = () => rocks.some(o => dxy(P.x, P.y, o.x, o.y) < o.r);
  spxAdd({ dur: C6TELE + ROLL, upd: (q) => { if (q.t < C6TELE || !m.alive) return; const a = (P.x - C.x) * dir[0] + (P.y - C.y) * dir[1], b = (P.x - C.x) * lat[0] + (P.y - C.y) * lat[1];
      if (Math.abs(b) > 9) return; for (const w of waves) { const s = pos(w, q.t); if (w.hit || Math.abs(s) >= L) continue; if (Math.abs(a - s + w.side * 1.3) < 1.4 && !safe()) { w.hit = 1; C6HIT(st, m, 1.3, '휩쓸렸다!'); const nx = P.x + dir[0] * w.side * 1.6, ny = P.y + dir[1] * w.side * 1.6; if (canStand(nx, ny)) { P.x = nx; P.y = ny; } } } },
    gd: (c, q) => { for (const o of rocks) { const X = isoX(o.x, o.y), Y = isoY(o.x, o.y), rw = o.r * 30, rh = o.r * 15; c.strokeStyle = `rgba(255,215,120,${.7 + Math.sin(time * 6) * .25})`; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, rw, rh, 0, 0, TAU); c.stroke();
        const g = c.createRadialGradient(X - rw * .3, Y - rh * 1.2, 2, X, Y - rh * .5, rw); g.addColorStop(0, '#b8b2a6'); g.addColorStop(.6, '#7a746a'); g.addColorStop(1, '#3e3a34'); c.fillStyle = g; c.beginPath(); c.moveTo(X - rw * .8, Y); c.quadraticCurveTo(X - rw * .75, Y - rh * 1.9, X - rw * .1, Y - rh * 2.1); c.quadraticCurveTo(X + rw * .7, Y - rh * 1.8, X + rw * .8, Y); c.quadraticCurveTo(X, Y + rh * .5, X - rw * .8, Y); c.fill(); }
      if (q.t < C6TELE) return; for (const w of waves) { const s = pos(w, q.t); if (Math.abs(s) >= L) continue; c.beginPath();
        for (let k = -9; k <= 9; k += .5) { const x = C.x + dir[0] * s + lat[0] * k, y = C.y + dir[1] * s + lat[1] * k; k === -9 ? c.moveTo(isoX(x, y), isoY(x, y)) : c.lineTo(isoX(x, y), isoY(x, y)); }
        for (let k = 9; k >= -9; k -= .5) { const x = C.x + dir[0] * (s - w.side * 2.6) + lat[0] * k, y = C.y + dir[1] * (s - w.side * 2.6) + lat[1] * k; c.lineTo(isoX(x, y), isoY(x, y)); }
        c.closePath(); c.fillStyle = 'rgba(6,8,20,.88)'; c.fill(); c.strokeStyle = 'rgba(170,185,230,.75)'; c.lineWidth = 3; c.stroke();
        for (let k = -9; k <= 9; k += .7) { const x = C.x + dir[0] * s + lat[0] * k, y = C.y + dir[1] * s + lat[1] * k; c.fillStyle = `rgba(200,210,240,${.3 + .3 * Math.sin(time * 9 + k)})`; c.beginPath(); c.ellipse(isoX(x, y), isoY(x, y) - 4, 7, 3, 0, 0, TAU); c.fill(); } } } });
  return C6TELE + ROLL; }; }
// 3) 그림자 사냥꾼 · 그림자 그물: 바둑판처럼 덮는 그물, 빈 칸 몇 개로 들어간다 (3단계: 두 번 연달아, 빈 칸이 바뀜)
function c6huntNet(m, twice) { return (st) => {
  const G = 9, S = 2.4, C = { x: Math.floor(P.x) + .5, y: Math.floor(P.y) + .5 };
  const one = (delay, tele) => { const N0 = { ok: [], delay, tele };
    later(delay, () => { if (!m.alive) return; const cells = []; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) cells.push([C.x + (i - 4) * S, C.y + (j - 4) * S]);
      const ok = N0.ok = cells.filter(([x, y]) => canStand(x, y) && dxy(x, y, P.x, P.y) > 1.5 && dxy(x, y, P.x, P.y) < 7).sort(() => rnd() - .5).slice(0, 4); C6.last = { k: 'hunt', ok, C };
      for (const [x, y] of cells) if (!ok.some(o => o[0] === x && o[1] === y)) bTele({ type: 'line', x: x - S / 2, y, ang: 0, len: S * .96, w: S * .96, dur: tele });
      later(tele, () => { if (!m.alive) return; for (const [x, y] of cells) { if (ok.some(o => o[0] === x && o[1] === y)) continue; bTele({ type: 'line', x: x - S / 2, y, ang: 0, len: S * .96, w: S * .96, dur: .4, full: true }); }
        const inOk = ok.some(([x, y]) => Math.abs(P.x - x) < S / 2 && Math.abs(P.y - y) < S / 2), inNet = Math.abs(P.x - C.x) < G * S / 2 && Math.abs(P.y - C.y) < G * S / 2;
        if (inNet && !inOk) { C6HIT(st, m, 1.2, '그물에 걸렸다!'); try { c2Root(1.2, '묶였다!'); } catch (_) { } } shake(5); }); });
    return N0; };
  const a = one(0, C6TELE), b = twice ? one(C6TELE + .6, 1.9) : null;
  spxAdd({ dur: C6TELE + (twice ? 2.6 : .2) + .4, gd: (c, q) => { for (const N0 of [a, b]) { if (!N0 || q.t < N0.delay || q.t > N0.delay + N0.tele + .3) continue; for (const [x, y] of N0.ok) { const pts = [[x - S / 2, y - S / 2], [x + S / 2, y - S / 2], [x + S / 2, y + S / 2], [x - S / 2, y + S / 2]]; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(isoX(px, py), isoY(px, py)) : c.moveTo(isoX(px, py), isoY(px, py))); c.closePath(); c.strokeStyle = `rgba(255,215,120,${.75 + Math.sin(time * 8) * .2})`; c.lineWidth = 3; c.stroke(); } } } });
  try { bossSay(m, twice ? '그물을 두 번 던진다! 빈 칸이 바뀐다!' : '그물을 던져라! 빈 칸을 찾아 보아라!', '#b8b8d8'); } catch (_) { }
  return C6TELE + (twice ? 1.9 + .6 : 0) + .4; }; }
// 4) 그림자 군단장 · 어둠의 물결: 군단장을 가운데로 어둠 고리가 겹겹이 퍼진다. 고리 사이 빈 띠에 서기 (3단계: 안팎이 뒤바뀌어 한 번 더)
function c6legRings(m, twice) { return (st) => {
  const C = { x: m.x, y: m.y }, A = [[0, 2.6], [5, 7.4], [9.8, 12.2], [14.6, 17]], B = [[2.6, 5], [7.4, 9.8], [12.2, 14.6]];
  const wave = (bands, delay) => { later(delay, () => { if (!m.alive) return; later(C6TELE, () => { if (!m.alive) return; const d = dxy(P.x, P.y, C.x, C.y); if (bands.some(([a, b]) => d >= a && d <= b)) C6HIT(st, m, 1.25, '어둠에 삼켜졌다!'); shake(6); try { sfx('boom'); } catch (_) { } }); });
    spxAdd({ dur: delay + C6TELE + .7, gd: (c, q) => { if (q.t < delay) return; const k = Math.min(1, (q.t - delay) / C6TELE), burst = q.t > delay + C6TELE;
        for (const [a, b] of bands) {
          c.save(); c.beginPath(); for (let s = 0; s <= 48; s++) { const t = s / 48 * TAU, x = C.x + Math.cos(t) * b, y = C.y + Math.sin(t) * b; s ? c.lineTo(isoX(x, y), isoY(x, y)) : c.moveTo(isoX(x, y), isoY(x, y)); }
          for (let s = 48; s >= 0; s--) { const t = s / 48 * TAU, x = C.x + Math.cos(t) * a, y = C.y + Math.sin(t) * a; c.lineTo(isoX(x, y), isoY(x, y)); } c.closePath();
          c.fillStyle = burst ? 'rgba(6,4,16,.8)' : `rgba(255,45,35,${.12 + .26 * k})`; c.fill(); c.strokeStyle = burst ? 'rgba(90,80,160,.6)' : 'rgba(255,60,40,.7)'; c.lineWidth = 2; c.stroke(); c.restore(); } } }); };
  wave(A, 0); if (twice) wave(B, C6TELE + .9); C6.last = { k: 'leg', C, A, B };
  try { bossSay(m, twice ? '안에서도 밖에서도 어둠이다!' : '어둠이 밀려간다! 틈에 서 보아라!', '#a8a0d8'); } catch (_) { }
  return C6TELE + .4 + (twice ? C6TELE + .9 : 0); }; }
// 5) 등대 수문장 · 돌아가는 남보라 빛: 횃대의 빛줄기가 돌며 쓸고 간다. 닿으면 그림자가 생겨난다. 횃대 넷을 다 끄면 무너진다(6초 피해 2배), 14초 뒤 다시 켜진다
function c6wardenTick(m, dt) {
  const ph = (m.bp && m.bp.ph) || 1, lit = C6.braz.filter(b => b.war && b.on);
  m._wa = (m._wa || 0) + dt * .55; const beams = [];
  for (const b of lit) { const a0 = Math.atan2(b.y - 58, b.x - 64) + Math.PI; beams.push({ x: b.x, y: b.y, ang: a0 + Math.sin(m._wa) * 1.1, len: 13, w: 1.1 }); if (ph >= 3) beams.push({ x: b.x, y: b.y, ang: a0 - Math.sin(m._wa * 1.3) * 1.1, len: 13, w: 1.1 }); }
  m._beams = beams;
  if (P.alive && beams.some(f => c2InLine(f, P.x, P.y)) && !(m._bHitT > time)) { m._bHitT = time + 1; hurtPlayer(m.dmg * .6, m); floater(P.x, P.y, '빛에 닿았다 · 그림자가 생겨난다', '#b8b6ff', 14, 90);
    const s = spawnMonster(rnd() < .5 ? 'c6shade' : 'c6pale', P.x + (rnd() - .5) * 3, P.y + (rnd() - .5) * 3, 66); s.aggro = true; }
  const allOff = C6.braz.some(b => b.war) && !lit.length;
  if (allOff && !m._wDown) { m._wDown = 1; c6Tired(m, '빛이… 꺼졌다… 그분의 빛이…', 6); later(14, () => { for (const b of C6.braz) if (b.war) { b.on = 1; b.t = 0; } m._wDown = 0; if (m.alive) try { bossSay(m, '남보라 빛은 꺼지지 않는다!', '#b8b6ff'); } catch (_) { } }); }
}
C6POST.push((c) => { if (zoneId !== 'c6d4') return; const m = monsters.find(q => q.alive && q.type === 'c6warden'); if (!m || !m._beams) return;
    c.save(); c.globalCompositeOperation = 'lighter'; for (const f of m._beams) { const x2 = f.x + Math.cos(f.ang) * f.len, y2 = f.y + Math.sin(f.ang) * f.len, X1 = isoX(f.x, f.y), Y1 = isoY(f.x, f.y) - C6BZ, X2 = isoX(x2, y2), Y2 = isoY(x2, y2);
      const g = c.createLinearGradient(X1, Y1, X2, Y2); g.addColorStop(0, 'rgba(170,165,255,.7)'); g.addColorStop(1, 'rgba(110,108,255,.08)'); c.strokeStyle = g; c.lineWidth = 16; c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X2, Y2); c.stroke();
      c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(255,60,40,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(isoX(f.x, f.y), isoY(f.x, f.y)); c.lineTo(X2, Y2); c.stroke(); c.globalCompositeOperation = 'lighter'; } c.restore(); });
// 6) 메샤르 · 빛과 어둠: 남보라 빛이 켜지면 그림자 병사가 나오고, 꺼지면 어둠이 덮친다(빨간 원). 3단계: 완전한 어둠 — 위에서 내려오는 빛기둥 안에서만 피해가 들어간다
function c6mesharTick(m, dt) {
  const ph = (m.bp && m.bp.ph) || 1;
  if (ph >= 3) { if (!C6.total) { C6.total = 1; flash(.5, '0,0,0'); try { bossSay(m, '세상의 빛을 다 모아서라도… 그 애를 찾을 거야!', '#b8b6ff'); } catch (_) { } later(2.2, () => toast('돌이 모든 빛을 삼켰다… 그때 위에서 빛 한 줄기가 내려온다', 'gold')); }
    m._pl = (m._pl ?? 2.5) - dt; if (m._pl <= 0) { m._pl = 6; for (let k = 0; k < 20; k++) { const a = rnd() * TAU, r = 2 + rnd() * 5, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (canStand(x, y)) { C6.pillar = { x, y, r: 2.3, t0: time }; break; } }
      later(5, () => { if (C6.pillar && time - C6.pillar.t0 >= 4.9) C6.pillar = null; }); }
    return; }
  m._cy = (m._cy ?? 0) + dt; const T = m._cy % 14, light = T < 7;
  if (light && !m._lOn) { m._lOn = 1; flash(.2, '110,108,255'); for (let k = 0; k < 3; k++) { const a = rnd() * TAU, x = m.x + Math.cos(a) * 5, y = m.y + Math.sin(a) * 5; if (canStand(x, y)) { const s = spawnMonster('c6shade', x, y, 67); s.aggro = true; } } try { bossSay(m, '더 밝게… 어디 있니!', '#b8b6ff'); } catch (_) { } }
  if (!light && m._lOn) { m._lOn = 0; try { bossSay(m, '안 돼… 꺼지면 안 돼!', '#8f8cb8'); } catch (_) { }
    const st = { hit: 0 }; for (let k = 0; k < 3; k++) later(k * .9, () => { if (!m.alive) return; const x = P.x, y = P.y; bTele({ type: 'circle', x, y, r: 2.3, dur: 1.6 }); later(1.6, () => { if (m.alive && dxy(P.x, P.y, x, y) < 2.3) C6HIT(st, m, 1.1, '어둠이 덮쳤다!'); }); });
    later(4.4, () => { if (m.alive && !st.hit && !C6.total) c6Tired(m, '왜… 아무리 밝혀도, 안 보이는 거죠…'); }); }
}
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    const k = m && m.def && m.def.sb; if (!k || !/^c6/.test(k)) return sb.apply(this, arguments);
    if (m._pBusy) { m.sp1 = Math.max(m.sp1, 2); m.sp3 = Math.max(m.sp3 ?? 0, 2); return; }
    const r = sb.apply(this, arguments); if (!P.alive || !m.aggro) return r;
    const ph = (m.bp && m.bp.ph) || 1, near = dxy(m.x, m.y, P.x, P.y) < 15;
    if (k === 'c6warden') { c6wardenTick(m, dt); return r; }
    if (k === 'c6meshar') { c6mesharTick(m, dt); return r; }
    m._pt = (m._pt ?? 6) - dt; if (m._pt > 0 || !near) return r; m._pt = ph >= 3 ? 12 : 15;
    if (k === 'c6esh') c6Pattern(m, c6eshOil(m, ph >= 3), '헉… 불이… 꺼져 간다…');
    else if (k === 'c6capt') c6Pattern(m, c6captTide(m, ph >= 3), '물이… 빠졌다…');
    else if (k === 'c6hunt') c6Pattern(m, c6huntNet(m, ph >= 3), '그물이… 비었다…');
    else if (k === 'c6legion') c6Pattern(m, c6legRings(m, ph >= 3), '어둠이… 흩어진다…');
    return r; }; }
// 메샤르 싸움이 끝나거나 방을 나가면 완전한 어둠을 거둔다
setInterval(() => { try { if (C6.total && (zoneId !== 'c6d5' || !monsters.some(m => m.alive && m.type === 'meshar'))) { C6.total = 0; C6.pillar = null; } } catch (_) { } }, 500);

// 남보라 등대 꼭대기의 빛: 정화 전에는 탁한 남보라, 뒤에는 맑은 흰빛 (어둠 위에 그림)
C6POST.push((c) => { if (zoneId !== 'c6shore') return; const o = statics.find(q => q.spr === 'prop6_light'); if (!o) return; const X = isoX(o.x + 1.5, o.y + 1.5), Y = isoY(o.x + 1.5, o.y + 1.5) - 470, ok = c6Clear(), fl = .85 + Math.sin(time * 3) * .1;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(X, Y, 3, X, Y, 150); g.addColorStop(0, ok ? `rgba(255,250,235,${.8 * fl})` : `rgba(170,165,255,${.75 * fl})`); g.addColorStop(1, 'rgba(60,50,200,0)'); c.fillStyle = g; c.fillRect(X - 150, Y - 150, 300, 300);
  const a = time * .5; c.fillStyle = ok ? 'rgba(255,250,230,.08)' : 'rgba(130,120,255,.07)'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 900, Y + Math.sin(a) * 260 - 40); c.lineTo(X + Math.cos(a) * 900, Y + Math.sin(a) * 260 + 40); c.closePath(); c.fill(); c.restore(); });

/* ===== 2026-12-19 3단계: 해식 동굴 · 물에 비친 회색 망토 (음성 컷신) =====
   조수 웅덩이를 들여다보면 물에 비친 당신 뒤에 회색 망토의 사내가 서 있다. 돌아보면 아무도 없다. 그는 물속에서만 말한다.
   화면에는 이름 없이 '회색 망토의 사내'로만 나온다. 장면은 한 번만(Q.cs6ref), 건너뛰면 남은 글만 보인다. */
const C6REF = { on: 0, bel: 0, a: 0, rip: 0, x: 64, y: 64 };
setTimeout(() => { try { CS_KEYS.c6ref = ['c6v_bel1', 'c6v_bel2', 'c6v_bel3']; } catch (_) { } }, 0);
// 웅덩이: 검게 잔잔한 물, 그 안에 거꾸로 비친 플레이어와(장면 동안) 그 뒤의 회색 망토
C6LAY({ gd: (c) => { if (zoneId !== 'c6d1') return; const X = isoX(C6REF.x, C6REF.y), Y = isoY(C6REF.x, C6REF.y), RW = 100, RH = 50;
    c.save(); c.beginPath(); c.ellipse(X, Y, RW, RH, 0, 0, TAU); const g = c.createRadialGradient(X, Y, 8, X, Y, RW); g.addColorStop(0, 'rgba(18,24,38,.92)'); g.addColorStop(1, 'rgba(10,14,24,.75)'); c.fillStyle = g; c.fill(); c.clip();
    const refl = (base, x, y, al, fx, tint) => { try { if (!a8Ready(base) && a8Has(base)) a8Want(base + '_'); } catch (_) { } const act = A8[base + '_idle_SE'] ? 'idle' : A8[base + '_move_SE'] ? 'move' : null; if (!act) return; const man = A8[base + '_' + act + '_SE'], f = act === 'idle' ? time * 1000 / man.ms : 0;
      c.save(); c.globalAlpha = al; drawA8(c, base, act, f, isoX(x, y), isoY(x, y) + 4, fx, .5, { sy: -.9, tints: tint }); c.restore(); };
    if (dxy(P.x, P.y, C6REF.x, C6REF.y) < 5) { try { const k = P.cls && typeof heroBase === 'function' ? heroBase() : null; if (k) refl(k, P.x, P.y, .35, P.face < 0 ? -1 : 1, [['#1a2440', .45]]); } catch (_) { } }
    if (C6REF.bel && C6REF.a > .01) refl('npc_bel', C6REF.bx, C6REF.by, .8 * C6REF.a, -1, [['#2a3050', .25]]);
    for (let k = 0; k < 4; k++) { const ph = (time * .35 + k / 4 + C6REF.rip) % 1, r = ph * RW * (C6REF.rip ? 1.2 : .9); c.strokeStyle = `rgba(170,190,230,${(1 - ph) * (C6REF.rip ? .5 : .14)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X + Math.sin(k * 2.1) * 30, Y + Math.cos(k * 1.7) * 12, r, r / 2, 0, 0, TAU); c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(120,130,150,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, RW, RH, 0, 0, TAU); c.stroke(); } });
// 웅덩이 자리: 동굴 가운데 장식을 피해, 둘레 3칸이 모두 트인 곳 (읽기 빛기둥도 그 자리로)
{ const lz = loadZone; loadZone = function () { const r = lz.apply(this, arguments); try { if (zoneId === 'c6d1') {
      const open = (x, y) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { if (dx * dx + dy * dy > 10) continue; const i = (y + dy) * N + x + dx; if (block[i]) return false; } return !statics.some(o => o.k === 'prop' && dxy(o.x + ((o.w || 1) - 1) / 2, o.y + ((o.d || 1) - 1) / 2, x, y) < 5.5); };
      let best = null; for (let d = 0; d < 40 && !best; d++) for (let a = 0; a < Math.max(1, d * 8) && !best; a++) { const t = a / Math.max(1, d * 8) * TAU, x = Math.round(64 + Math.cos(t) * d), y = Math.round(72 + Math.sin(t) * d); if (x > 6 && y > 6 && x < N - 6 && y < N - 6 && open(x, y)) best = [x + .5, y + .5]; }
      if (best) { C6REF.x = best[0]; C6REF.y = best[1]; try { for (const s of STORY[22] || []) if (s.zone === 'c6d1' && s.t === 'read') s._xy = best.slice(); } catch (_) { } } } } catch (_) { } return r; }; }
function csC6Ref(done) {
  const px = C6REF.x, py = C6REF.y + 1.6; C6REF.on = 1;
  csRun('c6ref', async () => {
    for (let i = monsters.length - 1; i >= 0; i--) { const m = monsters[i]; if (m.alive && !m.def.boss && dxy(m.x, m.y, px, py) < 16) monsters.splice(i, 1); }
    P.x = px; P.y = py; csLockPlayer(C6REF.x, C6REF.y); csCamTo(C6REF.x, C6REF.y + .6, 1.2); await csWait(1.4);
    csCap('', '(잔잔한 물에 당신의 모습이 비친다.)'); await csWait(2.2);
    C6REF.bel = 1; C6REF.bx = C6REF.x + .2; C6REF.by = C6REF.y - .6; C6REF.a = 0; for (let k = 0; k < 20; k++) { C6REF.a = (k + 1) / 20; await csWait(.06); }
    csCap('', '(물에 비친 당신 뒤에 회색 망토의 사내가 서 있다.)'); await csWait(2.4);
    csSay(null, '회색 망토의 사내 (물속에서)', '그녀는 모두에게 똑같은 빛을 원했다. 나는 꺼지지 않는 빛을 주었을 뿐이다.', 6.6, 'c6v_bel1'); await csWait(6.9);
    setFace(1, 1); csCap('', '(돌아본다. 아무도 없다.)'); await csWait(1.8); setFace(C6REF.x - P.x, C6REF.y - P.y);
    csSay(null, '회색 망토의 사내 (물속에서)', '파수대장은 불을 쥐었고, 그녀는 불을 나눴다. 둘 다 제 손으로 어둠을 이기려 했지.', 7.7, 'c6v_bel2'); await csWait(8.0);
    csSay(null, '회색 망토의 사내 (물속에서)', '가디언, 너는 누구의 빛으로 싸우지?', 3.3, 'c6v_bel3'); await csWait(3.8);
    C6REF.rip = .01; for (let k = 20; k >= 0; k--) { C6REF.a = k / 20; await csWait(.07); } C6REF.bel = 0;
    try { flash(.15, '150,170,230'); } catch (_) { }
    csCap('', '(물이 출렁이며 모습이 흩어진다. 물 위에 푸른빛이 스민 깃털 하나가 떠 있다.)'); await csWait(3); csCap('', '');
  }, () => { C6REF.on = 0; C6REF.bel = 0; C6REF.rip = 0; Q.cs6ref = 1; persist(); if (done) Promise.resolve().then(done); });
}
{ const sd = storyDialog; storyDialog = function (s, who) {
    if (s && s.zone === 'c6d1' && s.t === 'read' && !s.resc) { if (C6REF.on) return; if (!Q.cs6ref && typeof csRun === 'function' && !CS.on) { csC6Ref(() => sd.call(this, s, who)); return; } }
    return sd.apply(this, arguments); }; }

// 2026-12-19 3단계: 네르 NPC 3D (사라·요나·엘리후·메샤르) 대기 동작
setTimeout(() => { const M = {"npc_c6sara_idle_SE":{"ax":25.4,"ay":128.8,"fw":47,"fh":129,"ms":154,"n":24,"cols":6},"npc_c6yona_idle_SE":{"ax":39.7,"ay":133.4,"fw":64,"fh":134,"ms":167,"n":24,"cols":6},"npc_c6elihu_idle_SE":{"ax":59.1,"ay":134.9,"fw":87,"fh":136,"ms":182,"n":24,"cols":6},"npc_c6meshar_idle_SE":{"ax":26.1,"ay":132.1,"fw":55,"fh":133,"ms":154,"n":24,"cols":6}};
  Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);

/* ===== 2026-12-19 실제적인 밤바다 (코드로 그림 · 크레딧 0) =====
   바닷가 지역은 한쪽이 실제 바다로 열린다: 들쭉날쭉한 해안선 너머는 깊어질수록 검푸른 물, 해안 쪽으로 밀려오는 파도 마루,
   모래를 적셨다 빠지는 물결(젖은 모래 띠), 부서지는 흰 거품, 물 위에 길게 흔들리며 비치는 횃불 그림자. 게이트·이야기 자리·보스 자리 둘레는 육지로 남긴다. */
const C6SEA = { c6sand: { dir: [0, 1], d: 26 }, c6cape: { dir: [-.7071, .7071], d: 34 }, c6wreck: { dir: [-.7071, .7071], d: 30 }, c6shore: { dir: [-1, 0], d: 38 }, c6town: { dir: [-.7071, .7071], d: 44 } };
// 바닷가 거품 무늬(한 번만 만들어 둠): 앞자락은 빽빽한 하얀 거품 방울, 뒤로 갈수록 성기게 — 그리고 물러난 물 위에 남는 그물 같은 거품 레이스
const C6FOAM = { froth: null, lace: null };
function c6FoamTex() { if (C6FOAM.froth) return C6FOAM;
  const R = mulberry32(6161), W = 1024;
  { const cv = document.createElement('canvas'); cv.width = W; cv.height = 64; const g = cv.getContext('2d');
    const blob = (x, y, r, a) => { for (const ox of [0, -W, W]) { const gr = g.createRadialGradient(x + ox - r * .3, y - r * .3, r * .1, x + ox, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.7, `rgba(236,242,250,${a * .8})`); gr.addColorStop(1, 'rgba(220,230,245,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y, r, 0, TAU); g.fill(); } };
    for (let i = 0; i < 900; i++) { const x = R() * W, y = 6 + Math.pow(R(), 1.6) * 40, r = 1.2 + R() * (y < 16 ? 4.5 : 2.6); blob(x, y, r, .45 + .5 * R() * (1 - y / 70)); }   // 앞자락: 빽빽
    for (let i = 0; i < 260; i++) { const x = R() * W, y = 3 + R() * 7; blob(x, y, 3 + R() * 4, .7); }   // 맨 앞 둥근 거품 둑
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 520; i++) { const x = R() * W, y = 16 + R() * 46, r = 1 + R() * 3.5; g.fillStyle = `rgba(0,0,0,${.5 + R() * .5})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, TAU); g.fill(); }   // 뒤쪽 구멍(성긴 거품)
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 1400; i++) { const x = R() * W, y = 4 + Math.pow(R(), 1.3) * 56; g.fillStyle = `rgba(255,255,255,${.35 + R() * .5})`; g.fillRect(x, y, 1, 1); }   // 잔 물방울
    C6FOAM.froth = cv; }
  { const cv = document.createElement('canvas'); cv.width = W; cv.height = 96; const g = cv.getContext('2d'), pts = [];
    for (let i = 0; i < 520; i++) pts.push([R() * W, R() * 96]);
    g.lineCap = 'round';
    for (const [x, y] of pts) { const near = pts.map(q => [q, (q[0] - x) ** 2 + (q[1] - y) ** 2]).filter(q => q[1] > 0).sort((a, b) => a[1] - b[1]).slice(0, 3);
      for (const [[qx, qy]] of near) for (const ox of [0, -W, W]) { const fade = 1 - Math.max(y, qy) / 110; g.strokeStyle = `rgba(240,245,252,${(.25 + .45 * R()) * fade})`; g.lineWidth = .8 + R() * 2.2; g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo((x + qx) / 2 + ox + (R() - .5) * 8, (y + qy) / 2 + (R() - .5) * 5, qx + ox, qy); g.stroke(); } }
    for (let i = 0; i < 900; i++) { const x = R() * W, y = R() * 96; g.fillStyle = `rgba(250,252,255,${(.3 + R() * .5) * (1 - y / 120)})`; g.beginPath(); g.arc(x, y, .6 + R() * 1.4, 0, TAU); g.fill(); }
    C6FOAM.lace = cv; }
  return C6FOAM; }
function c6FoamBandT(c, tex, pts, us, thick, alpha, sv, keep) { const W = tex.width, H = tex.height;
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay, aa] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < .5 || L > 60) continue;
    const ang = Math.atan2(by - ay, bx - ax), ny = [-Math.sin(ang), Math.cos(ang)], flip = (ny[0] * sv[0] + ny[1] * sv[1]) < 0 ? -1 : 1, u = ((us[i] % W) + W) % W, uw = Math.max(2, Math.min(W - u, Math.abs(us[i + 1] - us[i]) || 2));
    if (keep) c.setTransform(...keep); else c.setTransform(1, 0, 0, 1, 0, 0); c.translate(ax, ay); c.rotate(ang); c.scale(1, flip); c.globalAlpha = alpha * aa; c.drawImage(tex, u, 0, uw, H, -.5, -thick * .12, L + 1.2, thick); }
  if (keep) c.setTransform(...keep); c.globalAlpha = 1; }
// 해안선을 따라 거품 무늬를 띠로 붙인다: pts = [[x,y](화면), ...], 무늬 앞자락이 육지 쪽, thick = 띠 두께(px)
function c6FoamBand(c, tex, pts, us, thick, alpha, sv) {
  if (pts.length < 2) return; const W = tex.width, H = tex.height;
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < .5 || L > 60) continue;
    const ang = Math.atan2(by - ay, bx - ax), ny = [-Math.sin(ang), Math.cos(ang)], flip = (ny[0] * sv[0] + ny[1] * sv[1]) < 0 ? -1 : 1;
    const u = ((us[i] % W) + W) % W, uw = Math.max(2, Math.min(W - u, Math.abs(us[i + 1] - us[i])));
    c.setTransform(1, 0, 0, 1, 0, 0); c.translate(ax, ay); c.rotate(ang); c.scale(1, flip); c.globalAlpha = alpha * (pts[i][2] ?? 1);
    c.drawImage(tex, u, 0, uw, H, -.5, -thick * .12, L + 1, thick); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
const C6WOB = t => 4.2 * Math.sin(t * .11 + 1.3) + 2.6 * Math.sin(t * .27 + 2.1) + 1.3 * Math.sin(t * .63 + .4);   // 해안선의 들쭉날쭉함
const C6WV = { sea: [], shore: [], wet: [], cfg: null, idx: null, mask: null };
function c6SeaGen(id) {
  const cfg = C6SEA[id]; if (!cfg) return; const [dx, dy] = cfg.dir;
  const keep = []; try { for (const k of Object.keys(C1_GATES[id] || {})) { const a = c1Arrive(id, k); keep.push([a.x, a.y, 10]); const g = C1_GATES[id][k]; keep.push([g[0], g[1], 8]); } } catch (_) { }
  for (const s of (ZONE.spots || [])) keep.push([s.x, s.y, (s.r || 5) + 4]);
  const L = C1X_LORD[id]; if (L) keep.push([L.x, L.y, 17]); for (const p of C6P) if (p.zone === id) keep.push([p.x, p.y, 7]);
  if (ZONE.safe) keep.push([ZONE.safe.x, ZONE.safe.y, Math.min(ZONE.safe.r, 18) + 2]);
  const kept = (x, y) => keep.some(([kx, ky, r]) => (x - kx) ** 2 + (y - ky) ** 2 < r * r);
  const wob = C6WOB;
  const save = { tile: tile.slice(), block: block.slice(), st: statics.slice() }, sea = new Uint8Array(N * N); C6WV.mask = sea;
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const s = (x + .5 - 64) * dx + (y + .5 - 64) * dy, al = -(x + .5 - 64) * dy + (y + .5 - 64) * dx, sh = cfg.d + wob(al), i = y * N + x;
    if (s > sh && !kept(x + .5, y + .5)) { sea[i] = 1; tile[i] = 3; block[i] = 1; }
    else if (s > sh - 5 && block[i] && tile[i] !== 3 && !kept(x + .5, y + .5)) { block[i] = 0; tile[i] = 0; } }   // 바다 앞 바위·덤불 자리는 트인 모래사장으로
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k === 'portal' || o.k === 'npc' || o.k === 'brazier' || o.k === 'lamp') continue; const tx = Math.floor(o.x + ((o.w || 1) - 1) / 2), ty = Math.floor(o.y + ((o.d || 1) - 1) / 2), i = ty * N + tx;
    if (i >= 0 && i < N * N && (sea[i] || (!block[i] && o.k === 'tree'))) statics.splice(k, 1); }
  // 다 이어져 있는지: 도착 자리에서 게이트·이야기 자리·보스 자리까지 갈 수 있어야 한다. 아니면 바다를 무른다
  const seen = new Uint8Array(N * N), sp = ZONE.spawn || ZONE.safe, q = [Math.floor(sp.y) * N + Math.floor(sp.x)]; seen[q[0]] = 1;
  while (q.length) { const i = q.pop(), x = i % N, y = (i / N) | 0; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + ay) * N + x + ax; if (!seen[j] && !block[j]) { seen[j] = 1; q.push(j); } } }
  const need = []; try { for (const k of Object.keys(C1_GATES[id] || {})) { const a = c1Arrive(id, k); need.push([a.x, a.y]); } } catch (_) { }
  for (const s of (ZONE.spots || [])) need.push([s.x, s.y]); if (L) need.push([L.x, L.y]); for (const p of C6P) if (p.zone === id) need.push([p.x, p.y]);
  const ok = need.every(([x, y]) => { for (let r = 0; r <= 3; r++) for (let yy = Math.floor(y) - r; yy <= Math.floor(y) + r; yy++) for (let xx = Math.floor(x) - r; xx <= Math.floor(x) + r; xx++) if (seen[yy * N + xx]) return true; return false; });
  if (!ok) { tile.set(save.tile); block.set(save.block); statics.length = 0; statics.push(...save.st); C6WV.mask = null; console.warn('c6 sea reverted', id); return; }
  // 물속 갯바위: 얕은 물(해안에서 2~3칸)에 솟은 바위 — 파도가 부딪혀 거품이 둘러싼다
  { const R3 = mulberry32(id.length * 331 + 7); for (let n = 0, tr = 0; n < 9 && tr < 900; tr++) { const x = 3 + Math.floor(R3() * (N - 6)), y = 3 + Math.floor(R3() * (N - 6)), i = y * N + x; if (!sea[i]) continue;
      let land = 9; for (let r = 1; r <= 4 && land === 9; r++) for (const [ax, ay] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!sea[(y + ay) * N + x + ax]) { land = r; break; } if (land < 2 || land > 4) continue;
      if (statics.some(o => o.spr && o.spr.startsWith('prop6_rock') && dxy(o.x, o.y, x, y) < 6)) continue; propAt(['prop6_rockA', 'prop6_rockB', 'prop6_rockA_b', 'prop6_rockB_b'][n % 4], x, y, 1, 1, 1, { flip: R3() < .5, surf: 1 }); n++; } }
  // 모래사장 위 해초 더미·갯바위 몇 개
  const R = mulberry32(id.length * 977); for (let n = 0, tries = 0; n < 14 && tries < 600; tries++) { const x = 2 + Math.floor(R() * (N - 4)), y = 2 + Math.floor(R() * (N - 4)), i = y * N + x; if (block[i] || sea[i]) continue;
    let near = 0; for (const [ax, ay] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (sea[(y + ay) * N + x + ax]) near = 1; if (!near || kept(x, y)) continue; propAt(n % 3 ? 'prop6_kelp' + (n % 2 ? '_b' : '') : 'prop6_rockA_b', x, y, 1, 1, n % 3 ? 0 : 1, { flip: R() < .5 }); n++; }
}
{ for (const id of Object.keys(C6SEA)) { const Z = ZONES[id]; if (!Z) continue; const g0 = Z.gen; Z.gen = function () { const r = g0.apply(this, arguments); try { c6SeaGen(id); } catch (e) { console.warn('c6 sea', id, e); } return r; }; } }
function c6SeaIndex() {
  C6WV.sea = []; C6WV.shore = []; C6WV.wet = []; C6WV.cfg = C6SEA[zoneId] || null; const M = C6WV.mask; if (!C6WV.cfg || !M || M.length !== N * N || ZONE.cave) return;
  const dir = C6WV.cfg ? C6WV.cfg.dir : null;
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!M[i]) continue;
    let dist = 9; for (let r = 1; r <= 6 && dist === 9; r++) for (const [ax, ay] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const j = (y + ay) * N + x + ax; if (j >= 0 && j < N * N && tile[j] !== 3) { dist = r; break; } }
    const [ddx, ddy] = C6WV.cfg.dir, sx = (x + .5 - 64) * ddx + (y + .5 - 64) * ddy, al = -(x + .5 - 64) * ddy + (y + .5 - 64) * ddx;
    C6WV.sea.push([x + .5, y + .5, dist, ((x * 7 + y * 13) % 17) / 17, Math.max(dist - .5, sx - (C6WV.cfg.d + C6WOB(al))), al]); }
  C6WV.coast = C6WV.sea.filter(q => q[2] === 1).map(q => [q[0], q[1], q[5]]).sort((a, b) => a[2] - b[2]);
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (M[i] || block[i]) continue;
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (M[(y + ay) * N + x + ax]) { C6WV.wet.push([x + .5, y + .5, Math.abs(ax) + Math.abs(ay)]); break; } }
  C6WV.dir = dir || [0, 1];
  // 매끈한 바다 그림(1/4 크기, 흐리게 번진 깊이 + 젖은 모래 띠): 칸 모양이 드러나지 않게 한 번만 그려 두고 매 프레임 붙인다
  const Q4 = 4, W = Math.ceil(N * 64 / Q4), H = Math.ceil(N * 32 / Q4), ox = N * HW;
  const mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; };
  const dia = (g, x, y, k) => { const X = ((x - y) * HW + ox) / Q4, Y = ((x + y) * HH) / Q4; g.moveTo(X, Y - HH * k / Q4); g.lineTo(X + HW * k / Q4, Y); g.lineTo(X, Y + HH * k / Q4); g.lineTo(X - HW * k / Q4, Y); g.closePath(); };
  const raw = mk(), g = raw.getContext('2d');
  for (let b = 1; b <= 9; b++) { g.beginPath(); for (const [x, y, d] of C6WV.sea) if (Math.min(d, 9) === b) dia(g, x, y, 1.15); g.fillStyle = `rgba(3,9,20,${Math.min(.93, .34 + b * .07)})`; g.fill(); }
  const sea = mk(), g2 = sea.getContext('2d'); g2.filter = 'blur(5px)'; g2.drawImage(raw, 0, 0); C6WV.cv = sea;
  const wr = mk(), g3 = wr.getContext('2d'); g3.beginPath(); for (const [x, y, d] of C6WV.wet) dia(g3, x, y, d === 1 ? 1.2 : 1); g3.fillStyle = 'rgba(8,12,20,.55)'; g3.fill();
  const wet = mk(), g4 = wet.getContext('2d'); g4.filter = 'blur(4px)'; g4.drawImage(wr, 0, 0); C6WV.wcv = wet; C6WV.ox = ox; C6WV.q = Q4;
  const mr = mk(), g5 = mr.getContext('2d'); for (const [x, y, d, r, sd] of C6WV.sea) { const a = Math.max(0, 1 - sd / 11); if (a <= 0) continue; g5.beginPath(); dia(g5, x, y, 1.15); g5.fillStyle = `rgba(255,255,255,${a})`; g5.fill(); }
  const msk = mk(), g6 = msk.getContext('2d'); g6.filter = 'blur(3px)'; g6.drawImage(mr, 0, 0); C6WV.mcv = msk;
  const fr0 = mk(), g7 = fr0.getContext('2d'); g7.beginPath(); for (const [x, y] of C6WV.sea) dia(g7, x, y, 1.12); g7.fillStyle = '#fff'; g7.fill(); const fm = mk(), g8 = fm.getContext('2d'); g8.filter = 'blur(2px)'; g8.drawImage(fr0, 0, 0); C6WV.fcv = fm;
  C6WV.rocks = statics.filter(o => o.surf).map(o => [o.x + .5, o.y + .5, -(o.x + .5 - 64) * C6WV.dir[1] + (o.y + .5 - 64) * C6WV.dir[0]]);
  const [ddx, ddy] = C6WV.dir; C6WV.sv = [(ddx - ddy) * HW, (ddx + ddy) * HH];   // 바다 쪽 방향을 화면에서 본 벡터(한 칸 길이)
}
{ const lz = loadZone; loadZone = function () { const r = lz.apply(this, arguments); try { c6SeaIndex(); } catch (_) { } return r; }; }
const C6SD = (x, y, d, al) => { const cf = C6WV.cfg; if (!cf) return d; const s = (x - 64) * cf.dir[0] + (y - 64) * cf.dir[1]; return Math.max(d - .5, s - (cf.d + C6WOB(al))); };
const C6D2 = (c, x, y, k = 1) => { const X = isoX(x, y), Y = isoY(x, y); c.moveTo(X, Y - HH * k); c.lineTo(X + HW * k, Y); c.lineTo(X, Y + HH * k); c.lineTo(X - HW * k, Y); c.closePath(); };
// 바닥: 깊이에 따라 짙어지는 물빛 + 젖은 모래 띠(파도가 밀려왔다 빠지며 넓어졌다 좁아짐)
C6LAY({ gd: (c) => { if (!C6WV.sea.length) return; const t = time, vis = (x, y) => { const X = isoX(x, y), Y = isoY(x, y); return X > -40 && X < VW + 40 && Y > -30 && Y < VH + 30; };
    const sw = (Math.sin(t * .9) + 1) / 2, ox = C6WV.ox, W = N * 64, H = N * 32;
    if (C6WV.cv) c.drawImage(C6WV.cv, camOX - ox, camOY, W, H);
    // 물결: 바다 안에서만, 물 무늬 두 겹이 서로 다른 쪽으로 천천히 흘러 반짝임이 끊임없이 바뀐다
    c6WaterTex(c, C6WV, C6WV.fcv, ox, t);
    if (C6WV.wcv) { c.globalAlpha = .55 + .35 * sw; c.drawImage(C6WV.wcv, camOX - ox, camOY, W, H); c.globalAlpha = 1; }
  } });
// 파도 마루 · 부서지는 거품 · 횃불이 물에 비친 긴 빛 — 빛 자체라 어둠 위에 그린다
C6POST.push((c) => { if (!C6WV.sea.length) return; const t = time, [dx, dy] = C6WV.dir, vis = (X, Y) => X > -40 && X < VW + 40 && Y > -30 && Y < VH + 30;
  c.save(); c.lineCap = 'round';
  // 너울: 바다 모양으로 잘라 낸 줄무늬 무늬가 해안 쪽으로 천천히 밀려온다 (깊은 바다일수록 잔잔)
  if (C6WV.mcv) { const W = Math.ceil(VW / 4), H = Math.ceil(VH / 4); if (!C6WV.off) C6WV.off = document.createElement('canvas'); const o = C6WV.off; if (o.width !== W || o.height !== H) { o.width = W; o.height = H; }
    const g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    g.drawImage(C6WV.mcv, (C6WV.ox - camOX) / 4, -camOY / 4, W, H, 0, 0, W, H);
    if (!C6WV.pat) { const pc = document.createElement('canvas'); pc.width = 4; pc.height = 40; const pg = pc.getContext('2d'), gr = pg.createLinearGradient(0, 0, 0, 40); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.05)'); gr.addColorStop(.78, 'rgba(255,255,255,.95)'); gr.addColorStop(.86, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = gr; pg.fillRect(0, 0, 4, 40); C6WV.pat = g.createPattern(pc, 'repeat'); }
    const [vx, vy] = C6WV.sv, L = Math.hypot(vx, vy), ang = Math.atan2(-vx / L, vy / L) + Math.PI / 2, sh = (t * 9) % 40;
    try { C6WV.pat.setTransform(new DOMMatrix().translateSelf(-camOX / 4 % 40, -camOY / 4 % 40).rotateSelf(ang * 180 / Math.PI).translateSelf(0, -sh)); } catch (_) { }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = C6WV.pat; g.fillRect(0, 0, W, H);
    c.globalAlpha = .1; c.drawImage(o, 0, 0, W, H, 0, 0, VW, VH); c.globalAlpha = 1; }
  // 부서지는 흰 거품: 실제 해안선(들쭉날쭉한 곡선)을 따라 — 앞줄은 모래 위로 밀려왔다 빠지고, 뒷줄은 물러나며 흩어진다
  if (C6WV.cfg && C6WV.mask) { const cf = C6WV.cfg, [dx, dy] = cf.dir, px = -dy, py = dx, M = C6WV.mask, sw = (Math.sin(t * .9) + 1) / 2;
    const isSea = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); return i >= 0 && i < N * N && M[i]; };
    const curve = (off, wid, rgb, a0, jit, gap) => { c.lineWidth = wid; let prev = null;
      for (let al = -92; al <= 92; al += .3) { const sh = cf.d + C6WOB(al), bx = 64 + px * al + dx * sh, by = 64 + py * al + dy * sh;
        if (!isSea(bx + dx * .8, by + dy * .8) || isSea(bx - dx * 1.2, by - dy * 1.2)) { prev = null; continue; }
        const o = off + jit * Math.sin(al * .9 + t * .9) + .04 * Math.sin(al * 3.1 - t * 1.7), X = isoX(bx + dx * o, by + dy * o), Y = isoY(bx + dx * o, by + dy * o);
        if (X < -60 || X > VW + 60 || Y < -40 || Y > VH + 40) { prev = null; continue; }
        const n = .5 + .5 * Math.sin(al * 1.31 + t * .35 + gap) * Math.sin(al * .47 - t * .21 + gap * 2), a = a0 * Math.max(0, (n - .18) / .82);
        if (prev && a > .01) { c.strokeStyle = `rgba(${rgb},${a})`; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(X, Y); c.stroke(); } prev = [X, Y]; } };
    c.lineCap = 'round'; c.lineJoin = 'round';
    // 밀려오는 파도: 두 줄기가 번갈아 — 먼바다에서 다가오며 마루가 하얗게 서고, 해안에서 부서져 모래 위로 밀려 올라갔다가 얇게 빠져나간다
    const wv = (al, w) => { const p = ((t / 7 + w + .06 * Math.sin(al * .13) + .03 * Math.sin(al * .41)) % 1 + 1) % 1;
      if (p < .62) { const k = p / .62, df = 6.5 - 6.5 * k; return [df, .04 + .34 * k * k * k, 1.2 + 2.6 * k * k]; }
      if (p < .8) { const q = (p - .62) / .18; return [-.75 * Math.sin(q * Math.PI / 2), .5 - .1 * q, 3.4 - q]; }
      const q = (p - .8) / .2; return [-.75 + 1 * q, .4 * (1 - q) * (1 - q), 2.2 * (1 - q) + .6]; };
    // 다가오는 파도 마루: 먼바다에선 가는 흰 마루, 해안에 닿으면 거품 무늬 띠로 부서진다 (앞자락이 육지 쪽)
    const FT = c6FoamTex(), sv = C6WV.sv, dpr = c.getTransform ? c.getTransform() : null, keep = dpr ? [dpr.a, dpr.b, dpr.c, dpr.d, dpr.e, dpr.f] : null;
    const band = (w, mode) => { let pts = [], us = [];
      const flush = () => { if (pts.length > 5) { const n = pts.length, E = Math.min(8, n / 2); pts.forEach((q, i) => q[2] *= Math.min(1, i / E, (n - 1 - i) / E) ** .8); if (keep) c.setTransform(...keep); const k = mode === 'crest' ? 1 : 1;
          if (mode === 'crest') c6FoamBandT(c, FT.froth, pts, us, 9, .55, sv, keep); else if (mode === 'surf') c6FoamBandT(c, FT.froth, pts, us, 22, .95, sv, keep); else c6FoamBandT(c, FT.lace, pts, us, 30, .6, sv, keep); } pts = []; us = []; };
      for (let al = -92; al <= 92; al += .3) { const sh = cf.d + C6WOB(al), bx = 64 + px * al + dx * sh, by = 64 + py * al + dy * sh;
        if (!isSea(bx + dx * .8, by + dy * .8) || isSea(bx - dx * 1.2, by - dy * 1.2)) { flush(); continue; }
        const pp = ((t / 7 + w + .06 * Math.sin(al * .13) + .03 * Math.sin(al * .41)) % 1 + 1) % 1, [df, a0] = wv(al, w);
        let on = 0, o = df, a = a0; if (mode === 'crest') { on = pp < .6 && df > .4; a = Math.min(1, a0 * 2.2); } else if (mode === 'surf') { on = pp >= .56 && pp < .86; a = pp < .8 ? 1 : 1 - (pp - .8) / .06; o = df - .28 * Math.pow(Math.abs(Math.sin(al * 1.9 + w * 7)), 1.6) - .06 * Math.pow(Math.abs(Math.sin(al * 5.3 + w * 3)), 2); }
        else { on = pp >= .7; a = pp < .8 ? (pp - .7) / .1 : 1 - (pp - .8) / .2; o = df + .15 + .5 * (pp >= .8 ? (pp - .8) / .2 : 0); }
        if (!on || a <= .02) { flush(); continue; }
        const X = isoX(bx + dx * o, by + dy * o), Y = isoY(bx + dx * o, by + dy * o); if (X < -80 || X > VW + 80 || Y < -60 || Y > VH + 60) { flush(); continue; }
        pts.push([X, Y, a]); us.push(al * 42 + w * 300 + (mode === 'lace' ? t * 6 : 0)); }
      flush(); };
    c.save(); for (const w of [0, .5]) { band(w, 'crest'); band(w, 'lace'); band(w, 'surf'); } c.restore();
    // 물가의 얇은 물막: 부서진 파도가 모래 위로 혀처럼 밀려 올라가는 반투명한 물. 앞자락은 부채꼴로 오목볼록하고(조개 모양 물자국), 가는 물테두리가 반짝인다
    for (const w of [0, .5]) { let run = [];
      const flush = () => { if (run.length < 3) { run = []; return; } const [, , a0] = run[0];
        const at = (q, o) => [isoX(q[3] + dx * o, q[4] + dy * o), isoY(q[3] + dx * o, q[4] + dy * o)];
        for (const [o0, o1, al0] of [[0, .35, .2], [.35, .75, .13], [.75, 1.25, .07], [1.25, 1.9, .03]]) { c.beginPath();
          run.forEach((q, i) => { const P0 = at(q, q[5] + o0); i ? c.lineTo(P0[0], P0[1]) : c.moveTo(P0[0], P0[1]); }); for (let i = run.length - 1; i >= 0; i--) { const P1 = at(run[i], run[i][5] + o1); c.lineTo(P1[0], P1[1]); } c.closePath();
          c.fillStyle = `rgba(80,100,122,${al0 * a0})`; c.fill(); }
        c.beginPath(); run.forEach(([F], i) => i ? c.lineTo(F[0], F[1]) : c.moveTo(F[0], F[1])); c.strokeStyle = `rgba(200,215,232,${.08 * a0})`; c.lineWidth = 4; c.stroke();
        // (거품 방울은 거품 무늬 띠가 맡음)
        run = []; };
      for (let al = -92; al <= 92; al += .25) { const sh = cf.d + C6WOB(al), bx = 64 + px * al + dx * sh, by = 64 + py * al + dy * sh;
        if (!isSea(bx + dx * .8, by + dy * .8) || isSea(bx - dx * 1.2, by - dy * 1.2)) { flush(); continue; }
        const pp = ((t / 7 + w + .06 * Math.sin(al * .13) + .03 * Math.sin(al * .41)) % 1 + 1) % 1; if (pp < .58) { flush(); continue; }
        const [df] = wv(al, w), sheet = pp < .8 ? Math.min(1, (pp - .58) / .06) : 1 - (pp - .8) / .2, lobe = .28 * Math.pow(Math.abs(Math.sin(al * 1.9 + w * 7)), 1.6) + .08 * Math.pow(Math.abs(Math.sin(al * 5.3 + w * 3)), 2) + .03 * Math.sin(al * 11.7);
        const fo = Math.min(df, .3) - lobe, F = [isoX(bx + dx * fo, by + dy * fo), isoY(bx + dx * fo, by + dy * fo)], B = [isoX(bx + dx * 1.1, by + dy * 1.1), isoY(bx + dx * 1.1, by + dy * 1.1)];
        if (F[0] < -80 || F[0] > VW + 80 || F[1] < -60 || F[1] > VH + 60) { flush(); continue; } run.push([F, B, sheet, bx, by, fo]); }
      flush(); }
    // 파도가 가장 높이 올라갔던 자리에 남는 가는 물자국(젖은 경계선) — 다음 파도까지 천천히 옅어진다
    { let prev = null; for (let al = -92; al <= 92; al += .3) { const sh = cf.d + C6WOB(al), bx = 64 + px * al + dx * sh, by = 64 + py * al + dy * sh;
        if (!isSea(bx + dx * .8, by + dy * .8) || isSea(bx - dx * 1.2, by - dy * 1.2)) { prev = null; continue; }
        const lobe = .2 * Math.pow(Math.abs(Math.sin(al * 1.9)), 1.5), o = -.78 - lobe, X = isoX(bx + dx * o, by + dy * o), Y = isoY(bx + dx * o, by + dy * o);
        if (X < -60 || X > VW + 60 || Y < -40 || Y > VH + 40) { prev = null; continue; }
        if (prev) { c.strokeStyle = 'rgba(10,12,18,.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(X, Y); c.stroke(); c.strokeStyle = 'rgba(190,200,215,.07)'; c.lineWidth = 1; c.beginPath(); c.moveTo(prev[0], prev[1] - 1.5); c.lineTo(X, Y - 1.5); c.stroke(); } prev = [X, Y]; } }
    // 얕은 물의 잔물결: 해안 가까운 물 위로 짧은 물주름이 반짝였다 사라진다
    for (const [x, y, d, r, sd] of C6WV.sea) { if (sd > 3.2) continue; const X0 = isoX(x, y), Y0 = isoY(x, y); if (X0 < -40 || X0 > VW + 40 || Y0 < -30 || Y0 > VH + 30) continue;
      for (let k = 0; k < 3; k++) { const h = Math.sin(r * 91 + k * 17.3) * .5 + .5, h2 = Math.sin(r * 37 + k * 5.7) * .5 + .5, fl = Math.sin(t * (2.2 + h * 1.5) + r * 20 + k * 2.1); if (fl < .35) continue;
        const ox = (h - .5) * 1.0, oy = (h2 - .5) * 1.0, X = isoX(x + ox, y + oy), Y = isoY(x + ox, y + oy), len = 3 + 5 * h;
        c.strokeStyle = `rgba(205,218,235,${(fl - .35) * (.35 - sd * .08)})`; c.lineWidth = 1; c.beginPath(); c.moveTo(X - len, Y); c.quadraticCurveTo(X, Y - 1.6, X + len, Y); c.stroke(); } }
    // 부서진 뒤 남는 거품 레이스
    curve(.3, 3, '225,232,244', .1, .3, 3.1);
    // 물속 갯바위를 감싸며 부딪히는 거품
    for (const [rx, ry, ral] of (C6WV.rocks || [])) { const X = isoX(rx, ry), Y = isoY(rx, ry); if (X < -80 || X > VW + 80 || Y < -60 || Y > VH + 60) continue;
      for (const w of [0, .5]) { const [df, a0] = wv(ral, w), hit = Math.max(0, 1 - Math.abs(df - 2.5) / 1.5); if (hit <= 0) continue;
        for (let k = 0; k < 22; k++) { const h = Math.sin(k * 12.9 + rx) * .5 + .5, an = k / 22 * TAU + h * .5, rr = 24 + 16 * h + 18 * (1 - hit); c.fillStyle = `rgba(236,241,248,${(.15 + .35 * h) * hit})`; c.beginPath(); c.ellipse(X + Math.cos(an) * rr, Y + 6 + Math.sin(an) * rr * .45, 2 + 3 * h, 1 + 1.4 * h, 0, 0, TAU); c.fill(); }
        if (hit > .55) for (let k = 0; k < 10; k++) { const h = Math.sin(k * 7.7 + rx * 3) * .5 + .5, up = (hit - .55) / .45, ang = -Math.PI / 2 + (h - .5) * 1.8, d = (20 + 30 * h) * (1 - up * .3); c.fillStyle = `rgba(240,244,250,${.5 * up})`; c.beginPath(); c.arc(X + Math.cos(ang) * d, Y - 10 + Math.sin(ang) * d * (1.2 - up), 1.2 + h * 1.4, 0, TAU); c.fill(); } }
      for (let k = 0; k < 12; k++) { const h = Math.sin(k * 9.1 + ry) * .5 + .5, an = k / 12 * TAU + time * .1; c.fillStyle = `rgba(225,232,242,${.08 + .1 * h})`; c.beginPath(); c.ellipse(X + Math.cos(an) * (22 + 6 * h), Y + 6 + Math.sin(an) * (10 + 3 * h), 2 + 2 * h, 1 + h, 0, 0, TAU); c.fill(); } }
    for (let al = -92; al <= 92; al += .9) { const sh = cf.d + C6WOB(al), bx = 64 + px * al + dx * sh, by = 64 + py * al + dy * sh; if (!isSea(bx + dx * .8, by + dy * .8) || isSea(bx - dx * 1.2, by - dy * 1.2)) continue;
      const o = f0 + .35 + .3 * Math.sin(al * 5.1 + t * .6), X = isoX(bx + dx * o, by + dy * o) + Math.sin(al * 13) * 6, Y = isoY(bx + dx * o, by + dy * o); if (X < -20 || X > VW + 20 || Y < -20 || Y > VH + 20) continue;
      if (Math.sin(al * 7.3) > .7) { c.fillStyle = `rgba(236,240,248,${.1 + .12 * Math.sin(al * 3 + t * 1.5) ** 2})`; c.fillRect(X, Y, 1.2, 1); } } }
  // 물에 비친 횃불: 불빛에서 화면 아래쪽(바라보는 쪽)으로 길게 흔들리는 주황 빛 조각들
  c.globalCompositeOperation = 'lighter';
  for (const L of LAMPS) { if (L.on && !L.on()) continue; const lx = L.x, ly = L.y; let wet = 0; for (let s = 1; s <= 7 && !wet; s++) { const i = Math.floor(ly + s) * N + Math.floor(lx + s); if (tile[i] === 3) wet = s; } if (!wet) continue;
    const X0 = isoX(lx, ly); if (X0 < -80 || X0 > VW + 80) continue;
    for (let s = wet; s <= wet + 6; s += .35) { const i = Math.floor(ly + s) * N + Math.floor(lx + s); if (tile[i] !== 3) continue; const X = isoX(lx + s, ly + s), Y = isoY(lx + s, ly + s), f = 1 - (s - wet) / 7, wv = Math.sin(t * 3 + s * 2.2);
      c.fillStyle = `rgba(255,${150 + wv * 30},70,${.22 * f})`; c.fillRect(X - (6 + 5 * f) + wv * 4, Y - 1, (12 + 10 * f), 2); } }
  c.restore(); });

/* ---------- 6장 몬스터 새 몸 (Ludo 3D 시트 · 무기는 몸과 따로 만들어 자루 가운데를 주먹에 쥐여 줌) 2026-12-19 4단계 ---------- */
function c6WaterTex(c, st, fcv, ox, t) {   // 물 무늬 두 겹이 서로 다른 쪽으로 천천히 흘러 반짝임이 끊임없이 바뀐다 (fcv = 물 모양 1/4 크기 가림판)
    const TW = (SPR.tex6_sea && SPR.tex6_sea.img) || (SPR.tex_water && SPR.tex_water.img); if (TW && fcv) { const W2 = Math.ceil(VW / 2), H2 = Math.ceil(VH / 2); if (!st.off2) st.off2 = document.createElement('canvas'); const o2 = st.off2; if (o2.width !== W2 || o2.height !== H2) { o2.width = W2; o2.height = H2; }
      const g = o2.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W2, H2);
      g.drawImage(fcv, (ox - camOX) / 4, -camOY / 4, VW / 4, VH / 4, 0, 0, W2, H2);
      if (!st.wpat) st.wpat = g.createPattern(TW, 'repeat'); const pp = 128, u0 = (P.x - 34) * pp, v0 = (P.y - 34) * pp;
      g.setTransform(HW / pp / 2, HH / pp / 2, -HW / pp / 2, HH / pp / 2, camOX / 2, camOY / 2); g.fillStyle = st.wpat;
      g.globalCompositeOperation = 'source-in'; try { st.wpat.setTransform(new DOMMatrix().translateSelf(t * 9, t * 4)); } catch (_) { } g.fillRect(u0, v0, 68 * pp, 68 * pp);
      g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .5; try { st.wpat.setTransform(new DOMMatrix().translateSelf(-t * 6, t * 8).scaleSelf(1.37)); } catch (_) { } g.fillRect(u0, v0, 68 * pp, 68 * pp);
      g.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .5; c.drawImage(o2, 0, 0, W2, H2, 0, 0, VW, VH); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .06; c.drawImage(o2, 0, 0, W2, H2, 0, 0, VW, VH); c.restore(); } }

/* ===== 2026-12-19 안쪽 물가(항구 · 웅덩이 · 갯골): 계단 모양 물가를 부드러운 곡선으로 — 깊이 따라 짙어지는 물빛, 젖은 모래 띠, 물가를 따라 찰랑이는 거품 ===== */
const C6LG = { on: 0, lines: [], cv: null, wcv: null, fcv: null, ox: 0 };
function c6LagoonIndex() {
  C6LG.on = 0; C6LG.lines = []; C6LG.cv = C6LG.wcv = C6LG.fcv = null;
  if (typeof zoneId !== 'string' || !zoneId.startsWith('c6') || !ZONE || ZONE.cave || ZONE.tv) return;
  const M = C6WV.mask && C6WV.mask.length === N * N ? C6WV.mask : null, L = new Uint8Array(N * N); let cnt = 0;
  for (let i = 0; i < N * N; i++) if (tile[i] === 3 && !(M && M[i])) { L[i] = 1; cnt++; }
  if (!cnt) return;
  // 물가까지 거리(물 안쪽 / 땅 쪽)
  const dw = new Uint8Array(N * N).fill(9), q = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!L[i]) continue; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + ay) * N + x + ax; if (tile[j] !== 3) { dw[i] = 1; q.push(i); break; } } }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % N, y = (i / N) | 0; if (dw[i] >= 9) continue; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ax, yy = y + ay; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = yy * N + xx; if (L[j] && dw[j] > dw[i] + 1) { dw[j] = dw[i] + 1; q.push(j); } } }
  const wet = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (tile[i] === 3 || block[i]) continue;
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (L[(y + ay) * N + x + ax]) { wet.push([x + .5, y + .5, Math.abs(ax) + Math.abs(ay)]); break; } }
  const Q4 = 4, W = Math.ceil(N * 64 / Q4), H = Math.ceil(N * 32 / Q4), ox = N * HW;
  const mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; };
  const dia = (g, x, y, k) => { const X = ((x - y) * HW + ox) / Q4, Y = ((x + y) * HH) / Q4; g.moveTo(X, Y - HH * k / Q4); g.lineTo(X + HW * k / Q4, Y); g.lineTo(X, Y + HH * k / Q4); g.lineTo(X - HW * k / Q4, Y); g.closePath(); };
  const blur = (src, px) => { const o = mk(), g = o.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return o; };
  { const raw = mk(), g = raw.getContext('2d'); for (let b = 1; b <= 9; b++) { g.beginPath(); for (let i = 0; i < N * N; i++) if (L[i] && Math.min(dw[i], 9) === b) dia(g, i % N + .5, ((i / N) | 0) + .5, 1.15); g.fillStyle = `rgba(3,9,20,${Math.min(.9, .3 + b * .07)})`; g.fill(); } C6LG.cv = blur(raw, 5); }
  { const raw = mk(), g = raw.getContext('2d'); g.beginPath(); for (const [x, y, d] of wet) dia(g, x, y, d === 1 ? 1.25 : 1); g.fillStyle = 'rgba(8,12,20,.5)'; g.fill(); C6LG.wcv = blur(raw, 4); }
  { const raw = mk(), g = raw.getContext('2d'); g.beginPath(); for (let i = 0; i < N * N; i++) if (L[i]) dia(g, i % N + .5, ((i / N) | 0) + .5, 1.12); g.fillStyle = '#fff'; g.fill(); C6LG.fcv = blur(raw, 2);
    if (C6WV.fcv && C6WV.sea.length) C6WV.fcv.getContext('2d').drawImage(C6LG.fcv, 0, 0); }   // 바다가 있는 곳은 바다 물결 한 번에 같이 흐르게
  C6LG.ox = ox;
  // 물가선: 칸마다 물(1)/땅(0) 값을 꼭짓점에 모아 두 번 고르게 펴고, 0.5 높이 등고선을 따라간다 → 계단이 둥근 곡선이 된다
  const V = N + 1; let f = new Float32Array(V * V);
  const w = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? (tile[Math.max(0, Math.min(N - 1, y)) * N + Math.max(0, Math.min(N - 1, x))] === 3 ? 1 : 0) : tile[y * N + x] === 3 ? 1 : 0;
  for (let y = 0; y < V; y++) for (let x = 0; x < V; x++) f[y * V + x] = (w(x - 1, y - 1) + w(x, y - 1) + w(x - 1, y) + w(x, y)) / 4;
  for (let pass = 0; pass < 2; pass++) { const g = new Float32Array(V * V); for (let y = 0; y < V; y++) for (let x = 0; x < V; x++) { let s = 0, n = 0; for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < V && yy < V) { s += f[yy * V + xx]; n++; } g[y * V + x] = s / n; } f = g; }
  const F = (x, y) => { x = Math.max(0, Math.min(V - 1.001, x)); y = Math.max(0, Math.min(V - 1.001, y)); const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0, a = f[y0 * V + x0], b = f[y0 * V + x0 + 1], c = f[(y0 + 1) * V + x0], d = f[(y0 + 1) * V + x0 + 1]; return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v; };
  const isL = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); return i >= 0 && i < N * N && L[i]; };
  // 꼭짓점 (x,y)의 좌표 = 칸 경계 (x, y). 선분 끝점은 격자 변 위 → 변 번호로 이어 붙인다
  const segs = new Map(), add = (k1, p1, k2, p2) => { (segs.get(k1) || segs.set(k1, []).get(k1)).push([k2, p1, p2]); (segs.get(k2) || segs.set(k2, []).get(k2)).push([k1, p2, p1]); };
  const ip = (x0, y0, x1, y1) => { const a = f[y0 * V + x0] - .5, b = f[y1 * V + x1] - .5, t = a / (a - b); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; };
  const eid = (x0, y0, x1, y1) => x0 === x1 ? 'v' + x0 + ',' + Math.min(y0, y1) : 'h' + Math.min(x0, x1) + ',' + y0;
  for (let y = 0; y < V - 1; y++) for (let x = 0; x < V - 1; x++) {
    const c0 = f[y * V + x] > .5, c1 = f[y * V + x + 1] > .5, c2 = f[(y + 1) * V + x + 1] > .5, c3 = f[(y + 1) * V + x] > .5, code = c0 | c1 << 1 | c2 << 2 | c3 << 3; if (!code || code === 15) continue;
    const E = [[x, y, x + 1, y], [x + 1, y, x + 1, y + 1], [x, y + 1, x + 1, y + 1], [x, y, x, y + 1]], cr = [c0, c1, c2, c3], es = [];
    for (let k = 0; k < 4; k++) { const [a1, b1, a2, b2] = E[k], ca = k === 0 ? c0 : k === 1 ? c1 : k === 2 ? c3 : c0, cb = k === 0 ? c1 : k === 1 ? c2 : k === 2 ? c2 : c3; if (ca !== cb) es.push(k); }
    const pr = es.length === 2 ? [[es[0], es[1]]] : [[0, 3], [1, 2]];
    for (const [k1, k2] of pr) { const e1 = E[k1], e2 = E[k2]; add(eid(...e1), ip(...e1), eid(...e2), ip(...e2)); } }
  const used = new Set(), lines = [];
  const walk = (start) => { const pts = []; let k = start, prev = null; while (k && !used.has(k)) { used.add(k); const lst = segs.get(k); const nx = lst.find(e => e[0] !== prev && !used.has(e[0])) || lst.find(e => !used.has(e[0])); if (!pts.length) pts.push(lst[0][1]); if (!nx) break; pts.push(nx[2]); prev = k; k = nx[0]; } return pts; };
  for (const [k, l] of segs) if (l.length === 1 && !used.has(k)) lines.push({ p: walk(k), loop: false });
  for (const [k] of segs) if (!used.has(k)) lines.push({ p: walk(k), loop: true });
  for (const ln of lines) { let p = ln.p; if (p.length < 6) { ln.p = []; continue; }
    for (let it = 0; it < 2; it++) { const o = ln.loop ? [] : [p[0]]; const n = p.length; for (let i = 0; i < (ln.loop ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } if (!ln.loop) o.push(p[n - 1]); p = o; }
    // 고르게 다시 찍기(0.3칸 간격) + 물 쪽 방향(고른 값이 커지는 쪽) + 누적 길이
    const r = []; let acc = 0, need = 0; const seq = ln.loop ? p.concat([p[0]]) : p;
    for (let i = 0; i + 1 < seq.length; i++) { const [ax, ay] = seq[i], [bx, by] = seq[i + 1], d = Math.hypot(bx - ax, by - ay); while (need <= acc + d) { const t = d ? (need - acc) / d : 0; r.push([ax + (bx - ax) * t, ay + (by - ay) * t, need]); need += .3; } acc += d; }
    const out = []; for (const [x, y, s] of r) { const e = .35, gx = F(x + e, y) - F(x - e, y), gy = F(x, y + e) - F(x, y - e), gl = Math.hypot(gx, gy) || 1, nx = gx / gl, ny = gy / gl;
      const wx = x + nx * .9, wy = y + ny * .9; if (!isL(wx, wy) && !isL(x + nx * 1.6, y + ny * 1.6)) { out.push(null); continue; }   // 바다(큰 파도가 맡는 곳)나 맵 밖 쪽은 건너뜀
      out.push([x, y, s, nx, ny]); }
    // null 로 끊긴 토막마다 따로
    let cur = []; for (const o of out) { if (o) cur.push(o); else { if (cur.length > 6) C6LG.lines.push({ q: cur, loop: false }); cur = []; } } if (cur.length > 6) C6LG.lines.push({ q: cur, loop: ln.loop && cur.length === out.length }); }
  for (const ln of C6LG.lines) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of ln.q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } ln.bb = [x0, y0, x1, y1]; }
  C6LG.on = 1;
}
{ const lz = loadZone; loadZone = function () { const r = lz.apply(this, arguments); try { c6LagoonIndex(); } catch (e) { console.warn('c6 lagoon', e); C6LG.on = 0; } return r; }; }
// 바닥: 깊이 따라 짙어지는 물빛 · 물결 · 젖은 모래 띠(물이 들고 날 때 넓어졌다 좁아짐)
C6LAY({ gd: (c) => { if (!C6LG.on || !c6On()) return; const t = time, ox = C6LG.ox, W = N * 64, H = N * 32, sw = (Math.sin(t * .8 + 1) + 1) / 2;
    if (C6LG.cv) c.drawImage(C6LG.cv, camOX - ox, camOY, W, H);
    if (!C6WV.sea.length) c6WaterTex(c, C6LG, C6LG.fcv, ox, t);
    if (C6LG.wcv) { c.globalAlpha = .5 + .3 * sw; c.drawImage(C6LG.wcv, camOX - ox, camOY, W, H); c.globalAlpha = 1; } } });
// 물가를 따라 찰랑이는 거품: 앞자락(빽빽한 거품)이 모래 쪽, 뒤로 성긴 거품 레이스가 물 위로 풀려 나간다 — 항구 안쪽이라 부서지는 파도 없이 잔잔하게 들고 난다
// 2026-12-22 최적화: 물가선 점(0.3칸 간격)마다 그림을 한 번씩 그려 한 화면에 5천 번 가까이 그렸다 → 화면 밖 토막은 건너뛰고, 두 점씩 묶어 그린다
function c6FoamBandN(c, tex, pts, thick, alpha, keep, flipLand) { const W = tex.width, H = tex.height, M = 70, XR = VW + M, YR = VH + M;
  for (let i = 0; i + 1 < pts.length; i += 2) { const j = Math.min(pts.length - 1, i + 2), [ax, ay, aa, u0, vx, vy] = pts[i], [bx, by, , u1] = pts[j], L = Math.hypot(bx - ax, by - ay);
    if ((ax < -M && bx < -M) || (ax > XR && bx > XR) || (ay < -M && by < -M) || (ay > YR && by > YR)) continue;
    if (L < .5 || L > 60 || aa <= .01) continue;
    const ang = Math.atan2(by - ay, bx - ax), nyx = -Math.sin(ang), nyy = Math.cos(ang), flip = (nyx * vx + nyy * vy) < 0 ? -1 : 1, u = ((u0 % W) + W) % W, uw = Math.max(2, Math.min(W - u, Math.abs(u1 - u0) || 2));
    if (keep) c.setTransform(...keep); else c.setTransform(1, 0, 0, 1, 0, 0); c.translate(ax, ay); c.rotate(ang); c.scale(1, flip * (flipLand ? -1 : 1)); c.globalAlpha = alpha * aa; c.drawImage(tex, u, 0, uw, H, -.5, -thick * .14, L + 1.2, thick); }
  if (keep) c.setTransform(...keep); else c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
C6POST.push((c) => { if (!C6LG.on || !c6On() || !C6LG.lines.length) return; const t = time, FT = c6FoamTex(), m = c.getTransform ? c.getTransform() : null, keep = m ? [m.a, m.b, m.c, m.d, m.e, m.f] : null;
  const vr = Math.ceil((VW / HW + VH / HH) / 2) + 3, tx0 = P.x - vr, tx1 = P.x + vr, ty0 = P.y - vr, ty1 = P.y + vr;
  c.save();
  for (const ln of C6LG.lines) { const [x0, y0, x1, y1] = ln.bb; if (x1 < tx0 || x0 > tx1 || y1 < ty0 || y0 > ty1) continue;
    const n = ln.q.length, E = ln.loop ? 0 : Math.min(8, n / 2), A = [], B = [], C = [];
    for (let i = 0; i < n; i++) { const [x, y, s, nx, ny] = ln.q[i], tap = E ? Math.min(1, i / E, (n - 1 - i) / E) ** .8 : 1;
      const lap = .5 + .5 * Math.sin(t * .85 - s * .19), o = -.22 * lap + .05,   // 물이 들 때 모래 쪽으로 조금 올라왔다가 빠진다
        br = .55 + .45 * Math.sin(s * .71 + t * .37) * Math.sin(s * .23 - t * .29), a = tap * Math.max(0, br);
      const sx = (nx - ny) * HW, sy = (nx + ny) * HH;   // 물 쪽 방향(화면)
      const fx = x + nx * o, fy = y + ny * o, X = isoX(fx, fy), Y = isoY(fx, fy);
      A.push([X, Y, a * (.55 + .45 * lap), s * 42, sx, sy]);
      const lx = x + nx * (o + .25 + .35 * (1 - lap)), ly = y + ny * (o + .25 + .35 * (1 - lap)); B.push([isoX(lx, ly), isoY(lx, ly), tap * (.25 + .5 * (1 - lap)) * (.6 + .4 * br), s * 42 + t * 5, sx, sy]);
      const wx = x - nx * (.12 + .1 * lap), wy = y - ny * (.12 + .1 * lap); C.push([isoX(wx, wy), isoY(wx, wy), tap * (.35 + .4 * lap), 0, sx, sy]); }
    // 물이 핥고 간 자리: 모래 위 얇은 물막(반투명) 테두리
    c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); C.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.strokeStyle = `rgba(150,170,195,${.07 + .05 * Math.sin(t * .85)})`; c.lineWidth = 5; c.stroke();
    c6FoamBandN(c, FT.lace, B, 20, .42, keep);
    c6FoamBandN(c, FT.froth, A, 13, .8, keep); }
  c.restore(); });

const C6_MAN = __C6MAN__;
Object.assign(SK_SPR, { gd6: 1, tk6: 1, sd6: 1, hd6: 1, pl6: 1, cb6: 1, dr6: 1, sn6: 1, gl6: 1, be6: 1, bc6: 1, bh6: 1, bl6: 1, bw6: 1, bx6: 1 });
setTimeout(() => { Object.assign(A8_MAN, C6_MAN); for (const k in C6_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d || !C6_MAN['mon_' + spr + '_move_SE']) return; d.spr = spr; delete d.tint; delete d.tintA; Object.assign(d, o); };
  look('c6guard', 'gd6', { scale: 1.4, h: 124, r: .56, range: 2.2, standA: 'move', standF: 0 });   // 가문 파수병 · 등선 창 (자루 가운데를 쥐고 찌른다)
  look('c6taker', 'tk6', { scale: 1.4, h: 120, r: .55, pcol: '#ff8a3a' });                     // 불씨 징수원 · 자루에서 불덩이를 꺼내 던진다
  look('c6shade', 'sd6', { scale: 1.4, h: 128, r: .56, tint: '#07050f', tintA: .45, standA: 'move', standF: 0 });  // 그림자 병사 · 검은 사브르
  look('c6hound', 'hd6', { scale: 1.3, h: 76, r: .62, tint: '#07050f', tintA: .35 });   // 그림자 사냥개
  look('c6pale', 'pl6', { scale: 1.4, h: 114, r: .52 });   // 시트 자체를 빛바랜 잿빛으로 구움   // 빛바랜 사람 · 맨손
  look('c6crab', 'cb6', { scale: 1.3, h: 60, r: .58 });                       // 소금 게
  look('c6drown', 'dr6', { scale: 1.4, h: 122, r: .56, range: 2.1 });         // 난파선 익사자 · 녹슨 갈고리
  look('c6snake', 'sn6', { scale: 1.4, h: 60, r: .55 });                       // 갯바위 바다뱀
  look('c6gull', 'gl6', { scale: 1.3, h: 92, r: .5, flyer: true });          // 밤 갈매기 · 떠서 날고 내리꽂는다
  // 2026-12-20 6장 보스 전용 몸 (손가락까지 리깅, 무기는 따로 만들어 손잡이를 쥐게 맞춤). 서 있을 때는 걷기 첫 칸
  look('c6esh', 'be6', { scale: 1.75, h: 176, r: .95, standA: 'move' });       // 불의 파수대장 에쉬 · 불쏘시개 창 (찌르기 / 휘둘러 쓸기)
  look('c6capt', 'bc6', { scale: 1.75, h: 176, r: 1, standA: 'move' });        // 난파선의 그림자 선장 · 닻 (내려찍기 / 비껴 치기)
  look('c6hunt', 'bh6', { scale: 1.7, h: 170, r: 1, standA: 'move' });         // 소금 광산의 그림자 사냥꾼 · 갈고리 (베기 / 던지기)
  look('c6legion', 'bl6', { scale: 1.8, h: 180, r: 1, standA: 'move', tint: '#06040e', tintA: .55 });   // 그림자 군단장 · 그림자 대검 — 은빛 갑옷을 그림자빛으로 눌러 칠함
  look('c6warden', 'bw6', { scale: 1.8, h: 180, r: 1, standA: 'move' });       // 등대 수문장 · 미늘창 (휩쓸기 / 내려찍기)
  look('meshar', 'bx6', { scale: 1.7, h: 164, r: 1.05, standA: 'move' });      // 메샤르 · 남보라 돌 지팡이 (내밀기 / 치켜들기)
})();
// 메샤르 몸에서 피어오르는 연기 (선장 연기는 2026-12-20 규디 요청으로 뺌) — 3D 모델에 연기를 넣으면 덩어리가 되므로 게임 안에서 그린다.
// 입자는 세계 좌표에 두어 화면이 움직여도 제자리에서 흩어지고, 발치 연기는 몸 뒤(먼저), 피어오르는 자락은 몸 앞(나중)에 그린다.
const C6SMK = {
  meshar: { col: ['96,88,140', '118,110,160', '142,136,182', '168,162,200'], rate: 30, a: .95, w: 28, hi: [.05, .55] } // 남보라 돌의 그을음
};
{ const dm = drawMonster;
  const smk = (c, m, gnd) => { const L = m._smk; if (!L || !L.length || typeof spTex !== 'function') return; const T = time;
    for (const p of L) { if (!!p.g !== gnd) continue; const k = (T - p.t0) / p.life; if (k < 0 || k >= 1) continue;
      const ease = 1 - Math.pow(1 - k, 1.6), X = isoX(p.x, p.y) + (p.ox || 0) + p.dx * ease + Math.sin(T * 1.3 + p.ph) * 4 * k, Y = isoY(p.x, p.y) - p.h - p.rise * ease,
        S = p.s * (1 + (p.grow - 1) * ease), al = Math.min(1, p.a * 1.3 * Math.min(1, k / .18) * Math.pow(1 - k, 1.1));
      if (al < .01) continue; c.save(); c.globalAlpha = al; c.translate(X, Y); c.rotate(p.rot + p.vr * k); if (p.sq) c.scale(1, p.sq);
      const tx = spTex('smoke', p.col, p.vv); c.drawImage(tx, -S / 2, -S / 2, S, S); if (al > .5) { c.globalAlpha = al - .5; c.drawImage(tx, -S * .4, -S * .4, S * .8, S * .8); } c.restore(); } };
  drawMonster = function (c, m) {
    const S = m && C6SMK[m.type];
    if (S) { const T = time, L = m._smk || (m._smk = []);
      if (m.alive) { const dt = Math.max(0, Math.min(.1, T - (m._smkT == null ? T : m._smkT))); m._smkA = (m._smkA || 0) + dt * S.rate * (OPT.fxLow ? .45 : 1);
        const H = (m.def && m.def.h) || 170;
        while (m._smkA >= 1) { m._smkA--; const col = S.col[(rnd() * S.col.length) | 0], a = rnd() * TAU;
          if (rnd() < .42) L.push({ g: 1, x: m.x + Math.cos(a) * .35, y: m.y + Math.sin(a) * .35, h: 2, dx: Math.cos(a) * 26, rise: 4 + rnd() * 6, s: 30 + rnd() * 22, grow: 2.3, sq: .55, life: 1.6 + rnd() * .9, a: S.a * .85, col, vv: (rnd() * 3) | 0, rot: rnd() * TAU, vr: (rnd() - .5) * .8, ph: rnd() * 9, t0: T });   // 발치를 기는 연기
          else { const hy = H * (S.hi[0] + rnd() * (S.hi[1] - S.hi[0])), sd = (rnd() - .5) * S.w * 1.2;
            L.push({ g: 0, x: m.x, y: m.y, h: hy, dx: sd * .7 + (rnd() - .5) * 22, rise: 34 + rnd() * 40, s: 16 + rnd() * 16, grow: 2.8, life: 1.3 + rnd() * .8, a: S.a * .7, col, vv: (rnd() * 3) | 0, rot: rnd() * TAU, vr: (rnd() - .5) * 1.2, ph: rnd() * 9, t0: T, ox: sd });   // 몸에서 피어올라 흩어지는 자락
          } } }
      m._smkT = T; for (let i = L.length - 1; i >= 0; i--) if (T - L[i].t0 > L[i].life) L.splice(i, 1); if (L.length > 90) L.splice(0, L.length - 90);
      smk(c, m, true); }
    const r = dm.apply(this, arguments);
    if (S) smk(c, m, false);
    return r; }; }

/* ===== 2026-12-20 6장 컷신 3개 (음성: 사라·메샤르·엘리후 각 3줄) =====
   ① 네르 도착 — 별도 달도 없는 밤, 횃불을 든 사람들, 파수병들이 횃불을 거두어 감 (사라와 처음 말할 때)
   ② 남보라 빛이 켜지는 밤 — 메샤르가 돌을 들자 광장 횃대가 하나씩 남보라로 (2막 처음 메샤르와 말할 때)
   ③ 별이 돌아온 밤 — 엘리후 언덕, 하늘에 별이 하나씩 돋고 달이 뜨며 마을이 밝아짐 (정화 뒤 엘리후와 말할 때)
   장면은 한 번씩만(Q.cs6a · cs6b · cs6c), 건너뛰어도 뒤의 대화는 그대로 이어진다. */
const C6CS = { on: 0, sky: 0, n: 0, moon: 0, stars: null };
setTimeout(() => { try { Object.assign(CS_KEYS, { c6a: ['c6cs_sara1', 'c6cs_sara2', 'c6cs_sara3'], c6b: ['c6cs_mes1', 'c6cs_mes2', 'c6cs_mes3'], c6c: ['c6cs_eli1', 'c6cs_eli2', 'c6cs_eli3'] }); } catch (_) { } }, 0);
function csC6A(done) {
  const guards = []; C6CS.on = 1;
  csRun('c6a', async () => {
    P.x = 63; P.y = 68.6; csLockPlayer(60.6, 66.4); csCamTo(64, 57, .01); await csWait(.3);
    csCap('', '(별도 달도 없는 밤. 네르 사람들은 저마다 횃불을 높이 들고 서 있다.)'); csCamTo(63, 64, 3.4); await csWait(3.6);
    csCamTo(61.6, 67, 1.1); await csWait(1.1);
    csSay(null, '등잔 장수 사라', '가디언님이세요? 여기선 불이 곧 목숨이에요.', 7.6, 'c6cs_sara1'); await csWait(3.9); csCap('등잔 장수 사라', '석 달째 하늘에 별도, 달도 뜨지 않거든요.'); await csWait(4);
    csSay(null, '등잔 장수 사라', '다들 제 손으로 불을 밝히며 버티고 있어요. 그런데… 저기 보세요.', 5, 'c6cs_sara2'); await csWait(5.2);
    for (let [x, y, tx, ty] of [[55, 57.5, 73, 60.5], [55.8, 59.2, 73.8, 62.2]]) { try { if (!canStand(x, y, false)) { const o = nearestOpen(x, y, false); if (o) { x = o[0] + .5; y = o[1] + .5; } } const m = spawnMonster('c6guard', x, y, 61); if (!monsters.includes(m)) monsters.push(m); m.aggro = false; const a = csMon(m); csWalk(a, [[tx, ty]], 1.15); guards.push(m); } catch (_) { } }
    csCamTo(62, 59.5, 1.3); csCap('', '(가문 파수병들이 집집마다 문을 두드리며 횃불을 거두어 간다.)'); await csWait(4.8);
    csCamTo(61.6, 66.4, 1.1); await csWait(1);
    csSay(null, '등잔 장수 사라', '불의 파수대장 집안 사람들이에요.', 6.4, 'c6cs_sara3'); await csWait(2.6); csCap('등잔 장수 사라', '불이 많아야 가문이 큰다며, 불씨도 사람도 끌고 가요.'); await csWait(4.1);
    csCap('', '');
  }, () => { for (const m of guards) { const i = monsters.indexOf(m); if (i >= 0) monsters.splice(i, 1); } C6CS.on = 0; Q.cs6a = 1; persist(); if (done) Promise.resolve().then(done); });
}
function csC6B(done) {
  C6CS.on = 1;
  csRun('c6b', async () => {
    P.x = 64.6; P.y = 63.4; csLockPlayer(66.4, 60.4); csCamTo(65.4, 61, 1.2); await csWait(1.3);
    csCap('', '(광장. 나눠 준 불씨들이 하나둘 사그라든다. 메샤르가 쥐고 있던 손을 편다.)'); await csWait(3.4);
    csSay(null, '메샤르', '보세요. 이 돌은 기름도, 장작도 필요 없어요.', 5.3, 'c6cs_mes1'); await csWait(5.5);
    Q.c6ind = 1; c6BrazSetup(); for (const b of C6.braz) b.on = 0; flash(.25, '110,108,255');
    csCamTo(64, 58.5, 1.2); await csWait(1.2);
    for (const b of C6.braz) { b.on = 1; flash(.14, '110,108,255'); try { csMistAt(b.x, b.y, 8, '120,110,220'); } catch (_) { } await csWait(.75); }
    csCap('', '(광장의 횃대들이 하나씩 남보라 불꽃으로 바뀐다. 사람들이 숨을 죽인다.)'); await csWait(2.8);
    csCamTo(65.4, 61, 1); csSay(null, '메샤르', '꺼지지 않는 빛이에요. 모두에게 똑같이, 영원히.', 4.8, 'c6cs_mes2'); await csWait(5);
    shake(3); csCap('', '(누군가 환호하고, 이내 광장 전체가 들썩인다.)'); await csWait(2.6);
    csSay(null, '메샤르', '이제 가문도 필요 없어요. 이 빛 아래, 우리는 하나예요!', 3.9, 'c6cs_mes3'); await csWait(4.2);
    csCap('', '');
  }, () => { Q.c6ind = 1; try { c6BrazSetup(); } catch (_) { } C6CS.on = 0; Q.cs6b = 1; persist(); if (done) Promise.resolve().then(done); });
}
function csC6C(done) {
  const base = C6DARK.c6town; C6CS.on = 1;
  csRun('c6c', async () => {
    P.x = 96; P.y = 44.8; csLockPlayer(97.4, 42.4); csCamTo(96.8, 43.6, 1.2); await csWait(1.3);
    for (let k = 1; k <= 30; k++) { C6CS.sky = k / 30; await csWait(.05); }
    csSay(null, '별을 기억하는 노인 엘리후', '보게, 가디언. 별이 돌아왔네. 하나, 또 하나…', 6.4, 'c6cs_eli1');
    for (let i = 1; i <= 64; i++) { C6CS.n = i; await csWait(.1); }
    csCap('', '(검은 하늘에 별이 하나씩 돋더니, 바다 위로 둥근 달이 떠오른다.)');
    for (let k = 1; k <= 40; k++) { C6CS.moon = k / 40; C6CS.n = 64 + k; C6DARK.c6town = base * (1 - .55 * k / 40); await csWait(.08); }
    csSay(null, '별을 기억하는 노인 엘리후', '저 달은 오늘도 제 빛이 하나도 없어.', 6.9, 'c6cs_eli2'); await csWait(3.8); csCap('별을 기억하는 노인 엘리후', '해를 받아 비추고 있지.'); await csWait(3.4);
    csSay(null, '별을 기억하는 노인 엘리후', '위에서 오는 빛은 누가 나눠 주지 않아도,', 5.2, 'c6cs_eli3'); await csWait(2.6); csCap('별을 기억하는 노인 엘리후', '모두에게 똑같이 온다네.'); await csWait(2.9);
    csCap('', '(사람들이 광장에 횃불을 꽂아 두고, 말없이 하늘을 올려다본다.)'); await csWait(3.2);
    for (let k = 30; k >= 0; k--) { C6CS.sky = k / 30; await csWait(.04); } csCap('', '');
  }, () => { C6CS.sky = 0; C6CS.n = 0; C6CS.moon = 0; C6DARK.c6town = base; C6CS.on = 0; Q.cs6c = 1; persist(); if (done) Promise.resolve().then(done); });
}
// ③의 하늘: 화면 위쪽에 밤하늘 띠, 하나씩 돋는 별(반짝임), 바다 위로 떠오르는 달
C6POST.push((c) => { const k = C6CS.sky; if (!k) return; const H = VH * .44, t = time;
  if (!C6CS.stars) { const R = mulberry32(6262); C6CS.stars = []; for (let i = 0; i < 110; i++) C6CS.stars.push([R(), Math.pow(R(), 1.3) * .88, .6 + R() * 1.6, R() * 9, R() < .12]); }
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(5,9,26,${.94 * k})`); g.addColorStop(.65, `rgba(9,15,38,${.66 * k})`); g.addColorStop(1, 'rgba(9,15,38,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, H);
  c.save(); c.globalCompositeOperation = 'lighter';
  const n = Math.min(C6CS.stars.length, C6CS.n);
  for (let i = 0; i < n; i++) { const [sx, sy, r, ph, big] = C6CS.stars[i], X = sx * VW, Y = sy * H, tw = .65 + .35 * Math.sin(t * (1.5 + ph * .3) + ph), a = k * tw * Math.min(1, (C6CS.n - i) / 6);
    const gr = c.createRadialGradient(X, Y, 0, X, Y, r * (big ? 7 : 4)); gr.addColorStop(0, `rgba(235,240,255,${a})`); gr.addColorStop(.25, `rgba(190,205,255,${a * .5})`); gr.addColorStop(1, 'rgba(150,170,255,0)'); c.fillStyle = gr; c.fillRect(X - r * 7, Y - r * 7, r * 14, r * 14);
    if (big) { c.strokeStyle = `rgba(230,236,255,${a * .5})`; c.lineWidth = .8; c.beginPath(); c.moveTo(X - r * 6, Y); c.lineTo(X + r * 6, Y); c.moveTo(X, Y - r * 6); c.lineTo(X, Y + r * 6); c.stroke(); } }
  const m = C6CS.moon; if (m) { const MX = VW * .76, MY = H * (1.02 - .68 * m), MR = Math.min(VW, VH) * .045;
    const halo = c.createRadialGradient(MX, MY, MR * .8, MX, MY, MR * 5); halo.addColorStop(0, `rgba(225,232,255,${.35 * m * k})`); halo.addColorStop(1, 'rgba(180,195,255,0)'); c.fillStyle = halo; c.fillRect(MX - MR * 5, MY - MR * 5, MR * 10, MR * 10);
    c.globalCompositeOperation = 'source-over'; const disc = c.createRadialGradient(MX - MR * .3, MY - MR * .3, MR * .1, MX, MY, MR); disc.addColorStop(0, `rgba(250,250,240,${m * k})`); disc.addColorStop(1, `rgba(214,218,226,${m * k})`); c.fillStyle = disc; c.beginPath(); c.arc(MX, MY, MR, 0, TAU); c.fill();
    c.fillStyle = `rgba(170,176,190,${.35 * m * k})`; for (const [dx, dy, rr] of [[-.3, -.15, .22], [.25, .2, .16], [.05, -.38, .1], [-.1, .35, .12]]) { c.beginPath(); c.arc(MX + dx * MR, MY + dy * MR, rr * MR, 0, TAU); c.fill(); } }
  c.restore(); });
{ const sd = storyDialog; storyDialog = function (s, who) {
    try { if (s && s.t === 'talk' && s.zone === C6_TOWN && typeof csRun === 'function') {
        if (C6CS.on) return;
        if (!CS.on) {
          if (s.npc === 'c6sara' && Q.stage === 21 && /만나기/.test(s.title) && !Q.cs6a) { csC6A(() => sd.call(this, s, who)); return; }
          if (s.npc === 'c6meshar' && Q.stage === 22 && !Q.cs6b) { csC6B(() => sd.call(this, s, who)); return; }
          if (s.npc === 'c6elihu' && Q.stage === 24 && !Q.cs6c) { csC6C(() => sd.call(this, s, who)); return; } } } } catch (_) { }
    return sd.apply(this, arguments); }; }

/* 대륙 지도 (2026-12-20): 5장·6장 지역 그림이 없어 지도에 지형 없이 이름만 떠 있던 것 — 4장처럼 지역마다 지도 그림 파일(art/wm_<지역>.webp)을 두고 불러 쓴다 */
{ const M = {"c5ridge":{"spots":[[64,54,"하늘 기사단 옛 초소"],[36,30,"꺾인 깃발"]],"boss":null},"c5stair":{"spots":[[64,30,"탑 문"],[64,80,"구름 속 돌계단"]],"boss":null},"c5fall":{"spots":[[64,54,"떨어진 탑돌 무더기"]],"boss":null},"c5d4":{"spots":[[64,60,"탑 3층 · 쓰러진 일꾼의 자리"]],"boss":null},"c5d5":{"spots":[[64,60,"구름 바로 아래 난간"]],"boss":[64,58]},"c5ash":{"spots":[[64,64,"잠든 사람들의 담요"],[30,116,"깊은 잠의 동굴 입구"]],"boss":null},"c5town":{"spots":[[64,60,"탑 아래 광장"],[64,22,"구름으로 오르는 탑"],[32,82,"짐꾼들의 쉼터"],[98,82,"돌 쌓는 마당"]],"boss":null},"c5site":{"spots":[[64,64,"돌 수레 마당"],[30,36,"큰 도르래"]],"boss":null},"c5d3":{"spots":[[64,62,"기사단장의 관"]],"boss":null},"c5d0":{"spots":[[64,64,"물이 떨어지는 굴"]],"boss":null},"c5mist":{"spots":[[64,50,"무너진 첫 번째 탑 터"],[34,92,"안개 낀 여울"]],"boss":null},"c5rope":{"spots":[[60,64,"밧줄 다리 기둥"],[96,30,"까마귀 둥지 바위"]],"boss":null},"c5quarry":{"spots":[[64,50,"돌 깨는 절벽"],[96,92,"돌 깨는 자리"]],"boss":null},"c5d1":{"spots":[[64,64,"옮겨진 잠든 사람들"]],"boss":null},"c5d2":{"spots":[[64,62,"무너진 기초석"]],"boss":null},"c6d4":{"spots":[[64,76,"나선 계단참"]],"boss":null},"c6d2":{"spots":[[64,76,"무너진 갱도 끝"]],"boss":null},"c6marsh":{"spots":[[70,76,"소금 더미 사이"],[12,40,"소금 광산 입구"]],"boss":null},"c6pass":{"spots":[[64,60,"끌려가던 사람들의 자리"],[96,64,"고개 검문소"]],"boss":null},"c6hill":{"spots":[[64,54,"불씨를 거두는 파수대"],[30,16,"불 창고 입구"]],"boss":null},"c6d5":{"spots":[[64,68,"남보라 등불 앞"]],"boss":[64,56]},"c6d1":{"spots":[[64,64,"조수 웅덩이"]],"boss":null},"c6shore":{"spots":[[56,92,"그림자가 고인 물가"],[20,64,"등대로 가는 해안길"]],"boss":null},"c6town":{"spots":[[64,60,"불을 나누던 광장"],[30,84,"나무 부두"],[92,80,"등잔 가게 골목"],[98,40,"별을 기억하는 언덕"]],"boss":null},"c6pine":{"spots":[[40,60,"바다가 내려다보이는 바위"],[84,36,"버려진 횃불 자리"]],"boss":null},"c6d3":{"spots":[[64,62,"그림자 감옥"]],"boss":null},"c6d0":{"spots":[[64,70,"거둔 불씨 항아리들"]],"boss":null},"c6wreck":{"spots":[[36,40,"모래에 박힌 배 밑창"]],"boss":null},"c6cape":{"spots":[[40,70,"파도 치는 바위 끝"],[64,112,"해식 동굴 입구"]],"boss":null},"c6sand":{"spots":[[50,84,"안개 낀 모래톱 끝"],[88,44,"그물 말리던 자리"]],"boss":null}};
  if (typeof WM_THUMB !== 'undefined') for (const id in M) if (!WM_THUMB[id]) WM_THUMB[id] = { img: 'art/wm_' + id + '.webp', meta: M[id] }; }

/* 대륙 지도 칸 다시 놓기 (2026-12-20 규디 요청)
   · 장과 장 사이 빈 띠를 없애고 칸을 붙임: 5장을 4장 바로 위(북쪽)에, 6장을 5장 바로 서쪽에.
   · 6장 바닷가가 대륙의 실제 바닷가와 맞게: 6장 지역들의 바다 쪽(서쪽·남쪽) 너머는 대륙 밖 바다.
   · 지하 던전은 한데 몰아 두지 않고, 들어가는 지역 바로 옆 칸에 (해식 동굴·그림자 굴·등대는 바닷가 바위 쪽에).
   · 7장(생명나무) 땅은 5·6장 북쪽 띠로. 지도 그림 위치만 바뀌고 게임 안 길은 그대로다. */
try {
  Object.assign(WORLD.zones, {
    c4exile: [12, 10], c4hill: [13, 10], c4court: [14, 10], c4road: [12, 11], c4town: [13, 11], c4lake: [14, 11], c4silent: [12, 12], c4wheat: [13, 12], c4quarry: [14, 12],
    c4d6: [15, 10], c4d5: [15, 11], c4d2: [15, 12], c4d3: [16, 12], c4d1: [13, 13], c4d4: [12, 9],
    c5ridge: [12, 6], c5stair: [13, 6], c5fall: [14, 6], c5ash: [12, 7], c5town: [13, 7], c5site: [14, 7], c5mist: [12, 8], c5rope: [13, 8], c5quarry: [14, 8],
    c5d0: [13, 9], c5d1: [12, 5], c5d2: [12, 4], c5d3: [15, 7], c5d4: [13, 5], c5d5: [13, 4],
    c6marsh: [9, 6], c6pass: [10, 6], c6hill: [11, 6], c6shore: [9, 7], c6town: [10, 7], c6pine: [11, 7], c6wreck: [9, 8], c6cape: [10, 8], c6sand: [11, 8],
    c6d0: [11, 5], c6d2: [9, 5], c6d4: [8, 7], c6d5: [8, 6], c6d3: [8, 8], c6d1: [10, 9] });
  const B = n => WORLD.chapters.find(c => c.n === n);
  B(4).block = [12, 9, 6, 9]; B(5).block = [12, 3, 6, 6]; B(6).block = [9, 3, 3, 6]; B(7).block = [9, 0, 9, 3];
  // 6장 바다: 서쪽(그림자 해안·난파선 해변 너머)과 남쪽(난파선 해변·갯바위 곶·물안개 모래톱 너머). 등대·해식 동굴·그림자 굴 칸은 바다 위 바위로 남는다
  WORLD.sea = []; for (let y = 2; y <= 9; y++) for (let x = 4; x <= 8; x++) WORLD.sea.push([x, y]); for (const x of [9, 10, 11]) WORLD.sea.push([x, 9]);
  if (typeof WM !== 'undefined') WM.land = null;
} catch (_) { }
