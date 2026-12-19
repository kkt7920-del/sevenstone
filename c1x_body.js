/* ===== 1장 마무리 (2026-12-13): 지하 굴 4곳의 굴 주인(중간 보스)·보물 상자, 마을 사람들의 의뢰 4개, 들판 곳곳의 이벤트 =====
   - 지하 굴(뿌리 아래 굴·곡식 창고 지하·납골 회랑·참호 갱도) 한가운데 굴방에 굴 주인이 산다. 쓰러뜨리면 그 자리에 보물 상자.
     굴에 다시 들어오면 굴 주인도 다시 있다(사냥용). 의뢰 물건은 처음 쓰러뜨렸을 때 얻는다.
   - 의뢰: 포나·미로·세린·하나가 굴 주인 하나씩을 맡긴다. 받은 의뢰는 화면 위 임무 칸에 한 줄로 보인다.
   - 이벤트(들판 4곳): 습격(세 번 몰려오는 적을 막으면 상자) · 숨긴 상자 · 엘의 축복(체력·정신력 회복과 60초 축복) · 사연(처음 읽으면 경험치).
     지역에 들어올 때마다 다시 생긴다(사연은 한 번만 경험치). */
const C1X = { gen: 0, seen: -1, ev: [], chests: [], marks: 1 };
(function () {
  const base = (k, o) => Object.assign({}, MT[k], { boss: true, elite: true, deadT: 2 }, o);
  MT.c1mbW = base('wolf1', { name: '굴의 우두머리 잿빛엄니', hp: 25000, dmg: 90, spd: 2.6, range: 1.45, cd: .85, xp: 450, r: .8, h: 70, scale: 1.8, tint: '#b8b8c4', sb: 'c1fang' });
  MT.c1mbZ = base('zom3', { name: '배부른 창고지기 그로브', hp: 29000, dmg: 105, spd: 1.05, range: 1.5, cd: 1.4, xp: 500, r: .85, h: 100, scale: 1.55, tint: '#c8b070', sb: 'c1hoard' });
  MT.c1mbS = base('skl3', { name: '이름 없는 납골당지기', hp: 31000, dmg: 112, spd: 1.2, range: 1.5, cd: 1.3, xp: 560, r: .85, h: 106, scale: 1.5, tint: '#ddd8cc', sb: 'c1bone' });
  MT.c1mbK = base('skl1', { name: '징집관 하우겐', hp: 33000, dmg: 120, spd: 1.3, range: 1.6, cd: 1.2, xp: 600, r: .85, h: 106, scale: 1.5, tint: '#c06a58', sb: 'c1draft' });
  Object.assign(STORY_BOSS, {
    c1fang: { col: '215,215,225', fx: 'fx_dust', strike: '크르르릉—', wave: '우우우우—!', call: '(무리를 부르는 긴 울음)', adds: ['wolf1', 'dog1'], lv: 4 },
    c1hoard: { col: '205,185,95', fx: 'fx_smoke', strike: '이건 다 내 거야!', wave: '더… 더 많이…', call: '굶주린 자들아, 먹어라', adds: ['zom1', 'zom2'], lv: 5 },
    c1bone: { col: '225,220,205', fx: 'fx_dark', strike: '이름을 잊어라', wave: '여기 묻힌 자들은 이름이 없다', call: '일어나라, 이름 없는 자들아', adds: ['skl1', 'skl2'], lv: 6 },
    c1draft: { col: '235,125,95', fx: 'fx_explosion', strike: '열다섯이 넘었느냐!', wave: '창을 들어라!', call: '징집병들, 정렬!', adds: ['skl1', 'skl3'], lv: 6, rage: '도망병은 없다!' }
  });
})();
// the cave lords: where they live and which errand they belong to
const C1X_LORD = {
  c1d1: { type: 'c1mbW', x: 60, y: 58, lv: 6, q: 'pona' },
  c1d2: { type: 'c1mbZ', x: 66, y: 62, lv: 7, q: 'miro' },
  c1d3: { type: 'c1mbS', x: 62, y: 66, lv: 9, q: 'serin' },
  c1d4: { type: 'c1mbK', x: 64, y: 60, lv: 10, q: 'hana' }
};
// the errands of 하울 마을
const C1X_Q = {
  pona: { who: '우리지기 포나', cave: 'c1d1', item: '아빠 말의 굴레', title: '잿빛엄니 사냥', hint: '벌목장 숲길 북쪽 끝 → 뿌리 아래 굴', gold: 250, xp: 260,
    offer: '<p>숲 밑 굴에 커다란 잿빛 늑대가 살아요. 밤마다 우리 짐승들을 물어 가요.</p><p>아빠 말 \'바람이\'도 그날 밤 사라졌어요. 굴은 벌목장 숲길 북쪽 끝에서 땅 밑으로 내려가면 있어요. …그 늑대 좀 쫓아내 주세요.</p>',
    wait: '<p>잿빛엄니는 뿌리 아래 굴 한가운데 굴방에 있대요. 벌목장 숲길 북쪽 끝으로 내려가세요.</p>',
    done: '<p>이건… 바람이 굴레예요. 바람이는 돌아오지 못했지만, 이제 늑대가 우리 짐승을 물어 가진 않겠죠.</p><p>아빠가 돌아오면 꼭 말할게요. 가디언이 지켜 줬다고. 고마워요.</p>' },
  miro: { who: '행상인 미로', cave: 'c1d2', item: '곡식 창고 열쇠', title: '창고지기의 곡식', hint: '버려진 농가 들판 동쪽 끝 → 곡식 창고 지하', gold: 300, xp: 320,
    offer: '<p>농가 들판 창고 밑에 곡식이 산더미처럼 쌓여 있다오. 전쟁 때 군주의 창고지기가 마을 곡식을 다 거둬 숨겨 둔 거지. 그자가 죽어서도 그걸 지키고 있다는군.</p><p>열쇠를 가져오면… 반은 내가, 반은— 아니, 아니오. 마을에 나눠 주겠소. 정말이오.</p>',
    wait: '<p>곡식 창고 지하는 버려진 농가 들판 동쪽 끝으로 내려가면 있소. 창고지기 그로브가 열쇠를 차고 있을 거요.</p>',
    done: '<p>열쇠로구먼. …그자도 처음엔 마을을 먹이려고 모았겠지. 모을수록 나눌 줄을 몰랐을 뿐.</p><p>곡식은 전부 마을에 풀겠소. 이번만큼은 셈을 안 하겠소. 이건 내 몫에서 떼어 드리는 거요.</p>' },
  serin: { who: '약초꾼 세린', cave: 'c1d3', item: '이름 새긴 나무패 묶음', title: '이름 없는 병사들', hint: '옛 묘지 언덕 남쪽 끝 → 납골 회랑', gold: 350, xp: 380,
    offer: '<p>묘지 언덕 아래 납골 회랑에 이름 없는 병사들의 뼈가 쌓여 있대요. 징집될 때 목에 걸었던 나무패가 거기 있을 거예요.</p><p>그걸 찾아오면 가족들에게 이름을 돌려줄 수 있어요. 납골당지기가 그 패들을 쥐고 놓지 않는대요.</p>',
    wait: '<p>납골 회랑은 옛 묘지 언덕 남쪽 끝으로 내려가면 있어요. 조심하세요.</p>',
    done: '<p>…스물일곱 개. 하나하나 다 이름이 있어요.</p><p>한나 아주머니 아들 이름도 있을까요? 오늘 밤 다 읽어 볼게요. 이건 치료소에서 아껴 둔 거예요. 가져가세요.</p>' },
  hana: { who: '대장장이 하나', cave: 'c1d4', item: '징집 명부', title: '징집관의 명부', hint: '잿빛 전장 서쪽 끝 → 참호 갱도', gold: 400, xp: 440,
    offer: '<p>전장 밑 참호 갱도에 징집관 하우겐이 아직 버티고 있다지. 그자가 든 명부에 우리 아이들 이름이 다 적혀 있어.</p><p>내가 만든 창을 그 아이들 손에 쥐여 준 명부 말이야. 가져와. 이 화로에 넣어 버릴 거야.</p>',
    wait: '<p>참호 갱도는 잿빛 전장 서쪽 끝으로 내려가면 있어. 하우겐은 갱도 한가운데 지휘 참호에 있다.</p>',
    done: '<p>(하나가 명부를 화로에 밀어 넣는다. 종이가 한참 동안 탄다.)</p><p>…이제 이 망치로 다시 쟁기를 만들 거야. 받아, 내가 마지막으로 만든 칼날이야. 칼은 이걸로 끝이야.</p>' }
};
// events in the four fields
const C1X_EV = {
  c1saw: [
    { k: 'shrine', x: 22, y: 22, name: '은빛 이끼 제단', txt: '이끼 덮인 작은 제단에 손을 얹자 엘의 빛이 스며든다.' },
    { k: 'ambush', x: 106, y: 38, name: '빈터의 매복', types: ['wolf1', 'dog1', 'wolf1'], lv: 4 },
    { k: 'cache', x: 104, y: 112, name: '쓰러진 고목 아래 숨긴 상자', lv: 4 },
    { k: 'lore', x: 16, y: 80, name: '은빛 이끼 샘', id: 'saw_spring', xp: 80, txt: '<p>샘가 바위에 아이 키 높이로 금이 그어져 있다. 해마다 하나씩, 열다섯 개. 열여섯 번째 금은 없다.</p><p class="lore">"내년엔 아버지만큼 크겠지." — 바위에 새긴 글씨</p>' }
  ],
  c1farm: [
    { k: 'ambush', x: 24, y: 24, name: '허수아비 밭의 습격', types: ['zom1', 'zom2', 'dog1'], lv: 5 },
    { k: 'cache', x: 100, y: 106, name: '버려진 곡식 수레', lv: 5 },
    { k: 'shrine', x: 24, y: 106, name: '들판 끝 우물', txt: '맑은 우물물을 한 모금 마신다. 몸이 가벼워진다.' },
    { k: 'lore', x: 88, y: 24, name: '멈춘 풍차', id: 'farm_mill', xp: 100, txt: '<p>풍차 문에 세금 고지서가 겹겹이 붙어 있다. 맨 위 것은 곡식 대신 \'사내 하나\'를 내라고 적혀 있다.</p><p class="lore">"곡식이 없으면 아들을, 아들이 없으면 집을." — 군주의 세금 포고</p>' }
  ],
  c1grave: [
    { k: 'ambush', x: 112, y: 94, name: '무너진 예배당의 습격', types: ['skl1', 'skl2', 'zom2'], lv: 6 },
    { k: 'cache', x: 30, y: 98, name: '안개 웅덩이 속 상자', lv: 6 },
    { k: 'lore', x: 34, y: 26, name: '까마귀 나무', id: 'grave_crow', xp: 120, txt: '<p>까마귀들이 앉은 나무 아래 편지 한 장이 끈에 묶여 걸려 있다. 비에 젖어 반쯤 지워졌다.</p><p class="lore">"어머니, 저는 괜찮아요. 군주님 말씀으로는 이번 싸움만 이기면 모두 집에 간대요. 이번 싸움만."</p>' }
  ],
  c1seed: [
    { k: 'ambush', x: 98, y: 36, name: '징집병 야영 터의 습격', types: ['skl1', 'skl3', 'skl2'], lv: 7 },
    { k: 'shrine', x: 96, y: 92, name: '전사자 무덤', txt: '무덤 앞에 무릎 꿇고 잠시 기도한다. 엘이 이 땅을 잊지 않으셨다.' },
    { k: 'cache', x: 72, y: 62, name: '무너진 방책 진지의 군자금 상자', lv: 7 }
  ]
};
// one more count every time a zone is built (spawning waits for the update after travel has reset the monsters)
{ const lz = loadZone; loadZone = function (id) { const r = lz.apply(this, arguments); C1X.gen++; return r; }; }
const c1xOpen = (x, y) => { if (canStand(x, y, false)) return [x, y]; const o = nearestOpen(x, y, false); return o ? [o[0] + .5, o[1] + .5] : [x, y]; };
function c1xChest(x, y, o) {
  const [cx, cy] = c1xOpen(x, y);
  const c = Object.assign({ k: 'prop', spr: 'int_chest', x: cx - .5, y: cy - .5, w: 1, d: 1, id: 'c1chest', ax: cx, ay: cy + .6, oy: 8, c1chest: 1, cx, cy, lv: 4, rar: 1 }, o);
  statics.push(c); C1X.chests.push(c); return c;
}
function c1xLoot(c) {
  if (c.opened) return; c.opened = 1; const i = statics.indexOf(c); if (i >= 0) statics.splice(i, 1);
  const lv = c.lv || 4, n = Math.round((lv * 12 + rnd() * lv * 10) * (c.big ? 4 : 1.6));
  drops.push({ x: c.cx + .3, y: c.cy + .3, k: 'gold', n, t: 0 });
  for (let k = 0; k < (c.big ? 2 : 1); k++) drops.push({ x: c.cx + (rnd() - .5) * 1.2, y: c.cy + (rnd() - .5) * 1.2, k: 'item', item: makeItem(rndSlot(), lv + (c.big ? 1 : 0), c.big ? Math.max(2, rollRarity(1)) : Math.max(1, rollRarity(1)), P.cls), t: 0 });
  if (rnd() < (c.big ? 1 : .5)) drops.push({ x: c.cx - .4, y: c.cy + .2, k: 'hp', n: c.big ? 2 : 1, t: 0 });
  sparks(c.cx, c.cy, '#ffd77a', 18, 40); ring(c.cx, c.cy, 1.2, 'rgba(255,215,120,.9)', .4, 4); sfx('gold');
  floater(c.cx, c.cy, c.big ? '굴 주인의 보물' : '보물 상자', '#ffd77a', 15, 70); logMsg((c.name || '보물 상자') + '을(를) 열었습니다.', 'gold');
}
function c1xSetup() {
  C1X.seen = C1X.gen; C1X.ev = []; C1X.chests = [];
  const L = C1X_LORD[zoneId];
  if (L) { const [x, y] = c1xOpen(L.x, L.y), m = spawnMonster(L.type, x, y, L.lv); m.hx = x; m.hy = y; m.c1lord = L; m.sp1 = 3; m.sp2 = 7; }
  for (const e0 of C1X_EV[zoneId] || []) {
    const e = Object.assign({}, e0, { st: 0 }); [e.x, e.y] = c1xOpen(e.x, e.y); C1X.ev.push(e);
    if (e.k === 'cache') e.chest = c1xChest(e.x, e.y, { lv: e.lv, name: e.name });
  }
}
// a cave lord falls: the treasure where it stood, and the errand's thing in hand
{ const k0 = kill; kill = function (m) {
    k0.apply(this, arguments);
    const L = m.c1lord; if (!L) return;
    c1xChest(m.x, m.y, { lv: L.lv + 1, big: 1, name: m.def.name + '의 보물 상자' });
    if (!L.q || !C1X_Q[L.q]) return;   // 의뢰 없는 굴 주인 (2장 새 던전)
    Q.c1q = Q.c1q || {}; const q = C1X_Q[L.q], st = Q.c1q[L.q] || 0;
    if (st < 2) { Q.c1q[L.q] = st === 1 ? 2 : -1; later(1, () => { floater(P.x, P.y, q.item + ' 획득', '#ffe08a', 15, 80); logMsg(`[의뢰] ${q.item}을(를) 손에 넣었습니다 · ${q.who}에게 가져가세요.`, 'gold'); }); $('quest').dataset.sig = ''; persist(); }
  }; }
// the errand talk comes before the usual words (but never in front of the story)
function c1xQTalk(id, orig, it) {
  const q = C1X_Q[id]; Q.c1q = Q.c1q || {}; const st = Q.c1q[id] || 0, sub = (zoneId === C1_TOWN ? '하울 마을' : (ZONE.town || '마을')) + ' · 의뢰', close = { label: '닫기', ghost: true, fn: closeDialog };
  const shop = id === 'miro' || id === 'hana' ? [{ label: '물건 보기', fn: () => { closeDialog(); orig(it); } }] : [];
  const reward = () => { Q.c1q[id] = 3; P.gold += q.gold; P.pots.hp += 2; P.pots.mp += 1; gainXp(q.xp); const L = C1X_LORD[q.cave];
    drops.push({ x: P.x + .6, y: P.y + .6, k: 'item', item: makeItem(rndSlot(), L.lv + 1, Math.max(2, rollRarity(1)), P.cls), t: 0 });
    logMsg(`[의뢰 완료] ${q.title} · 금화 ${q.gold} · 경험치 ${q.xp} · 물약 3개 · 장비 1개`, 'gold'); floater(P.x, P.y, '의뢰 완료', '#ffe08a', 16, 90); sfx('gold'); $('quest').dataset.sig = ''; persist(); };
  DLG_MODE = 'npc';
  if (st === 0) showDialog(q.who, sub, q.offer + `<p class="lore">의뢰 · ${q.title} — ${q.hint}</p>`, [{ label: '맡겠습니다', fn: () => { Q.c1q[id] = 1; logMsg(`[의뢰] ${q.title} · ${q.hint}`, 'gold'); $('quest').dataset.sig = ''; persist(); closeDialog(); } }, ...shop, close]);
  else if (st === -1) showDialog(q.who, sub, q.offer + `<p>…그건 ${q.item}! 벌써 가져오셨어요?</p>`, [{ label: `${q.item} 건네기`, fn: () => { showDialog(q.who, sub, q.done, [{ label: '받기', fn: () => { reward(); closeDialog(); } }]); } }, ...shop]);
  else if (st === 1) showDialog(q.who, sub, q.wait, [...shop, close]);
  else if (st === 2) showDialog(q.who, sub, `<p>${q.item}…! 정말 가져오셨군요.</p>`, [{ label: `${q.item} 건네기`, fn: () => { showDialog(q.who, sub, q.done, [{ label: '받기', fn: () => { reward(); closeDialog(); } }]); } }, ...shop]);
  else return false;
  return true;
}
{ const oi = openInteract; openInteract = function (it) {
    if (it && it.c1chest) { c1xLoot(it); return; }
    const s = typeof storyCur === 'function' ? storyCur() : null;
    if (it && C1X_Q[it.id] && zoneId === C1_TOWN && !(s && s.t === 'talk' && s.npc === it.id) && c1xQTalk(it.id, oi, it)) return;
    return oi.apply(this, arguments);
  }; }
// the errands on the quest panel: one short line each, only while they are open
function c1SideHtml() {
  const q = Q.c1q || {}, rows = [];
  for (const [id, o] of Object.entries(C1X_Q)) { const st = q[id] || 0; if (st === 1) rows.push(`<small class="c1s">의뢰 · ${o.title} — ${o.hint.split(' → ')[1]}</small>`); else if (st === 2 || st === -1) rows.push(`<small class="c1s">의뢰 · ${o.item} → ${o.who}</small>`); }
  return rows.slice(0, 2).join('');
}
function c1SideSig() { const q = Q.c1q || {}; return Object.keys(C1X_Q).map(k => q[k] || 0).join(''); }
// the events: walk in and they happen
function c1xTick(dt) {
  if (!P || !ZONE || !ZONE.ch1) return;
  if (C1X.seen !== C1X.gen) c1xSetup();
  if (!P.alive || paused()) return;
  for (const c of C1X.chests) if (!c.opened && dxy(P.x, P.y, c.cx, c.cy) < 1.15) c1xLoot(c);
  for (const e of C1X.ev) {
    const d = dxy(P.x, P.y, e.x, e.y);
    if (e.k === 'shrine' && !e.st && d < 1.6) { e.st = 1; P.hp = P.maxhp; P.mp = P.maxmp; P.bless = Math.max(P.bless || 0, 60);
      fx('fx_holy', e.x, e.y, { z: 20, size: 200 }); ring(e.x, e.y, 1.6, 'rgba(255,240,180,.9)', .6, 5); sfx('skill');
      floater(P.x, P.y, '엘의 축복 · 60초', '#fff0b0', 16, 90); logMsg(`${e.name} · ${e.txt} 체력·정신력이 모두 차고 60초 동안 축복(주는 피해 +20%, 받는 피해 -20%)을 받습니다.`, 'gold'); }
    else if (e.k === 'lore' && !e.st && d < 1.4) { e.st = 1; Q.c1lore = Q.c1lore || {}; const first = !Q.c1lore[e.id]; Q.c1lore[e.id] = 1; if (first) { gainXp(e.xp); persist(); }
      DLG_MODE = 'npc'; showDialog(e.name, '살펴보기', e.txt + (first ? `<p class="lore">경험치 +${e.xp}</p>` : ''), [{ label: '닫기', fn: closeDialog }]); }
    else if (e.k === 'ambush') {
      if (!e.st && d < 5.5) { e.st = 1; e.wave = 0; e.next = time + .6; e.mobs = []; floater(P.x, P.y - .2, e.name + '!', '#ff9a7a', 18, 110); logMsg(`[습격] ${e.name} · 몰려오는 적을 세 번 막아 내세요.`, 'gold'); shake(6); sfx('boom'); }
      if (e.st === 1) {
        e.mobs = e.mobs.filter(m => m.alive);
        if (!e.mobs.length && time > e.next) {
          if (e.wave >= 3) { e.st = 2; e.chest = c1xChest(e.x, e.y, { lv: e.lv + 1, name: e.name + ' 전리품' }); floater(e.x, e.y, '습격을 막아 냈다!', '#ffe08a', 17, 100); logMsg(`[습격] ${e.name}을(를) 막아 냈습니다 · 전리품 상자가 나타났습니다.`, 'gold'); continue; }
          e.wave++; const n = 4 + e.wave * 2; floater(P.x, P.y, `습격 ${e.wave} / 3`, '#ffb090', 16, 90);
          for (let k = 0; k < n; k++) for (let t = 0; t < 12; t++) { const a = rnd() * TAU, r = 3.5 + rnd() * 2.5, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (!canStand(x, y, true)) continue;
            const m = spawnMonster(e.types[k % e.types.length], x, y, e.lv + (e.wave === 3 && k === 0 ? 2 : 0)); m.aggro = true; m.hx = e.x; m.hy = e.y; e.mobs.push(m); fx('fx_dust', x, y, { z: 4, size: 90 }); break; }
          e.next = time + 1.2;
        }
        if (d > 22) { e.st = 0; for (const m of e.mobs) m.alive = false; e.mobs = []; }   // walked away: it waits for the next time
      }
    }
  }
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { c1xTick(dt); } catch (err) { console.error(err); } }; }
// marks over the events and the errand-givers
function c1xTop(c) {
  if (!ZONE || !ZONE.ch1) return;
  for (const e of C1X.ev) { if (e.st || e.k === 'cache') continue; if (dxy(P.x, P.y, e.x, e.y) > 20) continue;
    const sx = isoX(e.x, e.y), sy = isoY(e.x, e.y), a = .35 + .2 * Math.sin(time * 3), col = e.k === 'ambush' ? '255,120,90' : e.k === 'shrine' ? '255,235,160' : '170,210,255';
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, sy - 150, 0, sy); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(sx - 7, sy - 150, 14, 150); c.restore();
    marker(c, sx, sy - 40, e.k === 'ambush' ? '!' : e.k === 'shrine' ? '+' : '?'); }
  for (const ch of C1X.chests) { if (ch.opened) continue; const sx = isoX(ch.cx, ch.cy), sy = isoY(ch.cx, ch.cy); if (Math.abs(sx + camOX) > 4000) continue;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .2 * Math.sin(time * 4 + ch.cx); c.fillStyle = '#ffcf6a'; c.beginPath(); c.ellipse(sx, sy - 6, 26, 12, 0, 0, TAU); c.fill(); c.restore(); }
  if (zoneId === C1_TOWN) { const q = Q.c1q || {}, s = storyCur();
    for (const n of ZONE.npcs || []) { const o = C1X_Q[n.id]; if (!o) continue; const st = q[n.id] || 0; if (!(st === 0 || st === 2 || st === -1)) continue; if (s && s.t === 'talk' && s.npc === n.id) continue;
      if (Q.stage < 1 && st === 0) continue;   // the errands open once 오르나 has been met
      marker(c, isoX(n.x, n.y) + 16, isoY(n.x, n.y) - 92, st === 0 ? '…' : '!'); } }
}
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); c1xTop(c); }; }

/* ===== 레벨 차이 경험치 (2026-12-13 자동 플레이 시험 뒤): 나보다 3레벨 이상 낮은 몬스터는 경험치가 줄어든다.
   1장을 몰아서 사냥하면 19레벨까지 올라 바르톨이 19초 만에 쓰러졌다 → 지역 레벨에 맞춰 자라도록. ===== */
function xpLvMul(m) { const d = P.lvl - (m.lvl || 1); if (d <= 2) return 1; return Math.max(m.def.boss ? .3 : .05, 1 - .25 * (d - 2)); }
