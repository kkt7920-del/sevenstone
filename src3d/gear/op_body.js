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

/* ===== 화면 전체를 덮는 겹 줄이기 (2026-12-31) =====
   안개와 가장자리 어둠은 부드러운 번짐이라 작은 판에 한 번 그려 두고 한 장으로 덮는다. 땅이 화면을 다 가리는 곳에서는 그 밑의 바탕 무늬를 그리지 않는다. */
const OPV = { cv: null, key: '' };
function opVeil(c, px, py, mist) {
  const S = 6, W = Math.ceil(VW / S) + 1, H = Math.ceil(VH / S) + 1, X = mist < 0 ? 0 : Math.round(px / 6) * 6, Y = mist < 0 ? 0 : Math.round(py / 6) * 6, M = mist < 0 ? -1 : Math.round(mist * 60) / 60, key = [W, H, X, Y, M, Math.round(VW), Math.round(VH)].join();
  if (OPV.key !== key) { const o = OPV.cv || (OPV.cv = document.createElement('canvas')); if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } const g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(1 / S, 0, 0, 1 / S, 0, 0);
    if (M > 0) { const q = g.createRadialGradient(X, Y, Math.min(VW, VH) * .22, X, Y, Math.max(VW, VH) * .62); q.addColorStop(0, 'rgba(150,164,184,0)'); q.addColorStop(.55, `rgba(150,164,184,${M * .5})`); q.addColorStop(1, `rgba(120,134,156,${M * .95})`); g.fillStyle = q; g.fillRect(0, 0, W * S, H * S); }
    const v = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .4, VW / 2, VH / 2, Math.max(VW, VH) * .75); v.addColorStop(0, 'rgba(5,8,12,0)'); v.addColorStop(1, 'rgba(5,8,12,.55)'); g.fillStyle = v; g.fillRect(0, 0, W * S, H * S); OPV.key = key; }
  c.imageSmoothingEnabled = true; c.drawImage(OPV.cv, 0, 0, W * S, H * S); }
let OPP = null;
function opPuff(c, x, y, r, a) { if (a <= .004) return; if (!OPP) { OPP = document.createElement('canvas'); OPP.width = OPP.height = 128; const g = OPP.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(176,188,204,1)'); q.addColorStop(1, 'rgba(176,188,204,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(OPP, x - r, y - r, r * 2, r * 2); c.globalAlpha = o; }
function opFull() { if (!ZONE.big || !BM.cache || BM.key !== zoneId + ':' + N) return false; for (const [X, Y] of [[0, 0], [VW, 0], [0, VH], [VW, VH]]) { const wx = X - camOX, wy = Y - camOY, tx = (wx / HW + wy / HH) / 2, ty = (wy / HH - wx / HW) / 2; if (tx < 1 || ty < 1 || tx > N - 1 || ty > N - 1) return false; } return true; }

// 번지는 점(먼지·그을음·발밑 그림자): 색마다 한 번만 그려 두고 크기·진하기만 바꿔 찍는다 (예전에는 하나하나 매 프레임 새로 계산했다)
const OPS = new Map();
function opSoft(c, col, mid, at, x, y, r, sq, al) { if (al <= .004 || r <= 0) return; const k = col + mid + '_' + at; let o = OPS.get(k); if (!o) { if (OPS.size > 90) OPS.clear(); o = document.createElement('canvas'); o.width = o.height = 96; const g = o.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, `rgba(${col},1)`); if (at > 0) q.addColorStop(at, `rgba(${col},${mid})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, 96, 96); OPS.set(k, o); }
  const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, al); c.drawImage(o, x - r, y - r * sq, r * 2, r * 2 * sq); c.globalAlpha = a; }
// 이름표: 글자가 같으면 한 번 그린 것을 다시 쓴다
const OPL = new Map(); let OPL_K = 0;
{ const S0 = signPlate; signPlate = function (c, text, x, y) { if (c !== ctx || typeof text !== 'string') return S0.apply(this, arguments); const K = Math.max(1, Math.ceil(DPR * ZOOM * 2) / 2); if (K !== OPL_K) { OPL.clear(); OPL_K = K; } let o = OPL.get(text);
    if (!o) { if (OPL.size > 80) OPL.clear(); if (document.fonts && document.fonts.status === 'loading') return S0.apply(this, arguments); c.save(); c.font = '700 11px "IBM Plex Sans KR", sans-serif'; const w = Math.ceil(c.measureText(text).width) + 24; c.restore(); o = document.createElement('canvas'); o.width = Math.ceil(w * K); o.height = Math.ceil(26 * K); o.lw = w; const g = o.getContext('2d'); g.scale(K, K); S0(g, text, w / 2, 12); OPL.set(text, o); }
    c.drawImage(o, x - o.lw / 2, y - 12, o.width / K, o.height / K); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; }; }
// 피해 숫자: 튀어 오르는 동안 글자 크기가 프레임마다 달라져 글꼴을 매번 새로 만들던 것 → 한 크기로 한 번 그려 두고 늘였다 줄인다
const OPF = new Map(); let OPF_K = 0;
// 1만이 넘는 피해는 한글 단위로: 12345 → 1만 2345, 123456789 → 1억 2345만 (2026-12-31 규디 요청). 단위 글자는 숫자보다 조금 작게
const opMan = t => t.replace(/\d{5,}/g, d => { const n = +d; if (n >= 1e16) return d; const U = [[1e12, '조'], [1e8, '억'], [1e4, '만']], i = U.findIndex(u => n >= u[0]), hi = Math.floor(n / U[i][0]), lo = Math.floor(n % U[i][0] / (U[i][0] / 1e4)); return hi + U[i][1] + (lo ? ' ' + lo + (U[i + 1] ? U[i + 1][1] : '') : ''); });
function opFloat(c, text, size, color, x, y, pop, al) { if (al <= .01) return; const K = Math.max(1, Math.ceil(DPR * ZOOM * 1.25 * 2) / 2); if (K !== OPF_K) { OPF.clear(); OPF_K = K; } text = opMan(String(text)); const big = size > 16, sz = Math.round(size), num = /^(치명 )?[0-9,.+\-!%조억만 ]+$/.test(text), a0 = c.globalAlpha; c.globalAlpha = a0 * al;
  const get = t => { const un = num && /[조억만치]/.test(t), k = t + '|' + sz + '|' + color; let o = OPF.get(k); if (o) { if (!num) { OPF.delete(k); OPF.set(k, o); } return o; } if (OPF.size > 260) { let n = 0; for (const q of OPF.keys()) { OPF.delete(q); if (++n > 90) break; } }
    const f = `800 ${un ? Math.round(sz * .8 * 2) / 2 : sz}px "IBM Plex Sans KR", sans-serif`; c.save(); c.font = f; const w = c.measureText(t).width; c.restore(); o = document.createElement('canvas'); o.width = Math.ceil((w + 10) * K); o.height = Math.ceil((sz * 1.5 + 8) * K); o.w = w; const g = o.getContext('2d'); g.scale(K, K); g.font = f; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const by = sz * 1.1 + 4;
    if (big) { g.lineWidth = 3; g.strokeStyle = 'rgba(80,30,0,.85)'; g.strokeText(t, 5, by); } g.fillStyle = 'rgba(0,0,0,.7)'; g.fillText(t, 6, by + 1.5); g.fillStyle = color; g.fillText(t, 5, by); OPF.set(k, o); return o; };
  const L = num ? text.match(/치명 |./g).map(get) : [get(text)], W = L.reduce((s, o) => s + o.w, 0), by = sz * 1.1 + 4; let X = x - W * pop / 2; for (const o of L) { c.drawImage(o, X - 5 * pop, y - by * pop, o.width / K * pop, o.height / K * pop); X += o.w * pop; } c.globalAlpha = a0; }
// 용의 몸통: 토막마다 새 판을 만들지 않고, 몸통 띠 하나를 통째로 떼어 두고 쓴다
{ let S = null; const I0 = iconDraw; iconDraw = function (c, sx, sy, sw, sh, dx, dy, dw, dh) { const R = typeof DRG_RECTS === 'object' && DRG_RECTS.strip; if (R && arguments.length === 9 && sy >= R[1] && sy + sh <= R[1] + R[3] + 1 && sx >= R[0] - 1 && sx < R[0] + R[2] && sw < R[2]) { if (!S) { const im = SPR.icons && SPR.icons.img; if (!im || im.complete === false) return I0.apply(this, arguments); S = document.createElement('canvas'); S.width = R[2]; S.height = R[3]; S.getContext('2d').drawImage(im, R[0], R[1], R[2], R[3], 0, 0, R[2], R[3]); }
      const x = Math.max(0, sx - R[0]), w = Math.min(sw, R[2] - x); return c.drawImage(S, x, sy - R[1], w, Math.min(sh, R[3]), dx, dy, dw * w / sw, dh); } return I0.apply(this, arguments); }; }
// 무기 빛 테두리는 몸에만: 발밑 그림자까지 번지게 하던 것을 뺀다 (번짐 계산은 휴대폰에서 가장 비싼 일이다)
{ const E0 = ell; ell = function (c) { if (GR_PL && c.shadowBlur > 0) { const b = c.shadowBlur; c.shadowBlur = 0; try { return E0.apply(this, arguments); } finally { c.shadowBlur = b; } } return E0.apply(this, arguments); }; }
/* 조사 다듬기 (2026-12-31): "오벳이(가)" → "오벳이", "한나이(가)" → "한나가". 알림·기록·대화창 글이 화면에 나가기 직전에 앞 글자의 받침을 보고 고른다 */
const JO = { '이(가)': ['이', '가'], '을(를)': ['을', '를'], '은(는)': ['은', '는'], '과(와)': ['과', '와'], '와(과)': ['과', '와'] };
const joFix = s => typeof s === 'string' && s.includes('(') ? s.replace(/([가-힣])((?:<[^>]*>|[」』"'”’\])])*)(이\(가\)|을\(를\)|은\(는\)|과\(와\)|와\(과\))/g, (_, a, m, j) => a + m + JO[j][(a.charCodeAt(0) - 0xAC00) % 28 ? 0 : 1]) : s;
{ const t = toast, l = logMsg, d = showDialog; toast = function (a, ...r) { return t.call(this, joFix(a), ...r); }; logMsg = function (a, ...r) { return l.call(this, joFix(a), ...r); }; showDialog = function (a, b, c, ...r) { return d.call(this, a, joFix(b), joFix(c), ...r); }; }
