/* ===================== 연금술사 · 모래 기술 (2026-12-31 규디) =====================
   가시 장벽 · 모래 공 · 모래 늪. (소용돌이는 기존 스킬과 겹쳐 뺌, 그 그림은 모래 공 바닥에만 씀) 그림은 alch/sand.py로 직접 계산해 그린 3D 모래 */
const AL_SH = { spike: [300, 440, 5, 5], ball: [280, 280, 5, 20], vortex: [440, 334, 4, 24], swamp: [440, 334, 4, 20], burst: [560, 520, 6, 22], steel: [300, 440, 6, 6], hammer: [2040, 1195, 1, 1], hand: [240, 200, 8, 32], shard: [120, 300, 8, 8], poison: [480, 280, 4, 24], pstain: [480, 280, 1, 1], fume: [150, 220, 10, 20], saw: [320, 320, 1, 1] }, AL_IM = {};
const alIm = k => { let i = AL_IM[k]; if (!i) { i = AL_IM[k] = new Image(); i.src = 'art/al_' + k + '.webp?a4'; } return i.complete && i.naturalWidth ? i : null; };
const alLoad = () => { for (const k in AL_SH) alIm(k); };
// k 그림의 f번째 칸을 (X,Y)에. ax·ay = 기준점(칸 안의 비율), w = 화면 너비
function alDraw(c, k, f, X, Y, w, ax, ay, al = 1, an = 0) { const im = alIm(k); if (!im || al <= 0) return; const [W, H, C, N] = AL_SH[k], i = ((Math.floor(f) % N) + N) % N, s = w / W; c.save(); c.translate(X, Y); if (an) c.rotate(an); c.globalAlpha *= Math.min(1, al); c.drawImage(im, i % C * W, (i / C | 0) * H, W, H, -ax * w, -ay * H * s, w, H * s); c.restore(); }
const alPx = R => R * HW * 1.42 * 2;   // 반지름 R칸 원의 화면 너비
const alNear = (x, y, r) => monsters.filter(m => m.alive && dxy(m.x, m.y, x, y) < r + m.def.r * .5);
const alSnd = (d, v) => { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') { noiz(d, .32 * v, 'lowpass', 1500, 260); noiz(d * .7, .12 * v, 'bandpass', 3200, 1200, .02, 1.2); } } catch (_) { } };
const alThud = v => { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') { tone('sine', 84, 34, .34, .34 * v); noiz(.5, .34 * v, 'lowpass', 1200, 110); } } catch (_) { } };
const alDust = (x, y, n, big = 1, z = 4) => { for (let i = 0; i < n; i++) { const an = rnd() * TAU, s = .6 + rnd() * 1.6; mgPuff({ x: x + Math.cos(an) * .25, y: y + Math.sin(an) * .25, z, vx: Math.cos(an) * s, vy: Math.sin(an) * s, vz: 6 + rnd() * 16, life: .7 + rnd() * .7, size: (9 + rnd() * 10) * big, grow: 1.9, col: '196,160,110', a: .30 }); } };
const alGrit = (x, y, n, v = 1) => { for (let i = 0; i < n; i++) particle({ x, y, z: 6 + rnd() * 20, vx: (rnd() - .5) * 5 * v, vy: (rnd() - .5) * 5 * v, vz: (30 + rnd() * 90) * v, grav: 230, life: .5 + rnd() * .5, size: 1.4 + rnd() * 2.2, color: ['#d9b27a', '#b98d55', '#8a673c', '#e8cd9c'][rnd() * 4 | 0] }); };
// 모래에 맞은 몸은 모래빛으로 물든다 (게임 기본의 파란 번쩍임 대신)
const AL_SANDC = ['#ffdc9a', 'rgb(222,178,112)'], AL_IRONC = ['#e6eefc', 'rgb(196,208,228)'], AL_VENC = ['#b6f07a', 'rgb(120,200,70)'], AL_DARKC = ['#d3aaff', 'rgb(120,64,190)'], AL_FIREC = ['#ffb070', 'rgb(255,140,60)'], AL_ICEC = ['#bfe8ff', 'rgb(150,214,255)'];
const alTint = (m, c) => { m.flash = 0; m.mgTint = (c || AL_SANDC)[1]; m.mgTintT = time + .14; };
const alDmg = (m, mult, c, o) => { dmgMonster(m, P.power * mult, Object.assign({ color: (c || AL_SANDC)[0], nofx: true }, o || {})); alTint(m, c); };
const alAoe = (x, y, r, mult, o, c) => { const L = alNear(x, y, r); aoe(x, y, r, P.power * mult, Object.assign({ color: (c || AL_SANDC)[0], nofx: true }, o || {})); L.forEach(m => alTint(m, c)); };
// 쇠 부스러기 · 쇳소리 · 갈라진 땅
const alIron = (x, y, n, v = 1) => { for (let i = 0; i < n; i++) particle({ x, y, z: 6 + rnd() * 22, vx: (rnd() - .5) * 6 * v, vy: (rnd() - .5) * 6 * v, vz: (40 + rnd() * 100) * v, grav: 250, life: .35 + rnd() * .4, size: 1.2 + rnd() * 1.8, color: rnd() < .35 ? '#ffd9a0' : ['#e8eef8', '#a9b4c6', '#6d7685'][rnd() * 3 | 0], glow: rnd() < .35, streak: rnd() < .5 }); };
const alClang = v => { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') { tone('triangle', 1900 + rnd() * 500, 900, .12, .07 * v); tone('sine', 3300 + rnd() * 700, 2600, .22, .035 * v); noiz(.10, .22 * v, 'bandpass', 2600, 900, 0, 1.4); } } catch (_) { } };
const alDarkS = v => { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') { tone('sine', 150, 46, .5, .22 * v); noiz(.55, .20 * v, 'lowpass', 700, 120); tone('triangle', 420, 160, .3, .035 * v); } } catch (_) { } };
const alGlass = v => { try { if (AUD.ctx && AUD.on && AUD.ctx.state === 'running') { noiz(.08, .20 * v, 'highpass', 4200, 7000); tone('sine', 3800, 2900, .10, .05 * v); tone('sine', 5100, 4300, .14, .03 * v, .03); } } catch (_) { } };
function alCrack(x, y, R = 1) { const S = [...Array(7)].map((_, i) => { const an = i / 7 * TAU + rnd() * .6; let p = [[0, 0]], w = an; for (let k = 1; k < 5; k++) { w += (rnd() - .5) * .8; const q = p[k - 1]; p.push([q[0] + Math.cos(w) * R * .22, q[1] + Math.sin(w) * R * .22]); } return p; }); pfx({ x, y, dur: 1.5, ground: 1, draw: (c, e) => { const a = Math.min(1, (e.dur - e.t) / .6), g = Math.min(1, e.t / .1); c.lineCap = 'round'; for (const p of S) { c.beginPath(); p.forEach(([u, v], i) => { const X = isoX(x + u * g, y + v * g), Y = isoY(x + u * g, y + v * g); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.strokeStyle = `rgba(14,10,8,${.7 * a})`; c.lineWidth = 2.6; c.stroke(); } } }); }
function alBurst(x, y, w, o = {}) { const T = o.T || .82; pfx({ x, y: y + .01, dur: T, draw: (c, e) => { const u = e.t / T; alDraw(c, 'burst', u * 21.9, isoX(x, y), isoY(x, y) + (o.dy || 0), w, .5, .808, u > .72 ? (1 - u) / .28 : 1); } }); }
// 받침 그림자
const alSh = (c, X, Y, w, a) => { c.save(); c.fillStyle = `rgba(28,18,8,${a})`; c.beginPath(); c.ellipse(X, Y, w, w * .46, 0, 0, TAU); c.fill(); c.restore(); };

/* ----- 가시 장벽: 발 앞에서 가시가 하나씩 땅을 가르며 달려 나가고, 닿은 자리에서 양옆으로 하나씩 차례차례 일어나 벽이 된다 ----- */
function alSpike(x, y, t0, sc, v, life, hit, o = {}) {
  if (!canStand(x, y, true)) return; const fl = o.fl || 1, big = sc > .5;
  const sk = o.k || 'spike', st = sk === 'steel', grit = st ? alIron : alGrit, mul = o.mul ?? 1.9;
  later(Math.max(0, t0 - .09), () => { alDust(x, y, 1, .7); grit(x, y, 3, .5); });
  later(t0, () => { st ? alClang(big ? .6 : .4) : alSnd(.28, big ? .55 : .35); if (st) alCrack(x, y, .5 + sc); else alBurst(x, y, 60 + 80 * sc, { T: .42 }); grit(x, y, big ? 8 : 4, .7 + sc * .5); if (big) { alDust(x, y, 2, 1); shake(2.5); }
    for (const m of alNear(x, y, .55 + sc * .4)) if (!hit.has(m)) { hit.add(m); alDmg(m, mul, st ? AL_IRONC : null); applyO(m, { stun: o.stun ?? .6, knock: m.def.boss ? 0 : o.knock ?? 4, kx: P.x, ky: P.y }); } });
  pfx({ x, y, dur: t0 + life + .6, upd: e => { const u = e.t - t0; if (big && !o.pass && u > .15 && u < life) for (const m of monsters) if (m.alive && !m.def.boss) { const d = dxy(m.x, m.y, x, y), R = .5 + m.def.r * .5; if (d < R && d > .001) { const nx = m.x + (m.x - x) / d * (R - d), ny = m.y + (m.y - y) / d * (R - d); if (canStand(nx, ny, true)) { m.x = nx; m.y = ny; } if (time > (m.alPk || 0)) { m.alPk = time + .7; alDmg(m, .3); } } }
      if (u > life && rnd() < .5) { grit(x, y, 1, .4); if (big && rnd() < .4) alDust(x, y, 1, .8, 26); } return e.t >= e.dur; },
    draw: (c, e) => { const u = e.t - t0; if (u < 0) return; const X = isoX(x, y), Y = isoY(x, y), H = 440 * sc * .5, D = .20, r = Math.min(1, u / D), up = r < 1 ? 1 - (1 - r) ** 3 : 1 + .10 * Math.sin(Math.min(1, (u - D) / .16) * Math.PI), fall = Math.max(0, (u - life) / .55); alSh(c, X + 6, Y + 2, 48 * sc * Math.min(1, up), .34 * (1 - fall));
      c.save(); if (up < 1 || fall > 0) { c.beginPath(); c.rect(X - 150, Y - 340, 300, 340 + 6 + 16 * sc); c.clip(); } c.translate(X, Y + (1 - Math.min(up, 1)) * H * .9 + fall * fall * H * .85); c.scale(fl, Math.max(1, up)); alDraw(c, sk, v, 0, 0, 300 * sc * .5, .5, .89, 1 - Math.max(0, fall - .55) / .45); c.restore(); } });
}
function alWall(a, lv) {
  const dx0 = a.x - P.x, dy0 = a.y - P.y, l = Math.hypot(dx0, dy0) || 1, dx = dx0 / l, dy = dy0 / l, D = clamp(l - .5, 2.6, 4), hit = new Set(), n1 = Math.round((D - .7) / .5), st = .075, t1 = .08 + n1 * st; setFace(dx, dy);
  for (let i = 0; i < n1; i++) { const d = .8 + i * .5, s = (i % 2 ? 1 : -1) * .10; alSpike(P.x + dx * d - dy * s, P.y + dy * d + dx * s, .08 + i * st, .20 + .26 * (i + 1) / n1, (i * 2 + 1) % 5, 1.1 + i * .08, hit, { fl: i % 2 ? -1 : 1 }); }   // 달려 나가는 작은 가시
  for (let k = 0; k <= 5; k++) for (const sd of k ? [-1, 1] : [1]) { const s = sd * k * .66, bend = -.05 * s * s, i = k * 2 + (sd > 0); alSpike(P.x + dx * (D + bend) - dy * s, P.y + dy * (D + bend) + dx * s, t1 + k * .13 + (sd > 0 ? .065 : 0), (.80 - k * .035) * (i % 3 === 1 ? .86 : 1), (i * 3 + 2) % 5, 3.2 + k * .10, hit, { fl: i % 2 ? -1 : 1 }); }   // 가운데부터 양옆으로 하나씩
}
/* ----- 모래 공: 사방의 조각과 모래가 소용돌이치며 떠올라 하나로 뭉친다. 일반 몬스터도 함께 빨려 올라갔다가 공과 같이 내리꽂힌다 (보스·정예는 버틴다) ----- */
{ const D0 = drawMonster; drawMonster = function (c, m) { if (!m || !(m.alUpT > time) || !(m.alUp > .5)) return D0.apply(this, arguments); const X = isoX(m.x, m.y), Y = isoY(m.x, m.y); alSh(c, X, Y, 20 + m.def.r * 14, .30 * (1 - Math.min(.7, m.alUp / 260))); c.save(); c.translate(X, Y - m.alUp - m.def.h * .45); c.rotate(m.alRot || 0); c.translate(-X, -(Y - m.def.h * .45)); try { return D0.apply(this, arguments); } finally { c.restore(); } }; }
function alBall(a, lv) {
  const t = nearestMon(a.x, a.y, 3) || a, x = t.x, y = t.y, A = 1.45, F = .30, T = A + F, HZ = 178, S = 158, R = 3.7, GA = 2.39996; setFace(x - P.x, y - P.y); alSnd(1.5, .55);
  // 황금각으로 놓아 어느 쪽도 비지 않게: 세 겹 고리에서 차례로 떠오른다
  const N = 46, ch = [...Array(N)].map((_, i) => { const q = (i + .5) / N; return { an: i * GA, r: 1.3 + 3.9 * Math.sqrt(q), t0: .03 + .72 * q, d: .52 + rnd() * .12, s: 11 + rnd() * 23, f: rnd() * 20 | 0, sp: rnd() * 12 - 6 }; });
  const gr = [...Array(320)].map((_, i) => ({ an: i * GA + rnd() * .5, r: 1 + 4.2 * Math.sqrt(rnd()), t0: rnd() * 1.0, d: .45 + rnd() * .25, w: .8 + rnd() * 1.3, h: rnd() * 60 - 20, c: ['#e8cd9c', '#cfa66c', '#b18650'][i % 3] }));
  const at = (q, u) => { const k = u * u * (3 - 2 * u), an = q.an + 2.3 * k, r = q.r * Math.pow(1 - k, .85), X = x + Math.cos(an) * r, Y = y + Math.sin(an) * r; return [isoX(X, Y), isoY(X, Y) - (HZ + 46 - (q.h || 0)) * Math.pow(u, 1.7), Math.cos(an) + Math.sin(an) >= 0]; };
  for (const q of ch) later(q.t0, () => { const X = x + Math.cos(q.an) * q.r, Y = y + Math.sin(q.an) * q.r; if (rnd() < .6) alDust(X, Y, 1, .6); alGrit(X, Y, 2, .6); });
  const up = new Map();
  pfx({ x, y, dur: T, ground: 1, draw: (c, e) => { const g = clamp(e.t / .4, 0, 1), f = clamp((e.t - A) / .2, 0, 1), k = clamp((e.t - .3) / .9, 0, 1); alDraw(c, 'vortex', e.t * 20, isoX(x, y), isoY(x, y), alPx(R * .82) * (.5 + .5 * g), .5, 224 / 334, .62 * g * (1 - f)); alSh(c, isoX(x, y), isoY(x, y), (16 + 60 * k) * (.75 + .35 * f), .14 + .32 * k * (.6 + .4 * f)); } });
  const mid = (c, e, front) => { for (const q of gr) { const u = (e.t - q.t0) / q.d; if (u <= 0 || u >= 1) continue; const p = at(q, u), o = at(q, Math.max(0, u - .022)); if (p[2] !== front) continue; c.globalAlpha = Math.min(1, u * 5) * .8; c.strokeStyle = q.c; c.lineWidth = q.w; c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(p[0], p[1]); c.stroke(); } c.globalAlpha = 1;
    for (const q of ch) { const u = (e.t - q.t0) / q.d; if (u <= 0 || u >= 1) continue; const p = at(q, u); if (p[2] === front) alDraw(c, 'ball', q.f + u * q.sp, p[0], p[1], q.s * (1 - .25 * u), .5, .5, Math.min(1, u * 8), u * q.sp * .4); } };
  pfx({ x, y, dur: T, top: (c, e) => { const X = isoX(x, y), Y = isoY(x, y), f = clamp((e.t - A) / F, 0, 1), z = HZ * (1 - f * f) + 46; mid(c, e, false);
      const n = ch.filter(q => e.t > q.t0 + q.d * .92).length / N; if (n > 0) { const w = S * (.20 + .80 * Math.pow(n, .55)) * (1 + .03 * Math.sin(e.t * 40) * (1 - n)); alDraw(c, 'ball', e.t * 15 + f * 9, X + (1 - f) * Math.sin(e.t * 9) * 2, Y - z, w, .5, .5); } mid(c, e, true); },
    upd: e => { const g = clamp((e.t - .12) / .55, 0, 1);
      if (e.t < A - .35) for (const m of alNear(x, y, R * g)) if (!up.has(m) && !m.def.boss && !m.def.elite && !m.elite && !(m.tmRoot > time)) { up.set(m, { t0: e.t, an: Math.atan2(m.y - y, m.x - x), r: dxy(m.x, m.y, x, y), r1: .35 + rnd() * .75, h: 70 + rnd() * 80, sw: rnd() * 6, dir: rnd() < .5 ? -1 : 1 }); alGrit(m.x, m.y, 6, .8); alDust(m.x, m.y, 1, .8); }
      for (const [m, q] of up) { if (!m.alive) { m.alUpT = 0; continue; } const u = clamp((e.t - q.t0) / Math.max(.35, A - q.t0), 0, 1), k = u * u * (3 - 2 * u), an = q.an + 2.2 * k, r = q.r + (q.r1 - q.r) * k, nx = x + Math.cos(an) * r, ny = y + Math.sin(an) * r, f = clamp((e.t - A) / F, 0, 1); if (canStand(nx, ny, true)) { m.x = nx; m.y = ny; } m.kx = m.ky = 0; m.stun = Math.max(m.stun || 0, .15); m.alUpT = time + .12; m.alUp = q.h * Math.pow(u, 1.5) * (1 - f * f) + 4 * Math.sin(e.t * 11 + q.sw) * u * (1 - f); m.alRot = q.dir * (.55 * k + .22 * Math.sin(e.t * 7 + q.sw)) * (1 + f * .6); }
      if (e.t > .5 && e.t < A && rnd() < .6) particle({ x: x + (rnd() - .5) * .9, y: y + (rnd() - .5) * .9, z: HZ - 20 + rnd() * 30, vx: 0, vy: 0, vz: -10, grav: 260, life: .7, size: 1.4 + rnd() * 1.6, color: '#cfa66c' }); return e.t >= T; } });
  later(T, () => { alThud(1.2); shake(10); alBurst(x, y, 470, { T: .95 }); alDust(x, y, 16, 1.8); alGrit(x, y, 34, 1.4); try { tmQuake(x, y, 2.3, 1.2); } catch (_) { }
    for (const m of up.keys()) { m.alUpT = 0; m.alUp = 0; if (m.alive) { alDmg(m, 1.4); alGrit(m.x, m.y, 5, 1); } }
    alAoe(x, y, 2.6, 3.6, { stun: 1.1, knock: 5 });
    for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + rnd() * .5, r = 1.3 + rnd() * 1.6, X1 = x + Math.cos(an) * r, Y1 = y + Math.sin(an) * r, D = .5 + rnd() * .2, w = 22 + rnd() * 26, f0 = rnd() * 20, h = 50 + rnd() * 60; pfx({ x, y, dur: D + 1.5, upd: e => { const u = Math.min(1, e.t / D); e.x = x + (X1 - x) * u; e.y = y + (Y1 - y) * u; return e.t >= e.dur; }, draw: (c, e) => { const u = Math.min(1, e.t / D), z = Math.sin(u * Math.PI) * h; alSh(c, isoX(e.x, e.y), isoY(e.x, e.y), w * .42, .3 * (e.dur - e.t > .5 ? 1 : (e.dur - e.t) * 2)); alDraw(c, 'ball', f0 + u * 10, isoX(e.x, e.y), isoY(e.x, e.y) - z - w * .3, w, .5, .5, (e.dur - e.t) * 2); } }); } });
}
/* ----- 모래 늪: 땅이 끓는 모래가 되어 발을 삼키고, 끝에 바닥째 터져 오른다 ----- */
// 발목까지 잠긴 모래: 적 바로 앞에 덮어 그린다
function alSink(m, T) { pfx({ x: m.x + .03, y: m.y + .03, dur: T, upd: e => { e.x = m.x + .03; e.y = m.y + .03; return e.t >= T || !m.alive || m.tmRoot < time - .1; }, draw: (c, e) => { const u = Math.min(1, e.t / .7), X = isoX(m.x, m.y), w = 30 + m.def.r * 34, yy = isoY(m.x, m.y) - 4 - 18 * u, g = c.createRadialGradient(X - w * .15, yy - w * .2, 2, X, yy, w); g.addColorStop(0, `rgba(186,148,98,${u})`); g.addColorStop(.6, `rgba(146,111,68,${.96 * u})`); g.addColorStop(1, 'rgba(122,90,54,0)');
  c.save(); c.translate(X, yy); c.scale(1, .42); c.translate(-X, -yy); c.fillStyle = g; c.beginPath(); c.arc(X, yy, w, 0, TAU); c.fill(); c.lineWidth = 2; for (let i = 0; i < 2; i++) { const q = (e.t * .7 + i * .5 + m.x) % 1; c.strokeStyle = `rgba(232,200,150,${.4 * u * (1 - q)})`; c.beginPath(); c.arc(X, yy, w * (.35 + .5 * q), 0, TAU); c.stroke(); } c.restore(); } }); }
function alSwamp(a, lv) {
  const [x, y] = [a.x, a.y], R = 3.1, T = 2.8, held = new Map(); setFace(x - P.x, y - P.y); alSnd(.9, .5); let nt = .4;
  pfx({ x, y, dur: T + .5, ground: 1, upd: e => { const g = Math.min(1, e.t / .35); if (e.t < T) for (const m of alNear(x, y, R * g * .95)) if (!held.has(m)) { held.set(m, e.t); m.tmRoot = time + (m.def.boss ? 1.2 : T - e.t); m.kx = m.ky = 0; alGrit(m.x, m.y, 5, .5); alSink(m, T - e.t); }
      if (e.t >= nt && e.t < T) { nt += .5; for (const m of held.keys()) if (m.alive) alDmg(m, .28); } if (e.t < T && rnd() < .3) { const an = rnd() * TAU, r = R * Math.sqrt(rnd()) * .85; alGrit(x + Math.cos(an) * r, y + Math.sin(an) * r, 2, .35); } return e.t >= T + .5; },
    draw: (c, e) => { const g = Math.min(1, e.t / .35), q = clamp((T + .5 - e.t) / .5, 0, 1), rum = e.t > T - .5 && e.t < T ? (rnd() - .5) * 4 : 0; alDraw(c, 'swamp', e.t * 11, isoX(x, y), isoY(x, y) + rum, alPx(R * 1.1) * (1 - (1 - g) ** 2), .5, 224 / 334, Math.min(1, e.t / .2) * q); } });
  later(T, () => { alThud(1.2); shake(9); alBurst(x, y, 520, { T: 1 }); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + .4, r = R * .62; later(.04 + i * .035, () => { const X = x + Math.cos(an) * r, Y = y + Math.sin(an) * r; alBurst(X, Y, 270, { T: .85 }); alDust(X, Y, 3, 1.2); }); } alDust(x, y, 10, 1.7); alGrit(x, y, 30, 1.5);
    for (const m of held.keys()) m.tmRoot = 0; alAoe(x, y, R, 3.2, { stun: .9, knock: 4 }); });
}
