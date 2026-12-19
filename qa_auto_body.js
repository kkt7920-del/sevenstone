
/* ===== 2026-12-14 임무 자동 진행: 오른쪽 위 '가디언 임무' 창을 누르면 지금 할 일 쪽으로 저절로 걸어가고,
   사람에게 말 걸기·제단·살펴볼 곳·출구·처치할 괴물까지 알아서 찾아가 이야기를 이어 간다.
   화면을 누르거나 이동(조이스틱·방향키)하면 멈춘다. 대화창이 뜨면 기다렸다가 창을 닫으면 다음 일로 계속 간다 ===== */
const QAUTO = { on: false, t: 0, key: '', fired: 0, msg: 0 };
function qaAutoSet(on, msg) {
  if (QAUTO.on === on) return; QAUTO.on = on; QAUTO.key = ''; QAUTO.fired = 0;
  const q = $('quest'); if (q) q.classList.toggle('qauto', on);
  if (msg) toast(msg, on ? 'gold' : undefined);
  if (!on && P) { P.moveTo = null; P.interact = null; P.path = null; }
}
// 1장 앞부분(씨앗 모으기 · 제단 · 바르톨)은 이야기 단계(STORY)가 없어서, 자동 진행이 오르나에게만 말을 걸다 멈췄다.
// 그 단계들에 맞는 할 일을 만들어 준다 (2026-12-15)
function qaVStep() {
  if (!Q || !(typeof C1_GATES !== 'undefined' && (C1_GATES[zoneId] || zoneId === 'c1throne'))) return null;
  if (Q.stage === 1) return { v: 1, t: 'kill', zone: (zoneId === 'c1town' || zoneId === 'c1throne') ? 'c1grave' : null };
  if (Q.stage === 2) return { v: 1, t: 'purify' };
  if (Q.stage === 3) return { v: 1, t: 'boss', zone: 'c1throne', type: 'boss' };
  return null;
}
{ const zr = qaZoneRoute; qaZoneRoute = function (to) {
    const ps = statics.filter(o => o.k === 'portal' && o.to);
    if (to === 'c1throne' && zoneId !== 'c1throne') { const d = ps.find(o => o.to === to); if (d) return d; return zr(zoneId === 'c1keep' ? 'c1throne' : 'c1seed'); }
    const r = zr.apply(this, arguments); if (r) return r;
    if (zoneId === 'c1throne') return ps.find(o => o.id === 'c1throneOut') || ps[0] || null;   // the throne room's only way out
    return null; }; }
function qaAutoPortal(z) { const p = qaZoneRoute(z); return p ? { x: p.x, y: p.y } : null; }
function qaAutoTick() {
  if (!QAUTO.on || !P || !started) return;
  if (!P.alive) { qaAutoSet(false, '임무 자동 진행을 멈췄습니다'); return; }
  if (paused() || (typeof $ === 'function' && !$('dialog').hidden)) return;   // a dialog is open: the story goes on when it closes
  if ((JOY.on && Math.hypot(JOY.x, JOY.y) > .25) || keys.up || keys.down || keys.left || keys.right) { qaAutoSet(false, '직접 움직여서 자동 진행을 멈췄습니다'); return; }
  if (time - QAUTO.t < .3) return; QAUTO.t = time;
  if (P.hp < P.maxhp * .3) { qaAutoSet(false, '체력이 낮아 자동 진행을 멈췄습니다'); return; }
  // something attacking on the way gets dealt with first
  const hunt = OPT.qHunt !== false;   // 설정 · 퀘스트 자동 사냥
  if (!hunt) { }   // 꺼져 있으면 길에서 덤비는 적도 알아서 노리지 않는다
  else if (!(P.target && P.target.alive)) { let near = null, nd = 2.4; for (const m of monsters) { if (!m.alive || m.tamed || m.ally || (m.def && m.def.brk) || !m.aggro || (m._qaSkip || 0) > time) continue; const d = dxy(P.x, P.y, m.x, m.y); if (d < nd) { nd = d; near = m; } } if (near) { P.target = P.pick = near; return; } }
  else if (!(P.target.def && P.target.def.brk) && dxy(P.x, P.y, P.target.x, P.target.y) < 6) {
    // a target that takes no damage for a while (stuck in rock, out of reach) is let go, and left alone for a time
    const t = P.target; if (QAUTO.tg !== t) { QAUTO.tg = t; QAUTO.tgT = time; QAUTO.tgHp = t.hp; }
    else if (t.hp < QAUTO.tgHp) { QAUTO.tgT = time; QAUTO.tgHp = t.hp; }
    else if (time - QAUTO.tgT > 6) { t._qaSkip = time + 25; P.target = null; QAUTO.tg = null; }
    return; }
  else if (!(P.target.def && P.target.def.boss)) P.target = null;
  const s = storyCur() || qaVStep(), key = s ? Q.stage + ':' + (Q.sq ? Q.sq.i : 0) + ':' + ((Q.sq && Q.sq.c) || 0) + (s.v ? 'v' : '') : 'orna:' + Q.stage;
  if (key !== QAUTO.key) { QAUTO.key = key; QAUTO.fired = 0; }
  const here = ZONE.npcs || [], npc = id => here.find(n => n.id === id);
  const go = (x, y) => { if (!P.moveTo || dxy(P.moveTo.x, P.moveTo.y, x, y) > .6) { P.target = null; P.path = null; P.moveTo = { x, y }; } };
  const talkTo = n => {   // walk up and speak; a second try on the same step means the dialog was closed without going on
    if (P.interact === n) return;
    if (QAUTO.fired >= 2) { qaAutoSet(false, '대화를 마치지 않아 자동 진행을 멈췄습니다'); return; }
    QAUTO.fired++; P.target = null; P.path = null; P.interact = n; P.moveTo = { x: n.ax ?? n.x, y: n.ay ?? (n.y + .4) };
  };
  const toZone = z => { const p = qaAutoPortal(z); if (p) go(p.x, p.y); else qaAutoSet(false, '갈 길을 찾지 못해 자동 진행을 멈췄습니다'); };
  const homeZone = (typeof C1_GATES !== 'undefined' && C1_GATES[zoneId]) || zoneId === 'c1town' ? 'c1town' : 'mist';
  if (!s) { const o = npc('orna'); if (o) talkTo(o); else toZone(homeZone); return; }
  if (s.t === 'talk') { if ((!s.zone || s.zone === zoneId) && npc(s.npc)) talkTo(npc(s.npc)); else toZone(s.zone || homeZone); return; }
  if (s.t === 'purify') { if (zoneId === 'c1town' || zoneId === 'mist') talkTo(BELL); else toZone(homeZone); return; }
  if (s.t === 'read' || s.t === 'go') { if (s.zone === zoneId) { const [x, y] = storyXY(s); go(x, y); } else toZone(s.zone); return; }
  if (s.t === 'equip') { qaAutoSet(false); try { openStones(); } catch (_) { } toast('보석을 장착하면 다음 일이 이어집니다', 'gold'); return; }
  if (s.t === 'boss') {   // 장의 마지막 보스: 그 자리로 가서 보스를 노린다
    if (s.zone && s.zone !== zoneId) { toZone(s.zone); return; }
    const b = monsters.find(m => m.alive && m.type === s.type);
    if (!hunt) { const Z = b || ZONE.boss; if (Z && dxy(P.x, P.y, Z.x, Z.y) > 9) go(Z.x, Z.y - 3); else qaAutoSet(false, '보스 앞에 도착했습니다 · 퀘스트 자동 사냥이 꺼져 있어 직접 싸워 주세요'); return; }
    if (b && dxy(P.x, P.y, b.x, b.y) > 7) { if (P.target === b) P.target = null; go(b.x, b.y); }   // far away: walk up first (a seated boss wakes when you come near)
    else if (b) { if (!(P.target && P.target.alive)) { P.moveTo = null; P.interact = null; P.target = P.pick = b; } }
    else { const Z = ZONE.boss; if (Z) go(Z.x, Z.y - 3); }
    return;
  }
  if (s.t === 'kill') {
    if (s.zone && s.zone !== zoneId) { toZone(s.zone); return; }
    if (!hunt) { qaAutoSet(false, '사냥터에 도착했습니다 · 퀘스트 자동 사냥이 꺼져 있어 직접 사냥해 주세요'); return; }
    if (P.target && P.target.alive && !(P.target.def && P.target.def.brk)) return;
    let best = null, bd = 1e9; for (const m of monsters) { if (!m.alive || m.tamed || m.ally || (m.def && m.def.brk) || (m._qaSkip || 0) > time) continue; if (s.far && dxy(m.x, m.y, 24, 24) < TOWN_R + 1) continue; const d = dxy(P.x, P.y, m.x, m.y); if (d < bd) { bd = d; best = m; } }
    if (best) { P.moveTo = null; P.interact = null; P.target = P.pick = best; }
    else if (time - QAUTO.msg > 6) { QAUTO.msg = time; toast('주변에 상대가 없습니다 · 조금 기다리면 다시 나타납니다'); }
    return;
  }
  qaAutoSet(false);
}
{ const st = storyTick; storyTick = function () { const r = st.apply(this, arguments); try { qaAutoTick(); } catch (e) { console.warn('qauto', e); } return r; }; }
// the player taking over (tapping the field) ends it
{ const hc = handleClick; handleClick = function () { if (QAUTO.on) qaAutoSet(false, '자동 진행을 멈췄습니다'); return hc.apply(this, arguments); }; }
window.addEventListener('keydown', e => { if (QAUTO.on && KEYMAP[e.code]) qaAutoSet(false, '직접 움직여서 자동 진행을 멈췄습니다'); });
// tapping the quest box (not its buttons or the stone row) starts it; tapping again stops it
$('quest').addEventListener('click', e => {
  if (!started || paused() || e.target.closest('.qStones') || e.target.closest('button')) return;
  if (QAUTO.on) qaAutoSet(false, '자동 진행을 멈췄습니다'); else qaAutoSet(true, '임무 자동 진행 · 화면을 누르거나 움직이면 멈춥니다');
});
{ const st = document.createElement('style'); st.textContent = '#quest{cursor:pointer}#quest.qauto{box-shadow:0 0 0 2px rgba(255,210,110,.85) inset;border-radius:4px;animation:qaPulse 1.4s ease-in-out infinite}#quest.qauto::after{content:"▶ 자동 진행 중 · 다시 누르면 멈춤";display:block;font-size:11px;color:#ffd77a;margin-top:2px}@keyframes qaPulse{50%{box-shadow:0 0 0 2px rgba(255,210,110,.35) inset}}'; document.head.appendChild(st); }
