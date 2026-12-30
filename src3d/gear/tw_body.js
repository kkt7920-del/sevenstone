/* ===== 장별 마을 새로 짓기 (2026-12-21) · 아인샘 · 카르세드 · 바못 · 미그달 · 네르 =====
   마을마다 한가운데 광장과 상징물, 광장 둘레에 세공소 · 대장간 · 상점(3D 건물 그림 tw_*), 둥근 길과 네 갈래 길, 바깥 둘레에 집.
   세 가게에는 그 일을 하는 사람이 서 있고, 말을 걸면 하울과 같은 일(접두사 · 소켓 / 무기 단련 · 장비 강화 / 물약 · 물건)을 해 준다.
   네르는 바다와 바위를 그대로 두고 뭍에만 짓는다. */
const TW_ART = __TWART__;
setTimeout(function () { for (const k in TW_ART) { const [w, h] = TW_ART[k]; ART_MAN[k] = [w, h]; const img = new Image(); img.onload = () => { SPR[k] = { img, w: w / 2, h: h / 2 }; }; img.src = 'art/' + k + '.webp'; } }, 0);

const TWC = {
  c2town: { C: [64, 62], RV: 28, base: 0, road: 1, plaza: 1, alt: 9, ring: 1, carve: 1, mark: 4, pond: 1, deco: [['c2_palm', 1, .5], ['prop_rocks', 1, .25], ['prop3_cairn', 1, .2]], stall: 0,
    gem: { id: 'c2gem', name: '아인샘 세공소', spr: 'door' },
    smith: { id: 'c2smith', name: '아인샘 대장간', spr: 'door' },
    store: { id: 'c2store', name: '아인샘 상점', spr: 'door' } },
  c3town: { C: [64, 62], RV: 28, layout: 'street', base: 1, road: 0, plaza: 0, alt: 1, ring: 0, carve: 1, mark: 2, deco: [], stall: 0,
    gem: { id: 'hiram', name: '세공사 하이람' },
    smith: { id: 'c3smith', name: '대장장이 브살렐', spr: 'npc_c4joab', line: '<p>광산에서 나온 쇠는 다 이 모루를 거쳐 간다. 부자들 칼이든 광부 곡괭이든 똑같이 두드리지.</p>' },
    store: { id: 'c3toby', name: '장사꾼 아들 엘단' } },
  c4town: { C: [64, 57], RV: 28, base: 1, road: 0, plaza: 0, alt: 1, ring: 1, carve: 1, mark: 2, center: [['prop4_idolG_b', -1, -1, 2, 2]], deco: [['prop_tent', 2, .3], ['pillar', 1, .25]], stall: 1,
    gem: { id: 'c4gem', name: '세공사 아홀랍', spr: 'npc_gem', line: '<p>순례자들은 금붙이를 바치러 오지만, 나는 돌에 새긴 이름이 더 오래 간다고 믿소.</p>' },
    smith: { id: 'c4michal', name: '대장장이의 딸 미갈' },
    store: { id: 'c4trader', name: '순례자 상인 나단' } },
  c5town: { C: [64, 62], RV: 28, base: 0, road: 1, plaza: 9, alt: 9, ring: 1, carve: 1, mark: 3, markSpr: 'prop6_hearth', markO: { sc: 1.22, twfire: [.52, .78] }, deco: [['prop5_pine5', 1, .35], ['prop5_cairnA', 1, .2], ['prop5_blocksA', 1, .2], ['prop5_shrub5', 1, .25]], stall: 0,
    gem: { id: 'c5gem', name: '세공사 노가', spr: 'npc_c4michal', line: '<p>탑 아래 돌에서 가끔 맑은 수정이 나와요. 높이 쌓는 것보다 곱게 깎는 게 내 일이에요.</p>' },
    smith: { id: 'c5smith', name: '대장장이 갈렙', spr: 'npc_os', line: '<p>산바람에 쇠가 쉬이 언다. 불을 세게 지펴 두었으니 맡길 게 있으면 말해라.</p>' },
    store: { id: 'c5store', name: '상인 하밀', spr: 'npc_c2obet', line: '<p>짐꾼들이 오르내리며 사 가는 건 늘 같소. 물약, 밧줄, 그리고 따뜻한 것.</p>' } },
  c6town: { C: [64, 60], RV: 14, base: 0, road: 1, plaza: 1, alt: 9, ring: 0, carve: 0, keep: [3, 4, 8], mark: 4, nomark: 1, torchLamps: 1, avoid: [[60, 56], [68, 56], [60, 64], [68, 64], [64, 52]], deco: [['prop6_net', 1, .3], ['prop6_jar', 1, .3], ['prop6_salt', 1, .2]], stall: 0,
    gem: { id: 'c6gem', name: '진주 세공사 미리암', spr: 'npc_c2rahel', line: '<p>바다가 주는 진주와 바위틈의 돌을 다듬어요. 등불 아래에서 보면 둘 다 꼭 별 같지요.</p>' },
    smith: { id: 'c6smith', name: '대장장이 야빈', spr: 'npc_gem', line: '<p>닻이든 칼이든 소금물에 녹슬기 전에 가져와. 내가 새것처럼 만들어 주지.</p>' },
    store: { id: 'c6sara', name: '등잔 장수 사라' } },
  // 2026-12-25 7장 길갈: 둥글게 세운 돌 마당, 돌담 농촌 (7장 전용 건물)
  c7town: { C: [64, 62], RV: 28, base: 0, road: 1, plaza: 9, alt: 9, ring: 1, carve: 1, mark: 6, center: [['tw_c7_mark', -1.5, -1.5, 3, 3], ...[26, 64, 116, 154, 206, 244, 296, 334].map((d, i) => [i % 2 ? 'c7_men' : 'c7_men_b', Math.cos(d * Math.PI / 180) * 5.1 - .5, Math.sin(d * Math.PI / 180) * 5.1 - .5, 1, 1, { sc: .8 + (i % 3) * .1, flip: i % 4 > 1 }])], deco: [['prop_crops', 2, .3], ['prop3_hayA', 1, .3], ['prop4_wheatA', 1, .5], ['prop3_fenceA', 1, .25], ['prop3_oakB', 1, .15]], stall: 0,
    gem: { id: 'c7gem', name: '세공사 하난', spr: 'npc_gem', line: '<p>밭을 갈다 보면 옛 전장의 돌이 나와요. 다듬으면 이름 없는 빛이 납니다.</p>' },
    smith: { id: 'c7smith', name: '대장장이 야셀', spr: 'npc_c5teo', line: '<p>칼을 두드려 보습을 만들던 손이오. 요즘은 거꾸로 하고 있지만.</p>' },
    store: { id: 'c7store', name: '상인 르우', spr: 'npc_c4nathan', line: '<p>보리 한 자루, 물약 한 병. 여기선 서로 필요한 걸 바꿔요.</p>' } }
};
// 7장 그림(2026-12-25)은 7장 땅에 들어설 때 받는다
const C7_ART = __C7ART__, C7A = { on: 0 };
setTimeout(() => { for (const k in C7_ART) ART_MAN[k] = C7_ART[k]; }, 0);
function c7Art() { if (C7A.on) return; C7A.on = 1; for (const k in C7_ART) { const [w, h] = C7_ART[k], img = new Image(); img.onload = () => { SPR[k] = { img, w: w / 2, h: h / 2 }; }; img.src = 'art/' + k + '.webp'; } }
{ const lz = loadZone; loadZone = function (id) { if (/^c7/.test(id || '')) c7Art(); return lz.apply(this, arguments); }; }
setTimeout(() => { const t = setInterval(() => { try { if (P && Q && Q.stage >= 25) { c7Art(); clearInterval(t); } } catch (_) { } }, 4000); }, 3000);
const TW = { svc: {} };
// 2026-12-29 아인샘: 옛 그림을 쓰던 세 사람(세공사·대장장이·상인)을 없앴다. 가게 건물을 누르면 그대로 이용할 수 있다
setTimeout(() => { const dn = drawNpc; drawNpc = function (c, n) { if (n && n.spr === 'door') return; return dn.apply(this, arguments); };
  const HC = handleClick; handleClick = function () { try { if (P && P.alive && ZONE.__twList && !monsterAt(pointer.x, pointer.y)) for (const n of ZONE.__twList) { if (n.spr !== 'door') continue; const s = TW.svc[n.id].svc, o = TWC[zoneId].bld[s]; if (!o || !SPR[o.spr]) continue; const S = SPR[o.spr], fx = isoX(o.x + o.w, o.y + o.d), fy = isoY(o.x + o.w, o.y + o.d) + (o.oy ?? 10);
      if (Math.abs(pointer.x - fx) < S.w * .42 && pointer.y < fy && pointer.y > fy - S.h * .9 && !(ZONE.npcs || []).some(q => q.spr !== 'door' && Math.hypot(pointer.x - isoX(q.x, q.y), pointer.y - isoY(q.x, q.y) + 22) < 26)) { P.target = null; P.path = null; P.interact = n; P.moveTo = { x: n.x, y: n.y + .4 }; return; } } } catch (_) { } return HC.apply(this, arguments); }; }, 0);
for (const z in TWC) for (const s of ['gem', 'smith', 'store']) { const n = TWC[z][s]; n.svc = s; n.zone = z; TW.svc[n.id] = n; if (n.spr) NPC_NAME[n.id] = n.name; }

/* ---------- 마을 짓기 ---------- */
function twGen(z) {
  const T = TWC[z], [cx, cy] = T.C, RV = T.RV, keep = T.keep || [], R = mulberry32(7700 + z.charCodeAt(1) * 13), nP = makeNoise(31 + z.charCodeAt(1), 3);
  const inV = (x, y, m) => dxy(x, y, cx, cy) < RV + m, own = i => !keep.includes(tile[i]);
  T.bld = {}; T.spots = [];
  // 1. 둥근 마을 자리 비우기 (네르는 바다 · 바위 · 부두는 그대로)
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k === 'portal') continue; const ox = o.x + (o.w || 1) / 2, oy = o.y + (o.d || 1) / 2; if (!inV(ox, oy, .5)) continue;
    if (keep.length) { const i = Math.floor(oy) * N + Math.floor(ox); if (!own(i) && o.k !== 'lamp') continue; } statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) if (inV(LAMPS[k].x, LAMPS[k].y, .5)) LAMPS.splice(k, 1);
  if (typeof C6_TORCHES !== 'undefined') for (let k = C6_TORCHES.length - 1; k >= 0; k--) if (!LAMPS.includes(C6_TORCHES[k])) C6_TORCHES.splice(k, 1);
  const walk = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x + .5, Y = y + .5, d = dxy(X, Y, cx, cy); if (d >= RV) continue; const i = y * N + x; if (!own(i)) continue;
    block[i] = 0; treeTile[i] = 0; let t = nP(x, y) > .66 ? T.alt : T.base;
    if (T.layout === 'street') { t = T.base; if (Math.abs(Y - 64) < 3 || (Math.abs(X - 64) < 2.05 && Y > 64) || ((Math.abs(Y - 55) < 1 || Math.abs(Y - 71) < 1 || Math.abs(Y - 76) < 1) && Math.abs(X - 64) < 26) || ((Math.abs(X - 48) < 1 || Math.abs(X - 80) < 1) && Y > 44 && Y < 83)) t = T.road; }
    else { if (d < 6.6) t = T.plaza; if (T.ring && d >= 13.4 && d < 15.4) t = T.road;
    if ((Math.abs(X - cx) < 2.05 || Math.abs(Y - cy) < 2.05) && d >= 6) t = T.road; }
    tile[i] = t; if (t === T.road || t === T.plaza) walk[i] = 1; }
  // 2. 네 갈래 길을 마을 밖 문까지 곧게 잇는다
  if (T.carve) for (const o of statics) { if (o.k !== 'portal') continue; const ax = Math.abs(o.x - 64) < 1.5, ay = Math.abs(o.y - 64) < 1.5; if (!ax && !ay) continue;
    const sx = ax ? 0 : Math.sign(o.x - cx), sy = ay ? 0 : Math.sign(o.y - cy), L = Math.max(Math.abs(o.x - cx), Math.abs(o.y - cy));
    for (let s = RV - 2; s <= L; s++) for (let w = -2; w < 2; w++) { const x = Math.floor(ax ? 64 + w : cx + sx * s), y = Math.floor(ay ? 64 + w : cy + sy * s); if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      const i = y * N + x; if (tile[i] === 3) continue; block[i] = 0; treeTile[i] = 0; if (tile[i] === 4) tile[i] = T.road; else if (s < RV + 4) tile[i] = T.road; walk[i] = 1; }
    for (let k = statics.length - 1; k >= 0; k--) { const p = statics[k]; if (p.k === 'portal') continue; const px = p.x + (p.w || 1) / 2, py = p.y + (p.d || 1) / 2;
      if (ax ? Math.abs(px - 64) < 2.6 && (py - cy) * sy > RV - 3 : Math.abs(py - 64) < 2.6 && (px - cx) * sx > RV - 3) { if (p.k === 'prop' && p.w) for (let yy = p.y; yy < p.y + p.d; yy++) for (let xx = p.x; xx < p.x + p.w; xx++) block[yy * N + xx] = 0; statics.splice(k, 1); } } }
  const ok = (x, y, w, d) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) return false; const j = yy * N + xx; if (walk[j] || block[j] || !own(j) || tile[j] === 3 || tile[j] === 4 || !inV(xx + .5, yy + .5, 0)) return false; } return true; };
  const put = (spr, x, y, w, d, o, far) => { for (let r = 0; r <= (far || 0); r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const t = a / Math.max(1, r * 8) * TAU, X = x + Math.round(Math.cos(t) * r), Y = y + Math.round(Math.sin(t) * r);
      if (ok(X, Y, w, d)) { propAt(spr, X, Y, w, d, 1, o || {}); return statics[statics.length - 1]; } } console.warn('tw: no room', z, spr, x, y); return null; };
  if (T.layout === 'street') { twStreet(z, T, put, shop0 => shop0); }
  else {
  // 3. 광장 한가운데 상징물
  const m = T.mark;
  if (T.center) { T.bld.mark = null; for (const [k, dx, dy, w, d, o] of T.center) { const x = Math.round(cx + dx), y = Math.round(cy + dy); for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) walk[yy * N + xx] = 0; put(k, x, y, w, d, Object.assign({ twmark: 1 }, o || {}), 1); } }
  else if (T.nomark) { T.bld.mark = null; }   // 네르: 광장 한가운데는 비워 둔다 (횃불대는 길섶에)
  else if (T.torches) { T.bld.mark = null; if (typeof c6Torch === 'function') for (const [dx, dy] of T.torches) { const x = cx + dx, y = cy + dy; walk[Math.floor(y) * N + Math.floor(x)] = 0; c6Torch(x, y); } }   // 네르: 횃불을 나누던 광장, 네 귀퉁이 횃불대
  else if (T.pond) { statics.unshift({ k: 'twpond', ground: 1, x: cx - 3, y: cy - 3, w: 6, d: 6, cx, cy, seed: R() * 9 }); T.bld.mark = null; }   // 마른 샘 자리에 고인 얕은 물웅덩이
  else { for (let yy = 0; yy < m; yy++) for (let xx = 0; xx < m; xx++) walk[(Math.round(cy - m / 2) + yy) * N + Math.round(cx - m / 2) + xx] = 0;
    T.bld.mark = put(T.markSpr || 'tw_' + z.slice(0, 2) + '_mark', Math.round(cx - m / 2), Math.round(cy - m / 2), m, m, Object.assign({ twmark: 1 }, T.markO || {}), 2);
    if (T.markO && T.markO.twfire) { const l = { k: 'lamp', x: cx, y: cy, z: 14, r: 110, a: .42 }; LAMPS.push(l); } }   // 미그달: 짐꾼들이 둘러앉아 몸을 녹이는 돌 화덕
  // 4. 광장 둘레 세 가게: 세공소(뒤 왼쪽) · 상점(뒤 오른쪽) · 대장간(앞 왼쪽). 문은 앞(남서)쪽
  const P2 = z.slice(0, 2), at = (deg, r, f) => [Math.round(cx + Math.cos(deg * Math.PI / 180) * r - f / 2), Math.round(cy + Math.sin(deg * Math.PI / 180) * r - f / 2)];
  const shop = (key, deg, f, label, flip) => { const [x, y] = at(deg, 9.9, f); const o = put('tw_' + P2 + '_' + key, x, y, f, f, { label, flip: !!flip }, 4); if (o) T.spots.push([key, o.x + f / 2, o.y + f + .9]); return o; };
  // 세 가게가 모두 광장을 보도록: 왼쪽 두 채(세공소 · 대장간)는 오른쪽 아래로, 오른쪽 상점은 왼쪽 아래로 앞면을 둔다
  T.bld.gem = shop('gem', 225, 3, '세공소', 1); T.bld.store = shop('store', 315, 4, '상점'); T.bld.smith = shop('smithy', 135, 4, '대장간', 1);
  // 5. 둘레 집들 (길 · 문 앞 · 바다는 비켜서)
  let hk = 0; const rings = T.ring ? [[20, 14], [25, 18]] : [[11.5, 10]];
  for (const [r, n] of rings) for (let k = 0; k < n; k++) { const a = (k + .5) / n * 360 + r * 7; if (!T.ring && a % 360 > 100 && a % 360 < 170) continue;
    const [x, y] = at(a, r, 3), lx = x + 1.5 - cx, ly = y + 1.5 - cy; if (Math.abs(lx) < 4.6 || Math.abs(ly) < 4.6) continue;
    if (put('tw_' + P2 + '_house_' + (hk % 2 ? 'b' : 'a'), x, y, 3, 3, { flip: (hk >> 1) % 2 === 1, twhouse: 1 }, T.ring ? 1 : 2)) hk++; }
  // 6. 장터 좌판 (앞 오른쪽)
  if (T.stall) for (const [dx, dy, s] of [[5, 5, 'prop_stall_a'], [8, 4, 'prop_stall_b'], [4, 8, 'prop_stall_b'], [8, 8, 'prop_stall_a']]) put(s, Math.round(cx + dx), Math.round(cy + dy), 2, 2, { flip: dx > dy }, 1);
  }
  // 7. 사람 자리: 건물 그림과 겹치지 않는 곳을 먼저 잡고, 둘레 1.5칸은 소품 · 등불을 두지 않는다
  const spots = twPlaceNpcs(z), near = (x, y, r) => spots.some(([a, b]) => dxy(a, b, x, y) < r);
  // 8. 마을 소품 · 등불 (사람 곁, 건물 그림 앞은 비켜서)
  for (const [k, f, p] of T.deco) { const n = Math.round(p * (T.ring ? 40 : 12)); for (let i = 0, tries = 0; i < n && tries < 400; tries++) { const a = R() * TAU, r = 7 + R() * (RV - 8), x = Math.floor(cx + Math.cos(a) * r), y = Math.floor(cy + Math.sin(a) * r);
    if (!ok(x - 1, y - 1, f + 2, f + 2) || near(x + f / 2, y + f / 2, 2.4) || twHides(x + f, y + f, 70, 150) || twCovers(k, x + f, y + f, spots)) continue; propAt(k, x, y, f, f, 1, { flip: R() < .5 }); i++; } }
  // 등불: 길 한가운데 · 빈 들판에 두지 않는다. 길(광장)에 맞닿은 길섶 칸에만, 6칸 넘게 띄워서, 가게 문 앞과 사람 자리는 비켜서
  const lampOK = (x, y) => { const i = y * N + x; const side = T.layout && walk[i] && (block[i - N] || block[i + N]) && !(block[i - N] && block[i + N]);   // 큰길 마을: 건물 앞 길섶
    if ((walk[i] && !side) || block[i] || !own(i) || tile[i] === 3 || tile[i] === 4 || !inV(x + .5, y + .5, -1)) return false;
    if (!side && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => walk[(y + b) * N + x + a])) return false;
    if (near(x + .5, y + .5, 2.2)) return false; for (const k in T.bld) { const b = T.bld[k]; if (b && dxy(x + .5, y + .5, b.x + b.w, b.y + b.d) < 2.2) return false; } return true; };
  const cand = []; for (let y = Math.floor(cy - RV); y <= cy + RV; y++) for (let x = Math.floor(cx - RV); x <= cx + RV; x++) if (lampOK(x, y)) cand.push([x, y, Math.atan2(y + .5 - cy, x + .5 - cx), dxy(x + .5, y + .5, cx, cy)]);
  cand.sort((a, b) => Math.round(a[3] / 3) - Math.round(b[3] / 3) || a[2] - b[2]);
  // 네르: 등불 대신 횃불대. 광장 가장자리와 길섶을 따라 7칸 남짓 띄워 세우고, 이야기 속 남보라 횃대 자리는 비운다
  const picked = []; for (const [x, y] of cand) { if (picked.some(([a, b]) => dxy(a, b, x, y) < (T.torchLamps ? 7.5 : T.layout ? 7 : 6.5))) continue;
    if (T.avoid && T.avoid.some(([a, b]) => dxy(a, b, x + .5, y + .5) < 3)) continue;
    if (T.torchLamps) { if (near(x + .5, y + .5, 3) || twCovers('prop6_torch', x + 1, y + 1, spots) || typeof c6Torch !== 'function' || !c6Torch(x + .5, y + .5)) continue; picked.push([x, y]); block[y * N + x] = 1; if (picked.length >= 9) break; continue; }
    picked.push([x, y]); const l = { k: 'lamp', x: x + .5, y: y + .5, z: 37, r: 62, a: .32 }; LAMPS.push(l); statics.push(l); block[y * N + x] = 1; if (picked.length >= 22) break; }
}
// 소품 그림(k, 밑변 앞모서리 x, y)이 사람 자리를 가리는가
function twCovers(k, x, y, spots) { const M = ART_MAN[k]; if (!M) return false; const sw = M[0] / 2, sh = M[1] / 2, ox = isoX(x, y), oy = isoY(x, y) + 10;
  return spots.some(([a, b]) => { const X = isoX(a, b), Y = isoY(a, b); return Math.abs(X - ox) < (sw + 44) / 2 && Y > oy - sh && Y - 96 < oy; }); }
// 화면에서 (x, y)에 선 키 h, 폭 w의 그림이 건물 · 큰 소품 그림과 겹치는가 (뒤에 가리거나 앞을 가림)
function twHides(x, y, w, h, frontOnly) {
  const X = isoX(x, y), Y = isoY(x, y);
  for (const o of statics) { if (o.k !== 'prop' || !o.spr || !o.w) continue; if (frontOnly && o.x + o.w + o.y + o.d < x + y + .3) continue; const M = ART_MAN[o.spr]; if (!M) continue;
    const sw = M[0] / 2 * (o.sc || 1), sh = M[1] / 2 * (o.sc || 1); if (sh < 40) continue;
    const ox = isoX(o.x + o.w, o.y + o.d), oy = isoY(o.x + o.w, o.y + o.d) + 10;
    if (Math.abs(X - ox) < (sw + w) / 2 - 6 && Y > oy - sh + 8 && Y - h < oy - 4) return true; }
  return false;
}
// 사람 자리: 가게 사람은 자기 가게 앞, 나머지 마을 사람은 광장 둘레. 건물 그림 · 다른 사람과 겹치지 않는 자리만 쓴다
function twPlaceNpcs(z) {
  const T = TWC[z], [cx, cy] = T.C, L = ZONES[z].__twList || [], spots = [];
  const all = (() => { try { return ZONES[z].npcs || []; } catch (e) { return []; } })();
  const free = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || block[i] || tile[i] === 3 || tile[i] === 4) return false;
    for (const [dx, dy] of [[.45, 0], [-.45, 0], [0, .45], [0, -.45]]) if (block[Math.floor(y + dy) * N + Math.floor(x + dx)]) return false;
    return !spots.some(([a, b]) => dxy(a, b, x, y) < 2.3) && !LAMPS.some(l => l.k === 'torch6' && dxy(l.x, l.y, x, y) < 2.2) && !twHides(x, y, 44, 96, !!T.layout); };
  const pick = cands => { for (const [x, y] of cands) if (free(x, y)) { spots.push([x, y]); return [x, y]; } return null; };
  const seen = new Set(); let k = 0;
  for (const n of all.concat(L)) { if (seen.has(n)) continue; seen.add(n); const sv = TW.svc[n.id];
    if (T.npcFix && T.npcFix[n.id]) { const [fx0, fy0] = T.npcFix[n.id]; n.x = fx0; n.y = fy0; n.fx = -1; spots.push([fx0, fy0]); continue; }
    const b = sv && T.bld && T.bld[sv.svc === 'smith' ? 'smith' : sv.svc];
    if (b) { const fx = b.x + b.w, fy = b.y + b.d, c = [];
      for (const r of [1.1, 1.6, 2.2, 2.9, 3.6]) c.push([fx + r * .72, fy + r * .72], [fx + r, fy + r * .3], [fx + r * .3, fy + r], [b.x + b.w / 2, fy + r + .4], [fx + r + .4, b.y + b.d / 2]);
      for (let r = 1; r <= 6; r++) for (let j = 0; j < r * 8; j++) { const t = j / (r * 8) * TAU; c.push([fx - .5 + Math.cos(t) * r, fy - .5 + Math.sin(t) * r]); }
      let p = pick(c); if (!p) { const keep = twHides; twHides = () => false; try { p = pick(c); } finally { twHides = keep; } }
      if (p) { n.x = p[0]; n.y = p[1]; n.fx = -1; } continue; }
    if (dxy(n.x, n.y, cx, cy) > T.RV - 1) continue;
    const r0 = T.pond ? 4.4 : T.mark / 2 + 3.2, c = [];
    for (const r of [r0, r0 + 1.4, r0 + 2.8, r0 + 4.2]) for (let j = 0; j < 24; j++) { const a = (70 + k * 61 + j * 15) * Math.PI / 180; c.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    const p = pick(c); if (p) { n.x = p[0]; n.y = p[1]; } k++; }
  return spots;
}
// 가게 사람이 없는 마을에 새 사람을 들인다
setTimeout(() => { for (const z in TWC) { const add = ['gem', 'smith', 'store'].map(s => TWC[z][s]).filter(n => n.spr);
  if (!add.length) continue; const base = (() => { try { return (ZONES[z].npcs || []).slice(); } catch (e) { return []; } })();
  const L = add.map(n => ({ id: n.id, name: n.name, spr: n.spr, x: TWC[z].C[0], y: TWC[z].C[1] + 8, reach: 1.6, fx: -1 }));
  ZONES[z].__twList = L; const d = Object.getOwnPropertyDescriptor(ZONES[z], 'npcs');
  if (d && d.get) { const g = d.get; Object.defineProperty(ZONES[z], 'npcs', { configurable: true, get: () => g().concat(L) }); }
  else npcList(z, base.concat(L)); } }, 260);
for (const z in TWC) { const zz = z; setTimeout(() => { const g0 = ZONES[zz].gen; ZONES[zz].gen = function () { const r = g0.apply(this, arguments); try { twGen(zz); } catch (e) { console.warn('twGen', zz, e); } return r; }; }, 0); }

/* ---------- 가게 일 ---------- */
let TW_SPEAK = null;
{ const sd = showDialog; showDialog = function (name, place, body, btns) { if (TW_SPEAK) { name = TW_SPEAK.name; place = TW_SPEAK.place; if (TW_SPEAK.body) body = TW_SPEAK.body; } return sd.call(this, name, place, body, btns); }; }
function twLines(n, it) { const l = it && it.lines; const s = typeof l === 'function' ? l() : l; return typeof s === 'string' ? s : (n.line || ''); }
function twTalk(it) {
  const n = TW.svc[it.id], town = ZONES[n.zone].town || ZONES[n.zone].name, nm = n.name;
  if (n.svc === 'gem') { RSX.ttl = nm + ' · 접두사 · 연마석'; TW_SPEAK = { name: nm, place: town + ' · 세공소', body: twLines(n, it) + '<p>장비에 <b>접두사</b>를 새기거나 바꿔 주고, 소켓을 뚫어 보석을 박아 드립니다.</p>' };
    try { gemTalk(); } finally { TW_SPEAK = null; } }
  else if (n.svc === 'smith') { RSX.ttl = nm + ' · 무기 단련'; TW_SPEAK = { name: nm, place: town + ' · 대장간', body: twLines(n, it) + (n.spr === 'door' ? '<p>무기를 단련하거나 장비를 골라 강화할 수 있습니다. 강화석이 필요하고, 실패해도 장비는 깨지지 않습니다.</p>' : '<p>무기를 단련하거나 장비를 골라 강화해 줄 수 있어. 강화석이 있어야 하고, 실패해도 장비는 깨지지 않아.</p>') };
    try { openShop('hana'); } finally { TW_SPEAK = null; } }
  else { DLG_MODE = 'npc'; showDialog(nm, town + ' · 상점', twLines(n, it) + '<p>물약과 쓸 만한 물건을 팝니다.</p>', [
    { label: '물건 사기', fn: () => { closeDialog(); const tt = n.spr === 'door' ? nm : nm + ' · 상점'; RSX.ttl = tt; openShop('toby'); RSX.ttl = tt; } }, { label: '닫기', ghost: true, fn: closeDialog }]); }
}
{ const oi = openInteract; openInteract = function (it) { RSX.ttl = null;
    if (it && TW.svc[it.id]) { const s = storyCur && storyCur(); if (!(s && s.t === 'talk' && s.npc === it.id)) { twTalk(it); return; } }
    return oi.apply(this, arguments); }; }
// 미니맵 가게 표시
TW.mini = () => { const o = {}; for (const id in TW.svc) { const n = TW.svc[id]; o[id] = n.svc === 'gem' ? ['gem', '세공소'] : n.svc === 'smith' ? ['anvil', '대장간'] : ['bag', '상점']; } return o; };
// 네르의 등불탑: 꼭대기 화로에 실제 불꽃
{ const dp = drawProp; drawProp = function (c, o) { const r = dp.apply(this, arguments);
    const F = o && o.twmark && (o.spr === 'tw_c6_mark' ? [.9, .62] : o.twfire);
    if (F && SPR[o.spr] && typeof sgFire === 'function') { const S = SPR[o.spr], sc = o.sc || 1, X = isoX(o.x + o.w, o.y + o.d), Y = isoY(o.x + o.w, o.y + o.d) - S.h * sc * F[0];
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(X, Y - 10, 2, X, Y - 10, 100); g.addColorStop(0, 'rgba(255,170,80,.45)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(X - 100, Y - 110, 200, 200); c.restore();
      sgFire(c, X, Y + 6, F[1], 1, .3, time, 1); }
    return r; }; }
// 마을 안에는 부술 거리(바위 · 수레 · 나무)를 두지 않는다
{ const bs = brkSpawn; brkSpawn = function () { if (TWC[zoneId]) { BRK = []; BRK_RUB = []; return; } return bs.apply(this, arguments); }; }
// 가게 창 제목: 이 마을 가게 사람 이름으로
{ const rs = rsxShop; rsxShop = function () { const h = rs.apply(this, arguments); return RSX.ttl && typeof h === 'string' ? h.replace(/(<b>SHOP<\/b><small>)[^<]*(<\/small>)/, '$1' + RSX.ttl + '$2') : h; }; }

// 아인샘의 물웅덩이: 메마른 샘 바닥에 얕게 고인 물. 젖은 모래 둘레, 잔물결, 자갈 몇 개
{ const dp = drawProp; drawProp = function (c, o) { if (o && o.k === 'twpond') { try { twPond(c, o); } catch (e) { } return; } return dp.apply(this, arguments); }; }
function twPond(c, o) {
  const S = (x, y) => [isoX(x, y), isoY(x, y)], sd = o.seed, R0 = 2.15;
  const rad = (a, k) => R0 * k * (1 + .16 * Math.sin(3 * a + sd) + .09 * Math.sin(5 * a + sd * 2) + .05 * Math.sin(7 * a + 1.3));
  const ring = k => { const p = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, r = rad(a, k); p.push(S(o.cx + Math.cos(a) * r * 1.15, o.cy + Math.sin(a) * r * .95)); } return p; };
  const path = p => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  c.save();
  path(ring(1.55)); c.fillStyle = 'rgba(70,46,24,.16)'; c.fill();          // 축축한 모래 테두리
  path(ring(1.25)); c.fillStyle = 'rgba(64,42,22,.26)'; c.fill();
  path(ring(1.0)); const [qx, qy] = S(o.cx, o.cy), g = c.createRadialGradient(qx, qy - 6, 4, qx, qy, 120);
  g.addColorStop(0, 'rgba(46,72,70,.9)'); g.addColorStop(.6, 'rgba(70,98,90,.82)'); g.addColorStop(1, 'rgba(118,128,104,.55)'); c.fillStyle = g; c.fill();
  c.save(); path(ring(1.0)); c.clip();                                      // 하늘빛 반사와 잔물결
  const sky = c.createLinearGradient(qx - 120, qy - 60, qx + 120, qy + 60); sky.addColorStop(0, 'rgba(200,215,210,.18)'); sky.addColorStop(1, 'rgba(200,215,210,0)'); c.fillStyle = sky; c.fillRect(qx - 160, qy - 90, 320, 180);
  c.strokeStyle = 'rgba(225,235,225,.12)'; c.lineWidth = 1;
  for (let i = 0; i < 6; i++) { const ph = (time * .35 + i / 6) % 1, rr = 10 + ph * 70; c.globalAlpha = (1 - ph) * .8; c.beginPath(); c.ellipse(qx + Math.sin(i * 2.1 + sd) * 30, qy + Math.cos(i * 1.7) * 12, rr, rr * .5, 0, 0, TAU); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
  path(ring(1.0)); c.strokeStyle = 'rgba(236,214,170,.32)'; c.lineWidth = 1.4; c.stroke();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + sd, r = rad(a, 1.08) * (1 + (i % 3) * .06), [x, y] = S(o.cx + Math.cos(a) * r * 1.15, o.cy + Math.sin(a) * r * .95), w = 4 + (i * 7 % 5);
    c.fillStyle = 'rgba(40,30,22,.35)'; c.beginPath(); c.ellipse(x + 1, y + 2, w, w * .45, 0, 0, TAU); c.fill();
    c.fillStyle = i % 2 ? '#a89478' : '#8c7a62'; c.beginPath(); c.ellipse(x, y, w, w * .5, 0, 0, TAU); c.fill(); }
  c.restore();
}

// 카르세드: 광장 없는 상업 · 광산 도시. 길이 먼저 있고, 건물은 모두 길을 따라 줄을 맞춰 선다.
//   큰길(동서) · 남쪽 광산 길 · 북쪽 뒷골목 · 남쪽 뒷골목 · 남북 샛길 둘.
//   집은 4칸마다 하나(3칸 집 + 1칸 골목 틈), 한 줄의 집은 모두 같은 쪽(앞면이 길)을 보고, 집 모양은 정해진 순서로 돈다.
function twStreet(z, T, put) {
  // 집은 한 집안(같은 목골조 · 붉은 기와) 그림만 쓴다. 그림마다 문이 난 쪽이 달라서, 문이 모두 앞(남서쪽) 길을 보도록 b · d는 뒤집는다
  const SEQ = [['c3r_house_a', 0], ['c3r_house_b', 0], ['c3r_house_c', 0], ['c3r_house_d', 1], ['c3r_house_c', 0], ['c3r_house_a', 0], ['c3r_house_b', 0]];   // 박공(세모 지붕 끝)이 모두 같은 쪽을 보도록: d만 그림이 반대라 뒤집는다   // c3r_*: 같은 집 그림의 지붕만 밝은 붉은 기와로 다시 칠한 것
  let si = 0; const H = () => SEQ[si++ % SEQ.length];
  const at = (k, x, y, f, fl) => { const o = put(k, x, y, f, f, { twhouse: /house/.test(k) ? 1 : 0, flip: !!fl }, 0);
    if (o && /tw_c3_(gem|smithy|store)/.test(k)) { const key = /gem/.test(k) ? 'gem' : /store/.test(k) ? 'store' : 'smith'; T.bld[key] = o; o.label = key === 'gem' ? '세공소' : key === 'store' ? '상점' : '대장간'; } return o; };
  const pick = k => k === 'H' ? H() : [k, 0];
  const front = (yb, list) => { for (const [k, x, f] of list) { const [kk, fl] = pick(k); at(kk, x, yb - f + 1, f, fl); } };   // 건물 앞줄이 yb (그 아래 칸이 길)
  const back = (yt, list) => { for (const [k, x, f] of list) { const [kk, fl] = pick(k); at(kk, x, yt, f, fl); } };            // 건물 윗줄이 yt (그 위 칸이 길)
  // 큰길 북쪽: 가운데에 대장간 · 세공소 · 상점, 양옆으로 같은 간격의 집
  front(60, [['H', 37, 3], ['tw_c3_smithy', 41, 4], ['tw_c3_gem', 50, 3], ['tw_c3_store', 54, 4], ['H', 59, 3], ['H', 63, 3], ['H', 67, 3], ['H', 71, 3], ['H', 75, 3], ['H', 82, 3], ['H', 86, 3]]);
  // 북쪽 뒷골목 너머: 가운데 부자 저택 · 상인 조합 · 금고
  si = 2; front(53, [['H', 37, 3], ['H', 41, 3], ['H', 50, 3], ['bld_mansion', 54, 4], ['prop_guildhall', 59, 4], ['bld_bank', 64, 4], ['H', 69, 3], ['H', 73, 3], ['H', 82, 3], ['H', 86, 3]]);
  // 큰길 남쪽: 네거리 양옆은 빵집 · 장터 좌판, 그 밖은 집
  si = 4; back(67, [['H', 37, 3], ['H', 41, 3], ['H', 50, 3], ['c3r_bakery', 54, 3], ['H', 70, 3], ['H', 74, 3], ['H', 82, 3], ['H', 86, 3]]);
  put('prop_stall_b', 66, 67, 2, 2, {}, 0);   // 서쪽 좌판 자리는 비워 세공사 하이람이 선다
  T.npcFix = { hiram: [60, 68] };
  // 남쪽 뒷골목 아래
  si = 1; back(72, [['H', 38, 3], ['H', 42, 3], ['H', 50, 3], ['H', 54, 3], ['H', 58, 3], ['H', 67, 3], ['H', 71, 3], ['H', 75, 3], ['H', 82, 3], ['H', 86, 3]]);
}

/* ---------- 네르: 바위 위 등대 · 바닷물이 바위 · 건물 그림 위로 번지지 않게 ---------- */
// 마을 남쪽 갯바위 위에 등대를 세운다 (바위 꼭대기에 있던 소나무 · 갈대 · 통나무 · 횃불은 걷어 낸다)
function twLighthouse() {
  const x0 = 65, y0 = 81, f = 3, lift = 150, sc = .6;   // 그리는 차례가 바위보다 뒤가 되도록 앞 칸에 두고, 그만큼 끌어올려 바위 윗면 한가운데에 선다   // 갯바위 윗면은 바닥보다 95px쯤 솟아 그려진다: 등대도 그만큼 올려 바위 위에 서게   // 6장 바닷가의 둥근 돌 등대 그림(prop6_light)을 갯바위 위에
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k !== 'prop' || !o.spr) continue; if (o.x >= x0 - 1 && o.x <= x0 + f && o.y >= y0 - 1 && o.y <= y0 + f && !/cliff/.test(o.spr)) statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) { const l = LAMPS[k]; if (l.x >= x0 - 1 && l.x <= x0 + f + 1 && l.y >= y0 - 1 && l.y <= y0 + f + 1) LAMPS.splice(k, 1); }
  if (typeof C6_TORCHES !== 'undefined') for (let k = C6_TORCHES.length - 1; k >= 0; k--) if (!LAMPS.includes(C6_TORCHES[k])) C6_TORCHES.splice(k, 1);

  propAt('prop6_light', x0, y0, f, f, 1, { lhouse: 1, oy: 10 - lift, sc });
  LAMPS.push({ k: 'lamp', x: x0 + 1.5, y: y0 + 1.5, z: 260, r: 200, a: .5 });
  TWC.c6town.lh = { x: x0 + f, y: y0 + f, oy: 10 - lift, sc };
}
{ const t0 = twGen; twGen = function (z) { const r = t0.apply(this, arguments); if (z === 'c6town') try { twLighthouse(); } catch (e) { console.warn('lighthouse', e); } return r; }; }
// 등대 불빛: 꼭대기에서 바다 쪽으로 천천히 도는 빛줄기
if (typeof C6POST !== 'undefined') C6POST.push((c) => { if (zoneId !== 'c6town') return; const L = TWC.c6town.lh, S = SPR.prop6_light; if (!L || !S) return;
  const X = isoX(L.x, L.y), Y = isoY(L.x, L.y) + L.oy - S.h * L.sc * .83, a = time * .45, len = 900;   // 등불 칸: 그림 꼭대기에서 17% 아래
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const s of [1, -1]) { const ang = a + (s < 0 ? Math.PI : 0), w = .16, g = c.createRadialGradient(X, Y, 6, X, Y, len);
    g.addColorStop(0, 'rgba(255,214,150,.34)'); g.addColorStop(.35, 'rgba(255,200,130,.12)'); g.addColorStop(1, 'rgba(255,190,120,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.ellipse(X, Y, len, len * .5, 0, ang - w, ang + w); c.closePath(); c.fill(); }
  const gl = c.createRadialGradient(X, Y, 2, X, Y, 70); gl.addColorStop(0, 'rgba(255,220,160,.6)'); gl.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gl; c.fillRect(X - 70, Y - 70, 140, 140);
  c.restore(); });
// 파도 · 거품 · 너울은 바닥 높이의 물이므로, 바위 · 건물 · 나무 그림 위에는 그리지 않는다 (그림 모양대로 지운다)
// 2026-12-22 최적화: 물결 층마다 따로 화면 크기 판에 그리고 지우던 것을 한 판에 모아 한 번만 지우고 한 번만 덮는다
if (typeof C6POST !== 'undefined') { const FS = C6POST.filter(f => /C6WV\.sea|C6LG/.test(f.toString())); if (FS.length) { const k = C6POST.indexOf(FS[0]); for (const f of FS) C6POST.splice(C6POST.indexOf(f), 1);
  const f = (g) => { for (const h of FS) { g.save(); h(g); g.restore(); } };
  C6POST.splice(k, 0, function (c) { if (zoneId !== 'c6town') return f(c);
    const cv = c.canvas, off = TW.seaCv || (TW.seaCv = document.createElement('canvas')); if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
    const g = off.getContext('2d'), T0 = c.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, off.width, off.height); g.setTransform(T0);
    f(g); g.setTransform(T0); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
    for (const o of statics) { if (o.k !== 'prop' || !o.spr || o.surf) continue; const S = SPR[o.spr]; if (!S || S.h < 30) continue;
      const ax = isoX(o.x + o.w, o.y + o.d), ay = isoY(o.x + o.w, o.y + o.d) + (o.oy ?? (o.w > 1 ? 10 : 6)); if (ax < -S.w || ax > VW + S.w || ay < -20 || ay - S.h > VH) continue;
      const k2 = o.sc || 1; g.save(); g.translate(ax, ay); if (o.flip) g.scale(-1, 1); g.drawImage(S.img, -S.w * k2 / 2, -S.h * k2, S.w * k2, S.h * k2); g.restore(); }
    // 갯바위(바위 바닥 칸)는 높이 솟아 그려지므로, 그 뒤쪽 4칸까지의 물 무늬는 바위 위로 올라오지 않게 지운다 (앞쪽 바위 발치의 물은 그대로)
    if (!TW.cragCells) { TW.cragCells = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (tile[y * N + x] === 4) TW.cragCells.push([x, y]); TW.cragZone = zoneId; }
    if (TW.cragZone !== zoneId) { TW.cragCells = null; } else { g.beginPath(); for (const [x, y] of TW.cragCells) { const X = isoX(x + .5, y + .5), Y = isoY(x + .5, y + .5); if (X < -300 || X > VW + 300 || Y < -300 || Y > VH + 300) continue;
      for (let a = -4; a <= 0; a++) for (let b = -4; b <= 0; b++) { const xx = x + a, yy = y + b; if (tile[yy * N + xx] === 4 && (a || b)) continue; const X2 = isoX(xx + .5, yy + .5), Y2 = isoY(xx + .5, yy + .5); g.moveTo(X2, Y2 - HH * 1.08); g.lineTo(X2 + HW * 1.08, Y2); g.lineTo(X2, Y2 + HH * 1.08); g.lineTo(X2 - HW * 1.08, Y2); g.closePath(); } }
      g.fillStyle = '#000'; g.fill(); }
    g.globalCompositeOperation = 'source-over'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(off, 0, 0); c.restore(); }); } }
{ const lz = loadZone; loadZone = function () { TW.cragCells = null; return lz.apply(this, arguments); }; }

// 등대는 그림을 줄여 그린다 (바위 크기에 맞게)
{ const dp = drawProp; drawProp = function (c, o) { if (o && o.lhouse && SPR[o.spr]) { const ax = isoX(o.x + o.w, o.y + o.d), ay = isoY(o.x + o.w, o.y + o.d) + (o.oy || 0); drawSpr(c, o.spr, ax, ay, { scale: o.sc || 1, flip: o.flip }); return; } return dp.apply(this, arguments); }; }
