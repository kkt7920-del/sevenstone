/* ===== 4장 · 빛의 우상 (2026-12-16) ==========================================================================
   3장 사냥꾼의 숲 동쪽 끝 → 순례자의 길 → 고원 신전 도시 바못. 마을 1 · 필드 8 · 지하 6 (대륙 지도 가로 13~17, 세로 7~9).
     [13,7] 추방자의 협곡   [14,7] 봉화 언덕   [15,7] 대신전 앞뜰   [16,7] 대신전 지하 성소(지하·최종)  [17,7] 버려진 옛 성소(지하)
     [13,8] 순례자의 길     [14,8] 바못(마을)   [15,8] 거울 호수     [16,8] 반사의 미궁(지하)            [17,8] 심판의 감옥(지하)
     [13,9] 침묵의 마을     [14,9] 황금 밀밭   [15,9] 백석 채석장   [16,9] 우상 공방(지하)              [17,9] 지하 기도처(지하)
   이야기: 3장 끝에 회색 망토를 따라 떠난 아벨이 지친 고원 도시를 살리고, 그 감사가 숭배가 되자 스스로 '대언자 헬렐'이 된다.
   아벨의 일지 7장을 모으며 그가 타락해 가는 과정을 보고, 대신전 지하 성소에서 황금 우상과 하나 된 그를 막는다. 그는 마지막 말을 남기고 죽는다.
   몬스터·사람들의 4장 전용 3D 그림이 나오기 전까지는 3장 그림을 빌려 쓴다(임시). */
const C4_TOWN = 'c4town';
try { const b4 = WORLD.chapters.find(c => c.n === 4); b4.name = '4장 · 빛의 우상'; } catch (_) { }
Object.assign(C1_GATES.c3forest, { E: [125.4, 64, 'c4road', 'T'] });
Object.assign(C1_GATES, {
  c4road: { T: [W_, 64, 'c3forest', 'E'], E: [E_, 64, 'c4town', 'T'], N: [64, W_, 'c4exile', 'S'], S: [64, E_, 'c4silent', 'T'] },
  c4town: { T: [W_, 64, 'c4road', 'E'], E: [E_, 64, 'c4lake', 'T'], N: [64, W_, 'c4hill', 'T'], S: [64, E_, 'c4wheat', 'T'] },
  c4silent: { T: [64, W_, 'c4road', 'S'], E: [E_, 64, 'c4wheat', 'W'] },
  c4wheat: { T: [64, W_, 'c4town', 'S'], W: [W_, 64, 'c4silent', 'E'], E: [E_, 64, 'c4quarry', 'T'], A: [100, E_, 'c4d1', 'T'] },
  c4quarry: { T: [W_, 64, 'c4wheat', 'E'], N: [64, W_, 'c4lake', 'S'], E: [E_, 64, 'c4d2', 'T'] },
  c4lake: { T: [W_, 64, 'c4town', 'E'], N: [64, W_, 'c4court', 'S'], S: [64, E_, 'c4quarry', 'N'], E: [E_, 64, 'c4d5', 'T'] },
  c4exile: { S: [64, E_, 'c4road', 'N'], E: [E_, 64, 'c4hill', 'W'], A: [64, W_, 'c4d4', 'T'] },
  c4hill: { T: [64, E_, 'c4town', 'N'], W: [W_, 64, 'c4exile', 'E'], E: [E_, 64, 'c4court', 'T'], A: [100, W_, 'c4d5', 'E'] },
  c4court: { T: [W_, 64, 'c4hill', 'E'], S: [64, E_, 'c4lake', 'N'], E: [E_, 64, 'c4d6', 'T'] },
  c4d1: { T: [64, W_, 'c4wheat', 'A'] },
  c4d2: { T: [W_, 64, 'c4quarry', 'E'], E: [E_, 64, 'c4d3', 'T'] },
  c4d3: { T: [W_, 64, 'c4d2', 'E'] },
  c4d4: { T: [64, E_, 'c4exile', 'A'] },
  c4d5: { T: [W_, 64, 'c4lake', 'E'], E: [64, W_, 'c4hill', 'A'] },
  c4d6: { T: [W_, 64, 'c4court', 'E'] }
});
const C4_IDS = ['c4town', 'c4road', 'c4silent', 'c4wheat', 'c4quarry', 'c4lake', 'c4exile', 'c4hill', 'c4court', 'c4d1', 'c4d2', 'c4d3', 'c4d4', 'c4d5', 'c4d6'];
for (const k of C4_IDS) C1_SIZE[k] = 128;

// ground: bright highland (pale grass, white limestone paths, gold wheat), dim caves
const C4_HIGH = { 0: 'tex_g_grass', 1: 'tex_d_path', 4: 'tex_crag', 9: 'tex_g_path' };
const C4_STONE = { 0: 'tex_g_path', 1: 'tex_d_path', 4: 'tex_crag', 9: 'tex_g_dirt' };
const C4_CITY = { 0: 'tex_pave', 1: 'tex_g_cobble', 4: 'tex_crag', 9: 'tex_cobble' };
const C4_CTINT = { 0: '#5c5448', 1: '#504838', 9: '#484034', 4: '#100c08', 3: '#2a3a30' };

/* ---------- 몬스터 10종 · 보스 6 (임시 몸은 3장 3D 그림) ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], o); };
  const B = MT.c3mob ? 'c3mob' : 'raider';
  mk('c4pilg', B, { name: '광신 순례자' });
  mk('c4blind', MT.c3pick ? 'c3pick' : 'raider', { name: '눈먼 신도', spd: 1.1 });
  mk('c4guard', MT.c3glad ? 'c3glad' : 'raider', { name: '신전 경비병', range: 2 });
  mk('c4exec', MT.c3glad2 ? 'c3glad2' : 'raider', { name: '심판 집행자' });
  mk('c4priest', MT.c3xbow ? 'c3xbow' : 'raider', { name: '빛의 사제', ranged: true, range: 6, cd: 1.6, pcol: '#ffe9a0' });
  mk('c4tax', MT.c3whip ? 'c3whip' : 'raider', { name: '공물 징수원' });
  mk('c4statue', MT.c3axe ? 'c3axe' : 'raider', { name: '금박 석상', spd: .9, armor: .3 });
  mk('c4eagle', MT.c3hyena ? 'c3hyena' : 'wolf1', { name: '고원 독수리', spd: 2.6 });
  mk('c4goat', MT.c3hyena ? 'c3hyena' : 'wolf1', { name: '고원 산양' });
  mk('c4wraith', MT.c3beast2 ? 'c3beast2' : 'ghost', { name: '반사 망령' });
  const lord = (id, base, o) => mk(id, base, Object.assign({ boss: true, elite: true, deadT: 2, scale: (MT[base] && MT[base].scale || 1) * 1.5 }, o));
  lord('c4mbS', MT.c3mbJ ? 'c3mbJ' : 'raider', { name: '침묵의 촌장', hp: 120000, dmg: 285, spd: 1.2, range: 2, cd: 1.2, xp: 2400, r: .95, sb: 'c4silent' });
  lord('c4mbF', MT.c3mbM ? 'c3mbM' : 'raider', { name: '우상 공방장', hp: 126000, dmg: 295, spd: 1.15, range: 2.2, cd: 1.2, xp: 2500, r: .95, sb: 'c4forge' });
  lord('c4mbJ', MT.c3mbA ? 'c3mbA' : 'raider', { name: '심판의 간수장 도엑', hp: 132000, dmg: 305, spd: 1.25, range: 2, cd: 1.15, xp: 2600, r: 1, sb: 'c4jail' });
  lord('c4mbT', MT.c3mbF ? 'c3mbF' : 'raider', { name: '빛의 탑지기', hp: 140000, dmg: 315, spd: 1.1, range: 6, ranged: true, cd: 1.5, xp: 2800, r: .9, sb: 'c4tower', pcol: '#ffe9a0' });
  lord('c4mbG', MT.c3mbS ? 'c3mbS' : 'raider', { name: '신전 경비대장', hp: 150000, dmg: 330, spd: 1.3, range: 2, cd: 1.1, xp: 3000, r: 1, sb: 'c4guardcap' });
  lord('helel', MT.rakan ? 'rakan' : 'raider', { name: '대언자 헬렐', hp: 200000, dmg: 360, spd: 1.35, range: 2.1, cd: 1.0, xp: 8000, r: 1.05, sb: 'c4helel', aura: '255,215,110', deadT: 2.6 });
  Object.assign(STORY_BOSS, {
    c4silent: { col: '170,170,170', fx: 'fx_dust', strike: '(혀가 묶인 입으로 신음한다)', wave: '(종을 크게 친다)', call: '(종소리에 눈먼 자들이 모여든다)', adds: ['c4blind', 'c4blind'], lv: 39, rage: '(말 대신 피눈물을 흘린다)' },
    c4forge: { col: '255,150,60', fx: 'fx_explosion', strike: '녹은 금을 받아라!', wave: '틀이 식기 전에 빛을 부어라!', call: '석상들아, 일어나라!', adds: ['c4statue', 'c4tax'], lv: 40, rage: '대언자의 얼굴을 다 부어야 한다!' },
    c4jail: { col: '170,170,200', fx: 'fx_dust', strike: '빛을 흐린 죄다!', wave: '사슬로 끌어오너라!', call: '집행자들, 의심하는 자를 묶어라!', adds: ['c4exec', 'c4guard'], lv: 41, rage: '전부 심판대로 끌고 가라!' },
    c4tower: { col: '255,230,150', fx: 'fx_lightning', strike: '빛이 너를 찾았다!', wave: '탑의 빛이 쏟아진다!', call: '사제들이여, 빛을 모아라!', adds: ['c4priest', 'c4guard'], lv: 43, rage: '대언자의 빛은 꺼지지 않는다!' },
    c4guardcap: { col: '230,200,120', fx: 'fx_explosion', strike: '대신전에 발을 들이지 마라!', wave: '방패벽을 세워라!', call: '경비대, 앞으로!', adds: ['c4guard', 'c4exec'], lv: 45, rage: '대언자님께 손대게 둘 수 없다!' },
    c4helel: { col: '255,215,110', fx: 'fx_lightning', strike: '엘은 이제 나를 통해서만 말한다!', wave: '거스르는 자를 심판하라!', call: '빛의 자녀들아, 나를 지켜라!', adds: ['c4guard', 'c4priest', 'c4statue'], lv: 46, rage: '나는 곧 빛이다! 내가 곧…' }
  });
  try { Object.assign(BOSS_LINES, {
    c4silent: { sp1: '(네가 선 자리에 지팡이를 내리꽂는다)', sp3: '(종소리가 사방으로 울린다)', sp2: '(종소리에 눈먼 자들이 모여든다)' },
    c4forge: { sp1: '그 자리에 녹은 금을 쏟아 주마!', sp3: '용광로가 터진다, 물러서라!', sp2: '석상들아, 일어나라!' },
    c4jail: { sp1: '그 자리에 사슬을 내리친다!', sp3: '사슬이 사방으로 휘감긴다!', sp2: '집행자들, 의심하는 자를 묶어라!' },
    c4tower: { sp1: '네 머리 위로 빛줄기를 내린다!', sp3: '탑의 빛이 사방을 태운다!', sp2: '사제들이여, 빛을 모아라!' },
    c4guardcap: { sp1: '그 자리를 창으로 꿰뚫는다!', sp3: '방패로 사방을 밀어낸다!', sp2: '경비대, 앞으로!' },
    c4helel: { sp1: '네가 선 곳에 심판의 빛을 내린다!', sp3: '황옥의 빛이 사방으로 터진다!', sp2: '빛의 자녀들아, 나를 지켜라!' }
  }); } catch (_) { }
})();

/* ---------- 4장 몬스터 새 몸 (Ludo 3D 시트 · 무기는 따로 만들어 주먹에 쥐여 줌) ---------- */
const C4_MAN = __C4MAN__;
Object.assign(SK_SPR, { p4: 1, b4: 1, r4: 1, d4: 1, e4: 1, t4: 1, w4: 1, s4: 1, a4: 1, g4: 1, bs4: 1, bf4: 1, bj4: 1, bt4: 1, bg4: 1, bh4: 1 });
setTimeout(() => { Object.assign(A8_MAN, C4_MAN); for (const k in C4_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d) return; d.spr = spr; delete d.tint; Object.assign(d, o); };
  look('c4priest', 'p4', { scale: 1.4, h: 122, r: .55 });   // 빛의 사제 · 향로 지팡이
  look('c4pilg', 'r4', { scale: 1.4, h: 116, r: .55 });     // 광신 순례자 · 순례 지팡이
  look('c4blind', 'b4', { scale: 1.4, h: 112, r: .52 });    // 눈먼 신도 · 맨손으로 붙잡아 던진다
  look('c4guard', 'd4', { scale: 1.4, h: 122, r: .56 });    // 신전 경비병 · 창 (찌를 때는 창끝이 앞으로)
  look('c4exec', 'e4', { scale: 1.4, h: 128, r: .62 });     // 심판 집행자 · 양손 망치
  look('c4tax', 't4', { scale: 1.4, h: 116, r: .58 });      // 공물 징수원 · 곤봉
  look('c4wraith', 'w4', { scale: 1.4, h: 122, r: .55 });   // 반사 망령 · 거울 조각
  look('c4statue', 's4', { scale: 1.4, h: 128, r: .62 });   // 금박 석상 · 3D 정지 그림 → 코드로 움직임
  look('c4goat', 'a4', { scale: 1.2, h: 64, r: .5 });       // 고원 산양 · 3D 정지 그림 → 코드로 움직임
  // 4장 보스 전용 몸 (2026-12-16) — 무기는 몸과 따로 만들어 주먹에 끼웠다
  look('c4mbS', 'bs4', { scale: 1.75, h: 160, r: .95 });   // 침묵의 촌장 · 종 달린 지팡이 (내리치기 / 두 손으로 땅에 꽂기)
  look('c4mbF', 'bf4', { scale: 1.75, h: 176, r: .95 });   // 우상 공방장 · 금물 국자 망치 (내려찍기 / 뛰어올라 내려찍기)
  look('c4mbJ', 'bj4', { scale: 1.75, h: 166, r: 1 });     // 간수장 도엑 · 갈고리 사슬 (휘두르기 / 몸을 돌려 휘감기)
  look('c4mbG', 'bg4', { scale: 1.75, h: 176, r: 1 });     // 신전 경비대장 · 창 + 큰 방패 (찌르기 / 방패 밀치기)
  look('c4mbT', 'bt4', { scale: 1.75, h: 170, r: .9 });    // 빛의 탑지기 · 거울 등불 지팡이 (땅에 꽂기 / 하늘로 치켜들기)
  look('helel', 'bh4', { scale: 1.75, h: 184, r: 1.05 });  // 대언자 헬렐 · 황옥 홀 (가운데를 쥐고 걷는다 / 홀 끝을 내밀어 빛 구슬 / 두 손으로 치켜들어 하늘의 빛)
  look('c4eagle', 'g4', { scale: 1.3, h: 96, r: .5, flyer: true });   // 고원 독수리 · 날개를 편 검독수리 (떠서 날고, 내리꽂아 할퀸다)
})();

/* ---------- 빛의 사제 · 어둠의 빛 마법사 (구슬 · 타락한 빛 기둥 · 부채꼴 세 발, 가까이 오면 물러선다) ---------- */
const C4DL_MAN = __C4DLMAN__;
const C4DL = { b: [], sig: [] };
(function () {
  for (const k in C4DL_MAN) { const img = new Image(); img.onload = () => { ANIM[k] = Object.assign({ img }, C4DL_MAN[k]); }; img.src = 'anim/' + k + '.webp'; }
  try { FX_TONE.fx_c4dl_beam = '190,120,255'; FX_TONE.fx_c4dl_burst = '235,180,95'; } catch (_) { }
  if (MT.c4priest) Object.assign(MT.c4priest, { dl: true, range: 6, cd: 2.1 });
  if (MT.c4mbT) Object.assign(MT.c4mbT, { dl: true, dlSt: 'lt', range: 6.5, cd: 1.6 });
  if (MT.helel) Object.assign(MT.helel, { dl: true, dlSt: 'lt', range: 6.5, cd: 1.4 });   // 대언자 헬렐: 황옥 홀로 금빛 구슬·하늘의 빛 기둥을 쓰는 마법사   // 빛의 탑지기: 금빛 구슬·빛 기둥·부채꼴을 쓰는 마법사 (가까이 오면 물러선다)
})();
const c4dlIs = m => m && m.def && m.def.dl;
function c4dlCast(m, z) { m.lunge = .2; m.actT = 0; if (m.def.dlSt === 'lt') { for (let i = 0; i < 12; i++) { const a = rnd() * TAU; particle({ x: m.x + Math.cos(a) * .5, y: m.y + Math.sin(a) * .5, z: (z || 96) + rnd() * 30, vx: -Math.cos(a) * 1.2, vy: -Math.sin(a) * 1.2, vz: 10 + rnd() * 30, grav: 0, life: .4 + rnd() * .3, size: 2 + rnd() * 2, color: rnd() < .6 ? 'rgb(255,240,190)' : 'rgb(255,200,110)', glow: true }); } } else fx('fx_c4dl_swirl', m.x, m.y, { z: z || 96, size: 40, quiet: true, silent: true });
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU; particle({ x: m.x + Math.cos(a) * .5, y: m.y + Math.sin(a) * .5, z: 60 + rnd() * 40, vx: -Math.cos(a) * 1.1, vy: -Math.sin(a) * 1.1, vz: 10, grav: 0, life: .4, size: 2.5, color: 'rgb(200,150,255)', glow: true }); } }
function c4dlShoot(m, T, ang, dmg, st) { st = st || (m.def && m.def.dlSt);
  const dx = T.x - m.x, dy = T.y - m.y, a = Math.atan2(dy, dx) + (ang || 0), sp = st === 'ar' ? 9 : 6.5;
  C4DL.b.push({ x: m.x + Math.cos(a) * .45, y: m.y + Math.sin(a) * .45, z: st === 'ar' ? 46 : 64, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg, life: 1.5, t: 0, src: m, T, home: ang ? .5 : (st === 'ar' ? .8 : 1.4), rot: rnd() * TAU, st });
  try { sfx('mshoot'); } catch (_) { }
}
function c4ltPop(x, y, z, size) {   // 탑의 빛이 터진다: 흰 섬광 + 금빛 불티 + 둥근 충격파
  hhRing(x, y, size / 90, '255,226,150'); if (typeof hhMark === 'function') try { hhMark(x, y, size / 110, '255,220,140'); } catch (_) { }
  for (let i = 0; i < 14; i++) { const a = rnd() * TAU, s = 1.2 + rnd() * 3; particle({ x, y, z: z + rnd() * 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: 40 + rnd() * 90, grav: 130, life: .35 + rnd() * .4, size: 2 + rnd() * 2.6, color: rnd() < .6 ? 'rgb(255,236,170)' : 'rgb(255,190,90)', glow: true }); } }
function c4ltPillar(s) {   // 하늘에서 금빛 기둥이 내리꽂힌다 (그리기는 btTop의 C4LT 목록)
  C4LT.push({ x: s.x, y: s.y, R: s.R, t: 0, d: .55 });
  for (let i = 0; i < 18; i++) { const a = rnd() * TAU, r = rnd() * s.R; particle({ x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r, z: 6, vx: 0, vy: 0, vz: 120 + rnd() * 160, grav: 30, life: .5 + rnd() * .4, size: 2 + rnd() * 2.5, color: 'rgb(255,230,160)', glow: true }); } }
const C4LT = [];
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try { for (const p of C4LT) { const k = p.t / p.d, x = isoX(p.x, p.y), y = isoY(p.x, p.y), W = p.R * HW * 1.1 * (1 - k * .5), H = 420;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, 1 - k);
    const g = c.createLinearGradient(x, y - H, x, y); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.6, 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,250,225,.95)'); c.fillStyle = g; c.fillRect(x - W / 2, y - H, W, H);
    const g2 = c.createRadialGradient(x, y, 0, x, y, W * 1.4); g2.addColorStop(0, 'rgba(255,250,220,.9)'); g2.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = g2; c.beginPath(); c.ellipse(x, y, W * 1.4, W * .7, 0, 0, TAU); c.fill(); c.restore(); }
  } catch (e) { } }; }
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { if (paused()) return; for (const p of C4LT) p.t += dt; for (let i = C4LT.length - 1; i >= 0; i--) if (C4LT[i].t >= C4LT[i].d) C4LT.splice(i, 1); } catch (e) { } }; }
function c4dlPop(x, y, z, size) { fx('fx_c4dl_burst', x, y, { z, size, quiet: true, silent: true });
  for (let i = 0; i < 10; i++) { const a = rnd() * TAU, s = 1 + rnd() * 2.6; particle({ x, y, z: z + rnd() * 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: 30 + rnd() * 70, grav: 120, life: .35 + rnd() * .35, size: 2 + rnd() * 2.2, color: rnd() < .55 ? 'rgb(240,200,120)' : 'rgb(150,80,210)', glow: true }); } }
{ const ma = monsterAttack; monsterAttack = function (m, T) {
  if (!c4dlIs(m)) return ma.apply(this, arguments);
  T = T || P; c4dlCast(m); later(.36, () => { if (m.alive && T && !T.dead) c4dlShoot(m, T, 0, m.dmg); }); }; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) { const r = um.apply(this, arguments);
  try { if (c4dlIs(m) && m.alive && m.aggro && !m.csLock && !m.fly && !(m.hhUntil > time) && P.alive && !paused()) {
    const d = dxy(m.x, m.y, P.x, P.y);
    if (m.dlB === undefined) { m.dlB = 3 + rnd() * 3; m.dlF = 6 + rnd() * 4; }
    m.dlB -= dt; m.dlF -= dt;
    if (d < 2.4) { const l = d || 1; stepToward(m, m.x - (P.x - m.x) / l * 2, m.y - (P.y - m.y) / l * 2, m.def.spd * .75 * dt); }   // 가까이 오면 물러선다
    if (d < 7 && shotLos(m.x, m.y, P.x, P.y)) {
      if (m.dlB <= 0) { m.dlB = 7.5 + rnd() * 2; m.atk = Math.max(m.atk || 0, 1.3); c4dlCast(m, 104); const x = P.x, y = P.y;   // 타락한 빛 기둥
        if (m.def.dlSt === 'lt') { try { bossSay(m, m.type === 'helel' ? (rnd() < .5 ? '엘의 빛이 네 머리 위에 떨어진다!' : '하늘이여, 저 자를 불살라라!') : (rnd() < .5 ? '탑의 빛이여, 그 자리를 태워라!' : '하늘의 빛이 너를 찾는다!'), '#ffe9a0'); } catch (_) { } }   // 보스는 바닥 표시 없이 대사로 알린다
        else if (rnd() < .5) floater(m.x, m.y, rnd() < .5 ? '빛이 너를 심판한다' : '타락한 빛이여, 내려라', '#cfa8ff', 14, 128);
        C4DL.sig.push({ x, y, t: 0, d: .8, R: 1.25, dmg: m.dmg * 1.6, src: m, st: m.def.dlSt }); }
      else if (m.dlF <= 0 && m.atk > .4) { m.dlF = 10 + rnd() * 3; m.atk = Math.max(m.atk || 0, 1.2); c4dlCast(m, 100);   // 부채꼴 세 발
        later(.38, () => { if (m.alive) for (const a of [-.34, 0, .34]) c4dlShoot(m, P, a || 1e-4, m.dmg * .7); }); }
    }
  } } catch (e) { } return r; }; }
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { if (paused()) return;
  for (const b of C4DL.b) { b.t += dt; b.rot += dt * 7; const T = b.T && !b.T.dead ? b.T : P;
    if (b.home && b.t > .12) { const want = Math.atan2(T.y - b.y, T.x - b.x), cur = Math.atan2(b.vy, b.vx); let da = want - cur; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      const na = cur + clamp(da, -b.home * dt, b.home * dt), sp = Math.hypot(b.vx, b.vy); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += (30 - b.z) * Math.min(1, dt * 5);   // 지팡이 높이에서 나가 가슴 높이로 내려온다
    if (b.st === 'ar') { particle({ x: b.x, y: b.y, z: b.z + (rnd() - .5) * 6, vx: -b.vx * .05, vy: -b.vy * .05, vz: 0, grav: 0, life: .22, size: 2.4, color: rnd() < .5 ? 'rgb(150,200,255)' : 'rgb(170,120,255)', glow: true, streak: true }); }
    else if (b.st === 'lt') { if (rnd() < .8) particle({ x: b.x, y: b.y, z: b.z + (rnd() - .5) * 8, vx: -b.vx * .04, vy: -b.vy * .04, vz: 4 + rnd() * 8, grav: 0, life: .28, size: 2 + rnd() * 2, color: rnd() < .5 ? 'rgb(255,240,190)' : 'rgb(255,200,110)', glow: true }); }
    else if (rnd() < .9) particle({ x: b.x, y: b.y, z: b.z + (rnd() - .5) * 10, vx: (rnd() - .5) * .4, vy: (rnd() - .5) * .4, vz: 6 + rnd() * 10, grav: -10, life: .35 + rnd() * .25, size: 3.5 + rnd() * 3, color: 'rgba(52,18,78,.85)' });
    if (b.st !== 'ar' && b.st !== 'lt' && rnd() < .45) particle({ x: b.x, y: b.y, z: b.z + (rnd() - .5) * 8, vx: (rnd() - .5) * .8, vy: (rnd() - .5) * .8, vz: (rnd() - .5) * 20, grav: 0, life: .25, size: 1.8, color: 'rgb(245,205,120)', glow: true });
    let hit = null; if (P.alive && dxy(b.x, b.y, P.x, P.y) < .55) hit = P; else for (const a of allies) if (a.solid && !a.dead && dxy(b.x, b.y, a.x, a.y) < .55) { hit = a; break; }
    if (hit) { b.life = 0; if (hit === P) hurtPlayer(b.dmg, b.src); else hurtAlly(hit, b.dmg); (b.st === 'ar' ? c4arPop : b.st === 'lt' ? c4ltPop : c4dlPop)(hit.x, hit.y, 22, 74); shake(2.5); }
    else if ((b.life -= dt) <= 0 || solidAt(b.x, b.y)) { b.life = 0; (b.st === 'ar' ? c4arPop : b.st === 'lt' ? c4ltPop : c4dlPop)(b.x, b.y, Math.min(22, b.z), 56); } }
  C4DL.b = C4DL.b.filter(b => b.life > 0);
  for (const s of C4DL.sig) { const k0 = s.t; s.t += dt;
    if (k0 < s.d && s.t >= s.d) { if (s.st === 'lt') { c4ltPillar(s); } else if (s.st === 'ar') { fx('fx_c4ar_bolt', s.x, s.y, { z: 34, size: s.R * 150, quiet: true }); fx('fx_c4ar_burst', s.x, s.y, { z: 8, size: s.R * 120, quiet: true }); } else fx('fx_c4dl_beam', s.x, s.y, { z: 0, size: s.R * 128, quiet: true }); try { sfx('magic'); } catch (_) { } }
    if (k0 < s.d + .24 && s.t >= s.d + .24) { shake(5); flash(.08, s.st === 'ar' ? '110,140,255' : s.st === 'lt' ? '255,226,150' : '120,60,170');
      if (P.alive && dxy(s.x, s.y, P.x, P.y) < s.R) hurtPlayer(s.dmg, s.src);
      for (const a of allies) if (a.solid && !a.dead && dxy(s.x, s.y, a.x, a.y) < s.R) hurtAlly(a, s.dmg * .7);
      for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = rnd() * s.R; particle({ x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r, z: 4, vx: 0, vy: 0, vz: 90 + rnd() * 140, grav: 40, life: .5 + rnd() * .4, size: 2 + rnd() * 2.5, color: s.st === 'ar' ? (rnd() < .5 ? 'rgb(170,220,255)' : 'rgb(150,110,255)') : (rnd() < .5 ? 'rgb(245,205,120)' : 'rgb(170,100,240)'), glow: true }); }
      try { HHD.marks.push({ x: s.x, y: s.y, r: s.R * .9, t: 0, d: 2.4, seed: rnd() }); } catch (_) { } } }
  C4DL.sig = C4DL.sig.filter(s => s.t < s.d + .4);
} catch (e) { } }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try { const A = ANIM.fx_c4dl_orb;
  for (const b of C4DL.b) { const x = isoX(b.x, b.y), y = isoY(b.x, b.y) - b.z;
    if (b.st === 'lt') { c.save(); c.globalCompositeOperation = 'lighter'; const an = Math.atan2((b.vx + b.vy) * HH, (b.vx - b.vy) * HW);   // 탑의 빛: 금빛 구슬 + 꼬리
      const g3 = c.createLinearGradient(x, y, x - Math.cos(an) * 52, y - Math.sin(an) * 52); g3.addColorStop(0, 'rgba(255,236,170,.8)'); g3.addColorStop(1, 'rgba(255,190,80,0)'); c.strokeStyle = g3; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(an) * 52, y - Math.sin(an) * 52); c.stroke();
      let g4 = c.createRadialGradient(x, y, 0, x, y, 24); g4.addColorStop(0, 'rgba(255,255,235,1)'); g4.addColorStop(.35, 'rgba(255,224,140,.85)'); g4.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g4; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill();
      c.translate(x, y); c.rotate(b.rot); c.strokeStyle = 'rgba(255,240,190,.9)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke(); } c.restore(); continue; }
    if (b.st === 'ar') { const S2 = ANIM.fx_c4ar_star; c.save(); c.globalCompositeOperation = 'lighter'; const an = Math.atan2((b.vx + b.vy) * HH, (b.vx - b.vy) * HW);
      const g2 = c.createLinearGradient(x, y, x - Math.cos(an) * 46, y - Math.sin(an) * 46); g2.addColorStop(0, 'rgba(150,200,255,.75)'); g2.addColorStop(1, 'rgba(120,90,255,0)'); c.strokeStyle = g2; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(an) * 46, y - Math.sin(an) * 46); c.stroke();
      if (S2) { const f = Math.floor(b.t / (S2.ms / 1000)) % S2.n, Z = 40; c.translate(x, y); c.rotate(b.rot); c.drawImage(S2.img, f * S2.fw, S2.oy || 0, S2.fw, S2.fh, -Z / 2, -Z / 2, Z, Z * S2.fh / S2.fw); } c.restore(); continue; }
    c.save(); c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, 'rgba(150,90,220,.55)'); g.addColorStop(1, 'rgba(150,90,220,0)'); c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52); c.restore();
    if (A) { const f = Math.floor(b.t / (A.ms / 1000)) % A.n, S = 58; c.save(); c.translate(x, y); c.rotate(b.rot); c.drawImage(A.img, f * A.fw, A.oy || 0, A.fw, A.fh, -S / 2, -S / 2, S, S); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; g = c.createRadialGradient(x, y, 0, x, y, 11); g.addColorStop(0, 'rgba(255,236,180,.95)'); g.addColorStop(.5, 'rgba(240,190,90,.55)'); g.addColorStop(1, 'rgba(240,190,90,0)'); c.fillStyle = g; c.fillRect(x - 11, y - 11, 22, 22); c.restore(); }
} catch (e) { } }; }
{ const g0 = window.btGround; window.btGround = c => { if (g0) g0(c); try { const A = ANIM.fx_c4dl_beam;
  for (const b of C4DL.b) { const x = isoX(b.x, b.y), y = isoY(b.x, b.y); c.save(); c.globalAlpha = .35; c.fillStyle = '#140a1c'; c.beginPath(); c.ellipse(x, y, 9, 4.5, 0, 0, TAU); c.fill(); c.restore(); }
  for (const s of C4DL.sig) { if (s.t > s.d || s.st === 'lt') continue; const k = s.t / s.d, x = isoX(s.x, s.y), y = isoY(s.x, s.y), R = s.R * HW * Math.SQRT2;
    c.save(); c.globalAlpha = .45 * k; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, s.st === 'ar' ? 'rgba(30,30,90,.7)' : 'rgba(24,8,36,.9)'); g.addColorStop(1, 'rgba(24,8,36,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, R, R * .5, 0, 0, TAU); c.fill(); c.restore();
    const A2 = s.st === 'ar' ? ANIM.fx_c4ar_rune : A; if (A2) { const sc = s.R * 128 / A2.fw, w = A2.fw * sc, h = A2.fh * sc; c.save(); if (A2.add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 1.6) * (.75 + .25 * Math.sin(s.t * 18)); c.drawImage(A2.img, 0, A2.oy || 0, A2.fw, A2.fh, x - A2.ax * sc, y - A2.ay * sc, w, h); c.restore(); } }
} catch (e) { } }; }
{ const lz = loadZone; loadZone = function () { C4DL.b = []; C4DL.sig = []; return lz.apply(this, arguments); }; }
Object.assign(C1X_LORD, {
  c4silent: { type: 'c4mbS', x: 64, y: 64, lv: 39 },
  c4d2: { type: 'c4mbF', x: 64, y: 62, lv: 40 },
  c4d3: { type: 'c4mbJ', x: 64, y: 64, lv: 41 },
  c4hill: { type: 'c4mbT', x: 64, y: 56, lv: 43 },
  c4court: { type: 'c4mbG', x: 64, y: 40, lv: 45 }
});


/* ---------- 4장 지형 (3D 렌더 소품 prop4_*: 흰 석회암 바위·절벽, 사이프러스·올리브, 허브·마른 풀, 우상·이정표·천막·탑·기둥·불탄 집·심판 기둥·밀단) ---------- */
{ const P4 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop4_' + k]), P3 = (w, ...ks) => ks.map(k => [w / ks.length, 'prop3_' + k]), L = (...g) => [].concat(...g);
  const CYP = w => P4(w, 'cypA', 'cypA_b'), OLV = w => P4(w, 'oliveA', 'oliveA_b'), HERB = w => P4(w, 'herbA', 'herbA_b'), GRS = w => P4(w, 'grassA', 'grassA_b');
  const LRK = w => P4(w, 'lrockA', 'lrockA_b', 'lrockB', 'lrockB_b'), LCL = w => P4(w, 'lcliffA', 'lcliffA_b', 'lcliffB', 'lcliffB_b');
  const T4 = (edge, far, o) => Object.assign({ edge, far, farD: 3, deep: 0, edgeP: .6 }, o || {});
  C1_THEME.high4 = T4(L(CYP(.2), OLV(.16), HERB(.14), GRS(.16), LRK(.2), P4(.05, 'signA', 'signA_b'), P4(.04, 'idolS', 'idolS_b'), P4(.05, 'tentA', 'tentA_b')), L(LCL(.45), CYP(.25), OLV(.15), P4(.15, 'lrockB', 'lrockB_b')));
  C1_THEME.wheat4 = T4(L(OLV(.2), HERB(.14), GRS(.14), P4(.16, 'wheatA', 'wheatA_b'), P4(.08, 'idolS', 'idolS_b'), LRK(.12), CYP(.16)), L(CYP(.4), OLV(.3), LCL(.3)), { crops: .55 });
  C1_THEME.silent4 = T4(L(P4(.22, 'burntA', 'burntA_b'), P3(.18, 'deadA', 'deadA_b', 'deadB', 'deadB_b'), P4(.1, 'chainA', 'chainA_b'), GRS(.16), LRK(.14), P3(.1, 'debrisA', 'debrisA_b'), HERB(.1)), L(LCL(.5), P3(.2, 'deadA', 'deadB'), CYP(.3)));
  C1_THEME.quarry4 = T4(L(LRK(.4), P3(.2, 'blocksA', 'blocksA_b'), P4(.1, 'chainA', 'chainA_b'), GRS(.16), HERB(.14)), L(LCL(.72), P4(.28, 'lrockB', 'lrockB_b')), { edgeP: .5 });
  C1_THEME.court4 = T4(L(P4(.34, 'pillarA', 'pillarA_b'), P4(.14, 'idolS', 'idolS_b'), CYP(.22), HERB(.15), LRK(.15)), L(LCL(.4), CYP(.4), P4(.2, 'pillarA', 'pillarA_b')), { edgeP: .55 });
  C1_THEME.exile4 = T4(L(LRK(.46), OLV(.16), GRS(.16), P4(.1, 'tentA', 'tentA_b'), HERB(.12)), L(LCL(.82), P4(.18, 'lrockB', 'lrockB_b')), { edgeP: .5 });
  C1_THEME.lake4 = T4(L(P3(.26, 'reedA', 'reedA_b'), CYP(.16), OLV(.14), HERB(.12), GRS(.12), LRK(.14), P4(.06, 'tentA', 'tentA_b')), L(CYP(.36), OLV(.24), LCL(.4)));
}
/* ---------- 지역 ---------- */
const C4W = (o) => c1Web(Object.assign({ walkTile: 0, base: 0, alt: 9, dirt: .5, lake: 2, gap: 15, blob: [5, 8.5], corr: [3.2, 4.4], maxE: 32, deg: 4, wither: [0, 0] }, o));
function genC4Town() {   // 바못: 흰 돌 도시, 가운데 광장의 황금 우상, 북쪽 대신전, 서쪽 순례자 숙소, 동쪽 공물 시장
  c1Web({ seed: 4405, theme: 'city', walkTile: 0, peace: 1, nofire: 1, base: 0, alt: 9, dirt: .3, lake: 2, gap: 19, blob: [6.5, 9.5], corr: [3.8, 4.8], maxE: 34, deg: 3, wither: [0, 0], lv: [1, 1], root: 'T',
    spots: [{ id: 'plaza', name: '우상의 광장', x: 64, y: 62, r: 12, t: 0 }, { id: 'temple', name: '대신전 계단', x: 64, y: 26, r: 9, t: 0 },
      { id: 'inn', name: '순례자 숙소', x: 30, y: 40, r: 7, t: 0 }, { id: 'market', name: '공물 시장', x: 98, y: 86, r: 8, t: 0 }, { id: 'smith', name: '대장간 터', x: 32, y: 90, r: 6, t: 9 }],
    mons: [[]],
    decor: ({ R, put }) => {
      const near = (k, x, y, w, d, o) => { for (let r = 0; r <= 8; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU; if (put(k, x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), w, d, 1, o)) return true; } return false; };
      near(ART_MAN.prop4_idolG_b ? 'prop4_idolG_b' : 'bt_statue', 63, 56, 2, 2, ART_MAN.prop4_idolG_b ? {} : { sc: 1.5 });
      for (const [x, y] of [[55, 54], [71, 54], [55, 70], [71, 70]]) put('prop_shrine', x, y, 1, 1, 1, { flip: x > 64 });
      near(ART_MAN.prop4_temple_b ? 'prop4_temple_b' : 'bld_temple', 61, 12, 6, 6, ART_MAN.prop4_temple_b ? {} : { sc: 1.25 }); for (const [x, y] of [[54, 22], [74, 22]]) near('pillar', x, y, 1, 1);
      near('bld_u_inn', 24, 34, 4, 4); near('prop_tent', 36, 46, 2, 2); near('prop_tent', 22, 46, 2, 2, { flip: true });
      for (let k = 0; k < 6; k++) near(k % 2 ? 'prop_stall_a' : 'prop_stall_b', 90 + (k % 3) * 5, 82 + Math.floor(k / 3) * 7, 2, 2, { flip: k % 2 === 0 });
      near('bld_smithy', 28, 86, 3, 3); near('prop_campruin', 36, 92, 2, 1);
      for (const [x, y] of [[8, 56], [8, 70], [118, 56], [118, 70], [56, 118], [70, 118], [56, 8], [70, 8]]) near('bld_watchtower_w', x, y, 2, 2, { flip: x > 64 });
    } });
  c3CityBlocks();
}
function genC4Road() {   // 순례자의 길: 3장에서 올라오는 계단식 고갯길, 순례자 행렬과 무너진 이정표
  C4W({ seed: 4411, theme: 'high4', dirt: .55, gap: 14, blob: [4.5, 7.5], corr: [3, 4], lv: [36, 38],
    mons: [['c4pilg', 'c4goat'], ['c4pilg', 'c4eagle'], ['c4pilg', 'c4guard']],
    spots: [{ id: 'sign', name: '무너진 이정표', x: 40, y: 64, r: 6, t: 9 }, { id: 'camp', name: '순례자 쉼터', x: 88, y: 40, r: 7, t: 9, pack: 1 }, { id: 'shrine', name: '길가 작은 우상', x: 90, y: 96, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('prop4_signA', 40, 62, 1, 1, 1); put('prop4_tentA', 86, 37, 1, 1, 1); put('prop4_tentA_b', 91, 41, 1, 1, 1, { flip: true }); put('prop4_idolS', 90, 94, 1, 1, 1); } });
}
function genC4Silent() {   // 침묵의 마을: 심판받아 불탄 마을, 아무도 말하지 않는 폐허
  C4W({ seed: 4422, theme: 'silent4', dirt: .6, gap: 14, blob: [5, 8], lv: [38, 40],
    mons: [['c4blind'], ['c4blind', 'c4pilg'], ['c4blind', 'c4exec']],
    spots: [{ id: 'square', name: '불탄 마을 광장', x: 64, y: 64, r: 10, t: 9 }, { id: 'bell', name: '혀 없는 종', x: 30, y: 36, r: 6, t: 9, pack: 1 }, { id: 'well', name: '메운 우물', x: 98, y: 98, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 9; k++) put(['prop4_burntA', 'prop4_burntA_b', 'prop4_chainA'][k % 3], 50 + (R() - .5) * 30, 50 + (R() - .5) * 28, 1, 1, 1, { flip: R() < .5 }); put('bld_well', 98, 96, 1, 1, 1); } });
}
function genC4Wheat() {   // 황금 밀밭: 수확은 모두 신전 공물, 허수아비 대신 작은 금빛 우상
  C4W({ seed: 4433, theme: 'wheat4', dirt: .45, gap: 16, blob: [6, 9], lv: [37, 39], fields: 7,
    mons: [['c4tax', 'c4pilg'], ['c4tax', 'c4guard'], ['c4guard', 'c4tax', 'c4pilg']],
    spots: [{ id: 'store', name: '공물 창고', x: 60, y: 56, r: 9, t: 9 }, { id: 'well', name: '밀밭 끝 우물', x: 100, y: 108, r: 5, t: 0, pack: 1 }, { id: 'idols', name: '금빛 우상 밭', x: 30, y: 30, r: 7, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('bld_u_farm', 56, 50, 5, 5, 1, { court: 3 }); put('prop_cart_broken', 64, 58, 1, 1, 1); put('bld_well', 100, 106, 1, 1, 1);
      for (const [x, y] of [[26, 26], [32, 28], [28, 33]]) put('prop4_idolS', x, y, 1, 1, 1, { flip: R() < .5 }); for (const [x, y] of [[66, 50], [52, 62], [68, 62]]) put('prop4_wheatA', x, y, 1, 1, 1, { flip: R() < .5 }); } });
}
function genC4Quarry() {   // 백석 채석장: 우상과 신전에 쓸 흰 돌, 의심한 자들이 끌려와 일함
  C4W({ seed: 4444, theme: 'quarry4', dirt: .45, gap: 15, blob: [5.5, 9], lv: [39, 41],
    mons: [['c4tax', 'c4blind'], ['c4exec', 'c4tax'], ['c4exec', 'c4guard', 'c4tax']],
    spots: [{ id: 'pit', name: '흰 돌 구덩이', x: 64, y: 54, r: 10, t: 9 }, { id: 'chain', name: '끌려온 사람들의 쇠사슬', x: 96, y: 92, r: 6, t: 9, pack: 1 }, { id: 'crane', name: '돌 끌어올리는 기중기', x: 30, y: 30, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 8; k++) put(k % 2 ? 'prop3_blocksA' : 'prop3_blocksA_b', 64 + (R() - .5) * 18, 54 + (R() - .5) * 14, 1, 1, 1, { flip: R() < .5 });
      put('prop_scaffold', 29, 28, 2, 2, 1); for (const [x, y] of [[94, 90], [98, 93]]) put('prop4_chainA', x, y, 1, 1, 1, { flip: x > 95 }); } });
}
function genC4Lake() {   // 거울 호수: 하늘을 그대로 비추는 고원 호수, 물가의 순례자 천막
  C4W({ seed: 4455, theme: 'lake4', dirt: .35, lake: .55, gap: 14, blob: [5, 8], lv: [40, 42],
    mons: [['c4pilg', 'c4priest'], ['c4priest', 'c4eagle'], ['c4priest', 'c4guard', 'c4pilg']],
    spots: [{ id: 'tents', name: '물가의 순례자 천막', x: 40, y: 92, r: 7, t: 9 }, { id: 'pier', name: '빛의 나루', x: 96, y: 40, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { for (let k = 0; k < 4; k++) put(k % 2 ? 'prop4_tentA' : 'prop4_tentA_b', 34 + k * 4, 88 + (k % 2) * 3, 1, 1, 1, { flip: k % 2 === 0 }); put('prop_boat', 96, 38, 1, 1, 1); } });
}
function genC4Exile() {   // 추방자의 협곡: 쫓겨난 사람들이 숨어 사는 깊은 골짜기
  C4W({ seed: 4466, theme: 'exile4', dirt: .5, gap: 14, blob: [4.5, 7.5], corr: [3, 4], lv: [41, 43], root: 'S',
    mons: [['c4goat', 'c4eagle'], ['c4goat', 'c4blind'], ['c4eagle', 'c4goat', 'c4exec']],
    spots: [{ id: 'hide', name: '추방자들의 은신처', x: 64, y: 70, r: 8, t: 9 }, { id: 'cave', name: '옛 성소로 내려가는 굴', x: 64, y: 14, r: 5, t: 9 }],
    decor: ({ R, put }) => { put('prop4_tentA', 60, 66, 1, 1, 1); put('prop4_tentA_b', 66, 68, 1, 1, 1); put('prop3_junkA', 70, 72, 1, 1, 1); } });
}
function genC4Hill() {   // 봉화 언덕: 밤새 빛을 밝히는 빛의 탑과 경비병 요새
  C4W({ seed: 4477, theme: 'high4', dirt: .5, gap: 14, blob: [5, 8], lv: [42, 44],
    mons: [['c4guard', 'c4eagle'], ['c4guard', 'c4priest'], ['c4guard', 'c4exec', 'c4priest']],
    spots: [{ id: 'tower', name: '빛의 탑', x: 64, y: 56, r: 9, t: 9 }, { id: 'w', name: '서쪽 봉화', x: 28, y: 40, r: 6, t: 9, pack: 1 }, { id: 'e', name: '동쪽 봉화', x: 100, y: 88, r: 6, t: 9, pack: 1 }],
    decor: ({ R, put }) => { put('prop4_towerA', 63, 51, 1, 1, 1, { sc: 1.25 }); put('prop4_towerA_b', 28, 38, 1, 1, 1); put('prop4_towerA', 100, 86, 1, 1, 1, { flip: true }); } });
}
function genC4Court() {   // 대신전 앞뜰: 넓은 계단과 기둥 길, 마지막 관문
  C4W({ seed: 4488, theme: 'court4', dirt: .3, gap: 15, blob: [5.5, 8.5], lv: [44, 46],
    mons: [['c4guard', 'c4statue'], ['c4exec', 'c4statue'], ['c4guard', 'c4exec', 'c4priest', 'c4statue']],
    spots: [{ id: 'gate', name: '대신전 정문', x: 64, y: 40, r: 9, t: 0 }, { id: 'pillars', name: '기둥 길', x: 64, y: 84, r: 7, t: 0 }],
    decor: ({ R, put }) => { for (let k = 0; k < 6; k++) { put('prop4_pillarA', 58, 72 + k * 4, 1, 1, 1); put('prop4_pillarA', 70, 72 + k * 4, 1, 1, 1, { flip: true }); } put('prop4_idolS', 63, 31, 1, 1, 1, { sc: 1.6 }); } });
}
const C4Z = {
  c4town: { name: '바못', town: '바못', big: true, size: 128, bg: 'tex_pave', tex: C4_CITY, tint: { 4: '#4a4438' }, gen: genC4Town, safe: { x: 64, y: 62, r: 34 }, spawn: { x: 64, y: 70 }, peaceful: true, ch1: 1, ch2: 1 },
  c4road: { name: '순례자의 길', town: '순례자의 길', big: true, size: 128, bg: 'tex_g_grass', tex: C4_HIGH, tint: { 4: '#58524a' }, gen: genC4Road, ch1: 1, ch2: 1 },
  c4silent: { name: '침묵의 마을', town: '침묵의 마을', big: true, size: 128, bg: 'tex_g_path', tex: C4_STONE, tint: { 4: '#3e3a34' }, gen: genC4Silent, ch1: 1, ch2: 1 },
  c4wheat: { name: '황금 밀밭', town: '황금 밀밭', big: true, size: 128, bg: 'tex_g_grass', tex: C4_HIGH, tint: { 4: '#5a5240' }, gen: genC4Wheat, ch1: 1, ch2: 1 },
  c4quarry: { name: '백석 채석장', town: '백석 채석장', big: true, size: 128, bg: 'tex_g_path', tex: C4_STONE, tint: { 4: '#6a6458' }, gen: genC4Quarry, ch1: 1, ch2: 1 },
  c4lake: { name: '거울 호수', town: '거울 호수', big: true, size: 128, bg: 'tex_g_grass', tex: Object.assign({}, C4_HIGH, { 3: 'tex_water' }), tint: { 4: '#4e5248' }, gen: genC4Lake, ch1: 1, ch2: 1 },
  c4exile: { name: '추방자의 협곡', town: '추방자의 협곡', big: true, size: 128, bg: 'tex_g_path', tex: C4_STONE, tint: { 4: '#5a4a3a' }, gen: genC4Exile, ch1: 1, ch2: 1 },
  c4hill: { name: '봉화 언덕', town: '봉화 언덕', big: true, size: 128, bg: 'tex_g_grass', tex: C4_HIGH, tint: { 4: '#58524a' }, gen: genC4Hill, ch1: 1, ch2: 1 },
  c4court: { name: '대신전 앞뜰', town: '대신전 앞뜰', big: true, size: 128, bg: 'tex_pave', tex: C4_CITY, tint: { 4: '#4a4438' }, gen: genC4Court, ch1: 1, ch2: 1 },
  c4d1: { name: '지하 기도처', town: '지하 기도처', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 4511, style: 'cellar', lv: [38, 40], floor: 9, mons: [['c4blind'], ['c4blind', 'c4exec']], edge: [[.5, 'prop3_crockA'], [.3, 'prop_timbers'], [.2, 'prop3_stalA']], edgeP: .4,
      spots: [{ id: 'altar', name: '남은 신자들의 제단', x: 64, y: 60, r: 7, t: 9 }], decor: ({ put }) => { put('prop_shrine', 63, 57, 1, 1, 1); } }) },
  c4d2: { name: '우상 공방', town: '우상 공방', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 4522, style: 'rings', lv: [39, 41], floor: 9, mons: [['c4statue', 'c4tax'], ['c4statue', 'c4exec']], edge: [[.4, 'prop3_crockA'], [.3, 'prop_orepile'], [.3, 'prop_timbers']], edgeP: .4,
      spots: [{ id: 'furnace', name: '금을 녹이는 용광로', x: 64, y: 62, r: 8, t: 9, pack: 1 }], decor: ({ put }) => { put('bt_statue', 70, 58, 1, 1, 1, { sc: .8 }); put('bt_statue', 58, 58, 1, 1, 1, { sc: .8, flip: true }); } }) },
  c4d3: { name: '심판의 감옥', town: '심판의 감옥', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 4533, style: 'procession', lv: [40, 42], floor: 9, mons: [['c4exec', 'c4guard'], ['c4exec', 'c4blind']], edge: [[.4, 'prop3_crockA'], [.35, 'prop_hiderack'], [.25, 'prop_timbers']], edgeP: .4,
      spots: [{ id: 'cells', name: '의심한 자들의 감방', x: 64, y: 64, r: 7, t: 9, pack: 1 }] }) },
  c4d4: { name: '버려진 옛 성소', town: '버려진 옛 성소', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 4544, style: 'catacomb', lv: [41, 43], floor: 9, mons: [['c4wraith', 'c4blind'], ['c4wraith']], edge: [[.4, 'prop3_crockA'], [.3, 'prop3_stalA'], [.3, 'prop_grave']], edgeP: .35,
      spots: [{ id: 'altar', name: '먼지 덮인 엘의 제단', x: 64, y: 62, r: 7, t: 9 }], decor: ({ put }) => { put('prop_shrine', 63, 58, 1, 1, 1); } }) },
  c4d5: { name: '반사의 미궁', town: '반사의 미궁', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    gen: () => dgBuild({ seed: 4555, style: 'maze', lv: [42, 44], floor: 9, mons: [['c4wraith', 'c4priest'], ['c4wraith', 'c4statue']], edge: [[.5, 'prop3_crockA'], [.3, 'prop3_stalA'], [.2, 'prop_mirror']], edgeP: .4,
      spots: [{ id: 'mirror', name: '가장 큰 거울', x: 64, y: 64, r: 6, t: 9, pack: 1 }] }) },
  c4d6: { name: '대신전 지하 성소', town: '대신전 지하 성소', cave: 1, dark: true, big: true, size: 128, bg: 'tex_g_dirt', tex: C3_CAVE, tint: C4_CTINT, ch1: 1, ch2: 1,
    boss: { type: 'helel', x: 64, y: 60, lvl: 46 }, bossAt: 15, stone: 'topaz', down: '대언자 헬렐이 무릎을 꿇었습니다. 황금 우상에 금이 갑니다!',
    gen: () => dgBuild({ seed: 4566, style: 'sanctum', lv: [45, 46], floor: 9, cap: 8, mons: [['c4guard', 'c4priest', 'c4statue']], edge: [[.35, 'prop3_crockA'], [.25, 'pillar'], [.2, 'prop4_idolS'], [.2, 'prop3_bonesA']], edgeP: .5,
      spots: [{ id: 'idol', name: '황금 우상의 방', x: 64, y: 60, r: 9, t: 9 }] }) }
};
for (const [id, z] of Object.entries(C4Z)) { C1Z[id] = z; if (!z.safe) { const a = c1Arrive(id, Object.keys(C1_GATES[id])[0]); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } if (!z.spawn) z.spawn = { x: 64, y: 66 }; ZONES[id] = z; }
try { Object.assign(WORLD.zones, { c4exile: [13, 7], c4hill: [14, 7], c4court: [15, 7], c4d6: [16, 7], c4d4: [17, 7], c4road: [13, 8], c4town: [14, 8], c4lake: [15, 8], c4d5: [16, 8], c4d3: [17, 8],
  c4silent: [13, 9], c4wheat: [14, 9], c4quarry: [15, 9], c4d2: [16, 9], c4d1: [17, 9] }); WORLD.towns.c4town = 1; } catch (_) { }
try { const B = {}; for (const k of C4_IDS) B[k] = k === 'c4town' ? 'c4town' : C4Z[k].cave ? 'c4cave' : 'c4field'; Object.assign(BGM_ZONE, B); } catch (_) { }   // 4장 전용 곡 (2026-12-16)
try { const t = STONES.find(s => s.id === 'topaz'); if (t) { t.where = '고원 신전 도시 바못 · 대신전 지하 성소'; t.foe = '우상의 가디언 · 대언자 헬렐'; } } catch (_) { }

/* ---------- 바못 사람들 (그림은 4장 3D 모델이 나오기 전까지 다른 장의 3D 사람을 빌려 씀) ---------- */
setTimeout(() => {
  const N4 = (id, name, spr, x, y, fx, lines) => { NPC_NAME[id] = name; return { id, name, spr, x, y, reach: 1.6, fx, lines }; };
  npcList(C4_TOWN, [
    N4('c4elihu', '성문 사제 야긴', 'npc_c4elihu', 58.6, 68.4, 1, () => '<p>빛이 함께하기를! 대언자 헬렐께서 이 도시에 오신 뒤로 밤이 사라졌소. 그분의 말씀이 곧 엘의 말씀이지.</p>'),
    N4('c4michal', '대장장이의 딸 미갈', 'npc_c4michal', 68.4, 66.4, -1, () => Q.c4dad ? '<p>아버지는 이제 망치 대신 기도를 드세요. …대언자가 아니라, 엘께요.</p>' : '<p>아버지는 "대언자는 신이 아니다, 우리와 같은 사람이다"라고 한마디 했을 뿐이에요. 그 말 한마디로 끌려갔어요.</p>'),
    N4('c4trader', '순례자 상인 나단', 'npc_c4nathan', 64.4, 74.4, 1, () => '<p>순례자들은 금을 바치러 오고, 나는 그들에게 빵을 팔지. 금은 신전으로 가고, 빵값은 해마다 오른다오.</p>')
  ]);
}, 0);

/* ---------- 4장 이야기 (제13~16단계) ---------- */
setTimeout(() => {
  const T = C4_TOWN, H = C1_TOWN, J = (n, txt) => `<p class="lore">— 아벨의 일지 ${n} —</p>${txt}`;
  STORY[13] = [
    { t: 'talk', npc: 'orna', zone: H, title: '길잡이 오르나에게 아벨의 소식 듣기', hint: '하울 마을 광장 · 제단 옆',
      d: `<p>카르세드에서 전갈이 왔네. 회색 망토를 따라 떠난 아벨에게서 석 달째 소식이 없다는구먼.</p><p>그런데 이상한 소문이 하나 들려. 동쪽 고원 너머에 밤이 없는 도시가 생겼다고. 그곳 사람들은 <b>대언자</b>라는 이를 엘처럼 섬긴다더군.</p><p>빛의 황옥… 첫째 날 지어진 빛이 사람의 손에 들리면, 가장 먼저 사람 자신을 비추고 싶어 하지. 가 보게. 사냥꾼의 숲 동쪽 끝에서 고원으로 오르는 길이 시작된다네.</p><p>…그리고 한 가지 더. 그 대언자가 바로 <b>아벨</b>이라고, 그가 신이 되었다고 수군거리는 이들이 있다네. 나는 믿고 싶지 않구먼. 소문의 진실을 자네 눈으로 보고 오게.</p>` },
    { t: 'go', zone: 'c4road', x: 64, y: 64, r: 10, title: '사냥꾼의 숲 동쪽 끝 너머 순례자의 길로 가기', hint: '카르세드 → 노예 농장 북쪽 → 사냥꾼의 숲 → 동쪽 끝' },
    { t: 'read', zone: 'c4road', x: 40, y: 64, name: '무너진 이정표', title: '무너진 이정표 살펴보기', hint: '순례자의 길 서쪽 · 빛기둥',
      d: `<p>"바못까지 반나절"이라고 새긴 돌이 넘어져 있다. 그 아래 기름종이에 싼 공책 한 권. 첫 장에 반듯한 글씨로 이름이 적혀 있다. <b>아벨</b>.</p>` + J(1, '<p class="lore">바못에 도착했다. 사람들이 너무 아프다. 해가 들지 않는 도시, 기침이 그치지 않는 아이들. 엘이여, 저를 통해 이들을 도우소서. 저는 아무것도 움켜쥐지 않겠습니다.</p>') },
    { t: 'kill', zone: 'c4road', n: 20, title: '길을 막은 광신 순례자와 짐승들 쫓아내기', hint: '순례자의 길 어디서든' },
    { t: 'talk', npc: 'c4elihu', zone: T, title: '바못의 성문 사제 야긴 만나기', hint: '순례자의 길 동쪽 끝 → 바못 · 우상의 광장',
      d: `<p>순례자시오? 잘 오셨소! 빛이 함께하기를. 이곳은 한때 어둠과 역병의 도시였소. 그런데 대언자 헬렐께서 오셔서 기도하시자, 해가 들고 병이 나았지.</p><p>그분은 처음엔 이름도 밝히지 않으셨소. 그러나 우리가 그분을 섬기자 엘께서 그분께 새 이름을 주셨다 하오. <b>헬렐</b>, 빛나는 자.</p>`,
      ch: [{ label: '대언자를 직접 뵐 수 있습니까?', reply: `<p>(야긴이 잠시 머뭇거린다.) 대언자께서는 대신전 깊은 곳에서 엘의 말씀을 받으시오. 얼굴을 뵌 사람은… 많지 않소. 대신 광장의 상을 보시오. 그분의 빛이 거기 있소.</p>` }] },
    { t: 'read', zone: T, x: 64, y: 60, name: '광장의 황금 우상', title: '우상의 광장 황금 상 앞에 서기', hint: '바못 · 광장 한가운데 빛기둥',
      d: `<p>금으로 입힌 사람의 상이 광장을 내려다본다. 두 팔을 벌린 채 이마에서 빛이 난다. 얼굴을 올려다본다. 낯익다. 카르세드에서 노예들을 풀어 주던 그 얼굴. <b>아벨</b>이다.</p><p>소문은 사실이었다. 엘을 섬기던 사람이, 사람들에게 신처럼 섬김을 받고 있다.</p>`,
      ch: [{ label: '금을 바치고 고개를 숙인다', reply: `<p>금을 내려놓자 상의 이마가 잠시 밝아진다. 사람들이 "빛이 그대를 받으셨다!" 하고 외친다. 그러나 당신 마음은 조금도 밝아지지 않는다.</p>` },
           { label: '고개를 숙이지 않는다', reply: `<p>등 뒤에서 수군거림이 들린다. "빛을 흐리는 자다." 경비병 하나가 당신 얼굴을 오래 바라본다.</p>` }] },
    { t: 'talk', npc: 'c4michal', zone: T, title: '대장장이의 딸 미갈의 이야기 듣기', hint: '바못 · 우상의 광장 동쪽',
      d: `<p>(소녀가 눈물을 훔치며 당신 소매를 잡고 광장 구석으로 끈다.) 방금… 보셨죠. 우리 아버지예요. 아까 고개를 안 숙이셨죠? 아버지도 그걸 봤어요.</p><p>아버지는 대장장이예요. 대언자의 상에 입힐 금을 녹이다가 "그분은 신이 아니야. 우리와 같은 사람이야"라고 한마디 했어요. 그 한마디로 <b>빛을 흐린 죄</b>래요.</p><p>아버지가 끌려가면서 외치는 거 들으셨죠? 황금 밀밭의 공물 창고를 보라고요. 거기 뭔가 있대요.</p>`,
      done: () => { Q.stage = 14; $('quest').dataset.sig = ''; persist(); toast('임무: 황금 밀밭의 공물 창고 살펴보기', 'gold'); } }
  ];
  STORY[14] = [
    { t: 'read', zone: 'c4wheat', x: 60, y: 56, name: '공물 창고', title: '황금 밀밭의 공물 창고 살펴보기', hint: '바못 남쪽 → 황금 밀밭 · 빛기둥',
      d: `<p>창고에는 밀자루가 천장까지 쌓여 있다. 도시 사람들 몫은 없다. 자루마다 같은 도장 — 이마에 빛을 단 사람 얼굴. 장부 사이에 아벨의 일지 한 장이 끼어 있다.</p>` + J(3, '<p class="lore">이제 사람들은 엘보다 내 말을 먼저 묻는다. 그편이 빠르니까. 엘께 여쭙고 기다리는 동안 아이가 죽을 수도 있지 않은가. 내가 대신 대답하면 된다. 엘도 기뻐하시겠지.</p>') },
    { t: 'kill', zone: 'c4wheat', n: 20, title: '밀밭의 공물 징수원 쫓아내기', hint: '황금 밀밭 어디서든' },
    { t: 'read', zone: 'c4d1', x: 64, y: 60, name: '남은 신자들의 제단', title: '밀밭 끝 우물 아래 지하 기도처 찾기', hint: '황금 밀밭 남동쪽 우물 → 지하 기도처 · 빛기둥',
      d: `<p>우물 아래 좁은 굴에 사람들이 숨어 있다. 등불 하나, 돌 제단 하나. 백발의 노인이 당신을 보고 손을 든다. "우리는 대언자가 아니라 엘께 기도하오. 그래서 숨어야 하지."</p><p>노인이 제단 밑에서 종이 한 장을 꺼낸다. "대언자가 처음 이 도시에 왔을 때, 여기서 함께 기도했소. 이건 그가 두고 간 거요."</p>` + J(2, '<p class="lore">기도했더니 아이가 나았다. 사람들이 엘이 아니라 내게 무릎을 꿇었다. 말렸지만, 마음 한구석이 따뜻했다. …이 따뜻함은 무엇인가.</p>') },
    { t: 'kill', zone: 'c4silent', n: 1, only: 'c4mbS', title: '침묵의 마을에서 혀가 묶인 촌장 쓰러뜨리기', hint: '순례자의 길 남쪽 → 침묵의 마을 · 불탄 광장',
      d: `<p>노인이 말했다. "침묵의 마을 사람들은 대언자를 의심했소. 경비병들이 그들의 혀를 묶었지. 촌장은 아직 거기 있소. 말 대신 종을 치면서."</p>` },
    { t: 'read', zone: 'c4quarry', x: 96, y: 92, name: '끌려온 사람들의 쇠사슬', title: '백석 채석장에서 끌려온 사람들 풀어 주기', hint: '황금 밀밭 동쪽 → 백석 채석장 · 남동쪽 빛기둥',
      d: `<p>흰 돌먼지를 뒤집어쓴 사람들이 쇠사슬에 묶여 있다. 사슬을 끊자 한 남자가 말한다. "대장장이 요압을 찾소? 공방으로 끌려갔다가, 거기서도 상을 부수려다 감옥으로 갔소."</p>` },
    { t: 'kill', zone: 'c4quarry', n: 20, title: '채석장의 집행자들 쫓아내기', hint: '백석 채석장 어디서든' },
    { t: 'kill', zone: 'c4d2', n: 1, only: 'c4mbF', title: '우상 공방의 공방장 쓰러뜨리기', hint: '백석 채석장 동쪽 끝 → 우상 공방 · 용광로' },
    { t: 'read', zone: 'c4d2', x: 64, y: 62, name: '식어 가는 용광로', title: '용광로 옆에서 아벨의 일지 찾기', hint: '우상 공방 · 용광로 빛기둥',
      d: `<p>용광로 옆 탁자에 틀이 놓여 있다. 상의 얼굴을 뜨는 틀이다. 틀 안쪽에 종이 한 장이 붙어 있다.</p>` + J(5, '<p class="lore">사람들이 빛을 잊지 않도록 상을 세운다. 얼굴은… 그들이 가장 잘 아는 얼굴로. 내 얼굴이면 어떤가. 그들에게 빛을 가져다준 얼굴이 아닌가.</p>') },
    { t: 'kill', zone: 'c4d3', n: 1, only: 'c4mbJ', title: '심판의 감옥에서 간수장 도엑 쓰러뜨리기', hint: '우상 공방 동쪽 끝 → 심판의 감옥' },
    { t: 'read', zone: 'c4d3', x: 64, y: 64, name: '빈 감방의 벽', title: '감방에서 대장장이 요압 구하기', hint: '심판의 감옥 · 감방 빛기둥',
      d: `<p>감방 구석에서 대장장이 요압이 고개를 든다. "미갈이 보냈소? …고맙소." 그가 벽을 가리킨다. 벽에 붙은 종이, 대언자가 간수에게 내린 명령문이라 했다. 뒷면에 다른 글씨가 있다.</p>` + J(6, '<p class="lore">의심하는 자들 때문에 빛이 흐려진다. 그들은 빛을 해치는 자들이다. 심판해야 한다. …엘이 그렇게 말씀하셨다. 분명히 그렇게 들었다.</p>') },
    { t: 'talk', npc: 'c4michal', zone: T, title: '미갈에게 아버지 소식 전하기', hint: '바못 · 우상의 광장 동쪽',
      d: `<p>아버지! (미갈이 요압의 품에 뛰어든다.) …아빠, 손이 왜 이래요.</p><p>요압이 말한다. "괜찮다. 망치는 다시 들면 된다. 그런데 가디언이여, 감옥에서 들었소. 대언자가 기도하던 밤에, 회색 망토의 사내가 그의 방에 찾아와 돌을 주었다고. 그 사내는 거울 호수 쪽으로 사라졌다 하오."</p>`,
      done: () => { Q.c4dad = 1; Q.stage = 15; $('quest').dataset.sig = ''; persist(); toast('임무: 거울 호수의 순례자 천막에서 회색 망토의 흔적 찾기', 'gold'); } }
  ];
  STORY[15] = [
    { t: 'read', zone: 'c4lake', x: 40, y: 92, name: '물가의 순례자 천막', title: '거울 호수의 순례자 천막 살펴보기', hint: '바못 동쪽 → 거울 호수 · 남서쪽 빛기둥',
      d: `<p>버려진 천막 하나. 회색 털실 몇 가닥이 말뚝에 걸려 있다. 바닥에 아벨의 일지 한 장이 젖은 채 떨어져 있다.</p>` + J(4, '<p class="lore">회색 망토의 그가 돌 하나를 주었다. 노란 빛의 돌. 내가 말할 때마다 빛난다. 이것이 엘이 나를 택하셨다는 표시다. 그는 "그대가 곧 빛이 될 것"이라 했다.</p>') },
    { t: 'kill', zone: 'c4lake', n: 20, title: '호숫가의 빛의 사제들 쫓아내기', hint: '거울 호수 어디서든' },
    { t: 'read', zone: 'c4d4', x: 64, y: 62, name: '먼지 덮인 엘의 제단', title: '추방자의 협곡 아래 버려진 옛 성소 찾기', hint: '순례자의 길 북쪽 → 추방자의 협곡 → 북쪽 굴 → 버려진 옛 성소 · 빛기둥',
      d: `<p>먼지가 손가락 마디만큼 쌓인 제단. 바못 사람들이 대신전을 지은 뒤로 아무도 오지 않은 엘의 옛 성소다. 제단 위에 마지막 일지가 놓여 있다. 글씨가 심하게 떨린다.</p>` + J(7, '<p class="lore">엘은 더 이상 이 제단에서 말하지 않는다. 이제 그는 내 입으로만 말한다. 아니, 내가 곧—</p><p>(글이 끊겨 있다. 그 아래 잉크가 번진 자리에 한 줄이 희미하게 남아 있다.)</p><p class="lore">…나는 아무것도 움켜쥐지 않겠다고 했었는데.</p>') },
    { t: 'kill', zone: 'c4hill', n: 1, only: 'c4mbT', title: '봉화 언덕의 빛의 탑지기 쓰러뜨리기', hint: '바못 북쪽 → 봉화 언덕 · 빛의 탑 (또는 거울 호수 동쪽 → 반사의 미궁 → 봉화 언덕)' },
    { t: 'kill', zone: 'c4court', n: 25, title: '대신전 앞뜰의 경비병들 쓰러뜨리기', hint: '봉화 언덕 동쪽 → 대신전 앞뜰 어디서든' },
    { t: 'kill', zone: 'c4court', n: 1, only: 'c4mbG', title: '대신전 정문의 경비대장 쓰러뜨리기', hint: '대신전 앞뜰 · 대신전 정문' },
    { t: 'boss', zone: 'c4d6', type: 'helel', title: '대신전 지하 성소에서 대언자 헬렐 막기', hint: '대신전 앞뜰 동쪽 끝 → 대신전 지하 성소' }
  ];
  // 2026-12-20 4장 마무리: 예전 4장(루멘 교역도시 · 이반·하멜)의 보고 단계가 남아 있어, 이제는 갈 수 없는 곳으로 보내 장이 끝나지 않았다. 바못으로 돌아가는 이야기로 바꾼다
  const old16 = (STORY[16] || []).filter(s => s.t === 'purify' || s.t === 'equip');
  STORY[16] = [
    { t: 'talk', npc: 'c4elihu', zone: T, title: '바못으로 돌아가 야긴 만나기', hint: '대신전 지하 성소 → 바못 · 우상의 광장',
      d: `<p>(성문 사제 야긴이 금이 간 황금 상 앞에 무릎을 꿇고 있다. 상의 이마에서 빛이 꺼져 있다.)</p><p>…대언자께서 쓰러지셨다는 소식을 들었소. 아니, 아벨이라 불러야겠지. 나는 그분 얼굴을 한 번도 똑바로 본 적이 없소. 상만 올려다봤지.</p><p>우리가 그분을 섬길수록 그분은 더 높이 올라가셨고, 우리는 더 낮게 엎드렸소. 빛을 받은 건 우리였는데, 우리는 그 감사를 사람에게 바쳤던 거요.</p>`,
      ch: [{ label: '빛은 그를 통해 왔을 뿐, 그의 것이 아니었습니다', reply: `<p>(야긴이 오래 고개를 끄덕인다.) 그래, 그 말이 맞소. 오늘부터 이 광장에서 나는 상이 아니라 하늘을 보겠소.</p>` }] },
    { t: 'talk', npc: 'c4michal', zone: T, title: '미갈에게 마지막 소식 전하기', hint: '바못 · 우상의 광장 동쪽',
      d: `<p>(미갈의 아버지가 대장간 앞에서 망치를 고쳐 쥐고 있다. 미갈이 당신을 보고 달려온다.)</p><p>들었어요. 대언자가… 그 사람이 마지막엔 원래 얼굴로 돌아갔다고요. 아버지가 그러셨어요. "저 사람도 처음엔 우리처럼 아무것도 없는 사람이었다."</p><p>아버지가 저 상을 녹여서 마을 우물에 쓸 두레박 쇠고리를 만든대요. 다시는 사람을 우러러보는 데 쓰지 않겠대요. 이거, 바닥에 떨어져 있던 거예요. 노란 돌이 박혀 있었는데… 가디언님 거죠?</p>`,
      done: () => { toast('하울 마을 제단으로 돌아가 황옥을 정화하세요', 'gold'); } },
    ...old16
  ];
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage < 13 || Q.stage > 16) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage === 16) showDialog('길잡이 오르나', sub, `<p>빛의 황옥이 맑아졌구먼. 아벨은 처음부터 나쁜 사람이 아니었어. 아무것도 움켜쥐지 않겠다던 사람이었지. 그런데 받은 감사를 하나씩 손에 쥐다 보니, 결국 엘의 자리까지 쥐고 말았네.</p><p>우상은 금으로만 만드는 게 아니야. 내가 중심이 되는 순간, 무엇이든 우상이 되지. …받게. 그리고 잊지 말게. 빛은 비추라고 있는 것이지, 바라보라고 있는 게 아니라네.</p>`,
      [{ label: '받기', fn: () => { P.gold += 3200; P.pots.hp += 5; P.pots.mp += 5; Q.stage = 17; persist(); toast('제4장 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); try { stvCh5(); } catch (e) { console.warn('stv', e); } } }]);
    else ot();
  };
}, 70);
// 의뢰 단계 중 '특정 보스만' 세는 단계 (only)
{ const sk = storyKill; storyKill = function (m) { const s = storyCur(); if (s && s.t === 'kill' && s.only && m && m.type !== s.only) return; return sk.apply(this, arguments); }; }
// 헬렐의 마지막 말 (황옥이 이마에서 빠지고, 우상이 무너지며 아벨이 제 모습으로 돌아와 숨을 거둔다)
let C4_LAST = 0;
{ const k0 = kill; kill = function (m) { if (m && m.type === 'helel' && zoneId === 'c4d6' && Q.stage === 15) C4_LAST = 1; return k0.apply(this, arguments); }; }
{ const sg = stoneGain; stoneGain = function (id) {
    if (!(id === 'topaz' && C4_LAST)) return sg.apply(this, arguments); C4_LAST = 0;
    DLG_MODE = 'npc'; showDialog('아벨', '대신전 지하 성소', `<p>(노란 보석이 그의 이마에서 떨어진다. 그를 감싸던 금빛이 갈라지며 부서진다. 금 껍데기 속에서 여윈 사람이 무너지듯 주저앉는다. 아벨이다.)</p><p>…그대구려. …보지 마시오. 이런 꼴.</p><p>나… 정말, 돕고 싶었소. 그 아이가 눈을 떴을 때… 어찌나 기쁘던지. 나도 울고, 요압도 울고.</p><p>그런데… 그 손들이 좋았소. 고맙다고, 나를 붙잡던 손들이. 그게 사라질까 봐… 무서웠소. 너무, 무서웠소.</p><p>미갈이… 나를, 아저씨라고 불렀는데. 요압은, 끝까지… 아벨이라고, 불러 줬는데. 미안하다고… 미안하다고, 전해 주시오.</p><p>나는, 엘이 아니오. …난, 그저 사람이오.</p><p>…엘이여. 저를… 용서하소서.</p><p>(아벨이 눈을 감는다. 성소에 오랜만에, 어둠이 내린다. 그 어둠이 이상하게 편안하다.)</p>`,
      [{ label: '…', fn: () => { closeDialog(); toast('아벨이 숨을 거두었습니다', 'gold'); tgStoneDrop(id, sg); } }]); }; }
// after 헬렐 the next step is 오르나 (purify)
{ const t0 = toast; toast = function (msg) { if (msg === '하울 마을의 오르나에게 돌아가세요.' && zoneId === 'c4d6') msg = '하울 마을 제단으로 돌아가 빛의 황옥을 정화하세요.'; return t0.apply(this, [msg, ...[].slice.call(arguments, 1)]); }; }
// the quest arrow from 하울 / 1·2장 to 4장 goes the long way through 3장
if (typeof qaZoneRoute === 'function') { const qz = qaZoneRoute; qaZoneRoute = function (to) { if (to && to.startsWith('c4') && zoneId.startsWith('c1')) return qz.call(this, 'c2river'); return qz.apply(this, arguments); }; }
/* ---------- 제단으로 오르는 계단식 단 (2026-12-16): 높은 곳에서 드리는 제단 — 땅이 실제로 단마다 높아진다 ----------
   2장 큰 제단 (입구 → 제단 마당 → 제단 꼭대기) · 4장 대신전 앞뜰 (남쪽 문 → 세 단 → 대신전 정문).
   엔진의 높이 체계(HGT·RAMP·hAt)를 그대로 쓴다: 캐릭터·몬스터·소품·효과가 단 위에서 함께 올라가고, 옹벽은 넘을 수 없으며 가운데 돌계단으로만 오르내린다.
   한 단 = 높이 2칸(LV 24 × 2 = 48px), 계단은 2칸 깊이. 옹벽 면은 3D 옹벽에서 떠낸 돌 질감(tex_terf_c2/c4)을 면 방향으로 깔아 그린다. */
const TERRACE = {
  c2great: { sfx: 'c2', rows: [31, 21], gap: [22, 26], lv: 24, tread: '#a88e70', cheek: '#8a7258' },
  c4court: { sfx: 'c4', rows: [90, 74, 58], gap: [61, 67], avenue: [60, 68, 34, 124], lv: 24, tread: '#b8b2a4', cheek: '#9a9488' }
};
const terRows = T => T.rows.slice().sort((a, b) => b - a);
const terLevel = (T, y) => { let h = 0; for (const r of T.rows) if (y < r) h += 2; return h; };
function terraceBuild(id) {
  const T = TERRACE[id]; if (!T) return;
  const [g0, g1] = T.gap;
  if (T.avenue) { const [ax0, ax1, ay0, ay1] = T.avenue;   // a straight way up the middle, open from the bottom gate to the top
    for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) { const i = y * N + x; block[i] = 0; treeTile[i] = 0; if (tile[i] === 4 || tile[i] === 3) tile[i] = 0; }
    for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if ((o.k === 'prop' || o.k === 'tree') && !o.gate && o.x >= ax0 - .5 && o.x <= ax1 + .5 && o.y >= ay0 && o.y <= ay1 && !(o.spr || '').startsWith('prop4_pillar')) statics.splice(k, 1); } }
  // the stairs and their landings stand clear; nothing straddles a terrace edge
  const clearAt = (x, y) => { const i = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N) return; block[i] = 0; treeTile[i] = 0; };
  for (const r of T.rows) {
    for (let y = r - 1; y <= r + 2; y++) for (let x = g0; x <= g1; x++) clearAt(x, y);
    for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k !== 'prop' && o.k !== 'tree') continue; if (o.gate) continue;
      const fx = Math.floor(o.x), fy = Math.floor(o.y), w = o.w || 1, d = o.d || 1;
      const onStair = fx + w > g0 - 2 && fx <= g1 + 2 && fy + d > r - 3 && fy <= r + 2, straddle = fy < r && fy + d > r;
      if (onStair || straddle) { if (o.k === 'prop' && !o.ground) for (let yy = fy; yy < fy + d; yy++) for (let xx = fx; xx < fx + w; xx++) clearAt(xx, yy); statics.splice(k, 1); } }
  }
  statics.unshift({ k: 'tdraw', ground: 1, x: -99, y: -99, w: 1, d: 1 });   // draws the raised ground first among the ground layer
}
// heights: every row north of a terrace edge is two levels higher; the stair is two ramp tiles rising toward −y
function terraceApply() {
  const T = TERRACE[zoneId]; if (!T) return false;
  HGT.fill(0); RAMP.fill(0); if (typeof TPL !== 'undefined') TPL.fill(0);
  for (let y = 0; y < N; y++) HGT.fill(terLevel(T, y), y * N, y * N + N);
  const [g0, g1] = T.gap;
  for (const r of T.rows) { const L = terLevel(T, r);
    for (let x = g0; x <= g1; x++) { HGT[(r + 1) * N + x] = L; RAMP[(r + 1) * N + x] = 4; HGT[r * N + x] = L + 1; RAMP[r * N + x] = 4; } }
  TERR = true; LV = T.lv; TERR_OCC = []; return true;
}
// one stair climbs two tiles: a ramp may lead straight onto the next ramp of the same stair
{ const so = stepOk; stepOk = function (i, j) {
    if (TERR && i !== j && RAMP[i] && RAMP[i] === RAMP[j] && TERRACE[zoneId]) { const r = RAMP[i], dx = j % N - i % N, dy = ((j / N) | 0) - ((i / N) | 0);
      const ux = r === 1 ? 1 : r === 2 ? -1 : 0, uy = r === 3 ? 1 : r === 4 ? -1 : 0;
      if (dx === ux && dy === uy) return HGT[j] === HGT[i] + 1; if (dx === -ux && dy === -uy) return HGT[j] === HGT[i] - 1; }
    return so(i, j); }; }
// clicks land on whichever terrace they point at
{ const wv = worldFromView; worldFromView = function (px, py) {
    const T = TERRACE[zoneId]; if (!T || !TERR) return wv(px, py);
    const base = (X, Y) => { const a = (X - camOX) / HW, b = (Y - camOY) / HH; return [(a + b) / 2, (b - a) / 2]; };
    for (let h = 2 * T.rows.length; h >= 0; h--) { const [x, y] = base(px, py + h * LV); if (x >= 0 && y >= 0 && x < N && y < N && Math.abs(hAt(x, y) - h) < .55) return [x, y]; }
    return base(px, py); }; }
{ const rg = renderGround; renderGround = function () { LV = 30; const r = rg.apply(this, arguments); terraceApply(); return r; }; }
{ const tb = terrBake; terrBake = function () { if (TERRACE[zoneId]) { TERR_OCC = []; return; } return tb.apply(this, arguments); }; }
{ const lz = loadZone; loadZone = function (id) { if (TERRACE[zoneId]) { TERR = false; LV = 30; } const r = lz.apply(this, arguments); try { terraceBuild(id); } catch (e) { console.warn('terrace', e); } return r; }; }
// drawing: the flat ground is already painted; each terrace band is painted again lifted, then the retaining walls, shadows and stairs
function terraceDraw(c) {
  const T = TERRACE[zoneId]; if (!T || !TERR) return;
  const rows = terRows(T), K = rows.length, [g0, g1] = T.gap, S = (x, y, h) => [(x - y) * HW + camOX, (x + y) * HH + camOY - h * LV];
  const poly = pts => { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const onScr = pts => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 > -40 && x0 < VW + 40 && y1 > -40 && y0 < VH + 40; };
  const base = (dy) => {
    if (!ZONE.big) { c.drawImage(ground, camOX - N * HW, camOY + dy); return; }
    for (const ch of BM.cache.values()) { const X = camOX + ch.left, Y = camOY + ch.top + dy; if (X > VW || Y > VH || X + ch.cv.width < 0 || Y + ch.cv.height < 0) continue; c.drawImage(ch.cv, X, Y); } };
  // 1. raised bands, lowest first (band k: rows between edge k+1 and edge k)
  for (let k = 0; k < K; k++) { const yb = rows[k], ya = k + 1 < K ? rows[k + 1] : 0, h = 2 * (k + 1), q = [S(0, ya, h), S(N, ya, h), S(N, yb, h), S(0, yb, h)];
    if (!onScr(q)) continue;
    c.save(); poly(q); c.clip(); c.fillStyle = T.tread; c.fill(); base(-h * LV); c.fillStyle = `rgba(255,248,228,${.025 * h})`; c.fill(); c.restore(); }
  const TX = SPR['tex_terf_' + T.sfx], pat = TX && (c.__terPat && c.__terPatK === TX ? c.__terPat : (c.__terPatK = TX, c.__terPat = c.createPattern(TX.img, 'repeat')));
  // a stone face between two points along one map axis: tex runs along the edge, layers level
  const face = (a1, a2, b2, b1, slope, shadeA) => {
    c.save(); poly([a1, a2, b2, b1]); c.clip();
    if (pat) { const sc = 2 * LV / 200; c.translate(a1[0], a1[1]); c.transform(sc, sc * slope, 0, sc, 0, 0); c.fillStyle = pat; c.fillRect(-8 / sc, -8 / sc, (Math.abs(a2[0] - a1[0]) + 16) / sc, (Math.abs(b1[1] - a1[1]) + Math.abs(a2[1] - a1[1]) + 40) / sc); c.setTransform(c.getTransform()); }
    c.restore(); c.save(); poly([a1, a2, b2, b1]); c.clip();
    const top = Math.min(a1[1], a2[1]), bot = Math.max(b1[1], b2[1]), gr = c.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, 'rgba(255,248,230,.06)'); gr.addColorStop(1, `rgba(10,8,6,${shadeA})`); c.fillStyle = gr; c.fillRect(Math.min(a1[0], b1[0], a2[0]) - 2, top - 2, Math.abs(a2[0] - a1[0]) + 4 + Math.abs(b2[0] - a2[0]), bot - top + 4);
    c.restore();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...b1); c.lineTo(...b2); c.stroke();                 // dark foot
    c.strokeStyle = 'rgba(255,250,236,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a1[0], a1[1] + 1); c.lineTo(a2[0], a2[1] + 1); c.stroke();   // lit coping
  };
  const shade = (b1, b2, vx, vy, a) => { c.fillStyle = `rgba(0,0,0,${a})`; poly([b1, b2, [b2[0] + vx, b2[1] + vy], [b1[0] + vx, b1[1] + vy]]); c.fill(); };
  // the walls are drawn from the back (highest) edge toward the front, so a nearer wall always covers what lies behind it
  const segs = (r, hi, lo) => [[0, g0], [g1 + 1, N]].map(([x0, x1]) => ({ x0, x1, a1: S(x0, r, hi), a2: S(x1, r, hi), b1: S(x0, r, lo), b2: S(x1, r, lo) }));
  for (let k = K - 1; k >= 0; k--) { const r = rows[k], hi = 2 * (k + 1), lo = 2 * k;
    // the right map edge of this band (faces +x)
    { const ya = k + 1 < K ? rows[k + 1] : 0, a1 = S(N, ya, hi), a2 = S(N, r, hi), b1 = S(N, ya, 0), b2 = S(N, r, 0); if (onScr([a1, a2, b1, b2])) face(a1, a2, b2, b1, -.5, .45); }
    for (const s of segs(r, hi, lo)) { if (s.x1 <= s.x0 || !onScr([s.a1, s.a2, s.b1, s.b2])) continue; shade(s.b1, s.b2, -HW * .34, HH * .34, .22); face(s.a1, s.a2, s.b2, s.b1, .5, .3); }
    // the stair: two tiles deep, 8 steps, stone cheeks on both sides
    const xa = g0, xb = g1 + 1, n = 8, d = 2 / n;
    if (!onScr([S(xa, r, hi), S(xb, r + 2, lo), S(xa, r + 2, lo), S(xb, r, hi)])) continue;
    shade(S(xb, r, lo), S(xb, r + 2, lo), HW * .34, HH * .34, .18);
    for (let s = n - 1; s >= 0; s--) { const yf = r + 2 - s * d, yk = yf - d, h0 = lo + s * d, h1 = h0 + d;
      const t1 = S(xa, yf, h1), t2 = S(xb, yf, h1), t3 = S(xb, yk, h1), t4 = S(xa, yk, h1);
      c.save(); poly([t1, t2, t3, t4]); c.clip(); c.fillStyle = T.tread; c.fill();
      if (pat) { c.globalAlpha = .55; c.translate(t1[0], t1[1]); const sc = .16; c.transform(sc, sc * .5, 0, sc, 0, 0); c.fillStyle = pat; c.fillRect(-60, -200, 2400, 900); }
      c.restore(); c.fillStyle = 'rgba(255,250,236,.12)'; poly([t1, t2, t3, t4]); c.fill();
      const r1 = S(xa, yf, h0), r2 = S(xb, yf, h0);                                                   // riser
      c.save(); poly([t1, t2, r2, r1]); c.clip(); c.fillStyle = T.cheek; c.fill(); if (pat) { c.globalAlpha = .5; c.translate(r1[0], r1[1] - 12); const sc = .12; c.transform(sc, sc * .5, 0, sc, 0, 0); c.fillStyle = pat; c.fillRect(-60, -40, 3200, 400); }
      c.restore(); c.fillStyle = 'rgba(20,14,10,.28)'; poly([t1, t2, r2, r1]); c.fill();
      c.strokeStyle = 'rgba(255,250,236,.38)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...t1); c.lineTo(...t2); c.stroke(); }
    // cheeks: thin stone walls rising a little above the steps, the east one shows its outer face
    for (const [cx, outer] of [[xa, 0], [xb - .32, 1]]) { const up = .4;
      const p1 = S(cx, r, hi + up), p2 = S(cx + .32, r, hi + up), p3 = S(cx + .32, r + 2, lo + up), p4 = S(cx, r + 2, lo + up);
      const e1 = S(cx + .32, r, outer ? lo : hi), e2 = S(cx + .32, r + 2, lo);
      face(p2, p3, e2, outer ? e1 : S(cx + .32, r, hi), -.5, .38);                                         // the face toward +x
      const f1 = S(cx, r + 2, lo), f2 = S(cx + .32, r + 2, lo); c.fillStyle = T.cheek; poly([p4, p3, f2, f1]); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill();   // the front end
      c.fillStyle = T.tread; poly([p1, p2, p3, p4]); c.fill(); c.fillStyle = 'rgba(255,250,236,.22)'; c.fill(); }   // the coping on top
  }
}
{ const dp = drawProp; drawProp = function (c, o) { if (o && o.k === 'tdraw') { try { terraceDraw(c); } catch (e) { if (!window.__terErr) { window.__terErr = 1; console.warn('terraceDraw', e); } } return; } return dp.apply(this, arguments); }; }

/* ---------- 소품 겹침 정리 (2026-12-16) ----------
   뿌리를 넓게 뻗은 죽은 나무가 바로 곁의 바위·뼈 위로 뿌리를 덮어 그려지던 것: 나무 발치(2.5칸)의 작은 바위·뼈·가시덤불은 걷고, 절벽이나 다른 큰 나무와 붙어 있으면 그 나무를 세우지 않는다.
   사막 벽마다 서 있던 무너진 수로 아치(게이트처럼 보임)는 지역에서 걷어 낸다. */
{ const ROOTS = /^prop3_dead[AB]/, ARCH = /^prop3_aquaA/;
  const lz = loadZone; loadZone = function (id) { const r = lz.apply(this, arguments);
    try { const props = statics.filter(o => o.k === 'prop' && !o.ground && !o.gate && o.spr);
      const drop = new Set(props.filter(o => ARCH.test(o.spr)));
      // a dead tree keeps its ground clear: small rocks, bones and thorns at its feet go; beside a cliff or another dead tree the tree itself goes
      const BIG = /cliff|dead|pine|oak|swampT|cypA|oliveA|house|hall|shelter|tower|temple|bld_|sleep/;   // 2026-12-18 건물·잠든 사람 곁의 마른 나무는 나무 쪽을 뺀다
      for (const t of props) { if (!ROOTS.test(t.spr) || drop.has(t)) continue;
        const nb = props.filter(o => o !== t && !drop.has(o) && Math.hypot(o.x - t.x, o.y - t.y) < 2.6);
        if (nb.some(o => BIG.test(o.spr))) drop.add(t); else for (const o of nb) drop.add(o); }
      if (drop.size) for (let k = statics.length - 1; k >= 0; k--) if (drop.has(statics[k])) statics.splice(k, 1);
    } catch (e) { console.warn('declutter', e); }
    return r; }; }

/* ---------- 세로 모바일 화면 균형 (2026-12-16): 임무 창을 가로 화면처럼 한 줄로 줄여(누르면 펼침), 보스 체력바가 화면 가운데까지 내려오지 않고 위쪽에 자리 잡게 ---------- */
{ const st = document.createElement('style');
  st.textContent = '@media (max-width:640px) and (orientation:portrait){'
    + '#questWin{width:auto!important;max-width:max(150px,calc(100vw - 198px));min-height:0!important;height:auto!important;cursor:pointer}'
    + '#questWin:not(.qopen) .wtitle{display:none}'
    + '#questWin:not(.qopen) #quest{display:flex;align-items:center;gap:6px;padding:4px 9px!important;font-size:11.5px!important;line-height:1.3!important}'
    + "#questWin:not(.qopen) #quest::before{content:'';flex:none;width:6px;height:6px;transform:rotate(45deg);background:#ecd08f;box-shadow:0 0 5px #ecd08f}"
    + '#questWin:not(.qopen) #quest .qt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#questWin:not(.qopen) #quest small{display:none}'
    + '#questWin:not(.qopen) .qStones{margin:0!important;padding:0!important;border:0!important;flex:none}'
    + '#questWin:not(.qopen) .qStones .gem{display:none}'
    + '#questWin.qopen{width:min(300px,78vw)!important;max-width:none}}';
  document.head.appendChild(st); }

/* ---------- 근접 기본 공격 임팩트를 모션에 맞추기 (2026-12-16) ----------
   맞는 순간에 휘두른 동작의 모양 그대로 베인 자국이 남는다: 견습기사는 어깨 위에서 내려 긋는 사선, 대검은 내려찍기, 창은 찌르기, 쌍검은 X자, 주먹·망치는 충격파.
   흔한 반원 부채꼴(fx_slash)을 대신하고, 아주 짧은 역경직(0.045초)과 짧은 흰 번쩍임으로 '그 동작에 맞았다'가 읽히게 한다. */
const IMPX_CUT = { sword_0: 'diag', sword_1: 'chop', lance_0: 'thrust', rogue_1: 'fist', mech_0: 'blunt', mech_1: 'blunt', tamer_0: 'none', mage_1: 'claw' };   // 2026-12-18 권법가는 주먹 충격(검 X자 대신), 드루이드 곰은 발톱(검 내려베기 대신)   // 2026-12-18 조련사는 채찍: 할퀴기 자국(드루이드) 대신 채찍 자국
const IMPX_COL = { sword_0: '232,238,246', sword_1: '255,226,176', lance_0: '232,240,176', rogue_1: '255,233,192', mech_0: '191,232,255', mech_1: '255,224,138', tamer_0: '236,206,160', mage_1: '200,180,255' };
let IMPX = null;
function cutFx(t, cut, rgb) {   // 2026-12-16 선으로 그리던 베인 자국 → 실제 효과 그림 (동작 모양은 그대로)
  const fdx = P.fdx || 1, fdy = P.fdy || 0, z = (t.def && t.def.h || 40) * .5, r = Math.atan2((fdx + fdy) * .5, fdx - fdy), s = (fdx - fdy) >= -.05 ? 1 : -1;
  const F = (k, o) => { try { fx(k, t.x, t.y, Object.assign({ quiet: true, silent: true, z, cap: 16 }, o)); } catch (_) { } };
  if (cut === 'diag') F('sw_slash', { size: 96, rot: s > 0 ? .75 : -.75, flip: s < 0, alpha: .95 });
  else if (cut === 'chop') { F('sw_slash', { size: 100, rot: Math.PI / 2 * s, flip: s < 0, alpha: .95 }); F('sw_impact', { z: 6, size: 64, alpha: .7 }); }
  else if (cut === 'thrust') F('ln_pierce', { size: 120, rot: r, alpha: .9 });
  else if (cut === 'x') { F('sw_slash', { size: 86, rot: .75, alpha: .9 }); later(.045, () => F('sw_slash', { size: 86, rot: -.75, flip: true, alpha: .9 })); }
  else if (cut === 'fist') { F('gn_impact', { size: 62, alpha: .85 }); F('fx63_4', { size: 70, alpha: .55 }); }   // a fist: the blow and a short ring of ki
  else if (cut === 'none') { }   // 연금술사: 기술마다 제 타격 그림이 따로 있다
  else if (cut === 'whip') { F('sw_slash', { size: 80, rot: r + .5 * s, flip: s < 0, alpha: .7 }); F('gn_impact', { size: 40, alpha: .55 }); }   // a thin lash and the crack where it bites
  else if (cut === 'claw') F('tm_claw', { size: 78, rot: r + .4 * s, flip: s < 0, alpha: .9 });
  else F('gn_impact', { size: 70, alpha: .85 });
  stopFrame(.045); t.flash = Math.min(t.flash || 0, .05);
}
function drawCut(c, e) {
  const X = isoX(e.x, e.y), Y = isoY(e.x, e.y) - e.hh, sx = (e.fdx - e.fdy) * HW, sy = (e.fdx + e.fdy) * HH, L = Math.hypot(sx, sy) || 1, f = [sx / L, sy / L], s = f[0] >= -.05 ? 1 : -1;
  const R = 30, k = e.t / e.dur, sweep = Math.min(1, e.t / .05), fade = k < .3 ? 1 : 1 - (k - .3) / .7;
  c.globalCompositeOperation = 'lighter';
  // one cut: a thin tapered crescent from A to B, revealed along its length as the blade passes, a soft glow around a white core
  const stroke = (A, B, bulge, W, col) => {
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl * bulge, ny = dx / dl * bulge;
    const Q = q => { const u = 1 - q; return [u * u * A[0] + 2 * u * q * (mx + nx) + q * q * B[0], u * u * A[1] + 2 * u * q * (my + ny) + q * q * B[1]]; };
    const shape = w => { const n = 16, top = [], bot = [];
      for (let i = 0; i <= n; i++) { const q = i / n * sweep, p = Q(q), p2 = Q(Math.min(1, q + .02)), tx = p2[0] - p[0], ty = p2[1] - p[1], tl = Math.hypot(tx, ty) || 1, ww = w * Math.pow(Math.sin(Math.PI * i / n), .8) + .3;
        top.push([p[0] - ty / tl * ww, p[1] + tx / tl * ww]); bot.push([p[0] + ty / tl * ww, p[1] - tx / tl * ww]); }
      c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); };
    const w = W * (1 + .5 * k);
    shape(w * 2.4); c.fillStyle = `rgba(${col},${.32 * fade})`; c.fill();
    shape(w); c.fillStyle = `rgba(${col},${.8 * fade})`; c.fill();
    shape(w * .38); c.fillStyle = `rgba(255,255,255,${fade})`; c.fill();
  };
  const at = (a, b) => [X + a * R * s, Y + b * R];
  const col = e.rgb || '235,240,250';
  if (e.cut === 'diag') stroke(at(-.62, -.7), at(.7, .5), 7, 2.2, col);                         // over the shoulder, down across the body
  else if (e.cut === 'chop') { stroke(at(.12, -.95), at(-.02, .62), 5, 2.8, col); if (k > .08) { const r = 16 + 34 * k; c.strokeStyle = `rgba(${col},${.45 * fade})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y + e.hh + 2, r, r * .45, 0, 0, Math.PI * 2); c.stroke(); } }
  else if (e.cut === 'thrust') { const A = [X - f[0] * R * .8, Y - f[1] * R * .8], B = [X + f[0] * R * .55, Y + f[1] * R * .55]; stroke(A, B, 0, 2, col); const r = 5 + 14 * k; c.strokeStyle = `rgba(${col},${.8 * fade})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(B[0], B[1], r, r * .75, 0, 0, Math.PI * 2); c.stroke(); }
  else if (e.cut === 'x') { stroke(at(-.6, -.62), at(.62, .5), 5, 1.8, col); if (e.t > .045) stroke(at(.6, -.62), at(-.62, .5), -5, 1.8, col); }
  else if (e.cut === 'claw') for (let i = -1; i <= 1; i++) stroke(at(-.5 + i * .22, -.6), at(.45 + i * .22, .45), 4, 1.3, col);
  else { const r = 8 + 34 * Math.min(1, k * 1.6); c.strokeStyle = `rgba(${col},${.9 * fade})`; c.lineWidth = 3.5 * fade + 1; c.beginPath(); c.ellipse(X, Y, r, r * .62, 0, 0, Math.PI * 2); c.stroke();   // blunt: a shock ring
    c.fillStyle = `rgba(255,255,255,${.75 * Math.max(0, 1 - k * 3)})`; c.beginPath(); c.arc(X, Y, 8, 0, Math.PI * 2); c.fill(); }
  c.globalCompositeOperation = 'source-over';
}
// the class reworks wrap fx once when the game starts (after this file has run), so the hook goes on at the first basic attack, outside all of them
function impxHook() { if (fx.__impx) return; const FXI = fx;
  fx = function (key, x, y, o) {
    if (key === 'fx_slash' && IMPX && time <= IMPX.until && Math.hypot(x - IMPX.t.x, y - IMPX.t.y) < .35) { const I = IMPX; IMPX = null; try { cutFx(I.t, I.cut, I.rgb); } catch (e) { console.warn('cutFx', e); } return; }
    return FXI.apply(this, arguments); };
  fx.__impx = 1; }
{ const BA = basicAttack; basicAttack = function (t) {
    try { impxHook(); const k = P.cls + '_' + P.form, b = curForm().basic, cut = IMPX_CUT[k];
      IMPX = cut && b && b.type === 'melee' && t && t.alive && mainSkillIdx() < 0 ? { t, cut, rgb: IMPX_COL[k], from: time, until: time + (b.delay ?? .15) + .12 } : null; } catch (_) { IMPX = null; }
    return BA.apply(this, arguments); }; }

/* ---------- 임무 방향 화살표: 발밑 반원 고리 (2026-12-16) ----------
   발밑 노란 삼각형 대신, 캐릭터 발치를 감싸는 금빛 반원 고리가 갈 쪽을 향해 돌고, 고리 한가운데 밖으로 화살촉이 선다.
   양 끝은 옅어지고, 빛줄기가 고리 양 끝에서 화살촉 쪽으로 흘러든다. 땅에 눕혀 그려 원근이 맞는다. */
qaDraw = function (c) {
  if (!P || !started) return;
  if (time - QA.t > .25) { QA.t = time; try { QA.tgt = qaTarget(); } catch (_) { QA.tgt = null; } }
  const T = QA.tgt, d = T ? dxy(P.x, P.y, T[0], T[1]) : 0, on = T && d > 2.6 && P.alive && !paused();
  QA.a += ((on ? 1 : 0) - QA.a) * .12; if (QA.a < .02 || !T) return;
  const want = Math.atan2(T[1] - P.y, T[0] - P.x); if (QA.ang == null) QA.ang = want;
  let da = want - QA.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; QA.ang += da * .2;
  const A0 = QA.ang, WY0 = isoY(P.x, P.y), Wp = (a, r) => [isoX(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r), WY0 + (Math.cos(a) + Math.sin(a)) * r * HH];   // 언덕 가장자리에서 화살촉이 늘어나지 않게, 높이는 모두 발밑 하나로 잰다
  const pulse = .5 + .5 * Math.sin(time * 3.2), SPAN = 1.32, RM = .87;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // the half ring lies on the ground: in a space squashed to the iso ground a world circle is a true circle (angle + 45°)
  { const fx0 = isoX(P.x, P.y), fy0 = isoY(P.x, P.y), Rp = RM * HW * Math.SQRT2, th0 = A0 + Math.PI / 4, a0 = th0 - SPAN, a1 = th0 + SPAN;
    const ring = (col, w, dy) => { c.save(); c.translate(fx0, fy0 + (dy || 0)); c.scale(1, HH / HW); c.beginPath(); c.arc(0, 0, Rp, a0, a1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); };
    const fade = (rgb, al) => { const g = c.createConicGradient(a0, 0, 0); const span = 2 * SPAN / TAU;
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(span * .22, `rgba(${rgb},${al * .75})`); g.addColorStop(span * .5, `rgba(${rgb},${al})`); g.addColorStop(span * .78, `rgba(${rgb},${al * .75})`); g.addColorStop(span, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},0)`); return g; };
    c.globalAlpha = QA.a;
    ring(fade('20,12,4', .45), 7, 2);                    // soft shadow under it
    ring(fade('214,160,62', .95), 5.5);                  // the gold band
    ring(fade('255,236,178', .9), 2.2);                  // its bright core
    // a glint that runs along the band from each end in to the head
    const gq = (time * .75) % 1, gw = .16; for (const sd of [-1, 1]) { const ac = th0 + sd * SPAN * (1 - gq);
      c.save(); c.translate(fx0, fy0); c.scale(1, HH / HW); c.globalCompositeOperation = 'lighter'; c.globalAlpha = QA.a * .8 * Math.sin(Math.PI * gq);
      c.beginPath(); c.arc(0, 0, Rp, ac - gw * .5, ac + gw * .5); c.strokeStyle = '#fff6dc'; c.lineWidth = 3; c.stroke(); c.restore(); } }
  // the arrow head standing out from the middle of the ring: a slim blade-like head with a notch, gold to pale, with a glow that breathes
  const tip = Wp(A0, 1.62 + .04 * pulse), bl = Wp(A0 - .24, 1.04), br = Wp(A0 + .24, 1.04), nk = Wp(A0, 1.2), sh = [0, 3];
  c.globalAlpha = QA.a * .55; c.fillStyle = 'rgba(20,12,4,1)'; c.beginPath(); c.moveTo(tip[0] + sh[0], tip[1] + sh[1]); c.lineTo(bl[0], bl[1] + sh[1]); c.lineTo(nk[0], nk[1] + sh[1]); c.lineTo(br[0], br[1] + sh[1]); c.closePath(); c.fill();
  const gr = c.createLinearGradient(nk[0], nk[1], tip[0], tip[1]); gr.addColorStop(0, '#b97f22'); gr.addColorStop(.55, '#f2c862'); gr.addColorStop(1, '#fff3cc');
  c.globalAlpha = QA.a; c.fillStyle = gr; c.strokeStyle = `rgba(255,248,226,${.7 + .3 * pulse})`; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(bl[0], bl[1]); c.lineTo(nk[0], nk[1]); c.lineTo(br[0], br[1]); c.closePath(); c.fill(); c.stroke();
  const ridge = Wp(A0, 1.12); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(ridge[0], ridge[1]); c.lineTo(tip[0], tip[1]); c.stroke();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = QA.a * (.16 + .16 * pulse); c.fillStyle = '#ffd98a'; c.strokeStyle = 'rgba(255,217,138,.3)'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(bl[0], bl[1]); c.lineTo(nk[0], nk[1]); c.lineTo(br[0], br[1]); c.closePath(); c.fill(); for (const lw of [4, 9, 14]) { c.lineWidth = lw; c.stroke(); }
  c.restore();
};

/* ---------- 미러 레기온 분신 다시 손보기 (2026-12-16) ----------
   1) 분신이 공격 종류마다 맞는 동작을 한다: 베기=기본 베기, 찌르기 검기=찌르기, 회전 베기=회전, 검기 파동=소닉 웨이브. 예전엔 무엇을 하든 같은 베기 동작이었다.
   2) 피해는 그 동작에서 칼이 닿는 순간에 들어간다 (예전엔 동작 시작과 동시에).
   3) 온몸이 파란 덩어리처럼 칠해지던 것을, 본래 옷·얼굴이 비치는 푸른 거울빛으로 (색 덮기를 줄이고 가장자리에 빛).
   4) 베기 자국은 모션 모양 그대로(사선), 회전 베기의 커다란 반원 그림은 줄임. 5) 계단식 단의 옹벽을 분신이 넘어가지 않게.
   6) 이동: 싸울 적이 없으면 플레이어 둘레를 빙빙 돌며 계속 걷던 것을, 플레이어 뒤·옆 제자리를 지키게. 걸음 동작이 10배 빨라 발이 미끄러지던 것도 이동 거리에 맞춤. */
// 2026-12-16 분신의 베기·찌르기·회전 베기를 선 대신 실제 효과 그림으로 (푸른 거울빛)
const lgRot = (dx, dy) => Math.atan2((dx + dy) * .5, dx - dy);
function lgFx(key, x, y, o) { try { fx(key, x, y, Object.assign({ quiet: true, silent: true }, o)); } catch (_) { } }
function lgSlashFx(x, y, z, ux, uy) { const r = lgRot(ux, uy) + (rnd() < .5 ? .7 : -.7);
  lgFx('sw_slash', x, y, { z, size: 112, rot: r, alpha: .9, cap: 14, flip: rnd() < .5 });
  later(.05, () => lgFx('fx63_24', x, y, { z: z + 2, size: 80, rot: r, alpha: .45, cap: 14 })); }
const LG_ACT = { slash: ['atk', .42], thrust: ['thrust', .46], spin: ['spin', .34], wave: ['swsonic', .5] };
function lgDur(e, act) { const A = A8['char_' + e.cls + '_' + e.form + '_' + act + '_SE']; return A ? A.n * A.ms / 1000 : .55; }
cloneAttack = function (e, t) {
  const r = rnd(), dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const kind = r < .4 ? 'slash' : r < .62 ? 'thrust' : r < .86 ? 'spin' : 'wave', [act, imp] = LG_ACT[kind];
  const has = !!A8_MAN['char_' + e.cls + '_' + e.form + '_' + act + '_SE'], dur = has ? lgDur(e, act) : .5;
  e.lgAct = has ? act : null; e.lgT = 0; e.lgDur = dur; e.actT = has ? 99 : 0; e.sdx = dx - dy; e.sdy = (dx + dy) * .5;
  if (has && !A8['char_' + e.cls + '_' + e.form + '_' + act + '_SE']) a8Want('char_' + e.cls + '_' + e.form + '_' + act + '_');
  e.cd = kind === 'slash' ? .5 + dur * .5 : kind === 'thrust' ? .7 + dur * .4 : kind === 'spin' ? .9 + dur * .3 : 1.6;
  later(dur * imp, () => {
    if (!e || e.t >= e.dur) return; const pm = SKM; SKM = e.m;
    try {
      if (kind === 'slash') { if (!t.alive) return; dmgMonster(t, P.power * .9, { color: '#bcd8ff' }); lgSlashFx(t.x, t.y, (t.def && t.def.h || 40) * .5, ux, uy); }
      else if (kind === 'thrust') { lineHit(e.x, e.y, ux, uy, 3, .5, 1.2, { color: '#cfe0ff' }); try { swPierce0(e.x, e.y, ux, uy); } catch (_) { } }   // 2026-12-18 견습기사 자신의 찌르기 자국 (창술사 효과였던 것을 바꿈)
      else if (kind === 'spin') { aoe(e.x, e.y, 1.8, P.power * .75, { color: '#bcd8ff', nofx: true }); try { swSpinWind(e.x, e.y, 0, .3); } catch (_) { } const r0 = rnd() * TAU; for (let q = 0; q < 2; q++) later(q * .07, () => { const an = r0 + q * Math.PI; lgFx('sw_slash', e.x + Math.cos(an) * .9, e.y + Math.sin(an) * .9, { z: 26, size: 104, rot: an + Math.PI / 2, alpha: .8, cap: 14, flip: q === 1 }); }); }   // 2026-12-18 견습기사 회전 베기처럼: 휘말린 흙먼지와 칼 자국 두 줄 (창술사 회오리를 바꿈)
      else SKFX.push({ k: 'wave', x: e.x + ux * .6, y: e.y + uy * .6, dx: ux, dy: uy, d: 0, len: 5, hit: new Set(), m: e.m, mult: 1.6 });
      if (t.alive) sparks(t.x, t.y, '#e0ecff', 3, 30);
    } finally { SKM = pm; } });
};
drawClone = function (c, e) {
  const a = Math.max(0, Math.min(1, e.t * 4, (e.dur - e.t) * 2)), sx = isoX(e.x, e.y), sy = isoY(e.x, e.y), k = 'char_' + e.cls + '_' + e.form;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3 * a; c.strokeStyle = 'rgba(150,200,255,1)'; c.lineWidth = 2; isoRing(c, e.x, e.y, .45); c.stroke(); c.restore();
  const A = e.lgAct && e.lgT < e.lgDur && A8[k + '_' + e.lgAct + '_SE'];
  const draw = (tints, al, comp) => { c.save(); if (comp) c.globalCompositeOperation = comp; c.globalAlpha = al * a;
    try { if (A) drawA8(c, k, e.lgAct, e.lgT / e.lgDur * A.n, sx, sy, e.sdx, e.sdy, { tints }); else { GHOST_TINT = tints; drawPlayerAt(c, e.cls, e.form, sx, sy, e.sdx < 0, 0, time, e.mv ? e.walk : 0, 0, e.actT, e.sdx, e.sdy); } }
    finally { GHOST_TINT = null; c.restore(); } };
  draw([['#6fa8ff', .48]], .92);                                    // the body: its own clothes and face show through a cool mirror tint
  draw([['#a8d4ff', 1]], .07 + .04 * Math.sin(time * 6 + e.slot * 3), 'lighter');   // a soft mirror sheen over it
};
// how a clone moves: with nothing to fight it keeps a fixed place behind and beside the player (turned with the player's facing)
// instead of circling round and round; it runs to its place at about the player's pace with the stride matched to the ground covered,
// and when it stands it faces the way the player faces
LINE_FX.clone = function (e, dt) {
  e.actT += dt; e.cd -= dt; if (e.lgAct) e.lgT += dt;
  const acting = e.lgAct && e.lgT < e.lgDur;
  const t = e.tgt && e.tgt.alive && dxy(e.x, e.y, e.tgt.x, e.tgt.y) < 9 ? e.tgt : (e.tgt = nearestMon(e.x, e.y, 8));
  let gx, gy, stop;
  if (t) { gx = t.x; gy = t.y; stop = 1.05; }
  else { const fa = Math.atan2(P.fdy || 0, P.fdx || 1), a = fa + Math.PI + (((e.slot || 0) % TAU) - Math.PI) * .55; gx = P.x + Math.cos(a) * 1.5; gy = P.y + Math.sin(a) * 1.5; stop = .25; }
  const dx = gx - e.x, dy = gy - e.y, d = Math.hypot(dx, dy) || 1; let moved = 0;
  if (!acting && d > stop) {
    if (d > 7) { lgShards(e.x, e.y, 8, false); e.x = gx; e.y = gy; lgShards(gx, gy, 8, true); }
    else { const sp = t ? 4.4 : Math.min(4.6, 1.6 + d * 1.6), st = Math.min(d - stop, sp * dt), nx = e.x + dx / d * st, ny = e.y + dy / d * st;
      if (canStand(nx, ny, false) && (!TERR || stepOk(tIdx(e.x, e.y), tIdx(nx, ny)))) { e.x = nx; e.y = ny; moved = st; } } }
  if (moved > 1e-4) { e.walk = (e.walk || 0) + moved / 3.2; e.mvT = time; }
  e.mv = !acting && time - (e.mvT || -9) < .12 ? 1 : 0;
  if (!acting) {
    if (e.mv) { e.sdx = dx - dy; e.sdy = (dx + dy) * .5; }
    else if (t) { const tx = t.x - e.x, ty = t.y - e.y; e.sdx = tx - ty; e.sdy = (tx + ty) * .5; }
    else { const fx = P.fdx || 1, fy = P.fdy || 0; e.sdx = fx - fy; e.sdy = (fx + fy) * .5; }
  }
  if (t && !acting && d <= stop + .45 && e.cd <= 0) cloneAttack(e, t);
  if (e.t < e.dur) return false;
  lgShards(e.x, e.y, 16, false); return true;
};

/* ---------- 하울 마을 돌문 (2026-12-16) ----------
   1) 돌문이 길 한가운데 옆으로 서 있던 것: 길 끝 동쪽 벽에 붙여 세우고 서쪽(다가오는 쪽)을 보게.
   2) 돌문으로 마른 강바닥에 가면 바로 옆 문이 돌문 고갯길로 이어져 '돌아가기'가 안 됐다: 강바닥 서쪽 벽에 하울 마을로 돌아가는 돌문을 따로 세우고, 마을 돌문으로 오면 그 앞에 선다. */
{ const g = HUB_EXITS.find(o => o.id === 'gate'); if (g) { g.x = 115.4; g.face = 'x'; } }
const C2_HAUL = { x: 5.6, y: 52.5 };
{ const g0 = ZONES.c2river && ZONES.c2river.gen; if (g0) ZONES.c2river.gen = function () { const r = g0.apply(this, arguments);
    statics.push({ k: 'portal', id: 'c2haul', to: C1_TOWN, at: hubNear('gate'), name: '하울 마을 · 돌문', x: C2_HAUL.x, y: C2_HAUL.y, face: 'x', reach: 1.2, ax: C2_HAUL.x, ay: C2_HAUL.y, hh: 40, hw: 50, hue: '255,200,140' });
    for (let y = Math.floor(C2_HAUL.y) - 1; y <= Math.floor(C2_HAUL.y) + 1; y++) for (let x = Math.floor(C2_HAUL.x); x <= Math.floor(C2_HAUL.x) + 3; x++) if (x >= 0 && y >= 0 && x < N && y < N) block[y * N + x] = 0;
    return r; }; }
{ const ca = c1Arrive; c1Arrive = function (zone, key) { if (zone === 'c2river' && key === 'H' && zoneId === C1_TOWN) return { x: C2_HAUL.x + 2.4, y: C2_HAUL.y + .4 }; return ca.apply(this, arguments); }; }

/* 4장 마을 사람 3D (2026-12-16): 성문 사제 야긴(말하며 손짓)·대장장이의 딸 미갈(한숨, 온몸이 움직임)·순례자 상인 나단(망토 없이 다시 만듦, 한 손으로 설명하는 동작) */
setTimeout(() => { const M = {"npc_c4elihu_idle_SE":{"ax":19.8,"ay":138.0,"fw":57,"fh":138,"ms":122,"n":24,"cols":6},"npc_c4michal_idle_SE":{"ax":21.7,"ay":126.1,"fw":66,"fh":132,"ms":188,"n":24,"cols":6},"npc_c4nathan_idle_SE":{"ax":32.2,"ay":134.0,"fw":74,"fh":139,"ms":167,"n":24,"cols":6}}; Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);

/* 대륙 지도 (2026-12-16): 3장·4장 지역 그림이 없어 이름만 떠 있던 것. 지역마다 지도 그림을 미리 만들어 파일(art/wm_<지역>.webp)로 두고 불러 쓴다 (그림을 페이지 안에 넣으면 너무 커져서). */
{ const M = {"c3d1":{"spots":[[64,60,"노예들이 묶인 큰 갱도"],[30,90,"광차 길"]],"boss":null},"c3quarry":{"spots":[[64,54,"깊은 채석 구덩이"],[96,92,"연마석 더미"],[30,30,"부서진 기중기"]],"boss":null},"c3d2":{"spots":[[66,62,"뼈 더미 굴방"]],"boss":null},"c3forest":{"spots":[[60,60,"사냥꾼들의 천막"],[98,34,"덫이 놓인 짐승길"],[30,98,"짐승 뼈 무더기"]],"boss":null},"c3pass":{"spots":[[66,60,"습격당한 마차 행렬"],[92,30,"도적들의 매복 바위"],[30,96,"대상의 우물"]],"boss":null},"c3slum":{"spots":[[64,64,"판잣집 골목"],[30,30,"쓰레기 언덕"],[64,108,"하수도 철창"]],"boss":null},"c3town":{"spots":[[64,62,"분수 광장"],[64,28,"부자 구역"],[96,40,"노예 시장"],[96,86,"큰 시장"],[32,40,"세공사 거리"],[32,88,"경비대 막사"],[64,104,"투기장 입구"]],"boss":null},"c3farm":{"spots":[[64,64,"목화밭"],[98,32,"감시탑"],[30,96,"노예 움막"]],"boss":null},"c3marsh":{"spots":[[104,64,"하수도 물길 어귀"],[50,52,"갈대숲"],[36,100,"가라앉은 밀수선"]],"boss":null},"c3d3":{"spots":[[64,66,"밀수꾼의 저수 칸"]],"boss":null},"c3d4":{"spots":[[64,64,"피에 젖은 모래판"]],"boss":null},"c3hill":{"spots":[[64,56,"봉화대"],[28,40,"서쪽 망루"],[100,88,"동쪽 망루"]],"boss":null},"c3d5":{"spots":[[62,64,"빼앗은 물건이 쌓인 방"]],"boss":null},"c3d6":{"spots":[[64,62,"붙잡힌 상인들의 감방"]],"boss":null},"c3fort":{"spots":[[64,24,"목책 정문"],[40,64,"약탈품 마당"],[64,100,"두목의 자리"]],"boss":[64,100]},"c4exile":{"spots":[[64,70,"추방자들의 은신처"],[64,14,"옛 성소로 내려가는 굴"]],"boss":null},"c4hill":{"spots":[[64,56,"빛의 탑"],[28,40,"서쪽 봉화"],[100,88,"동쪽 봉화"]],"boss":null},"c4court":{"spots":[[64,40,"대신전 정문"],[64,84,"기둥 길"]],"boss":null},"c4d6":{"spots":[[64,60,"황금 우상의 방"]],"boss":[64,60]},"c4d4":{"spots":[[64,62,"먼지 덮인 엘의 제단"]],"boss":null},"c4road":{"spots":[[40,64,"무너진 이정표"],[88,40,"순례자 쉼터"],[90,96,"길가 작은 우상"]],"boss":null},"c4town":{"spots":[[64,62,"우상의 광장"],[64,26,"대신전 계단"],[30,40,"순례자 숙소"],[98,86,"공물 시장"],[32,90,"대장간 터"]],"boss":null},"c4lake":{"spots":[[40,92,"물가의 순례자 천막"],[96,40,"빛의 나루"]],"boss":null},"c4d5":{"spots":[[64,64,"가장 큰 거울"]],"boss":null},"c4d3":{"spots":[[64,64,"의심한 자들의 감방"]],"boss":null},"c4silent":{"spots":[[64,64,"불탄 마을 광장"],[30,36,"혀 없는 종"],[98,98,"메운 우물"]],"boss":null},"c4wheat":{"spots":[[60,56,"공물 창고"],[100,108,"밀밭 끝 우물"],[30,30,"금빛 우상 밭"]],"boss":null},"c4quarry":{"spots":[[64,54,"흰 돌 구덩이"],[96,92,"끌려온 사람들의 쇠사슬"],[30,30,"돌 끌어올리는 기중기"]],"boss":null},"c4d2":{"spots":[[64,62,"금을 녹이는 용광로"]],"boss":null},"c4d1":{"spots":[[64,60,"남은 신자들의 제단"]],"boss":null}};
  if (typeof WM_THUMB !== 'undefined') for (const id in M) if (!WM_THUMB[id]) WM_THUMB[id] = { img: 'art/wm_' + id + '.webp', meta: M[id] }; }

/* 대륙 지도 자리 정리 (2026-12-16): 4장이 3장과 두 칸 떨어진 북동쪽 빈 땅에 떠 있었고, 3장 이름표는 3장 지역이 없는 빈 곳 가운데에 떠 있었다.
   3장 구역을 3장 지역들(4칸 폭)에 맞추고, 4장(5×3칸)을 그 바로 동쪽(3장 동쪽 끝 너머)에 붙인다. 북쪽 5장·7장 구역이 비게 된 자리를 이어받는다. */
try {
  for (const id of Object.keys(WORLD.zones)) if (/^c4/.test(id)) { const c = WORLD.zones[id]; WORLD.zones[id] = [c[0] - 1, c[1] + 3]; }
  const B = n => WORLD.chapters.find(c => c.n === n);
  B(3).block = [8, 10, 4, 8]; B(4).block = [12, 10, 6, 8]; B(5).block = [6, 0, 12, 5]; B(7).block = [6, 5, 12, 5];
  if (typeof WM !== 'undefined') WM.land = null;
} catch (e) { console.warn('wm layout', e); }

/* ---------- 반사 망령 · 빠른 비전 마법사 (거울 파편 화살 · 순간이동 · 비전 낙뢰 문양, 움직이면 잔상) ---------- */
const C4AR_MAN = __C4ARMAN__;
(function () { for (const k in C4AR_MAN) { const img = new Image(); img.onload = () => { ANIM[k] = Object.assign({ img }, C4AR_MAN[k]); }; img.src = 'anim/' + k + '.webp'; }
  try { FX_TONE.fx_c4ar_burst = '140,170,255'; FX_TONE.fx_c4ar_bolt = '150,170,255'; } catch (_) { }
  if (MT.c4wraith) Object.assign(MT.c4wraith, { ar: true, ranged: true, range: 5.5, cd: 1.7, spd: 2.4 }); })();
function c4arPop(x, y, z, size) { fx('fx_c4ar_burst', x, y, { z, size, quiet: true, silent: true });
  for (let i = 0; i < 9; i++) { const a = rnd() * TAU, s = 1.2 + rnd() * 2.6; particle({ x, y, z: z + rnd() * 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: 30 + rnd() * 60, grav: 90, life: .3 + rnd() * .3, size: 1.8 + rnd() * 2, color: rnd() < .5 ? 'rgb(170,220,255)' : 'rgb(160,120,255)', glow: true, streak: rnd() < .5 }); } }
function c4arBlink(m) { const d = dxy(m.x, m.y, P.x, P.y);
  for (let k = 0; k < 10; k++) { const a = rnd() * TAU, r = 3.4 + rnd() * 1.4, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
    if (canStand(x, y, true) && shotLos(x, y, P.x, P.y) && dxy(x, y, m.x, m.y) > 1.5) { c4arPop(m.x, m.y, 40, 90); m.x = x; m.y = y; m.path = null; m.arTr = []; c4arPop(x, y, 40, 90); fx('fx_c4ar_rune', x, y, { z: 0, size: 100, quiet: true }); try { sfx('magic'); } catch (_) { } return true; } }
  return false; }
{ const ma = monsterAttack; monsterAttack = function (m, T) {
  if (!(m && m.def && m.def.ar)) return ma.apply(this, arguments);
  T = T || P; m.lunge = .2; m.actT = 0; fx('fx_c4ar_star', m.x, m.y, { z: 50, size: 34, quiet: true, silent: true });
  later(.2, () => { if (m.alive && T && !T.dead) c4dlShoot(m, T, 0, m.dmg, 'ar'); }); }; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) { const r = um.apply(this, arguments);
  try { if (m.def && m.def.ar && m.alive) {
    m.arTt = (m.arTt || 0) + dt; if (m.arTt > .06) { m.arTt = 0; (m.arTr = m.arTr || []).push([m.x, m.y]); if (m.arTr.length > 4) m.arTr.shift(); }
    if (m.aggro && !m.csLock && !m.fly && !(m.hhUntil > time) && P.alive && !paused()) {
      const d = dxy(m.x, m.y, P.x, P.y); if (m.arB === undefined) { m.arB = 2 + rnd() * 3; m.arR = 5 + rnd() * 3; }
      m.arB -= dt; m.arR -= dt;
      if ((d < 2 && m.arB < 3.5) || m.arB <= 0) { if (c4arBlink(m)) { m.arB = 5 + rnd() * 2.5; m.atk = Math.min(m.atk || 0, .25); } else m.arB = 1; }   // 붙으면 사라졌다 다른 곳에 나타난다
      else if (m.arR <= 0 && d < 6.5 && shotLos(m.x, m.y, P.x, P.y)) { m.arR = 8 + rnd() * 3; m.atk = Math.max(m.atk || 0, 1); m.lunge = .2; m.actT = 0;
        fx('fx_c4ar_star', m.x, m.y, { z: 56, size: 46, quiet: true, silent: true }); C4DL.sig.push({ x: P.x, y: P.y, t: 0, d: .75, R: 1.2, dmg: m.dmg * 1.5, src: m, st: 'ar' }); }
    } } } catch (e) { } return r; }; }
{ const dm = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
  if (m && m.def && m.def.ar && m.alive && m.mv > 0 && m.arTr && m.arTr.length > 1) {   // 빠르게 움직일 때 남는 잔상
    for (let i = 0; i < m.arTr.length - 1; i++) { const [tx, ty] = m.arTr[i], ox = ((tx - m.x) - (ty - m.y)) * HW, oy = ((tx - m.x) + (ty - m.y)) * HH;
      if (Math.abs(ox) + Math.abs(oy) < 3) continue; const ga = c.globalAlpha; c.save(); c.globalAlpha = ga * (.12 + i * .07); try { dm.call(this, c, m, x + ox, y + oy, ld, fl); } catch (e) { } c.restore(); } }
  return dm.apply(this, arguments); }; }
/* ---------- 금박 석상 · 깡충 뛰어 다가오고, 높이 뛰어올라 내려찍는다 ---------- */
if (MT.c4statue) Object.assign(MT.c4statue, { slam: true, range: 1.6, cd: 2.2 });
{ const ma = monsterAttack; monsterAttack = function (m, T) {
  if (!(m && m.def && m.def.slam)) return ma.apply(this, arguments);
  T = T || P; m.lunge = .2; m.actT = 0;
  later(.5, () => { if (!m.alive) return; const R = 1.7;   // 착지: 땅이 울리고 둘레가 다친다
    try { hhDust(m.x, m.y, 7, 1.3); hhRing(m.x, m.y, R, '255,220,150'); hhMark(m.x, m.y, 1.1); hhDebris(m.x, m.y, 4, 10); } catch (_) { }
    shake(6); try { sfx('boom'); } catch (_) { }
    if (P.alive && dxy(m.x, m.y, P.x, P.y) < R) hurtPlayer(m.dmg * 1.3, m);
    for (const a of allies) if (a.solid && !a.dead && dxy(m.x, m.y, a.x, a.y) < R) hurtAlly(a, m.dmg); }); }; }

/* ---------- 고원 독수리 · 하늘 높이 빙빙 돌다가 → 내려와 부리로 쪼고 → 다시 올라간다. 높이 있을 때는 공격이 닿지 않는다 ---------- */
const EG = { HI: 185, LO: 18, TOP: .3 };   // TOP: 이 높이 비율을 넘으면 나무·지붕 위로 그린다
function egZ(m) { return m.egZ ?? 44; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
  if (!(m && m.def && m.def.flyer)) return um.apply(this, arguments);
  if (!m.alive) { m.egZ = Math.max(0, egZ(m) - dt * 260); return um.apply(this, arguments); }   // 떨어진다
  if (m.fly || m.csLock || !m.aggro || !P.alive || paused()) { const r = um.apply(this, arguments); if (!m.fly) m.egZ = egZ(m) + (Math.min(egZ(m), 60) - egZ(m)) * Math.min(1, dt * 2); return r; }
  if (m.hhUntil > time) return um.apply(this, arguments);   // 맞아서 붙잡힌 동안은 그대로
  if (!m.eg) m.eg = { st: 'up', t: 0, a: Math.atan2(m.y - P.y, m.x - P.x), dir: rnd() < .5 ? 1 : -1, sky: 2 + rnd() * 2 };
  const e = m.eg, z = egZ(m); e.t += dt;
  const go = (tx, ty, sp) => { const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy); if (l > .01) { const k = Math.min(l, sp * dt); m.x += dx / l * k; m.y += dy / l * k; } };
  if (e.st === 'up') { m.egZ = z + (EG.HI - z) * Math.min(1, dt * 2.2); e.a += e.dir * dt * 1.5; go(P.x + Math.cos(e.a) * 3.2, P.y + Math.sin(e.a) * 3.2, m.def.spd * 1.6);   // 하늘에서 빙글
    if (e.t > e.sky && m.egZ > EG.HI - 20) { e.st = 'down'; e.t = 0; } }
  else if (e.st === 'down') { const q = Math.min(1, e.t / .55); m.egZ = EG.HI + (EG.LO - EG.HI) * q * q; const a = Math.atan2(m.y - P.y, m.x - P.x); go(P.x + Math.cos(a) * .75, P.y + Math.sin(a) * .75, m.def.spd * 3.2);   // 내리꽂듯 내려온다
    if (q >= 1) { e.st = 'peck'; e.t = 0; m.lunge = .2; m.actT = 0; m.flyAtk = time; try { sfx('swing'); } catch (_) { } } }
  else if (e.st === 'peck') { m.egZ = EG.LO; if (e.t >= .28 && !e.hit) { e.hit = 1; if (dxy(m.x, m.y, P.x, P.y) < 1.35) { hurtPlayer(m.dmg * 1.2, m); sparks(P.x, P.y, '#e8d8b0', 6, 40); } }   // 부리로 쪼기
    if (e.t > 1.05) { try { hhDust(m.x, m.y, 5, 1.1); hhRing(m.x, m.y, 1.1, '235,225,200'); } catch (_) { }   // 날아오르는 날개바람
      for (let i = 0; i < 6; i++) { const a = rnd() * TAU; particle({ x: m.x, y: m.y, z: 20 + rnd() * 20, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, vz: 80 + rnd() * 60, grav: 60, life: .8 + rnd() * .5, size: 2.5 + rnd() * 1.5, color: rnd() < .5 ? '#6a4a2a' : '#c8a070' }); }   // 깃털
      e.st = 'up'; e.t = 0; e.hit = 0; e.sky = 2.2 + rnd() * 2; e.a = Math.atan2(m.y - P.y, m.x - P.x); e.dir = rnd() < .5 ? 1 : -1; } }
  m.atk = 9;   // 원래의 땅 공격은 쓰지 않는다
}; }
// 높이 떠 있으면 근접 공격은 닿지 않는다 (화살·마법 같은 원거리 공격은 맞는다)
const EG_RANGED = { priest: 1, mage: 1, mech: 1, gun: 1 };
function egRanged(m, o) {
  if (projs.some(p => !p.hostile && p.life > -1 && dxy(p.x, p.y, m.x, m.y) < (m.def.r || .5) + .7)) return true;   // 날아온 화살·탄·마법 구슬
  if (o && o.ally) return false;   // 소환수·동료의 물어뜯기·근접 공격
  if (EG_RANGED[P.cls]) return true;   // 마법·사격 직업
  return dxy(P.x, P.y, m.x, m.y) > 2.6;   // 멀리 뻗는 스킬
}
{ const dmg = dmgMonster; dmgMonster = function (m, base, o) {
  if (m && m.def && m.def.flyer && m.alive && egZ(m) > 60 && !egRanged(m, o)) { if (!m.egMiss || time - m.egMiss > .5) { m.egMiss = time; floater(m.x, m.y, '닿지 않는다', '#c8d4e0', 12, 40 + egZ(m)); } return 0; }
  return dmg.apply(this, arguments); }; }
{ const dm = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
  if (!(m && m.def && m.def.flyer)) return dm.apply(this, arguments);
  const z = egZ(m) + (m.alive ? Math.sin(time * 5 + (m.x + m.y) * 3) * 3 : 0), hi = Math.min(1, Math.max(0, z / EG.HI));
  // 땅에 남는 그림자: 낮을수록 크고 진하며, 높이 오를수록 작고 옅어진다 (몸과 그림자가 벌어지며 '떠 있다'는 느낌)
  const sh0 = shadow; shadow = () => { };
  if (hi > EG.TOP && !m.egTopPass) { shadow = sh0; m.egTopQ = [x, y, ld, fl]; return; }   // 높이 있을 땐 맨 위 층에서 그린다
  c.save(); { const k = 1 - hi * .58; c.translate(x, y - z); c.scale(k, k); c.translate(-x, -(y - z)); }   // 높이 오를수록 훨씬 작게 (멀어진다)
  if (hi > .2) c.globalAlpha *= 1 - (hi - .2) * .18;   // 공기 원근: 아주 살짝 옅게
  try { return dm.call(this, c, m, x, y - z, ld, fl); } finally { shadow = sh0; c.restore(); } }; }
{ const t0 = window.btTop; window.btTop = c => { try {   // 하늘 높이 나는 독수리는 나무·지붕 위로
    for (const m of monsters) if (m.egTopQ && m.def && m.def.flyer) { const q = m.egTopQ; m.egTopQ = null; m.egTopPass = 1; try { drawMonSprite(c, m, q[0], q[1], q[2], q[3]); } finally { m.egTopPass = 0; } }
  } catch (e) { } if (t0) t0(c); }; }

// 독수리 그림자는 땅 층에 그린다 (나무·소품에 가려지지 않게): 낮으면 크고 진하게, 높이 오를수록 작고 옅게
{ const g0 = window.btGround; window.btGround = c => { if (g0) g0(c); try {
  for (const m of monsters) { if (!m.def || !m.def.flyer || (!m.alive && (m.dead || 0) > .5)) continue;
    const x = isoX(m.x, m.y), y = isoY(m.x, m.y), hi = Math.min(1, Math.max(0, egZ(m) / EG.HI)), rx = 34 * (1 - hi * .3), ry = rx * .45, al = .78 - hi * .22;
    const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(8,6,4,${al})`); g.addColorStop(.55, `rgba(8,6,4,${al * .65})`); g.addColorStop(1, 'rgba(8,6,4,0)');
    c.save(); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }
} catch (e) { if (!window.__egErr) { window.__egErr = 1; console.error('egShadow', e); } } }; }

// 오르내릴 때 몸 아래로 바람줄기 (위로 솟는다 / 내리꽂는다는 느낌)
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try {
  for (const m of monsters) { if (!m.alive || !m.def || !m.def.flyer || !m.eg) continue; const e = m.eg, z = egZ(m);
    const k = e.st === 'down' ? 1 : (e.st === 'up' && z < EG.HI - 25 ? Math.min(1, (EG.HI - z) / 60) : 0); if (k <= 0) continue;
    const x = isoX(m.x, m.y), y = isoY(m.x, m.y) - z, L = 40 + 30 * k, dir = e.st === 'down' ? -1 : 1;   // 오를 땐 아래로, 내릴 땐 위로 꼬리
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { const ox = i * 9, y0 = y - 18 + Math.abs(i) * 6, y1 = y0 + dir * L * (1 - Math.abs(i) * .18);
      const g = c.createLinearGradient(x + ox, y0, x + ox, y1); g.addColorStop(0, `rgba(235,230,215,${.35 * k})`); g.addColorStop(1, 'rgba(235,230,215,0)');
      c.strokeStyle = g; c.lineWidth = 2.2 - Math.abs(i) * .4; c.beginPath(); c.moveTo(x + ox, y0); c.lineTo(x + ox, y1); c.stroke(); }
    c.restore(); }
} catch (e) { } }; }

/* ===== 빛의 탑지기 전투: 탑 문에서 경비병이 끊임없이 쏟아져 나온다 (2026-12-16) =====
   탑지기가 싸움에 들어서면 탑 아래 문이 열리고(빛·먼지·충격파), 몇 초마다 신전 경비병이나 심판 집행자가 줄지어 걸어 나와 곧장 가디언에게 달려든다.
   한꺼번에 살아 있는 병사는 6명까지. 탑지기가 쓰러지면 문이 닫히고, 남은 병사들은 겁에 질려 흩어진다(그 자리에서 무너진다). */
const C4TW = { door: { x: 63.6, y: 54.2 }, on: false, t: 0, n: 0, said: 0, glow: 0, sp: [] };
function c4twBoss() { return monsters.find(m => m.alive && m.type === 'c4mbT'); }
function c4twSpawn() {
  const D = C4TW.door, k = C4TW.n++ % 5, type = (k === 2 || k === 4) ? 'c4exec' : 'c4guard';
  const m = spawnMonster(type, D.x + (rnd() - .5) * .5, D.y + .2, 43); if (!m) return;
  m.c4tw = 1; m.aggro = true; m.target = P; m.xp = Math.round(m.xp * .35);
  C4TW.sp.push({ m, t: 0, x0: m.x, y0: m.y, x1: D.x + (rnd() - .5) * 2.2, y1: D.y + 1.6 + rnd() * .8 });
  hhDust(D.x, D.y + .3, 4, .8); C4TW.glow = 1;
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { if (paused() || zoneId !== 'c4hill') return;
  const B = c4twBoss();
  if (B && B.aggro && !C4TW.on) { C4TW.on = true; C4TW.t = 1.4; const D = C4TW.door;
    hhRing(D.x, D.y, 1.6, '255,226,150'); hhDust(D.x, D.y + .3, 8, 1.2); shake(5); C4TW.glow = 1.4;
    try { bossSay(B, '탑의 문을 열어라! 빛의 군대여, 끝없이 내려오라!', '#ffe9a0'); } catch (_) { } }
  if (C4TW.on && !B) { C4TW.on = false;   // 탑지기가 쓰러지면 문이 닫히고 병사들이 무너진다
    for (const s of C4TW.sp) if (s.m.alive) later(.3 + rnd() * .9, () => { if (s.m.alive) { s.m.hp = 0; kill(s.m); } });
    C4TW.sp = []; }
  if (C4TW.on && B) {
    C4TW.t -= dt; const alive = C4TW.sp.filter(s => s.m.alive).length;
    if (C4TW.t <= 0 && alive < 6) { c4twSpawn(); if (rnd() < .45) later(.45, () => { if (C4TW.on && C4TW.sp.filter(s => s.m.alive).length < 6) c4twSpawn(); }); C4TW.t = 3.2 + rnd() * 1.8; }
    if (B.hp < B.maxhp * .5 && !C4TW.said) { C4TW.said = 1; try { bossSay(B, '더 많이! 탑의 모든 병사를 내려보내라!', '#ffe9a0'); } catch (_) { } C4TW.t = Math.min(C4TW.t, .6); }
  }
  // 문에서 나온 병사는 처음 .9초 동안 계단을 내려오듯 앞으로 걸어 나온다
  for (const s of C4TW.sp) if (s.t < .9 && s.m.alive) { s.t += dt; const k = Math.min(1, s.t / .9); s.m.x = s.x0 + (s.x1 - s.x0) * k; s.m.y = s.y0 + (s.y1 - s.y0) * k; s.m.mv = 1; s.m.atk = Math.max(s.m.atk || 0, .3); }
  C4TW.sp = C4TW.sp.filter(s => s.m.alive || s.t < .9);
  C4TW.glow = Math.max(0, C4TW.glow - dt * 1.2);
} catch (e) { } }; }
{ const g0 = window.btGround; window.btGround = c => { if (g0) g0(c); try { if (zoneId !== 'c4hill' || !C4TW.on && C4TW.glow <= 0) return;
  const D = C4TW.door, p = { x: isoX(D.x, D.y), y: isoY(D.x, D.y) };
  const a = .22 + .18 * Math.sin(time * 3) + C4TW.glow * .45, g = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, 60);
  g.addColorStop(0, `rgba(255,232,160,${Math.min(.85, a)})`); g.addColorStop(1, 'rgba(255,232,160,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, 60, 26, 0, 0, TAU); c.fill(); c.restore();
} catch (e) { } }; }
{ const lz = loadZone; loadZone = function () { C4TW.on = false; C4TW.sp = []; C4TW.said = 0; C4TW.glow = 0; return lz.apply(this, arguments); }; }


/* ===== 2026-12-19 대신전 지하 성소(헬렐 보스방) 새로 짓기: 넓은 원형 성소(반지름 16) + 서쪽 입구에서 들어오는 기둥 회랑
   북쪽 끝에 커다란 황금 우상, 가장자리 돌기둥 고리와 작은 우상들, 바닥엔 금빛 태양 원반 무늬, 향 연기와 떠도는 금가루 ===== */
const C4SAN = { cx: 64, cy: 60, r: 16 };
DG_STYLE.sanctum = function (e) {
  const { rooms, disc, line, paths, RT } = e, C = C4SAN; e.pillars = []; e.lamps = [];
  disc(C.cx, C.cy, C.r); rooms.push({ x: C.cx, y: C.cy, r: C.r, kind: 'lord' });
  const ex = C.cx - C.r + 1, ey = C.cy, dx = ex - RT.x, dy = ey - RT.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  line(RT.x, RT.y, ex, ey, 3.2); paths.push([[RT.x + ux * 6, RT.y + uy * 6], [ex - ux * 3, ey - uy * 3]]);
  for (let d = 8; d < L - 3; d += 7) { const x = RT.x + ux * d, y = RT.y + uy * d; e.pillars.push({ x: x + nx * 4.6, y: y + ny * 4.6 }, { x: x - nx * 4.6, y: y - ny * 4.6 }); e.lamps.push({ x: x + nx * 2.9 + ux * 3.5, y: y + ny * 2.9 + uy * 3.5, r: 70 }, { x: x - nx * 2.9 + ux * 3.5, y: y - ny * 2.9 + uy * 3.5, r: 70 }); }
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + .22; if (Math.cos(a) < -.85) continue; e.pillars.push({ x: C.cx + Math.cos(a) * (C.r - 2.4), y: C.cy + Math.sin(a) * (C.r - 2.4) }); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; e.lamps.push({ x: C.cx + Math.cos(a) * 10.5, y: C.cy + Math.sin(a) * 10.5, r: 100 }); }
  e.decor = ({ put }) => {
    put('prop4_idolG', C.cx - 1, C.cy - C.r + 4.2, 2, 2, 1, { sc: 1.9 });
    for (const a of [-2.2, -.95, .95, 2.2]) { const x = C.cx + Math.cos(a - Math.PI / 2) * (C.r - 4.6), y = C.cy + Math.sin(a - Math.PI / 2) * (C.r - 4.6); put('prop4_idolS', x, y, 1, 1, 1, { sc: 1.3, flip: a > 0 }); }
    for (const [a, k] of [[.5, 'prop3_bonesA'], [1.9, 'prop3_crockA'], [2.6, 'prop3_bonesA'], [-.3, 'prop3_crockA'], [1.2, 'prop3_crockA']]) put(k, C.cx + Math.cos(a) * (C.r - 4), C.cy + Math.sin(a) * (C.r - 4), 1, 1, 1, { sc: 1.2 });
  };
};
{ const bg = btGround; btGround = function (c) { const r = bg.apply(this, arguments);
    try { if (zoneId === 'c4d6') { const C = C4SAN, t = typeof time === 'number' ? time : 0, P2 = (a, rr) => [isoX(C.cx + Math.cos(a) * rr, C.cy + Math.sin(a) * rr), isoY(C.cx + Math.cos(a) * rr, C.cy + Math.sin(a) * rr)];
        const ell = (rr) => { c.beginPath(); for (let s = 0; s <= 64; s++) { const [x, y] = P2(s / 64 * TAU, rr); s ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
        c.save(); ell(C.r - 1.2); c.fillStyle = 'rgba(120,90,40,.12)'; c.fill();
        c.strokeStyle = 'rgba(226,182,88,.55)'; c.lineWidth = 3; ell(11); c.stroke(); c.lineWidth = 1.5; ell(10.2); c.stroke(); ell(5); c.stroke(); ell(2.2); c.stroke();
        for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, long = k % 2 === 0; const [x0, y0] = P2(a, 5.3), [x1, y1] = P2(a, long ? 9.9 : 8.2); c.lineWidth = long ? 2.2 : 1.2; c.strokeStyle = 'rgba(226,182,88,.45)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
        const X = isoX(C.cx, C.cy), Y = isoY(C.cx, C.cy), p = .6 + .25 * Math.sin(t * 1.3); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(X, Y, 4, X, Y, 150); g.addColorStop(0, `rgba(255,200,90,${.32 * p})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 150, 76, 0, 0, TAU); c.fill();
        c.globalCompositeOperation = 'source-over';
        for (let k = 0; k < 6; k++) { const ph = (t * .03 + k / 6) % 1, a = k * 1.7 + t * .05, rr = 3 + (k * 37 % 9), [WX, WY] = P2(a, rr), al = Math.sin(ph * Math.PI) * .18; if (typeof spTex === 'function') { c.globalAlpha = al; c.drawImage(spTex('smoke', '200,180,150', k % 3), WX - 120, WY - 60 - ph * 40, 240, 90); c.globalAlpha = 1; } }
        c.restore(); } } catch (_) { }
    return r; }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); if (zoneId !== 'c4d6') return;
    try { const C = C4SAN, t = time; c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 40; k++) { const life = ((t * (.06 + (k % 4) * .015) + k * .173) % 1), a = k * 2.399, rr = 1 + (k * 7.7 % 14), x = C.cx + Math.cos(a) * rr, y = C.cy + Math.sin(a) * rr, X = isoX(x, y) + Math.sin(t + k) * 6, Y = isoY(x, y) - life * 200, al = Math.sin(life * Math.PI) * .55;
        c.fillStyle = `rgba(255,${200 + (k % 5) * 10},110,${al})`; c.fillRect(X, Y, 2, 2); }
      c.restore(); } catch (_) { } }; }
