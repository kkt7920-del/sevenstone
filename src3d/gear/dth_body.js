/* ===== 2026-12-18 몬스터가 죽을 때: 폭발 대신 흙처럼 바스러진다 · 맞는 소리와 죽는 소리 =====
   1) 죽는 순간의 몬스터 그림을 그대로 떠서, 머리부터 발끝까지 마른 흙처럼 알갱이로 바스러져 발밑에 쏟아지고 잠깐 흙무더기로 남았다가 사라진다.
      흰 섬광·불꽃 폭발·불티는 없앴다. 큰 보스와 부서지는 물건은 원래 연출 그대로.
      한꺼번에 많이 죽으면(0.3초에 6마리 넘게) 남은 녀석들은 가볍게: 먼지와 작은 파편만.
   2) 맞는 소리 · 치명타 · 죽는 소리 묶음(au_body)이 파일 목록이 빠져 한 번도 울리지 않았다 → 소리 파일을 하나씩 받는다.
      죽을 때는 그 소리에 돌·뼈가 바스러지는 짧은 소리를 겹친다. */
const HIT_KEYS = ['slash', 'arrow', 'blunt', 'magic', 'crit', 'bone', 'death', 'hurt'];
hitsLoad = function () { if (HITS.loading || !AUD.ctx) return; HITS.loading = true;
  for (const k of HIT_KEYS) fetch(`sfx/hit_${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(ab => AUD.ctx.decodeAudioData(ab)).then(b => { HITS.buf[k] = b; }).catch(() => { }); };
// a short crumble: a burst of bright noise and a few cracks, made on the spot (no file)
let SH_SND = 0, SH_NOISE = null;
function shCrumble(big) {
  const A = AUD.ctx; if (!A || !AUD.on || A.state !== 'running') return; const now = performance.now(); if (now - SH_SND < 80) return; SH_SND = now;
  if (!SH_NOISE) { SH_NOISE = A.createBuffer(1, A.sampleRate * .5, A.sampleRate); const d = SH_NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const out = A.createGain(); out.gain.value = (big ? .5 : .32) * (AUD.vol != null ? AUD.vol : 1); out.connect(AUD.sfx || A.destination);
  const hit = (at, dur, f, q, g) => { const s = A.createBufferSource(); s.buffer = SH_NOISE; const bp = A.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    const e = A.createGain(), t = A.currentTime + at; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .004); e.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(bp); bp.connect(e); e.connect(out); s.start(t, Math.random() * .3, dur + .02); };
  hit(0, .18, 2400, .8, 1); hit(0, .26, 700, .9, .7);                                   // the break
  for (let i = 0; i < 4; i++) hit(.05 + i * .045 + Math.random() * .03, .05, 3000 + Math.random() * 2500, 4, .45);   // bits landing
}
// the shatter
let SH_N = 0, SH_GATE = -9;
function shSnap(m) {   // the monster as it stands, drawn into its own canvas at full screen sharpness
  const S = DPR * ZOOM, r = m.def.r || 1, h = m.def.h || 60, OW = Math.ceil(Math.max(90, r * 110 + 60)), OH = Math.ceil(h + 70), FX = OW / 2, FY = OH - 22;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(OW * S); cv.height = Math.ceil(OH * S); const g = cv.getContext('2d');
  g.setTransform(S, 0, 0, S, 0, 0); g.translate(FX - isoX(m.x, m.y), FY - isoY(m.x, m.y));
  const fl = m.flash; m.flash = 0; const fade = m.alive ? 1 : Math.max(.12, 1 - (m.dead || 0) / (m.def.deadT || .6));
  try { g.save(); drawMonster(g, m); g.restore(); } finally { m.flash = fl; }
  // where the picture actually is
  const W = cv.width, H = cv.height, id = g.getImageData(0, 0, W, H), px = id.data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  if (fade < .98) { const k = 1 / fade; for (let i = 3; i < px.length; i += 4) if (px[i]) px[i] = Math.min(255, px[i] * k); g.putImageData(id, 0, 0); }   // the body was already fading out: draw it whole again
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (px[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  return { cv, OW, OH, FX, FY, S, W, px, bx0: x0 / S, by0: y0 / S, bx1: (x1 + 2) / S, by1: (y1 + 2) / S };
}
function shShatter(m) {
  const big = !!(m.def.elite || m.ep || m.c1lord || m.def.sb), h = m.def.h || 60, r = m.def.r || 1;
  if (time - SH_GATE > .3) { SH_GATE = time; SH_N = 0; } SH_N++;
  if (time - dkGate > .14) { dkGate = time; dkN = 0; stopFrame(big ? .09 : .045); shake(big ? 4 : 2); } else if (++dkN < 3) shake(2);
  m.shPending = 1; m.shBig = big; m.shAt = time;
  later(.03, () => { if (m.shPending && !m.fly) shCrumbleNow(m); });   // not flung by the blow: it crumbles where it stands
}
// it comes to rest (or never flew): now it crumbles
function shCrumbleNow(m) {
  if (!m.shPending) return; m.shPending = 0; const big = m.shBig, h = m.def.h || 60;
  try { shCrumble(big); } catch (_) { }
  // dust where it fell (kept with the body so a tree in front hides it too)
  const puffs = []; for (let i = 0; i < (big ? 9 : 6); i++) puffs.push({ dx: (rnd() - .5) * 26, dy: -rnd() * 10, vx: (rnd() - .5) * 18, vy: -6 - rnd() * 10, r: 7 + rnd() * 7, t: 0, life: .7 + rnd() * .5 });
  const snap = SH_N <= 6 ? shSnap(m) : null;
  if (!snap) { m.dkPop = 1; for (let i = 0; i < 8; i++) { const a = rnd() * TAU, s = 1.5 + rnd() * 3; particle({ x: m.x, y: m.y, z: h * (.2 + rnd() * .5), vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: 60 + rnd() * 90, grav: 320, life: .4 + rnd() * .3, size: 2 + rnd() * 2.5, color: '#5d5448' }); } return; }
  m.shHide = 1;
  // it crumbles like dry earth: from the head down the body turns to grains that pour to its feet, heap a moment, and are gone
  const { bx0, by0, bx1, by1, FX, FY, S, W, px } = snap, G = big ? 2.6 : 2.1, HOLD = .05, CR = big ? .6 : .45, gr = [];
  for (let y = by0; y < by1; y += G) for (let x = bx0; x < bx1; x += G) { const q = (Math.floor(y * S) * W + Math.floor(x * S)) * 4; if (px[q + 3] < 70) continue;
    const k = .42, er = [104, 82, 58];   // the colours go earthy: part body colour, part dry soil
    gr.push({ x, y, x0: x, y0: y, c: `rgb(${Math.round(px[q] * k + er[0] * (1 - k))},${Math.round(px[q + 1] * k + er[1] * (1 - k))},${Math.round(px[q + 2] * k + er[2] * (1 - k))})`,
      rel: HOLD + (y - by0) / Math.max(1, by1 - by0) * CR * (.85 + rnd() * .3), vx: (x - FX) * (.6 + rnd() * .8) + (rnd() - .5) * 34, vy: -12 - rnd() * 38, floor: FY - 3 + rnd() * 6 + Math.abs(x - FX) * .08, rest: 0, out: 0 }); }
  const DUR = CR + (big ? 1.3 : 1.05);
  const E = pfx({ x: m.x, y: m.y, dur: DUR, sn: snap, gr, mon: m, puffs,
    upd: (e, dt) => { let n = 0; for (const p of e.puffs) { p.t += dt; p.dx += p.vx * dt; p.dy += p.vy * dt; p.vx *= Math.pow(.3, dt); p.vy *= Math.pow(.4, dt); }
      for (const g of e.gr) { if (e.t < g.rel || g.rest) continue; if (!g.out) { g.out = 1; if (++n < 4 && rnd() < .22) e.puffs.push({ dx: g.x - FX + (rnd() - .5) * 8, dy: -2 - rnd() * 6, vx: (rnd() - .5) * 16, vy: -4 - rnd() * 8, r: 6 + rnd() * 6, t: 0, life: .7 + rnd() * .4 }); }
        g.vy += 560 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= Math.pow(.15, dt);
        if (g.y >= g.floor) { g.y = g.floor; g.rest = 1; g.rt = e.t; } }
      if (e.t >= e.dur) { e.done = 1; return true; } return false; },
    draw: (c, e) => { const X = isoX(e.x, e.y), Y = isoY(e.x, e.y), n = e.sn, ox = X - n.FX, oy = Y - n.FY, fade = Math.min(1, Math.max(0, (e.dur - e.t) / .5));
      // what is still standing: the body below the crumbling line
      const line = n.by0 + Math.max(0, (e.t - HOLD) / CR) * (n.by1 - n.by0);
      if (line < n.by1) { c.save(); c.beginPath(); c.rect(ox, oy + line, n.OW, n.OH - line); c.clip(); c.drawImage(n.cv, ox, oy, n.OW, n.OH); c.restore(); }
      for (const p of e.puffs) { const k = p.t / p.life; if (k >= 1) continue; const rr = p.r * (1 + k * 1.6), px = X + p.dx, py = Y + p.dy;   // the dust, in the body's own place in the depth order
        const g2 = c.createRadialGradient(px, py, 0, px, py, rr); g2.addColorStop(0, `rgba(150,130,100,${.32 * (1 - k)})`); g2.addColorStop(1, 'rgba(150,130,100,0)'); c.fillStyle = g2; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill(); }
      c.save(); c.globalAlpha = fade; const sz = G * .95;
      for (const g of e.gr) { if (e.t < g.rel) continue; let k = 1; if (g.rest) { k = 1 - (e.t - g.rt - .2) / .55; if (k <= 0) continue; if (k > 1) k = 1; }   // a grain that has landed sinks into the ground
        c.globalAlpha = fade * k; c.fillStyle = g.c; c.fillRect(ox + g.x - sz / 2, oy + g.y - sz / 2, sz, g.rest ? sz * .6 : sz); }
      c.restore(); } });
  m.shFx = E;   // drawn where the monster stands in the depth order: a tree or a wall in front of it hides it
}
dkImpact = function (m) { shShatter(m); };
// flung by the killing blow (hh_body): it flies, lands, skids — and crumbles there. No white burst as it leaves the ground.
{ const hf = hhFly; hhFly = function (m, dt) { const f = m.fly;
    if (m.shPending && f && !f.go && f.t + dt >= 0) { const f0 = fx; fx = function (k) { if (k === 'fx_hit') return; return f0.apply(this, arguments); }; try { return hf.apply(this, arguments); } finally { fx = f0; } }
    const r = hf.apply(this, arguments); if (m.shPending && (!m.fly || time - m.shAt > 2)) shCrumbleNow(m); return r; }; }
{ const dm = drawMonster; drawMonster = function (c, m) { if (m && !m.alive && m.shHide) { const e = m.shFx; if (e && !e.done) try { e.draw(c, e); } catch (_) { } return; } return dm.apply(this, arguments); }; }
// the crumbling body stays in the monster list (so it is depth-sorted) until its grains are gone
{ const um = updMonsterInner; updMonsterInner = function (m, dt) { const r = um.apply(this, arguments); if (m && !m.alive && m.shFx) m.dead = m.shFx.done ? 99 : Math.min(m.dead || 0, .05); else if (m && !m.alive && m.shPending) m.dead = Math.min(m.dead || 0, (m.def.deadT || .6) * .7); return r; }; }
// a flung body never comes down on a tree, rock or wall: its flight is cut short to the last open ground on its way
{ const hl = hhLaunch; hhLaunch = function (m) { const r = hl.apply(this, arguments); try { const f = m && m.fly; if (!f) return r;
      const L = Math.hypot(f.ex, f.ey) * 1.18; if (L < .05) return r; const ux = f.ex / L * 1.18, uy = f.ey / L * 1.18; let ok = 0;
      for (let s = L; s > 0; s -= .2) { const x = f.x0 + ux * s / 1.18, y = f.y0 + uy * s / 1.18, x2 = f.x0 + ux * s, y2 = f.y0 + uy * s;
        if (canStand(x, y, false) && canStand(x2, y2, false)) { ok = s / 1.18; break; } }
      const k = ok / (L / 1.18); f.ex *= k; f.ey *= k; } catch (_) { } return r; }; }
// the white dust the flung-corpse code (hh_body) throws up is drawn over everything, trees included: a body that crumbles brings its own dust instead
let SH_NODUST = 0;
{ const hd = hhDust; hhDust = function () { if (SH_NODUST) return; return hd.apply(this, arguments); }; }
{ const k0 = kill; kill = function (m) { const crumb = m && m.alive && m.def && !m.def.boss && !m.def.brk && !m.ally && !m.tamed; if (crumb) SH_NODUST++; try { return k0.apply(this, arguments); } finally { if (crumb) SH_NODUST--; } }; }
{ const hf = hhFly; hhFly = function (m) { if (!(m && m.shPending)) return hf.apply(this, arguments); SH_NODUST++; try { return hf.apply(this, arguments); } finally { SH_NODUST--; } }; }

/* ===== 2026-12-20 보스방에서 쓰러지면 되살아나자마자 다시 쓰러지던 일 막기 =====
   1) 싸우는 동안 보스가 불러내는 졸개는 보스 곁에 14마리까지만 (오래 싸우면 끝없이 쌓여 수백 마리가 되었다)
   2) 보스가 살아 있는 곳에서 쓰러져 되살아나면, 보스가 불러낸 졸개는 물러가고 3초 동안 무적 (보스 체력은 그대로) */
const BOSS_ADD_CAP = 14;
function bossNear(x, y, r) { for (const m of monsters) if (m.alive && m.def && m.def.boss && dxy(m.x, m.y, x, y) < r) return m; return null; }
{ const sm = spawnMonster; spawnMonster = function (type, x, y, lvl) {
    const m = sm.apply(this, arguments);
    try {
      if (m && started && !(m.def && (m.def.boss || m.def.brk))) { const b = bossNear(x, y, 9);
        if (b && b.aggro) { m._bAdd = 1; let n = 0; for (const o of monsters) if (o !== m && o.alive && o._bAdd && dxy(o.x, o.y, b.x, b.y) < 18) n++;
          if (n >= BOSS_ADD_CAP) { m.alive = false; const i = monsters.indexOf(m); if (i >= 0) monsters.splice(i, 1); } } }
    } catch (e) { }
    return m; }; }
{ const rs = respawn; respawn = function () {
    const r = rs.apply(this, arguments);
    try { if (monsters.some(m => m.alive && m.def && m.def.boss)) {
        for (let i = monsters.length - 1; i >= 0; i--) if (monsters[i]._bAdd) monsters.splice(i, 1);
        P.invulT = Math.max(P.invulT || 0, time + 3); } } catch (e) { }
    return r; }; }

/* ===== 2026-12-20 가디언이 쓰러지고 2.4초 안에 다른 곳으로 옮겨 가면(자동 진행·이동) 보석을 받는 예약이 지워져,
   '보석 정화하기·인장에 끼우기'에서 영영 막히던 것: 그 단계인데 보석이 없으면 그 자리에서 받는다 ===== */
{ const st = storyTick; storyTick = function () {
    try { const s = storyCur(); if (s && (s.t === 'purify' || s.t === 'equip') && s.stone && !ownStone(s.stone) && !hasStone(s.stone) && !(s.stone !== 'jade' && TG_KIND[s.stone] && TG_KIND[s.stone].zone === zoneId)) stoneGain(s.stone);   // 보스 방 안에서는 마지막 말 → 보석이 떨어짐 → 줍기 차례를 지킨다 (2026-12-31: 안내창이 마지막 말을 덮던 것)
    } catch (e) { }
    return st.apply(this, arguments); }; }

/* ===== 2026-12-20 밀려나거나 튕겨서 바위·목책 같은 막힌 칸 안에 들어가 버리면 어느 쪽으로도 못 움직이던 것:
   0.6초 넘게 막힌 자리에 서 있으면 가장 가까운 빈칸으로 옮겨 준다 (도약·돌진·연출 중은 제외) ===== */
{ const up = update; update = function (dt) {
    const r = up.apply(this, arguments);
    try {
      if (P && P.alive && !P.leap && !P.dash && !(typeof CS !== 'undefined' && CS.on) && !canStand(P.x, P.y, false)) {
        P._inWall = (P._inWall || 0) + dt;
        if (P._inWall > .6) { P._inWall = 0; const o = nearestOpen(P.x, P.y, false); if (o) { P.x = o[0] + .5; P.y = o[1] + .5; P.path = null; } }
      } else if (P) P._inWall = 0;
    } catch (e) { }
    return r; }; }

/* ===== 2026-12-20 지역 문(출구)이 집·바위·목책에 둘러싸여 걸어서 닿을 수 없던 것 (4장 바못 → 5장 젖은 갱도 입구 등):
   지역을 열 때마다 모든 문이 도착 자리에서 걸어 닿는지 보고, 닿지 않으면 가장 적게 허무는 길(막힌 칸을 되도록 덜 지나는 길)을 두 칸 폭으로 낸다 ===== */
const GATEFIX = { gone: [], n: 0 };
function gateReachFix() {
  if (!ZONE || !ZONE.spawn || typeof block === 'undefined') return 0;
  const open = i => !block[i];
  let s0 = Math.floor(ZONE.spawn.y) * N + Math.floor(ZONE.spawn.x);
  if (!open(s0)) { const o = nearestOpen(ZONE.spawn.x, ZONE.spawn.y, false); if (!o) return 0; s0 = o[1] * N + o[0]; }
  const seen = new Uint8Array(N * N), q = [s0]; seen[s0] = 1;
  const flood = () => { while (q.length) { const i = q.pop(), x = i % N, y = (i / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + a, yy = y + b; if (xx < 1 || yy < 1 || xx >= N - 1 || yy >= N - 1) continue; const j = yy * N + xx; if (!seen[j] && open(j)) { seen[j] = 1; q.push(j); } } } };
  flood();
  let fixed = 0;
  for (const o of statics) {
    if (o.k !== 'portal') continue;
    const px = o.ax ?? o.x, py = o.ay ?? o.y; let ok = false;
    for (let y = Math.floor(py - 1); y <= Math.floor(py + 1) && !ok; y++) for (let x = Math.floor(px - 1); x <= Math.floor(px + 1); x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; if (seen[y * N + x] && dxy(px, py, x + .5, y + .5) < 1.3) { ok = true; break; } }
    if (ok && findPath(ZONE.spawn.x, ZONE.spawn.y, px, py, false)) continue;
    // cheapest way from the gate to any reachable tile: open tiles cost 1, blocked tiles 7
    const sx = Math.max(1, Math.min(N - 2, Math.floor(px))), sy = Math.max(1, Math.min(N - 2, Math.floor(py))), si = sy * N + sx;
    const D = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), H = [[0, si]]; D[si] = 0; let end = -1;
    while (H.length) { let bi = 0; for (let k = 1; k < H.length; k++) if (H[k][0] < H[bi][0]) bi = k; const [d, i] = H[bi]; H[bi] = H[H.length - 1]; H.pop(); if (d > D[i]) continue;
      if (seen[i]) { end = i; break; }
      const x = i % N, y = (i / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + a, yy = y + b; if (xx < 1 || yy < 1 || xx >= N - 1 || yy >= N - 1) continue; const j = yy * N + xx, nd = d + (open(j) ? 1 : 7); if (nd < D[j]) { D[j] = nd; from[j] = i; H.push([nd, j]); } } }
    if (end < 0) continue;
    const ref = tile[end], cut = new Set();
    for (let i = end; i >= 0; i = from[i]) { const x = i % N, y = (i / N) | 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const xx = x + a, yy = y + b; if (xx < 1 || yy < 1 || xx >= N - 1 || yy >= N - 1) continue; cut.add(yy * N + xx); } if (i === si) break; }
    for (const i of cut) { if (block[i]) { block[i] = 0; if (tile[i] !== 3) tile[i] = ref; } if (!seen[i]) { seen[i] = 1; q.push(i); } }
    for (let k = statics.length - 1; k >= 0; k--) { const s = statics[k]; if (s.k === 'portal' || s.k === 'npc' || s.k === 'lamp' || s.k === 'brazier') continue; const w = s.w || 1, d2 = s.d || 1; let hit = false;
      for (let yy = Math.floor(s.y); yy < Math.floor(s.y) + d2 && !hit; yy++) for (let xx = Math.floor(s.x); xx < Math.floor(s.x) + w; xx++) if (cut.has(yy * N + xx)) { hit = true; break; }
      if (hit) { statics.splice(k, 1); for (let yy = Math.floor(s.y); yy < Math.floor(s.y) + d2; yy++) for (let xx = Math.floor(s.x); xx < Math.floor(s.x) + w; xx++) { const j = yy * N + xx; if (j >= 0 && j < N * N && block[j] && tile[j] !== 3) { block[j] = 0; tile[j] = ref; } } GATEFIX.gone.push(s.spr || s.k); } }
    flood(); fixed++; GATEFIX.n++;
  }
  if (fixed) { try { renderGround(); } catch (e) { } }
  return fixed;
}
// 마을 꾸미기(집·울타리)가 지역을 연 뒤에 얹히는 곳도 있어서, 지역에 들어온 첫 프레임에 본다
{ const up = update; update = function (dt) { if (zoneId !== GATEFIX.z) { GATEFIX.z = zoneId; try { gateReachFix(); } catch (e) { console.warn('gateReachFix', e); } } return up.apply(this, arguments); }; }

/* ===== 2026-12-20 길찾기가 3000칸만 뒤지고 포기해서, 집이 많은 마을을 가로지르는 먼 길(4장 바못 → 5장 젖은 갱도 입구,
   5장 마을 → 밧줄 다리)을 못 찾고 곧장 걷다 집에 걸려 서 있던 것: 사람(플레이어·동료)의 길은 더 멀리까지 찾는다 ===== */
{ const fp0 = findPath; let fpLong = null;
  try { const src = fp0.toString(); if (src.includes('++exp > 3000')) fpLong = new Function('return ' + src.replace('++exp > 3000', '++exp > 24000'))(); } catch (e) { }
  findPath = function (sx, sy, gx, gy, mon) { const r = fp0.apply(this, arguments); if (r || mon || !fpLong) return r; return fpLong(sx, sy, gx, gy, mon); }; }

/* ===== 2026-12-20 발사체 수·투사체 연사 접두사가 일부 기술에만 먹던 것:
   투사체 목록(projs)이 매 프레임 새 배열로 걸러지면서 접두사 처리(pjPush)가 빠지고, 다음 그림 그리기 때에야 다시 붙었다.
   그 사이(같은 프레임의 기술 효과·소환수·설치물 처리)에 나간 투사체는 갈래·연사가 붙지 않았다.
   걸러진 새 배열도 같은 종류로 이어지게 해서 언제 나간 투사체든 똑같이 적용한다 ===== */
class PjArr extends Array { push(...a) { return typeof pjPush === 'function' ? pjPush.apply(this, a) : Array.prototype.push.apply(this, a); } }
{ const U = update; update = function (dt) { try { if (!(projs instanceof PjArr)) projs = PjArr.from(projs); } catch (e) { } return U.apply(this, arguments); }; }

/* ===== 2026-12-20 장비 접두사가 모든 스킬을 바꾸게 (발사체 수 · 투사체 연사 · 스킬 범위 · 스킬 지속시간) =====
   8직업 스킬을 하나씩 쏴 보며 접두사가 먹지 않던 기술을 찾아 고쳤다.
   · 발사체 수: 화살·검기·창·폭탄·포격처럼 기술 자체가 날아가는 것은 같은 기술이 양옆으로 갈래져 한 번 더(수치만큼, 갈래마다 70%)
   · 투사체 연사: 같은 기술이 0.18초 간격으로 다시 나감(수치만큼, 75%)
   · 설치 장치(레이저 아이·플래시 바이저·점프 레그)는 장치가 쏘는 빔·섬광·착지에, 탄약을 바꾸는 기술(프로스트 셸 등)은 바뀐 기본 공격 탄에 적용
   · 백스텝 샷은 폭발 화살이, 그래플 애로우는 모은 자리의 회오리 폭발이 늘어남
   · 스킬 범위: 기술이 만드는 효과의 반경(폭발·장판·지대·내려찍기·빔 폭)과 기술 안에서 쓰는 범위 판정이 넓어짐 (그림도 같이 커짐)
   · 스킬 지속시간: 소환수(정령·늑대·새·나무·골렘·부대·헬기 등)·장판·지대·지속 효과가 그만큼 오래 감 */
const SKX = { scaled: new Set(), proj: new Set(["건십 출격", "기가 레이저", "독 화살 비", "드래곤 슬래시", "바인딩 샷", "박격포", "발키리 랜스", "번개 투창", "번개 화살", "블레이드 웨이브", "사슬 던지기", "스타 폴 애로우", "신성한 빛", "실드 부메랑", "천공의 화살", "칼날비", "폭발 화살", "피어싱 샷", "허리케인 딜러", "현상금 사냥", "더블 샷"]), rep: new Set(["건십 출격", "기가 레이저", "독 화살 비", "드래곤 슬래시", "바인딩 샷", "발키리 랜스", "번개 투창", "번개 화살", "블레이드 웨이브", "사슬 던지기", "스타 폴 애로우", "신성한 빛", "실드 부메랑", "에어 스트라이크", "천공의 화살", "칼날비", "클러스터 밤", "폭발 화살", "피어싱 샷", "허리케인 딜러", "더블 샷"]), aoe: new Set(["건카타", "건호크", "겁 주기", "고문대", "공개 처형", "권총 타격", "균열 파동", "그라운드 웨이브", "그리즐리 볼", "그리즐리 클로", "그림자 난무", "그림자 습격", "그림자 일섬", "기가 레이저", "기공 유도탄", "기공탄", "기공파", "낙인 인두", "낙인 폭발", "난도질", "내동댕이치기", "내려치기", "단두", "대거 스로우", "대곰 강림", "대지 강타", "대지의 수호곰", "대화형식", "더블 배럴", "더블 샷", "더블 슬래시", "데스페라도", "독 안개 덫", "독 화살 비", "돌격 찌르기", "돌려차기", "돌진", "듀얼 챌린지", "드래곤 브레스", "드래곤 스피어", "드래곤 슬래시", "드릴 너클", "드릴 암", "라이트닝 볼트", "래피드 스팅", "랜스 차지", "레이저 아이", "렌드", "로켓 암", "리펄서 샷", "망치 던지기", "멀티 샷", "메가 펀치", "물어뜯기", "물의 정령", "미사일 흉갑", "바람의 이동", "바인딩 샷", "발키리 랜스", "백스텝 샷", "벅샷", "번개 투창", "번개 화살", "번개의 정령", "베어 리프", "베어 허그", "불스아이", "불의 정령", "블레이드 웨이브", "블리자드", "빙결 화살", "사냥 신호", "사선 베기", "사슬 던지기", "사슬 도약", "사슬 휘감기", "삼연 창파", "섬광 연환격", "섬광 질주", "성역", "소닉 블레이드", "손목 슈터", "쇼타임", "수직 베기", "쉐도우 클론", "스냅 킥", "스윕 슬래시", "스타 폴 애로우", "스톰프 레그", "스파이크 브레이커", "스플레쉬 나이프", "슬래시", "슬러그 블래스트", "신성의 고리", "신성한 빛", "신성한 손길", "실드 러시", "실드 배시", "실드 부메랑", "심판의 망치", "아이스 랜스", "아이스볼", "아케인 미사일", "아크 방전", "암살", "앞발 후려치기", "야수 질주", "어스 브레이커", "어쌔시네이트", "얼음 화살", "연속 투척", "연환각", "올가미 덫", "올려 베기", "워터 블레스", "위협의 포효", "윙 대시", "육중한 돌진", "음표 세례", "이단 선고", "잿더미 비", "전광석화", "점프 레그", "정령 교감", "정의", "정화의 불길", "족쇄", "질풍 질주", "찌르기", "차지", "차지 샷", "채찍 연타", "처형", "처형인의 일격", "천검 강림", "천공의 화살", "캐터필러", "퀵 샷", "크로스 슬래시", "크로스 파이어", "타이탄 브레이커", "탐지 헤드", "트리플 스러스트", "파쇄 일격", "파이어 스톰", "파천권", "팜 스트라이크", "패닝 샷", "팬 애로우", "팬 오브 나이브즈", "팬텀 엣지", "폭발 화살", "폭염의 검", "프로스트 셸", "플라즈마 캐논 암", "플래시 바이저", "플레임 쓰로워", "피어스 스러스트", "피어싱 샷", "향로 강타", "헌드레드 피스트", "험비 호출", "헤비 스윙", "현상금 사냥", "호격권", "화형대", "회전 사격", "회전 채찍", "회피 사격", "후리기", "휘감아 끌기"]), dur: new Set(["EMP 폭발", "건십 출격", "겁 주기", "광상곡", "그래플 애로우", "뇌신 강림", "늑대 무리", "대곰 강림", "대지의 수호곰", "데스 플립", "독 안개 덫", "독 화살 비", "돌 골렘", "드릴 너클", "마나 회귀", "메테오", "물의 정령", "바람의 이동", "바람의 정령", "백스텝 샷", "번개의 정령", "부대 출동", "불의 정령", "블래스트 점프", "블랙홀", "블리자드", "새 떼", "성역", "스타 폴 애로우", "슬러그 블래스트", "신성의 고리", "썬더 스톰", "아주르 드래곤", "야수 질주", "오비탈 실드", "올가미 덫", "워터 블레스", "잿더미 비", "전광석화", "정령 교감", "정령왕 소환", "정령의 가호", "정령의 나무", "정의", "족쇄", "질풍 질주", "채찍 그네", "채찍 연타", "탐지 헤드", "프로스트 셸", "향로 강타", "헌드레드 피스트", "험비 호출", "헤븐 스피어", "현상금 사냥", "화염 회오리", "화형대", "회피 사격", "휘감아 끌기"]) };
let SKN = '', SKRR = 0;   // 지금 처리 중인 기술 이름 · 다시 쏘는 중인지
const skAoeK = () => 1 + ((P && P.aoeP) || 0), skDurK = () => 1 + ((P && P.durP) || 0);
const skAoeOn = () => !!(SKN && (SKN === '__fx' || SKX.aoe.has(SKN)) && P && P.aoeP > 0), skDurOn = () => !!(SKN && (SKN === '__fx' || SKX.dur.has(SKN)) && P && P.durP > 0);
// 기술이 예약한 일(later)에도 그 기술 이름이 따라간다
{ const L0 = later; later = function (t, fn) { const n = SKN, rr = SKRR; if (n && typeof fn === 'function') { const f = fn; fn = function () { const p = SKN, pr = SKRR; SKN = n; SKRR = rr; try { return f.apply(this, arguments); } finally { SKN = p; SKRR = pr; } }; } return L0.call(this, t, fn); }; }
// 범위 판정 도우미: 기술 안에서 부를 때 반경을 넓힌다
for (const [nm, ri] of [['arBoom', 2], ['drNear', 2], ['mgNear', 2], ['mgBoom', 2], ['mgBlast', 2], ['mgFireBoom', 2], ['mgArcBurst', 2], ['sgBoom', 2], ['sgExplode', 2], ['sgFireZone', 2], ['tmNear', 2], ['spAoe', 2], ['ring', 2], ['drShock', 2], ['drCrack', 2], ['drDustWave', 2], ['hhRing', 2], ['fQuake', 2], ['fCracks', 2], ['healUnits', 2], ['mgScorch', 2], ['mgCrater', 2], ['rgSmokeCloud', 2], ['arFrost', 2], ['lineHit', 5]]) {
  try { const f0 = window[nm] || eval(nm); if (typeof f0 !== 'function') continue;
    const w = function () { if (skAoeOn() && typeof arguments[ri] === 'number') { const a = Array.prototype.slice.call(arguments); a[ri] *= skAoeK(); return f0.apply(this, a); } return f0.apply(this, arguments); };
    eval(nm + ' = w'); } catch (e) { }
}
// 기술이 만드는 효과(SKFX·pfx)·지대(zones)·소환수(allies): 만들어지는 순간 반경·지속시간을 늘린다
function skScaleFx(e) { if (!e || e.__skx) return; e.__skx = 1;
  if (skAoeOn()) { const k = skAoeK(); let sc = 0; for (const f of ['R', 'r', 'rad', 'radius']) if (typeof e[f] === 'number' && e[f] > .3 && e[f] < 20) { e[f] *= k; sc = 1; } if (typeof e.w === 'number' && e.w < 6 && e.len) { e.w *= k; sc = 1; } if (sc) { e.__skr = 1; if (SKN && SKN !== '__fx') SKX.scaled.add(SKN); } }
  if (skDurOn()) { const k = skDurK(); if (typeof e.dur === 'number' && e.dur >= 1 && e.dur < 90) { e.dur *= k; if (typeof e.max === 'number') e.max *= k; } if (typeof e.life === 'number' && e.life >= 1 && e.life < 90) e.life *= k; } }
function skHookArr(A) { if (!A || A.__skh) return; const p0 = A.push; A.push = function () { try { if (SKN) for (const e of arguments) skScaleFx(e); } catch (_) { } return p0.apply(this, arguments); }; A.__skh = 1; }
{ const U = update; update = function (dt) { try { skHookArr(SKFX); skHookArr(zones); } catch (e) { } return U.apply(this, arguments); }; }
{ const AA = addAlly; addAlly = function () { const a = AA.apply(this, arguments); try { if (a && skDurOn() && typeof a.t === 'number' && a.t < 90) { const k = skDurK(); a.t *= k; if (typeof a.dur === 'number') a.dur *= k; } } catch (_) { } return a; }; }
{ const PD = prDot; prDot = function (m, mult, dur) { return PD.call(this, m, mult, skDurOn() ? dur * skDurK() : dur); }; }
// 다시 쏘기 (발사체 갈래 · 연사)
function skReRun(sk, f0, i, a0, mul, rot) {
  if (!P || !P.alive || P.form !== f0) return; const lv = skLv(f0, i); let a = a0;
  if (rot) { const c = Math.cos(rot), s = Math.sin(rot), dx = a0.dx * c - a0.dy * s, dy = a0.dx * s + a0.dy * c, L = Math.hypot(a0.x - P.x, a0.y - P.y) || (sk.rng || 5); a = Object.assign({}, a0, { dx, dy, x: P.x + dx * L, y: P.y + dy * L }); }
  const pS = SKM, pF = FXC, pH = HOLY, pN = SKN, pR = SKRR, rg = typeof rgPlan === 'function' ? rgPlan : null;
  SKM = skMul(lv) * (1 + (P.skillP || 0)) * routeMul(f0, i) * (sk.bal || 1) * mul; FXC = 1; HOLY = holyNow(); REP_ON = 1; SKRR = 1; SKN = sk.name; LAST_SK_T = time; SK_IN++;
  // 레인저의 동작 예약(rgPlan)은 같은 동작이면 앞의 것을 덮으므로, 다시 쏠 때는 그 순간들을 시간으로만 예약한다
  if (rg) rgPlan = function (act, ev) { for (const [f, fn] of ev) later(f * .04, () => { try { fn(f); } catch (_) { } }); };
  try { sk.fn.call(sk, a, lv); } catch (e) { } finally { if (rg) rgPlan = rg; SK_IN--; SKM = pS; FXC = pF; HOLY = pH; REP_ON = 0; SKRR = pR; SKN = pN; }
}
{ const U = useSkill; useSkill = function (i, auto, at) {
    const f0 = P && P.form, sk = P && curForm().s[i], cd0 = P && P.skillCd ? P.skillCd[i] || 0 : 0, mp0 = P ? P.mp : 0, pN = SKN;
    SKN = sk ? sk.name : ''; let r; try { r = U.apply(this, arguments); } finally { SKN = pN; }
    try {
      if (!sk || sk.tog || SKRR) return r; const cast = (P.skillCd[i] || 0) > cd0 + .01 || P.mp < mp0 - .01; if (!cast) return r;
      const np = SKX.proj.has(sk.name) ? (P.proj || 0) : 0, nr = SKX.rep.has(sk.name) ? (P.rep || 0) : 0;
      const aim = () => at ? aimAt(at, sk.rng || 5) : aimPoint(sk.rng || 5, true), a0 = aim();
      if (np) for (let k = 1; k <= np; k++) later(.05 * k, () => skReRun(sk, f0, i, a0, .7, (k % 2 ? 1 : -1) * .22 * Math.ceil(k / 2)));
      if (nr) for (let k = 1; k <= nr; k++) later(.18 * k + .05 * np, () => skReRun(sk, f0, i, aim(), .75, 0));
      // 백스텝 샷: 폭발 화살이 늘어남 · 그래플 애로우: 모은 자리에서 회오리가 다시 터짐
      const n2 = (P.proj || 0) + (P.rep || 0);
      if (n2 && sk.name === '백스텝 샷') { const dx = a0.dx, dy = a0.dy;
        for (let k = 1; k <= n2; k++) later(.18 + .1 * k, () => { if (!P.alive) return; const near = monsters.filter(m => m.alive && dist(P, m) < 7).sort((p, q) => dist(P, p) - dist(P, q)), t = near[k % Math.max(1, near.length)] || null;
          const an = (k % 2 ? 1 : -1) * .3 * Math.ceil(k / 2), c = Math.cos(an), s = Math.sin(an), tx = t ? t.x : P.x + (dx * c - dy * s) * 3.5, ty = t ? t.y : P.y + (dx * s + dy * c) * 3.5, mul = k <= (P.proj || 0) ? .7 : .75;
          try { arLoose(dx, dy, 1.2); } catch (_) { } arLob(P.x, P.y, tx, ty, .2, { el: 'fire', h: 30, k: 1.1 }, () => arBoom(tx, ty, 1.6 * skAoeK(), 2 * mul, .8)); }); }
      if (n2 && sk.name === '그래플 애로우') for (let k = 1; k <= n2; k++) later(.95 + .22 * k, () => { if (!P.alive) return; const x = P.x + P.fdx * 1.3, y = P.y + P.fdy * 1.3, mul = k <= (P.proj || 0) ? .7 : .75;
          arBoom(x, y, 1.9 * skAoeK(), .8 * mul, .9); try { ring(x, y, 1.9 * skAoeK(), 'rgba(200,235,220,.8)', .4, 4); fx('fx_tornado', x, y, { z: 10, size: 150, cap: 6 }); } catch (_) { } });
    } catch (e) { }
    return r; }; }
// 설치 장치: 레이저 아이는 빔이 갈래·연사, 플래시 바이저는 섬광, 점프 레그는 착지가 늘어남
try {
  const wrapDev = (k, extra) => { const f0 = MKB[k]; if (!f0) return; MKB[k] = function (a) { const c0 = a.cd; const r = f0.apply(this, arguments); try { if (c0 <= 0 && a.cd > 0 && P && ((P.proj || 0) + (P.rep || 0)) > 0) extra(a); } catch (_) { } return r; }; };
  wrapDev('eye', a => { const L = monsters.filter(m => m.alive && dxy(a.x, a.y, m.x, m.y) < 7).sort((p, q) => dxy(a.x, a.y, p.x, p.y) - dxy(a.x, a.y, q.x, q.y));
    for (let k = 1; k <= (P.proj || 0); k++) { const t = L[k] || L[0]; if (t) mkBeam(a, t, 7, .55 * .7, 1.7, '160,240,255', 9); }
    for (let k = 1; k <= (P.rep || 0); k++) later(.12 * k, () => { if (a.dead) return; const t = MK.near(a.x, a.y, 7); if (t) mkBeam(a, t, 7, .55 * .75, 1.7, '160,240,255', 9); }); });
  wrapDev('visor', a => { const R = 1.8 * skAoeK();
    for (let k = 1; k <= (P.proj || 0); k++) { const an = k * 2.1, x = a.x + Math.cos(an) * 1.2, y = a.y + Math.sin(an) * 1.2; aoe(x, y, R * .8, P.power * .6 * .7, MK.o(a)); sparks(x, y, '#e8ffff', 6, 20); }
    for (let k = 1; k <= (P.rep || 0); k++) later(.15 * k, () => { if (a.dead) return; aoe(a.x, a.y, R, P.power * .6 * .75, MK.o(a)); sparks(a.x, a.y, '#e8ffff', 8, 24); }); });
  wrapDev('jump', a => {
    for (let k = 1; k <= (P.proj || 0); k++) { const an = k * 2.4, x = a.x + Math.cos(an) * 1.6, y = a.y + Math.sin(an) * 1.6; aoe(x, y, 1.3, P.power * 1.5 * .7, MK.o(a, { knock: 2 })); try { fx('fx_dust', x, y, { z: 10, size: 110, cap: 8 }); } catch (_) { } }
    for (let k = 1; k <= (P.rep || 0); k++) later(.25 * k, () => { if (a.dead) return; aoe(a.x, a.y, 1.6, P.power * 1.5 * .75, MK.o(a, { knock: 2 })); try { fx('fx_dust', a.x, a.y, { z: 10, size: 130, cap: 8 }); shake(2); } catch (_) { } }); });
} catch (e) { console.warn('skx dev', e); }
// 탄약을 바꾸는 기술(프로스트 셸·썬더 셸·폭렬 슬러그): 바뀐 기본 공격 탄에도 발사체 수·연사가 붙는다
{ const PJ0 = pjPush; pjPush = function () { try { if (P && P.cls === 'gun' && P.form === 1 && typeof sgAmmo === 'function' && sgAmmo()) { const L = []; for (const q of arguments) if (q && q.basic && !q.hostile && !q.__pj) { L.push(q); q.basic = 0; } SK_IN++; try { return PJ0.apply(this, arguments); } finally { SK_IN--; for (const q of L) q.basic = 1; } } } catch (_) { } return PJ0.apply(this, arguments); }; }

// 기술 효과(SKFX)가 움직이며 때리는 동안에도: 범위·지속이 빠져 있던 기술의 효과가 살아 있으면 그 처리 중에는 그 기술로 본다
{ const U = updSkfx; updSkfx = function (dt) { let on = false; try { if (P && (P.aoeP > 0 || P.durP > 0)) for (const e of SKFX) if (e.__skn && !(e.__skr && P.durP <= 0)) { on = true; break; } } catch (_) { }
    if (!on) return U.apply(this, arguments); const p = SKN; SKN = '__fx'; try { return U.apply(this, arguments); } finally { SKN = p; } }; }
{ const sf = skScaleFx; skScaleFx = function (e) { if (e && SKN && SKN !== '__fx' && (SKX.aoe.has(SKN) || SKX.dur.has(SKN))) e.__skn = SKN; return sf.apply(this, arguments); }; }
// 범위: 판정 반경이 기술 안에 박혀 있는 기술은, 맞은 적 둘레로 넓어진 만큼 같은 피해가 번진다 (한 번 휘두름에 한 마리당 한 번)
const SKSPL = { t: -1, key: '', hit: new Set() };
{ const DM = dmgMonster; dmgMonster = function (m, base, o) {
    const r = DM.apply(this, arguments);
    try { if (m && !(o && (o.__spl || o.ally || o.dot)) && skAoeOn() && !SKX.scaled.has(SKN) && typeof base === 'number' && base > 0 && !(m.def && m.def.brk)) {
        if (SKSPL.key !== SKN || time - SKSPL.t > .25) { SKSPL.key = SKN; SKSPL.hit = new Set(); } SKSPL.t = time; SKSPL.hit.add(m);
        const ext = (skAoeK() - 1) * 1.8;
        if (ext > .05) for (const q of monsters) { if (!q.alive || q === m || SKSPL.hit.has(q) || q.tamed || q.ally) continue; if (dxy(m.x, m.y, q.x, q.y) > ext + q.def.r * .5) continue;
          SKSPL.hit.add(q); SKSPL.n = (SKSPL.n || 0) + 1; DM.call(this, q, base, Object.assign({}, o || {}, { __spl: 1 })); try { if (rnd() < .5) ring(q.x, q.y, .45, 'rgba(255,235,190,.7)', .25, 2); } catch (_) { } } } } catch (_) { }
    return r; }; }
// 동작에 맞춰 나중에 터지는 기술(레인저 rgPlan · 스피릿 sgPlan)도 그 기술 이름을 기억해, 범위·지속시간이 똑같이 붙는다
for (const nm of ['rgPlan', 'sgPlan']) { try { const f0 = eval(nm); if (typeof f0 !== 'function') continue;
    const w = function (act, ev) { const n = SKN, rr = SKRR; if (n && Array.isArray(ev)) ev = ev.map(([f, fn]) => [f, function () { const p = SKN, pr = SKRR; SKN = n; SKRR = rr; try { return fn.apply(this, arguments); } finally { SKN = p; SKRR = pr; } }]); const a = Array.prototype.slice.call(arguments); a[1] = ev; return f0.apply(this, a); };
    eval(nm + ' = w'); } catch (e) { } }

/* ===== 2026-12-20 심판의 망치: 떨어진 적에게 뛰어올라 내려찍는다 · 스킬 범위 접두사가 있으면 둘레에 번개가 떨어진다 =====
   · 최대 7칸 떨어진 적(조준한 곳)까지 날아올라, 착지하는 순간 망치가 그 적 자리에 꽂힌다. 가까우면 제자리에서 뛰어올라 내려찍는다
   · 공중에 있는 동안 빛의 망치도 몸과 함께 떠 있다가 내려온다
   · 범위 접두사: 내려찍은 둘레에 번개가 3~7번(범위 %에 따라) 떨어져 각 90% 신성 피해와 0.5초 마비 (둘레의 적을 먼저 노림) */
function prJudgeLeap(orig) {
  return function (a, lv) {
    if (!P) return; let dx = a.dx, dy = a.dy; if (a.x != null) { const ex = a.x - P.x, ey = a.y - P.y, l = Math.hypot(ex, ey); if (l > .2) { dx = ex / l; dy = ey / l; } }
    const D = a.x != null ? Math.hypot(a.x - P.x, a.y - P.y) : 2.05, jump = Math.max(0, Math.min(5.2, D - 2.05));
    let lx = P.x, ly = P.y; for (let s = .25; s <= jump + 1e-3; s += .25) { const x = P.x + dx * s, y = P.y + dy * s; if (canStand(x, y, false)) { lx = x; ly = y; } }
    const sx = P.x, sy = P.y, n0 = SKFX.length;
    P.x = lx; P.y = ly; try { orig.call(this, Object.assign({}, a, { dx, dy }), lv); } finally { P.x = sx; P.y = sy; }
    const e = SKFX.slice(n0).find(q => q.k8 != null && q.hitT != null);
    P.target = null; P.moveTo = null; P.path = null;
    P.leap = { fx: sx, fy: sy, tx: lx, ty: ly, t: 0, dur: e ? e.hitT - .02 : .32, h: 46 + jump * 16, quiet: 1 };
    try { fx('fx_dust', sx, sy, { z: 4, size: 110, alpha: .5 }); } catch (_) { }
    if (!e) return;
    const up = e.upd, tp = e.top, pm = SKM;
    e.upd = (q, dt) => { if (!q.hit) { q.px = P.x; q.py = P.y; } const was = q.hit, r = up(q, dt); if (!was && q.hit) prJudgeBolts(q, pm); return r; };
    if (tp) e.top = (c, q) => { if (!q.hit && P.z) { c.save(); c.translate(0, -P.z); try { tp(c, q); } finally { c.restore(); } } else tp(c, q); };
  };
}
function prJudgeBolts(e, m0) {
  const aoeP = (P && P.aoeP) || 0; if (aoeP <= 0) return;
  const n = Math.min(7, 2 + Math.round(aoeP * 10)), R0 = e.R, R1 = e.R + 1.2 + aoeP * 4, used = new Set();
  for (let k = 0; k < n; k++) later(.08 + k * .09, () => {
    if (!P || !P.alive) return;
    let x, y; const c = monsters.filter(m => m.alive && !used.has(m) && !m.ally && !m.tamed && dxy(m.x, m.y, e.x, e.y) > R0 * .6 && dxy(m.x, m.y, e.x, e.y) < R1).sort(() => rnd() - .5)[0];
    if (c) { used.add(c); x = c.x; y = c.y; } else { const an = k / n * TAU + rnd() * .5, r = R0 + rnd() * (R1 - R0); x = e.x + Math.cos(an) * r; y = e.y + Math.sin(an) * r; }
    prBolt(x, y); try { sfx('boom'); shake(4); } catch (_) { }
    const pS = SKM; SKM = m0 || 1; try { for (const m of monsters) if (m.alive && dxy(m.x, m.y, x, y) < 1.1 + m.def.r * .5) { holyHit(m, .9); applyO(m, { stun: .5 }); } } finally { SKM = pS; }
  });
}
setTimeout(() => { try {
  const s = CLASSES.priest.forms[0].s.find(q => q && q.name === '심판의 망치'); if (!s || s._leap) return; s._leap = 1;
  s.fn = prJudgeLeap(s.fn); s.rng = 7.2;
  s.desc = '빛의 망치를 들고 최대 7칸 떨어진 적에게 뛰어올라, 내려앉으며 바라보는 방향(8방향)으로 내려찍어 반경 2.3칸에 290% 신성 피해와 1.3초 마비 · 스킬 범위 접두사가 있으면 둘레에 번개가 떨어짐(각 90% · 0.5초 마비) · [신앙 마무리] 모은 신앙을 모두 써서 중첩마다 피해 +30%';
} catch (e) { console.warn('judge leap', e); } }, 150);
// 2026-12-20 정의: 하늘에서 떨어진 빛의 망치가 땅에 박히면, 스킬 범위 접두사가 있을 때 둘레에 번개가 떨어진다 (심판의 망치와 같은 방식)
setTimeout(() => { try {
  const s = CLASSES.priest.forms[0].s.find(q => q && q.name === '정의'); if (!s || s._bolt) return; s._bolt = 1; const f0 = s.fn;
  s.fn = function (a, lv) { const n0 = SKFX.length, pm = SKM; const r = f0.apply(this, arguments);
    try { const e = SKFX.slice(n0).find(q => q.fall != null && q.R != null); if (e) { const up = e.upd; e.upd = (q, dt) => { const was = q.hit, rr = up(q, dt); if (!was && q.hit) prJudgeBolts(q, pm); return rr; }; } } catch (_) { }
    return r; };
  s.desc = s.desc.replace(/ · 스킬 범위 접두사.*$/, '') + ' · 스킬 범위 접두사가 있으면 망치가 박힌 둘레에 번개가 떨어짐(각 90% · 0.5초 마비)';
} catch (e) { console.warn('justice bolt', e); } }, 160);

// 사제(신성 사제·이단 심판자): 스킬 모션이 끝나기 전에 평타가 끼어들어 모션을 끊지 않도록, 모션이 도는 동안은 평타를 미룸
{ const BA = basicAttack; basicAttack = function (t) {
  if (P && P.cls === 'priest' && P.skA && !/^(atk|atk2|idle|walk|run)$/.test(P.skA) && (P.skT ?? 99) < 50) {
    const k = `char_priest_${P.form}_${P.skA}_SE`; if (A8_MAN[k] && P.skT < skDur(k) - .04) { P.atkCd = Math.min(P.atkCd, .05); return; } }
  return BA.apply(this, arguments); }; }

/* ===== 2026-12-20 구르기 (모든 직업) =====
   화면을 빠르게 두 번 클릭/터치하면 그 방향으로 구름. 쓰던 스킬 동작은 그 자리에서 끊기고, 구르는 동안 짧게 무적. */
const ROLL = { dist: 3.4, dur: .36, inv: .3, cd: .85, dbl: 320, px: 46 };
let ROLL_TAP = null;
function rollCancelSkill() {
  P.skT = 99; P.skA = null; P.actT = 99; P.swing = 0; P.spin = 0; P.charge = 0; P.leap = null; P.dash = null;
  P.target = null; P.moveTo = null; P.interact = null; P.path = null; P.walk = 0;
  for (const k of ['tmChan', 'rgSkip', 'ibJabFly', 'ibFall', 'swDelayTok', 'swSlamTok', 'rgFlipTok']) if (P[k]) P[k] = null;
  P.swDelayEnd = 0;
}
function rollTo(wx, wy) {
  if (!P || !P.alive || !started || paused() || (typeof CS !== 'undefined' && CS.on)) return false;
  if ((P.rollCd || 0) > time) return false;
  let dx = wx - P.x, dy = wy - P.y; const l = Math.hypot(dx, dy); if (l < .05) { dx = P.fdx || 1; dy = P.fdy || 0; } else { dx /= l; dy /= l; }
  const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  rollCancelSkill(); setFace(dx, dy);
  P.dash = { dx, dy, t: ROLL.dur, speed: ROLL.dist / ROLL.dur, mult: 0, knock: 0, cols: ['#b8a888', '#8a7a62'], hit: new Set(), m: 1, roll: 1, t0: time };
  P.rollT = time + ROLL.inv; P.rollCd = time + ROLL.cd; P.rollEnd = time + ROLL.dur;
  try { sfx('dash'); } catch (_) { }
  for (let i = 0; i < 6; i++) particle({ x: P.x + (rnd() - .5) * .5, y: P.y + (rnd() - .5) * .5, z: 2 + rnd() * 4, vx: -dx * (1 + rnd() * 2) + (rnd() - .5), vy: -dy * (1 + rnd() * 2) + (rnd() - .5), vz: 10 + rnd() * 10, grav: 30, life: .3 + rnd() * .2, size: 2 + rnd() * 2.5, color: rnd() < .5 ? '#c8b896' : '#a89878' });
  return true;
}
// 구르는 동안 맞으면 '회피'
{ const H0 = hurtPlayer; hurtPlayer = function (amt, src) { if (P && (P.rollT || 0) > time) { if (rnd() < .35) floater(P.x, P.y, '회피', '#e8e0c8', 13, 60); return; } return H0.apply(this, arguments); }; }
// 흙먼지와 잔상: 구르기 dash에만
{ const U0 = updPlayer; updPlayer = function (dt) {
  const d = P && P.dash; if (d && d.roll) { d.gt = (d.gt || 0) + dt; if (d.gt > .05) { d.gt = 0; addGhost(P.x, P.y, P.fdx - P.fdy, (P.fdx + P.fdy) * .5, { dur: .22, col: '210,200,180', al: .35 }); }
    if (rnd() < .4) particle({ x: P.x, y: P.y, z: 2, vx: -d.dx * 1.5 + (rnd() - .5), vy: -d.dy * 1.5 + (rnd() - .5), vz: 6 + rnd() * 6, grav: 26, life: .3, size: 2 + rnd() * 2, color: '#bfae8c' }); }
  const r = U0.apply(this, arguments);
  if (d && d.roll && P.dash === d) P.swing = 0;
  return r; }; }
// 그리기: 구르는 동안은 공격 자세 대신 몸을 낮추고 앞으로 굴러 넘어가듯 기울임
{ const DP = drawPlayerAt; drawPlayerAt = function (c, cls, form, x, y, flip, swing, t, walk, flash, actT, sdx, sdy) {
  const d = P && P.dash; if (!d || !d.roll || cls !== P.cls || form !== P.form || Math.abs(x - isoX(P.x, P.y)) > 3 || Math.abs(y - (isoY(P.x, P.y) - (P.z || 0))) > 3) return DP.apply(this, arguments);
  const p = Math.min(1, Math.max(0, (time - d.t0) / ROLL.dur)), s = Math.sin(p * Math.PI), sxd = Math.sign((d.dx - d.dy) || 1);
  const e = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), ang = sxd * Math.PI * 2 * e, sq = 1 - .38 * s;   // one full tumble, curled up in the middle
  c.save(); const cy = y - 30 + 8 * s; c.translate(x, cy); c.rotate(ang); c.scale(1 - .1 * s, sq); c.translate(-x, -cy);
  try { return DP.call(this, c, cls, form, x, y, flip, 0, t, 3, flash, 99, sdx, sdy); } finally { c.restore(); } }; }
// 빠른 두 번 클릭/터치 → 구르기 (게임 화면 위에서만)
cv.addEventListener('pointerdown', e => {
  if (!started || !P || !P.alive || paused() || !$('dialog').hidden) return;
  const now = performance.now(), T = ROLL_TAP;
  if (T && now - T.t < ROLL.dbl && Math.hypot(e.clientX - T.x, e.clientY - T.y) < ROLL.px) {
    ROLL_TAP = null; updatePointer(e);
    if (rollTo(pointer.wx, pointer.wy)) { e.stopImmediatePropagation(); e.preventDefault(); pointer.down = false; return; }
  } else ROLL_TAP = { t: now, x: e.clientX, y: e.clientY };
}, true);

/* ===== 2026-12-20 보스 난이도 낮춤 =====
   각 장 끝 보스를 그 장을 마칠 때의 자연 레벨(15·28·41·52·64·71) 플레이어로 재 본 결과에 맞춤:
   한 대에 최대 체력의 약 25~30%, 보스 하나 잡는 데 약 2~3분(검사 기준, 장비 없이)이 되게. [체력 배수, 공격력 배수]
   보스가 싸우는 동안 불러내는 졸개도 같은 공격력 배수를 받음 */
const BOSS_BAL = { boss: [.78, .34], azar: [1, .33], rakan: [0.41, 0.23], helel: [.39, .25], nimr: [0.38, 0.225], meshar: [0.36, 0.216] };
// 2026-12-25 던전 주인: 장 끝 보스보다 서너 배 단단하고 한 대에 쓰러뜨리던 것을, 장 끝 보스보다 조금 약하게 (규디 확인)
// 2026-12-30 1장 지하 네 곳의 주인: 위 조정에서 빠져 있어 1장 끝 보스 바르톨보다 두세 배 셌다. 제 레벨에서 한 대에 최대 체력의 약 9~14%, 체력은 바르톨의 1/3~1/2 (규디 요청)
Object.assign(BOSS_BAL, { c1mbW: [.3, .17], c1mbZ: [.27, .16], c1mbS: [.24, .15], c1mbK: [.24, .14] });
// 2026-12-30 전체 다시 재기(제 레벨 · 희귀 장비 네 칸): 5장부터 물러지던 것을 올리고 라칸은 짧게. 던전 주인 1~1분 반, 장 끝 보스 2~2분 반 (규디 요청)
Object.assign(BOSS_BAL, {"c2mbJ": [0.33, 0.222], "c2mbW": [0.233, 0.208], "c2mbG": [0.28, 0.21], "c2mbP": [0.303, 0.211], "c2mbV": [0.304, 0.207], "c2mbC": [0.319, 0.209], "c3mbM": [0.337, 0.197], "c3mbB": [0.373, 0.193], "c3mbS": [0.335, 0.187], "c3mbA": [0.364, 0.18], "c3mbF": [0.369, 0.179], "c3mbJ": [0.369, 0.174], "c4mbS": [0.436, 0.177], "c4mbF": [0.429, 0.173], "c4mbJ": [0.421, 0.169], "c4mbT": [0.389, 0.164], "c4mbG": [0.357, 0.157], "c5mbQ": [0.321, 0.177], "c5mbS": [0.302, 0.188], "c5mbK": [0.29, 0.18], "c5mbD": [0.278, 0.175], "c5mbM": [0.267, 0.17], "c6esh": [0.329, 0.175], "c6capt": [0.316, 0.177], "c6hunt": [0.307, 0.173], "c6warden": [0.304, 0.164], "c6legion": [0.289, 0.18], "torchm": [0.289, 0.18]});
{ const S0 = spawnMonster; spawnMonster = function (type, x, y, lvl) {
  const m = S0.apply(this, arguments); if (!m) return m;
  try { const B = BOSS_BAL[type];
    if (B) { m.maxhp = Math.round(m.maxhp * B[0]); m.hp = m.maxhp; m.dmg *= B[1]; m._bal = B[1]; }
    else if (!(m.def && m.def.boss)) { const b = monsters.find(q => q !== m && q.alive && q._bal && dxy(q.x, q.y, x, y) < 30); if (b) { m.dmg *= b._bal; m._balAdd = 1; } }
  } catch (_) { }
  return m; }; }

// 2026-12-20 신성 사제 보스 화력: 범위 위주라 한 마리(보스)에게는 다른 직업의 1/4 수준이었음 → 보스에게 주는 피해 ×3.5 (일반 몬스터 사냥 속도는 그대로)
const PR_BOSS_MUL = 3.5;
{ const DM = dmgMonster; dmgMonster = function (m, b, o) { if (P && P.cls === 'priest' && P.form === 0 && m && m.def && m.def.boss && typeof b === 'number') b *= PR_BOSS_MUL; return DM.call(this, m, b, o); }; }
