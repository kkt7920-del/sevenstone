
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
// 2026-12-20 다른 장처럼 먼 곳으로 갈 때는 걸어서 여러 장을 지나지 않고, '이동'처럼 가 본 곳 가운데 목적지에 가장 가까운 곳으로 바로 옮겨 간다
function qaAutoWarp(z, off) {   // off: 지도 길에 없는 곳(던전·보스방·외딴 곳)에서 나갈 문이 안 보일 때도 옮겨 간다
  if (typeof C1_GATES === 'undefined' || !C1_GATES[z] || !(C1_GATES[zoneId] || off) || typeof travel !== 'function') return false;
  if (QAUTO.warpT && time - QAUTO.warpT < 4) return false;
  const d = { [z]: 0 }, q = [z]; while (q.length) { const a = q.shift(); for (const g of Object.values(C1_GATES[a] || {})) { const b = g[2]; if (b in d || !C1_GATES[b]) continue; d[b] = d[a] + 1; q.push(b); } }
  const here = d[zoneId] ?? 99; if (here <= 3) return false;
  const seen = (typeof wmSeen === 'function' ? wmSeen() : (Q.wvis || {})) || {};
  let best = null; for (const id in d) if (id !== zoneId && ZONES[id] && (seen[id] || id === 'c1town') && (best === null || d[id] < d[best])) best = id;
  if (!best || d[best] + 3 > here) return false;
  QAUTO.warpT = time; try { toast('자동 진행 · ' + ((ZONES[best].town || ZONES[best].name) || best) + '(으)로 바로 이동', 'gold'); } catch (_) { }
  travel(best); return true; }
function qaAutoPortal(z) { const p = qaZoneRoute(z); return p ? { x: p.x, y: p.y } : null; }
function qaAutoTick() {
  if (!QAUTO.on || !P || !started) return;
  if (!P.alive) { qaAutoSet(false, '임무 자동 진행을 멈췄습니다'); return; }
  if (paused() || (typeof $ === 'function' && !$('dialog').hidden)) return;   // a dialog is open: the story goes on when it closes
  if (typeof CS !== 'undefined' && CS.on) { QAUTO.fired = 0; QAUTO.walks = 0; return; }   // 컷신이 대화를 대신하는 동안은 '대화를 마치지 않음'으로 세지 않는다
  if ((JOY.on && Math.hypot(JOY.x, JOY.y) > .25) || keys.up || keys.down || keys.left || keys.right) { qaAutoSet(false, '직접 움직여서 자동 진행을 멈췄습니다'); return; }
  if (time - QAUTO.t < .3) return; QAUTO.t = time;
  if (P.hp < P.maxhp * .3) { qaAutoSet(false, '체력이 낮아 자동 진행을 멈췄습니다'); return; }
  // something attacking on the way gets dealt with first
  const hunt = OPT.qHunt !== false;   // 설정 · 퀘스트 자동 사냥
  if (!hunt) { }   // 꺼져 있으면 길에서 덤비는 적도 알아서 노리지 않는다
  else if (!(P.target && P.target.alive)) { let near = null, nd = 2.4; for (const m of monsters) { if (!m.alive || m.tamed || m.ally || (m.def && m.def.brk) || !m.aggro || (m._qaSkip || 0) > time) continue; const d = dxy(P.x, P.y, m.x, m.y); if (d < nd) { nd = d; near = m; } } if (near) { P.target = P.pick = near; return; } }
  else if (P.target._blk && P.target === P._blkM) return;   // 길을 막은 나무·바위를 부수는 중
  else if (!(P.target.def && P.target.def.brk) && dxy(P.x, P.y, P.target.x, P.target.y) < 6) {
    // a target that takes no damage for a while (stuck in rock, out of reach) is let go, and left alone for a time
    const t = P.target; if (QAUTO.tg !== t) { QAUTO.tg = t; QAUTO.tgT = time; QAUTO.tgHp = t.hp; }
    else if (t.hp < QAUTO.tgHp) { QAUTO.tgT = time; QAUTO.tgHp = t.hp; }
    else if (time - QAUTO.tgT > 6) { t._qaSkip = time + 25; P.target = null; QAUTO.tg = null; }
    return; }
  else if (!(P.target.def && P.target.def.boss)) P.target = null;
  const s = storyCur() || qaVStep(), key = s ? Q.stage + ':' + (Q.sq ? Q.sq.i : 0) + ':' + ((Q.sq && Q.sq.c) || 0) + (s.v ? 'v' : '') : 'orna:' + Q.stage;
  if (key !== QAUTO.key) { QAUTO.key = key; QAUTO.fired = 0; QAUTO.walks = 0; }
  const here = ZONE.npcs || [], npc = id => here.find(n => n.id === id);
  const go = (x, y) => { if (!P.moveTo || dxy(P.moveTo.x, P.moveTo.y, x, y) > .6) { P.target = null; P.path = null; P.moveTo = { x, y }; } };
  const talkTo = n => {   // walk up and speak; a second try on the same step means the dialog was closed without going on
    if (P.interact === n) return;
    // 말을 건 횟수는 그 사람 곁까지 가서 대화가 열렸을 때만 센다 (가는 길에 싸움·막힘으로 걸음이 끊긴 것은 세지 않는다)
    const near = dxy(P.x, P.y, n.ax ?? n.x, n.ay ?? (n.y + .4)) < (n.reach || 1.6) + .8;
    if (QAUTO.fired >= 2 || (QAUTO.walks || 0) > 14) { qaAutoSet(false, '대화를 마치지 않아 자동 진행을 멈췄습니다'); return; }
    if (near) QAUTO.fired++; else QAUTO.walks = (QAUTO.walks || 0) + 1; P.target = null; P.path = null; P.interact = n; P.moveTo = { x: n.ax ?? n.x, y: n.ay ?? (n.y + .4) };
  };
  const toZone = z => { if (qaAutoWarp(z)) return; const p = qaAutoPortal(z); if (p) go(p.x, p.y); else if (!qaAutoWarp(z, true)) qaAutoSet(false, '갈 길을 찾지 못해 자동 진행을 멈췄습니다'); };
  const homeZone = ZONES.c1town ? 'c1town' : 'mist';
  if (!s) { const o = npc('orna'); if (o) talkTo(o); else toZone(homeZone); return; }
  if (s.t === 'talk') { if ((!s.zone || s.zone === zoneId) && npc(s.npc)) talkTo(npc(s.npc)); else toZone(s.zone || homeZone); return; }
  if (s.t === 'purify') { if (zoneId === 'c1town' || zoneId === 'mist') talkTo(BELL); else toZone(homeZone); return; }
  if (s.t === 'read' || s.t === 'go') { if (s.zone === zoneId) { const [x, y] = storyXY(s); go(x, y); } else toZone(s.zone); return; }
  if (s.t === 'equip') {   // 정화한 보석이면 자동 진행이 인장에 직접 끼운다 (2026-12-20). 아직 끼울 수 없으면 예전처럼 창을 열고 멈춘다
    if (s.stone && ownStone(s.stone) && pureStone(s.stone) && !hasStone(s.stone)) { try { socketStone(s.stone); } catch (_) { } return; }
    qaAutoSet(false); try { openStones(); } catch (_) { } toast('보석을 장착하면 다음 일이 이어집니다', 'gold'); return; }
  if (s.t === 'douse') {   // 6장 남보라 횃대 끄기: 아직 켜진 가장 가까운 횃대 곁에 가서 선다 (2026-12-20)
    if (s.zone && s.zone !== zoneId) { toZone(s.zone); return; }
    let bz = null, bd = 1e9; for (const b of ((typeof C6 !== 'undefined' && C6.braz) || [])) { if (!b.on || !b.id) continue; const d = dxy(P.x, P.y, b.x, b.y); if (d < bd) { bd = d; bz = b; } }
    if (!bz) return;
    if (bd > 1.4) { const dx = P.x - bz.x, dy = P.y - bz.y, l = Math.hypot(dx, dy) || 1; let tx = bz.x + dx / l * .9, ty = bz.y + dy / l * .9; if (!canStand(tx, ty, false)) { const o = nearestOpen(tx, ty, false); if (o) { tx = o[0] + .5; ty = o[1] + .5; } } go(tx, ty); }
    else { P.moveTo = null; P.path = null; }
    return; }
  if (s.t === 'cart') {   // 3장 마차 임무: 마차 곁으로 가고, 습격이 오면 가까운 적을 친다 (2026-12-26)
    if (s.zone && s.zone !== zoneId) { toZone(s.zone); return; } if (!CT.a) return;
    let b = null, bd = 1e9; for (const m of CT.mobs) if (m.alive) { const d = dxy(CT.a.x, CT.a.y, m.x, m.y); if (d < bd) { bd = d; b = m; } }
    if (b && hunt) { if (!(P.target && P.target.alive && P.target._ctw)) { P.moveTo = null; P.interact = null; P.target = P.pick = b; } }
    else if (!b && dxy(P.x, P.y, CT.a.x, CT.a.y) > 3) go(CT.a.x + (P.x > CT.a.x ? 1.6 : -1.6), CT.a.y + 1.2);
    return; }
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
    // 특정 우두머리만 세는 단계(only): 그 우두머리가 이 지역에 있으면 멀리 있어도 그쪽으로 간다 (2026-12-20)
    const lord = s.only ? monsters.find(m => m.alive && m.type === s.only) : null;
    if (P.target && P.target.alive && !(P.target.def && P.target.def.brk) && !(lord && P.target !== lord && dxy(P.x, P.y, P.target.x, P.target.y) > 2.4)) return;
    if (lord) { P.moveTo = null; P.interact = null; P.target = P.pick = lord; return; }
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
