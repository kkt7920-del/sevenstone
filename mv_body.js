/* ===== 먼 대상을 고르면 이동기부터 (2026-12-15) ===================================================================
   대상을 골랐는데 거리가 멀면, 걸어가기 전에 배운 이동기(돌진·도약·순간이동 등)를 먼저 써서 붙는다.
   이동기 목록은 직업·형태별로 실제로 써 보고 대상 쪽으로 4칸 넘게 몸이 옮겨지는 기술만 골랐다 (값 = 옮겨지는 거리).
   스킬 줄·공격 칸에 올린 것을 먼저 쓰고, 없으면 배운 것 중에서 쓴다. 같은 조건이면 재사용 대기가 짧은 기술부터.        */
const MV_SK = {"sword": {"0": {"차지": 5.1, "실드 러시": 4.8, "섬광 질주": 4.5}, "1": {"리프 크래시": 5, "기간틱 슬램": 5.5, "찌르기": 4.2, "돌진": 6.0, "운석 낙하": 5}}, "lance": {"0": {"랜스 차지": 4.3, "점프 스피어": 6, "용의 창": 7, "돌격 찌르기": 4.9}, "1": {"그래플 애로우": 4.2, "질풍 질주": 5}}, "rogue": {"0": {"암살": 8, "어쌔시네이트": 7.8, "그림자 습격": 4.5}, "1": {"낙화각": 5}}, "priest": {"1": {"사슬 도약": 5.5}}, "mage": {"0": {"블링크": 5}, "1": {"베어 리프": 7, "그리즐리 볼": 6.3, "육중한 돌진": 6}}, "mech": {"0": {"부스터 레그": 4.8}, "1": {"로켓 잽": 5.9, "로켓 어퍼": 6.5, "스카이 폴": 7, "윙 대시": 6.7}}, "gun": {"0": {"연막 돌진": 5.4}}, "tamer": {"0": {"채찍 그네": 7, "야수 질주": 4.3}, "1": {"바람의 이동": 6.6, "전광석화": 6.4}}};
function mvPick(gap) {
  // 2026-12-15: 거리에 닿는 이동기를 먼저 고른다 (옮겨지는 거리 ≥ 남은 거리). 닿는 게 없으면 가장 멀리 가는 것.
  const T = (MV_SK[P.cls] || {})[P.form]; if (!T) return -1; const F = curForm(), on = new Set();
  for (let j = 0; j < 10; j++) { const i = barIdx(j); if (i != null) on.add(i); } for (const i of atkSlots()) if (i != null) on.add(i);
  let best = -1, bs = 1e9;
  for (let i = 0; i < F.s.length; i++) { const s = F.s[i]; if (!s || s.tog || !(s.name in T) || !on.has(i)) continue; const lv = skLv(P.form, i);   // 2026-12-17: 스킬 바에 올린 이동기만 자동으로 쓴다
    if (i === 0 && lv <= 1) continue;   // 처음부터 주어진 기본 스킬(예: 랜스 차지 Lv1)은 직접 배우거나 누르기 전엔 자동 접근에 쓰지 않는다
    if (!lv || P.skillCd[i] > 0 || P.mp < skMp(s, lv)) continue;
    const far = mvDist(s, T[s.name]), short = Math.max(0, gap - .6 - far);
    const sc = (on.has(i) ? 0 : 1000) + short * 120 + skCd(s, lv); if (sc < bs) { bs = sc; best = i; } }
  return best;
}
{ const u0 = update; update = function (dt) {
    try { if (P && P.alive && started && !(typeof paused === 'function' && paused())) {
      const kb = keys.up || keys.down || keys.left || keys.right || (JOY.on && Math.hypot(JOY.x, JOY.y) > .22);
      // a target that a move skill dropped (dashes and leaps clear it): once the body has landed, keep after it
      const ev = btEvade(); if (ev) P._evT = time;
      if (P.target && P.target.alive) P._mvT = { t: P.target, at: time };
      else if (P._mvT) { const g = P._mvT;
        if (kb || P.moveTo || P.interact || !g.t.alive || time - g.at > 3 || !(time - (P._evT || -9) < .25)) P._mvT = null;
        else if (!ev) { P.target = g.t; P._mvT = null; } }
      const t = P.target;
      if (!kb && t && t.alive && !t.def.npc && !(ZONE && ZONE.safe && dxy(P.x, P.y, ZONE.safe.x, ZONE.safe.y) < ZONE.safe.r) && !btEvade() && P.charge <= 0 && !(P.spin > 0) && time > (P._mvNext || 0)) {
        const b = curForm().basic, d = dist(P, t), reach = b.range + t.def.r * .5;
        if (d > reach + 1.5 && d < 14) { const i = mvPick(d - reach); P._mvNext = time + .35;
          if (i >= 0) { const cd0 = P.skillCd[i]; useSkill(i, false, { x: t.x, y: t.y }); if (P.skillCd[i] > cd0) P._mvNext = time + 1; } } }
    } } catch (e) { console.warn('mv', e); }
    return u0.apply(this, arguments); }; }
/* ===== 설정 · 게임: 퀘스트 자동 사냥 켜기/끄기 (2026-12-15) =====
   켜짐(기본): 임무 자동 진행 중 길을 막는 적과 처치할 괴물·보스를 알아서 사냥한다.
   꺼짐: 자동 진행은 걷기·대화·이동만 하고, 사냥터나 보스 앞에 닿으면 멈춰서 직접 싸우게 한다. */
{ const os0 = openSettings; openSettings = function () { const r = os0.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stQHunt')) { const on = OPT.qHunt !== false, c = document.createElement('div'); c.className = 'card';
        c.innerHTML = `<div class="ch"><i>⚔</i>게임</div><div class="r"><div><b>퀘스트 자동 사냥</b><small>자동 진행 중 괴물·보스를 알아서 사냥</small></div><button class="sw${on ? ' on' : ''}" id="stQHunt" role="switch" aria-checked="${on}"></button></div>`;
        box.appendChild(c); document.getElementById('stQHunt').onclick = () => { OPT.qHunt = !(OPT.qHunt !== false); saveOpt(); toast('퀘스트 자동 사냥 ' + (OPT.qHunt ? '켜짐' : '꺼짐'), OPT.qHunt ? 'gold' : undefined); openSettings(); }; } } catch (e) { console.warn('set', e); }
    return r; }; }

/* ===== 2026-12-15 점프 이동기 거리 늘리기 =====
   땅을 박차고 뛰어 조준 지점에 내려앉는 기술은 닿는 거리가 5~7칸이라 조금 먼 몬스터에겐 모자랐다. 3칸씩 늘린다(최대 10칸).
   멀리 뛸수록 공중에 조금 더 오래 머물게 해서 순간이동처럼 보이지 않게 한다. */
const MV_JUMP = { '리프 크래시': 1, '도약 내려베기': 1, '점프 스피어': 1, '낙화각': 1, '운석 낙하': 1, '용의 창': 0, '채찍 그네': 0, '베어 리프': 0, '스카이 폴': 0 };
const MV_JUMP_ADD = 3, MV_JUMP_MAX = 10;
function mvDist(s, d0) { return MV_JUMP[s.name] != null ? Math.max(d0, s.rng || d0) : d0; }
function mvBoostSk(s) {
  if (!s || s._mvR || MV_JUMP[s.name] == null) return;
  const r0 = s.rng || 5, r1 = Math.min(MV_JUMP_MAX, Math.max(r0, r0 + MV_JUMP_ADD)); s._mvR = r0; s.rng = r1;
  if (typeof s.desc === 'string') s.desc = s.desc.replace('최대 ' + r0 + '칸', '최대 ' + r1 + '칸');
}
function mvBoostAll() { try { for (const c of Object.values(CLASSES)) for (const f of (c.forms || [])) for (const s of (f.s || [])) mvBoostSk(s); } catch (e) { console.warn('mvBoost', e); } }
setTimeout(mvBoostAll, 0); setTimeout(mvBoostAll, 2000);
{ const us = useSkill; useSkill = function (i) {
    try { const s = P && curForm().s[i]; if (s) mvBoostSk(s); } catch (_) { }
    const L0 = P && P.leap, r = us.apply(this, arguments);
    try { const L = P && P.leap, s = curForm().s[i];
      if (L && L !== L0 && s && MV_JUMP[s.name] === 1 && !L._mv) { L._mv = 1; const d = Math.hypot(L.tx - L.fx, L.ty - L.fy); if (d > 5) L.dur *= Math.pow(d / 5, .6); } } catch (_) { }
    return r; }; }
