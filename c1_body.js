/* ===== 1장 · 시드는 숲 새 맵 (2026-12-12) =====================================================================
   하울 마을(64×64)을 가운데에 두고, 1권역 '하울 변경 숲'의 사냥 지역 네 곳(각 128×128)이 둘레를 돈다.
   마을 서문 → 벌목장 숲길, 북문 → 버려진 농가 들판, 동문 → 옛 묘지 언덕, 남문 → 잿빛 전장(끝에 선돌 공터, 기사단장 자리: 지금은 시듦의 군주가 대신).
   이웃한 지역끼리도 길이 이어져 한 바퀴 돌 수 있다. 이야기 지점(spots)은 다음 단계의 퀘스트가 쓴다. */
const C1_TOWN = 'c1town';
// every gate: where it stands and which gate of which zone it leads to
const C1_GATES = {
  c1town: { W: [2.6, 64, 'c1saw', 'T'], N: [64, 2.6, 'c1farm', 'T'], E: [125.4, 64, 'c1grave', 'T'], S: [64, 125.4, 'c1seed', 'T'] },
  c1saw: { T: [125.4, 64, 'c1town', 'W'], A: [100, 2.6, 'c1d1', 'T'], B: [100, 125.4, 'c1d4', 'A'] },
  c1farm: { T: [64, 125.4, 'c1town', 'N'], B: [2.6, 100, 'c1d1', 'A'], A: [125.4, 100, 'c1d2', 'T'] },
  c1grave: { T: [2.6, 64, 'c1town', 'E'], B: [28, 2.6, 'c1d2', 'A'], A: [28, 125.4, 'c1d3', 'T'] },
  c1seed: { T: [64, 2.6, 'c1town', 'S'], A: [125.4, 28, 'c1d3', 'A'], B: [2.6, 28, 'c1d4', 'T'] },
  // the four underground passages, one in each corner cell between two fields (entered from one, come out in the other)
  c1d1: { T: [100, 125.4, 'c1saw', 'A'], A: [125.4, 100, 'c1farm', 'B'] },
  c1d2: { T: [2.6, 100, 'c1farm', 'A'], A: [28, 125.4, 'c1grave', 'B'] },
  c1d3: { T: [28, 2.6, 'c1grave', 'A'], A: [2.6, 28, 'c1seed', 'A'] },
  c1d4: { T: [125.4, 28, 'c1seed', 'B'], A: [100, 2.6, 'c1saw', 'B'] }
};
const C1_SIZE = { c1town: 128, c1saw: 128, c1farm: 128, c1grave: 128, c1seed: 128, c1d1: 128, c1d2: 128, c1d3: 128, c1d4: 128 };
// a little way inside a gate, toward the middle of its map: where a traveller arrives
function c1Arrive(zone, key) { const g = C1_GATES[zone][key], c = C1_SIZE[zone] / 2, dx = c - g[0], dy = c - g[1], l = Math.hypot(dx, dy) || 1; return { x: g[0] + dx / l * 3, y: g[1] + dy / l * 3 }; }
function c1Portals(zone) {
  for (const [key, [x, y, to, tk]] of Object.entries(C1_GATES[zone])) {
    const under = C1Z[to].cave && !C1Z[zone].cave, nm = (to === C1_TOWN ? '하울 마을' : C1Z[to].name) + (under ? ' (지하)' : '');
    statics.push({ k: 'portal', id: 'c1g_' + zone + key, to, at: c1Arrive(to, tk), name: nm, x, y, reach: 1.3, ax: x, ay: y, hh: 40, hw: 50, hue: to === C1_TOWN ? '255,214,150' : C1Z[to].cave ? '190,170,230' : '190,230,160' });
  }
}
// tiles next to a placed prop (so no tree grows into a house)
function c1Occ(m) { const o = new Uint8Array(N * N); for (const p of statics) { if (p.k !== 'prop' || !p.w) continue; for (let y = Math.floor(p.y - m); y < p.y + p.d + m; y++) for (let x = Math.floor(p.x - m); x < p.x + p.w + m; x++) if (x >= 0 && y >= 0 && x < N && y < N) o[y * N + x] = 1; } return o; }
const c1LineD = (pts, x, y) => { let d = 1e9; for (let k = 0; k + 1 < pts.length; k++) d = Math.min(d, segDist(x, y, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1])); return d; };
// a road through control points, bent a little between them
function c1Wave(R, pts, amp) {
  const out = [];
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = dxy(ax, ay, bx, by) || 1, n = Math.max(2, Math.ceil(L / 2.5)), nx = -(by - ay) / L, ny = (bx - ax) / L, ph = R() * 6, a = amp * Math.min(1, L / 24);
    for (let s = 0; s < n; s++) { const f = s / n, w = Math.sin(f * Math.PI) * Math.sin(f * Math.PI * 2 + ph) * a; out.push([ax + (bx - ax) * f + nx * w, ay + (by - ay) * f + ny * w]); }
  }
  out.push(pts.at(-1)); return out;
}

/* ---------- 하울 마을 (64×64) ----------
   디아블로 4식 촘촘한 마을: 한가운데 엘의 제단 광장, 광장 둘레 네 모퉁이에 시설 마당(대장간·상점·치료소·조련사 우리),
   광장에서 사방으로 구불구불한 길이 바로 뻗어 나가 마을 밖 지역으로 이어진다. 길과 마당 말고는 집·소품·숲으로 채워 빈 땅이 없다. */
const C1T = { C: 64, yards: [{ id: 'smith', x: 57.6, y: 57.6, r: 2.7 }, { id: 'shop', x: 70.4, y: 57.6, r: 2.7 }, { id: 'heal', x: 70.4, y: 70.4, r: 2.7 }, { id: 'pen', x: 57.6, y: 70.4, r: 3.1 }] };
function genC1Town() {
  // the outskirts first: paths, clearings and woods over the whole cell, kept out of the village box in the middle
  const O = 32, BN = 64, inBox = (x, y, m) => x > O - m && x < O + BN + m && y > O - m && y < O + BN + m;
  const ends = [[O - 1.5, O + 32], [O + 32, O - 1.5], [O + BN + 1.5, O + 32], [O + 32, O + BN + 1.5]];
  c1Web({ seed: 4471, theme: 'farm', root: 'W', nofire: 1, fields: 4, base: 0, alt: 9, dirt: .7, lake: .86, gap: 15, blob: [4, 7], corr: [2.8, 3.8], lv: [1, 2], mons: [['zom1', 'dog1'], ['zom1', 'skl1', 'dog1']], maxE: 30, deg: 3, wither: [0, .05],
    spots: [...ends.map(([x, y], k) => ({ id: 'e' + k, x, y, r: 1.8, t: 1 })), ...(typeof HUB_EXITS !== 'undefined' ? HUB_EXITS.map(e => ({ id: e.id, name: e.name, x: e.x, y: e.y, r: 3, t: 9 })) : [])], avoid: (x, y, m) => inBox(x, y, m) });
  ZONE.spots = []; ZONE.web = 0;
  // the old roads out of 하울 (to the other chapters) stand in the outskirts
  if (typeof HUB_EXITS !== 'undefined') for (const e of HUB_EXITS) statics.push(Object.assign({ k: 'portal', reach: 1.2, ax: e.x, ay: e.y, hh: 40, hw: 50 }, e));
  // then clear the box for the village
  for (let k = statics.length - 1; k >= 0; k--) { const o = statics[k]; if (o.k !== 'portal' && inBox(o.x, o.y, 0)) statics.splice(k, 1); }
  for (let k = LAMPS.length - 1; k >= 0; k--) if (inBox(LAMPS[k].x, LAMPS[k].y, 0)) LAMPS.splice(k, 1);
  for (let y = O; y < O + BN; y++) for (let x = O; x < O + BN; x++) { const i = y * N + x; block[i] = 0; treeTile[i] = 0; }
  const R = mulberry32(4407), nF = makeNoise(71, 5), nV = makeNoise(9, 2), nP = makeNoise(17, 3), C = O + 32;
  // the streets: from the square out to the box's four sides, bending as they go (the outskirts paths meet them there)
  const streets = [[O + 2.6, C], [C, O + 2.6], [O + BN - 2.6, C], [C, O + BN - 2.6]].map(([x, y], k) => { const dx = x - C, dy = y - C, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, b = (R() < .5 ? -1 : 1) * (3 + R() * 2);
    return c1Wave(R, [[C + dx / l * 4, C + dy / l * 4], [C + dx * .4 + nx * b, C + dy * .4 + ny * b], [C + dx * .72 - nx * b * .6, C + dy * .72 - ny * b * .6], [x - dx / l * 7, y - dy / l * 7], [x, y], ends[k]], 2.2); });
  // the yards of the four services, at the corners of the square
  const yards = C1T.yards;
  const walk = new Uint8Array(N * N), distC = (x, y) => dxy(x, y, C, C);
  for (let y = O; y < O + BN; y++) for (let x = O; x < O + BN; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5, d = distC(cx, cy);
    const sq = d < 4.6 + (nP(x, y) - .5) * 1.6, st = streets.some(r => c1LineD(r, cx, cy) < (d < 14 ? 2.1 : 1.9)), yd = yards.some(Y => dxy(cx, cy, Y.x, Y.y) < Y.r + (nP(x, y) - .5) * .8);
    let t = d > 26 + (nF(x, y) - .5) * 4 ? 4 : 0;
    if (sq || yd) { t = 2; walk[i] = 1; } else if (st) { t = d < 9 ? 2 : 1; walk[i] = 1; } else if (d < 15 && nF(x, y) > .45) t = 9;
    tile[i] = t; const v = nV(x, y); tcol[i] = `hsl(${80 + v * 20},25%,${26 + v * 6}%)`;
  }
  // 엘의 제단 in the middle of the square, six lamps around it
  for (let yy = C - 1; yy < C + 1; yy++) for (let xx = C - 1; xx < C + 1; xx++) block[yy * N + xx] = 1;
  statics.push({ k: 'prop', spr: 'tower', x: C - 1, y: C - 1, w: 2, d: 2 });
  for (let k = 0; k < 6; k++) { const a = (k + .5) * TAU / 6; LAMPS.push({ k: 'lamp', x: C + Math.cos(a) * 3.6, y: C + Math.sin(a) * 3.6, z: 37, r: 60, a: .32 }); }
  // a lamp at each street's mouth and along the streets
  for (const r of streets) for (const f of [.25, .55]) { /* the lamp at .8 went: the entrance pair stands there now */ const [sx, sy] = r[Math.floor(f * (r.length - 1))], [qx, qy] = r[Math.min(r.length - 1, Math.floor(f * (r.length - 1)) + 1)], l = Math.hypot(qx - sx, qy - sy) || 1; LAMPS.push({ k: 'lamp', x: sx - (qy - sy) / l * 1.9, y: sy + (qx - sx) / l * 1.9, z: 37, r: 60, a: .26 }); }
  LAMPS.forEach(l => statics.push(l));
  const free = (x, y, w, d) => { for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { if (xx < O + 1 || yy < O + 1 || xx > O + BN - 2 || yy > O + BN - 2) return false; const j = yy * N + xx; if (walk[j] || block[j]) return false; } return true; };
  const put = (spr, x, y, w, d, o) => { x = Math.round(x); y = Math.round(y); if (!free(x, y, w, d)) return false; propAt(spr, x, y, w, d, 1, o || {}); return true; };
  // each service's building stands just behind its yard, facing the square
  const back = (Y, dist, w) => [Y.x + Math.sign(Y.x - C) * dist - w / 2, Y.y + Math.sign(Y.y - C) * dist - w / 2];
  { const Y = yards[0], [bx, by] = back(Y, 3.6, 3); put('bld_smithy', bx, by, 3, 3); put('prop_orepile', Y.x - 3.4, Y.y + .4, 1, 1); }
  { const Y = yards[1], [bx, by] = back(Y, 4, 4); put('bld_l_store', bx, by, 4, 4, { court: 2 }); put('prop_stall_a', Y.x + 1.2, Y.y - 3.2, 1, 1, { flip: true }); put('prop_stall_b', Y.x + 3.2, Y.y - 1.2, 1, 1, { flip: true }); }
  { const Y = yards[2], [bx, by] = back(Y, 3.6, 3); put('bld_house_d', bx, by, 3, 3, { flip: true }); // 2026-12-14: one vegetable field (four beds, 4×4) on the house's door side, front right, on tilled ground
    { const hx = Math.round(bx), hy = Math.round(by), fx = hx + 5, fy = hy;
      for (let yy = fy; yy < fy + 4; yy++) for (let xx = fx; xx < fx + 4; xx++) { const j = yy * N + xx; walk[j] = 0; block[j] = 0; }
      if (free(fx, fy, 4, 4)) { for (const [dx, dy] of [[0, 0], [2, 0], [0, 2], [2, 2]]) propAt('prop_crops', fx + dx, fy + dy, 2, 2, 1);
        for (let yy = fy - 1; yy < fy + 5; yy++) for (let xx = fx - 1; xx < fx + 5; xx++) { const j = yy * N + xx; if (!block[j] || (xx >= fx && xx < fx + 4 && yy >= fy && yy < fy + 4)) { tile[j] = 0; if (!block[j]) walk[j] = 1; } } }
      else console.warn('c1town: no room for the field'); }
    // one lawn joins the house and its field (the yard stones and the streets stay as they are)
    { const hx = Math.round(bx), hy = Math.round(by), lcx = hx + 4, lcy = hy + 2, hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };   // 2026-12-15: a rounded, uneven lawn instead of a cut-out diamond
      for (let yy = hy - 2; yy <= hy + 6; yy++) for (let xx = hx - 2; xx <= hx + 10; xx++) { const e = ((xx + .5 - lcx) / 6.4) ** 2 + ((yy + .5 - lcy) / 4.3) ** 2; if (e > .82 + hsh(xx, yy) * .36) continue; const j = yy * N + xx; if (walk[j] || block[j]) continue; walk[j] = 1; tile[j] = 0; } } }
  // 여관 「등불 쉼터」 (2026-12-13): a 4×4 inn on the nearest free plot that touches a street, its door on the street side
  { let best = null; const B = (xx, yy) => block[yy * N + xx], Wk = (xx, yy) => walk[yy * N + xx];
    for (let y = C - 18; y < C + 15; y++) for (let x = C - 18; x < C + 15; x++) { const d = dxy(x + 2, y + 2, C, C); if (d < 8 || d > 18 || !free(x, y, 4, 4)) continue;
      let clear = true; for (let yy = y - 1; yy <= y + 4 && clear; yy++) for (let xx = x - 1; xx <= x + 4; xx++) if (B(xx, yy)) { clear = false; break; } if (!clear) continue;
      for (const [sx, sy, nx, ny] of [[x + 2, y + 4, 0, 1], [x + 4, y + 2, 1, 0], [x + 1, y + 4, 0, 1], [x + 4, y + 1, 1, 0]]) {   // the door faces the camera side (south/east)
        if (!(Wk(sx, sy) || Wk(sx + nx, sy + ny))) continue; if (!best || d < best.d) best = { x, y, d, ax: sx + .5, ay: sy + .5 }; } }
    if (best) { propAt('prop_inn', best.x, best.y, 4, 4, 1, { label: '여관 「등불 쉼터」' }); Object.assign(statics[statics.length - 1], { id: 'inn', useA: 1, ax: best.ax, ay: best.ay, reach: 1.6 }); }
    else console.warn('c1town: no room for the inn');
  }
  { const Y = yards[3], [bx, by] = back(Y, 4, 3); put('bld_cabin', bx, by, 3, 3, { flip: true }); put('prop_haystack', Y.x - 3.6, Y.y, 1, 1);
    for (const [fx, fy, w, d, f] of [[-3.6, -2.2, 2, 1, 0], [-1.6, 3.4, 1, 2, 1], [2.2, 3.2, 1, 2, 1]]) put('prop_fence', Y.x + fx, Y.y + fy, w, d, { flip: !!f }); }
  // houses in neat rows on both sides of every street, facing it; past the middle of the street they are burned (the war reached the edge of the village)
  const houses = ['bld_house_a', 'bld_house_b', 'bld_house_c'];
  let built = 0; streets.forEach((st, si) => { let hk = si; for (const side of [si % 2 ? 1 : -1]) { let last = -9; for (let k = 2; k < st.length - 2; k++) {
    const [sx, sy] = st[k], [qx, qy] = st[k + 1], l = Math.hypot(qx - sx, qy - sy) || 1, d = distC(sx, sy); if (d < 6 || d > 21) continue;
    let run = 0; for (let m = last; m < k; m++) if (m >= 0) run += Math.hypot(st[m + 1][0] - st[m][0], st[m + 1][1] - st[m][1]); if (last >= 0 && run < 8.5) continue;
    const nx = -(qy - sy) / l * side, ny = (qx - sx) / l * side, x = Math.round(sx + nx * 3.3 - 1.5), y = Math.round(sy + ny * 3.3 - 1.5);
    if (built >= 7 || !free(x, y, 3, 3)) continue; { let crowd = 0; for (let yy = y - 2; yy < y + 5; yy++) for (let xx = x - 2; xx < x + 5; xx++) if (block[yy * N + xx] && !walk[yy * N + xx]) crowd = 1; if (crowd) continue; } const burned = d > 10 || R() < .35; propAt(burned ? 'bld_ruin' : houses[hk++ % houses.length], x, y, 3, 3, 1, { flip: nx + ny > 0 }); last = k; built++;
    if (burned) for (let yy = y - 1; yy < y + 4; yy++) for (let xx = x - 1; xx < x + 4; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) continue; const j = yy * N + xx; if (!walk[j]) tile[j] = 10; } } } });
  // 2026-12-15: 여관 바로 뒤의 부서진 집을 없애고, 여관을 그 자리로 옮긴다 (여관이 있던 자리는 광장으로 이어지는 빈터가 된다)
  { const iI = statics.findIndex(o => o.id === 'inn'), inn = statics[iI];
    const rI = inn ? statics.findIndex(o => o.spr === 'bld_ruin' && o.y < inn.y && Math.abs(o.x - inn.x) <= 3 && inn.y - o.y <= 8) : -1;
    if (inn && rI >= 0) { const r = statics[rI], unb = (o) => { for (let yy = o.y; yy < o.y + o.d; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) block[yy * N + xx] = 0; };
      unb(r); unb(inn);
      for (let yy = r.y - 1; yy < r.y + r.d + 1; yy++) for (let xx = r.x - 1; xx < r.x + r.w + 1; xx++) { const j = yy * N + xx; if (tile[j] === 10) tile[j] = 0; }   // the scorched ground of the ruin
      for (let yy = inn.y; yy < inn.y + inn.d; yy++) for (let xx = inn.x; xx < inn.x + inn.w; xx++) { const j = yy * N + xx; walk[j] = 1; tile[j] = 2; }   // the old plot joins the square
      const nx = Math.round(r.x + r.w / 2 - 2), ny = Math.round(r.y + r.d - 4);   // the new inn keeps the ruin's front line
      const ok = (() => { for (let yy = ny; yy < ny + 4; yy++) for (let xx = nx; xx < nx + 4; xx++) if (block[yy * N + xx]) return false; return true; })();
      if (ok) { statics.splice(Math.max(rI, iI), 1); statics.splice(Math.min(rI, iI), 1);
        for (let yy = ny; yy < ny + 4; yy++) for (let xx = nx; xx < nx + 4; xx++) { const j = yy * N + xx; walk[j] = 0; }
        // the door on the south side, a short stone path from it to the square
        const ax = nx + 2, ay = ny + 4; for (let yy = ay; yy <= ay + 6; yy++) for (let xx = ax - 1; xx <= ax; xx++) { const j = yy * N + xx; if (block[j]) continue; if (walk[j] && yy > ay + 1) break; walk[j] = 1; if (tile[j] !== 2) tile[j] = 1; }
        propAt('prop_inn', nx, ny, 4, 4, 1, { label: '여관 「등불 쉼터」' }); Object.assign(statics[statics.length - 1], { id: 'inn', useA: 1, ax: ax + .5, ay: ay + .5, reach: 1.6 }); }
      else { for (let yy = r.y; yy < r.y + r.d; yy++) for (let xx = r.x; xx < r.x + r.w; xx++) block[yy * N + xx] = 1; for (let yy = inn.y; yy < inn.y + inn.d; yy++) for (let xx = inn.x; xx < inn.x + inn.w; xx++) { block[yy * N + xx] = 1; walk[yy * N + xx] = 0; } console.warn('c1town: no room to move the inn'); } } }
  // 2026-12-14: 마을 안 비석은 없애고, 마을 뒤편(화면 위쪽, 북서쪽 숲 자락)에 묘지를 따로 둔다 (울타리·등불 없이)
  { const PW = 10, PD = 8; let best = null;
    for (let y = O + 2; y < C - 4; y++) for (let x = O + 2; x < C - 4; x++) {
      const cx = x + PW / 2, cy = y + PD / 2, d = distC(cx, cy); if (d < 16 || d > 27) continue;
      let ok = true; for (let yy = y - 2; yy <= y + PD + 1 && ok; yy++) for (let xx = x - 2; xx <= x + PW + 1; xx++) { const j = yy * N + xx; if (walk[j] || block[j]) { ok = false; break; } }
      for (let yy = y; yy <= y + PD + 4 && ok; yy++) for (let xx = x; xx <= x + PW + 4; xx++) { const j = yy * N + xx; if (block[j]) { ok = false; break; } }   // nothing tall in front of it (a roof would hide the graves)
      if (!ok) continue; const sc = cx + cy + Math.abs(cx - cy) * .8;   // as far back (the top of the screen) as it goes
      if (!best || sc < best.sc) best = { x, y, sc }; }
    if (best) { const { x: gx, y: gy } = best, gr = gy + (PD >> 1) - 1;   // the gate: two tiles in the middle of the east side, facing the square
      for (let yy = gy - 1; yy <= gy + PD; yy++) for (let xx = gx - 1; xx <= gx + PW; xx++) { const j = yy * N + xx; walk[j] = 1; tile[j] = 0; }   // a grass plot, the fence ring included
      // a small chapel at the back, a dead tree in the far corner, three rows of headstones between them and the gate
      propAt('prop_shrine', gx + 1, gy + 2, 1, 1, 1);
      propAt('prop_deadtree', gx, gy, 1, 1, 1, { flip: true, keep: 1 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = gx + 3.2 + c * 1.6 + (R() - .5) * .25, y = gy + .7 + r * 2.4 + (R() - .5) * .3; R(); R(); R();
        propAt('prop_grave', Math.floor(x), Math.floor(y), 1, 1, 1, { keep: 1 }); const o = statics[statics.length - 1]; o.x = x; o.y = y; }   // every headstone faces the same way
      // a dirt path from the open east side to the nearest street (no fence, no lamps: a quiet plot)
      let px = gx + PW + 1, py = gr + 1; for (let k = 0; k < 40; k++) { let hit = false;
        for (let yy = py - 1; yy <= py; yy++) for (let xx = px; xx <= px + 1; xx++) { const j = yy * N + xx; if (block[j]) continue; if (tile[j] === 1 || tile[j] === 2) { if (k > 2) hit = true; } else { walk[j] = 1; tile[j] = 1; } }
        if (hit) break; const dx = C - px, dy = C - py; if (Math.abs(dx) >= Math.abs(dy)) px += Math.sign(dx); else py += Math.sign(dy); }
      ZONE.cemetery = { x: gx, y: gy, w: PW, d: PD };
    } else console.warn('c1town: no room for the cemetery');
  }
  // 2026-12-14: 마을 입구마다(네 길이 마을을 나서는 자리) 길 양옆에 등불 한 쌍
  for (const st of streets) { const n = st.length, [ex, ey] = st[n - 2], [bx, by] = st[n - 4] || st[0], l = Math.hypot(ex - bx, ey - by) || 1, ux = (ex - bx) / l, uy = (ey - by) / l, nx = -uy, ny = ux;
    const mx = ex - ux * 4.5, my = ey - uy * 4.5;
    for (const sd of [-1, 1]) { const L = { k: 'lamp', x: mx + nx * 2 * sd, y: my + ny * 2 * sd, z: 37, r: 66, a: .34 }, ti = Math.floor(L.y) * N + Math.floor(L.x);
      LAMPS.push(L); statics.push(L);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = ti + dy * N + dx; if (!walk[j] && !block[j]) { walk[j] = 1; tile[j] = 1; } }   // a little clearing so no tree swallows the lamp
      block[ti] = 1; walk[ti] = 0; } }
  // 2026-12-15: 통나무집(우리지기 포나네) 앞의 나무 울타리와 그 앞 등불을 없앤다
  { const cab = statics.find(o => o.spr === 'bld_cabin');
    if (cab) { const cx = cab.x + cab.w / 2, cy = cab.y + cab.d / 2;
      for (let i = statics.length - 1; i >= 0; i--) { const o = statics[i];
        if (o.spr === 'prop_fence' && dxy(o.x, o.y, cx, cy) < 7) { for (let yy = o.y; yy < o.y + o.d; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) { const j = yy * N + xx; block[j] = 0; walk[j] = 1; } statics.splice(i, 1); }
        else if (o.k === 'lamp' && dxy(o.x, o.y, cx, cy) < 7.5) { const j = Math.floor(o.y) * N + Math.floor(o.x); block[j] = 0; walk[j] = 1; statics.splice(i, 1); const li = LAMPS.indexOf(o); if (li >= 0) LAMPS.splice(li, 1); } } } }
  // everything left: small clutter near the square, woods farther out, so the streets are all the ground there is
  const occ = c1Occ(1);
  // the heart of the village is one open place: whatever is left near the square becomes square
  for (let y = O; y < O + BN; y++) for (let x = O; x < O + BN; x++) { const i = y * N + x; if (!walk[i] && !block[i] && !occ[i] && distC(x + .5, y + .5) < 26 + (nP(x, y) - .5) * 4) { walk[i] = 1; tile[i] = distC(x + .5, y + .5) < 9 ? 2 : 1; } }
  // a few lone trees on the open ground, well apart, away from the streets and the houses
  for (let y = O + 2; y < O + BN - 2; y++) for (let x = O + 2; x < O + BN - 2; x++) { const i = y * N + x, d = distC(x + .5, y + .5);
    if (true || !walk[i] || occ[i] || d < 13 || R() > .025 || streets.some(r => c1LineD(r, x + .5, y + .5) < 3.5) || tile[i] === 2) continue;
    let near = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (treeTile[i + dy * N + dx] || occ[i + dy * N + dx]) near = 1; if (near) continue;
    walk[i] = 0; block[i] = 1; treeTile[i] = 1; statics.push({ k: 'tree', x: x + .5, y: y + .5, s: .9 + R() * .15, v: R(), mist: false }); }
  for (let y = O; y < O + BN; y++) for (let x = O; x < O + BN; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5, d = distC(cx, cy);
    if (walk[i] || block[i] || occ[i]) continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => walk[(y + b) * N + x + a]);
    block[i] = 1; let near = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (treeTile[(y + dy) * N + x + dx]) near = 1;
    if (near) continue;
    if (d < 15) { { treeTile[i] = 1; statics.push({ k: 'tree', x: cx + (R() - .5) * .2, y: cy + (R() - .5) * .2, s: .85 + R() * .2, v: R(), mist: false }); } continue; }
    if (true) { { block[i] = 1; treeTile[i] = 1; statics.push({ k: 'tree', x: cx + (R() - .5) * .3, y: cy + (R() - .5) * .3, s: .85 + R() * .45, v: R(), mist: false }); } }
    else block[i] = 1;
  }
  // nothing left open but the streets, the square and the yards
  for (let y = O; y < O + BN; y++) for (let x = O; x < O + BN; x++) { const i = y * N + x; if (!walk[i]) block[i] = 1; }
}

/* ---------- 사냥 지역 (128×128): roads between the gates and the story places, woods and water from noise, packs along the way ---------- */
function c1Field(cfg) {
  const R = mulberry32(cfg.seed), nF = makeNoise(cfg.seed + 1, 7), nD = makeNoise(cfg.seed + 2, 9), nV = makeNoise(cfg.seed + 3, 2), nL = makeNoise(cfg.seed + 4, 13), nS = makeNoise(cfg.seed + 5, 6);
  const gates = C1_GATES[zoneId], T = gates.T;
  const roads = cfg.roads.map(r => ({ pts: c1Wave(R, r.pts, r.amp ?? 5), w: r.w || 1.3 }));
  const streams = (cfg.streams || []).map(s => ({ pts: c1Wave(R, s.pts, s.amp ?? 8), w: s.w || 1.4 }));
  const spots = cfg.spots, boss = cfg.boss;
  const rdAt = (x, y) => Math.min(...roads.map(r => c1LineD(r.pts, x, y) - r.w));
  const spAt = (x, y) => Math.min(1e9, ...spots.map(s => dxy(x, y, s.x, s.y) - s.r));
  ZONE.spots = spots;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5, rd = rdAt(cx, cy), sp = spAt(cx, cy), wd = streams.length ? Math.min(...streams.map(s => c1LineD(s.pts, cx, cy) - s.w)) : 9;
    let t = cfg.base;
    if (rd < 0) t = 1;
    else if (wd < 0) { t = 3; block[i] = 1; }
    else if (sp < 0) { const s = spots.find(s => dxy(cx, cy, s.x, s.y) < s.r); t = s.t ?? 9; }
    else if (boss && dxy(cx, cy, boss.x, boss.y) < 7.5) t = 9;
    else if (cfg.lake && nL(x, y) > cfg.lake && rd > 4 && sp > 4 && dxy(cx, cy, T[0], T[1]) > 12) { t = 3; block[i] = 1; }
    else if (cfg.swamp && nS(x, y) > cfg.swamp) t = 10;
    else if (nD(x, y) > (cfg.dirt ?? .64)) t = 9;
    else if (cfg.alt != null && nS(x, y) < .32) t = cfg.alt;
    tile[i] = t; const v = nV(x, y); tcol[i] = `hsl(${80 + v * 20},24%,${24 + v * 6}%)`;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) { block[i] = 1; if (t !== 3) { treeTile[i] = 1; statics.push({ k: 'tree', x: cx, y: cy, s: 1 + R() * .35, v: R(), mist: false }); } }
  }
  // a bridge where a road crosses water
  for (const r of roads) for (let k = 0; k + 1 < r.pts.length; k++) {
    const [ax, ay] = r.pts[k], [bx, by] = r.pts[k + 1];
    for (const s of streams) if (c1LineD(s.pts, ax, ay) < s.w + .3 && !statics.some(o => o.spr === 'bld_bridge' && dxy(o.x, o.y, ax, ay) < 5)) {
      for (let yy = Math.floor(ay - 2); yy <= ay + 2; yy++) for (let xx = Math.floor(ax - 2); xx <= ax + 2; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) continue; const j = yy * N + xx; if (tile[j] === 3 && c1LineD(r.pts, xx + .5, yy + .5) < r.w + .4) { tile[j] = 1; block[j] = 0; } }
      statics.push({ k: 'prop', spr: 'bld_bridge', ground: 1, center: 1, x: ax, y: ay, w: 0, d: 0, flip: Math.abs(bx - ax) > Math.abs(by - ay) });
    }
  }
  // the gates stay open
  for (const [gx, gy] of Object.values(gates)) for (let yy = Math.floor(gy - 3); yy <= gy + 3; yy++) for (let xx = Math.floor(gx - 3); xx <= gx + 3; xx++) {
    if (xx < 0 || yy < 0 || xx >= N || yy >= N || dxy(xx + .5, yy + .5, gx, gy) > 3) continue; const j = yy * N + xx; block[j] = 0; treeTile[j] = 0; if (tile[j] === 3) tile[j] = 1;
  }
  for (let i = statics.length - 1; i >= 0; i--) { const o = statics[i]; if (o.k === 'tree' && Object.values(gates).some(([gx, gy]) => dxy(o.x, o.y, gx, gy) < 3)) statics.splice(i, 1); }
  // a camp fire at the gate from the village: the safe place
  { const a = c1Arrive(zoneId, 'T'); const o = { k: 'brazier', x: a.x + 1.4, y: a.y - 1.4, z: 22, r: 90, a: .5, fire: true }; statics.push(o); LAMPS.push(o); }
  // the story places and their props
  const put = (spr, x, y, w = 1, d = 1, solid = 1, o = {}) => { x = Math.floor(x); y = Math.floor(y); for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) return false; const j = yy * N + xx; if (block[j] || tile[j] === 1 || tile[j] === 3) return false; }
    propAt(spr, x, y, w, d, solid, o); return true; };
  if (cfg.decor) cfg.decor({ R, put, rdAt, spAt });
  if (boss) { for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .2; const mx = boss.x + Math.cos(a) * 4.6, my = boss.y + Math.sin(a) * 4.6; block[Math.floor(my) * N + Math.floor(mx)] = 1; statics.push({ k: 'menhir', x: mx, y: my, h: 22 + (k % 3) * 8 }); } }
  // woods: thicker away from the roads; the farther from the village, the more of them have died
  const far = dxy(0, 0, N, N), occ = c1Occ(1);
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5;
    if (block[i] || tile[i] === 1 || tile[i] === 3 || tile[i] === 2) continue;
    const rd = rdAt(cx, cy), sp = spAt(cx, cy);
    if (rd < 2 || sp < 1.6 || (boss && dxy(cx, cy, boss.x, boss.y) < 9) || Object.values(gates).some(([gx, gy]) => dxy(cx, cy, gx, gy) < 4.5)) continue;
    if (occ[i]) continue;
    const wall = cfg.wall ? cfg.wall(cx, cy) : 0;
    const dens = cfg.tree[0] + (nF(x, y) > cfg.tree[1] ? cfg.tree[2] : 0) + clamp((rd - 6) / 22, 0, 1) * cfg.tree[3] + wall;
    if (R() >= dens) continue;
    const wither = clamp(cfg.wither[0] + dxy(cx, cy, T[0], T[1]) / far * cfg.wither[1], 0, .8);
    if (R() < wither) propAt(R() < .7 ? 'prop_deadtree' : R() < .5 ? 'prop_deadtree2' : 'prop_deadtree3', x, y, 1, 1, 1, { flip: R() < .5 });
    else { block[i] = 1; treeTile[i] = 1; statics.push({ k: 'tree', x: cx + (R() - .5) * .3, y: cy + (R() - .5) * .3, s: .8 + R() * .5, v: R(), mist: false }); }
  }
  // little things on open ground
  for (let k = 0; k < (cfg.scatter || 0); k++) { const x = 2 + R() * (N - 4), y = 2 + R() * (N - 4); if (rdAt(x, y) < 1.5 || spAt(x, y) < 1) continue; const r = R(); put(r < .45 ? 'prop_rocks' : r < .7 ? 'prop_rocks2' : r < .85 ? 'prop_cairn' : 'prop_reeds', x, y, 1, 1, r < .85 ? 1 : 0, { flip: R() < .5 }); }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (tile[i] !== 3) { let w = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (tile[(y + dy) * N + x + dx] === 3) w = 1; if (w && !block[i] && R() < .16) propAt('prop_reeds', x, y, 1, 1, 0, { flip: R() < .5 }); } }
  // packs: along the roads and in the places off them; stronger the farther from the village
  BM.packs = []; const Tl = cfg.mons, maxD = Math.max(...Object.values(gates).map(([gx, gy]) => dxy(gx, gy, T[0], T[1])), boss ? dxy(boss.x, boss.y, T[0], T[1]) : 0);
  const okPack = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); return x > 3 && y > 3 && x < N - 3 && y < N - 3 && !block[i] && tile[i] !== 3 && dxy(x, y, T[0], T[1]) > 15 && !(boss && dxy(x, y, boss.x, boss.y) < 10) && !BM.packs.some(p => dxy(p.x, p.y, x, y) < 7.5); };
  const addPack = (x, y, big) => { const f = clamp(dxy(x, y, T[0], T[1]) / maxD, 0, 1), tier = Tl[Math.min(Tl.length - 1, Math.floor(f * Tl.length))].filter(t => MT[t]); if (!tier.length) return;
    BM.packs.push({ x, y, r: big ? 3.2 : 2.6, n: (big ? 8 : 5) + Math.floor(R() * 5), types: tier, lvl: cfg.lv[0] + Math.round(f * (cfg.lv[1] - cfg.lv[0])), lead: R() < (big ? .6 : .18) ? tier[tier.length - 1] : null, on: 0 }); };
  for (const r of roads) for (let k = 0; k < r.pts.length; k += 3) { const [x, y] = r.pts[k], a = R() * TAU, o = 4 + R() * 5, px = x + Math.cos(a) * o, py = y + Math.sin(a) * o; if (okPack(px, py)) addPack(px, py, false); }
  for (const s of spots) if (s.pack && okPack(s.x, s.y)) addPack(s.x, s.y, true);
  for (let n = 0; n < 220 && BM.packs.length < cfg.packs; n++) { const x = 4 + R() * (N - 8), y = 4 + R() * (N - 8); if (rdAt(x, y) < 16 && okPack(x, y)) addPack(x, y, false); }
  c1Portals(zoneId);
}

/* ---------- the four fields ---------- */
/* ---------- 거미줄 길 (2026-12-12): 공터와 공터를 여러 갈래 통로로 잇고 고리처럼 돌아 나오게 ----------
   1) 출구·이야기 지점·보스 자리에 공터를 두고, 그 사이를 무작위 공터로 채운다(서로 떨어지게)
   2) 가까운 공터끼리 잇는 통로: 먼저 모두 이어지게(최소 연결), 그다음 공터마다 2~3갈래 더(고리가 생김)
   3) 마을 쪽 출구에서 주요 지점까지 가는 통로만 큰길(흙길)이 깔리고, 나머지는 맨땅 오솔길
   4) 통로와 공터 말고는 모두 막힌다: 가장자리는 나무·소품으로 눈에 보이게, 안쪽은 덤불·물·지역 소품 */
const C1_THEME = {
  forest: { edge: [[.92, 'tree'], [.08, 'prop_deadtree']], deep: .38 },
  farm: { edge: [[.88, 'tree'], [.12, 'prop_deadtree']], deep: .2, crops: .55 },
  grave: { edge: [[.6, 'tree'], [.4, 'prop_deadtree']], deep: .3 },
  battle: { edge: [[.62, 'tree'], [.38, 'prop_deadtree']], deep: .25 },
  cave: { edge: [[.6, 'prop_rocks'], [.4, 'prop_rocks2']], deep: 0, edgeP: .45 }
};
function c1Web(cfg) {
  const R = mulberry32(cfg.seed), nD = makeNoise(cfg.seed + 2, 9), nV = makeNoise(cfg.seed + 3, 2), nL = makeNoise(cfg.seed + 4, 13), nW = makeNoise(cfg.seed + 6, 3), nS = makeNoise(cfg.seed + 5, 6);
  const gates = C1_GATES[zoneId], spots = cfg.spots, boss = cfg.boss, TH = C1_THEME[cfg.theme], RT = cfg.root || 'T', avoid = cfg.avoid || (() => false);
  ZONE.spots = spots; ZONE.web = 1;
  // 1) the clearings
  const nodes = [], add = (x, y, r, kind, ref) => (nodes.push({ x, y, r, kind, ref, deg: 0 }), nodes.length - 1);
  const gi = {}; for (const k of Object.keys(gates)) { const a = c1Arrive(zoneId, k); gi[k] = add(a.x, a.y, 3.6, 'gate', k); }
  for (const sp of spots) add(sp.x, sp.y, sp.r + 1.2, 'spot', sp);
  if (boss) add(boss.x, boss.y, 8.5, 'boss');
  for (let n = 0; n < 4000; n++) { const x = 9 + R() * (N - 18), y = 9 + R() * (N - 18); if (!avoid(x, y, 6) && nodes.every(o => dxy(x, y, o.x, o.y) > cfg.gap + o.r * .4)) add(x, y, cfg.blob[0] + R() * (cfg.blob[1] - cfg.blob[0]), 'blob'); }
  // 2) the passages: everything joined first, then a few more from each clearing (loops)
  const pairs = []; for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) pairs.push([dxy(nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y), a, b]);
  pairs.sort((p, q) => p[0] - q[0]);
  const par = nodes.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i]));
  const edges = [], has = (a, b) => edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  const addE = (a, b, d) => { edges.push({ a, b, d, main: 0 }); nodes[a].deg++; nodes[b].deg++; };
  const crossAvoid = (a, b) => { const A = nodes[a], B = nodes[b], L = dxy(A.x, A.y, B.x, B.y); for (let t = 0; t <= L; t += 1) { const x = A.x + (B.x - A.x) * t / L, y = A.y + (B.y - A.y) * t / L; if (dxy(x, y, A.x, A.y) > 3 && dxy(x, y, B.x, B.y) > 3 && avoid(x, y, 2)) return true; } return false; };
  for (const [d, a, b] of pairs) if (find(a) !== find(b) && !crossAvoid(a, b)) { par[find(a)] = find(b); addE(a, b, d); }
  const ang = (a, b) => Math.atan2(nodes[b].y - nodes[a].y, nodes[b].x - nodes[a].x);
  for (const [d, a, b] of pairs) {
    if (d > cfg.maxE || has(a, b) || nodes[a].deg >= cfg.deg || nodes[b].deg >= cfg.deg || crossAvoid(a, b)) continue;
    // not almost along a passage the clearing already has, and not straight through another clearing
    const close = (x, y) => edges.some(e => (e.a === x || e.b === x) && Math.abs(((ang(x, e.a === x ? e.b : e.a) - ang(x, y) + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < .55);
    if (close(a, b) || close(b, a)) continue;
    if (nodes.some((o, k) => k !== a && k !== b && segDist(o.x, o.y, nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y) < o.r + 1.5)) continue;
    addE(a, b, d);
  }
  // 3) the main roads: shortest ways from the village gate to the other gates, the story places and the boss
  { const dist = nodes.map(() => 1e9), prev = nodes.map(() => -1), done = nodes.map(() => 0); dist[gi[RT]] = 0;
    for (;;) { let u = -1; for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < 1e9 && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0) break; done[u] = 1;
      for (const e of edges) { const v = e.a === u ? e.b : e.b === u ? e.a : -1; if (v < 0) continue; if (dist[u] + e.d < dist[v]) { dist[v] = dist[u] + e.d; prev[v] = u; } } }
    nodes.forEach((o, t) => { if (o.kind === 'blob') return; for (let v = t; prev[v] >= 0; v = prev[v]) { const u = prev[v], e = edges.find(e => (e.a === u && e.b === v) || (e.a === v && e.b === u)); if (e) e.main = 1; } }); }
  // carve
  const walk = new Uint8Array(N * N), road = new Uint8Array(N * N);
  const stamp = (cx, cy, r, arr) => { for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue; if (dxy(x + .5, y + .5, cx, cy) < r) arr[y * N + x] = 1; } };
  for (const o of nodes) for (let y = Math.floor(o.y - o.r - 2); y <= o.y + o.r + 2; y++) for (let x = Math.floor(o.x - o.r - 2); x <= o.x + o.r + 2; x++) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue; if (dxy(x + .5, y + .5, o.x, o.y) < o.r * (.82 + .36 * nW(x, y))) walk[y * N + x] = 1; }
  const paths = [];
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b], pts = c1Wave(R, [[A.x, A.y], [B.x, B.y]], Math.min(7, e.d * .16)); paths.push({ pts, main: e.main });
    for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = dxy(ax, ay, bx, by);
      for (let s = 0; s <= L; s += .6) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L, w = cfg.corr[0] + (cfg.corr[1] - cfg.corr[0]) * nW(Math.floor(x), Math.floor(y)) * (e.main ? 1.15 : 1);
        stamp(x, y, w, walk); if (e.main) stamp(x, y, .95, road); } } }
  for (const [k, [gx, gy]] of Object.entries(gates)) { const a = nodes[gi[k]]; for (let s = 0; s <= 1; s += .05) { stamp(gx + (a.x - gx) * s, gy + (a.y - gy) * s, 2, walk); stamp(gx + (a.x - gx) * s, gy + (a.y - gy) * s, .95, road); } }
  // only what can be reached from the village gate stays open
  { const seen = new Uint8Array(N * N), q = [Math.floor(nodes[gi[RT]].y) * N + Math.floor(nodes[gi[RT]].x)]; seen[q[0]] = 1;
    while (q.length) { const i = q.pop(), x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * N + x + dx; if (!seen[j] && walk[j]) { seen[j] = 1; q.push(j); } } }
    for (let i = 0; i < N * N; i++) if (walk[i] && !seen[i]) walk[i] = 0; }
  // ground
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, cx = x + .5, cy = y + .5; let t;
    if (walk[i]) t = cfg.walkTile ?? 1;   // every walkable tile is the same path ground, so the way reads at a glance
    else { t = cfg.lake && nL(x, y) > cfg.lake ? 3 : 4; block[i] = 1; }
    tile[i] = t; const v = nV(x, y); tcol[i] = `hsl(${80 + v * 20},24%,${24 + v * 6}%)`;
  }
  // how far each blocked tile is from open ground (the first ring must show what blocks it)
  const dw = new Uint8Array(N * N).fill(9); { let q = []; for (let i = 0; i < N * N; i++) if (walk[i]) { dw[i] = 0; q.push(i); }
    for (let d = 1; d <= 3; d++) { const nq = []; for (const i of q) { const x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = yy * N + xx; if (dw[j] > d) { dw[j] = d; nq.push(j); } } } q = nq; } }
  // story props first (they sit in the clearings)
  const put = (spr, x, y, w = 1, d = 1, solid = 1, o = {}) => { x = Math.floor(x); y = Math.floor(y); for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) return false; const j = yy * N + xx; if (block[j] || tile[j] === 1 || tile[j] === 3) return false; }
    propAt(spr, x, y, w, d, solid, o); return true; };
  if (cfg.decor) cfg.decor({ R, put });
  if (boss) for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .2, mx = boss.x + Math.cos(a) * 5.2, my = boss.y + Math.sin(a) * 5.2; block[Math.floor(my) * N + Math.floor(mx)] = 1; statics.push({ k: 'menhir', x: mx, y: my, h: 22 + (k % 3) * 8 }); }
  // fill the blocked ground: the ring next to the open ground always shows a tree or a thing; deeper in, thinner
  const T = gates[RT], far = dxy(0, 0, N, N), pick = list => { let r = R(), tot = list.reduce((a, b) => a + b[0], 0); r *= tot; for (const [w, k] of list) if ((r -= w) < 0) return k; return list[0][1]; };
  // tidy woods: tall things keep a tile of room from each other and from houses; withered trees stand together in groves, not sprinkled
  const occ = c1Occ(1), tall = new Uint8Array(N * N), nG = makeNoise(cfg.seed + 8, 11), deadT = 1 - (cfg.wither[0] + cfg.wither[1]) * .4;
  const roomy = (x, y) => !tall[y * N + x - 1] && !tall[y * N + x + 1] && !tall[(y - 1) * N + x] && !tall[(y + 1) * N + x] && !(tall[(y - 1) * N + x - 1] && tall[(y + 1) * N + x + 1]);
  const tree = (x, y, i) => { if (!roomy(x, y)) return; tall[i] = 1;
    if (cfg.wither[0] + cfg.wither[1] > 0 && nG(x, y) > deadT) { propAt('prop_deadtree', x, y, 1, 1, 1, { flip: R() < .5 }); return; }
    treeTile[i] = 1; statics.push({ k: 'tree', x: x + .5 + (R() - .5) * .2, y: y + .5 + (R() - .5) * .2, s: .85 + R() * .15, v: R(), mist: false }); };
  // fields: a few square plots of four beds, well apart (farm country only)
  if (TH.crops) { const fields = []; for (let n = 0; n < 3000 && fields.length < (cfg.fields || 7); n++) { const x = 3 + Math.floor(R() * (N - 10)), y = 3 + Math.floor(R() * (N - 10));
      if (fields.some(f => dxy(f[0], f[1], x, y) < 18)) continue; let ok = true;
      for (let yy = y - 1; yy < y + 5 && ok; yy++) for (let xx = x - 1; xx < x + 5; xx++) { const j = yy * N + xx; if (walk[j] || occ[j] || tile[j] === 3 || dw[j] < 2) { ok = false; break; } }
      if (!ok) continue; fields.push([x, y]); for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2]]) propAt('prop_crops', x + a, y + b, 2, 2, 1);
      for (let yy = y - 1; yy < y + 5; yy++) for (let xx = x - 1; xx < x + 5; xx++) { occ[yy * N + xx] = 1; tall[yy * N + xx] = 1; } } }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x; if (walk[i] || occ[i] || tile[i] === 3) continue;
    if (TH.edgeP) { if (roomy(x, y) && (dw[i] <= 2 || R() < .5)) { tall[i] = 1; propAt(pick(TH.far && dw[i] >= (TH.farD || 3) ? TH.far : TH.edge), x, y, 1, 1, 1, { flip: R() < .5 }); } continue; }
    tree(x, y, i);
  }
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const i = y * N + x; if (walk[i] || occ[i] || tall[i] || tile[i] === 3) continue;
    let near = 0; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (tall[i + dy * N + dx] || occ[i + dy * N + dx]) { near = 1; break; }
    if (near) continue; tall[i] = 1; if (TH.edgeP) propAt(pick(TH.far && dw[i] >= (TH.farD || 3) ? TH.far : TH.edge), x, y, 1, 1, 1, { flip: R() < .5 }); else { treeTile[i] = 1; statics.push({ k: 'tree', x: x + .5, y: y + .5, s: .85 + R() * .15, v: R(), mist: false }); } }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (tile[i] === 3) continue; if (!TH.edgeP && dw[i] === 1 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tile[(y + b) * N + x + a] === 3) && R() < .12) propAt('prop_reeds', x, y, 1, 1, 0, { flip: R() < .5 }); }
  for (let i = 0; i < N * N; i++) if (x0(i)) { block[i] = 1; } function x0(i) { const x = i % N, y = (i / N) | 0; return x < 1 || y < 1 || x > N - 2 || y > N - 2; }
  // the gates stay open, the camp fire at the village gate
  for (const [gx, gy] of Object.values(gates)) for (let yy = Math.floor(gy - 2); yy <= gy + 2; yy++) for (let xx = Math.floor(gx - 2); xx <= gx + 2; xx++) { if (xx < 0 || yy < 0 || xx >= N || yy >= N || dxy(xx + .5, yy + .5, gx, gy) > 2) continue; const j = yy * N + xx; block[j] = 0; treeTile[j] = 0; if (tile[j] === 3 || tile[j] === 4) tile[j] = 1; }
  if (!cfg.peace && !cfg.nofire) { const a = c1Arrive(zoneId, RT); const o = { k: 'brazier', x: a.x + 1.2, y: a.y - 1.2, z: 22, r: 90, a: .5, fire: true }; statics.push(o); LAMPS.push(o); }
  // packs: a big one in every open clearing and story place that asks for one, small ones along the passages
  BM.packs = []; if (cfg.peace) { ZONE.webInfo = { nodes: nodes.length, edges: edges.length }; c1Portals(zoneId); return; } const Tl = cfg.mons, Tn = nodes[gi[RT]], maxD = Math.max(...nodes.map(o => dxy(o.x, o.y, Tn.x, Tn.y)));
  const okPack = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); return walk[i] && !block[i] && !avoid(x, y, 8) && (cfg.avoid ? true : dxy(x, y, Tn.x, Tn.y) > 15) && !(boss && dxy(x, y, boss.x, boss.y) < 10) && !BM.packs.some(p => dxy(p.x, p.y, x, y) < 5); };
  const addPack = (x, y, big) => { const f = clamp(dxy(x, y, Tn.x, Tn.y) / maxD, 0, 1), tier = Tl[Math.min(Tl.length - 1, Math.floor(f * Tl.length))].filter(t => MT[t]); if (!tier.length) return;
    BM.packs.push({ x, y, r: big ? 3.4 : 2.6, n: (big ? 10 : 5) + Math.floor(R() * (big ? 6 : 4)), types: tier, lvl: cfg.lv[0] + Math.round(f * (cfg.lv[1] - cfg.lv[0])), lead: R() < (big ? .55 : .15) ? tier[tier.length - 1] : null, on: 0 }); };
  for (const o of nodes) if ((o.kind === 'blob' || (o.kind === 'spot' && o.ref.pack)) && okPack(o.x, o.y)) addPack(o.x, o.y, true);
  // monsters on the roads too: a small group every stretch of a passage
  for (const p of paths) { let run = 6 + R() * 6; for (let k = 1; k < p.pts.length; k++) { run += dxy(p.pts[k][0], p.pts[k][1], p.pts[k - 1][0], p.pts[k - 1][1]); if (run < 9) continue; run = 0; const [x, y] = p.pts[k]; if (R() < .92 && okPack(x, y)) addPack(x, y, false); } }
  ZONE.webInfo = { nodes: nodes.length, edges: edges.length, loops: edges.length - (nodes.length - 1) };
  c1Portals(zoneId);
}

// 지하 통로: 바위벽 사이로 얽힌 굴. 두 들판을 땅 밑으로 잇는다
function c1Cave(seed, kind, lv, spots) {
  c1Web({ seed, theme: 'cave', walkTile: 0, base: 0, alt: 9, dirt: .6, lake: .88, gap: 14, blob: [4, 7], corr: [2.2, 3], maxE: 26, deg: 3, wither: [0, 0], lv, spots,
    mons: [['skl1', 'dog1', 'zom1'], ['skl1', 'skl2', 'wolf1'], ['skl2', 'zom3', 'wolf1'], ['skl2', 'skl3', 'zom4']] });
}
function genC1Saw() {   // 벌목장 숲길: 빽빽한 숲 사이로 좁은 오솔길이 얽힌 미로
  c1Web({ seed: 5101, theme: 'forest', base: 0, alt: 9, dirt: .66, lake: .8, gap: 13, blob: [3.5, 6], corr: [2.5, 3.4], maxE: 28, deg: 4, wither: [.05, .45], lv: [1, 4],
    mons: [['zom1', 'dog1'], ['zom1', 'skl1', 'wolf1'], ['skl1', 'skl2', 'wolf1'], ['skl2', 'zom3', 'wolf1', 'wolf1']],
    spots: [{ id: 'yard', name: '방책을 만들던 벌목장', x: 66, y: 74, r: 9, t: 9 }, { id: 'moss1', name: '은빛 이끼 공터', x: 22, y: 22, r: 6, t: 0, pack: 1 }, { id: 'moss2', name: '은빛 이끼 샘', x: 16, y: 80, r: 5, t: 0, pack: 1 },
      { id: 'clr1', name: '빈터', x: 106, y: 38, r: 5, t: 0, pack: 1 }, { id: 'clr2', name: '쓰러진 고목', x: 104, y: 112, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      put('bld_sawmill', 64, 69, 3, 3, 1); put('bld_cabin', 70, 75, 3, 3, 1, { flip: true });
      for (const [x, y, f] of [[61, 76, 0], [63, 78, 1], [67, 79, 0], [72, 71, 1], [60, 72, 0], [69, 68, 1]]) put('prop_logs', x, y, 1, 1, 1, { flip: !!f });
      put('prop_timbers', 58, 77, 1, 1, 1); put('prop_cart_broken', 73, 79, 1, 1, 1);
      for (const s of [[22, 22], [16, 80]]) for (let k = 0; k < 5; k++) put('prop_reeds', s[0] + (R() - .5) * 6, s[1] + (R() - .5) * 6, 1, 1, 0);
      put('prop_shrine', 22, 19, 1, 1, 1); put('prop_deadtree3', 103, 111, 1, 1, 1); put('prop_campruin', 107, 36, 2, 1, 1);
    } });
}
function genC1Farm() {   // 버려진 농가 들판: 밭과 울타리 사이로 넓은 농로가 여러 갈래
  c1Web({ seed: 6203, theme: 'farm', base: 0, alt: 9, dirt: .58, lake: .86, gap: 17, blob: [5, 8.5], corr: [3.1, 4.1], maxE: 34, deg: 4, wither: [.25, .5], lv: [3, 6],
    mons: [['zom1', 'dog1'], ['zom1', 'zom2', 'dog1'], ['zom2', 'zom3', 'skl2'], ['zom3', 'zom4', 'wolf1']],
    spots: [{ id: 'farm', name: '불탄 농가', x: 58, y: 54, r: 8, t: 10 }, { id: 'cellar', name: '곡식 창고 지하 입구', x: 74, y: 44, r: 4, t: 9 }, { id: 'mill', name: '멈춘 풍차', x: 88, y: 24, r: 6, t: 0, pack: 1 },
      { id: 'clr1', name: '쓰러진 허수아비 밭', x: 24, y: 24, r: 6, t: 9, pack: 1 }, { id: 'clr2', name: '버려진 곡식 수레', x: 100, y: 106, r: 5, t: 9, pack: 1 }, { id: 'clr3', name: '들판 끝 우물', x: 24, y: 106, r: 5, t: 0, pack: 1 }],
    decor: ({ R, put }) => {
      put('bld_u_farm', 56, 50, 5, 5, 1, { court: 3 }); put('prop_campruin', 52, 49, 2, 1, 1); put('prop_wreck', 63, 50, 1, 1, 1); put('prop_haystack', 62, 57, 1, 1, 1); put('prop_haystack', 53, 57, 1, 1, 1); put('prop_scarecrow', 64, 52, 1, 1, 1); put('prop_cart_broken', 52, 52, 1, 1, 1);
      put('bld_ruin', 73, 43, 3, 3, 1); put('bld_windmill', 87, 22, 3, 3, 1); put('bld_well', 24, 106, 1, 1, 1);
      for (const [x, y] of [[22, 22], [26, 25], [23, 27]]) put('prop_scarecrow', x, y, 1, 1, 1, { flip: R() < .5 });
      put('prop_cart_broken', 100, 105, 1, 1, 1); put('prop_haystack', 98, 107, 1, 1, 1);
    } });
}
function genC1Grave() {   // 옛 묘지 언덕: 죽은 나무와 늪 사이로 구불구불한 길, 곳곳에 무덤
  c1Web({ seed: 7307, theme: 'grave', base: 0, alt: 9, dirt: .64, lake: .74, gap: 14, blob: [4, 7], corr: [2.7, 3.6], maxE: 30, deg: 4, wither: [.4, .4], lv: [5, 8],
    mons: [['skl1', 'zom1'], ['skl1', 'skl2', 'zom2'], ['skl2', 'skl3', 'zom4'], ['skl3', 'skl4', 'zom3', 'skl6']],
    spots: [{ id: 'yard', name: '새 무덤이 덮은 묘지', x: 82, y: 58, r: 12, t: 9 }, { id: 'stone', name: '한나의 아들 무덤', x: 88, y: 52, r: 2.5, t: 9 }, { id: 'ossuary', name: '오래된 납골당 입구', x: 98, y: 28, r: 5, t: 9, pack: 1 },
      { id: 'clr1', name: '무너진 예배당', x: 112, y: 94, r: 6, t: 9, pack: 1 }, { id: 'clr2', name: '안개 웅덩이', x: 30, y: 98, r: 6, t: 10, pack: 1 }, { id: 'clr3', name: '까마귀 나무', x: 34, y: 26, r: 5, t: 9, pack: 1 }],
    decor: ({ R, put }) => {
      put('prop_shrine', 81, 57, 1, 1, 1);
      for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) { if (!row && !col) continue; if (R() < .78) put('prop_grave', 82 + col * 2.6 + (R() - .5) * .6, 58 + row * 2.6 + (R() - .5) * .6, 1, 1, 1, { flip: R() < .5 }); }
      put('prop_grave', 88, 52, 1, 1, 1); for (let k = 0; k < 4; k++) put('prop_deadtree', 76 + R() * 14, 46 + R() * 22, 1, 1, 1, { flip: R() < .5 });
      put('bld_ruin', 97, 26, 3, 3, 1); put('prop_cairn', 101, 31, 1, 1, 1); put('bld_ruin', 111, 92, 3, 3, 1, { flip: true }); put('prop_deadtree2', 34, 26, 1, 1, 1);
    } });
}
function genC1Seed() {   // 잿빛 전장: 넓은 싸움터 공터들을 방책 사이 길들이 잇는다
  c1Web({ seed: 8419, theme: 'battle', base: 0, alt: 10, dirt: .56, lake: .88, gap: 16, blob: [5.5, 9], corr: [3, 4], maxE: 32, deg: 4, wither: [.55, .35], lv: [7, 10],
    mons: [['skl1', 'skl2', 'zom2'], ['skl2', 'skl3', 'zom3'], ['skl3', 'skl4', 'skl6', 'zom4'], ['skl4', 'skl6', 'zom3', 'zom4']],
    spots: [{ id: 'line', name: '무너진 방책 진지', x: 72, y: 62, r: 8, t: 9 }, { id: 'graves', name: '전사자 무덤', x: 96, y: 92, r: 6, t: 9, pack: 1 }, { id: 'carts', name: '불탄 보급 수레', x: 36, y: 72, r: 5, t: 10, pack: 1 },
      { id: 'muster', name: '징집병 야영 터', x: 98, y: 36, r: 5, t: 9, pack: 1 }],
    boss: { x: 64, y: 110 },
    decor: ({ R, put }) => {
      for (const [dx, dy] of [[-4, -3], [3, -4], [-5, 3], [4, 3]]) put('prop_campruin', 72 + dx, 62 + dy, 2, 1, 1);
      put('prop_cart_broken', 71, 60, 1, 1, 1); put('prop_wreck', 73.5, 65, 1, 1, 1); put('prop_logs', 74, 59, 1, 1, 1);
      for (let k = 0; k < 18; k++) put(k % 6 === 0 ? 'prop_cairn' : 'prop_grave', 93 + (k % 6) * 1.3, 90 + Math.floor(k / 6) * 1.8, 1, 1, 1, { flip: k % 2 === 0 });
      for (const [x, y] of [[34, 71], [38, 73], [36, 69]]) put('prop_cart_broken', x, y, 1, 1, 1, { flip: R() < .5 });
      for (const [x, y] of [[96, 34], [100, 38], [97, 38]]) put('prop_campruin', x, y, 2, 1, 1);
    } });
}

const C1Z = {
  c1town: { name: '하울 마을', town: '하울 마을', big: true, size: 128, bg: 'tex_grass', tint: { 4: '#5e6a4c', 9: '#7a6446', 0: '#7c8a4c', 10: '#3b3632' }, gen: genC1Town, safe: { x: 64, y: 64, r: 30 }, spawn: { x: 64, y: 67.4 }, boss: null, dark: false, peaceful: true, ch1: 1 },
  c1saw: { name: '벌목장 숲길', town: '벌목장 숲길', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#6f7f45', 9: '#7a6446', 4: '#2c3822' }, gen: genC1Saw, boss: null, dark: false, ch1: 1 },
  c1farm: { name: '버려진 농가 들판', town: '버려진 농가 들판', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#82874a', 9: '#8a7044', 10: '#3b3632', 4: '#4e4a2a' }, gen: genC1Farm, boss: null, dark: false, ch1: 1 },
  c1grave: { name: '옛 묘지 언덕', town: '옛 묘지 언덕', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#56604a', 9: '#5e5446', 10: '#3e4636', 4: '#2c3128' }, gen: genC1Grave, boss: null, dark: false, ch1: 1 },
  c1d1: { name: '뿌리 아래 굴', town: '뿌리 아래 굴', cave: 1, big: true, size: 128, bg: 'tex_grass', tint: { 0: '#4d473f', 9: '#3e3831', 4: '#100e0c', 3: '#1b2c36' }, gen: () => c1Cave(6101, 'saw-farm', [4, 6], [{ id: 'den', name: '뿌리 엉킨 굴방', x: 60, y: 58, r: 6, t: 9, pack: 1 }]), boss: null, dark: true, ch1: 1 },
  c1d2: { name: '곡식 창고 지하', town: '곡식 창고 지하', cave: 1, big: true, size: 128, bg: 'tex_grass', tint: { 0: '#514a40', 9: '#40392f', 4: '#100e0c', 3: '#1b2c36' }, gen: () => c1Cave(6202, 'farm-grave', [5, 7], [{ id: 'hoard', name: '빼앗긴 곡식 더미', x: 66, y: 62, r: 6, t: 9, pack: 1 }]), boss: null, dark: true, ch1: 1 },
  c1d3: { name: '납골 회랑', town: '납골 회랑', cave: 1, big: true, size: 128, bg: 'tex_grass', tint: { 0: '#4a4744', 9: '#3b3835', 4: '#0e0e0e', 3: '#1b2c36' }, gen: () => c1Cave(6303, 'grave-seed', [7, 9], [{ id: 'bones', name: '이름 없는 뼈 무덤', x: 62, y: 66, r: 6, t: 9, pack: 1 }]), boss: null, dark: true, ch1: 1 },
  c1d4: { name: '참호 갱도', town: '참호 갱도', cave: 1, big: true, size: 128, bg: 'tex_grass', tint: { 0: '#4a4239', 9: '#3c342b', 4: '#100d0b', 3: '#1b2c36' }, gen: () => c1Cave(6404, 'seed-saw', [8, 10], [{ id: 'dugout', name: '버려진 지휘 참호', x: 64, y: 60, r: 6, t: 9, pack: 1 }]), boss: null, dark: true, ch1: 1 },
  c1seed: { name: '잿빛 전장', town: '잿빛 전장', big: true, size: 128, bg: 'tex_grass', tint: { 0: '#666a46', 9: '#6a5a44', 10: '#3b3632', 4: '#34302a' }, gen: genC1Seed, boss: { type: 'boss', x: 64, y: 110, lvl: 7 }, dark: false, ch1: 1 }
};
for (const [id, z] of Object.entries(C1Z)) { if (!z.safe) { const a = c1Arrive(id, 'T'); z.safe = { x: a.x, y: a.y, r: 3.6 }; z.spawn = { x: a.x, y: a.y }; } ZONES[id] = z; }
// the boss of the valley is always there (it comes back a while after it falls)
{ const bw = bossWanted; bossWanted = function () { return ZONE && ZONE.ch1 ? !!ZONE.boss : bw(); }; }
// the people of 하울 마을 in the new village (the story steps hook into them next)
setTimeout(() => {
  const Y = C1T.yards || [], at = (k, dx, dy) => Y[k] ? { x: Y[k].x + dx, y: Y[k].y + dy } : { x: 64, y: 64 };
  const town = [Object.assign({ id: 'orna', name: '길잡이 오르나', reach: 1.6, fx: -1 }, { x: 66.2, y: 62.2 }), Object.assign({ id: 'miro', name: '행상인 미로', reach: 1.6, fx: -1 }, at(1, .4, -.4)),
    Object.assign({}, CITY_NPCS.find(n => n.id === 'hana') || { id: 'hana', name: '대장장이 하나' }, at(0, -.4, -.4), { fx: 1 }),
    Object.assign(jn('serin', 0, 0, -1, () => '<p>전쟁터에서 돌아온 사람들을 돌보고 있어요. 돌아온 사람이 몇 안 돼요. 약보다 붕대가 더 빨리 떨어져요.</p><p>밤마다 남쪽 전장에서 쇳소리가 들려요. 죽은 사람들이… 아직도 싸우고 있대요.</p>'), at(2, .4, .4)),
    Object.assign({ id: 'pona', name: '우리지기 포나', reach: 1.6, fx: 1, lines: () => '<p>주인들이 전쟁에 끌려가고 남은 짐승들을 돌보고 있어요. 아빠도 끌려갔어요. 아빠 말이 돌아오면 반갑게 맞아 주려고요.</p><p>조련사님이라면 데리고 다니는 동료를 여기 맡겨 두셔도 돼요.</p>' }, at(3, -.4, .4))];
  npcList('c1town', town);
  npcList('c1saw', [jn('os', 61.5, 72.4, 1, () => '<p>방책을 세운다고, 창을 만든다고, 군주님 명령이라고… 이 숲을 다 베어 냈지. 산 나무를 벨 때마다 내 아들 녀석이 저 나무로 만든 창을 들고 나갔다는 생각이 들어.</p>')]);
  npcList('c1grave', [{ id: 'hanna', name: '어머니 한나', x: 89.6, y: 54.2, reach: 1.6, fx: -1, lines: () => '<p>우리 아이는 열여섯이었어요. 징집 명령서에 이름이 적혀 있었죠. 군주님이 나라를 지키려는 거라고 했어요.</p><p>그런데 밤마다 저 언덕에서 아이가 저를 부르는 소리가 들려요. 떠날 수가 없어요.</p>' }]);
}, 0);
