/* ===== 이야기 장면 (컷신) 엔진 · 2026-12-16 =========================================================================
   이야기의 중요한 순간을 게임 안에서 직접 보여 준다: 위아래 검은 띠, 카메라가 장면으로 옮겨 감, 사람들이 걷고 다가오고 막아섬,
   말하는 사람의 이름과 대사(자막), 짧은 외침은 머리 위 말풍선. 오른쪽 아래 '건너뛰기'.
   - 1장: 바르톨을 쓰러뜨리고 왕좌의 방을 나오면 회색 망토가 잠깐 나타남(정화) / 바르톨에게 쓰러지면 회색 망토가 내려다봄(실패)
     회색 망토의 정체(벨)는 끝까지 숨긴다: 화면에는 이름 없이 '회색 망토의 나그네'로만 나온다.
   - 2장: 큰 제단 — 아자르가 야엘을 끌고 제단을 오르고, 플레이어가 "멈춰!!", 병사들이 길을 막음
   장면 동안 플레이어는 멈추고 피해를 받지 않는다. 장면은 한 번만 나온다(Q.cs1b · Q.cs1f · Q.cs2). */
setTimeout(() => { const M = {"npc_bel_idle_SE":{"ax":32.3,"ay":139.6,"fw":85,"fh":140,"ms":104,"n":24,"cols":6},"npc_bel_move_SE":{"ax":32.3,"ay":139.6,"fw":85,"fh":140,"ms":167,"n":24,"cols":6},"npc_bel_talk_SE":{"ax":32.3,"ay":139.6,"fw":85,"fh":140,"ms":167,"n":24,"cols":6},"npc_c2yael_drag_NE":{"ax":39.5,"ay":135.5,"fw":103,"fh":148,"ms":167,"n":24,"cols":6},"npc_c2yael_drag_SE":{"ax":39.5,"ay":135.5,"fw":103,"fh":148,"ms":167,"n":24,"cols":6}};
  Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);

const CS = { on: 0, id: null, act: [], w: [], cam: null, follow: null, cap: 0, mist: [], lock: null, onEnd: null, skipFn: null };
function csUi() {
  const d = btUi(); let s = document.getElementById('csSkip');
  if (!s) {
    s = document.createElement('button'); s.id = 'csSkip'; s.textContent = '건너뛰기 ▸';
    s.style.cssText = 'position:absolute;right:3vw;bottom:3vh;pointer-events:auto;background:rgba(0,0,0,.35);color:#c9b48e;border:1px solid #5a4a32;border-radius:14px;padding:5px 12px;font:600 13px serif;display:none;cursor:pointer;z-index:2';
    s.onclick = e => { e.stopPropagation(); csSkip(); }; d.appendChild(s);
    const c = document.createElement('div'); c.id = 'csCap';
    c.style.cssText = 'position:absolute;left:8%;right:8%;bottom:15vh;text-align:center;color:#f2e2c4;font:600 clamp(15px,2.4vw,24px)/1.45 serif;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .25s';
    d.appendChild(c);
  }
  return s;
}
function csCap(who, txt) {
  csUi(); const c = document.getElementById('csCap');
  if (!txt) { c.style.opacity = 0; return; }
  c.innerHTML = (who ? `<span style="color:#e3b26a;font-size:.8em;display:block;letter-spacing:.06em">${who}</span>` : '') + txt;
  c.style.opacity = 1;
}
const csCamPt = (x, y) => ({ tx: (x - y) * HW, ty: (x + y) * HH - 24 - hAt(Math.floor(x), Math.floor(y)) * LV - 30 });
function csCamTo(x, y, dur = 1.2) { CS.follow = null; const t = csCamPt(x, y), c0 = window.BT_CAM || { tx: camX, ty: camY }; CS.cam = { x0: c0.tx, y0: c0.ty, x1: t.tx, y1: t.ty, t: 0, d: Math.max(.01, dur) }; }
function csCamFollow(a) { CS.cam = null; CS.follow = a; }
// a person (or a monster's look) standing in the scene; drawn like an NPC, with walk and talk
function csActor(o) {
  const a = Object.assign({ anim: 'idle', fx: 1, ne: 0, scale: 1, alpha: 1, spd: 1.6, csA: 1, name: '', t0: time, seed: rnd() * 9 }, o);
  a.spr = a.base; if (!a.mon && !a.hide) csNpcAdd(a);
  CS.act.push(a); return a;
}
// a real monster taken over by the scene (its AI waits until the scene ends)
function csMon(m) { m.csLock = 1; m.aggro = false; m.target = null; return csActor({ mon: m, x: m.x, y: m.y, hide: 1, spd: (m.def.spd || 1.4) }); }
// 마을처럼 NPC 목록이 읽기 전용(게터)인 곳에서도 장면 배우를 끼워 넣는다
function csNpcFix() { const d = Object.getOwnPropertyDescriptor(ZONE, 'npcs'); if (d && d.get && !d.set && !d.get.csx) { const g = d.get, get = () => g().concat(ZONE.__csx || []); get.csx = 1;
  Object.defineProperty(ZONE, 'npcs', { configurable: true, get, set: v => { ZONE.__csx = (v || []).filter(x => x.csA); } }); } }
function csNpcAdd(a) { csNpcFix(); const d = Object.getOwnPropertyDescriptor(ZONE, 'npcs'); if (d && d.get) (ZONE.__csx = ZONE.__csx || []).push(a); else { ZONE.npcs = ZONE.npcs || []; ZONE.npcs.push(a); } }
function csDrop(a) { CS.act = CS.act.filter(x => x !== a); try { const d = Object.getOwnPropertyDescriptor(ZONE, 'npcs'); if (ZONE.__csx) ZONE.__csx = ZONE.__csx.filter(x => x !== a); else if (ZONE.npcs && !(d && d.get && !d.set)) ZONE.npcs = ZONE.npcs.filter(x => x !== a); } catch (_) { } if (a.mon) a.mon.csLock = 0; }   // 2026-12-20 마을처럼 NPC 목록이 읽기 전용이면 그대로 둔다(예전엔 여기서 멈춰 장면 화면이 남았다)
function csFaceTo(a, x, y) { const dx = x - a.x, dy = y - a.y, sx = dx - dy, sy = dx + dy; if (Math.abs(sx) > .01) a.fx = sx < 0 ? -1 : 1; a.ne = sy < -.05 ? 1 : 0;
  if (a.mon) { a.mon.sdx = sx; a.mon.sdy = sy * .5; a.mon.face = a.fx; } }
function csWalk(a, pts, spd) { a.path = csRoute(a.x, a.y, pts); if (!a.path.length) a.path = null; if (spd) a.spd = spd; }
// 2026-12-20 연출 속 인물이 나무·바위·집·울타리를 뚫고 지나가지 않게: 곧장 갈 수 없는 구간은 길찾기로 돌아가고,
// 막힌 자리에 찍힌 목적지는 바로 옆 빈자리로 옮긴다 (곧장 갈 수 있으면 원래 그대로)
function csRoute(x0, y0, pts) {
  // 횃대·등불 기둥, 서 있는 마을 사람과 연출 속 인물도 길을 막는 것으로 본다 (출발점·도착점 곁에 있는 것은 빼고)
  const keep = [[x0, y0], ...pts], far = (x, y) => keep.every(([a, b]) => Math.hypot(a - x, b - y) > 1.3), tmp = [], seen = new Set();
  const mark = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= N || iy >= N) return; const i = iy * N + ix; if (block[i] !== 1 && !seen.has(i)) { seen.add(i); tmp.push([i, block[i]]); block[i] = 1; } };
  try { for (const o of statics) if (o.k === 'lamp' && far(o.x, o.y)) mark(o.x, o.y);
    for (const n of (ZONE.npcs || [])) if (n && n.x != null && far(n.x, n.y)) mark(n.x, n.y);
    for (const a of (CS.act || [])) if (a && !a.path && !a.mon && a.x != null && far(a.x, a.y)) mark(a.x, a.y); } catch (e) { }
  // 막힌 것 둘레를 두 칸, 안 되면 한 칸 비워 두고 돌아간다 (우물·화덕처럼 그림이 바닥 칸보다 큰 것 앞뒤로 몸이 겹치지 않게). 그 길도 없으면 둘레 없이.
  const near = (x, y, r) => keep.some(([a, b]) => Math.hypot(a - x, b - y) < r);
  for (const pad of [2, 1]) {
    const n0 = tmp.length;
    try {
      const B = []; for (let i = 0; i < N * N; i++) if (block[i] === 1) B.push(i);
      for (const i of B) { const x = i % N, y = (i / N) | 0; for (let dy = -pad; dy <= pad; dy++) for (let dx = -pad; dx <= pad; dx++) { const xx = x + dx, yy = y + dy; if ((dx || dy) && dx * dx + dy * dy <= pad * pad + 1 && xx >= 0 && yy >= 0 && xx < N && yy < N && !near(xx + .5, yy + .5, pad + .8)) mark(xx + .5, yy + .5); } }
      CS_RT.fail = 0; const r = csRoute0(x0, y0, pts); if (!CS_RT.fail) return r;
    } catch (e) { } finally { for (const [i, v] of tmp.splice(n0)) { block[i] = v; seen.delete(i); } }
  }
  try { return csRoute0(x0, y0, pts); } finally { for (const [i, v] of tmp) block[i] = v; }
}
const CS_RT = { fail: 0 };
function csRoute0(x0, y0, pts) {
  const out = []; let cx = x0, cy = y0;
  for (const p of pts) {
    let x = p[0], y = p[1];
    try {
      if (!canStand(x, y, false)) { const o = nearestOpen(x, y, false); if (o) { const ox = o[0] + .5, oy = o[1] + .5; x = canStand(x, oy, false) ? x : ox; y = canStand(x, y, false) ? y : oy; if (!canStand(x, y, false)) { x = ox; y = oy; } } }
      if (!los(cx, cy, x, y, false)) {
        const path = findPath(cx, cy, x, y, false);
        if (!(path && path.length)) CS_RT.fail = 1;
        if (path && path.length) {   // keep only the corners: from each point, jump to the farthest one still in plain sight
          const P2 = [{ x: Math.floor(cx) + .5, y: Math.floor(cy) + .5 }, ...path.map(q => ({ x: q.x, y: q.y })), { x: Math.floor(x) + .5, y: Math.floor(y) + .5 }, { x, y }]; let k = -1, ax = cx, ay = cy;
          for (let g = 0; g < 400; g++) { let j = P2.length - 1; while (j > k + 1 && !los(ax, ay, P2[j].x, P2[j].y, false)) j--; if (j === P2.length - 1) break; out.push(P2[j]); ax = P2[j].x; ay = P2[j].y; k = j; }
        }
      }
    } catch (e) { }
    out.push({ x, y }); cx = x; cy = y;
  }
  return out;
}
function csSay(a, who, txt, dur, vo) { CS.say = { a, txt, t: 0, d: dur || 2.5 }; csCap(who, txt); if (vo) csVo(vo); if (a && a.base && A8_MAN[a.base + '_talk_SE'] && !a.path) { a.anim = 'talk'; a.talkT = dur || 2.5; } }
// voices: each line has its own mp3 in vo/ (loaded when the scene starts, stopped when it is skipped)
const CS_VO = {};
function csVoPre(keys) { if (!AUD.ctx) return; for (const k of keys) if (!CS_VO[k]) { CS_VO[k] = {}; fetch('vo/' + k + '.mp3').then(r => r.arrayBuffer()).then(a => AUD.ctx.decodeAudioData(a)).then(b => { CS_VO[k].buf = b; }).catch(() => { }); } }
function csVo(k, gain = 1.25, solo = 1) { try { if (solo) csVoStop(); const v = CS_VO[k]; if (!AUD.ctx || !AUD.on || !v || !v.buf) return; const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = gain; s.buffer = v.buf; s.connect(g); g.connect(AUD.ctx.destination); s.start(); if (solo) CS.src = s; } catch (e) { } }
function csVoStop() { try { if (CS.src) CS.src.stop(); } catch (e) { } CS.src = null; }
function csBubble(a, txt, dur = 1.6, big = 0) { (CS.bub = CS.bub || []).push({ a, txt, t: 0, d: dur, big }); }
const CS_KEYS = { bel1: ['cs_bel0'], belg: ['cs_bel_pure', 'cs_bel_keep'], bel0: ['cs_belf1', 'cs_belf2', 'cs_belf3'], c4joab: ['cs_jg1', 'cs_jo1', 'cs_mi1', 'cs_jo2', 'cs_jg2', 'cs_jo3', 'cs_jo4', 'cs_jg3', 'cs_mi2'], c2great: ['cs_chant', 'cs_az1', 'cs_az2', 'cs_az3', 'cs_az4', 'cs_az5', 'cs_ya1', 'cs_ya2', 'cs_cu1', 'cs_cu2', 'cs_cu3', 'cs_pm', 'cs_pf'] };
const csWait = s => new Promise((res, rej) => CS.w.push({ t: s, res, rej }));
const csUntil = (fn, max = 12) => new Promise((res, rej) => CS.w.push({ t: max, c: fn, res, rej }));
function csMistAt(x, y, n = 14, col = '150,150,160') { for (let i = 0; i < n; i++) CS.mist.push({ x: x + (rnd() - .5) * 1.4, y: y + (rnd() - .5) * 1.4, z: rnd() * 60, r: 18 + rnd() * 26, vz: 6 + rnd() * 14, t: 0, d: 1.6 + rnd() * 1.6, col }); }
function csLockPlayer(fx, fy) { CS.lock = { x: P.x, y: P.y }; if (fx != null) setFace(fx - P.x, fy - P.y); }
async function csRun(id, body, finish) {
  if (CS.on) return; CS.on = 1; CS.id = id; CS.w = []; CS.bub = []; CS.say = null; CS.skipFn = finish; CS.zone = zoneId; document.body.classList.add('csOn');
  btBars(1); csUi().style.display = 'block'; csCap('', ''); csVoPre(CS_KEYS[id] || []);
  try { await body(); } catch (e) { if (e !== 'skip') console.error(e); }
  csEnd();
}
function csEnd() {
  if (!CS.on) return; const f = CS.skipFn; CS.skipFn = null;
  try { if (f) f(); } catch (e) { console.error(e); }
  document.body.classList.remove('csOn'); CS.on = 0; CS.id = null; CS.w = []; CS.cam = null; CS.follow = null; CS.lock = null; CS.say = null; CS.bub = [];
  for (const a of CS.act.slice()) if (!a.keep) csDrop(a); else if (a.mon) { a.mon.csLock = 0; csDrop(a); }
  csCap('', ''); csUi().style.display = 'none'; window.BT_CAM = null; later(.05, () => { if (!CS.on) btBars(0); });
}
function csSkip() { if (!CS.on) return; csVoStop(); const W = CS.w; CS.w = []; for (const w of W) w.rej('skip'); }
function csTick(dt) {
  if (CS.on && zoneId !== CS.zone) { csSkip(); }
  for (const a of CS.act) {
    if (a.fade) { a.alpha = Math.max(0, Math.min(1, a.alpha + a.fade * dt)); if ((a.fade < 0 && a.alpha <= 0) || (a.fade > 0 && a.alpha >= 1)) a.fade = 0; }
    if (a.talkT != null) { a.talkT -= dt; if (a.talkT <= 0) { a.talkT = null; if (a.anim === 'talk') a.anim = 'idle'; } }
    if (a.path) {
      const p = a.path[0], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), st = a.spd * dt;
      csFaceTo(a, p.x, p.y);
      if (d <= st) { a.x = p.x; a.y = p.y; a.path.shift(); if (!a.path.length) { a.path = null; a.anim = a.rest || 'idle'; } }
      else { a.x += dx / d * st; a.y += dy / d * st; a.anim = a.walk || 'move'; }
    }
    if (a.drag) { const L = a.drag, bx = L.x + a.ox, by = L.y + a.oy; a.x += (bx - a.x) * Math.min(1, dt * 6); a.y += (by - a.y) * Math.min(1, dt * 6); a.fx = L.fx; a.ne = L.ne;
      a.rot = 0; a.anim = L.path ? 'drag' : 'idle'; }
  }
  if (CS.pend) { const q = CS.pend; if (zoneId !== q.z) CS.pend = null; else if ((q.t -= dt) <= 0 && !CS.on) { CS.pend = null; try { q.fn(); } catch (e) { console.error(e); } } }
  if (CS.say) { CS.say.t += dt; }
  if (CS.bub) CS.bub = CS.bub.filter(b => (b.t += dt) < b.d);
  CS.mist = CS.mist.filter(m => (m.t += dt) < m.d);
  if (!CS.on) return;
  if (CS.cam) { const c = CS.cam; c.t += dt; const e = Math.min(1, c.t / c.d), k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; window.BT_CAM = { tx: c.x0 + (c.x1 - c.x0) * k, ty: c.y0 + (c.y1 - c.y0) * k }; }
  else if (CS.follow) { const a = CS.follow; window.BT_CAM = csCamPt(a.x, a.y); }
  if (CS.id === 'bel0' && !P.alive) P.deadT = Math.max(P.deadT, .6);
  if (CS.lock) { if (P.alive) { P.x = CS.lock.x; P.y = CS.lock.y; } P.moveTo = null; P.path = null; P.target = null; P.interact = null; P.invulT = Math.max(P.invulT || 0, time + .4); }
  const W = CS.w; CS.w = [];
  for (const w of W) { w.t -= dt; if ((w.c && w.c()) || w.t <= 0) w.res(); else CS.w.push(w); }
}
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { csTick(dt); } catch (err) { console.error(err); } }; }
{ const ui = updMonsterInner; updMonsterInner = function (m, dt) {
    if (!m.csLock) return ui.apply(this, arguments);
    const a = CS.act.find(x => x.mon === m); if (a) { m.x = a.x; m.y = a.y; m.hx = a.x; m.hy = a.y; }
    m.mv = 0; m.atk = Math.max(m.atk || 0, .6); m.aggro = false; m.kx = m.ky = 0; }; }
// a believer held by the scene and standing still keeps still (their sheets have no idle, only the walk)
{ const d0 = drawMonSprite; drawMonSprite = function (c, m, x, y) {
    if (m.csLock && !(m.mv > 0)) { const k = 'mon_' + (m.def.spr || m.type);
      if (!A8[k + '_idle_SE'] && A8[k + '_move_SE']) { const vx = m.sdx ?? m.face, vy = m.sdy ?? .5; shadow(c, x, y, Math.max(10, m.def.r * 26));
        const br = Math.sin(time * 2.4 + m.seed) * .015; return drawA8(c, k, 'move', 0, x, y, vx < 0 ? -1 : 1, vy < 0 ? -.5 : .5, { scale: m.def.scale || 1, sy: 1 + br }); } }
    return d0.apply(this, arguments); }; }
{ const dm = dmgMonster; dmgMonster = function (m) { if (m && m.csLock) return 0; return dm.apply(this, arguments); }; }
{ const dn = drawNpc; drawNpc = function (c, n) { if (!n.csA) return dn.apply(this, arguments); csDrawActor(c, n); }; }
function csDrawActor(c, a) {
  if (a.alpha <= .01) return;
  const x = isoX(a.x, a.y), y = isoY(a.x, a.y);
  if (!a8Ready(a.base) && a8Has(a.base)) a8Want(a.base + '_');
  const has = k => A8_MAN[a.base + '_' + k + '_SE'] || A8[a.base + '_' + k + '_SE'];
  let act = a.anim, still = 0; if (!has(act)) act = 'idle'; if (!has(act)) { act = 'move'; still = !a.path; }
  const man = A8[a.base + '_' + act + '_SE'], f = still ? 0 : man ? (time - a.t0) * 1000 / man.ms + a.seed * 7 : 0;
  const br = still ? Math.sin(time * 2.4 + a.seed) * .015 : 0;
  c.save(); c.globalAlpha *= a.alpha; shadow(c, x, y, 12 * (a.scale || 1));
  drawA8(c, a.base, act, f, x, y + 2, a.fx, a.ne ? -.5 : .5, { scale: a.scale, tints: a.tints, rot: a.rot || 0, sy: 1 + br });
  c.restore();
}
function csHeadY(a) { if (a === P) return isoY(P.x, P.y) - 92; if (a.mon) return isoY(a.x, a.y) - (a.mon.def.h || 110) - 14;
  const A = A8_MAN[a.base + '_idle_SE']; return isoY(a.x, a.y) - (A ? A.ay / 2 * (a.scale || 1) : 70) - 16; }
function csBubbleDraw(c, b) {
  const a = b.a, x = a === P ? isoX(P.x, P.y) : isoX(a.x, a.y), y = csHeadY(a), e = Math.min(1, b.t / .12), out = Math.max(0, (b.t - b.d + .25) / .25);
  const fs = b.big ? 26 : 15; c.save(); c.globalAlpha = (1 - out) * e; c.font = `700 ${fs}px "IBM Plex Sans KR",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(b.txt).width + (b.big ? 26 : 16), h = fs + (b.big ? 16 : 10), sc = b.big ? 1 + (1 - e) * .5 : 1;
  c.translate(x, y - h / 2); c.scale(sc, sc);
  c.fillStyle = b.big ? 'rgba(40,8,4,.86)' : 'rgba(20,14,10,.8)'; c.strokeStyle = b.big ? '#e8704a' : '#b89c6a'; c.lineWidth = 1.5;
  rr(c, -w / 2, -h / 2, w, h, 8); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6, h / 2 - .5); c.lineTo(0, h / 2 + 8); c.lineTo(6, h / 2 - .5); c.closePath(); c.fill();
  c.fillStyle = b.big ? '#ffd9b0' : '#f2e2c4'; c.fillText(b.txt, 0, 1); c.restore();
}
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try {
    for (const m of CS.mist) { const x = isoX(m.x, m.y), y = isoY(m.x, m.y) - m.z - m.vz * m.t, k = m.t / m.d, al = Math.sin(Math.min(1, k) * Math.PI) * .45, r = m.r * (1 + k * .8);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${m.col},${al})`); g.addColorStop(1, `rgba(${m.col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    if (CS.say && CS.say.a && CS.say.t < CS.say.d && CS.on) { const a = CS.say.a, x = a === P ? isoX(P.x, P.y) : isoX(a.x, a.y), y = csHeadY(a) + Math.sin(time * 5) * 2;
      c.fillStyle = 'rgba(255,214,140,.95)'; c.beginPath(); c.moveTo(x - 6, y - 8); c.lineTo(x + 6, y - 8); c.lineTo(x, y); c.closePath(); c.fill(); }
    for (const b of (CS.bub || [])) csBubbleDraw(c, b);
  } catch (e) { } }; }
{ const lz = loadZone; loadZone = function () { if (CS.on) csSkip(); CS.mist = []; return lz.apply(this, arguments); }; }

/* ---------- 1장 · 바르톨을 쓰러뜨리고 플레이어가 왕좌의 방을 떠날 때: 빈 방, 쓰러진 바르톨 앞에 회색 망토가 나타남 ----------
   플레이어가 나가는 순간 카메라가 바르톨의 시신으로 돌아가고, 회색 망토가 내려다보며 "흥미롭군." 한마디 하고 사라진다. 그다음 원래대로 다음 지역으로.
   정체(벨)는 끝까지 밝히지 않는다: 이름 없이 '회색 망토의 나그네'로만 나온다. */
function csBelPurify(go) {
  const body = Q.btBody || { x: BT_TH.x + 1.5, y: BT_TH.y + 1.5 }, bx = body.x + 1.5, by = body.y + 1.3; let bel;
  csRun('bel1', async () => {
    csLockPlayer(); csCamTo(body.x + .6, body.y + .6, 1.3);
    await csWait(1.3);
    csMistAt(bx, by, 22); bel = csActor({ base: 'npc_bel', x: bx, y: by, alpha: 0, fade: .9, scale: 1.25, spd: .6 }); csFaceTo(bel, body.x, body.y);
    await csWait(1.5);
    csWalk(bel, [[body.x + 1.05, body.y + .9]], .5); await csUntil(() => !bel.path, 2.5); csFaceTo(bel, body.x, body.y);
    csSay(bel, '회색 망토의 나그네', '흥미롭군.', 2.2, 'cs_bel0'); await csWait(2.5);
    csCap('', ''); csMistAt(bel.x, bel.y, 24); bel.fade = -1.2; await csWait(1.4);
  }, () => { Q.cs1b = 1; persist(); Promise.resolve().then(go); });
}

/* ---------- 1장 · 바르톨에게 쓰러졌을 때: 벨이 내려다봄 (실패) ---------- */
function csBelFail() {
  const px = P.x, py = P.y, bx = Math.max(2.5, px - 2), by = Math.max(2.5, py - 1.2); let bel;
  $('dead').hidden = true;
  csRun('bel0', async () => {
    CS.lock = null; csCamTo(px, py, 1);
    await csWait(1.4);
    csMistAt(bx, by, 20); bel = csActor({ base: 'npc_bel', x: bx, y: by, alpha: 0, fade: .9, spd: .8, scale: 1.25 }); csFaceTo(bel, px, py);
    await csWait(1.4);
    csWalk(bel, [[px - 1.5, py - .3]], .7); await csUntil(() => !bel.path, 4); csFaceTo(bel, px, py);
    csSay(bel, '회색 망토의 나그네', '잘 어울리는군.', 2.4, 'cs_belf1'); await csWait(2.6);
    csSay(bel, '회색 망토의 나그네', '무릎 꿇은 모습 말이야. 바르톨도 처음엔 그렇게 시작했지.', 5.1, 'cs_belf2'); await csWait(5.3);
    csSay(bel, '회색 망토의 나그네', '일어나게. 아직 끝을 보기엔 이르니.', 3.5, 'cs_belf3'); await csWait(3.6);
    csCap('', ''); csMistAt(bel.x, bel.y, 24); bel.fade = -1.1; await csWait(1.4);
  }, () => { Q.cs1f = 1; persist(); if (!P.alive) { $('dead').hidden = false; P.deadT = 1.4; } });
}
// 2026-12-17 바르톨에게 쓰러졌을 때 회색 망토가 나타나던 장면은 뺐다 (보석을 고른 뒤 한 번만 나타난다)

/* ---------- 2장 · 큰 제단: 아자르가 야엘을 끌고 오르고, 플레이어가 멈춰 세움 ---------- */
// the guardian's shout: a woman's voice for the women (궁수 = lance form 2, 조련사·정령사)
const csFem = () => P.cls === 'tamer' || (P.cls === 'lance' && P.form === 1);
const CS2 = { altar: { x: 24.5, y: 17 }, yael: { x: 24.5, y: 13.4 }, block: [[23.5, 37.3], [25.5, 37.3], [24.5, 36.4]],
  // the believers close the road in front of the guardian: three ragged rows
  wall: [[22.3, 39.3], [23.4, 39.3], [24.5, 39.3], [25.6, 39.3], [26.7, 39.3], [21.9, 38.3], [23.0, 38.3], [26.0, 38.3], [27.1, 38.3], [22.4, 37.2], [26.6, 37.2], [24.5, 38.3]] };
function csYaelTied() { const y = csActor({ base: 'npc_c2yael', x: CS2.yael.x, y: CS2.yael.y, keep: 1, fx: -1, tints: [['#5a2a1a', .12]] }); csFaceTo(y, 24.5, 40); return y; }
function csAltar2() {
  const az = monsters.find(m => m.type === 'azar' && m.alive); if (!az) return;
  const lv = az.lvl || 24; let A, Y; const G = [], crowd = [], CM = [];
  // the crowd turns into real believers who bar the way (once)
  const rise = () => { if (CM.length) return; crowd.forEach((c, i) => {
      const m = spawnMonster(c.base === 'mon_xz' ? 'c2zeal' : 'c2cult', c.x, c.y, Math.max(16, lv - 5)); const a = csMon(m); a.spd = 2.3 + rnd() * .7; a.slot = CS2.wall[i % CS2.wall.length]; csDrop(c); CM.push(a); }); };
  P.x = 24.5; P.y = 41.6;
  csRun('c2great', async () => {
    csLockPlayer(24.5, 30);
    A = csMon(az); A.x = 24.5; A.y = 33.2; A.spd = 1.05; csFaceTo(A, 24.5, 20);
    Y = csActor({ base: 'npc_c2yael', x: 24.5, y: 34.2, fx: -1 }); Y.drag = A; Y.ox = .15; Y.oy = 1.0;
    for (const [x, y] of [[23.7, 35.6], [25.3, 35.6], [24.5, 36.5]]) { const g = spawnMonster('c2guard', x, y, Math.max(20, lv - 2)); const a = csMon(g); a.spd = 1.05; csFaceTo(a, 24.5, 20); G.push(a); }
    const spots = [[21.8, 32.6], [27.2, 32.6], [21.8, 34.8], [27.2, 34.8], [21.8, 37], [27.2, 37], [21.8, 39.2], [27.2, 39.2], [19.6, 28.4], [29.4, 28.4], [18.4, 25.4], [30.6, 25.4]];
    spots.forEach(([x, y], i) => { const c = csActor({ base: i % 3 === 1 ? 'mon_xz' : 'mon_cu', x, y, scale: 1.3 }); csFaceTo(c, 24.5, y); crowd.push(c); });
    csCamTo(24.5, 35, .1); await csWait(.9);
    // the crowd chants
    csCap('광신도들', '비를! 비를! 비를 내려라!'); csVo('cs_chant', 1.1);
    for (let k = 0; k < 6; k++) later(k * .35, () => { const c = crowd[(k * 5) % crowd.length]; if (CS.on) csBubble(c, '비를!', 1.1); });
    await csWait(2.8);
    // he drags her up the road
    csWalk(A, [[24.5, 22.5], [24.5, CS2.altar.y]], .55); for (const g of G) csWalk(g, [[g.x, g.y - 5]], .55);
    csCamFollow(A);
    csSay(A, '광기의 족장 아자르', '길을 열어라! 땅이 오늘 마지막 값을 받는다!', 5.5, 'cs_az1'); await csWait(5.6);
    csSay(Y, '족장의 딸 야엘', '아버지, 제발요… 저예요, 야엘이에요!', 4.9, 'cs_ya1'); await csWait(5);
    csSay(A, '광기의 족장 아자르', '알고 있다. 그래서 너여야 한다. 가장 귀한 것을 바쳐야 비가 온다.', 6.8, 'cs_az2'); await csWait(6.9);
    // the guardian shouts
    const keep = A.path; A.path = null; A.anim = 'idle'; for (const g of G) { g.path = null; }
    csCamTo(P.x, P.y - 1.5, .5); await csWait(.35);
    csSay(P, '', '멈춰!!', 1.8, csFem() ? 'cs_pf' : 'cs_pm'); csBubble(P, '멈춰!!', 1.8, 1); shake(9); flash(.25, '255,200,160'); try { sfx('crackbell', 70); } catch (e) { }
    for (const c of crowd) csFaceTo(c, P.x, P.y); csFaceTo(A, P.x, P.y); csFaceTo(Y, P.x, P.y); for (const g of G) csFaceTo(g, P.x, P.y);
    await csWait(1.7);
    csCamTo((A.x + P.x) / 2, (A.y + P.y) / 2, 1.1); await csWait(.8);
    csSay(A, '광기의 족장 아자르', '…하울에서 온 가디언인가.', 2.6, 'cs_az3'); await csWait(2.8);
    csSay(A, '광기의 족장 아자르', '막아라! 제사가 끝날 때까지 아무도 올라오지 못하게 하라!', 5, 'cs_az4');
    G.forEach((g, i) => csWalk(g, [[CS2.block[i][0], CS2.block[i][1]]], 2.6));
    rise(); CM.forEach((a, i) => later(i * .07, () => { if (CS.on && a.mon.alive) csWalk(a, [a.slot]); }));
    for (const [k, t, v] of [[1, '가디언을 막아라!', 'cs_cu1'], [6, '제사를 더럽히지 마라!', 'cs_cu2'], [9, '비를 막는 자다!', 'cs_cu3']]) later(.4 + (k === 1 ? 0 : k === 6 ? 9 : 17) * .1, () => { const a = CM[k]; if (CS.on && a) { csBubble(a, t, 1.6); csVo(v, 1, 0); } });
    csCamTo(24.5, 37.5, 1.2); await csWait(5.1);
    G.forEach(g => csFaceTo(g, P.x, P.y)); CM.forEach(a => { if (!a.path) csFaceTo(a, P.x, P.y); });
    // and goes on up to the altar
    A.path = keep && keep.length ? keep : [{ x: 24.5, y: CS2.altar.y }]; A.spd = 1.5;
    csCamFollow(A); csSay(Y, '족장의 딸 야엘', '싫어요! 놓아 주세요!', 2.8, 'cs_ya2');
    await csUntil(() => !A.path, 9);
    Y.drag = null; Y.walk = 'drag'; csWalk(Y, [[CS2.yael.x, CS2.yael.y]], 1.4); csFaceTo(A, 24.5, 40);
    csSay(A, '광기의 족장 아자르', '보아라, 땅이여. 이번엔 정말 비가 온다…!', 5.1, 'cs_az5'); await csWait(5.2);
    csCamTo(P.x, P.y - 2, 1.2); csCap('', '병사들을 뚫고 큰 제단에 올라 야엘을 구하세요'); await csWait(2.4);
  }, () => {
    Q.cs2 = 1; persist();
    if (zoneId !== 'c2great') return;
    if (A && A.mon && A.mon.alive) { A.mon.x = A.x = CS2.altar.x; A.mon.y = A.y = CS2.altar.y; A.mon.hx = CS2.altar.x; A.mon.hy = CS2.altar.y; }
    rise(); for (const c of crowd) csDrop(c);
    CM.forEach((a, i) => { const m = a.mon; if (!m || !m.alive) return; m.x = a.x = a.slot[0]; m.y = a.y = a.slot[1]; m.hx = m.x; m.hy = m.y; m.csLock = 0; later(.2 + i * .06, () => { if (m.alive) m.aggro = true; }); });
    if (Y) csDrop(Y); csYaelTied();
    G.forEach((g, i) => { const m = g.mon; if (!m || !m.alive) return; m.x = g.x = CS2.block[i][0]; m.y = g.y = CS2.block[i][1]; m.hx = m.x; m.hy = m.y; m.csLock = 0; later(.3 + i * .15, () => { if (m.alive) m.aggro = true; }); });
    toast('임무: 병사들을 뚫고 큰 제단에서 족장 아자르 막기', 'gold');
  });
}
{ const lz = loadZone; loadZone = function (id) { const r = lz.apply(this, arguments);
    try { if (id === 'c2great' && Q.stage === 7) CS.pend = { z: 'c2great', t: .6, fn: () => { if (!Q.cs2) csAltar2(); else if (monsters.some(m => m.type === 'azar' && m.alive) && !CS.act.some(a => a.base === 'npc_c2yael')) csYaelTied(); } }; } catch (e) { console.error(e); }
    return r; }; }
// when the zone changes, the tied girl and any kept actor go with the old zone
{ const lz = loadZone; loadZone = function () { for (const a of CS.act.slice()) csDrop(a); return lz.apply(this, arguments); }; }

// leaving the throne room after Bartol has fallen: the scene plays first, then the way out goes on
// 2026-12-17 왕좌의 방을 나갈 때 나오던 장면은 보석 선택 직후로 옮겼다 (BG_CHOICE 아래)

/* ===== 4장 · 우상의 광장: 신전 경비병들이 대장장이 요압을 끌고 간다 (황금 상 앞에 선 뒤, 미갈을 만나기 전 한 번) ===== */
const C4J_READY = true;
setTimeout(() => { const M = {"npc_c4joab_drag_NE":{"ax":45.2,"ay":145.7,"fw":104,"fh":159,"ms":167,"n":24,"cols":6},"npc_c4joab_drag_SE":{"ax":45.2,"ay":145.7,"fw":104,"fh":159,"ms":167,"n":24,"cols":6},"npc_c4joab_idle_NE":{"ax":45.2,"ay":145.7,"fw":104,"fh":159,"ms":330,"n":24,"cols":6},"npc_c4joab_idle_SE":{"ax":45.2,"ay":145.7,"fw":104,"fh":159,"ms":330,"n":24,"cols":6}}; Object.assign(A8_MAN, M); for (const k in M) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);   // 요압 전용 몸이 준비되면 켠다
function csJoab4() {
  const T = C4_TOWN; if (zoneId !== T) return;
  let J, G = [], crowd = [], M = null;
  const path = [[57.6, 70.6], [61, 69.2], [64.4, 68.2], [66.6, 67.6], [70.6, 66.4], [74, 63.4]];
  const off = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
  csRun('c4joab', async () => {
    P.x = 64.2; P.y = 63.6; csLockPlayer(61, 69);
    M = (ZONE.npcs || []).find(n => n.id === 'c4michal' || n.name === '대장장이의 딸 미갈');
    J = csActor({ base: 'npc_c4joab', x: path[0][0], y: path[0][1], spd: .95, walk: 'drag' });   // 경비병에게 팔을 붙잡혀 끌려간다
    G.push(csActor({ base: 'mon_d4', x: path[0][0] - .9, y: path[0][1] + .9, spd: .95 }));   // 앞장선 경비병
    G.push(csActor({ base: 'mon_d4', x: path[0][0] + .35, y: path[0][1] + .75, spd: .95 }));
    G.push(csActor({ base: 'mon_d4', x: path[0][0] - .45, y: path[0][1] - .7, spd: .95 }));
    for (const [x, y, b] of [[61.2, 60.6, 'mon_r4'], [62.6, 59.4, 'mon_b4'], [66.8, 60.2, 'mon_r4'], [59.4, 63.8, 'mon_r4'], [68.6, 61.4, 'mon_b4']]) { const c = csActor({ base: b, x, y }); csFaceTo(c, 63, 66); crowd.push(c); }
    csCamTo(61.5, 68, .1); await csWait(.6);
    const go = (sp) => { csWalk(J, path.slice(1).map(p => [p[0], p[1]]), sp); csWalk(G[0], off(path.slice(1), .55, -.75), sp); csWalk(G[1], off(path.slice(1), .35, .75), sp); csWalk(G[2], off(path.slice(1), -.45, -.7), sp); };
    // 길을 비켜라
    go(.95); csCamFollow(J);
    csSay(G[0], '신전 경비병', '길을 비켜라! 빛을 흐린 자가 지나간다!', 3.4, 'cs_jg1'); await csWait(3.5);
    csSay(J, '대장장이 요압', '놓아라! 그는 신이 아니다! 우리와 같은 사람이란 말이다!', 5, 'cs_jo1'); await csWait(5);
    csBubble(crowd[0], '빛을 흐리는 자다…', 1.8); later(.5, () => { if (CS.on) csBubble(crowd[3], '쉿, 눈 마주치지 마.', 1.8); }); later(1, () => { if (CS.on) csBubble(crowd[2], '불쌍하게도…', 1.6); });
    await csUntil(() => J.path && J.path.length <= 2, 9);
    // 미갈이 뛰쳐나온다
    for (const a of [J, ...G]) { a.kp = a.path; a.path = null; a.anim = 'idle'; }
    if (M) { csFaceTo(M, J.x, J.y); csCamTo((J.x + M.x) / 2, (J.y + M.y) / 2, .6); }
    csSay(M || J, '대장장이의 딸 미갈', '아빠!! 아빠!', 2.3, 'cs_mi1'); if (M) csBubble(M, '아빠!!', 1.8, 1); await csWait(2.4);
    if (M) { csFaceTo(J, M.x, M.y); csFaceTo(G[1], M.x, M.y); }
    csSay(J, '대장장이 요압', '미갈, 오지 마라! 집에 가 있거라.', 2.9, 'cs_jo2'); await csWait(3);
    if (M) csWalk(G[1], [[G[1].x + (M.x - G[1].x) * .35, G[1].y + (M.y - G[1].y) * .35]], 1.6);
    csSay(G[1], '신전 경비병', '물러서라, 아이야. 너도 함께 가고 싶으냐?', 3.6, 'cs_jg2'); await csWait(3.7);
    // 요압이 가디언을 본다
    csFaceTo(J, P.x, P.y); csCamTo((J.x + P.x) / 2, (J.y + P.y) / 2, .7); await csWait(.5);
    csSay(J, '대장장이 요압', '거기 당신! 아까 고개를 숙이지 않던 사람…', 3.3, 'cs_jo3'); await csWait(3.4);
    csSay(J, '대장장이 요압', '황금 밀밭의 공물 창고를 보시오! 거기 다 있소!', 4.1, 'cs_jo4'); csBubble(J, '공물 창고를 보시오!', 2.2, 1); await csWait(4.2);
    csFaceTo(G[0], J.x, J.y); csSay(G[0], '신전 경비병', '입 다물어라. 공방에서 평생 금이나 녹이게 될 거다.', 4.6, 'cs_jg3'); await csWait(3);
    // 끌려간다
    for (const a of [J, ...G]) { a.path = a.kp; a.spd = 1.2; }
    csCamFollow(J); await csUntil(() => !J.path || J.path.length <= 1, 6);
    for (const a of [J, ...G]) a.fade = -1.4;
    if (M) { csCamTo(M.x, M.y, .8); csBubble(M, '…아빠.', 2.2); csVo('cs_mi2'); }
    await csWait(1.6);
    csCamTo(P.x, P.y, .8); csCap('', '울고 있는 미갈에게 이야기를 들어 보세요'); await csWait(1.8);
  }, () => {
    Q.cs4j = 1; persist();
    for (const a of [J, ...G, ...crowd]) if (a) csDrop(a);
  });
}
{ let acc = 0; const u0 = update; update = function (dt) { u0.apply(this, arguments); try {
  if ((acc += dt) < .5) return; acc = 0;
  if (C4J_READY && Q && !Q.cs4j && !CS.on && !CS.pend && zoneId === C4_TOWN && Q.stage === 13 && P.alive) { const s = storyCur(); if (s && s.t === 'talk' && s.npc === 'c4michal') CS.pend = { z: C4_TOWN, t: .8, fn: () => { if (!Q.cs4j) csJoab4(); } }; }
} catch (e) { } }; }

// 장면 중에는 NPC 이름판·느낌표를 가린다 (화면을 장면에 집중)
{ const sp = signPlate; signPlate = function () { if (CS.on) return; return sp.apply(this, arguments); }; }
{ const mk = marker; marker = function () { if (CS.on) return; return mk.apply(this, arguments); }; }

/* ===== 2026-12-17 멈춤 방지 =====
   - 프레임마다 오류가 나면(같은 곳에서 계속) 하던 컷신·보스 연출을 정리한다 → 줍기·지도·화면이 다시 돌아온다.
   - 위아래 검은 띠(연출용)는 연출이 끝났는데도 남아 있으면 2초 뒤 저절로 걷힌다. 게임 시계(later)가 멈춰도 동작하도록 실제 시간으로 잰다. */
let FR_N = 0, FR_T0 = 0;
window.frameRecover = function (e) {
  const now = performance.now(); if (now - FR_T0 > 3000) { FR_N = 0; FR_T0 = now; } FR_N++;
  if (FR_N < 20) return; FR_N = 0; FR_T0 = now;
  try { if (CS.on) { csVoStop(); CS.w = []; csEnd(); } } catch (_) { CS.on = 0; }
  try { if (typeof BL === 'object' && BL.m) { const m = BL.m; blVoStop(); if (m.bt && m.bt.ph) blGemOut(m); blFinish(m); } } catch (_) { }
  try { if (typeof BTS === 'object') BTS.cine = null; } catch (_) { }
  window.BT_CAM = null; try { btBars(0); btTitle(0); btCap(''); } catch (_) { }
};
{ let barT = 0;
  setInterval(() => { try { const d = document.getElementById('btCine'); if (!d || !d.classList.contains('on')) { barT = 0; return; }
      const busy = (CS && CS.on) || (typeof BL === 'object' && BL.m) || (typeof BTS === 'object' && BTS.cine) || (typeof BG_CHOICE === 'object' && BG_CHOICE.on);
      if (busy) { barT = 0; return; } if (!barT) { barT = performance.now(); return; }
      if (performance.now() - barT > 2000) { barT = 0; d.classList.remove('on'); window.BT_CAM = null; try { btTitle(0); btCap(''); csCap('', ''); } catch (_) { } } } catch (_) { } }, 500); }

/* ===== 2026-12-17 1장 · 바르톨이 쓰러진 뒤: 보석을 정화할지 고르고, 회색 망토가 바르톨 옆에 나타난다 =====
   A 정화한다 → "흠… 흥미롭군."   B 정화하지 않는다 → "그래~ 조금 더 지켜볼까?"  (Q.gem1 = 'pure' | 'keep', 장면은 한 번만)
   정체(벨)는 끝까지 숨긴다: 이름 없이 '회색 망토의 나그네'. */
const BG_CHOICE = { on: 0, lie: null };
function bgChoice() {
  if (Q.gem1 || Q.cs1b || zoneId !== 'c1throne') return;
  const b = Q.btBody || { x: P.x + 1, y: P.y }; BG_CHOICE.on = 1; BG_CHOICE.lie = BG_CHOICE.lie || { x: b.x + .35, y: b.y + .35, t0: time };
  btBars(1); window.BT_CAM = csCamPt(b.x + .3, b.y + .3);
  DLG_MODE = 'npc';
  showDialog('초록 보석', '바르톨의 가슴에서 빠져나온 보석', (Q.vJade ? '<p>눈을 뜨자 다시 왕좌의 방이다. 손안의 초록 보석이 희미하게 맥동한다.</p><p>바르톨이 저버린 맹세가 아직 이 안에 남아 있다. <i>…더. 더.</i></p>' : '<p>바르톨의 가슴에서 빠져나온 초록 보석이 희미하게 맥동한다.</p><p>아직도 무언가를 속삭이는 것 같다. <i>…더. 더.</i></p>'), [
    { label: '보석을 정화한다', fn: () => bgPick('pure') },
    { label: '정화하지 않는다', ghost: true, fn: () => bgPick('keep') }]);
}
function bgPick(k) {
  if (!BG_CHOICE.on) return; closeDialog(); BG_CHOICE.on = 0; Q.gem1 = k; persist(); const L = BG_CHOICE.lie;
  if (k === 'pure' && L) { flash(.5, '235,255,240'); sfx('crackbell', 150); shake(4);
    for (let i = 0; i < 36; i++) { const a = rnd() * 6.283, sp = .6 + rnd() * 2.2; btxP({ k: 'ember', x: L.x, y: L.y, z: 10 + rnd() * 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 30 + rnd() * 70, life: 1 + rnd(), size: 2 + rnd() * 2.5 }); }
    L.pure = time; }
  else if (L) L.keep = time;
  // 2026-12-22: 회색 망토는 여기서 바로 나오지 않는다. 플레이어가 왕좌의 방을 완전히 떠난 뒤(빈 방) 쓰러진 바르톨 곁에 나타난다 → csBelLeave
  later(1.4, () => { BG_CHOICE.lie = null; window.BT_CAM = null; if (!CS.on && !BG_CHOICE.on) btBars(0);
    toast(k === 'pure' ? '초록 보석이 정화되었습니다. 왕좌의 방을 나가면 이야기가 이어집니다' : '정화하지 않은 초록 보석이 품 안에서 희미하게 속삭입니다', 'gold'); });
}
/* 2026-12-22 · 1장: 보석을 고른 뒤 플레이어가 왕좌의 방을 떠나면(출구 · 귀환 · 지도 이동 무엇이든) 그 순간 빈 방으로 화면이 돌아가,
   쓰러진 바르톨 곁에 회색 망토가 나타나 한마디 하고 사라진다. 그다음 원래 가려던 곳으로 간다. 플레이어는 이미 떠났으므로 화면에 나오지 않는다 */
function csBelLeave(go) {
  const k = Q.gem1 === 'keep' ? 'keep' : 'pure', body = Q.btBody || { x: BT_TH.x + 1.5, y: BT_TH.y + 1.5 }, bx = body.x + 1.6, by = body.y + 1.3; let bel;
  window.__csHideP = 1; P.target = null; P.moveTo = null; P.interact = null;
  csRun('belg', async () => {
    csLockPlayer(); csCamTo(body.x + .7, body.y + .6, 1.2);
    await csWait(1.6);
    csMistAt(bx, by, 22); bel = csActor({ base: 'npc_bel', x: bx, y: by, alpha: 0, fade: .9, scale: 1.25, spd: .6 }); csFaceTo(bel, body.x, body.y);
    await csWait(1.4);
    csWalk(bel, [[body.x + 1.05, body.y + .85]], .5); await csUntil(() => !bel.path, 2.5); csFaceTo(bel, body.x, body.y);
    await csWait(.6);
    if (k === 'pure') { csSay(bel, '회색 망토의 나그네', '흠… 흥미롭군.', 2.6, 'cs_bel_pure'); await csWait(2.9); }
    else { csFaceTo(bel, 45.6, 45.6); csSay(bel, '회색 망토의 나그네', '그래~ 조금 더 지켜볼까?', 3.0, 'cs_bel_keep'); await csWait(3.3); }   // 정화하지 않았으면 플레이어가 떠난 문 쪽을 본다
    csCap('', ''); csMistAt(bel.x, bel.y, 24); bel.fade = -1.2; await csWait(1.6);
  }, () => { Q.cs1b = 1; persist(); window.__csHideP = 0; window.BT_CAM = null; Promise.resolve().then(go); });
}
{ const dp = drawPlayer; drawPlayer = function () { if (window.__csHideP && zoneId === 'c1throne') return; return dp.apply(this, arguments); }; }
{ const tr = travel; travel = function () {
    if (zoneId === 'c1throne' && Q.gem1 && !Q.cs1b && Q.btBody && !CS.on && P && P.alive && !monsters.some(m => m.alive && m.bt)) { const a = arguments, self = this; csBelLeave(() => tr.apply(self, a)); return; }
    return tr.apply(this, arguments); }; }
// 2026-12-22 · 쓰러진 바르톨을 누르면 초록 보석을 정화했는지 알려 준다 (아직 고르지 않았으면 다시 고르게)
function btBodyInfo() {
  if (!Q.gem1) { bgChoice(); return; }
  DLG_MODE = 'npc';
  const pure = Q.gem1 === 'pure';
  showDialog('하울의 군주 바르톨', pure ? '초록 보석 · 정화함' : '초록 보석 · 정화하지 않음',
    pure ? '<p>바르톨이 원래의 모습으로 고요히 잠들어 있다. 일그러졌던 얼굴에 이제 평온함이 남아 있다.</p><p>그의 가슴에서 빠져나온 <b>초록 보석은 정화되었다.</b> 더 이상 아무것도 속삭이지 않는다.</p>'
      : '<p>바르톨이 원래의 모습으로 쓰러져 있다. 마지막 말을 남긴 입가가 아직 굳어 있지 않다.</p><p>그의 가슴에서 빠져나온 <b>초록 보석은 정화하지 않은 채</b> 당신의 품에 있다. 귀를 기울이면 아직도 희미하게 들린다. <i>…더. 더.</i></p>',
    [{ label: '닫기', fn: () => closeDialog() }]);
}
{ const hc = handleClick; handleClick = function () {
    try { if (zoneId === 'c1throne' && Q.btBody && P && P.alive && !CS.on && !monsters.some(m => m.alive && m.bt)) { const b = Q.btBody, sx = isoX(b.x, b.y), sy = isoY(b.x, b.y), { x: px, y: py } = pointer;
        if (Math.abs(px - sx) < 62 && py > sy - 46 && py < sy + 22) { P.target = null; P.moveTo = null; P.interact = null; btBodyInfo(); return; } } } catch (_) { }   // 바르톨은 단 위 왕좌 앞에 쓰러져 있어 걸어갈 자리가 막힐 수 있으므로 누르면 바로 알려 준다
    return hc.apply(this, arguments); }; }
{ const oi = openInteract; openInteract = function (it) { if (it && it.id === 'btBody') { btBodyInfo(); return; } return oi.apply(this, arguments); }; }
function csBelGem(k) {
  const body = Q.btBody || { x: P.x + 1, y: P.y }, bx = body.x + 1.6, by = body.y + 1.2; let bel;
  csRun('belg', async () => {
    csLockPlayer(); csCamTo(body.x + .7, body.y + .6, 1);
    await csWait(1.1);
    csMistAt(bx, by, 22); bel = csActor({ base: 'npc_bel', x: bx, y: by, alpha: 0, fade: .9, scale: 1.25, spd: .6 }); csFaceTo(bel, body.x, body.y);
    await csWait(1.4);
    csWalk(bel, [[body.x + 1.05, body.y + .85]], .5); await csUntil(() => !bel.path, 2.5); csFaceTo(bel, k === 'pure' ? body.x : P.x, k === 'pure' ? body.y : P.y);
    if (k === 'pure') { csSay(bel, '회색 망토의 나그네', '흠… 흥미롭군.', 2.6, 'cs_bel_pure'); await csWait(2.9); }
    else { csSay(bel, '회색 망토의 나그네', '그래~ 조금 더 지켜볼까?', 3.0, 'cs_bel_keep'); await csWait(3.3); }
    csCap('', ''); csMistAt(bel.x, bel.y, 24); bel.fade = -1.2; await csWait(1.4);
  }, () => { Q.cs1b = 1; persist(); BG_CHOICE.lie = null; window.BT_CAM = null; setTimeout(() => { if (!CS.on && !BG_CHOICE.on) btBars(0); }, 300);
    if (k === 'keep') toast('정화하지 않은 초록 보석이 품 안에서 희미하게 속삭입니다', 'gold'); });
}
// the dialog closed without an answer (Esc, another window): ask again
setInterval(() => { try { if (BG_CHOICE.on && $('dialog').hidden && zoneId === 'c1throne' && !CS.on) { BG_CHOICE.on = 0; bgChoice(); } if (BG_CHOICE.on && zoneId !== 'c1throne') BG_CHOICE.on = 0; } catch (_) { } }, 800);
// the gem lying by Bartol until the choice
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); const L = BG_CHOICE.lie; if (!L || zoneId !== 'c1throne') return;
    const tt = time - L.t0, gone = L.pure ? Math.min(1, (time - L.pure) / .8) : L.keep ? Math.min(1, (time - L.keep) / .6) : 0; if (gone >= 1) return;
    const sx = isoX(L.x, L.y), sy = isoY(L.x, L.y) - 8 - (L.keep ? gone * 40 : 0), pul = .7 + .3 * Math.sin(tt * 4), r = 22 * pul * (1 - gone * .6);
    c.save(); c.globalAlpha = 1 - gone; c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(sx, sy, 0, sx, sy, r);
    const col = L.pure ? '230,255,235' : '70,230,120'; gr.addColorStop(0, `rgba(${col},.9)`); gr.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); c.globalCompositeOperation = 'source-over';
    if (typeof tgGem === 'function' && tgGem(c, sx, sy, 26, 1 - gone, Math.sin(tt * 1.3) * .2)) { c.restore(); return; }
    c.translate(sx, sy); c.rotate(tt * .4); c.fillStyle = L.pure ? '#e8fff0' : '#3fdc7a'; c.strokeStyle = '#d9ffe4'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, -6); c.lineTo(4, 0); c.lineTo(0, 6); c.lineTo(-4, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }; }
// 2026-12-25 장면이 도는 동안: 자막과 겹치던 아래 단추·창을 숨기고, 어두운 곳의 빛은 주인공이 아니라 화면이 보는 곳을 비춘다
{ const e = document.createElement('style'); e.textContent = 'body.csOn #dock,body.csOn #joy,body.csOn #atkBtn,body.csOn #mapWin,body.csOn #questWin,body.csOn #gemBar,body.csOn #log,body.csOn #rsx,body.csOn #chatTick{opacity:0!important;pointer-events:none!important;transition:opacity .25s}'; document.head.appendChild(e); }
{ const D0 = drawDarkness; drawDarkness = function () { if (!CS.on || !(CS.cam || CS.follow)) return D0.apply(this, arguments);
    const g = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .4, VW / 2, VH / 2, Math.max(VW, VH) * .72); g.addColorStop(0, 'rgba(8,5,4,0)'); g.addColorStop(1, 'rgba(8,5,4,.72)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }; }
