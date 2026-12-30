/* ===== 7장 보스 셋의 새 몸 (2026-12-25 규디 요청 "4단계") =====
   군단의 횃불잡이(tb7): 달군 숯이 든 철퇴. 어깨에 메고 걷다가 두 손으로 내려찍고 휩쓴다. 숯에서 불꽃이 계속 오른다
   이름 잊은 가디언(lg7): 금 간 옛 대검. 비껴 올려 베기와 한 바퀴 베기, 이름을 부를 때는 검을 땅에 박고 엎드린다
   어둠의 소환체(ds7): 의식의 자국에서 솟은 바위와 그림자. 두 주먹 내려찍기와 할퀴기, 포효 */
const C7Q_MAN = __C7QMAN__, C7Q = {
  torchm: { spr: 'tb7', scale: 1.16, h: 172, r: 1.05, range: 2.5, deadT: 3.4, glow: '255,110,30', gr: ['die', 5, 6], fire: 1 },
  lostg: { spr: 'lg7', scale: 1.17, h: 178, r: 1.05, range: 2.6, deadT: 3.4, glow: '120,170,255', gr: ['cast', 7, 8] },
  c7sum: { spr: 'ds7', scale: 1.15, h: 186, r: 1.2, range: 2.6, deadT: 3.4, glow: '120,60,240', gr: ['die', 3, 4], rise: 1.6 } };
setTimeout(() => { Object.assign(A8_MAN, C7Q_MAN); for (const k in C7Q_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
for (const id in C7Q) if (MT[id]) { const { spr, scale, h, r, range, deadT } = C7Q[id]; Object.assign(MT[id], { spr, scale, h, r, range, deadT, tint: null, tintA: 0, aura: null }); }
function c7qPick(m, k, q) {   // 지금 어떤 동작의 몇째 장면인가
  const B = m.bp, at = m.actT ?? 99, M = a => C7Q_MAN[k + '_' + a + '_S'], n = a => M(a).n, dur = a => M(a).n * M(a).ms / 1000;
  if (!m.alive) return ['die', Math.min(n('die') - .01, m.dead / 1.95 * n('die'))];
  const tired = m._rbTired > time || (B && B.st === 'groggy');
  if (tired) { m._tr0 = m._tr0 || time; const [a, f0, f1] = q.gr, u = Math.min(1, (time - m._tr0) / .5); return [a, u < 1 ? f0 * u : f0 + (Math.sin(time * 1.7) > .1 ? f1 - f0 : 0)]; } m._tr0 = 0;
  if (m._pBusy) { m._cst = m._cst || time; m._cste = 0; const u = time - m._cst; return ['cast', Math.min(8, u / .8 * 8)]; }
  if (m._cst) { m._cste = m._cste || time; const u = time - m._cste; if (u < .5) return ['cast', 9 + u / .5 * 2.9]; m._cst = m._cste = 0; }
  if (at < (m._skLast ?? 99) - .05) m._skAlt = !m._skAlt; m._skLast = at; const a = m._skAlt ? 'atk2' : 'atk'; if (at < dur(a)) return [a, at / dur(a) * n(a)];
  if (m.mv > 0) return ['move', time * 1000 / M('move').ms];
  return ['cast', 0]; }
function c7qDraw(c, m, x, y, fl) {
  const q = C7Q[m.type], k = 'mon_' + q.spr; if (!A8[k + '_move_SE']) { a8Want(k + '_'); a8Kick(k + '_'); shadow(c, x, y, 34); return; }
  const vx = m.sdx ?? m.face ?? 1, vy = m.sdy ?? .5; if ((m.alive || m.skx == null) && Math.abs(vx) + Math.abs(vy) > .02) { m.skx = vx; m.sky = vy; }
  const sdx = m.skx ?? 1, sdy = m.sky ?? .5, dead = m.alive ? 0 : m.dead, fade = dead > 2.6 ? Math.max(0, 1 - (dead - 2.6) / .7) : 1, ga = c.globalAlpha, h = m.def.h, S = m.def.scale, born = q.rise && m._born ? Math.min(1, (time - m._born) / q.rise) : 1;
  c.globalAlpha = ga * fade; shadow(c, x, y, m.def.r * 34 * born); if (born <= .02) { c.globalAlpha = ga; return true; }
  if (q.rise) { c.save(); c.globalAlpha = ga * fade * .75; for (let i = 0; i < 6; i++) { const f = (time * .32 + i * .167) % 1, a = i * 2.4 + (m.seed || 0), R = m.def.r * 38; c7gGlow(c, x + Math.cos(a) * R * (.5 + f * .5), y + Math.sin(a) * R * .45 - f * h * .28, 14 + f * 26, '10,6,18', .48 * Math.sin(f * Math.PI)); } c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * fade * (m.alive ? 1 : .5); c7gGlow(c, x, y - h * .5, h * .5, q.glow, .13 + .04 * Math.sin(time * 2.6)); c.restore();
  let [act, f] = c7qPick(m, k, q); if (!A8[`${k}_${act}_S`] && !A8[`${k}_${act}_SE`]) { a8Want(k + '_' + act + '_'); act = 'move'; f = 0; }
  c.save(); c.globalAlpha = ga * fade * Math.min(1, born * 1.5); if (born < 1) { c.beginPath(); c.rect(x - 400, y - 700, 800, 712); c.clip(); c.translate(0, (1 - born) * (1 - born) * h * .95); }
  drawA8(c, k, act, f, x, y, sdx, sdy, { scale: S, tints: fl && m.alive && c7gFlash(m) ? [[HIT_TINT[0], .2]] : null }); c.restore();
  if (q.fire) c7qFire(c, m, k, act, f, x, y, sdx, sdy, S, ga * fade * (m.alive ? 1 : Math.max(0, 1 - dead / 2)));
  c.globalAlpha = ga; return true; }
// 철퇴 숯불: 그림을 만들 때 적어 둔 철퇴 머리 자리에서 불꽃이 피어오른다. 휘두르면 지나온 자리에 불티가 남는다
function c7qFire(c, m, k, act, f, x, y, sdx, sdy, S, al) {
  const pd = pickDir(k, act, sdx, sdy); if (!pd || al <= .02) return; const M = C7Q_MAN[`${k}_${act}_${pd[0]}`]; if (!M || !M.tp) return; const i = ((Math.floor(f) % M.n) + M.n) % M.n, s = S / 2 * M.ds, X = x + M.tp[i][0] * s * (pd[1] ? -1 : 1), Y = y + M.tp[i][1] * s, F = m._fr = m._fr || [];
  if (time < (m._frT || 0) - 1) { F.length = 0; m._frT = 0; m._fl = null; }
  // 크게 휘두른 순간에는 지나온 길을 따라 불꽃 꼬리를 촘촘히 남긴다 (띄엄띄엄 떠 있는 불덩이가 되지 않게)
  const L = m._fl, dx = L ? X - x - L[0] : 0, dy = L ? Y - y - L[1] : 0, D = Math.hypot(dx, dy); if (L && D > 22 && D < 420 && time - L[2] < .2) { for (const p of F) p.k = Math.min(p.k, time - p.t + .13); const N = Math.min(16, Math.ceil(D / 13)); for (let n = 1; n < N; n++) { const u = n / N; F.push({ x: L[0] + dx * u, y: L[1] + dy * u, t: time - .30 * (1 - u), s: 6 + 9 * u, vx: 0, k: .42 }); } }
  if (!L || D > 1 || time - L[2] > .05) m._fl = [X - x, Y - y, time];
  if (time - (m._frT || 0) > .03) { m._frT = time; F.push({ x: X - x + (rnd() - .5) * 16, y: Y - y + (rnd() - .5) * 12, t: time, s: 8 + rnd() * 9, vx: (rnd() - .5) * 14, k: D > 22 ? .4 : .66 }); } while (F.length > 60) F.shift();
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = al; c7gGlow(c, X, Y, 46 + 5 * Math.sin(time * 17), '255,96,20', .42);
  for (let n = 0; n < 5; n++) { const u = (time * 1.9 + n * .2) % 1, w = Math.sin(time * 9 + n * 2.1) * 6; c7gGlow(c, X + w * (1 - u) + Math.sin(n * 3.7) * 7, Y - 4 - u * 40, 17 * (1 - u * .62), u < .3 ? '255,206,110' : u < .65 ? '255,120,30' : '170,44,12', .66 * (1 - u)); }
  for (const p of F) { const u = (time - p.t) / p.k; if (u >= 1 || u < 0) continue; const r = p.s * (1 - u * .55); c7gGlow(c, x + p.x + p.vx * u, y + p.y - u * 34, r * 1.5, u < .35 ? '255,196,90' : u < .7 ? '255,110,28' : '150,34,10', Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u) * .58); }
  c.restore(); }
{ const D0 = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) { if (m && C7Q[m.type]) return c7qDraw(c, m, x, y, fl); return D0.apply(this, arguments); }; }
{ const s0 = spawnMonster; spawnMonster = function (type) { const m = s0.apply(this, arguments); if (m && C7Q[type]) { a8Want('mon_' + C7Q[type].spr + '_'); if (C7Q[type].rise) { m._born = time; m.stun = Math.max(m.stun || 0, 1.6); for (let i = 0; i < 6; i++) later(i * .2, () => c7Smoke(m.x, m.y, 4, 18)); } } return m; }; }
