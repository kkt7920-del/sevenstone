/* ===== 7장 끝 보스 새 몸 (2026-12-25 규디 요청) =====
   인트로에서 안개 속에 서 있던 일곱 가디언의 그림자. 가시 두른 후광과 빛나는 눈, 가슴에는 일곱 빈자리.
   1·2단계는 g7a(그림자 기사), 3단계에 웅크려 앉았다가 몸이 터지며 g7b(가슴이 갈라진 거구)로 솟아오른다 */
const C7G_MAN = __C7GMAN__, C7G = { a: { scale: 1.06, h: 192, r: 1.2, range: 2.7 }, b: { scale: 1.16, h: 246, r: 1.5, range: 3.1 }, MORPH: 3.3, SWAP: 1.25 };
setTimeout(() => { Object.assign(A8_MAN, C7G_MAN); for (const k in C7G_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
Object.assign(MT.c7great, { spr: 'g7a', tint: null, tintA: 0, aura: null, deadT: 3.4 }, C7G.a);
const c7gGlow = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
function c7gPick(m, k) {   // 지금 어떤 동작의 몇째 장면인가
  const b = m._form === 'b', at = m.actT ?? 99, B = m.bp, n = a => (C7G_MAN[k + '_' + a + '_S'] || {}).n || 1, dur = a => { const M = C7G_MAN[k + '_' + a + '_S']; return M.n * M.ms / 1000; };
  if (!m.alive) return b ? ['die', Math.min(n('die') - 1, m.dead / 2.5 * n('die'))] : ['morph', Math.min(n('morph') - 1, m.dead / 1.1 * n('morph'))];
  const u = m._morph ? time - m._morph : 99;
  if (u < C7G.MORPH) return b ? ['rise', Math.min(n('rise') - 1, Math.max(0, u - C7G.SWAP) / (C7G.MORPH - C7G.SWAP) * n('rise'))] : ['morph', Math.min(n('morph') - 1, u / 1.05 * n('morph'))];
  if (m._pact) { const q = time - m._pact.t0; if (q < dur(m._pact.a)) return [m._pact.a, q / dur(m._pact.a) * n(m._pact.a)]; m._pact = null; }
  if (m._rbTired > time && !(B && B.st === 'groggy')) { m._tr0 = m._tr0 || time; return b ? ['rise', 1 + (Math.sin(time * 1.6) > .2 ? 1 : 0)] : ['morph', Math.min(7, (time - m._tr0) / .7 * 7)]; } m._tr0 = 0;
  if (B && B.st === 'groggy') return b ? ['rise', 1 + (Math.sin(time * 1.6) > .2 ? 1 : 0)] : ['morph', Math.min(7, B.t / .7 * 7)];
  if (m._pBusy) { m._cst = m._cst || time; const q = time - m._cst; return b ? ['rise', Math.min(8, 4 + q / .6 * 4)] : ['cast', Math.min(8, q / .8 * 8)]; }
  if (m._cst) { m._cste = m._cste || time; const q = time - m._cste; if (q < .45) return b ? ['rise', 9 + q / .45 * 2.9] : ['cast', 9 + q / .45 * 2.9]; m._cst = m._cste = 0; }
  if (at < (m._skLast ?? 99) - .05) m._skAlt = !m._skAlt; m._skLast = at; const a = m._skAlt ? 'atk2' : 'atk'; if (at < dur(a)) return [a, at / dur(a) * n(a)];
  if (m.mv > 0) return ['move', time * 1000 / C7G_MAN[k + '_move_S'].ms * (b ? 1 : 1.05)];
  return b ? ['rise', 11] : ['cast', 0]; }
const c7gFlash = m => { if (time - (m._fl0 ?? -9) > .55 || time < m._fl0) m._fl0 = time; return time - m._fl0 < .1; };   // 연달아 맞아도 온몸이 파랗게 머물지 않게
function c7gDraw(c, m, x, y, fl) {
  const b = m._form === 'b', k = 'mon_g7' + (b ? 'b' : 'a'), S = m.def.scale; if (!A8[k + '_move_SE']) { a8Want(k + '_'); a8Kick(k + '_'); shadow(c, x, y, 40); return; }
  const vx = m.sdx ?? m.face ?? 1, vy = m.sdy ?? .5; if ((m.alive || m.skx == null) && Math.abs(vx) + Math.abs(vy) > .02 && !(m._morph && time - m._morph < C7G.MORPH)) { m.skx = vx; m.sky = vy; }
  const sdx = m.skx ?? 1, sdy = m.sky ?? .5, born = Math.min(m._born ? Math.min(1, (time - m._born) / 1.5) : 1, m.alive ? 1 - (m._sunk || 0) : 1), dead = m.alive ? 0 : m.dead, fade = dead > 2.6 ? Math.max(0, 1 - (dead - 2.6) / .7) : 1, ga = c.globalAlpha, h = m.def.h, u = m._morph ? time - m._morph : 99;
  c.globalAlpha = fade; shadow(c, x, y, m.def.r * 34 * born);
  if (born <= .02) { c.globalAlpha = ga; return true; }
  // 발밑에서 올라오는 검은 안개
  c.save(); c.globalAlpha = fade * .8; for (let i = 0; i < 7; i++) { const f = (time * .35 + i * .143) % 1, a = i * 2.4 + m.seed, R = m.def.r * 40, X = x + Math.cos(a) * R * (.5 + f * .5), Y = y + Math.sin(a) * R * .45 - f * h * .3; c7gGlow(c, X, Y, 16 + f * 30, '10,6,18', .5 * Math.sin(f * Math.PI)); } c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade; c7gGlow(c, x, y - h * .5, h * (b ? .62 : .5), '110,60,230', (b ? .3 : .16) + .05 * Math.sin(time * 2.4)); c.restore();
  let [act, f] = c7gPick(m, k); if (!A8[`${k}_${act}_S`] && !A8[`${k}_${act}_SE`]) { a8Want(k + '_' + act + '_'); act = 'move'; f = 0; }
  const o = { scale: S, tints: fl && m.alive && c7gFlash(m) ? [[HIT_TINT[0], .2]] : null }; let sh = 0;
  if (u < C7G.MORPH) { sh = u < C7G.SWAP ? u / C7G.SWAP * 4 : Math.max(0, 1 - (u - C7G.SWAP) / .8) * 6; if (!b) o.scale = S * (1 + .1 * Math.max(0, u - .6) / .65); else { const q = Math.min(1, (u - C7G.SWAP) / .55); o.scale = S * (.74 + .26 * (1 - (1 - q) * (1 - q)) + .05 * Math.sin(q * Math.PI)); } }
  c.save(); if (sh) c.translate((rnd() - .5) * sh, (rnd() - .5) * sh * .5); c.globalAlpha = fade * Math.min(1, born * 1.5);
  if (born < 1) { c.beginPath(); c.rect(x - 400, y - 700, 800, 712); c.clip(); c.translate(0, (1 - born) * (1 - born) * h * .9); }
  drawA8(c, k, act, f, x, y, sdx, sdy, o); c.restore();
  if (!b && u < C7G.SWAP) { c.save(); c.globalCompositeOperation = 'lighter'; const q = u / C7G.SWAP; c7gGlow(c, x, y - 60, 40 + q * 90, '150,90,255', .75 * q * q); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + time * 2, R = (1 - q) * 140 + 12; c7gGlow(c, x + Math.cos(a) * R, y - 70 + Math.sin(a) * R * .5, 13, '205,170,255', .85); } c.restore(); }
  c.globalAlpha = ga; return true; }
{ const D0 = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) { if (m && m.type === 'c7great') return c7gDraw(c, m, x, y, fl); return D0.apply(this, arguments); }; }
{ const s0 = spawnMonster; spawnMonster = function (type, x, y, lvl) { const m = s0.apply(this, arguments); if (m && type === 'c7great') { m.def = Object.assign({}, m.def); m._form = 'a'; m._born = time; m.stun = Math.max(m.stun || 0, 1.5); a8Want('mon_g7a_'); a8Want('mon_g7h_'); for (const k of ['c7acol', 'c7hound']) a8Want('mon_' + MT[k].spr + '_'); for (let i = 0; i < 6; i++) later(i * .2, () => c7Smoke(m.x, m.y, 5, 20)); } return m; }; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    if (!m || m.type !== 'c7great' || !m.alive || !m.bp) return um.apply(this, arguments); const B = m.bp;
    if (B.ph >= 2 && !m._pre7) { m._pre7 = 1; a8Want('mon_g7b_'); }
    if (B.ph === 3 && !m._morph) { m._morph = time; m._c7sw = 0; try { bossSay(m, '이 껍데기로는… 모자라다…', '#c8a8ff'); } catch (_) { } for (let i = 0; i < 9; i++) later(i * .13, () => { if (m.alive) c7Smoke(m.x, m.y, 3, 18); }); }
    if (m._morph) { const u = time - m._morph;
      if (u < C7G.MORPH) { B.st = 'trans'; m.stun = Math.max(m.stun || 0, .25); m._c7t = 1;
        if (u >= C7G.SWAP && !m._c7sw) { m._c7sw = 1; m._form = 'b'; m.def = Object.assign({}, m.def, C7G.b, { spr: 'g7b' }); shake(16); flash(.4, '90,30,170'); try { sfx('boom'); sfx('crack'); } catch (_) { } ring(m.x, m.y, 4.4, 'rgba(150,90,255,.95)', .7, 7); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; c7Smoke(m.x + Math.cos(a) * 1.8, m.y + Math.sin(a) * 1.8, 1, 26); }; later(.75, () => { if (m.alive) { shake(9); try { bossSay(m, '보아라… 일곱이… 처음에 무엇이었는지…', '#c8a8ff'); } catch (_) { } } }); } }
      else if (m._c7t) { m._c7t = 0; if (B.st === 'trans') B.st = 'fight'; } }
    return um.apply(this, arguments); }; }
// 키가 커서 머리가 화면 위로 잘리지 않게: 싸우는 동안 화면을 보스 쪽으로 살짝 옮긴다
{ const r0 = render; render = function () { try {
    const m = monsters.find(q => (q.type === 'c7great' || C7Q[q.type]) && (q.alive || q.dead < 3)), ok = m && P && P.alive && !CS.on && dxy(m.x, m.y, P.x, P.y) < 13;
    if (ok) { const px = (P.x - P.y) * HW, py = (P.x + P.y) * HH - 24, bx = (m.x - m.y) * HW, by = (m.x + m.y) * HH, top = by - m.def.h - 30, cy = (Math.max(py + 30, by) + top) / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)); window.BT_CAM = { tx: cl((px + bx) / 2, px - VW * .2, px + VW * .2), ty: cl(cy, py - VH * .24, py + VH * .06) }; C7G.cam = 1; }
    else if (C7G.cam) { C7G.cam = 0; if (!CS.on) window.BT_CAM = null; } } catch (_) { }
    return r0.apply(this, arguments); }; }
// 대사가 얼굴을 가리지 않게 아래쪽에 띄우고, 부르는 부하는 그림자 개와 어둠의 시종만
{ const b0 = bossSay; bossSay = function (m) { const r = b0.apply(this, arguments); try { const d = bossLineUi(), big = m && m.type === 'c7great'; d.style.top = big ? 'auto' : ''; const D = document.getElementById('dock'), t = D && D.offsetParent !== null ? innerHeight - D.getBoundingClientRect().top : 60; d.style.bottom = big ? Math.max(40, t + 6) + 'px' : ''; } catch (_) { } return r; }; }
