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
