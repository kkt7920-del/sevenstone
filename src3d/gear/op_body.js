/* ===== 메모리 비우기 (2026-12-28) =====
   지나온 지역의 괴물 그림이 끝없이 쌓이던 것을, 지역을 옮길 때 가장 오래 안 쓴 것부터 비운다. 다시 만나면 다시 받아 온다.
   방금까지 보이던 것(45초 안), 데리고 다니는 동료, 이번에 새로 부른 것은 비우지 않는다 */
const OPM = { u: {}, max: 80e6, out: 0 }, opBase = k => (/^mon_[^_]+/.exec(k) || [''])[0];
{ const D0 = drawA8; drawA8 = function (c, base) { if (typeof base === 'string' && base.charCodeAt(0) === 109) OPM.u[opBase(base)] = performance.now(); return D0.apply(this, arguments); }; }
{ const W0 = a8Want; a8Want = function (pre) { const b = opBase(pre); if (b) OPM.u[b] = performance.now(); return W0.apply(this, arguments); }; }
function opFree() { const G = {}, now = performance.now(); let sum = 0;
  for (const k in A8) { const b = opBase(k), i = b && A8[k] && A8[k].img; if (!i || !A8_MAN[k]) continue; const g = G[b] || (G[b] = { b, n: 0, k: [] }), v = (i.width || 0) * (i.height || 0) * 4; g.n += v; g.k.push(k); sum += v; }
  for (const g of Object.values(G).sort((a, b) => (OPM.u[a.b] || 0) - (OPM.u[b.b] || 0))) { if (sum <= OPM.max || now - (OPM.u[g.b] || 0) < 45000) break;
    for (const k of g.k) { delete A8[k]; A8_ST[k] = 0; A8_TRY[k] = 0; if (!A8_LAZY.includes(k)) A8_LAZY.push(k); } for (const p of [...A8_WANT]) if (p.startsWith(g.b + '_')) A8_WANT.delete(p); sum -= g.n; OPM.out++; } }
{ const L0 = loadZone; loadZone = function (id) { try { if (id !== zoneId) opFree(); } catch (_) { } return L0.apply(this, arguments); }; }
/* 지금 있는 지역의 지도 그림은 미리 받아 둔다(지도를 열 때 바로 보이게) */
{ const L1 = loadZone; loadZone = function (id) { const r = L1.apply(this, arguments); setTimeout(() => { try { const th = zoneId === id && WM_THUMB[id]; if (th) wmIm(th); } catch (_) { } }, 2500); return r; }; }
