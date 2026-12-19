/* ===== 지하 던전마다 다른 짜임 (2026-12-15) ======================================================================
   예전에는 여덟 지하가 모두 같은 '굴' 생성기를 썼다. 이제는 지하마다 분위기에 맞는 지형과 구조를 따로 짓는다.
   1장  뿌리 아래 굴   : 나무뿌리가 파고든 좁고 구불구불한 흙굴과 둥근 굴방
        곡식 창고 지하 : 반듯한 네모 창고방들을 곧은 복도가 잇는 지하 창고 (곡식 더미·목재)
        납골 회랑      : 십자 본당 회랑에 곁가지 회랑과 벽감, 기둥 선 납골실
        참호 갱도      : 지그재그로 꺾인 좁은 참호와 나무로 받친 대피호
   2장  광신도의 지하 기도처 : 둥근 큰 기도실을 가운데 두고 고리 복도와 바퀴살 통로, 작은 기도방
        피의 우물 성소       : 핏물이 고인 큰 동굴 호수 위로 둑길과 섬
        광신도의 납골당      : 뼈벽으로 된 미로
        제물의 통로          : 한 줄기 긴 행렬길 양옆으로 제물 우리가 늘어선 길
   이야기 자리(spots)와 굴의 주인(C1X_LORD) 자리는 그대로 두고, 그 둘레에 방을 낸다.                                   */
function dgBuild(cfg) {
  const R = mulberry32(cfg.seed), nV = makeNoise(cfg.seed + 3, 2), nW = makeNoise(cfg.seed + 6, 3);
  const gates = C1_GATES[zoneId], spots = cfg.spots || [], lord = (typeof C1X_LORD !== 'undefined' && C1X_LORD[zoneId]) || null;
  ZONE.spots = spots; ZONE.web = 1;
  const walk = new Uint8Array(N * N), pool = new Uint8Array(N * N), solid = new Uint8Array(N * N);
  const inb = (x, y) => x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2;
  const disc = (cx, cy, r, a = walk, v = 1) => { for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (inb(x, y) && dxy(x + .5, y + .5, cx, cy) < r) a[y * N + x] = v; };
  const blob = (cx, cy, r, a = walk) => { for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) if (inb(x, y) && dxy(x + .5, y + .5, cx, cy) < r * (.78 + .42 * nW(x, y))) a[y * N + x] = 1; };
  const rect = (x0, y0, x1, y1, a = walk, v = 1) => { for (let y = Math.max(1, Math.floor(Math.min(y0, y1))); y <= Math.min(N - 2, Math.floor(Math.max(y0, y1))); y++) for (let x = Math.max(1, Math.floor(Math.min(x0, x1))); x <= Math.min(N - 2, Math.floor(Math.max(x0, x1))); x++) a[y * N + x] = v; };
  const line = (ax, ay, bx, by, w, a = walk) => { const L = dxy(ax, ay, bx, by) || 1; for (let s = 0; s <= L; s += .5) disc(ax + (bx - ax) * s / L, ay + (by - ay) * s / L, w, a); };
  const lpath = (ax, ay, bx, by, w, hFirst) => { const c = w - .5; if (hFirst) { rect(ax, ay - c, bx, ay + c); rect(bx - c, ay, bx + c, by); } else { rect(ax - c, ay, ax + c, by); rect(ax, by - c, bx, by + c); } };
  const rooms = [], paths = [];   // rooms: {x,y,r,kind}; paths: polylines (small packs along them)
  const key = [];   // the places that must be reachable: gate arrivals, story spots, the lord
  for (const k of Object.keys(gates)) { const a = c1Arrive(zoneId, k), [gx, gy] = gates[k]; key.push({ x: a.x, y: a.y, kind: 'gate', k }); line(gx, gy, a.x, a.y, 2); disc(a.x, a.y, 3.4); }
  for (const s of spots) key.push({ x: s.x, y: s.y, kind: 'spot', s });
  if (lord) key.push({ x: lord.x, y: lord.y, kind: 'lord' });
  const RT = c1Arrive(zoneId, 'T');
  const env = { R, nV, nW, walk, pool, solid, disc, blob, rect, line, lpath, rooms, paths, key, gates, spots, lord, RT, inb };
  DG_STYLE[cfg.style](env, cfg);
  // whatever is still cut off from the way in gets a plain tunnel to the nearest open ground
  const reach = () => { const seen = new Uint8Array(N * N), q = [Math.floor(RT.y) * N + Math.floor(RT.x)]; seen[q[0]] = 1;
    while (q.length) { const i = q.pop(), x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * N + x + dx; if (!seen[j] && walk[j] && !pool[j] && !solid[j]) { seen[j] = 1; q.push(j); } } } return seen; };
  for (let pass = 0; pass < 4; pass++) { const seen = reach(); let fixed = 0;
    for (const kp of key) { const i = Math.floor(kp.y) * N + Math.floor(kp.x); if (seen[i]) continue; let best = null, bd = 1e9;
      for (let j = 0; j < N * N; j++) if (seen[j]) { const d = dxy(j % N, (j / N) | 0, kp.x, kp.y); if (d < bd) { bd = d; best = j; } }
      if (best != null) { const bx = best % N + .5, by = ((best / N) | 0) + .5; line(bx, by, kp.x, kp.y, 1.6); const L = dxy(bx, by, kp.x, kp.y) || 1; for (let s = 0; s <= L; s += .5) { const xx = Math.floor(bx + (kp.x - bx) * s / L), yy = Math.floor(by + (kp.y - by) * s / L); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (yy + dy) * N + xx + dx; pool[j] = 0; solid[j] = 0; } } fixed++; } }
    if (!fixed) break; }
  { const seen = reach(); for (let i = 0; i < N * N; i++) if (walk[i] && !seen[i] && !pool[i]) walk[i] = 0; }
  // ground: open floor, a pool, or rock
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let t;
    if (walk[i] && !pool[i] && !solid[i]) t = cfg.floor ?? 0, block[i] = 0; else if (pool[i]) { t = 3; block[i] = 1; } else { t = 4; block[i] = 1; }
    if (t === 0 && cfg.alt && nV(x, y) > cfg.alt) t = 9;
    tile[i] = t; const v = nV(x, y); tcol[i] = `hsl(${30 + v * 20},16%,${20 + v * 6}%)`; }
  for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; if (x < 1 || y < 1 || x > N - 2 || y > N - 2) block[i] = 1; }
  // the pillars and solid things a style asked for inside its rooms
  for (const p of (env.pillars || [])) { const i = Math.floor(p.y) * N + Math.floor(p.x); if (walk[i]) { block[i] = 1; statics.push({ k: 'pillar', x: Math.floor(p.x) + .5, y: Math.floor(p.y) + .5 }); } }
  // distance of rock from open ground: the first ring shows what the wall is made of
  const dw = new Uint8Array(N * N).fill(9); { let q = []; for (let i = 0; i < N * N; i++) if (!block[i]) { dw[i] = 0; q.push(i); }
    for (let d = 1; d <= 2; d++) { const nq = []; for (const i of q) { const x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = yy * N + xx; if (dw[j] > d) { dw[j] = d; nq.push(j); } } } q = nq; } }
  const put = (spr, x, y, w = 1, d = 1, sol = 1, o = {}) => { x = Math.floor(x); y = Math.floor(y); for (let yy = y; yy < y + d; yy++) for (let xx = x; xx < x + w; xx++) { if (!inb(xx, yy)) return false; const j = yy * N + xx; if (block[j] || tile[j] === 3) return false; }
    propAt(spr, x, y, w, d, sol, o); return true; };
  // keep the way through rooms clear: story props and style props never sit on the gate lanes
  if (cfg.decor) cfg.decor({ R, put });
  if (env.decor) env.decor({ R, put, dw });
  // the wall's face: what the rock edge is made of (roots, stacked timber, bone niches, sandstone...)
  const pick = list => { let r = R() * list.reduce((a, b) => a + b[0], 0); for (const [w, k] of list) if ((r -= w) < 0) return k; return list[0][1]; };
  const taken = new Uint8Array(N * N);
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!block[i] || tile[i] === 3 || dw[i] !== 1 || taken[i]) continue;
    if (R() > (cfg.edgeP ?? .5)) continue; if (taken[i - 1] || taken[i + 1] || taken[i - N] || taken[i + N]) continue;
    taken[i] = 1; statics.push({ k: 'prop', spr: pick(cfg.edge), x, y, w: 1, d: 1, flip: R() < .5 }); }
  // gates stay open, a fire at the way in
  for (const [gx, gy] of Object.values(gates)) for (let yy = Math.floor(gy - 2); yy <= gy + 2; yy++) for (let xx = Math.floor(gx - 2); xx <= gx + 2; xx++) { if (xx < 0 || yy < 0 || xx >= N || yy >= N || dxy(xx + .5, yy + .5, gx, gy) > 2) continue; const j = yy * N + xx; block[j] = 0; if (tile[j] === 3 || tile[j] === 4) tile[j] = cfg.floor ?? 0; }
  { const o = { k: 'brazier', x: RT.x + 1.2, y: RT.y - 1.2, z: 22, r: 90, a: .5, fire: true }; statics.push(o); LAMPS.push(o); }
  for (const l of (env.lamps || [])) { const i = Math.floor(l.y) * N + Math.floor(l.x); if (!block[i]) { const o = { k: 'brazier', x: l.x, y: l.y, z: 22, r: l.r || 80, a: .45, fire: true }; statics.push(o); LAMPS.push(o); block[i] = 1; } }
  // monsters: a big pack in each room away from the way in, small ones along the passages
  BM.packs = []; const Tl = cfg.mons, maxD = Math.max(40, ...rooms.map(o => dxy(o.x, o.y, RT.x, RT.y)));
  const okPack = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); return !block[i] && dxy(x, y, RT.x, RT.y) > 15 && !(lord && dxy(x, y, lord.x, lord.y) < 9) && !BM.packs.some(p => dxy(p.x, p.y, x, y) < 6); };
  const addPack = (x, y, big) => { const f = clamp(dxy(x, y, RT.x, RT.y) / maxD, 0, 1), tier = Tl[Math.min(Tl.length - 1, Math.floor(f * Tl.length))].filter(t => MT[t]); if (!tier.length) return;
    BM.packs.push({ x, y, r: big ? 3.2 : 2.4, n: (big ? 9 : 4) + Math.floor(R() * (big ? 5 : 3)), types: tier, lvl: cfg.lv[0] + Math.round(f * (cfg.lv[1] - cfg.lv[0])), lead: R() < (big ? .55 : .15) ? tier[tier.length - 1] : null, on: 0 }); };
  for (const o of rooms) if (o.kind !== 'gate' && BM.packs.length < (cfg.cap || 34) - 8 && okPack(o.x, o.y)) addPack(o.x, o.y, true);
  // small packs every stretch of passage (walked along the line, not just at its bends); the whole cave keeps to a sensible number
  const CAP = cfg.cap || 34;
  for (const p of paths) { let run = 4 + R() * 6; for (let k = 1; k < p.length && BM.packs.length < CAP; k++) { const [ax, ay] = p[k - 1], [bx, by] = p[k], L = dxy(ax, ay, bx, by);
    for (let s = 0; s < L && BM.packs.length < CAP; s += 1) { run += 1; if (run < 12) continue; run = 0; const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; if (R() < .8 && okPack(x, y)) addPack(x, y, false); } } }
  ZONE.webInfo = { rooms: rooms.length, style: cfg.style };
  c1Portals(zoneId);
}
// joining helper: a minimum tree over the rooms plus a few loops
function dgTree(rooms, extra, R) {
  const E = [], par = rooms.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i])), pairs = [];
  for (let a = 0; a < rooms.length; a++) for (let b = a + 1; b < rooms.length; b++) pairs.push([dxy(rooms[a].x, rooms[a].y, rooms[b].x, rooms[b].y), a, b]);
  pairs.sort((p, q) => p[0] - q[0]);
  for (const [d, a, b] of pairs) if (find(a) !== find(b)) { par[find(a)] = find(b); E.push([a, b]); }
  for (const [d, a, b] of pairs) { if (E.length >= rooms.length - 1 + extra) break; if (d < 34 && !E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) && R() < .5) E.push([a, b]); }
  return E;
}
const DG_STYLE = {
  // 뿌리 아래 굴: 좁게 구불거리는 흙굴, 둥근 굴방, 뿌리가 늘어진 벽
  roots(e) {
    const { R, rooms, key, blob, disc, paths } = e;
    for (const k of key) rooms.push({ x: k.x, y: k.y, r: k.kind === 'gate' ? 3.4 : k.kind === 'lord' ? 8 : 6, kind: k.kind });
    for (let n = 0; n < 3000 && rooms.length < key.length + 13; n++) { const x = 12 + R() * (N - 24), y = 12 + R() * (N - 24); if (rooms.every(o => dxy(x, y, o.x, o.y) > 15)) rooms.push({ x, y, r: 3.5 + R() * 3, kind: 'room' }); }
    for (const o of rooms) blob(o.x, o.y, o.r);
    for (const [a, b] of dgTree(rooms, 4, R)) { const A = rooms[a], B = rooms[b], pts = c1Wave(R, [[A.x, A.y], [B.x, B.y]], Math.min(9, dxy(A.x, A.y, B.x, B.y) * .22)); paths.push(pts);
      for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = dxy(ax, ay, bx, by) || 1; for (let s = 0; s <= L; s += .5) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; disc(x, y, 1.3 + .9 * e.nW(Math.floor(x), Math.floor(y))); } } }
    // dead-end root pockets
    for (let n = 0; n < 10; n++) { const o = rooms[Math.floor(R() * rooms.length)], a = R() * TAU, L = 6 + R() * 8; e.line(o.x, o.y, o.x + Math.cos(a) * L, o.y + Math.sin(a) * L, 1.2); disc(o.x + Math.cos(a) * L, o.y + Math.sin(a) * L, 2); }
    e.decor = ({ R, put }) => { for (const o of rooms) if (o.kind === 'room') for (let k = 0; k < 2; k++) put(R() < .5 ? 'prop_deadtree3' : 'prop_deadtree2', o.x + (R() - .5) * o.r, o.y + (R() - .5) * o.r, 1, 1, 1, { flip: R() < .5 }); };
  },
  // 곡식 창고 지하: 반듯한 네모 방, 곧은 복도
  cellar(e) {
    const { R, rooms, key, rect, lpath, paths } = e, G = 18;
    const cells = []; for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 7; gx++) { const cx = 10 + gx * G + 4, cy = 10 + gy * G + 4; if (cx > N - 10 || cy > N - 10) continue; if (R() < .72) cells.push({ x: cx + (R() - .5) * 4, y: cy + (R() - .5) * 4 }); }
    for (const k of key) { const c = cells.find(c => dxy(c.x, c.y, k.x, k.y) < 11); if (c) { c.x = k.x; c.y = k.y; c.k = k; } else cells.push({ x: k.x, y: k.y, k }); }
    for (const c of cells) { const big = c.k && c.k.kind !== 'gate', w = big ? 6 + R() * 2 : c.k ? 3.4 : 3.5 + R() * 2.5, h = big ? 5 + R() * 2 : c.k ? 3.4 : 3 + R() * 2.5; rect(c.x - w, c.y - h, c.x + w, c.y + h); rooms.push({ x: c.x, y: c.y, r: Math.min(w, h), kind: c.k ? c.k.kind : 'room', w, h }); }
    for (const [a, b] of dgTree(rooms, 5, R)) { const A = rooms[a], B = rooms[b], hf = R() < .5; lpath(A.x, A.y, B.x, B.y, 1.6, hf); paths.push(hf ? [[A.x, A.y], [B.x, A.y], [B.x, B.y]] : [[A.x, A.y], [A.x, B.y], [B.x, B.y]]); }
    e.lamps = rooms.filter(o => o.kind === 'room' && R() < .5).map(o => ({ x: o.x - o.w + 1.2, y: o.y - o.h + 1.2 }));
    e.decor = ({ R, put }) => { for (const o of rooms) { if (o.kind === 'gate') continue; const n = o.kind === 'room' ? 3 : 5;
      for (let k = 0; k < n; k++) { const side = Math.floor(R() * 4), t = R() * 2 - 1, x = side < 2 ? o.x + t * (o.w - 1) : o.x + (side === 2 ? -1 : 1) * (o.w - 1), y = side < 2 ? o.y + (side ? -1 : 1) * (o.h - 1) : o.y + t * (o.h - 1);
        put(['prop_haystack', 'prop_haystack', 'prop_timbers', 'prop_logs', 'prop_cart_broken'][Math.floor(R() * 5)], x, y, 1, 1, 1, { flip: R() < .5 }); } } };
  },
  // 납골 회랑: 십자 본당, 곁가지 회랑의 벽감, 기둥 선 납골실
  catacomb(e) {
    const { R, rooms, key, rect, paths, lord } = e, cx = lord ? lord.x : 64, cy = lord ? lord.y : 64; e.pillars = [];
    rect(14, cy - 2, N - 15, cy + 2); rect(cx - 2, 14, cx + 2, N - 15); paths.push([[14, cy], [N - 15, cy]], [[cx, 14], [cx, N - 15]]);
    rect(cx - 7, cy - 7, cx + 7, cy + 7); rooms.push({ x: cx, y: cy, r: 7, kind: 'lord' });
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [-4, 0], [4, 0], [0, -4], [0, 4]]) if (dx && dy) e.pillars.push({ x: cx + dx, y: cy + dy });
    const niches = [];
    // side galleries off both naves, niches cut into their walls, a crypt at the far end of some
    for (let t = 20; t < N - 20; t += 13) { if (Math.abs(t - cx) < 9) continue;
      for (const s of [-1, 1]) { const L = 12 + R() * 10, y1 = cy + s * L; rect(t - 1.2, Math.min(cy, y1), t + 1.2, Math.max(cy, y1)); paths.push([[t, cy], [t, y1]]);
        for (let k = 4; k < L; k += 3) for (const q of [-1, 1]) { rect(t + q * 2, cy + s * k, t + q * 3, cy + s * k + 1); niches.push({ x: t + q * 2.5, y: cy + s * k + .5 }); }
        if (R() < .55) { rect(t - 5, y1 - 4, t + 5, y1 + 4); rooms.push({ x: t, y: y1, r: 4, kind: 'room' }); e.pillars.push({ x: t - 2.5, y: y1 - 1.5 }, { x: t + 2.5, y: y1 + 1.5 }); } } }
    for (let t = 20; t < N - 20; t += 13) { if (Math.abs(t - cy) < 9) continue;
      for (const s of [-1, 1]) { const L = 12 + R() * 10, x1 = cx + s * L; rect(Math.min(cx, x1), t - 1.2, Math.max(cx, x1), t + 1.2); paths.push([[cx, t], [x1, t]]);
        for (let k = 4; k < L; k += 3) for (const q of [-1, 1]) { rect(cx + s * k, t + q * 2, cx + s * k + 1, t + q * 3); niches.push({ x: cx + s * k + .5, y: t + q * 2.5 }); }
        if (R() < .55) { rect(x1 - 4, t - 5, x1 + 4, t + 5); rooms.push({ x: x1, y: t, r: 4, kind: 'room' }); e.pillars.push({ x: x1 - 1.5, y: t - 2.5 }, { x: x1 + 1.5, y: t + 2.5 }); } } }
    // gates and story places: a straight passage to the nearest nave
    for (const k of key) { if (k.kind === 'lord') continue; const toH = Math.abs(k.y - cy) < Math.abs(k.x - cx); if (toH) rect(k.x - 1.4, Math.min(k.y, cy), k.x + 1.4, Math.max(k.y, cy)); else rect(Math.min(k.x, cx), k.y - 1.4, Math.max(k.x, cx), k.y + 1.4);
      if (k.kind === 'spot') { rect(k.x - 5, k.y - 5, k.x + 5, k.y + 5); rooms.push({ x: k.x, y: k.y, r: 5, kind: 'spot' }); } }
    e.lamps = [{ x: cx - 6, y: cy - 6 }, { x: cx + 6, y: cy + 6 }];
    e.decor = ({ R, put }) => { for (const n of niches) if (R() < .7) put(R() < .75 ? 'prop_grave' : 'prop_cairn', n.x, n.y, 1, 1, 1, { flip: R() < .5 }); };
  },
  // 참호 갱도: 지그재그로 꺾인 좁은 참호, 나무로 받친 대피호
  trench(e) {
    const { R, rooms, key, rect, disc, paths } = e;
    for (const k of key) rooms.push({ x: k.x, y: k.y, r: k.kind === 'gate' ? 3 : 5, kind: k.kind });
    for (let n = 0; n < 3000 && rooms.length < key.length + 10; n++) { const x = 14 + R() * (N - 28), y = 14 + R() * (N - 28); if (rooms.every(o => dxy(x, y, o.x, o.y) > 17)) rooms.push({ x, y, r: 3.5, kind: 'room' }); }
    for (const o of rooms) { const w = o.kind === 'gate' ? 3 : o.kind === 'room' ? 3.5 : 5.5, h = o.kind === 'room' ? 3 : w - .5; rect(o.x - w, o.y - h, o.x + w, o.y + h); o.w = w; o.h = h; }
    for (const [a, b] of dgTree(rooms, 3, R)) { const A = rooms[a], B = rooms[b], L = dxy(A.x, A.y, B.x, B.y), ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, nx = -uy, ny = ux, seg = 7, pts = [[A.x, A.y]];
      for (let s = seg, k = 0; s < L - 3; s += seg, k++) pts.push([A.x + ux * s + nx * (k % 2 ? -3 : 3), A.y + uy * s + ny * (k % 2 ? -3 : 3)]); pts.push([B.x, B.y]); paths.push(pts);
      for (let k = 0; k + 1 < pts.length; k++) e.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 1.25); }
    e.decor = ({ R, put }) => { for (const o of rooms) { if (o.kind === 'gate') continue; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('prop_timbers', o.x + sx * (o.w - 1), o.y + sy * (o.h - 1), 1, 1, 1, { flip: sx > 0 });
      if (o.kind === 'room') put(R() < .5 ? 'prop_campruin' : 'prop_cart_broken', o.x, o.y, 1, 1, 1, { flip: R() < .5 }); } };
  },
  // 광신도의 지하 기도처: 둥근 큰 기도실, 고리 복도, 바퀴살 통로, 작은 기도방
  rings(e) {
    const { R, rooms, key, disc, line, paths, lord } = e, cx = lord ? lord.x : 64, cy = lord ? lord.y : 64; e.pillars = [];
    disc(cx, cy, 10); rooms.push({ x: cx, y: cy, r: 10, kind: 'lord' }); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + TAU / 16; e.pillars.push({ x: cx + Math.cos(a) * 7.2, y: cy + Math.sin(a) * 7.2 }); }
    const RR = [28, 46]; for (const r of RR) { const pts = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; pts.push([x, y]); } for (let k = 0; k + 1 < pts.length; k++) { if (pts[k].some(v => v < 6 || v > N - 6)) continue; line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 1.5); } paths.push(pts); }
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3, x1 = cx + Math.cos(a) * RR[1], y1 = cy + Math.sin(a) * RR[1]; line(cx, cy, x1, y1, 1.6); paths.push([[cx, cy], [x1, y1]]);
      for (const r of RR) { const x = cx + Math.cos(a + .25) * r, y = cy + Math.sin(a + .25) * r; if (x > 10 && y > 10 && x < N - 10 && y < N - 10) { disc(x, y, 4.2); rooms.push({ x, y, r: 4, kind: 'room' }); } } }
    for (const k of key) { if (k.kind === 'lord') continue; const d = dxy(k.x, k.y, cx, cy), a = Math.atan2(k.y - cy, k.x - cx), r = d > (RR[0] + RR[1]) / 2 ? RR[1] : RR[0]; line(k.x, k.y, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5);
      if (k.kind === 'spot') { disc(k.x, k.y, 6); rooms.push({ x: k.x, y: k.y, r: 6, kind: 'spot' }); } }
    e.lamps = [0, 1, 2, 3].map(k => ({ x: cx + Math.cos(k * TAU / 4) * 4.5, y: cy + Math.sin(k * TAU / 4) * 4.5, r: 70 }));
    e.decor = ({ R, put }) => { for (const o of rooms) if (o.kind === 'room') put('prop_shrine', o.x, o.y - 1, 1, 1, 1); };
  },
  // 피의 우물 성소: 핏물 고인 큰 동굴 호수 위의 둑길과 섬
  bloodlake(e) {
    const { R, rooms, key, blob, disc, line, pool, walk, paths, lord } = e, cx = lord ? lord.x : 64, cy = lord ? lord.y : 64;
    // the cavern: one great hollow, mostly flooded
    for (let k = 0; k < 18; k++) { const a = k * TAU / 18, r = 30 + R() * 14; blob(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9, 16); }
    blob(cx, cy, 26);
    for (let i = 0; i < N * N; i++) if (walk[i]) { const x = i % N, y = (i / N) | 0; if (dxy(x, y, cx, cy) < 40 + 6 * e.nW(x, y)) pool[i] = 1; }
    // islands and causeways (the causeways are open ground laid over the pool)
    const isl = [{ x: cx, y: cy, r: 7, kind: 'lord' }]; for (let n = 0; n < 2000 && isl.length < 9; n++) { const a = R() * TAU, r = 14 + R() * 24, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (isl.every(o => dxy(x, y, o.x, o.y) > 13)) isl.push({ x, y, r: 3 + R() * 2.5, kind: 'room' }); }
    const unpool = (x, y, r) => { for (let yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (let xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) if (e.inb(xx, yy) && dxy(xx + .5, yy + .5, x, y) < r) { pool[yy * N + xx] = 0; walk[yy * N + xx] = 1; } };
    for (const o of isl) { unpool(o.x, o.y, o.r); rooms.push(o); }
    for (const k of key) { if (k.kind === 'lord') continue; unpool(k.x, k.y, k.kind === 'spot' ? 6 : 3.4); if (k.kind === 'spot') rooms.push({ x: k.x, y: k.y, r: 6, kind: 'spot' }); isl.push({ x: k.x, y: k.y, r: 3 }); }
    for (const [a, b] of dgTree(isl, 3, R)) { const A = isl[a], B = isl[b], pts = c1Wave(R, [[A.x, A.y], [B.x, B.y]], 3); paths.push(pts);
      for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = dxy(ax, ay, bx, by) || 1; for (let s = 0; s <= L; s += .5) unpool(ax + (bx - ax) * s / L, ay + (by - ay) * s / L, 1.5); } }
    e.lamps = [{ x: cx - 4, y: cy - 4 }, { x: cx + 4, y: cy + 4 }];
  },
  // 광신도의 납골당: 뼈벽 미로
  maze(e) {
    const { R, rooms, key, rect, paths } = e, C = 8, W = Math.floor((N - 12) / C), H = W, ox = 6, oy = 6;
    const vis = new Uint8Array(W * H), cc = (i, j) => [ox + i * C + C / 2, oy + j * C + C / 2];
    const st = [[Math.floor(W / 2), Math.floor(H / 2)]]; vis[st[0][1] * W + st[0][0]] = 1;
    while (st.length) { const [i, j] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !vis[b * W + a]);
      if (!nb.length) { st.pop(); continue; } const [a, b] = nb[Math.floor(R() * nb.length)]; vis[b * W + a] = 1; const [x0, y0] = cc(i, j), [x1, y1] = cc(a, b); rect(x0 - 1.4, y0 - 1.4, x1 + 1.4, y1 + 1.4); paths.push([[x0, y0], [x1, y1]]); st.push([a, b]); }
    // knock through some walls so it loops (a cult that walks it daily keeps short cuts)
    for (let n = 0; n < W * H * .18; n++) { const i = Math.floor(R() * (W - 1)), j = Math.floor(R() * H), [x0, y0] = cc(i, j), [x1, y1] = cc(i + 1, j); rect(x0, y0 - 1.4, x1, y1 + 1.4); }
    for (const k of key) { const big = k.kind !== 'gate', r = k.kind === 'lord' ? 6 : big ? 5 : 3; rect(k.x - r, k.y - r, k.x + r, k.y + r); rooms.push({ x: k.x, y: k.y, r, kind: k.kind }); }
    for (let n = 0; n < 6; n++) { const [x, y] = cc(Math.floor(R() * W), Math.floor(R() * H)); if (rooms.every(o => dxy(x, y, o.x, o.y) > 18)) { rect(x - 3.5, y - 3.5, x + 3.5, y + 3.5); rooms.push({ x, y, r: 3.5, kind: 'room' }); } }
    e.decor = ({ R, put }) => { for (const o of rooms) if (o.kind === 'room') { put('prop_cairn', o.x - 2, o.y - 2, 1, 1, 1); put('prop_grave', o.x + 2, o.y + 1, 1, 1, 1, { flip: true }); } };
  },
  // 제물의 통로: 한 줄기 긴 행렬길과 양옆 제물 우리
  procession(e) {
    const { R, rooms, key, rect, disc, line, paths, RT } = e;
    // the road snakes across the cave in long rows, passing every key place
    const rows = [RT.y, 40, 64, 88, 112].map(v => clamp(v, 10, N - 10)), pts = [[RT.x, RT.y]]; let left = RT.x > 64;
    for (let k = 1; k < rows.length; k++) { const y = rows[k]; pts.push([left ? 16 : N - 16, rows[k - 1]]); pts.push([left ? 16 : N - 16, y]); left = !left; }
    pts.push([left ? 16 : N - 16, rows[rows.length - 1]]);
    for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2.3); paths.push(pts);
    // cages on both sides of the road, each a small cell with a narrow door
    const cages = []; for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = dxy(ax, ay, bx, by); if (L < 10) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
      for (let s = 6; s < L - 4; s += 9) for (const q of [-1, 1]) { if (R() < .3) continue; const x = ax + ux * s + nx * q * 6.5, y = ay + uy * s + ny * q * 6.5; rect(x - 2.2, y - 2.2, x + 2.2, y + 2.2); line(ax + ux * s + nx * q * 2, ay + uy * s + ny * q * 2, x, y, .9); cages.push({ x, y }); } }
    for (const k of key) { if (k.kind === 'gate') { line(k.x, k.y, pts[0][0], pts[0][1], 1.8); continue; } let bd = 1e9, bp = null; for (let i = 0; i + 1 < pts.length; i++) { const d = segDist(k.x, k.y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); if (d < bd) { bd = d; bp = i; } }
      const [ax, ay] = pts[bp], [bx, by] = pts[bp + 1], vx = bx - ax, vy = by - ay, t = clamp(((k.x - ax) * vx + (k.y - ay) * vy) / (vx * vx + vy * vy), 0, 1); line(k.x, k.y, ax + vx * t, ay + vy * t, 2);
      const r = k.kind === 'lord' ? 8 : 6.5; disc(k.x, k.y, r); rooms.push({ x: k.x, y: k.y, r, kind: k.kind }); }
    for (const c of cages) if (R() < .35) rooms.push({ x: c.x, y: c.y, r: 2, kind: 'room' });
    e.lamps = pts.slice(1, -1).map(([x, y]) => ({ x: x + 2.6, y: y + 2.6, r: 70 }));
    e.decor = ({ R, put }) => { for (const c of cages) put(R() < .6 ? 'prop_hiderack' : 'prop_trophy', c.x, c.y, 1, 1, 1, { flip: R() < .5 }); };
  }
};
// each underground gets its own build (same story places, same lords)
{ const M1 = [['skl1', 'dog1', 'zom1'], ['skl1', 'skl2', 'wolf1'], ['skl2', 'zom3', 'wolf1'], ['skl2', 'skl3', 'zom4']], M2 = [['c2cult', 'c2bone'], ['c2cult', 'c2zeal', 'c2bone'], ['c2zeal', 'c2priest', 'c2cult'], ['c2priest', 'c2guard', 'c2zeal']];
  const ROCK = [[.6, 'prop_rocks'], [.4, 'prop_rocks2']];
  const cave = (id, o) => { const z = ZONES[id]; if (!z) return; z.gen = () => { o.spots = o.spots || DG_SPOTS[id]; dgBuild(o); }; };
  const DG_SPOTS = {
    c1d1: [{ id: 'den', name: '뿌리 엉킨 굴방', x: 60, y: 58, r: 6, t: 9, pack: 1 }], c1d2: [{ id: 'hoard', name: '빼앗긴 곡식 더미', x: 66, y: 62, r: 6, t: 9, pack: 1 }],
    c1d3: [{ id: 'bones', name: '이름 없는 뼈 무덤', x: 62, y: 66, r: 6, t: 9, pack: 1 }], c1d4: [{ id: 'dugout', name: '버려진 지휘 참호', x: 64, y: 60, r: 6, t: 9, pack: 1 }],
    c2d1: [{ id: 'den', name: '제물들을 가둔 우리', x: 60, y: 58, r: 6, t: 9, pack: 1 }, { id: 'pray', name: '땅에 비는 기도처', x: 36, y: 40, r: 6, t: 9, pack: 1 }],
    c2d2: [{ id: 'well', name: '피를 붓는 우물', x: 66, y: 62, r: 6, t: 9, pack: 1 }, { id: 'robe', name: '사제들의 방', x: 90, y: 34, r: 6, t: 9, pack: 1 }],
    c2d3: [{ id: 'tomb', name: '은잔을 모신 대사제의 방', x: 62, y: 66, r: 6, t: 9, pack: 1 }, { id: 'bones', name: '제물들의 뼈를 쌓은 벽감', x: 30, y: 86, r: 6, t: 9, pack: 1 }],
    c2d4: [{ id: 'gate', name: '피 묻은 철창문', x: 64, y: 60, r: 6, t: 9, pack: 1 }, { id: 'drum', name: '기우제 북을 치는 방', x: 94, y: 90, r: 6, t: 9, pack: 1 }] };
  cave('c1d1', { seed: 6101, style: 'roots', lv: [4, 6], mons: M1, edge: [[.45, 'prop_deadtree3'], [.25, 'prop_rocks'], [.3, 'prop_rocks2']], edgeP: .55, alt: .62 });
  cave('c1d2', { seed: 6202, style: 'cellar', lv: [5, 7], mons: M1, floor: 9, edge: [[.35, 'prop_timbers'], [.35, 'prop_rocks2'], [.3, 'prop_logs']], edgeP: .4,
    decor: ({ put }) => { for (let k = 0; k < 6; k++) put('prop_haystack', 62 + (k % 3) * 2.2, 58 + Math.floor(k / 3) * 2.2, 1, 1, 1); } });
  cave('c1d3', { seed: 6303, style: 'catacomb', lv: [7, 9], mons: M1, floor: 9, edge: [[.5, 'prop_grave'], [.2, 'prop_cairn'], [.3, 'prop_rocks2']], edgeP: .35 });
  cave('c1d4', { seed: 6404, style: 'trench', lv: [8, 10], mons: M1, edge: [[.45, 'prop_timbers'], [.3, 'prop_rocks'], [.25, 'prop_logs']], edgeP: .5, alt: .66 });
  const c2deco = { c2d1: ({ put }) => { for (const [x, y] of [[55, 62], [57, 64], [63, 63]]) put('prop_hiderack', x, y, 2, 1, 1); },
    c2d2: ({ put }) => { put('bld_well', 66, 65, 1, 1, 1); put('prop_spring', 70, 60, 2, 2, 1, { sc: .9 }); },
    c2d3: ({ put }) => { put('prop_throne', 62, 60, 2, 2, 1, { sc: .9 }); put('prop_mirror', 66, 61, 1, 1, 1); },
    c2d4: ({ put }) => { put('prop_trophy', 60, 57, 1, 1, 1); put('prop_trophy', 68, 57, 1, 1, 1, { flip: true }); } };
  const SAND = [[.55, 'prop_rocks'], [.45, 'prop_rocks2']];
  cave('c2d1', { seed: 9611, style: 'rings', lv: [14, 16], mons: M2, edge: SAND, edgeP: .4, decor: c2deco.c2d1 });
  cave('c2d2', { seed: 9622, style: 'bloodlake', lv: [15, 17], mons: M2, edge: SAND, edgeP: .45, decor: c2deco.c2d2 });
  cave('c2d3', { seed: 9633, style: 'maze', lv: [17, 19], mons: M2, floor: 9, edge: [[.5, 'prop_grave'], [.25, 'prop_cairn'], [.25, 'prop_rocks2']], edgeP: .3, decor: c2deco.c2d3 });
  cave('c2d4', { seed: 9644, style: 'procession', lv: [18, 21], mons: M2, edge: SAND, edgeP: .45, decor: c2deco.c2d4 });
  if (ZONES.c2d2) ZONES.c2d2.tint = Object.assign({}, ZONES.c2d2.tint, { 3: '#4a0c12' });
}
