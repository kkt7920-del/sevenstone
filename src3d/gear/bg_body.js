/* ===== 보스 전리품 (2026-12-24): 각 장의 보스를 잡으면 그 보스에 해당하는 장비가 나온다 ==========================
   장 우두머리: 전용 무기 하나 + 전용 한 벌(투구·갑옷·장갑·신발, 신화). 중간 보스: 저마다의 고유 장비 하나. 처음 잡을 때는 반드시 나온다 */
const BG_CH = [null,
  { f: 'K', af: 'w', n: '흑철 기사단', p: '흑철', nm: ['부서진 왕관 투구', '맹세의 판금 갑옷', '흑철 건틀릿', '흑철 장화'], lk: '이 빠진 왕관과 검은 판금, 해진 녹빛 망토', b: { 2: { armor: 30, hpP: .06 }, 3: { dr: .05 }, 4: { powerP: .1, bossD: .1 } }, bt: { 2: '방어 +30 · 생명력 +6%', 3: '받는 피해 -5%', 4: '공격력 +10% · 보스에게 주는 피해 +10%' } },
  { f: 'B', af: 'v', n: '광기의 제단', p: '광기', nm: ['불꽃 볏 투구', '제단 비늘 갑옷', '화로 완갑', '청동 장화'], lk: '청동 비늘과 화로의 불씨, 핏빛 망토', b: { 2: { powerP: .06 }, 3: { killHeal: .02 }, 4: { powerP: .08, haste: .1 } }, bt: { 2: '공격력 +6%', 3: '적을 쓰러뜨리면 생명력 2% 회복', 4: '공격력 +8% · 공격 속도 +10%' } },
  { f: 'D', af: 'x', n: '붉은 그림자', p: '루비 그림자', nm: ['깊은 두건', '겹가죽 갑옷', '단검잡이 장갑', '소리 없는 장화'], lk: '깊은 두건과 겹가죽, 루비 조각', b: { 2: { crit: .05 }, 3: { haste: .08 }, 4: { critD: .35, killAgi: 25 } }, bt: { 2: '치명타 +5%', 3: '공격 속도 +8%', 4: '치명타 피해 +35% · 적을 쓰러뜨리면 4초 동안 민첩 +25' } },
  { f: 'M', af: 'e', n: '거짓 빛의 신전', p: '황금 신전', nm: ['금 간 후광 투구', '대언자의 갑옷', '덩굴무늬 건틀릿', '백금 장화'], lk: '흰 판금에 금 덩굴, 한 조각이 빠진 후광', b: { 2: { mpP: .1, hpP: .05 }, 3: { skillP: .08 }, 4: { skillP: .12, bossD: .12 } }, bt: { 2: '정신력 +10% · 생명력 +5%', 3: '스킬 피해 +8%', 4: '스킬 피해 +12% · 보스에게 주는 피해 +12%' } },
  { f: 'W', af: 'o', n: '하늘 탑', p: '하늘 탑', nm: ['성가퀴 투구', '석벽 갑옷', '첨탑 완갑', '주춧돌 장화'], lk: '성벽을 두른 강철 갑옷과 푸른 망토', b: { 2: { speed: .05, haste: .05 }, 3: { cdr: .07 }, 4: { powerP: .1, cdr: .08 } }, bt: { 2: '이동 속도 +5% · 공격 속도 +5%', 3: '스킬 재사용 -7%', 4: '공격력 +10% · 스킬 재사용 -8%' } },
  { f: 'R', af: 'c', n: '별이 진 밤', p: '별밤', nm: ['초승달 투구', '월식 갑옷', '달빛 건틀릿', '별무리 장화'], lk: '밤빛 판금에 초승달과 월식, 별이 박힌 망토', b: { 2: { mpP: .12 }, 3: { skillP: .1 }, 4: { skillP: .15, crit: .06 } }, bt: { 2: '정신력 +12%', 3: '스킬 피해 +10%', 4: '스킬 피해 +15% · 치명타 +6%' } },
  { f: 'D', af: 'x', n: '일곱 빈자리', p: '자수정', nm: ['일곱 자리의 관', '선돌 판금 갑옷', '금 간 돌 건틀릿', '돌무덤 장화'], lk: '금 간 선돌 판금에서 새는 자수정 빛, 여섯이 비고 하나만 켜진 고리', b: { 2: { hpP: .08, armor: 40 }, 3: { powerP: .06, dr: .05 }, 4: { powerP: .10, skillP: .12, bossD: .14 } }, bt: { 2: '생명력 +8% · 방어 +40', 3: '공격력 +6% · 받는 피해 -5%', 4: '공격력 +10% · 스킬 피해 +12% · 보스에게 주는 피해 +14%' } }];
const BG_MAIN = { boss: 1, bartol: 1, bellgolem: 2, azar: 2, beastking: 3, rakan: 3, idolking: 4, helel: 4, m5boss: 5, nimr: 5, m6boss: 6, meshar: 6, c7great: 7 }, BG_TOP = [null, 'bartol', 'azar', 'rakan', 'helel', 'nimr', 'meshar', 'c7great'], BG_WP = [null, 'oath', 'mw2', 'mw3', 'mw4', 'mw5', 'mw6', 'mw7'];
const BG_SP = { killAgi: v => `적을 쓰러뜨리면 4초 동안 민첩 +${v}`, potP: v => `물약 회복량 +${Math.round(v * 100)}%`, killHeal: v => `적을 쓰러뜨리면 최대 생명력의 ${+(v * 100).toFixed(1)}% 회복`, dr: v => `받는 피해 ${Math.round(v * 100)}% 감소`, bossD: v => `보스·정예·군주에게 주는 피해 +${Math.round(v * 100)}%` };
{ const add = (t, slot, who, n, st, sp, lore, x) => { const id = x && x.id || t; BU[id] = { slot, boss: t, who, n, st, sp, tx: Object.keys(sp).map(k => BG_SP[k](sp[k])).join(' · ') + (x && x.auto ? ' · 물약 자동 사용' : ''), lore, ...x }; if (!(x && x.id)) BU_OF[t] = id; };
  // 2장
  add('c2mbJ', 'hands', '제물 감독관 하솝', '하솝의 채찍잡이 장갑', { power: 6, armor: 14 }, { bossD: .06 }, '매를 드는 손은 늘 제 손부터 닳았다.');
  add('c2mbW', 'ring', '피의 우물 사제 메렘', '메렘의 핏빛 반지', { power: 12 }, { killHeal: .025 }, '우물에 비친 달이 붉어질 때마다 한 번씩 새긴 줄이 있다.');
  add('c2mbG', 'neck', '납골당의 대사제 시몬', '시몬의 뼈 목걸이', { mp: 60, hp: 60 }, { potP: .2 }, '뼈마다 이름이 적혀 있으나 읽을 수 있는 것은 하나도 없다.');
  add('c2mbP', 'feet', '제물 통로의 문지기 아론', '문지기 아론의 장화', { armor: 16 }, { killAgi: 16 }, '문 앞을 떠난 적 없는 발에서 벗겨 냈다.');
  add('c2mbV', 'armor', '말라붙은 수문장 게델', '게델의 말라붙은 갑옷', { armor: 40, hp: 90 }, { dr: .06 }, '비가 오지 않은 해의 수만큼 금이 가 있다.');
  add('c2mbC', 'ear', '제물을 세는 서기관 셰바', '셰바의 셈 귀걸이', { crit: .04, mp: 30 }, { bossD: .05 }, '숫자를 셀 때마다 작게 딸깍거린다.');
  // 3장
  add('c3mbM', 'belt', '쇠사슬 감독관 고르반', '고르반의 쇠사슬 허리띠', { hp: 140, armor: 16 }, { potP: .35 }, '광부들의 발목에서 풀어낸 쇠사슬로 엮었다.', { auto: 1 });
  add('c3mbB', 'neck', '루비에 홀린 맹수', '홀린 맹수의 이빨 목걸이', { crit: .04, hp: 50 }, { killAgi: 20 }, '이빨 틈에 붉은 돌가루가 박혀 아직도 뜨겁다.');
  add('c3mbS', 'hands', '밀수꾼 두목 네브', '네브의 밀수 장갑', { haste: .04, armor: 14 }, { killHeal: .02 }, '안감마다 숨은 주머니가 하나씩 더 있다.');
  add('c3mbA', 'head', '투기장 챔피언 다간', '챔피언 다간의 투구', { armor: 34, hp: 80 }, { bossD: .08 }, '환호가 끊긴 뒤에도 그는 이 투구를 벗지 못했다.');
  add('c3mbF', 'ring', '장물아비 셀렉', '셀렉의 장물 반지', { power: 14, crit: .03 }, { potP: .2 }, '주인이 열두 번 바뀌었고 값은 한 번도 내려가지 않았다.');
  add('c3mbJ', 'feet', '간수장 오르', '간수장 오르의 철화', { armor: 20, hp: 60 }, { dr: .05 }, '복도 끝에서 이 발소리가 들리면 모두 숨을 멈추었다.');
  // 4장
  add('c4mbS', 'ear', '침묵의 촌장', '침묵의 귀걸이', { mp: 70, crit: .02 }, { potP: .25 }, '걸면 거짓말이 들리지 않는다. 참말도 들리지 않는다.');
  add('c4mbF', 'hands', '우상 공방장', '우상 공방장의 금장갑', { power: 9, armor: 18 }, { bossD: .07 }, '금물이 식어 손 모양 그대로 굳었다.');
  add('c4mbJ', 'belt', '심판의 간수장 도엑', '도엑의 판결 허리띠', { hp: 160, armor: 18 }, { dr: .05 }, '구멍 하나가 죄목 하나라고 한다.', { auto: 1 });
  add('c4mbT', 'ring', '빛의 탑지기', '탑지기의 빛바랜 반지', { power: 16 }, { killHeal: .03 }, '등불을 지키던 손이 언젠가부터 불을 숭배했다.');
  add('c4mbG', 'armor', '신전 경비대장', '신전 경비대장의 갑옷', { armor: 46, hp: 110 }, { dr: .07 }, '가슴의 문장은 두 번 고쳐 새겼다. 처음 것은 십자였다.');
  // 5장
  add('c5mbQ', 'hands', '채석 감독 바르갈', '바르갈의 돌 깨는 장갑', { power: 10, armor: 20 }, { bossD: .08 }, '손바닥에 산 하나의 먼지가 배어 있다.');
  add('c5mbS', 'neck', '잠의 파수꾼', '잠의 파수꾼 목걸이', { mp: 80, hp: 70 }, { potP: .3 }, '귀에 대면 누군가의 숨소리가 고르게 들린다.');
  add('c5mbK', 'feet', '꺾인 날개의 하늘 기사', '꺾인 날개의 장화', { speed: .03, armor: 20 }, { killAgi: 28 }, '한쪽 날개만으로도 땅은 멀었다.');
  add('c5mbD', 'ear', '구름 계단 문지기', '구름 계단의 귀걸이', { crit: .05, mp: 40 }, { killHeal: .025 }, '계단의 수를 세는 사람은 끝까지 오르지 못했다.');
  add('c5mbM', 'head', '첫 탑의 석공', '첫 석공의 투구', { armor: 42, hp: 100 }, { dr: .06 }, '하늘에 닿는 첫 돌을 놓은 이마.');
  // 6장
  add('c6esh', 'hands', '불의 파수대장 에쉬', '에쉬의 불씨 장갑', { power: 12, armor: 22 }, { bossD: .09 }, '가문의 불이 꺼져도 장갑 속은 식지 않았다.');
  add('c6capt', 'ring', '난파선의 그림자 선장', '젖은 선장의 반지', { power: 18, crit: .03 }, { killHeal: .03 }, '닦아도 닦아도 바닷물이 맺힌다.');
  add('c6hunt', 'feet', '소금 광산의 그림자 사냥꾼', '그림자 사냥꾼의 장화', { speed: .03, armor: 24 }, { killAgi: 34 }, '소금밭에도 발자국이 남지 않는다.');
  add('c6legion', 'head', '그림자 군단장', '그림자 군단장의 투구', { armor: 48, hp: 120 }, { bossD: .1 }, '안을 들여다보면 저마다 다른 얼굴이 보인다고 한다.');
  add('c6warden', 'armor', '등대 수문장', '등대 수문장의 갑옷', { armor: 56, hp: 140 }, { dr: .08 }, '등대가 꺼진 밤마다 갑옷이 대신 희미하게 빛났다.');
  // 장 우두머리의 무기
  add('azar', 'weapon', '광기의 족장 아자르', '광기의 족장', { power: 26 }, { killHeal: .03 }, '제단의 불이 꺼진 뒤에도 자루가 떨린다.', { id: 'mw2', el: 'fire' });
  add('rakan', 'weapon', '보이지 않는 도적 두목 라칸', '보이지 않는 두목', { power: 32, crit: .05 }, { killAgi: 30 }, '이 무기를 본 사람은 많지 않다. 본 사람이 많이 남지 않아서다.', { id: 'mw3', el: 'shadow' });
  add('helel', 'weapon', '대언자 헬렐', '거짓 빛의 대언자', { power: 38 }, { bossD: .18 }, '빛을 말하던 입보다 이것이 먼저 빛을 잃었다.', { id: 'mw4', el: 'holy' });
  add('nimr', 'weapon', '탑 건축장 니므', '하늘에 닿으려던 자', { power: 44, haste: .06 }, { potP: .3 }, '설계도의 마지막 장은 비어 있었다.', { id: 'mw5' });
  add('meshar', 'weapon', '메샤르', '별을 삼킨 메샤르', { power: 52, crit: .05 }, { bossD: .2 }, '밤하늘 한 자락을 베어 내어 벼린 듯하다.', { id: 'mw6', el: 'shadow' });
  add('c7great', 'weapon', '깨어난 큰 소환체', '일곱째 자리', { power: 60, crit: .06 }, { bossD: .22, killHeal: .02 }, '손잡이에 자리가 일곱 패어 있다. 여섯은 비었고 하나에서만 보랏빛이 샌다.', { id: 'mw7', el: 'shadow' });
  for (const k in BU) if (BU[k].el && !ELEM[BU[k].el]) delete BU[k].el; }
const bgCh = id => { const i = BG_WP.indexOf(id); if (i > 0) return i; if (id === 'torchm' || id === 'lostg') return 7; const b = BU[id] && BU[id].boss || '', m = b.match(/^c(\d)/); return m ? +m[1] : 0; };
{ const B0 = makeBossItem; makeBossItem = function (id, L) { const it = B0.apply(this, arguments), c = bgCh(id); if (it && c) { const v = c; if (it.slot in GK_SI) { it.gk = BG_CH[v].f; it.bv = v; } if (it.slot === 'weapon') it.af = BG_CH[v].af; } return it; }; }
const bsNm = (c, slot) => { const C = BG_CH[c], n = C.nm ? C.nm[GK_SI[slot]] : GK_NM[C.f][1][GK_SI[slot]]; return n.startsWith(C.p) ? n : C.p + ' ' + n; };
function makeBossSet(c, slot, L) { const C = BG_CH[c]; IT_BUSY = 1; let it; try { it = makeItem(slot, L, 4, P.cls); } finally { IT_BUSY = 0; } it.gk = C.f; it.bv = c; it.set = 'bs' + c; it.bn = bsNm(c, slot); it.ln = null; it.req = Math.max(1, L - 2); it.sock = 2; it.gems = []; rebuildItem(it); return it; }
{ const G0 = getSet; getSet = function (id) { const m = typeof id === 'string' && id.match(/^bs(\d)$/), C = m && BG_CH[+m[1]]; return C ? { id, n: C.n, pieces: ['head', 'armor', 'hands', 'feet'], b: C.b, bt: C.bt } : G0.apply(this, arguments); };
  const S0 = gearSum; gearSum = function () { const g = S0.apply(this, arguments), sc = setCounts(); for (let c = 1; c < 8; c++) { const n = sc['bs' + c] || 0; for (const k of [2, 3, 4]) if (n >= k) for (const q in BG_CH[c].b[k]) g[q] = (g[q] || 0) + BG_CH[c].b[k][q]; } return g; }; }
{ const K0 = kill; kill = function (m) { const was = m && m.alive, r = K0.apply(this, arguments); if (!was || !m || m.alive || !P || m.btMin || m.ally || m.tamed) return r;
    try { const c = m.bt ? 1 : BG_MAIN[m.type] || 0, L = Math.max(m.lvl || 1, (m.c1lord && m.c1lord.lv) || 0) + 1, put = it => drops.push({ x: m.x + (rnd() - .5) * 2, y: m.y + (rnd() - .5) * 2, k: 'item', item: it, t: 0 });
      if (c) { Q.bsGot = Q.bsGot || {}; const G = Q.bsGot[c] = Q.bsGot[c] || {}, first = !Object.keys(G).length, S = Object.keys(GK_SI); for (let i = 0; i < (first ? 2 : 1); i++) { const N = S.filter(s => !G[s]), s = (N.length ? N : S)[Math.floor(rnd() * (N.length || 4))]; G[s] = 1; const it = makeBossSet(c, s, L); put(it); later(.9 + i * .5, () => toast(`${BG_CH[c].n} 장비가 떨어졌습니다 · ${it.bn}`, 'gold')); }
        const w = BG_WP[c]; Q.buGot = Q.buGot || {}; if (!m.bt && (!Q.buGot[w] || rnd() < .2)) { Q.buGot[w] = 1; const it = makeBossItem(w, L); put(it); later(.5, () => toast(`고유 무기가 떨어졌습니다 · ${it.name}`, 'gold')); } persist(); }
      else if (BU_OF[m.type] && rnd() < .15) put(makeBossItem(BU_OF[m.type], L)); } catch (e) { console.warn('bg', e); } return r; }; }
/* 보스 전리품 목록: 어느 보스가 무엇을 주는지, 얻었는지 */
function bossBook(c) { c = c || 1; const L = [12, 25, 35, 46, 57, 68, 80][c - 1], S = itemSeq, row = (it, who, tx, got) => `<div class="bgr"><b class="bgi">${itemIcon(it)}</b><div><b style="color:${RAR[it.rar].c}">${it.slot === 'weapon' ? it.ln + '의 ' + it.bn : it.bn}</b><small>${who}</small><span>${tx}</span></div>${got ? '<em>획득</em>' : ''}</div>`; let h = `<div class="gfam">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button data-bgc="${i}"${i === c ? ' class="on"' : ''}>${i}장</button>`).join('')}</div>`; const C = BG_CH[c], top = MT[BG_TOP[c]], nm = c === 1 ? '하울의 군주 바르톨' : top ? top.name : '', G = (Q.bsGot || {})[c] || {}, U = Q.buGot || {};
  h += `<h4>${nm} <i>${GK_ST[C.f][0]} 계열 · ${AF_K[C.af][0]}</i></h4>` + row(Object.assign(makeBossItem(BG_WP[c], L), { pfx: [] }), '처음 잡으면 반드시 · 그 뒤 ' + (c === 1 ? 12 : 20) + '%', BU[BG_WP[c]].tx, U[BG_WP[c]]) + Object.keys(GK_SI).map(s => row(makeBossSet(c, s, L), '잡을 때마다 한 부위 (없는 것부터)', '', G[s])).join('') + `<p class="bgs">${[2, 3, 4].map(n => `${n}세트 · ${C.bt[n]}`).join('<br>')}</p>`;
  const M = Object.keys(BU).filter(k => bgCh(k) === c && BG_WP.indexOf(k) < 0); if (M.length) h += '<h4>던전과 들판의 보스</h4>' + M.map(k => row(makeBossItem(k, L - 4), BU[k].who + ' · 처음엔 반드시, 그 뒤 약 25%', BU[k].tx, U[k])).join(''); itemSeq = S;
  showDialog("얻을 수 있는 장비", '', `<div class="bgb">${h}</div>`, [{ label: '닫기', ghost: true, fn: () => closeDialog() }]); document.querySelectorAll('[data-bgc]').forEach(b => b.onclick = () => bossBook(+b.dataset.bgc)); }
{ const s = document.createElement('style'); s.textContent = '.bgb{max-height:62vh;overflow-y:auto}.bgb h4{margin:12px 0 6px;color:#ffd98a}.bgb h4 i{font-style:normal;font-size:12px;opacity:.7;margin-left:6px}.bgb .gfam button{font:inherit;color:#e8dcc0;background:rgba(20,15,10,.6);border:1px solid rgba(200,170,110,.25)}.bgr{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(200,170,110,.14)}.bgi{position:relative;flex:0 0 52px;height:52px;border-radius:6px;overflow:hidden}.bgi .ic{position:absolute;inset:0;width:100%;height:100%;margin:0;font-size:0}.bgr>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:14px}.bgr small{opacity:.65;font-size:12px}.bgr span:not(.ic){font-size:12.5px;color:#cfe3c4}.bgr em{font-style:normal;font-size:12px;color:#8fe08a;flex:none}.bgs{font-size:13px;line-height:1.6;color:#9fe8b4;margin:8px 0 0}'; document.head.appendChild(s);
  const O = openSettings; openSettings = function () { const r = O.apply(this, arguments); try { const box = document.querySelector('#dialog .set2'); if (box && P && started && !document.getElementById('stLoot')) { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = '<div class="r"><div><b>아이템 도감</b><small>필드·지하 던전·보스마다 얻을 수 있는 아이템과 모은 것</small></div><button class="btn" id="stLoot">열기</button></div>'; box.prepend(c); document.getElementById('stLoot').onclick = () => codexOpen(Q.stage < 5 ? 1 : Q.stage < 9 ? 2 : Q.stage < 13 ? 3 : Q.stage < 17 ? 4 : Q.stage < 21 ? 5 : Q.stage < 25 ? 6 : 7); } } catch (e) { console.warn('bg', e); } return r; }; }
