/* ===== 2026-12-26 3장 마차 임무 두 가지 (이야기 단계 t:'cart') =====
   hold · 지키기: 대상의 우물에 숨은 아인샘의 마지막 마차를 네 번의 습격에서 지킨다 (제9단계)
   send · 보내기: 라칸이 쓰러진 뒤 빵과 씨앗을 실은 마차를 협곡 서쪽 끝까지 데려간다. 곁에 있어야 가고, 습격을 받으면 멈춘다 (제12단계)
   마차는 동료(allies)로 넣어 적이 스스로 노리고 때리게 한다. 부서지면 마지막 고비부터 다시. 마차 그림은 직접 만든 3D(cart3) · 끄는 짐승은 5장 산양소 */
const CT_MAN = __CTMAN__;
setTimeout(() => { Object.assign(A8_MAN, CT_MAN); for (const k in CT_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
Object.assign(ALLY, { cartw: { name: '아인샘의 마차', fixed: 1, solid: 1, r: 1.1, h: 150, range: 0, cd: 1e9, mult: 0, kind: 'none', color: '#d9c9a6' }, cartx: { name: '산양소', fixed: 1, range: 0, cd: 1e9, mult: 0, kind: 'none', color: '#d9c9a6' } });
const CT_FR = __CTFR__, CT_OXM = { def: { spr: 'qyk', h: 78 }, seed: .4, stun: 0 };   // 앞 끌채·멍에 그림 [기준 x, y, 너비, 높이, 그림]
const CT = { st: 0, key: '', gen: -1, a: null, ox: null, mobs: [], wave: 0, t: 0, ck: null }, CT_U = 73 / 45.25, CT_WHO = '마부 요람';
const CT_MODE = {
  hold: { n: 4, types: [['c3hyena', 'c3knife'], ['c3knife', 'c3xbow'], ['c3axe', 'c3hyena', 'c3xbow'], ['c3axe', 'c3knife', 'c3xbow']], lv: 26, cnt: [5, 6, 7, 8], gold: 1800, xp: 4200,
    ask: ['<p>쉿… 칼을 거두시오. 나는 도적이 아니오. 아인샘에서 온 마부 요람이오.</p><p>마차 두 대가 부서지고 이 한 대만 우물가로 숨었소. 이 안에는 온 마을이 모은 <b>씨앗 살 은전</b>이 들었소. 이걸 잃으면 아인샘은 내년에도 굶소.</p><p>…들리오? 저 발소리. 놈들이 냄새를 맡았소.</p>', '마차를 지키겠습니다'],
    end: ['<p>살았소… 정말 살았소! 바퀴도, 은전도 그대로요.</p><p>나는 카르세드로 가서 빵과 씨앗을 구하겠소. 길이 막혀 언제 돌아갈지는 모르지만, 빈손으로는 돌아가지 않을 거요. 도시에서 다시 봅시다, 가디언.</p>', '조심히 가세요'], msg: '마지막 마차를 지켜 냈습니다' },
  send: { n: 3, types: [['c3hyena', 'c3knife'], ['c3knife', 'c3xbow', 'c3axe'], ['c3axe', 'c3knife', 'c3xbow', 'c3hyena']], lv: 34, cnt: [6, 7, 9], at: [.16, .44, .74], gold: 2800, xp: 7800,
    ask: ['<p>가디언! 창고 문을 연 상인들이 빵과 씨앗을 실어 주었소. 값도 받지 않고 말이오. 이 도시에서 그런 일은 처음 보오.</p><p>이제 협곡만 지나면 소금 호수, 그 너머가 아인샘이오. 그런데 두목을 잃은 도적들이 아직 길목에 남아 있소.</p><p><b>서쪽 끝까지만</b> 곁에 있어 주시오.</p>', '마차를 보내 드리겠습니다'],
    end: ['<p>소금 호수가 보이오! 여기부터는 혼자 갈 수 있소.</p><p>올 때는 은전 자루를 끌어안고 한숨도 못 잤는데, 빵을 싣고 가는 길은 이상하게 가볍구려. 쥐고 있을 때보다 나누러 갈 때가 더 든든하오.</p><p>고맙소, 가디언. 아인샘 아이들이 오늘 밤엔 배불리 잘 거요.</p>', '아인샘에 안부를 전해 주세요'], msg: '빵과 씨앗을 실은 마차가 아인샘으로 떠났습니다' }
};
let CT_CUR = null;   // 지금 움직이는 적: 마차를 노리는 적에게만 마차가 '도발'로 보인다
{ const u0 = updMonster; updMonster = function (m) { CT_CUR = m; try { return u0.apply(this, arguments); } finally { CT_CUR = null; } }; }
const ctStep = () => { const s = storyCur(); return s && s.t === 'cart' && s.zone === zoneId ? s : null; };
const ctWide = (x, y, r) => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; if (!canStand(x + Math.cos(a) * r, y + Math.sin(a) * r, false)) return false; } return canStand(x, y, false); };
function ctSpot(x, y) { for (const r of [2.4, 1.7, 1.1]) for (let d = 0; d < 16; d += 1) for (let k = 0; k < (d ? 14 : 1); k++) { const a = k / 14 * TAU, X = Math.floor(x + Math.cos(a) * d) + .5, Y = Math.floor(y + Math.sin(a) * d) + .5; if (ctWide(X, Y, r)) return [X, Y]; } const o = nearestOpen(x, y, false); return o ? [o[0] + .5, o[1] + .5] : [x, y]; }
// 화면의 여덟 방향으로 맞춘 진행 방향(바닥 좌표)
function ctHead(dx, dy) { const sx = dx - dy, sy = dx + dy, a = Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * Math.PI / 4, X = Math.cos(a), Y = Math.sin(a); return { ux: (X + Y) / 2 * Math.SQRT2, uy: (Y - X) / 2 * Math.SQRT2, sdx: X, sdy: Y * .5 }; }
function ctSetup(s) {
  const M = CT_MODE[s.mode], key = Q.sq.s + ':' + Q.sq.i; if (CT.key !== key) CT.ck = null;
  Object.assign(CT, { key, gen: C1X.gen, st: 0, mode: s.mode, M, mobs: [], wave: CT.ck ? CT.ck.wave : 0, t: 0, cool: 0, far: 0, scaled: 0, mv: 0 });
  let [x, y] = ctSpot(s.x, s.y); CT.path = null; CT.pi = 0;
  if (s.mode === 'send') { const [tx, ty] = ctSpot(s.tx, s.ty), raw = findPath(x, y, tx, ty, false) || [{ x: tx, y: ty }], P0 = [{ x, y }]; let i = 0;   // 길을 곧게 편다
    while (i < raw.length) { const c = P0[P0.length - 1]; let j = Math.min(raw.length - 1, i + 14); while (j > i && !los(c.x, c.y, raw[j].x, raw[j].y, false)) j--; P0.push({ x: raw[j].x, y: raw[j].y }); i = j + 1; }
    CT.path = P0; CT.len = [0]; for (let k = 1; k < P0.length; k++) CT.len.push(CT.len[k - 1] + dxy(P0[k - 1].x, P0[k - 1].y, P0[k].x, P0[k].y)); CT.pi = 1; CT.d = 0;
    if (CT.ck && CT.ck.d) { CT.d = CT.ck.d; [x, y] = ctAt(CT.d); } }
  const nx = CT.path && CT.path[CT.pi] ? CT.path[CT.pi] : { x: x + 1, y: y + .2 }; CT.h = ctHead(nx.x - x, nx.y - y);
  ctPut(x, y); for (const m of monsters) if (m.alive && !m.def.boss && !m.tamed && (dxy(m.x, m.y, x, y) < 10 || (CT.path && CT.path.some((q, k) => k && ctSeg(m, CT.path[k - 1], q) < 6.5)))) m.alive = false; monsters = monsters.filter(m => m.alive || m.def.boss);   // 말을 걸 자리는 비워 둔다
}
function ctAt(d) { const L = CT.len, T = CT.path; let k = 1; while (k < T.length - 1 && L[k] < d) k++; const f = clamp((d - L[k - 1]) / Math.max(.001, L[k] - L[k - 1]), 0, 1); CT.pi = k; return [T[k - 1].x + (T[k].x - T[k - 1].x) * f, T[k - 1].y + (T[k].y - T[k - 1].y) * f]; }
const ctSeg = (m, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, f = clamp(((m.x - a.x) * dx + (m.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(m.x - a.x - dx * f, m.y - a.y - dy * f); };
function ctPut(x, y) { const hp = CT.a && !CT.a.dead && CT.a.maxhp > 1 && CT.scaled ? CT.a.hp : null, mx = CT.scaled ? CT.a.maxhp : 9999;
  allies = allies.filter(a => a.kind !== 'cartw' && a.kind !== 'cartx');
  CT.a = addAlly('cartw', x, y, { t: 1e12, cd: 1e12, maxhp: mx, hp: hp || mx }); CT.ox = addAlly('cartx', x, y, { t: 1e12, cd: 1e12 });
  Object.defineProperty(CT.a, 'taunt', { get: () => CT_CUR && CT_CUR._ct ? 1e15 : 0, set() { } }); Object.defineProperty(CT.a, 'solid', { get: () => CT.st === 1 && (!CT_CUR || !!CT_CUR._ctw), set() { } });   // 습격한 적만 마차를 때린다
  ctOx(); }
function ctOx() { a8Want('mon_qyk_'); const a = CT.a, o = CT.ox, h = CT.h; o.x = a.x + h.ux * 2.02 * CT_U; o.y = a.y + h.uy * 2.02 * CT_U; for (const q of [a, o]) { q.sdx = h.sdx; q.sdy = h.sdy; } }
const ctLeave = () => { for (const m of CT.mobs) if (m.alive) m.alive = false; CT.mobs = []; allies = allies.filter(a => a.kind !== 'cartw' && a.kind !== 'cartx'); CT.a = CT.ox = null; CT.st = 0; CT.gen = -1; };
function ctWave() {
  const M = CT.M, k = CT.wave++, T = M.types[k], a = CT.a; floater(a.x, a.y, `습격 ${CT.wave} / ${M.n} · 마차를 지켜라!`, '#ffb090', 18, 170); toast(`습격 ${CT.wave} / ${M.n} · 마차로 몰려옵니다`, 'red'); shake(4); try { sfx('boom'); } catch (_) { }
  const A0 = rnd() * TAU; let n = 0;
  for (let i = 0; i < M.cnt[k]; i++) for (let q = 0; q < 26; q++) { const an = A0 + (i % 2 ? Math.PI * .8 : 0) + (rnd() - .5) * (1.2 + q * .15), r = 6.5 + rnd() * 3.5, x = a.x + Math.cos(an) * r, y = a.y + Math.sin(an) * r; if (!canStand(x, y, true)) continue;
    const boss = CT.wave === M.n && i === 0, m = spawnMonster(T[i % T.length], x, y, M.lv + (boss ? 3 : 0)); if (!m) break; m.aggro = true; m._ct = i % 5 < 3 ? 1 : 0; m._ctw = 1; if (boss) { m.maxhp = Math.round(m.maxhp * 3); m.hp = m.maxhp; }
    if (!CT.scaled) { CT.scaled = 1; a.maxhp = a.hp = Math.round((m.dmg || 40) * 82); }
    CT.mobs.push(m); n++; try { fx('fx_dust', x, y, { z: 4, size: 90 }); } catch (_) { } break; }
  return n;
}
function ctFail() { const M = CT.M; for (const m of CT.mobs) m.alive = false; toast('마차가 부서졌습니다 · 고친 뒤 다시 지켜 주세요', 'red'); shake(8);
  const k = CT.mode === 'send' ? CT.ck : null; CT.scaled = 0; CT.mobs = []; CT.wave = k ? k.wave : 0; const a = CT.a; let x = a.x, y = a.y; if (CT.mode === 'send') { CT.d = k ? k.d : 0; [x, y] = ctAt(CT.d); } CT.a = null; ctPut(x, y); CT.st = 0; CT.cool = time + 3.5; CT.again = 1; }
function ctDone() { const s = ctStep(), M = CT.M; CT.st = 3; CT.roll = 0; Q.c3cart = CT.mode === 'send' ? 2 : 1; CT.ck = null; P.gold += M.gold; gainXp(M.xp); P.pots.hp += 2; P.pots.mp += 2; try { sfx('chime'); fx('fx_holy', CT.a.x, CT.a.y, { z: 30, size: 200 }); } catch (_) { }
  try { c1xChest(P.x + .8, P.y + .6, { lv: M.lv + 1, name: '마부 요람의 감사 상자' }); } catch (_) { }
  logMsg(`[마차] ${M.msg} · 금화 ${M.gold} · 경험치 ${M.xp}`, 'gold'); toast(M.msg, 'gold');
  DLG_MODE = 'npc'; showDialog(CT_WHO, ZONE.name || '무역로 협곡', M.end[0], [{ label: M.end[1], fn: () => { closeDialog(); if (s && storyCur() === s) storyAdvance(); } }]); }
function ctTick(dt) {
  if (!P || !Q || !started) return;
  if (!Q.ctv) { Q.ctv = 1; if (Q.sq && ((Q.stage === 9 && Q.sq.i >= 4) || (Q.stage === 12 && Q.sq.i >= 2))) { Q.sq.i++; $('quest').dataset.sig = ''; } }   // 이미 그 뒤까지 간 저장은 자리를 하나 민다
  const s = ctStep();
  if (CT.st === 3) { const a = CT.a; if (!a || CT.gen !== C1X.gen) { ctLeave(); return; }   // 떠나는 마차
    if (paused()) return; CT.roll += dt; const v = 1.9 * dt; a.x += CT.h.ux * v; a.y += CT.h.uy * v; CT.mv = 1; ctOx(); a.alpha = clamp((9 - CT.roll) / 2, 0, 1); CT.ox.alpha = a.alpha; if (CT.roll > 9) ctLeave(); return; }
  if (!s) { if (CT.a) ctLeave(); return; }
  if (!CT.a || CT.gen !== C1X.gen || CT.key !== Q.sq.s + ':' + Q.sq.i) ctSetup(s);
  const a = CT.a; if (a.dead) { ctFail(); return; }
  if (!allies.includes(a)) { allies.push(a); allies.push(CT.ox); }
  CT.mv = 0; if (!P.alive || paused()) return; const dm = dxy(P.x, P.y, a.x, a.y);
  if (!CT.st) { if (dm < 3.6 && time > (CT.cool || 0) && $('dialog').hidden) { CT.cool = time + 5; P.moveTo = null; P.path = null; DLG_MODE = 'npc';
      showDialog(CT_WHO, ZONE.name || '무역로 협곡', CT.again ? '<p>바퀴는 고쳤소. 짐도 무사하오. 한 번 더 부탁하오, 가디언.</p>' : CT.M.ask[0], [{ label: CT.M.ask[1], fn: () => { closeDialog(); CT.st = 1; CT.t = 1.6; CT.again = 0; toast(CT.mode === 'hold' ? '습격을 네 번 막아 마차를 지키세요' : '마차 곁에서 함께 서쪽 끝까지 가세요', 'gold'); } }]); } return; }
  if (!(CT.clr > time)) { CT.clr = time + .8; for (const m of monsters) if (m.alive && !m._ctw && !m.tamed && !m.def.boss && !m.aggro) { const d = dxy(m.x, m.y, a.x, a.y), e = dxy(m.x, m.y, P.x, P.y); if (d < 19 && d > 11.5 && e > 11.5) m.alive = false; } }   // 길 앞의 떠돌이 무리는 화면 밖에서 비켜 둔다
  const n0 = CT.mobs.length; CT.mobs = CT.mobs.filter(m => m.alive); for (const m of CT.mobs) { m.hx = a.x; m.hy = a.y; if (dxy(m.x, m.y, P.x, P.y) < 12.5) m.aggro = true; }
  if (n0 && !CT.mobs.length) { a.hp = Math.min(a.maxhp, a.hp + a.maxhp * .22); CT.t = 2.6; floater(a.x, a.y, '습격을 막았다!', '#c8f0a0', 17, 160); if (CT.mode === 'send') CT.ck = { wave: CT.wave, d: CT.d }; }
  if (CT.mobs.length) return;
  if (CT.t > 0) { CT.t -= dt; return; }
  if (CT.mode === 'hold') { if (CT.wave >= CT.M.n) ctDone(); else ctWave(); return; }
  if (dm > 8) { if (time > CT.far) { CT.far = time + 3.2; floater(a.x, a.y, '가까이 와야 떠날 수 있소!', '#ffe0a0', 15, 165); } return; }
  const L = CT.len[CT.len.length - 1]; CT.d = Math.min(L, CT.d + 2.15 * dt); const [x, y] = ctAt(CT.d), h = ctHead(CT.path[CT.pi].x - CT.path[CT.pi - 1].x, CT.path[CT.pi].y - CT.path[CT.pi - 1].y); a.x = x; a.y = y; CT.h = h; CT.mv = 1; ctOx();
  if ((CT.dust = (CT.dust || 0) - dt) < 0) { CT.dust = .22; try { mgPuff({ x: a.x - h.ux * 1.2 + (rnd() - .5) * .8, y: a.y - h.uy * 1.2 + (rnd() - .5) * .8, z: 3, vx: 0, vy: 0, vz: 7, size: 12, grow: 1.8, life: .8, a: .22, col: '190,140,90' }); } catch (_) { } }
  if (CT.wave < CT.M.n && CT.d / L > CT.M.at[CT.wave]) ctWave(); else if (CT.d >= L && CT.wave >= CT.M.n) ctDone();
}
{ const u0 = update; update = function (dt) { const r = u0.apply(this, arguments); try { ctTick(dt); } catch (e) { console.error(e); } return r; }; }
/* 그리기 */
{ const d0 = drawAlly; drawAlly = function (c, a) {
    if (a.kind !== 'cartw' && a.kind !== 'cartx') return d0.apply(this, arguments);
    const X = isoX(a.x, a.y), Y = isoY(a.x, a.y), h = CT.h; if (!h) return; c.save(); if (a.alpha != null) c.globalAlpha *= a.alpha;
    const poly = (l0, l1, w) => { c.beginPath(); for (const [l, q] of [[l0, -w], [l1, -w], [l1, w], [l0, w]]) { const x = a.x + (h.ux * l - h.uy * q) * CT_U, y = a.y + (h.uy * l + h.ux * q) * CT_U; c.lineTo(isoX(x, y), isoY(x, y)); } c.closePath(); c.fill(); };
    if (CT.mv) CT.mvT = time; const go = time - (CT.mvT ?? -9) < .14, bob = go ? Math.sin(time * 9) * .8 : 0;
    const soft = (l0, l1, w, al) => { c.save(); c.translate(X, Y); c.transform((h.ux - h.uy) * HW * CT_U, (h.ux + h.uy) * HH * CT_U, -(h.uy + h.ux) * HW * CT_U, (h.ux - h.uy) * HH * CT_U, 0, 0); c.translate((l0 + l1) / 2, 0); c.scale((l1 - l0) / 2, w); opSoft(c, '0,0,0', .72, .62, 0, 0, 1, 1, al); c.restore(); };
    if (a.kind === 'cartx') { const dg = Math.abs(a.sdy) < .05 ? 0 : Math.abs(a.sdx) < .05 ? 2 : 1; soft(-.92, .86, .46, .5);   // 소: 네 발이 끌채 사이 땅에 닿게 (그림의 기준점이 가장 아래 발끝이라 방향마다 그만큼 내린다)
      const K = 'mon_qyk', OZ = QD.qyk, z2 = 2.35; a8Want(K + '_'); if (go) { const ds = CT.oxp ? Math.min(.6, dxy(a.x, a.y, CT.oxp[0], CT.oxp[1])) : 0; CT.oxf = (CT.oxf || 0) + ds / (OZ[0] * z2) * 11.5; if (A8[K + '_walk_S']) drawA8(c, K, 'walk', CT.oxf, X, Y + bob * .3, a.sdx, a.sdy, { scale: z2 }); } else if (A8[K + '_atk_S']) mlIdle(c, CT_OXM, K, X, Y, a.sdx, a.sdy, { scale: z2 }); CT.oxp = [a.x, a.y];
      // 앞쪽 끌채와 멍에를 소 위에 얹는다
      if (CT.a) { const k = (a.sdy < -.05 ? 'N' : a.sdy > .05 ? 'S' : '') + (Math.abs(a.sdx) > .05 ? 'E' : ''), F = CT_FR[k], im = F && (F.im || (F.im = Object.assign(new Image(), { src: F[4] }))); if (im && im.complete && im.naturalWidth) { const z = .6667; c.save(); c.translate(isoX(CT.a.x, CT.a.y), isoY(CT.a.x, CT.a.y) + bob); if (a.sdx < -.05) c.scale(-1, 1); c.drawImage(im, -F[0] * z, -F[1] * z, F[2] * z, F[3] * z); c.restore(); } }
      c.restore(); return; }
    soft(-1.75, 1.6, 1.16, .58);
    const f = go ? time * 1000 / 90 : 0;
    if (!drawA8(c, 'cartw', 'move', f, X, Y + bob, a.sdx, a.sdy, { scale: 2, tints: a.flash > 0 ? [['#ff9a7a', .13]] : null })) { c.fillStyle = '#8a6440'; c.fillRect(X - 50, Y - 60, 100, 50); }
    // 마부: 앞자리에 앉은 윗몸만 (뒷모습 방향에서는 포장에 가려진다)
    if (CT.st && a.sdy >= -.01) { const px = a.x + h.ux * 1.3 * CT_U, py = a.y + h.uy * 1.3 * CT_U, sx = isoX(px, py), sy = isoY(px, py) - 1.03 * 63 + bob; c.save(); c.beginPath(); c.rect(sx - 60, sy - 90, 120, 90); c.clip(); try { drawA8(c, 'npc_c2ethan', 'idle', time * 1000 / 170, sx, sy + 40, a.sdx < 0 ? -1 : 1, .5, { scale: 1.12 }); } catch (_) { } c.restore(); }
    else if (!CT.st) { const px = a.x + h.uy * 2.1 + h.ux * .9, py = a.y - h.ux * 2.1 + h.uy * .9, px2 = a.x - h.uy * 2.1 + h.ux * .9, py2 = a.y + h.ux * 2.1 + h.uy * .9, F = px + py > px2 + py2; try { drawNpc(c, { x: F ? px : px2, y: F ? py : py2, spr: 'npc_c2ethan', name: CT_WHO, fx: -1 }); } catch (_) { } }
    c.restore();
    if (CT.st === 1) { const w = 92, y = Y - 158, k = clamp(a.hp / a.maxhp, 0, 1); c.fillStyle = 'rgba(0,0,0,.62)'; c.fillRect(X - w / 2 - 2, y - 2, w + 4, 9); c.fillStyle = k > .5 ? '#8ad07a' : k > .25 ? '#e0b04a' : '#e0664a'; c.fillRect(X - w / 2, y, w * k, 5); c.font = '600 12px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText('아인샘의 마차', X, y - 7); c.fillStyle = '#f3e2b8'; c.fillText('아인샘의 마차', X, y - 7); }
    else if (!CT.st) marker(c, X, Y - 160, '!');
  }; }
/* 임무 창 · 방향 화살표 */
{ const sq = storyQuest; storyQuest = function () { const s = storyCur(); if (!s || s.t !== 'cart') return sq.apply(this, arguments);
    if (zoneId !== s.zone || CT.st !== 1 || !CT.a) return [s.title, s.hint]; const hp = Math.round(clamp(CT.a.hp / CT.a.maxhp, 0, 1) * 100), g = CT.mode === 'send' ? ` · 길 ${Math.round(CT.d / CT.len[CT.len.length - 1] * 100)}%` : '';
    return [s.title, `습격 ${CT.wave} / ${CT.M.n}${g} · 마차 ${hp}%`]; }; }
setInterval(() => { try { if (CT.st === 1) $('quest').dataset.sig = ''; } catch (_) { } }, 700);
{ const qt = qaTarget; qaTarget = function () { const s = storyCur(); if (!s || s.t !== 'cart' || !P || !P.alive) return qt.apply(this, arguments);
    if (s.zone !== zoneId) { const p = qaZoneRoute(s.zone); return p ? [p.ax ?? p.x, p.ay ?? p.y] : null; } if (!CT.a) return null; let b = null, bd = 1e9; for (const m of CT.mobs) if (m.alive) { const d = dxy(P.x, P.y, m.x, m.y); if (d < bd) { bd = d; b = m; } } return b ? [b.x, b.y] : [CT.a.x, CT.a.y]; }; }
