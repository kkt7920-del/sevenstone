/* ===== 아이템 보완 (2026-12-13) ====================================================================================
   ① 장비 강화 +1~+10 (대장장이 하나) · ② 보스 전용 고유 장비 (동굴 군주 4 + 바르톨) · ③ 분해 · 잠금
   ④ 소켓 · 보석 (5종 × 5등급, 합성) · ⑤ 레벨대별 이름 있는 전설 장비 (8단계 × 5종)
   ⑥ 신화 세트: 신화 등급 + 3단계(Lv6)·4단계(Lv9) 공격 스킬의 세트 — 4개를 맞추면 그 스킬이 기본 공격이 되고 정신력을 쓰지 않는다
   새 능력: dr 받는 피해 감소 · bossD 보스·정예 피해 · killHeal 처치 시 생명력 · killAgi 처치 시 민첩 · potP 물약 회복량 */
const IT_SP = ['dr', 'bossD', 'killHeal', 'killAgi', 'potP'];
Object.assign(STAT_LABEL, { dr: '받는 피해 감소', bossD: '보스·정예 피해', killHeal: '처치 시 생명력 회복', killAgi: '처치 시 4초 민첩', potP: '물약 회복량' });
for (const k of ['dr', 'bossD', 'killHeal', 'potP']) PCT.add(k);
for (const k of IT_SP) if (!STAT_ORDER.includes(k)) STAT_ORDER.push(k);
const GEAR_OK = it => it && SLOTS.includes(it.slot);
const MATS = () => { const M = Q.mats = Q.mats || {}; M.enh = M.enh || 0; if (!Array.isArray(M.gem)) M.gem = GEMS.map(() => [0, 0, 0, 0, 0]); return M; };   // 캐릭터 저장(Q)에 함께 저장
let IT_BUSY = 0, IT_SHOPPING = 0;

/* ---------- 보석 ---------- */
const GEM_GR = ['조각난', '깨진', '', '빛나는', '완벽한'];
const GEM_FX = [['power', [3, 6, 10, 16, 25]], ['mp', [12, 24, 40, 65, 100]], ['hp', [20, 40, 70, 110, 170]], ['crit', [.006, .012, .02, .03, .045]], ['armor', [5, 10, 18, 28, 42]]];
// 보석은 모양이 다르고, 장비 부위마다 맞는 소켓 모양이 정해져 있다 (2026-12-15) — 공격 보석을 모든 장비에 몰아 박지 못하게
const GEM_SH = [{ f: '▲', n: '삼각' }, { f: '●', n: '물방울' }, { f: '■', n: '네모' }, { f: '◆', n: '마름모' }, { f: '⬢', n: '육각' }];   // 루비·사파이어·에메랄드·토파즈·자수정
const SOCK_SH = { weapon: { o: '△', n: '무기', ok: [0, 3] }, armor: { o: '□', n: '방어구', ok: [2, 4] }, jewel: { o: '○', n: '장신구', ok: [1, 3] } };
const sockGroup = it => ['weapon', 'offhand', 'weapon2', 'offhand2'].includes(it.slot) ? 'weapon' : ['neck', 'ear', 'ring', 'trinket'].includes(it.slot) ? 'jewel' : 'armor';
const sockShape = it => { const S = SOCK_SH[sockGroup(it)]; return Object.assign({ fit: S.ok.map(t => GEM_SH[t].f + GEMS[t].n).join('·') }, S); };
const gemFits = (it, t) => SOCK_SH[sockGroup(it)].ok.includes(t);
const gemName = (t, g) => `${GEM_GR[g] ? GEM_GR[g] + ' ' : ''}${GEMS[t].n}`;
const GEM_MPC = { 1: [.04, .07, .11, .16, .24] };   // 2026-12-22 사파이어: MP 충전 % (정신력이 차오르는 양)
const gemTxt = (t, g) => { const [k, v] = GEM_FX[t]; return `${STAT_LABEL[k]} +${fmtStat(k, v[g])}` + (GEM_MPC[t] ? ` · MP 충전 +${Math.round(GEM_MPC[t][g] * 100)}%` : ''); };
const SOCK_FEE = [500, 2000, 6000], GEM_MIX_FEE = [50, 150, 400, 1000], GEM_OUT_FEE = 200;

/* ---------- 강화 ---------- */
const ENH_OK = [1, .95, .9, .8, .7, .6, .5, .4, .3, .2];
const ENH_MUL = [0, .05, .1, .16, .22, .3, .38, .48, .6, .74, .9];
const ENH_STONE = [1, 1, 1, 2, 2, 3, 3, 4, 5, 6];
const enhGold = it => Math.round((20 + (it.ilvl || 1) * 8) * Math.pow((it.enh || 0) + 1, 1.5));

/* ---------- 아이템 다시 계산: 강화 · 보석이 기본 능력치 위에 얹힌다 ---------- */
{ const rb = rebuildItem; rebuildItem = function (it) { it.pfx = it.pfx || []; rb(it); itExtras(it); }; }
function itExtras(it) {
  if (!GEAR_OK(it)) return;
  const b = it.base || {}, e = it.enh || 0;
  if (e) for (const k in b) { if (IT_SP.includes(k)) continue; const add = b[k] * ENH_MUL[e]; it.st[k] = PCT.has(k) ? +((it.st[k] || 0) + add).toFixed(3) : Math.round((it.st[k] || 0) + add); }
  for (const gm of it.gems || []) if (gm) { const [k, v] = GEM_FX[gm[0]]; it.st[k] = +((it.st[k] || 0) + v[gm[1]]).toFixed(3); }
  it.name = it.name.replace(/^\+\d+ /, ''); if (e) it.name = `+${e} ${it.name}`;
}
function itRefresh(it) { rebuildItem(it); recalc(); persist(); }

/* ---------- 레벨대별 전설 (이름 있는 전설) ---------- */
// [필요 레벨, 이름(무기·보조무기는 "○○의 기본이름"), 부위, 특수 능력, 효과 문장, 한 줄 이야기]
const LEG_TIERS = [
  { lv: 1, n: '하울의 유품', L: [
    ['weapon', '첫 새벽', { crit: .03 }, '치명타 +3%', '하울의 첫 종이 울리던 새벽에 벼린 무기.'],
    ['head', '한나의 기도 두건', { hpP: .05 }, '최대 생명력 +5%', '돌아오지 않는 아들을 위해 한 땀씩 기도하며 지은 두건.'],
    ['neck', '포나의 풀피리 목걸이', { speed: .05 }, '이동 속도 +5%', '불면 양들이 모여들던 풀피리. 이제는 길을 서두르게 한다.'],
    ['hands', '오스의 대장간 장갑', { haste: .05 }, '공격 속도 +5%', '쟁기를 두드리던 손의 온기가 남아 있다.'],
    ['belt', '미로의 돈주머니 허리띠', { potP: .15 }, '물약 회복량 +15%', '금화가 쌓일수록 가벼워지던 이상한 허리띠.']] },
  { lv: 10, n: '시든 전장', L: [
    ['weapon', '시든 전장', { bossD: .08 }, '보스·정예 피해 +8%', '전장에 꽂혀 있던 이름 모를 병사의 무기.'],
    ['armor', '징집병의 낡은 흉갑', { dr: .04 }, '받는 피해 4% 감소', '열여섯 소년의 몸에 맞춰 줄인 흔적이 있다.'],
    ['ring', '귀향하지 못한 반지', { killHeal: .01 }, '처치 시 생명력 1% 회복', '안쪽에 "꼭 돌아올게"라고 새겨져 있다.'],
    ['feet', '전령의 장화', { speed: .08 }, '이동 속도 +8%', '끝내 전하지 못한 소식을 품고 달리던 장화.'],
    ['ear', '종소리 귀걸이', { cdr: .04 }, '스킬 재사용 대기 -4%', '흔들면 멀리서 하울의 종소리가 들리는 듯하다.']] },
  { lv: 20, n: '흑철 기사단', L: [
    ['weapon', '흑철 기사단', { critD: .2 }, '치명타 피해 +20%', '기사단의 맹세가 칼등에 새겨져 있다.'],
    ['head', '기사단의 면갑', { dr: .05, hpP: .05 }, '받는 피해 5% 감소 · 최대 생명력 +5%', '면갑 아래로 본 마지막 하늘은 잿빛이었다.'],
    ['offhand', '흑철 문장', { armorP: .1 }, '방어 +10%', '검은 쇠에 새긴 기사단의 문장.'],
    ['neck', '군주의 옛 훈장', { powerP: .06 }, '공격력 +6%', '즉위하던 날 백성들이 걸어 준 훈장. 그날 그는 웃고 있었다.'],
    ['hands', '처형인의 건틀릿', { killAgi: 8 }, '처치 시 4초 동안 민첩 +8', '명령이라는 이름으로 너무 많은 것을 쥐었던 손.']] },
  { lv: 30, n: '녹슨 주조장', L: [
    ['weapon', '녹슨 주조장', { skillP: .1 }, '스킬 피해 +10%', '깨진 대종의 쇳물로 다시 부어 만든 무기.'],
    ['armor', '대종 주조공의 갑옷', { armorP: .15 }, '방어 +15%', '쇳물 튀는 자리에서도 물러서지 않던 장인의 갑옷.'],
    ['belt', '주조장 쇠사슬 허리띠', { hpP: .08, potP: .2 }, '최대 생명력 +8% · 물약 회복량 +20%', '대종을 매달던 쇠사슬 한 토막.'],
    ['ring', '호박 불씨 반지', { crit: .04 }, '치명타 +4%', '꺼지지 않는 불씨가 호박 속에 갇혀 있다.'],
    ['feet', '쇳물 걸음 장화', { speed: .06, haste: .04 }, '이동 속도 +6% · 공격 속도 +4%', '뜨거운 바닥을 건너던 걸음.']] },
  { lv: 40, n: '본능의 언덕', L: [
    ['weapon', '야수왕', { haste: .1 }, '공격 속도 +10%', '짐승들의 왕이 내려놓은 송곳니로 만들었다.'],
    ['head', '짐승 두개골 투구', { killHeal: .02 }, '처치 시 생명력 2% 회복', '쓰러뜨린 짐승의 힘을 머리에 이고 다닌다.'],
    ['neck', '본능의 송곳니 목걸이', { critD: .3 }, '치명타 피해 +30%', '물면 놓지 않는다. 그것이 본능이다.'],
    ['hands', '사냥꾼의 발톱 장갑', { crit: .05 }, '치명타 +5%', '손끝에 발톱을 단 사냥꾼의 장갑.'],
    ['ear', '늑대 울음 귀걸이', { killAgi: 10 }, '처치 시 4초 동안 민첩 +10', '사냥이 끝나면 멀리서 늑대가 운다.']] },
  { lv: 50, n: '금빛 우상', L: [
    ['weapon', '금빛 우상', { powerP: .1 }, '공격력 +10%', '우상의 금박을 벗겨 내자 무기가 나왔다.'],
    ['armor', '우상 사제의 금박 갑옷', { dr: .08 }, '받는 피해 8% 감소', '번쩍이는 겉과 달리 속은 텅 비어 있었다.'],
    ['ring', '거짓 빛의 반지', { skillP: .12 }, '스킬 피해 +12%', '진짜 빛을 본 뒤에야 거짓이 드러났다.'],
    ['offhand', '황금 신전', { mpP: .12, cdr: .05 }, '최대 정신력 +12% · 스킬 재사용 대기 -5%', '신전 제단에 놓여 있던 것.'],
    ['belt', '순례자의 허리띠', { potP: .3, hpP: .06 }, '물약 회복량 +30% · 최대 생명력 +6%', '먼 길을 걸어온 순례자의 낡은 허리띠.']] },
  { lv: 60, n: '구름 끝 첨탑', L: [
    ['weapon', '구름 끝', { cdr: .08, skillP: .08 }, '스킬 재사용 대기 -8% · 스킬 피해 +8%', '첨탑 꼭대기, 구름보다 높은 곳에서 벼린 무기.'],
    ['head', '첨탑지기의 관', { mpP: .15 }, '최대 정신력 +15%', '하늘을 지키던 자가 끝내 벗지 않던 관.'],
    ['neck', '절망을 이긴 목걸이', { dr: .06, killHeal: .015 }, '받는 피해 6% 감소 · 처치 시 생명력 1.5% 회복', '가장 어두운 날에도 빛을 잃지 않았다.'],
    ['feet', '하늘길 장화', { speed: .12 }, '이동 속도 +12%', '구름 위를 걷는 듯 가볍다.'],
    ['ear', '청옥 바람 귀걸이', { haste: .08, crit: .03 }, '공격 속도 +8% · 치명타 +3%', '귓가에 늘 맑은 바람이 분다.']] },
  { lv: 70, n: '별 없는 밤', L: [
    ['weapon', '별 없는 밤', { bossD: .2, critD: .3 }, '보스·정예 피해 +20% · 치명타 피해 +30%', '별도 달도 없는 밤에 홀로 빛나던 무기.'],
    ['armor', '달그림자 갑주', { dr: .1, hpP: .1 }, '받는 피해 10% 감소 · 최대 생명력 +10%', '어둠을 입고 어둠과 싸운 자의 갑주.'],
    ['ring', '일곱 돌의 반지', { powerP: .12, crit: .04 }, '공격력 +12% · 치명타 +4%', '일곱 보석의 빛이 작은 반지 안에서 돈다.'],
    ['hands', '엘의 손길 장갑', { skillP: .15 }, '스킬 피해 +15%', '엘이 잡아 준 손의 따스함이 남아 있다.'],
    ['belt', '마지막 가디언의 허리띠', { hpP: .12, potP: .3 }, '최대 생명력 +12% · 물약 회복량 +30%', '마지막까지 서 있던 가디언의 것.']] }];
const LEG_BY = {}; LEG_TIERS.forEach((T, ti) => T.L.forEach((e, li) => { LEG_BY[`${ti}:${li}`] = { T, ti, e }; }));
const LEG_NAMED = new Set(['weapon', 'offhand']);   // 무기·보조무기는 "○○의 (직업 무기 이름)"
function makeLegend(ti, li, ilvl, cls) {
  const T = LEG_TIERS[ti], [slot, nm, sp] = T.L[li];
  const it = makeItem(slot, Math.max(ilvl, T.lv), 3, cls || P.cls);
  it.lg = `${ti}:${li}`; it.req = Math.max(it.req || 1, T.lv);
  if (LEG_NAMED.has(slot)) it.ln = nm; else { it.bn = nm; it.ln = null; }
  for (const k in sp) it.base[k] = +((it.base[k] || 0) + sp[k]).toFixed(3);
  it.sock = 1 + (rnd() < .4 ? 1 : 0); it.gems = [];
  rebuildItem(it); return it;
}
function legTierFor(ilvl) { let t = 0; LEG_TIERS.forEach((T, i) => { if (T.lv <= ilvl) t = i; }); return t; }

/* ---------- 보스 전용 고유 장비 ---------- */
const BU = {
  fang: { slot: 'neck', boss: 'c1mbW', who: '굴의 우두머리 밤엄니', n: '밤엄니의 송곳니 목걸이', st: { crit: .03, hp: 40 }, sp: { killAgi: 12 }, tx: '적을 쓰러뜨리면 4초 동안 민첩 +12', lore: '굴의 우두머리가 마지막까지 물고 놓지 않던 송곳니.' },
  hoard: { slot: 'belt', boss: 'c1mbZ', who: '배부른 창고지기 그로브', n: '배부른 그로브의 허리띠', st: { hp: 120, vit: 4 }, sp: { potP: .3 }, auto: 1, tx: '물약 회복량 +30% · 물약 자동 사용', lore: '창고의 곡식을 다 먹어 치우고도 배고팠던 자의 허리띠.' },
  bone: { slot: 'ring', boss: 'c1mbS', who: '이름 없는 납골당지기', n: '이름 없는 자의 뼈반지', st: { power: 10, crit: .02 }, sp: { killHeal: .02 }, tx: '적을 쓰러뜨리면 최대 생명력의 2% 회복', lore: '납골당의 이름 없는 이들이 끼고 있던 반지를 녹여 만든 것.' },
  draft: { slot: 'head', boss: 'c1mbK', who: '징집관 하우겐', n: '징집관 하우겐의 투구', st: { armor: 30, hp: 60 }, sp: { dr: .06 }, tx: '받는 피해 6% 감소', lore: '수많은 이름을 명령서에 적던 자의 투구. 이제 아무도 부르지 않는다.' },
  oath: { slot: 'weapon', boss: 'bartol', who: '하울의 군주 바르톨', n: '하울의 군주', st: { power: 20 }, sp: { bossD: .15 }, el: 'shadow', tx: '보스·정예·군주에게 주는 피해 +15%', lore: '기사단장이 왕 앞에서 맹세하던 날 받은 문장이 새겨져 있다.' }};
function makeBossItem(id, ilvl) {
  const U = BU[id], sc = 1 + ilvl * .08; IT_BUSY = 1; let it; try { it = makeItem(U.slot, ilvl, 3, P.cls); } finally { IT_BUSY = 0; }
  it.bu = id; it.req = Math.max(1, ilvl - 2);
  if (U.slot === 'weapon') { it.ln = U.n; if (U.el) { it.el = U.el; it.bn = ELEM[U.el].n + ' ' + it.bn.replace(new RegExp('^(' + ELEM_KEYS.map(k => ELEM[k].n).join('|') + ') '), ''); } } else { it.bn = U.n; it.ln = null; }
  for (const k in U.st) it.base[k] = PCT.has(k) ? +((it.base[k] || 0) + U.st[k]).toFixed(3) : Math.round((it.base[k] || 0) + U.st[k] * sc);
  for (const k in U.sp) it.base[k] = +((it.base[k] || 0) + U.sp[k]).toFixed(3);
  if (U.auto) it.auto = true;
  it.sock = 2; it.gems = []; rebuildItem(it); return it;
}
const BU_OF = { c1mbW: 'fang', c1mbZ: 'hoard', c1mbS: 'bone', c1mbK: 'draft' };

/* ---------- 신화 세트: 신화 등급 · Lv6(3단계)·Lv9(4단계) 공격 스킬 ---------- */
function mythSkills(cls, f) {
  const F = CLASSES[cls] && CLASSES[cls].forms[f]; if (!F) return [];
  return F.s.map((s, i) => [s, i]).filter(([s]) => (s.req === 6 || s.req === 9) && !s.tog && (s.mp || 0) > 0 && !s.bmods && !s.aura && !s.dur && /피해/.test(s.desc || '') && !/소환|호출|출격|불러|덫|골렘|무리|정령의 나무|부활/.test(s.desc + s.name)).map(([, i]) => i);
}
const isMythSet = id => typeof id === 'string' && id.startsWith('sk:') && (() => { const sk = skSetSkill(id); return sk && (sk.req === 6 || sk.req === 9); })();
function mythSetId(cls, f, i) { return `sk:${cls}:${f}:${i}`; }
function makeMythSetPiece(slot, ilvl, cls, f, i) {
  const it = makeItem(slot, ilvl, 4, cls);
  if (f == null) { f = rnd() < .5 ? 0 : 1; const L = mythSkills(cls, f); if (!L.length) return it; i = L[Math.floor(rnd() * L.length)]; }
  it.set = mythSetId(cls, f, i); it.ln = skSetSkill(it.set).name; it.sock = 2; it.gems = []; rebuildItem(it); return it;
}
{ const gs = getSet; getSet = function (id) { const S = gs(id); if (S && isMythSet(id)) { const sk = skSetSkill(id), t = sk.req === 9 ? 4 : 3; return Object.assign({}, S, { n: `${sk.name} 신화 세트`, myth: 1, bt: { 2: `${sk.name} 피해 +25%`, 3: `${sk.name} 재사용 대기 절반`, 4: `${sk.name}(${t}단계)이(가) 기본 공격이 됨 · 정신력 소모 없음` } }); } return S; }; }
// 신화 세트 기본 공격: 공격할 때마다 그 스킬이 나간다 (제한 없음, 사용자 요청 2026-12-13)

/* ---------- 새로 만들어지는 장비: 소켓 · 이름 있는 전설 · 신화 세트 ---------- */
{ const mk = makeItem; makeItem = function (slot, ilvl, rar, cls) {
    let it = mk.apply(this, arguments);
    if (IT_BUSY) return it;
    IT_BUSY = 1;
    try {
      if (rar === 3 && rnd() < .4) { const ti = legTierFor(ilvl), L = LEG_TIERS[ti].L, cand = L.map((e, li) => [e, li]).filter(([e]) => e[0] === it.slot); if (cand.length) it = makeLegend(ti, cand[Math.floor(rnd() * cand.length)][1], ilvl, cls); }
      else if (rar === 4 && SKSET_PIECES.includes(it.slot) && rnd() < .5) it = makeMythSetPiece(it.slot, ilvl, cls || P.cls);
    } finally { IT_BUSY = 0; }
    if (it.sock == null && GEAR_OK(it)) { const r = rnd(); it.sock = it.rar === 0 ? 0 : it.rar === 1 ? (r < .3 ? 1 : 0) : it.rar === 2 ? (r < .5 ? 2 : 1) : (r < .3 ? 3 : r < .8 ? 2 : 1); it.gems = []; }
    return it; }; }

/* ---------- 능력 반영 ---------- */
{ const rc = recalc; recalc = function () { rc.apply(this, arguments); if (!P) return; const G = gearSum();
    P.dr = Math.min(.6, (P.dr || 0) + (G.dr || 0)); P.bossD = G.bossD || 0; P.killHeal = G.killHeal || 0; P.killAgi = G.killAgi || 0; P.potP = G.potP || 0; }; }
{ const dm = dmgMonster; dmgMonster = function (m, base) { if (P && P.bossD && m && m.alive && (m.def.boss || m.def.elite || m.c1lord || m.ep || m.bt) && typeof base === 'number') arguments[1] = base * (1 + P.bossD); return dm.apply(this, arguments); }; }
{ const dp = drinkPot; drinkPot = function () { const h = P.hp, m = P.mp; dp.apply(this, arguments); if (P.potP) { P.hp = Math.min(P.maxhp, P.hp + (P.hp - h) * P.potP); P.mp = Math.min(P.maxmp, P.mp + (P.mp - m) * P.potP); } }; }

/* ---------- 처치: 재료 · 보석 · 고유 장비 · 처치 효과 ---------- */
{ const k0 = kill; kill = function (m) {
    const was = m && m.alive; k0.apply(this, arguments);
    if (!was || !m || m.alive || !P || m.btMin || m.ally) return;
    if (P.killHeal && P.alive) P.hp = Math.min(P.maxhp, P.hp + P.maxhp * P.killHeal);
    if (P.killAgi) { P.tb = P.tb || {}; const on = P.tb['처치 질주'] && P.tb['처치 질주'].until > time; P.tb['처치 질주'] = { until: time + 4, name: '처치 질주', mods: [['agi', P.killAgi]] }; if (!on) recalc(); }
    const boss = !!(m.def.boss || m.c1lord || m.bt), elite = !!(m.def.elite || m.ep), L = m.lvl || 1, dm = P.dropMul || 1;
    const at = (k, o) => drops.push(Object.assign({ x: m.x + (rnd() - .5) * 1.2, y: m.y + (rnd() - .5) * 1.2, k, t: 0 }, o));
    if (rnd() < (boss ? 1 : elite ? .35 : .035) * dm) at('mat', { n: boss ? 3 + Math.floor(L / 5) : elite ? 2 : 1 });
    if (rnd() < (boss ? 1 : elite ? .2 : .012) * dm) { const g = Math.min(4, Math.max(0, Math.floor(L / 12) + (boss ? 1 : elite ? 1 : 0) - (rnd() < .5 ? 1 : 0))); at('gem', { gt: Math.floor(rnd() * GEMS.length), gg: g }); }
    // 고유 장비: 처음 쓰러뜨리면 반드시, 그 뒤로는 12%
    const bid = m.bt ? 'oath' : BU_OF[m.type];
    if (bid) { Q.buGot = Q.buGot || {}; if (!Q.buGot[bid] || rnd() < .12) { Q.buGot[bid] = 1; persist(); const it = makeBossItem(bid, Math.max(L, (m.c1lord && m.c1lord.lv) || 0) + 1); at('item', { item: it }); later(.6, () => toast(`고유 장비가 떨어졌습니다 · ${it.name}`, 'gold')); } }
    // 신화 세트 조각: 바르톨 10% · 동굴 군주 4% · 정예 0.5%
    if (rnd() < (m.bt ? .1 : m.c1lord ? .04 : elite ? .005 : 0) * dm) { const sl = SKSET_PIECES[Math.floor(rnd() * SKSET_PIECES.length)]; at('item', { item: makeMythSetPiece(sl, L + 1, P.cls) }); }
  }; }
{ const pk = pickup; pickup = function (d) {
    if (d.k === 'mat') { MATS().enh += d.n; sfx('pickup'); floater(P.x, P.y, `강화석 +${d.n}`, '#bfd6ff', 13, 62); logMsg(`강화석 ${d.n}개를 주웠습니다`); persist(); return true; }
    if (d.k === 'gem') { MATS().gem[d.gt][d.gg]++; sfx('chime'); floater(P.x, P.y, gemName(d.gt, d.gg), `rgb(${GEMS[d.gt].col})`, 14, 66); logMsg(`보석 획득: ${gemName(d.gt, d.gg)}`, 'loot'); persist(); return true; }
    return pk.apply(this, arguments); }; }
{ const dd = drawDrop; drawDrop = function (c, d) {
    if (d.k !== 'mat' && d.k !== 'gem') return dd.apply(this, arguments);
    if (d.born == null) d.born = time; const x = isoX(d.x, d.y), y = isoY(d.x, d.y), age = time - d.born, hop = age < .38 ? Math.sin(age / .38 * Math.PI) * 16 : 0, b = Math.sin(time * 4 + d.x * 3) * 1.5;
    shadow(c, x, y, 6); c.save();
    if (d.k === 'gem') { const col = GEMS[d.gt].col, s = 5 + d.gg * 1.2, yy = y - 8 - hop + b;
      c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, yy, 0, x, yy, s * 3.2); g.addColorStop(0, `rgba(${col},.75)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - s * 3.2, yy - s * 3.2, s * 6.4, s * 6.4); c.globalCompositeOperation = 'source-over';
      c.fillStyle = `rgb(${col})`; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy - s); c.lineTo(x + s * .75, yy); c.lineTo(x, yy + s); c.lineTo(x - s * .75, yy); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x, yy - s); c.lineTo(x + s * .3, yy - s * .2); c.lineTo(x - s * .3, yy - s * .2); c.closePath(); c.fill(); }
    else { const yy = y - 5 - hop + b; c.fillStyle = '#5b6474'; c.beginPath(); c.moveTo(x - 7, yy + 2); c.lineTo(x - 4, yy - 5); c.lineTo(x + 5, yy - 6); c.lineTo(x + 7, yy + 1); c.lineTo(x + 1, yy + 5); c.closePath(); c.fill();
      c.fillStyle = '#a9c4ff'; c.beginPath(); c.moveTo(x - 4, yy - 5); c.lineTo(x + 5, yy - 6); c.lineTo(x + 1, yy - 1); c.closePath(); c.fill();
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 + .3 * Math.sin(time * 5); c.fillStyle = '#9fc0ff'; c.fillRect(x - 1, yy - 4, 2, 2); }
    c.restore(); }; }

{ const up = update; update = function (dt) { up.apply(this, arguments); if (P && P.tb && P.tb['처치 질주'] && P.tb['처치 질주'].until <= time) { delete P.tb['처치 질주']; recalc(); } }; }
/* ---------- 설명 창 ---------- */
{ const tip = itemTip; itemTip = function (it) {
    let h = tip.apply(this, arguments); if (!GEAR_OK(it)) return h;
    let add = '';
    if (it.bu) { const U = BU[it.bu]; add += `<div class="sec" style="color:#ffcf6a">&lt;고유 장비 · ${U.who}&gt;</div><ul><li style="color:#ffd98a">${U.tx}</li></ul><div class="mute" style="font-style:italic">${U.lore}</div>`; }
    if (it.lg && LEG_BY[it.lg]) { const { T, e } = LEG_BY[it.lg]; add += `<div class="sec" style="color:#ffb050">&lt;전설 · ${T.n} (Lv${T.lv})&gt;</div><ul><li style="color:#ffc880">${e[3]}</li></ul><div class="mute" style="font-style:italic">${e[4]}</div>`; }
    if (it.enh) add += `<div class="sec" style="color:#9fd0ff">&lt;강화 +${it.enh}&gt;</div><ul><li style="color:#bfe0ff">기본 능력치 +${Math.round(ENH_MUL[it.enh] * 100)}%</li></ul>`;
    if (it.sock) { const gs = it.gems || []; add += `<div class="skRow" aria-label="소켓">${Array.from({ length: it.sock }, (_, i) => gs[i] ? `<i style="color:rgb(${GEMS[gs[i][0]].col});text-shadow:0 0 7px rgba(${GEMS[gs[i][0]].col},.8)">${GEM_SH[gs[i][0]].f}</i>` : `<i class="e">${sockShape(it).o}</i>`).join('')}</div>`; /* 2026-12-30 소켓은 모양만 */ }
    if (it.lock) add += `<ul><li style="color:#ffd36a">🔒 잠금 · 팔거나 분해할 수 없어요</li></ul>`;
    const at = h.indexOf('<div class="sec">&lt;설명&gt;'); return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add; }; }
{ const ch = cellHtml; cellHtml = function (it) { let h = ch.apply(this, arguments); if (!it || !GEAR_OK(it)) return h;
    const tag = (it.enh ? `<span class="itEnh">+${it.enh}</span>` : '') + (it.lock ? '<span class="itLk">🔒</span>' : '') + (it.bu || it.lg ? '<span class="itUq">★</span>' : '') + (it.sock ? `<span class="itSk">${(it.gems || []).filter(Boolean).map(g => GEM_SH[g[0]].f).join('')}${sockShape(it).o.repeat(it.sock - (it.gems || []).filter(Boolean).length)}</span>` : '');
    return h.replace(/<\/button>$/, tag + '</button>'); }; }

/* ---------- 가방: 잠금 · 분해 · 재료 ---------- */
const DIS_ENH = [1, 2, 3, 6, 12, 8];
function dismantle(it) {
  let n = DIS_ENH[it.rar] + Math.floor((it.ilvl || 1) / 10) + (it.enh || 0); const M = MATS(); M.enh += n; const got = [`강화석 ${n}`];
  for (const g of it.gems || []) if (g) { M.gem[g[0]][g[1]]++; got.push(gemName(g[0], g[1])); }
  if (it.rar >= 1 && rnd() < [0, .1, .2, .35, .6, .4][it.rar]) { const t = Math.floor(rnd() * GEMS.length), g = Math.min(4, Math.max(0, it.rar - 2)); M.gem[t][g]++; got.push(gemName(t, g)); }
  return got;
}
{ const inv = rsxInv; rsxInv = function () {
    let h = inv.apply(this, arguments); const sel = RSX.sel, it = selItem(sel), M = MATS(), ng = M.gem.reduce((a, r) => a + r.reduce((x, y) => x + y, 0), 0);
    void ng;
    const b = [];
    if (GEAR_OK(it) && (sel.from === 'bag' || sel.from === 'eq') && !RSX.marks) { b.push(`<button class="rsbtn alt" data-a="lock">${it.lock ? '잠금 풀기' : '🔒 잠금'}</button>`); if (sel.from === 'bag') b.push(`<button class="rsbtn alt" data-a="dis" ${it.lock ? 'disabled' : ''}>분해</button>`); }
    if (RSX.mode !== 'shop' && !RSX.marks) { const opt = [0, 1, 2].map(r => { const xs = P.bag.filter(x => GEAR_OK(x) && !x.lock && x.rar <= r); return `<option value="${r}" ${xs.length ? '' : 'disabled'}>${RAR[r].n} 이하 ${xs.length}개 분해</option>`; }).join(''); b.push(`<select class="slotsel" data-bulkdis aria-label="일괄 분해"><option value="">일괄 분해…</option>${opt}</select>`); }
    if (b.length) h = h.replace('<div class="rsfoot">', '<div class="rsfoot">' + b.join(''));
    return h; }; }
{ const a0 = rsxAct; rsxAct = function (a) {
    const sel = RSX.sel, it = selItem(sel);
    if (a === 'sell' && it && it.lock) { toast('잠긴 장비는 팔 수 없어요 · 잠금을 먼저 푸세요'); return; }
    if (a === 'sellmarked' && RSX.marks) for (const x of P.bag) if (x.lock) RSX.marks.delete(x.id);
    if (a === 'sellcommon') { let g = 0; P.bag = P.bag.filter(x => { if (x.rar === 0 && !x.lock && x.slot !== 'potion' && x.slot !== 'stone') { g += itemPrice(x); return false; } return true; }); P.gold += g; toast(`일반 장비를 팔아 ${g}냥을 얻었습니다`); RSX.sel = null; persist(); rsxRender(); return; }
    if (a === 'lock' && GEAR_OK(it)) { it.lock = !it.lock; toast(it.lock ? `${it.name} 잠금` : `${it.name} 잠금 풀림`); persist(); rsxRender(); return; }
    if (a === 'dis' && GEAR_OK(it) && sel.from === 'bag') { if (it.lock) return; if (RSX.disAsk !== it.id || time - (RSX.disT || 0) > 3) { RSX.disAsk = it.id; RSX.disT = time; toast(`${it.name}을(를) 분해할까요? 한 번 더 누르면 분해`); return; }
      P.bag.splice(sel.i, 1); const got = dismantle(it); RSX.sel = null; RSX.disAsk = null; sfx('crackbell', 200); toast(`분해: ${got.join(' · ')}`, 'gold'); persist(); rsxRender(); return; }
    if (a === 'mats') { matsDialog(); return; }
    if (IT_ACT(a, it, sel)) return;
    return a0.apply(this, arguments); }; }
function matsDialog() {
  const M = MATS();
  const rows = GEMS.map((G, t) => `<tr><td style="color:rgb(${G.col});font-weight:700">${G.n}</td>${M.gem[t].map((n, g) => `<td style="text-align:center;${n ? '' : 'color:#665'}">${n}</td>`).join('')}<td style="color:#a89a80;font-size:11px">${STAT_LABEL[GEM_FX[t][0]]}</td></tr>`).join('');
  DLG_MODE = 'npc';
  showDialog('재료 가방', '강화석 · 보석', `<p>강화석 <b>${M.enh}</b>개 · 대장장이 하나에게서 장비 강화에 써요. 장비를 분해하면 얻어요.</p><table style="width:100%;font-size:12px;border-collapse:collapse"><tr style="color:#c9b48a"><td></td>${GEM_GR.map((g, i) => `<td style="text-align:center">${['조각', '깨짐', '보통', '빛남', '완벽'][i]}</td>`).join('')}<td></td></tr>${rows}</table><p style="font-size:11px;color:#a89a80">같은 보석 3개를 세공사 브람에게 가져가면 한 단계 높은 보석으로 합쳐 줘요.</p>`, [{ label: '닫기', fn: closeDialog }]);
}
{ const r0 = rsxRender; rsxRender = function () {
    const P0 = IT_PANELS[RSX.mode];
    if (P0 && !$('rsx').hidden) { const inv = rsxInv; rsxInv = () => P0() + inv(); try { r0.apply(this, arguments); } finally { rsxInv = inv; } }
    else r0.apply(this, arguments);
    if ($('rsx').hidden) return;
    $('rsxMain').querySelectorAll('[data-bulkdis]').forEach(el => el.addEventListener('change', () => { if (el.value === '') return; const r = +el.value; let n = 0; const got = { enh: 0 }; const M = MATS(), e0 = M.enh;
      P.bag = P.bag.filter(x => { if (GEAR_OK(x) && !x.lock && x.rar <= r) { dismantle(x); n++; return false; } return true; });
      RSX.sel = null; sfx('crackbell', 200); toast(`${RAR[r].n} 이하 장비 ${n}개 분해 · 강화석 +${M.enh - e0}`, 'gold'); persist(); rsxRender(); void got; }));
  }; }

/* ---------- 작업 창: 강화(대장장이 하나) · 소켓/보석 · 보석 합성 · 신화 세트 각인(세공사 브람) ---------- */
const selGear = () => { const s = RSX.sel, it = s && (s.from === 'bag' || s.from === 'eq') ? selItem(s) : null; return GEAR_OK(it) ? it : null; };
const panelHead = (b, sub, help) => `<div class="rsw rsx-shop"><div class="rsh"><b>${b}</b><small>${sub}</small><button data-a="close" aria-label="닫기">×</button></div><div style="padding:8px;color:#c9b48a;font-size:11px;line-height:1.5">${help}</div>`;
const itemRow = (it, sub) => `<div class="srow" style="cursor:default">${cellHtml(it, '')}<div><b style="color:${it ? RAR[it.rar].c : '#8a7a60'}">${it ? it.name : '장비를 고르세요'}</b><small style="color:#a89a80">${sub || ''}</small></div></div>`;
const resLine = () => RSX.itRes ? `<div style="padding:6px 8px;color:${RSX.itRes[1] ? '#7fe08a' : '#ff9a7a'};font-weight:700">${RSX.itRes[0]}</div>` : '';
const IT_PANELS = {
  enhp() { const it = selGear(), M = MATS(), e = it ? it.enh || 0 : 0, max = e >= 10;
    const g = it ? enhGold(it) : 0, s = it && !max ? ENH_STONE[e] : 0, ok = it && !max && P.gold >= g && M.enh >= s;
    return panelHead('ENHANCE', '대장장이 하나 · 장비 강화', `가방이나 착용 칸에서 <b style="color:#ffe9a8">장비</b>를 고르고 강화하세요. 단계마다 기본 능력치가 올라요 (+10에서 +90%). <span style="color:#7fe08a">실패해도 장비는 부서지지 않아요.</span> 강화석은 장비를 분해하거나 몬스터에게서 얻어요.`)
      + itemRow(it, it ? (max ? '최대 강화 (+10)' : `+${e} → +${e + 1} · 성공 확률 ${Math.round(ENH_OK[e] * 100)}% · 기본 능력치 +${Math.round(ENH_MUL[e + 1] * 100)}%`) : '')
      + `<div class="rsfoot"><span style="font-size:11px;color:#c9b48a">강화석 ${M.enh}개${it && !max ? ` · 필요 ${s}개 · ${fmtGold(g)}냥` : ''}</span><button class="rsbtn" data-a="enh" ${ok ? '' : 'disabled'}>강화</button></div>${resLine()}</div>`; },
  sockp() { const it = selGear(), M = MATS(), gs = it ? it.gems || [] : [];
    let rows = '';
    if (it) { for (let i = 0; i < (it.sock || 0); i++) rows += gs[i] ? `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:rgb(${GEMS[gs[i][0]].col})">◆ ${gemName(gs[i][0], gs[i][1])}</b><small style="color:#a89a80">${gemTxt(gs[i][0], gs[i][1])}</small></div><button class="rsbtn alt" data-a="gout${i}" ${P.gold >= GEM_OUT_FEE ? '' : 'disabled'} style="margin-left:auto">빼기 · ${GEM_OUT_FEE}냥</button></div>` : `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:#8a7a60">◇ 빈 소켓 ${i + 1}</b><small style="color:#a89a80">아래에서 박을 보석을 고르세요</small></div></div>`;
      if ((it.sock || 0) < 3) rows += `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:#c8a8ff">구멍 뚫기</b><small style="color:#a89a80">소켓 ${(it.sock || 0) + 1}번째 · 최대 3개</small></div><button class="rsbtn" data-a="sockadd" ${P.gold >= SOCK_FEE[it.sock || 0] ? '' : 'disabled'} style="margin-left:auto">${fmtGold(SOCK_FEE[it.sock || 0])}냥</button></div>`;
      const free = (it.sock || 0) > gs.filter(Boolean).length;
      const own = []; M.gem.forEach((r, t) => r.forEach((n, g) => { if (n && gemFits(it, t)) own.push(`<button class="rsbtn${free ? '' : ' alt'}" data-a="gin${t}${g}" ${free ? '' : 'disabled'} style="border-color:rgb(${GEMS[t].col})">${gemName(t, g)} ×${n}</button>`); }));
      rows += `<div style="padding:6px 8px;display:flex;flex-wrap:wrap;gap:4px">${own.join('') || `<span style="color:#8a7a60;font-size:11px">이 장비(${sockShape(it).n} 소켓)에 맞는 보석이 없어요 · ${sockShape(it).fit}</span>`}</div>`; }
    return panelHead('SOCKET', '세공사 브람 · 소켓 · 보석', `장비를 고르고 빈 소켓에 보석을 박으세요. 루비 공격력 · 사파이어 정신력과 MP 충전 % · 에메랄드 생명력 · 토파즈 치명타 · 자수정 방어. 뺄 때는 보석이 그대로 돌아와요.`) + itemRow(it, it ? `소켓 ${gs.filter(Boolean).length}/${it.sock || 0}` : '') + rows + resLine() + '</div>'; },
  gemp() { const M = MATS(); let rows = '';
    M.gem.forEach((r, t) => r.forEach((n, g) => { if (g < 4 && n) rows += `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:rgb(${GEMS[t].col})">${gemName(t, g)} ×${n}</b><small style="color:#a89a80">3개 → ${gemName(t, g + 1)} (${gemTxt(t, g + 1)})</small></div><button class="rsbtn" data-a="gmix${t}${g}" ${n >= 3 && P.gold >= GEM_MIX_FEE[g] ? '' : 'disabled'} style="margin-left:auto">합성 · ${GEM_MIX_FEE[g]}냥</button></div>`; }));
    return panelHead('GEMS', '세공사 브람 · 보석 합성', '같은 보석 3개를 합쳐 한 단계 높은 보석 1개로 만들어요. 조각난 → 깨진 → 보통 → 빛나는 → 완벽한.') + (rows || '<div style="padding:8px;color:#8a7a60;font-size:12px">합칠 보석이 없어요</div>') + resLine() + '</div>'; },
  mskp() { const it = selGear(), ok = it && isMythSet(it.set);
    let rows = ''; if (ok) { const [, cls, f] = it.set.split(':'), L = mythSkills(cls, +f), cur = skSetSkill(it.set);
      rows = L.map(i => { const sk = CLASSES[cls].forms[+f].s[i], on = sk === cur; return `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:${on ? '#ff8a6a' : '#ffd0b0'}">${sk.name} <small style="color:#a89a80">(${sk.req === 9 ? 4 : 3}단계)</small></b></div><button class="rsbtn" data-a="msk${i}" ${on || P.gold < 3000 || MATS().enh < 5 ? 'disabled' : ''} style="margin-left:auto">${on ? '지금 각인' : '바꾸기'}</button></div>`; }).join(''); }
    return panelHead('MYTHIC SET', '세공사 브람 · 신화 세트 각인', `신화 세트 장비(무기·보조무기·장갑·반지)를 고르면, 같은 형태의 다른 3·4단계 공격 스킬로 각인을 바꿔 줘요. 4개를 같은 스킬로 맞추면 그 스킬이 기본 공격이 되고 정신력을 쓰지 않아요. 비용 3,000냥 · 강화석 5개.`)
      + itemRow(it, it ? (ok ? `지금: ${skSetSkill(it.set).name} 신화 세트` : '신화 세트 장비가 아니에요') : '') + rows + resLine() + '</div>'; } };
function IT_ACT(a, it, sel) {
  const M = MATS(), g = selGear();
  if (a === 'enh' && RSX.mode === 'enhp' && g) { const e = g.enh || 0; if (e >= 10) return true; const gold = enhGold(g), s = ENH_STONE[e]; if (P.gold < gold || M.enh < s) return true;
    P.gold -= gold; M.enh -= s;
    if (rnd() < ENH_OK[e]) { g.enh = e + 1; itRefresh(g); RSX.itRes = [`강화 성공! ${g.name}`, 1]; sfx('level'); sparks(P.x, P.y, '#9fd0ff', 16, 40); flash(.15, '160,210,255'); }
    else { RSX.itRes = [`강화 실패… (+${e} 유지)`, 0]; sfx('crackbell', 160); shake(3); persist(); }
    rsxRender(); return true; }
  if (RSX.mode === 'sockp' && g) {
    if (a === 'sockadd') { const n = g.sock || 0, fee = SOCK_FEE[n]; if (n >= 3 || P.gold < fee) return true; P.gold -= fee; g.sock = n + 1; g.gems = g.gems || []; RSX.itRes = [`소켓을 뚫었습니다 (${g.sock}개)`, 1]; sfx('crackbell', 220); itRefresh(g); rsxRender(); return true; }
    let m = /^gin(\d)(\d)$/.exec(a); if (m) { const t = +m[1], q = +m[2]; if (!gemFits(g, t)) { toast(`${gemName(t, q)}은(는) ${sockShape(g).n} 소켓에 맞지 않아요 · ${sockShape(g).fit}`); return true; } g.gems = g.gems || []; let i = -1; for (let k = 0; k < (g.sock || 0); k++) if (!g.gems[k]) { i = k; break; } if (i < 0 || !M.gem[t][q]) return true;
      M.gem[t][q]--; g.gems[i] = [t, q]; itRefresh(g); RSX.itRes = [`${gemName(t, q)}을(를) 박았습니다 · ${gemTxt(t, q)}`, 1]; sfx('chime'); sparks(P.x, P.y, `rgb(${GEMS[t].col})`, 12, 30); rsxRender(); return true; }
    m = /^gout(\d)$/.exec(a); if (m) { const i = +m[1], gm = g.gems && g.gems[i]; if (!gm || P.gold < GEM_OUT_FEE) return true; P.gold -= GEM_OUT_FEE; M.gem[gm[0]][gm[1]]++; g.gems[i] = null; itRefresh(g); RSX.itRes = [`${gemName(gm[0], gm[1])}을(를) 뺐습니다`, 1]; sfx('pickup'); rsxRender(); return true; } }
  { const m = /^gmix(\d)(\d)$/.exec(a); if (m && RSX.mode === 'gemp') { const t = +m[1], q = +m[2]; if (q >= 4 || M.gem[t][q] < 3 || P.gold < GEM_MIX_FEE[q]) return true; P.gold -= GEM_MIX_FEE[q]; M.gem[t][q] -= 3; M.gem[t][q + 1]++; persist(); RSX.itRes = [`${gemName(t, q + 1)}을(를) 만들었습니다`, 1]; sfx('level'); rsxRender(); return true; } }
  { const m = /^msk(\d+)$/.exec(a); if (m && RSX.mode === 'mskp' && g && isMythSet(g.set)) { if (P.gold < 3000 || M.enh < 5) return true; const [, cls, f] = g.set.split(':'); P.gold -= 3000; M.enh -= 5; g.set = mythSetId(cls, +f, +m[1]); g.ln = skSetSkill(g.set).name; itRefresh(g); RSX.itRes = [`${g.ln} 신화 세트로 각인했습니다`, 1]; sfx('level'); rsxRender(); return true; } }
  return false;
}
{ const ro = rsxOpen; rsxOpen = function (mode) { RSX.itRes = null; return ro.apply(this, arguments); }; }
// 대장장이 하나: 무기 단련(원래 상점)과 장비 강화
{ const os0 = openShop; openShop = function (who) {
    if (who === 'hana' && !IT_SHOPPING) { DLG_MODE = 'npc';
      showDialog('대장장이 하나', '하울 마을 · 대장간', '<p>무기를 단련해 줄까, 아니면 장비를 하나 골라 강화해 줄까? 강화는 강화석이 있어야 해. 실패해도 장비는 안 깨지니 걱정 말고.</p>', [
        { label: '무기 단련 · 상점', fn: () => { closeDialog(); IT_SHOPPING = 1; try { os0('hana'); } finally { IT_SHOPPING = 0; } } },
        { label: '장비 강화 (+1~+10)', fn: () => { closeDialog(); rsxOpen('enhp'); } },
        { label: '닫기', ghost: true, fn: closeDialog }]); return; }
    return os0.apply(this, arguments); }; }
// 세공사 브람: 소켓 · 보석 합성 · 신화 세트 각인
{ const gt = gemTalk; gemTalk = function () { gt(); try {
    const box = document.querySelector('#dlgActions'); if (!box) return; const last = box.lastElementChild;
    const mk = (t, fn) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.onclick = () => { closeDialog(); fn(); }; box.insertBefore(b, last); };
    mk('소켓 · 보석 박기', () => rsxOpen('sockp')); mk('보석 합성', () => rsxOpen('gemp')); mk('신화 세트 각인 바꾸기', () => rsxOpen('mskp'));
  } catch (e) { } }; }

/* ---------- 칸 표시 ---------- */
setTimeout(() => { const st = document.createElement('style');
  st.textContent = '.rscell .itEnh{position:absolute;left:2px;top:1px;font:700 10px/1 sans-serif;color:#9fd0ff;text-shadow:0 1px 2px #000}.rscell .itLk{position:absolute;right:1px;top:0;font-size:9px}.rscell .itUq{position:absolute;right:2px;bottom:12px;font-size:9px;color:#ffcf6a;text-shadow:0 0 3px #000}.rscell .itSk{position:absolute;left:2px;bottom:1px;font-size:7px;letter-spacing:-1px;color:#d8c0ff;text-shadow:0 1px 2px #000}';
  document.head.appendChild(st); });

{ const s = document.createElement('style'); s.textContent = '.skRow{display:flex;gap:9px;margin:9px 0 3px;font-size:21px;line-height:1}.skRow i{font-style:normal}.skRow .e{color:#8a7a60}'; document.head.appendChild(s); }
