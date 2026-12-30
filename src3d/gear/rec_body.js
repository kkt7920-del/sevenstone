/* ===== 2026-12-18 흩어진 기록 · 던전의 유물 상자 · 석탑 출구 =====
   1) 장마다 한 사람이 남긴 기록이 들판과 던전 곳곳에 한 장씩 흩어져 있다(빛기둥과 ✦ 표시). 다가가면 읽고, 처음 읽으면 경험치.
      던전에서 찾은 장은 유물도 하나 함께 준다. 한 장(章)의 기록을 다 모으면 큰 보상.
        1장 징집병 토빈 · 2장 물지기 네아 · 3장 도망친 검투사 카임 · 4장 순례자 미라
   2) 던전마다 '잊힌 유물 상자'(은빛 철 상자)가 기록 곁에 있다 — 들어갈 때마다 다시 놓인다.
   3) 던전의 주인을 쓰러뜨리면(주인이 없는 던전은 적을 거의 다 물리치면) 그 자리에 석탑이 솟는다.
      석탑 빛 속으로 들어가면 그 장의 마을로 돌아간다. */
const REC = {
  c1: { who: '징집병 토빈의 기록', town: 'c1town', pages: [
    ['c1saw', '군주의 사람들이 마을에 왔다. 열다섯이 넘은 사내는 모두 창을 받으라 했다. 나는 도끼를 내려놓고 창을 받았다. 어머니는 끝까지 문밖으로 나오지 않았다.'],
    ['c1farm', '밭을 지나며 보니 곡식은 다 베어 가고 허수아비만 남았다. 허수아비에 내 웃옷을 입혀 두었다. 어머니가 멀리서 보면 내가 아직 밭에 있는 줄 알도록.'],
    ['c1grave', '묘지 언덕에서 첫 동무를 묻었다. 이름 새길 돌이 없어 그의 창을 꽂아 두었다. 창은 군주의 것이라며 십장이 도로 뽑아 갔다.'],
    ['c1d1', '굴 속에 숨어 사흘을 버텼다. 뿌리 사이로 물방울이 떨어졌다. 혀로 받아 마시며 생각했다. 군주는 우리에게 창을 주었지만 물은 주지 않았다.'],
    ['c1d2', '창고 지하에는 마을에서 걷어 간 곡식이 썩어 가고 있었다. 우리를 먹일 곡식이 아니라 군주의 연회에 쓸 것이라 했다. 썩어 가도 내어 주지 않았다.'],
    ['c1d3', '회랑 벽마다 뼈가 쌓여 있다. 먼저 끌려간 사람들이다. 누군가 벽에 손톱으로 적어 두었다. "우리는 겁쟁이가 아니었다. 다만 집에 가고 싶었다."'],
    ['c1d4', '갱도에는 밤낮이 없다. 무너지면 다시 판다. 십장은 군주가 초록 돌을 얻은 뒤로 사람이 달라졌다고 했다. 돌이 빛날수록 군주는 더 많은 사람을 원했다.'],
    ['c1seed', '전장은 온통 재다. 적이 누구인지도 모르고 싸웠다. 쓰러진 적의 얼굴을 보니 옆 마을 대장장이 아들이었다. 그도 창을 받은 사람이었다.'],
    ['c1pass', '돌문 고갯길에서 도망칠 기회가 있었다. 나는 돌아섰다. 내가 도망치면 어머니 집 문에 붉은 표시가 붙는다고 했으니까.'],
    ['c1camp', '야영지 사람들은 군주를 등진 이들이었다. 오스라는 이가 빵을 나눠 주었다. 창을 들고 온 나를 쫓아내지 않았다. 몇 달 만에 처음으로 깊이 잠들었다.'],
    ['c1burg', '폐성 아랫마을은 비었다. 집집마다 문에 붉은 표시가 있다. 마지막 장을 여기 남긴다. 이걸 읽는 이가 있다면 하울 마을의 내 어머니에게 전해 주오. 토빈은 끝까지 돌아가려 했다고.'] ] },
  c2: { who: '물지기 네아의 기록', town: 'c2town', pages: [
    ['c2river', '나는 아인샘의 물지기다. 아침마다 샘의 깊이를 잰다. 올봄 들어 손가락 한 마디씩 줄었다. 오늘은 강바닥에서 물고기 뼈를 주웠다.'],
    ['c2thorn', '가시덤불이 밭을 덮었다. 물 없는 땅에선 가시만 자란다. 아이들이 가시 사이에서 이슬을 핥는다.'],
    ['c2aqua', '옛사람들이 만든 수로가 무너졌는데 고칠 손이 없다. 젊은이들이 모두 아자르의 무리에 들어갔기 때문이다. 그들은 삽 대신 칼을 든다.'],
    ['c2d1', '지하 기도처에서 그들이 기도하는 소리를 들었다. 비를 달라는 기도가 아니었다. 더 많은 피를 달라는 기도였다.'],
    ['c2d2', '우물에 물 대신 붉은 것이 고여 있다. 그들은 땅이 피에 목마르다고 가르친다. 물지기로서 나는 안다. 땅은 피를 마시지 않는다.'],
    ['c2altar', '제단 언덕에 올랐다. 돌 위에 묶였던 자국이 셋. 그중 하나는 아이 손목 크기였다. 나는 물동이를 내려놓고 오래 앉아 있었다.'],
    ['c2d3', '납골당 벽에 바쳐진 사람들의 이름이 적혀 있다. 그들은 이름을 지우지 않는다. 자랑으로 여기기 때문이다. 목록 끝에 내 이웃 하갈의 이름이 있다.'],
    ['c2road', '행렬이 지나갔다. 북소리와 노래, 그리고 맨발의 사람들. 끌려가는 이들도 노래를 불렀다. 노래하지 않으면 매를 맞기 때문이다.'],
    ['c2d4', '통로는 제단으로 이어진다. 벽에 마지막 손자국들이 남아 있다. 등불을 들고 하나하나 세었다. 마흔일곱. 비는 한 번도 오지 않았다.'],
    ['c2salt', '소금 호수는 한때 우리 마을의 바다였다. 이제는 하얀 뼈밭이다. 소금을 긁어 파는 이들이 아자르에게 세금을 바친다. 물을 판 값으로.'],
    ['c2storm', '모래바람 속에서 길을 잃었다. 바람의 눈 안에서 한 노인이 돌을 둥글게 놓고 있었다. 노인이 말했다. "땅은 잠든 거요. 죽은 게 아니라."'],
    ['c2canyon', '협곡의 우리에 다음 제물이 될 사람들이 갇혀 있다. 밤마다 물동이를 몰래 날라 준다. 들키면 나도 저 안에 들어간다. 그래도 물지기가 물을 안 주면 누가 주겠나.'],
    ['c2caravan', '대상들의 무덤길에서 낙타 방울이 바람에 운다. 대상들은 오아시스를 찾아 떠났다가 돌아오지 않았다. 샘이 마르자 길이 무덤이 되었다.'],
    ['c2d5', '저수조 바닥까지 내려왔다. 마른 돌 틈에서 아주 작은 물소리가 났다. 땅의 심장은 아직 뛰고 있다. 너무 깊이 숨었을 뿐.'],
    ['c2d6', '미궁 끝에서 아자르의 명령서를 보았다. "비가 오지 않는 것은 바친 피가 모자란 탓." 그는 처음부터 비를 기다리지 않았다. 사람들이 무릎 꿇기를 기다렸다.'] ] },
  c3: { who: '도망친 검투사 카임의 기록', town: 'c3town', pages: [
    ['c3pass', '카르세드로 가는 무역로에서 나는 팔렸다. 값은 소금 두 자루. 상인은 내 이를 들여다보며 말했다. "튼튼하군. 오래 쓰겠어."'],
    ['c3slum', '성벽 밖 빈민촌에서는 먼저 빼앗는 자가 산다. 빵 한 조각에 칼이 오간다. 여기서는 굶주림이 법이다.'],
    ['c3d1', '광산에서는 해를 못 본다. 캐낸 돌만큼 물을 받는다. 늙은 광부가 쓰러졌을 때 아무도 돌아보지 않았다. 나도 돌아보지 않았다. 그게 가장 부끄럽다.'],
    ['c3quarry', '채석장은 버려졌다. 돌이 떨어진 게 아니라 사람이 떨어져서다. 감독관은 더 싼 노예를 사러 남쪽으로 갔다.'],
    ['c3d2', '굴 안에서 짐승들 곁에 잤다. 짐승은 배부르면 사냥하지 않는다. 카르세드 사람들은 배불러도 빼앗는다. 누가 짐승인가.'],
    ['c3forest', '사냥꾼의 숲에서 사람을 쫓는 사냥을 보았다. 도망친 노예가 사냥감이었다. 사냥꾼들은 웃으며 내기를 걸었다.'],
    ['c3d3', '하수도로 도망쳤다. 위에서는 연회 소리가 들리고, 아래로는 그 연회의 찌꺼기가 흘러온다. 우리는 그것을 먹었다.'],
    ['c3farm', '노예 농장의 밀은 노예가 먹지 못한다. 이삭 하나를 주웠다고 소녀의 손가락이 잘렸다. 그날 나는 도망치기로 마음먹었다.'],
    ['c3d4', '투기장에서 칼을 받았다. 이기면 하루 더 산다. 관중은 피가 튈 때마다 환호했다. 상대의 눈을 보니 나처럼 겁에 질려 있었다. 나는 칼을 내렸다.'],
    ['c3marsh', '갈대 늪에 숨어 지냈다. 거머리가 피를 빨아도 소리를 낼 수 없었다. 추격대가 바로 옆을 지나갔다. 그중 하나는 나를 보고도 못 본 척했다.'],
    ['c3d5', '라칸의 창고에는 빼앗은 것이 산처럼 쌓여 있다. 금, 비단, 아이들 장난감까지. 쓸 데 없는 것도 그저 빼앗는다. 빼앗는 것 자체가 그들의 기쁨이다.'],
    ['c3hill', '망루에서 보면 땅이 넓다. 나눠 쓰고도 남을 만큼. 그런데 왜 모두가 서로의 것을 노리는가. 나는 이 물음을 끝까지 붙들 생각이다.'],
    ['c3d6', '감옥 벽에 내 이름을 새긴다. 카임. 짐승처럼 살라는 땅에서 나는 사람으로 죽겠다. 이걸 읽는 당신은 부디 사람으로 살아 주오.'] ] },
  c4: { who: '순례자 미라의 기록', town: 'c4town', pages: [
    ['c4road', '순례자의 길에 오른 지 스무 날. 바못 대신전의 황금 우상 앞에 서면 병이 낫고 죄가 씻긴다고 했다. 나는 아픈 딸을 업고 걷는다.'],
    ['c4silent', '침묵의 마을에선 아무도 말하지 않는다. 대신전을 의심한 말 한마디로 혀를 잃은 이가 많다고 한다. 아이들조차 손짓으로만 웃는다.'],
    ['c4wheat', '밀밭은 금빛이다. 그러나 밀은 모두 대신전 창고로 간다. 밀을 거두는 이들의 얼굴은 잿빛이다.'],
    ['c4d1', '지하 기도처에서 우상이 아니라 촛불 하나 앞에서 기도하는 이들을 만났다. 그들은 노래하듯 속삭였다. "엘은 금으로 만들어지지 않는다."'],
    ['c4quarry', '백석 채석장에서 우상의 받침돌을 캔다. 일꾼들은 그 돌에 제 이름을 새기고 싶어 했다. 감독은 우상에는 한 이름만 새겨진다며 매질했다.'],
    ['c4d2', '공방에서 우상을 녹여 다시 붓는 것을 보았다. 더 크게, 더 빛나게. 장인 하나가 중얼거렸다. "어제 기도하던 것을 오늘 녹인다. 그럼 우리는 무엇에 기도했나."'],
    ['c4lake', '거울 호수에 내 얼굴이 비쳤다. 지치고 늙었다. 딸은 호수에 비친 하늘을 보며 웃었다. 진짜 하늘은 그 위에 있는데.'],
    ['c4exile', '추방자의 협곡에는 우상에 절하지 않은 이들이 산다. 가난하지만 서로의 눈을 본다. 바못에서는 모두 우상만 본다.'],
    ['c4d3', '심판의 감옥에 우상에 침을 뱉은 노인이 있다. 그는 웃으며 말했다. "사람이 만든 빛은 등불이지. 신이 아니야."'],
    ['c4hill', '봉화 언덕에 불이 오른다. 순례자가 또 도착했다는 신호다. 대신전은 사람이 많아질수록 기뻐한다. 사람이 아니라 숫자를 기뻐한다.'],
    ['c4d4', '옛 성소는 소박하다. 금붙이 하나 없다. 벽에 새겨진 글은 단 한 줄, "너는 나 외에는 다른 신들을 네게 두지 말라." 먼지를 털어 내자 빛이 들었다.'],
    ['c4court', '대신전 앞뜰은 금으로 덮였다. 순례자들이 가진 것을 다 바쳤기 때문이다. 내 마지막 은반지도 저 바닥 어딘가에 있다. 딸의 열은 내리지 않았다.'],
    ['c4d5', '거울의 미궁에서 수천 개의 나를 보았다. 모두 무언가를 바라고 있었다. 우상은 우리가 바라는 것을 비추는 거울일 뿐이었다.'],
    ['c4d6', '가장 깊은 곳까지 내려왔다. 딸은 내 등에서 잠들었고 열이 내렸다. 우상 덕이 아니다. 지하 기도처 사람들이 나눠 준 약초 덕이다. 이제 돌아간다. 금이 아닌 길로.'] ] }
};
const REC_ZONE = {}; for (const [ch, o] of Object.entries(REC)) o.pages.forEach(([z, txt], i) => { REC_ZONE[z] = { ch, i, txt, id: ch + ':' + i }; });
const recUnder = z => !!(ZONES[z] && (ZONES[z].under || ZONES[z].cave || ZONES[z].dungeon));
const recLv = () => (C1X_LORD[zoneId] && C1X_LORD[zoneId].lv) || Math.max(1, (P && P.lvl) || 1);
const recHash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const RECS = { gen: -1, page: null, chest: null, tower: null, stay: 0, m0: 0, mT: 0 };
function recCount(ch) { const Q2 = Q.rec || {}; return REC[ch].pages.filter((_, i) => Q2[ch + ':' + i]).length; }
function recSetup() {
  RECS.gen = C1X.gen; RECS.page = null; RECS.chest = null; RECS.tower = null; RECS.stay = 0; RECS.m0 = 0; RECS.mT = time + 2.5;
  const r = REC_ZONE[zoneId]; if (!r) return;
  const L = C1X_LORD[zoneId], h = recHash(zoneId), N = (ZONES[zoneId].size || 128);
  let x, y; if (recUnder(zoneId)) { const bx = L ? L.x : 64, by = L ? L.y : 64; x = bx - 7 + (h % 5); y = by + 5 + ((h >> 4) % 4); }
  else { x = N * (.22 + ((h % 1000) / 1000) * .56); y = N * (.22 + (((h >> 10) % 1000) / 1000) * .56); }
  [x, y] = c1xOpen(x, y);
  RECS.page = { x, y, r, got: !!(Q.rec && Q.rec[r.id]) };
  if (recUnder(zoneId)) RECS.chest = c1xChest(x + 1.6, y + .4, { lv: recLv(), name: '잊힌 유물 상자' });
}
function recRead(pg) {
  const r = pg.r, ch = REC[r.ch], first = !(Q.rec && Q.rec[r.id]); Q.rec = Q.rec || {}; Q.rec[r.id] = 1; pg.got = true;
  const n = recCount(r.ch), N = ch.pages.length, base = { c1: 160, c2: 750, c3: 1900, c4: 3600 }[r.ch] || 200;
  let extra = '';
  if (first) { gainXp(base); extra = `<p class="lore">처음 읽은 기록 · 경험치 +${base}</p>`;
    if (recUnder(zoneId)) { drops.push({ x: pg.x + .5, y: pg.y + .4, k: 'item', item: makeItem(rndSlot(), recLv() + 1, Math.max(2, rollRarity(1)), P.cls), t: 0 }); extra += '<p class="lore">기록 곁에 묻혀 있던 유물을 찾았다</p>'; }
    if (n >= N && !(Q.recDone && Q.recDone[r.ch])) { Q.recDone = Q.recDone || {}; Q.recDone[r.ch] = 1; const gold = base * 6; P.gold += gold; gainXp(base * 5);
      drops.push({ x: P.x + .7, y: P.y + .5, k: 'item', item: makeItem(rndSlot(), recLv() + 2, Math.max(3, rollRarity(2)), P.cls), t: 0 }); P.pots.hp += 3; P.pots.mp += 2;
      extra += `<p class="lore">${ch.who}을(를) 모두 모았다 · 금화 ${gold} · 경험치 +${base * 5} · 귀한 장비 1개 · 물약 5개</p>`;
      later(.6, () => { flash(.3, '255,235,180'); floater(P.x, P.y, '기록을 모두 모았다', '#ffe8a0', 18, 110); sfx('gold'); }); }
    persist(); $('quest').dataset.sig = ''; }
  fx('fx_holy', pg.x, pg.y, { z: 14, size: 110, silent: true }); sfx('chime');
  DLG_MODE = 'npc'; showDialog(`${ch.who} ${r.i + 1}`, `${ZONES[zoneId].name} · 기록 ${n} / ${N}`, `<p class="lore">${r.txt}</p>${extra}`, [{ label: '닫기', fn: closeDialog }]);
}
// the stone tower: rises where the dungeon's master fell (or once the dungeon is cleared) and takes you home
function recTower(x, y) {
  if (RECS.tower || !recUnder(zoneId)) return; const [cx, cy] = c1xOpen(x, y);
  if (SPR.tower && !SPR.tower_exit) SPR.tower_exit = { img: SPR.tower.img, w: SPR.tower.w * .66, h: SPR.tower.h * .66 };
  const t = { k: 'prop', spr: SPR.tower_exit ? 'tower_exit' : 'pillar', x: cx - 1, y: cy - 1, w: 2, d: 2, recTower: 1, cx, cy, t0: time };
  statics.push(t); RECS.tower = t; RECS.stay = 0;
  fx('fx_holy', cx, cy, { z: 20, size: 240, silent: true }); ring(cx, cy, 2.2, 'rgba(255,236,170,.95)', .8, 6); shake(4); sfx('chime');
  floater(cx, cy, '석탑이 솟아올랐다', '#ffe8a0', 17, 110); logMsg('던전 깊은 곳에 석탑이 솟았습니다 · 석탑의 빛 속으로 들어가면 마을로 돌아갑니다.', 'gold');
}
function recTick(dt) {
  if (!P || !ZONE || typeof C1X !== 'object') return;
  if (RECS.gen !== C1X.gen) { if (C1X.seen !== C1X.gen) return; recSetup(); }
  if (!P.alive || paused()) return;
  const pg = RECS.page; if (pg && !pg.got && dxy(P.x, P.y, pg.x, pg.y) < 1.4) recRead(pg);
  // a dungeon with no master: the tower rises once nearly every enemy in it has fallen
  if (recUnder(zoneId) && !C1X_LORD[zoneId] && !RECS.tower) { const live = monsters.filter(m => m.alive && !m.ally && !m.tamed).length;
    if (!RECS.m0 && time > RECS.mT) RECS.m0 = live; if (RECS.m0 >= 6 && live <= RECS.m0 * .15) recTower(P.x + 2, P.y + 1); }
  const t = RECS.tower; if (t && time - t.t0 > 1) { const d = dxy(P.x, P.y, t.cx, t.cy);
    if (d > 3.2) RECS.stay = 0;
    else if (d < 1.9 && !RECS.stay && $('dialog').hidden) { RECS.stay = 1; const town = (REC[zoneId.slice(0, 2)] || {}).town;
      if (town && ZONES[town]) { DLG_MODE = 'npc'; showDialog('석탑', '빛의 길', '<p>석탑 꼭대기의 빛이 발밑까지 내려와 길을 연다. 이 빛을 따라가면 마을로 돌아갈 수 있다.</p>',
        [{ label: `${ZONES[town].name}(으)로 돌아가기`, fn: () => { closeDialog(); fx('fx_holy', P.x, P.y, { z: 20, size: 200, silent: true }); later(.35, () => travel(town)); } }, { label: '조금 더 머무르기', ghost: true, fn: closeDialog }]); } } }
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { recTick(dt); } catch (e) { console.error(e); } }; }
// the master falls: the tower rises beside its treasure
{ const k0 = kill; kill = function (m) { const lord = m && m.alive && m.c1lord, x = m && m.x, y = m && m.y; const r = k0.apply(this, arguments);
    if (lord && recUnder(zoneId)) later(1.6, () => { try { recTower(x - 2.2, y + 1.2); } catch (_) { } }); return r; }; }
// the page's light and mark; the tower's light
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try {
    const pg = RECS.page; if (pg && !pg.got && RECS.gen === C1X.gen && dxy(P.x, P.y, pg.x, pg.y) < 22) { const sx = isoX(pg.x, pg.y), sy = isoY(pg.x, pg.y), a = .38 + .2 * Math.sin(time * 2.6);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, sy - 160, 0, sy); g.addColorStop(0, 'rgba(190,220,255,0)'); g.addColorStop(1, `rgba(200,225,255,${a})`); c.fillStyle = g; c.fillRect(sx - 6, sy - 160, 12, 160);
      c.globalAlpha = a; c.fillStyle = 'rgb(200,225,255)'; c.beginPath(); c.ellipse(sx, sy - 2, 16, 7, 0, 0, TAU); c.fill(); c.restore(); marker(c, sx, sy - 40, '✦'); }
    const t = RECS.tower; if (t) { const sx = isoX(t.cx, t.cy), sy = isoY(t.cx, t.cy), a = .3 + .15 * Math.sin(time * 2);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = 'rgb(255,226,150)'; c.beginPath(); c.ellipse(sx, sy + 4, 46, 20, 0, 0, TAU); c.fill(); c.restore(); }
  } catch (_) { } }; }
// the mission panel: the page in this place, and how many of the chapter's are found
{ const qr = qpRows; qpRows = function () { const R = qr.apply(this, arguments); try { const pg = RECS.page; if (pg && !pg.got && RECS.gen === C1X.gen) { const ch = pg.r.ch;
      R.unshift({ t: `기록 · ${REC[ch].who} (${recCount(ch)} / ${REC[ch].pages.length})`, x: pg.x, y: pg.y, d: dxy(P.x, P.y, pg.x, pg.y) }); }
    if (RECS.tower) R.unshift({ t: '석탑 · 마을로 돌아가는 빛', x: RECS.tower.cx, y: RECS.tower.cy, d: dxy(P.x, P.y, RECS.tower.cx, RECS.tower.cy) }); } catch (_) { } return R; }; }
