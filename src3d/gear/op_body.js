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
/* ===== 덜 그리기 (2026-12-29): 보이는 것은 그대로, 헛일만 뺀다 =====
   1) 창(가방·대화·지도)이 열려 게임이 멈춘 동안에는 뒤 화면이 그대로이므로 1초에 12번만 그린다
   2) 첫 화면(영상)이 덮고 있을 때는 뒤의 게임 땅을 그리지 않는다
   3) 120Hz 휴대폰은 1초에 120번 그리느라 뜨거워지고 느려졌다 → 60번으로 고르게. PC는 120번을 못 따라갈 때만 60번으로 맞춘다 */
const OPR = { last: 0, prev: 0, ri: 16, cap: 0, n: 0, slow: 0, skip: 0, draw: 0 };
{ const R0 = render; render = function () { const now = performance.now(); try {
      if (!started) { const m = $('flMain'); if (m && !m.hidden && m.offsetWidth >= innerWidth - 2 && now - OPR.prev < 1000) { OPR.skip++; return; } }
      else if (paused() && !LD.up && !(typeof CS === 'object' && CS && CS.on) && now - OPR.prev < 80) { OPR.skip++; return; } } catch (_) { } OPR.prev = now; OPR.draw++; return R0.apply(this, arguments); }; }
{ const F0 = frameStep; let raw = 0; frameStep = function (now) { const d = now - raw; raw = now; if (d > 2 && d < 60) { OPR.ri += (Math.min(d, OPR.ri * 1.6) - OPR.ri) * .04; }
    const fast = OPR.ri < 9.6; if (fast && (OPR.cap || A8_MOB()) && now - OPR.last < 12) return; OPR.last = now; const t = performance.now(), r = F0.apply(this, arguments); OPR.w = (OPR.w || 0) * .95 + (performance.now() - t) * .05;
    if (!OPR.cap && OPR.w > 7 && OPR.ri < 15) { if (++OPR.slow > 240) OPR.cap = 1; } else if (OPR.slow > 0) OPR.slow--; return r; }; }
