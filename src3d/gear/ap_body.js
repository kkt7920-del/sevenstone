/* ===== 견습기사 동작을 기술에 맞추기 (2026-12-24 규디 요청) =====
   1) 베고 찌르는 순간 몸이 표적 쪽으로 한 걸음 파고들었다가 돌아온다. 뒤로 옅은 잔상이 따라붙는다.
   2) 주력 기술을 빠르게 이어 쓰면 동작도 그만큼 빨라져, 휘두르다 만 채 끊기지 않는다.
   3) 다음에 쓸 기술의 휘두르는 장면을 한가할 때 미리 그려 둬서, 느린 기기에서도 효과와 동작이 함께 나온다 (모든 직업). */
const AP_ST = { atk: [[13, 19, 36]], side: [[14, 21, 40]], xcut: [[13, 19, 30], [33, 40, 54]], bash: [[4, 9, 26]], thrust: [[5, 11, 32]], sthrow: [[18, 23, 36]] };   // [파고들기 시작, 가장 앞, 제자리]
function apPush(clip, q) {   // 앞으로 나간 거리(칸)
  const T = AP_ST[clip]; if (!T) return 0; let d = 0;
  for (const [a, p, e] of T) { if (q >= a - 7 && q < a) d = -.1 * Math.sin((q - a + 7) / 7 * Math.PI / 2); else if (q >= a && q < p) { const u = (q - a) / (p - a); d = -.1 + .58 * (1 - (1 - u) * (1 - u)); } else if (q >= p && q < e) { const u = (q - p) / (e - p); d = .48 * (1 - u * u * (3 - 2 * u)); } }
  return d; }
function apOut(c, clip, q, yi, x, y, o) {
  const go = P.dash || P.leap ? 0 : 1, at = k => { const d = apPush(clip, k) * go; return [(P.fdx - P.fdy) * d * HW, (P.fdx + P.fdy) * d * HH]; }, T = AP_ST[clip];
  if (T && T.some(([a, p, e]) => q > a + 1 && q < p + 5)) for (const [b, al] of [[6, .13], [3, .24]]) { const k = q - b; if (k < 0) continue; const [ox, oy] = at(k); grLvDraw(c, clip, k, yi, 8, x + ox, y + oy, Object.assign({}, o, { alpha: (o.alpha ?? 1) * al, tints: [['#a8c8ff', .5]] })); }
  const [ox, oy] = at(q); return grLvDraw(c, clip, q, yi, 8, x + ox, y + oy, o); }
// 이어 쓰는 간격이 짧으면 동작을 빠르게
const AP = { last: -9, T: 1, pre: [], preK: '', preI: 0 };
{ const B0 = basicAttack; basicAttack = function () { if (P && P.cls === 'sword' && P.form === 0) { const d = time - AP.last; AP.last = time; AP.T = d > .1 && d < 1.2 ? AP.T * .5 + d * .5 : 1; } return B0.apply(this, arguments); }; }
{ const R0 = prSkRate; prSkRate = function () { if (P && P.cls === 'sword' && P.form === 0 && time - AP.last < 1.2) return Math.max(1, Math.min(1.55, .78 / AP.T)); return R0.apply(this, arguments); }; }
// 미리 그리기: 최근에 쓴 기술 셋과 기본 공격, 지금 보는 방향만. 한 화면에 한 장씩, 서 있거나 걸을 때만
const AP_USED = [];
function apPre() {
  const L = GRX.lv; if (!L || L.dead || !P || !P.alive || (P.skT ?? 99) < .9 || (P.actT ?? 99) < .6) return; const W = GR_WS; if (W.clip && AP_USED[0] !== W.clip) { const i = AP_USED.indexOf(W.clip); if (i >= 0) AP_USED.splice(i, 1); AP_USED.unshift(W.clip); AP_USED.length = Math.min(3, AP_USED.length); }
  const pd = pickDir(GRX.base, 'walk', P.fdx - P.fdy, (P.fdx + P.fdy) * .5); if (!pd) return; const yi = GR_DIR[pd[0]], q = L.ms > 24 ? 3 : L.ms > 12 ? 2 : 1, key = GRX.key + yi + q + AP_USED.join();
  if (key !== AP.preK) { AP.preK = key; AP.pre = []; AP.preI = 0; const seen = new Set(); for (const k of [...AP_USED, 'atk']) { const C = L.D.clip[k], T = C && !seen.has(k) && (AP_ST[k] && GRX.cls === 'app' ? AP_ST[k].map(t => [t[0], t[1]]) : grTrW(k, L.p)); if (!T) continue; seen.add(k); for (const [a, b] of T) for (let f = Math.max(0, Math.floor(a) - 6); f <= Math.min(C.n - 1, b + 5); f += q) AP.pre.push([k, f]); } AP.pre.length = Math.min(AP.pre.length, 90); }
  if (AP.preI < AP.pre.length) { const [k, f] = AP.pre[AP.preI++]; try { grLvGet(L, k, f, yi, 8); } catch (_) { AP.preI = 1e9; } } }
{ const D0 = drawPlayer; let sk = 0; drawPlayer = function () { const r = D0.apply(this, arguments); try { if (grWarOn() && ++sk % 2 === 0) apPre(); } catch (_) { } return r; }; }
SK_SHEET.unshift([/^차지$/, 'thrust']);   // 차지: 동작이 연결돼 있지 않아 달리는 모습 그대로 부딪치던 것
/* ===== 견습기사: 휘두름과 타격을 한 순간에 (2026-12-25 규디 요청) =====
   기술마다 효과가 터지는 초를 적어 두고, 그 순간 칼끝이 표적에 닿도록 동작을 실제 시각에 맞춰 편다. 준비 동작은 줄이고 휘두른 뒤의 여운은 남긴다.
   타격 전에 걷거나 기본 공격이 끼어들어 휘두르다 마는 일도 막는다. */
const AP_HIT = { '슬래시': ['atk', .1], '수직 베기': ['atk', .1], '그라운드 웨이브': ['atk', .1], '사선 베기': ['side', .1], '소닉 블레이드': ['side', .15], '스윕 슬래시': ['side', .55], '더블 슬래시': ['xcut', .3, .74], '크로스 슬래시': ['xcut', .3, .74], '찌르기': ['thrust', .23], '드래곤 슬래시': ['thrust', .23], '미라지 스러스트': ['thrust', .15], '실드 배시': ['bash', .1], '실드 부메랑': ['sthrow', .54] };
const AP_MO = {   // [동작, [[지난 시간(1/50초), 동작의 장면]…], 걸음을 붙드는 초]
  '차지': ['thrust', [[0, 6], [2, 11], [14, 15], [36, 38]], 0], '섬광 질주': ['thrust', [[0, 6], [2, 11], [14, 15], [36, 38]], 0], '실드 러시': ['bash', [[0, 5], [2, 9], [16, 14], [34, 34]], 0],
  '팬텀 엣지': ['xcut', [[0, 14], [2, 19], [8, 28], [10, 36], [14, 41], [18, 45], [36, 60]], .34] };
for (const nm of ['아주르 드래곤', '천검 강림', '듀얼 챌린지', '오비탈 실드', '미러 레기온', '아이언 머슬', '결의', '신속의 맹세', '검의 축복']) AP_MO[nm] = ['raise', [[0, 6], [6, 15], [22, 24], [40, 38]], .2];
for (const nm in AP_HIT) { const [clip, ...hs] = AP_HIT[nm], S = AP_ST[clip], w = []; let end = 0;
  hs.forEach((h, k) => { const [a, p, e] = S[Math.min(k, S.length - 1)], H = Math.round(h * 50); if (!k) { w.push([0, H >= 16 ? Math.max(0, a - 10) : H >= 9 ? Math.max(0, a - 4) : Math.max(0, a - 1)]); if (H >= 9) w.push([H - 5, a]); } else w.push([H - 6, a]); w.push([H, p], [H + 5, p + 3]); end = H; if (k === hs.length - 1) w.push([H + 22, e]); });
  AP_MO[nm] = [clip, w, end / 50 + .12, end / 50 + .26]; }
const AP_NO = ['', [], -1, 0];
const apOn = () => P && P.cls === 'sword' && P.form === 0, apEl = () => time - GR_WS.t0, apMo = () => apOn() && GR_WS.nm && !(P.spin > 0) ? AP_MO[GR_WS.nm] : null;
{ const G0 = grWarSk; grWarSk = function (act, f, T, out, TB) { const W = GR_WS, M = GRX.cls === 'app' && W.act === act && apMo(), el = apEl(); if (!M || el < 0 || el > 1.4) return G0.apply(this, arguments); W.on = 1; W.f = f; W.clip = M[0]; W.cf = grWarp(M[1], el * 50); W.last = time; return out(W.clip, W.cf); }; }
{ const B1 = basicAttack; basicAttack = function (t) { const ms = apOn() && t && t.alive ? mainSkillIdx() : -1, r = B1.apply(this, arguments);
    if (ms >= 0) try { const sk = curForm().s[ms]; if (AP_MO[sk.name]) skMotion(sk); } catch (_) { }   // 네 조각 효과로 기본 공격 대신 나가는 주력 기술도 제 동작으로
    return r; }; }
{ const U1 = updPlayer; updPlayer = function (dt) { if (!apOn() || !grWarOn()) return U1.apply(this, arguments); const M = apMo() || AP_NO;
    const el = apEl(), last = M === AP_NO ? 0 : M[3] || .34, busy = el >= 0 && !P.dash && !P.leap, hold = busy && el < M[2], sw = P.actT < .42 /* 기본 공격을 휘두르는 중 */, K = hold ? { ...keys } : null, J = JOY.on, mt = P.moveTo, x = P.x, y = P.y;
    if (busy && el < last && P.atkCd < last - el) P.atkCd = last - el;   // 기본 공격은 기술의 휘두름이 끝난 다음에
    if (hold) { keys.up = keys.down = keys.left = keys.right = 0; JOY.on = 0; P.moveTo = null; }
    try { return U1.apply(this, arguments); } finally { if (hold) { Object.assign(keys, K); JOY.on = J; if (mt && !P.moveTo) P.moveTo = mt; if (P.walk > 0 && Math.hypot(P.x - x, P.y - y) < 1e-4) P.walk = 0; }
      else if (busy && (el < last || sw) && P.walk > 0 && !P.dash && !P.leap && !JOY.on && !keys.up && !keys.down && !keys.left && !keys.right && !P.moveTo) { P.x = x; P.y = y; P.walk = 0; } /* 밀려난 표적을 저절로 쫓아가느라 휘두르다 마는 것 */ } }; }
/* ===== 견습기사: 칼이 손에 맞게 (2026-12-25 규디 요청) =====
   두 손용으로 긴 자루의 한가운데를 쥐고 있어 주먹과 날밑이 벌어져 보이던 것. 칼마다 날밑 높이를 재서, 주먹이 날밑 바로 아래에 붙도록 칼을 자루 쪽으로 내린다. */
const AP_GT = .035;   // 주먹 위 끝에 맞닿는 날밑의 높이
// 사제 망치: 자루 맨 끝을 쥐던 것을 자루 한가운데를 쥐게 내린다 (2026-12-28 규디 요청). 주먹 아래로 자루가 .25 남는다
function prGrip(W) { if (!W || W._pg) return W; if (W.prg) return W.prg; const P0 = new Int16Array(W.pos.buffer, W.pos.byteOffset, W.n * 4), z = W.q / 32767; let lo = 1e9; for (let i = 0; i < W.n; i++) lo = Math.min(lo, P0[i * 4 + 1] * z);
  const d = Math.max(0, lo + .25), P = new Int16Array(W.n * 4), q = W.q + d; for (let i = 0; i < W.n; i++) { P[i * 4] = Math.round(P0[i * 4] * W.q / q); P[i * 4 + 1] = Math.round((P0[i * 4 + 1] * z - d) / q * 32767); P[i * 4 + 2] = Math.round(P0[i * 4 + 2] * W.q / q); P[i * 4 + 3] = P0[i * 4 + 3]; }
  return W.prg = { ...W, pos: new Uint8Array(P.buffer), q, tip: undefined, ext: undefined, prg: undefined, _pg: 1 }; }
function apGrip(W) { if (!W || W._ag) return W; if (W.apg) return W.apg; const P0 = new Int16Array(W.pos.buffer, W.pos.byteOffset, W.n * 4), z = W.q / 32767, w = new Map();
  for (let i = 0; i < W.n; i++) { const b = Math.floor(P0[i * 4 + 1] * z / .02), r = Math.max(Math.abs(P0[i * 4] * z), Math.abs(P0[i * 4 + 2] * z)); if (r > (w.get(b) || 0)) w.set(b, r); }
  let g = null; for (let b = -3; b < 14; b++) if ((w.get(b) || 0) > .068) { g = b * .02; break; } if (g == null) g = .1; const d = Math.max(0, g - AP_GT), P = new Int16Array(W.n * 4), q = W.q + d;
  for (let i = 0; i < W.n; i++) { P[i * 4] = Math.round(P0[i * 4] * W.q / q); P[i * 4 + 1] = Math.round((P0[i * 4 + 1] * z - d) / q * 32767); P[i * 4 + 2] = Math.round(P0[i * 4 + 2] * W.q / q); P[i * 4 + 3] = P0[i * 4 + 3]; }
  return W.apg = { ...W, pos: new Uint8Array(P.buffer), q, tip: undefined, ext: undefined, apg: undefined, _ag: 1, _gy: g }; }
{ const G0 = grParts; grParts = async function (cls) { const p = await G0.apply(this, arguments); if (cls === 'app' && p && p.W) p.W = apGrip(p.W); if (cls === 'prs' && p && p.W) p.W = prGrip(p.W); return p; }; }
