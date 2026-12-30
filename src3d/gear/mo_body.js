/* ===== 겹침 지도 (2026-12-12) ==============================================================================
   Tab(PC) 또는 미니맵을 누르면(휴대폰) 화면 위에 반투명 지도가 겹친다. 디아블로처럼:
   - 걸을 수 있는 땅의 테두리(숲 덩어리, 물, 건물)를 가는 선으로, 길은 옅게 칠해서
   - 마을 시설과 NPC는 아이콘과 이름으로, 출구는 문 아이콘과 이어지는 지역 이름으로
   - 아직 가 보지 않은 곳은 가려진다(큰 맵의 안개). 화면 밖 출구는 가장자리 화살표로 */
const MAPO = { on: false, k: .34, zone: '', base: null, masked: null, maskT: 0 };
// the outline of the walkable ground, drawn once per zone at map scale
function mapoBuild() {
  const k = MAPO.k, W = Math.ceil(N * 2 * HW * k) + 4, H = Math.ceil(N * 2 * HH * k) + 4, ox = N * HW * k + 2;
  // the chapter-1 zones have a drawn picture (the same one the continent map uses): the overlay shows exactly that, so both maps agree
  const th = typeof WM_THUMB !== 'undefined' && WM_THUMB[zoneId];
  if (th) { if (!th.im) { th.im = new Image(); th.im.onload = () => { MAPO.zone = ''; }; th.im.src = th.img; }
    if (th.im.complete && th.im.width) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), f = HW * k / (th.im.width / (2 * N));
      g.imageSmoothingEnabled = true; g.drawImage(th.im, 2, 2, th.im.width * f, th.im.height * f);
      MAPO.base = c; MAPO.ox = ox; MAPO.zone = zoneId + ':' + N + ':' + statics.length; MAPO.masked = null; return; } }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const P = (x, y) => [(x - y) * HW * k + ox, (x + y) * HH * k + 2];
  // a tile counts as a wall when it is water, or blocked with most of its neighbours blocked too (a lone tree does not)
  const wall = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (!block[i]) continue; if (tile[i] === 3 || ZONE.peaceful || ZONE.web) { wall[i] = 1; continue; }
    let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N || block[yy * N + xx]) n++; }
    if (n >= 5) wall[i] = 1;
  }
  // in the wilds a wood counts as a wall when the trees stand thick (5×5 around a tile mostly blocked)
  if (!ZONE.peaceful) { const S = new Int32Array((N + 1) * (N + 1)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) S[(y + 1) * (N + 1) + x + 1] = (block[y * N + x] ? 1 : 0) + S[y * (N + 1) + x + 1] + S[(y + 1) * (N + 1) + x] - S[y * (N + 1) + x];
    const box = (x0, y0, x1, y1) => { x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(N, x1); y1 = Math.min(N, y1); return S[y1 * (N + 1) + x1] - S[y0 * (N + 1) + x1] - S[y1 * (N + 1) + x0] + S[y0 * (N + 1) + x0]; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (box(x - 2, y - 2, x + 3, y + 3) >= 10 && tile[y * N + x] !== 1) wall[y * N + x] = 1; }
  const town = !!ZONE.peaceful;
  // the roads, faintly
  g.fillStyle = town ? 'rgba(0,0,0,0)' : 'rgba(255,232,190,.18)';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = tile[y * N + x]; if (t !== 1 && t !== 2) continue; const a = P(x, y), b = P(x + 1, y), q = P(x + 1, y + 1), d = P(x, y + 1); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...q); g.lineTo(...d); g.fill(); }
  // walls as soft organic shapes (like a hand-drawn survey map): the wall tiles are painted, blurred, then cut at half strength;
  // the cut edge becomes the outline and the inside is hatched
  const M = document.createElement('canvas'); M.width = W; M.height = H; const mg = M.getContext('2d'); mg.fillStyle = '#000';
  for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) { const wl = x < 0 || y < 0 || x >= N || y >= N ? 1 : wall[y * N + x]; if (town ? wl : !wl) continue; const a = P(x, y), b = P(x + 1, y), q = P(x + 1, y + 1), d = P(x, y + 1); mg.beginPath(); mg.moveTo(...a); mg.lineTo(...b); mg.lineTo(...q); mg.lineTo(...d); mg.fill(); }
  const B = document.createElement('canvas'); B.width = W; B.height = H; const bg = B.getContext('2d'); try { bg.filter = `blur(${Math.max(1.5, HH * k * .55)}px)`; } catch (_) { } bg.drawImage(M, 0, 0); bg.filter = 'none';
  const src = bg.getImageData(0, 0, W, H).data, out = g.getImageData(0, 0, W, H), o = out.data, IN = i => src[i * 4 + 3] > 120;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!IN(i)) continue; const p = i * 4;
    if (!IN(i - 1) || !IN(i + 1) || !IN(i - W) || !IN(i + W)) { o[p] = 238; o[p + 1] = 242; o[p + 2] = 246; o[p + 3] = 235; continue; }
    if (town) { o[p] = 236; o[p + 1] = 214; o[p + 2] = 168; o[p + 3] = 70; continue; }   // a street: a warm, even fill
    const h = (x + y * 2) % 9 === 0;   // diagonal hatch along the iso slope
    const a = h ? 95 : 34, f = a / 255; o[p] = Math.round(o[p] * (1 - f) + 235 * f); o[p + 1] = Math.round(o[p + 1] * (1 - f) + 238 * f); o[p + 2] = Math.round(o[p + 2] * (1 - f) + 242 * f); o[p + 3] = Math.max(o[p + 3], a);
  }
  g.putImageData(out, 0, 0);
  MAPO.base = c; MAPO.ox = ox; MAPO.zone = zoneId + ':' + N + ':' + statics.length; MAPO.masked = null;
}
// the outline with the unexplored part taken away (big zones keep a fog of where the player has been)
function mapoMasked() {
  if (!BM.fog || !ZONE.big || ZONE.peaceful) return MAPO.base;
  const b = MAPO.base, m = MAPO.masked && MAPO.masked.width === b.width ? MAPO.masked : (MAPO.masked = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }));
  const g = m.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, m.width, m.height); g.drawImage(b, 0, 0);
  // the fog canvas is the iso map at 1/8; stretch it to the map scale (a little offset: the overlay keeps a 2px margin)
  const s = MAPO.k * 8; g.globalCompositeOperation = 'destination-out'; g.drawImage(BM.fog, 2, 2, BM.fog.width * s, BM.fog.height * s); g.globalCompositeOperation = 'source-over';
  return m;
}
const MAPO_ICON = { gem: '#9fd8ff', anvil: '#e8d9b8', bag: '#f2d27a', mortar: '#9fe0a8', paw: '#e8c39a', altar: '#7fd4ff', quest: '#ffd24a', npc: '#e8e2d2', gate: '#cfe8ff', boss: '#ff6a5a', spot: '#d8c8a8' };
// small line icons in a dark disc
function mapoIcon(g, kind, x, y, r) {
  const col = MAPO_ICON[kind] || '#fff';
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(8,10,14,.78)'; g.strokeStyle = kind === 'altar' ? 'rgba(120,210,255,.95)' : 'rgba(236,208,143,.85)'; g.lineWidth = 1.3;
  if (kind === 'altar') { g.shadowColor = '#5fc8ff'; g.shadowBlur = 10; }
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; g.lineJoin = 'round'; g.lineCap = 'round'; const u = r / 10;
  g.beginPath();
  if (kind === 'anvil') { g.moveTo(-6 * u, -2 * u); g.lineTo(6 * u, -2 * u); g.lineTo(4 * u, 1 * u); g.lineTo(1.5 * u, 1 * u); g.lineTo(2.5 * u, 4.5 * u); g.lineTo(-2.5 * u, 4.5 * u); g.lineTo(-1.5 * u, 1 * u); g.lineTo(-4 * u, 1 * u); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-6 * u, -2 * u); g.quadraticCurveTo(-8 * u, -3 * u, -8.5 * u, -1 * u); g.stroke(); }
  else if (kind === 'gem') { g.moveTo(-5 * u, -1.5 * u); g.lineTo(-2.5 * u, -4.5 * u); g.lineTo(2.5 * u, -4.5 * u); g.lineTo(5 * u, -1.5 * u); g.lineTo(0, 5 * u); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-5 * u, -1.5 * u); g.lineTo(5 * u, -1.5 * u); g.stroke(); }
  else if (kind === 'bag') { g.arc(0, 2 * u, 4.5 * u, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-2.5 * u, -3 * u); g.lineTo(0, -1.5 * u); g.lineTo(2.5 * u, -3 * u); g.moveTo(-2 * u, -4.5 * u); g.lineTo(2 * u, -4.5 * u); g.stroke(); g.font = `700 ${6 * u}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 2.4 * u); }
  else if (kind === 'mortar') { g.moveTo(-5 * u, -.5 * u); g.lineTo(5 * u, -.5 * u); g.quadraticCurveTo(4.5 * u, 5 * u, 0, 5 * u); g.quadraticCurveTo(-4.5 * u, 5 * u, -5 * u, -.5 * u); g.stroke(); g.beginPath(); g.moveTo(1 * u, -.5 * u); g.lineTo(5 * u, -6 * u); g.lineWidth = 2.2; g.stroke(); }
  else if (kind === 'paw') { g.arc(0, 2.2 * u, 3 * u, 0, TAU); g.fill(); for (const [px, py] of [[-4.2, -1.6], [-1.6, -4.4], [1.6, -4.4], [4.2, -1.6]]) { g.beginPath(); g.arc(px * u, py * u, 1.4 * u, 0, TAU); g.fill(); } }
  else if (kind === 'altar') { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, r1 = k % 2 ? 2.6 : 6; g.lineTo(Math.cos(a) * r1 * u, Math.sin(a) * r1 * u); } g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0, 1.6 * u, 0, TAU); g.fill(); }
  else if (kind === 'quest') { g.font = `900 ${12 * u}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, .6 * u); }
  else if (kind === 'gate') { g.moveTo(-4.5 * u, 5 * u); g.lineTo(-4.5 * u, -1 * u); g.arc(0, -1 * u, 4.5 * u, Math.PI, 0); g.lineTo(4.5 * u, 5 * u); for (const gx of [-1.5, 1.5]) { g.moveTo(gx * u, 5 * u); g.lineTo(gx * u, -4.5 * u); } g.moveTo(-4.5 * u, 1.5 * u); g.lineTo(4.5 * u, 1.5 * u); g.stroke(); }
  else if (kind === 'boss') { g.arc(0, -1 * u, 4.2 * u, 0, TAU); g.stroke(); g.beginPath(); g.arc(-1.6 * u, -1.2 * u, 1 * u, 0, TAU); g.arc(1.6 * u, -1.2 * u, 1 * u, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-2 * u, 3 * u); g.lineTo(-2 * u, 5 * u); g.moveTo(0, 3.2 * u); g.lineTo(0, 5 * u); g.moveTo(2 * u, 3 * u); g.lineTo(2 * u, 5 * u); g.stroke(); }
  else if (kind === 'spot') { g.moveTo(0, -4.5 * u); g.lineTo(4 * u, 0); g.lineTo(0, 4.5 * u); g.lineTo(-4 * u, 0); g.closePath(); g.stroke(); }
  else { g.arc(0, -1.5 * u, 2 * u, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 5 * u, 4 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.restore();
}
function mapoLabel(g, t, x, y, col, size) {
  g.font = `600 ${size}px "IBM Plex Sans KR",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y);
}
// what the overlay marks in this zone: services, people, gates, story places, the boss
function mapoMarks() {
  const out = [], npcs = ZONE.npcs || [], svcNpc = { gem: ['gem', '세공소'], hana: ['anvil', '대장간'], miro: ['bag', '상점'], serin: ['mortar', '약초꾼'], pona: ['paw', '조련사 우리'], toby: ['bag', '상점'], ...(typeof TW !== 'undefined' && TW.mini ? TW.mini() : {}) };
  if (zoneId === 'c1town') out.push({ x: 64, y: 64, icon: 'altar', name: '엘의 제단' });
  for (const n of npcs) { const sv = svcNpc[n.id]; out.push(sv ? { x: n.x, y: n.y, icon: sv[0], name: sv[1], sub: n.name } : { x: n.x, y: n.y, icon: n.id === 'orna' || n.lines ? 'quest' : 'npc', name: n.name }); }
  for (const o of statics) if (o.k === 'portal') out.push({ x: o.x, y: o.y, icon: 'gate', name: o.name, gate: 1 });
  for (const s of ZONE.spots || []) out.push({ x: s.x, y: s.y, icon: 'spot', name: s.name, dim: 1 });
  if (ZONE.boss) out.push({ x: ZONE.boss.x, y: ZONE.boss.y, icon: 'boss', name: (MT[ZONE.boss.type] || {}).name || '보스' });
  // the current quest: the person to talk to, the place to go, or the gate toward the zone it is in
  let s = null; try { s = typeof storyCur === 'function' ? storyCur() : null; } catch (_) { }
  if (s) {
    const n = s.npc && npcs.find(n => n.id === s.npc);
    if (n) out.push({ x: n.x, y: n.y, quest: 1, r: 1.6, name: s.title });
    else if (s.zone === zoneId && s.x != null) out.push({ x: s.x, y: s.y, quest: 1, r: s.r || 2.4, name: s.title });
    else if (s.npc && !n && zoneId !== 'c1town' && ZONES.c1town && ZONE.ch1) { const g = statics.find(o => o.k === 'portal' && o.to === 'c1town'); if (g) out.push({ x: g.x, y: g.y, quest: 1, r: 1.8, name: s.title, gateq: 1 }); }
    else if (s.zone && s.zone !== zoneId) { const g = statics.find(o => o.k === 'portal' && o.to === s.zone); if (g) out.push({ x: g.x, y: g.y, quest: 1, r: 1.8, name: s.title, gateq: 1 }); }
    MAPO.questTitle = s.title;
  } else MAPO.questTitle = '';
  return out;
}
function mapoSeen(x, y) {   // has the player been near here (big zones), or is it a small zone (always known)
  if (!BM.fog || !ZONE.big || ZONE.peaceful) return true;
  const fx = ((x - y) * HW + N * HW) / 8, fy = (x + y) * HH / 8; try { return BM.fog.getContext('2d').getImageData(Math.floor(fx), Math.floor(fy), 1, 1).data[3] < 160; } catch (_) { return true; }
}
function drawMapOverlay() {
  if (!P) return;
  const key = zoneId + ':' + N + ':' + statics.length; if (MAPO.zone !== key || !MAPO.base) mapoBuild();
  const now = performance.now(); if (!MAPO.img || now - MAPO.maskT > 500) { MAPO.img = mapoMasked(); MAPO.maskT = now; MAPO.marks = mapoMarks().map(m => Object.assign(m, { seen: m.gate || mapoSeen(m.x, m.y) })); }
  const g = ctx, cw = cv.clientWidth || VW * ZOOM, ch = cv.clientHeight || VH * ZOOM, k = MAPO.k;
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const A = OPT.mapA || .55; g.fillStyle = `rgba(4,6,10,${(A * .6).toFixed(2)})`; g.fillRect(0, 0, cw, ch);
  // the map is centred on the player (lifted a little above the bottom strip)
  const cx = cw / 2, cy = ch / 2 - (HUD_OFF || 0) * ZOOM, px = (P.x - P.y) * HW * k + MAPO.ox, py = (P.x + P.y) * HH * k + 2, dx = cx - px, dy = cy - py;
  g.globalAlpha = clamp(A * 1.1, .08, 1); g.drawImage(MAPO.img, dx, dy); g.globalAlpha = 1;
  const S = (x, y) => [(x - y) * HW * k + MAPO.ox + dx, (x + y) * HH * k + 2 + dy];
  const r = cw < 700 ? 10 : 12, fs = cw < 700 ? 10.5 : 12, taken = [], bot = ch - (HUD_OFF || 0) * 2 * ZOOM - 16;
  const place = (t, x, y, size) => { g.font = `600 ${size}px "IBM Plex Sans KR",sans-serif`; const w = g.measureText(t).width + 6, h = size + 3; let yy = y;
    for (let n = 0; n < 6; n++) { if (!taken.some(b => x - w / 2 < b[2] && x + w / 2 > b[0] && yy < b[3] && yy + h > b[1])) break; yy += h; }
    taken.push([x - w / 2, yy, x + w / 2, yy + h]); return yy; };
  const T = performance.now() / 1000;
  // quest places: a gold area that breathes, under everything else
  for (const m of MAPO.marks) { if (!m.quest) continue; const [sx, sy] = S(m.x, m.y), rx = m.r * HW * k * 1.414, ry = m.r * HH * k * 1.414, p = .5 + .5 * Math.sin(T * 3);
    g.save(); g.fillStyle = `rgba(255,200,70,${.12 + p * .1})`; g.strokeStyle = `rgba(255,214,90,${.6 + p * .35})`; g.lineWidth = 2; g.setLineDash([6, 4]);
    g.beginPath(); g.ellipse(sx, sy, rx + 6, ry + 4, 0, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); g.restore(); }
  for (const m of MAPO.marks) {
    if (m.quest) { const [sx, sy] = S(m.x, m.y), off = sx < 14 || sy < 14 || sx > cw - 14 || sy > bot;
      if (!off) { g.save(); g.translate(sx, sy - r * 2.2 - Math.abs(Math.sin(T * 4)) * 4); g.fillStyle = '#ffd24a'; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 8); g.lineTo(-7, -4); g.lineTo(7, -4); g.closePath(); g.fill(); g.stroke(); g.restore();
        mapoLabel(g, '임무 · ' + m.name, sx, place('임무 · ' + m.name, sx, sy - r * 2.2 - 30, fs), '#ffd76a', fs); continue; }
      const ax = sx - cx, ay = sy - cy, t = Math.min((cw / 2 - 30) / Math.abs(ax || 1e-6), (ch / 2 - 30) / Math.abs(ay || 1e-6)), ex = cx + ax * t, ey = clamp(cy + ay * t, 56, ch - (HUD_OFF || 0) * 2 * ZOOM - 34), an = Math.atan2(ay, ax);
      g.save(); g.translate(ex, ey); g.rotate(an); g.fillStyle = '#ffd24a'; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, 0); g.lineTo(-7, -9); g.lineTo(-3, 0); g.lineTo(-7, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
      mapoLabel(g, '임무 · ' + m.name, clamp(ex - Math.cos(an) * 24, 70, cw - 70), clamp(ey - Math.sin(an) * 24 - 6, 6, ch - 20), '#ffd76a', fs); continue; }
    if (!m.seen) continue;
    const [sx, sy] = S(m.x, m.y), off = sx < 14 || sy < 14 || sx > cw - 14 || sy > bot;
    if (!off) { mapoIcon(g, m.icon, sx, sy, m.icon === 'altar' ? r + 2 : r); const z = m.dim ? fs - 1 : fs; mapoLabel(g, m.name, sx, place(m.name, sx, sy + r + 2, z), m.dim ? 'rgba(230,220,200,.7)' : m.icon === 'gate' ? '#cfe8ff' : '#f2e6c8', z); continue; }
    if (!m.gate) continue;
    // an exit off the screen: an arrow at the edge pointing to it, with the name
    const ax = sx - cx, ay = sy - cy, t = Math.min((cw / 2 - 26) / Math.abs(ax || 1e-6), (ch / 2 - 26) / Math.abs(ay || 1e-6)), ex = cx + ax * t, ey = clamp(cy + ay * t, 56, ch - (HUD_OFF || 0) * 2 * ZOOM - 34), an = Math.atan2(ay, ax);
    g.save(); g.translate(ex, ey); g.rotate(an); g.fillStyle = 'rgba(150,230,140,.95)'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -7); g.lineTo(-3, 0); g.lineTo(-6, 7); g.closePath(); g.stroke(); g.fill(); g.restore();
    mapoLabel(g, m.name, clamp(ex - Math.cos(an) * 18, 40, cw - 40), clamp(ey - Math.sin(an) * 18 - 6, 6, ch - 20), '#bff0b0', fs);
  }
  // the player: rings spreading out like ripples, and an arrow the way he faces
  g.save(); g.translate(cx, cy);
  for (let n = 0; n < 3; n++) { const f = (T * .8 + n / 3) % 1; g.strokeStyle = `rgba(110,200,255,${(1 - f) * .85})`; g.lineWidth = 2.2 * (1 - f) + .6; g.beginPath(); g.ellipse(0, 0, 6 + f * 34, (6 + f * 34) * .5, 0, 0, TAU); g.stroke(); }
  const fx = P.fdx ?? 1, fy = P.fdy ?? 0, sxv = (fx - fy) * HW, syv = (fx + fy) * HH, an = Math.atan2(syv, sxv);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1f6fd0'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 5.5, 0, TAU); g.fill(); g.stroke();
  g.rotate(an); g.fillStyle = '#6fd0ff'; g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(19, 0); g.lineTo(9, -6); g.lineTo(11, 0); g.lineTo(9, 6); g.closePath(); g.stroke(); g.fill();
  g.restore();
  if (MAPO.questTitle) mapoLabel(g, '지금 할 일 · ' + MAPO.questTitle, cx, 46, '#ffd76a', 11.5);
  // the zone name, top centre
  mapoLabel(g, ZONE.name || '', cx, 10, '#ecd08f', 15);
  mapoLabel(g, cw < 700 ? '왼쪽 위 지도 버튼으로 닫기' : 'Tab 또는 지도 버튼으로 닫기', cx, 30, 'rgba(230,220,200,.65)', 10.5);
  g.restore();
}
{ const r0 = render; render = function () { r0.apply(this, arguments); if (MAPO.on && started) drawMapOverlay(); }; }
function mapoToggle(v) { MAPO.on = v === undefined ? !MAPO.on : !!v; MAPO.maskT = 0; }
window.addEventListener('keydown', e => { if (e.code === 'Tab' && started) { e.preventDefault(); if (!paused()) mapoToggle(); } }, true);
{ const st = document.createElement('style'); st.textContent = '#mapWin #mini{display:none!important} #mapWin{height:auto!important;min-height:0!important} #btnMapO{font-weight:700;min-width:38px} #btnMapO.on{background:linear-gradient(#5a8fc8,#2a4f80)!important;color:#fff!important}'; document.head.appendChild(st);
  const wb = document.querySelector('#mapWin .wbtns'); if (wb) { const b = document.createElement('button'); b.id = 'btnMapO'; b.type = 'button'; b.title = '지도 (Tab)'; b.textContent = '지도'; b.onclick = e => { e.stopPropagation(); if (started) mapoToggle(); }; wb.insertBefore(b, wb.firstChild);
    setInterval(() => b.classList.toggle('on', MAPO.on), 300); }
  const zb = document.getElementById('btnMapZoom'); if (zb) zb.style.display = 'none'; }
