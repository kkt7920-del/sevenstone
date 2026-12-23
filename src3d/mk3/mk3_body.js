const MK3_SLOT = { head: 'head', torso: 'armor', arm: 'hands', leg: 'feet', back: 'weapon' }, MK3_KV = 62, MK3_KR = 66, MK3_YN = 16;
const mk3Bad = () => { if (MK3.dead && MK3.dead !== 2 && performance.now() - (MK3.dt || 0) > 3000) { MK3.dt = performance.now(); if ((MK3.tries = (MK3.tries || 0) + 1) > 3) MK3.dead = 2; else { MK3.dead = 0; MK3.G = null; mk3Free(); for (const k in MK3.d) for (const q in MK3.d[k]) if (MK3.d[k][q] && MK3.d[k][q].b) MK3.d[k][q].b = null; } } return !!MK3.dead || !!(MK3.err && !MK3.d.c); };
const mk3Gl = () => { if (MK3.G) return true; if (MK3.dead) return false; try { MK3.G = mk3GL(); return true; } catch (e) { MK3.dead = 2; console.warn('mk3', e); return false; } };
function mk3Free() { for (const q of MK3.pages) q.cv.width = q.cv.height = 1; MK3.pages.length = 0; MK3.map.clear(); MK3.cur = null; }
// 부위에 낀 장비의 등급. 새 묶음이 아직 안 왔으면 앞서 쓰던 모습을 그대로 쓴다
const MK3_LAST = {};
function mk3T(part) { const p = MK3_PT[part], t = grTi(((P && P.gear) || {})[MK3_SLOT[part]]); if (mk3Load(p + t)) return MK3_LAST[p] = t; return MK3_LAST[p] || (MK3.d[p + 'N'] ? 'N' : ''); }
function mk3Want() { mk3Load('c'); for (const p in MK3_SLOT) mk3T(p); }
const MK3_FI = () => MK3_I;
const mk3Wheel = (M, a) => { const c = Math.cos(a), s = Math.sin(a), T = M.wh.map(([y, z]) => [1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z]); return id => id ? T[id - 1] : MK3_I; };
function mk3Veh(part, t, ph) { const d = MK3.d[MK3_PT[part] + t], o = [[d.v, t, part === 'arm' ? mk3Wheel(d.M, ph * Math.PI * 2 / 5 / 6) : MK3_FI]]; if (d.k0) o.push([d['k' + (ph & 3)], t, MK3_FI]); return o; }
function mk3Bot(T, clip, f, only) { const O = mk3Pose(T, clip, f), F = id => O.subarray(id * 12, id * 12 + 12); return Object.keys(MK3_SLOT).filter(p => T[p] && (!only || only.includes(p))).map(p => [MK3.d[MK3_PT[p] + T[p]].r, T[p], F]); }
// 등급마다 키가 다르므로 눈·가슴 높이(화면 점)를 자세에서 잰다
const MK3_HT = {}; function mk3Ht(T) { const k = T.head + T.torso + T.leg; if (MK3_HT[k]) return MK3_HT[k]; const O = mk3Pose({ arm: 'N', ...T }, 'idle', 0), q = i => (O[i * 12 + 7] - (i === 3 ? .5 * O[i * 12 + 11] : 0)) * .866 * MK3_KR; return MK3_HT[k] = { eye: q(3) + 8, core: (O[2 * 12 + 7] + .12) * .866 * MK3_KR }; }
// 한 장면을 그려 쪽에 담아 두고 다시 쓴다
function mk3Get(key, its, yaw, K) { const hit = MK3.map.get(key); if (hit) { hit.pg.use = ++MK3.n; return hit; } if (!mk3Gl()) return null;
  const mob = A8_MOB(), D = mob ? 2.5 : 3, S = D * (mob ? 1.2 : 1.5), L = its(), B = mk3Box(L, yaw, K); { const [w, h] = mk3Shot(L, yaw, K, B, S); MK3._w = w; MK3._h = h; } if (MK3.G.g.isContextLost()) { MK3.dead = MK3.dead || 1; return null; }
  const w = Math.ceil((B[2] - B[0]) * D), h = Math.ceil((B[3] - B[1]) * D), W = 1024; let pg = MK3.cur; const fit = q => { if (q.x + w > W) { q.x = 0; q.y += q.h; q.h = 0; } return q.y + h <= W; };
  if (!pg || !fit(pg)) { if (MK3.pages.length < (mob ? 5 : 9)) { const k = document.createElement('canvas'); k.width = k.height = W; pg = { cv: k, c: k.getContext('2d') }; pg.c.imageSmoothingQuality = 'high'; MK3.pages.push(pg); } else { pg = MK3.pages.reduce((a, b) => b.use < a.use ? b : a); for (const [k, v] of MK3.map) if (v.pg === pg) MK3.map.delete(k); pg.c.clearRect(0, 0, W, W); } pg.x = pg.y = pg.h = 0; MK3.cur = pg; }
  pg.c.drawImage(MK3.G.cv, 0, MK3.G.cv.height - MK3._h, MK3._w, MK3._h, pg.x, pg.y, w, h); const e = { pg, x: pg.x, y: pg.y, w, h, ax: B[0], ay: B[1], D }; pg.x += w + 1; pg.h = Math.max(pg.h, h + 1); pg.use = ++MK3.n; MK3.map.set(key, e); MK3.made++; return e; }
let MK3_TC = null;
function mk3Put(c, e, x, y, o = {}) { if (!e) return false; MK3.use = performance.now(); const s = (o.scale || 1) / e.D, X = e.ax * (o.scale || 1) + (o.ox || 0), Y = e.ay * (o.scale || 1) + (o.oy || 0); c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.sx || 1, o.sy || 1); if (o.alpha != null) c.globalAlpha *= o.alpha; c.drawImage(e.pg.cv, e.x, e.y, e.w, e.h, X, Y, e.w * s, e.h * s);
  if (o.tints) { const k = MK3_TC || (MK3_TC = document.createElement('canvas')), g = c.globalAlpha; if (k.width < e.w || k.height < e.h) { k.width = Math.max(k.width, e.w); k.height = Math.max(k.height, e.h); } const t = k.getContext('2d'); for (const [col, al] of o.tints) { if (al <= .01) continue; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, k.width, k.height); t.drawImage(e.pg.cv, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h); t.globalCompositeOperation = 'source-atop'; t.fillStyle = col; t.fillRect(0, 0, e.w, e.h); c.globalAlpha = g * al; c.drawImage(k, 0, 0, e.w, e.h, X, Y, e.w * s, e.h * s); } }
  c.restore(); return true; }
const mk3Ang = (sdx, sdy) => Math.atan2(sdx || 0, (sdy || 0) * 2 || (sdx ? 0 : 1)), mk3Yi = y => ((Math.round(y / (Math.PI * 2) * MK3_YN) % MK3_YN) + MK3_YN) % MK3_YN;
// 바라보는 쪽을 한 번에 꺾지 않고 돌려 준다
function mk3Turn(a, sdx, sdy, sp) { const w = mk3Ang(sdx, sdy); if (a.m3y == null) { a.m3y = w; a.m3t = time; return mk3Yi(w); } const dt = Math.min(.1, Math.max(0, time - a.m3t)); a.m3t = time; let d = (w - a.m3y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a.m3y += Math.sign(d) * Math.min(Math.abs(d), sp * dt); return mk3Yi(a.m3y); }
function mk3VehDraw(c, part, x, y, yi, ph, o) { const t = mk3T(part); if (!t) return false; return mk3Put(c, mk3Get('v' + part + t + yi + '_' + ph, () => mk3Veh(part, t, ph), yi * Math.PI * 2 / MK3_YN, MK3_KV), x, y, o); }
const MK3_GL = { N: '150,235,255', R: '110,190,255', E: '215,130,255', L: '255,180,80', M: '255,80,60', S: '120,255,180' }, mk3Hex = t => '#' + MK3_GL[t].split(',').map(v => (+v).toString(16).padStart(2, '0')).join('');

/* 기체 */
{ const F0 = mkDevDraw; mkDevDraw = function (c, a, base, x, y, D) {
    if (mk3Bad()) return F0.apply(this, arguments); const p = a.mdev, yi = mk3Turn(a, a.sdx, a.sdy, 9), k = a.actT < .35 ? 1 - a.actT / .35 : 0, w = a.wph || 0, ph = p === 'arm' ? Math.floor(w / 2) % 6 : p === 'head' ? 0 : Math.floor(w / 5) & 3;
    const l = Math.hypot(a.sdx || 0, a.sdy || 0) || 1, r = 4.5 * k * k; if (mk3VehDraw(c, p, x - (a.sdx || 0) / l * r, y - (a.sdy || 0) / l * r, yi, ph, { tints: a.flash > 0 ? [['#ff8a6a', .3]] : null, scale: D.size ? D.size / 60 : 1, rot: p === 'head' ? Math.sin(time * 2.2 + a.seed * 6) * .04 : 0 })) return true;
    c.save(); c.globalAlpha *= .5; shadow(c, x, y, 14); c.restore(); return true; }; }
{ const P0 = mkPreload; mkPreload = function () { if (mk3Bad()) return P0(); mk3Want(); }; const W0 = a8Want; a8Want = function (pre) { if (/^ally_(mbot|mk)/.test(pre) && !mk3Bad()) return; return W0.apply(this, arguments); }; }
// 빛줄기와 탄의 색도 장비 등급을 따른다
{ const S0 = mkShot; mkShot = function (a, t, m, kind, color, o) { const q = a.mdev && kind === 'bolt' && mk3T(a.mdev); return S0(a, t, m, kind, q && q !== 'N' ? mk3Hex(q) : color, o); };
  const B0 = mkBeam; mkBeam = function (a, t, len, w, mult, rgb, width) { const q = a.mdev && mk3T(a.mdev); return B0(a, t, len, w, mult, q && q !== 'N' ? MK3_GL[q] : rgb, width); };
  const L0 = mkRobotLaser; mkRobotLaser = function (a, t, m, wk) { const n = SKFX.length, r = L0(a, t, m, wk), q = mk3T('head'); if (q && q !== 'N') for (let i = n; i < SKFX.length; i++) if (SKFX[i].mk) SKFX[i].rgb = MK3_GL[q]; try { const T = !mk3Bad() && mk3Rdy(); if (T) for (let i = n; i < SKFX.length; i++) if (SKFX[i].mk) SKFX[i].z0 = mk3Ht(T).eye; } catch (_) { } return r; }; }

/* 합체 로봇: 기술마다 [동작, [[초, 장]…]] */
const MK3_SK = { scan: ['fire', [[0, 3], [.95, 49]]], eye: ['shout', [[0, 0], [.28, 8], [.75, 22], [1.15, 49]]], radar: ['shout', [[0, 2], [.12, 8], [.40, 22], [.9, 49]]], visor: ['shout', [[0, 4], [.08, 8], [.36, 22], [.9, 49]]], core: ['shout', [[0, 2], [.12, 8], [.5, 22], [1, 49]]], shield: ['shout', [[0, 2], [.12, 8], [.5, 22], [1, 49]]],
  missile: ['beam', [[0, 2], [.12, 10], [.72, 12], [1.05, 0]]], rocket: ['atk', [[0, 0], [.15, 3], [.24, 7.5], [.38, 11], [.85, 35]]], drill: ['combo', [[0, 4], [.20, 10], [.34, 16.5], [.44, 20], [.54, 23.5], [.66, 32], [1.05, 49]]], cannon: ['beam', [[0, 5], [.10, 12], [.20, 16], [.55, 30], [.95, 57]]],
  jump: ['slam', [[0, 3], [.14, 10], [.20, 12], [.52, 13], [.64, 14.6], [.78, 16.4], [1.05, 26], [1.45, 49]]], stomp: ['slam', [[0, 13], [.06, 16.4], [.30, 26], [.80, 49]]] };
const MK3_NM = {}; for (const k in MKRS) MK3_NM[MKRS[k].n] = k;
const mk3Warp = (T, t) => { let i = 0; while (i < T.length - 2 && t >= T[i + 1][0]) i++; const [a, b] = T[i], [c, d] = T[i + 1]; return b + (d - b) * Math.max(0, Math.min(1, (t - a) / (c - a))); };
const mk3Tiers = () => { const T = {}; for (const p in MK3_SLOT) T[p] = mk3T(p); return T; }, mk3Rdy = () => { if (!MK3.d.c) { mk3Load('c'); return null; } const T = mk3Tiers(); return T.head && T.torso && T.arm && T.leg ? T : null; };
function mk3Cyc(clip, T) { const k = clip + T.leg; if (MK3_CY[k]) return MK3_CY[k]; const n = MK3.d.c.clip[clip].n; let a = 9, b = -9; for (let i = 0; i < n; i++) { const z = mk3Pose(T, clip, i)[12 * 12 + 11]; a = Math.min(a, z); b = Math.max(b, z); } return MK3_CY[k] = (b - a) * 2 * (clip === 'run' ? 1.45 : 1.12) * MK3_KR; }
const MK3_CY = {};
function mk3BotKey(T, clip, f, yi, only) { return 'r' + T.head + T.torso + T.arm + T.leg + (T.back || '-') + clip + f + '_' + yi + (only || ''); }
const mk3BotGet = (T, clip, f, yi, only) => mk3Get(mk3BotKey(T, clip, f, yi, only), () => mk3Bot(T, clip, f, only), yi * Math.PI * 2 / MK3_YN, MK3_KR);
function mk3BotAct(a, T) { // 지금 보일 동작과 장
  const sk = a.lastSk; if (sk && sk !== a.m3k) { a.m3k = sk; const k = MK3_NM[sk.n]; a.m3n = (a.m3n || 0) + 1; a.m3s = MK3_SK[k] ? { c: k === 'rocket' && a.m3n % 2 ? 'atk2' : MK3_SK[k][0], w: MK3_SK[k][1], t: sk.t, k } : null; }
  const d = a.m3x == null ? 0 : Math.hypot(a.x - a.m3x, a.y - a.m3yy) * 45.25, dt = Math.max(1e-3, time - (a.m3d || 0)); a.m3x = a.x; a.m3yy = a.y; a.m3d = time; const v = dt < .2 && d < 60 ? d / dt : 0; a.m3v = (a.m3v || 0) * .8 + v * .2;
  const S = a.m3s; if (S) { const t = time - S.t, end = S.w[S.w.length - 1][0]; if (t < end && !(a.mv > 0 && !a.jmp && !a.rd && t > end * .55)) return [S.c, mk3Warp(S.w, t)]; if (!a.rd && !a.jmp) a.m3s = null; }
  if (a.mv > 0 || a.rd) { const c = a.m3v > 85 ? 'run' : 'walk'; a.m3p = ((a.m3p || 0) + (dt < .2 && d < 60 ? d : 0) / mk3Cyc(c, T)) % 1; return [c, a.m3p * MK3.d.c.clip[c].n]; }
  return ['idle', (time * 9 + a.seed * 5) % MK3.d.c.clip.idle.n]; }
{ const R0 = mkDrawRobot; mkDrawRobot = function (c, a) {
    if (mk3Bad()) return R0.apply(this, arguments); const T = mk3Rdy(); if (!T) return true; if (a.asm) { mk3Asm(c, a, T); return true; }
    const x = isoX(a.x, a.y), y = isoY(a.x, a.y), z = a.z || 0; let [clip, f] = mk3BotAct(a, T), Hh = mk3Ht(T); const q = clip === 'idle' || A8_MOB() ? 2 : 1, n = MK3.d.c.clip[clip].n; f = Math.min(n - 1, Math.floor(f / q) * q);
    const yi = mk3Turn(a, a.sdx, a.sdy, 10), e = mk3BotGet(T, clip, f, yi); if (!e) return true;
    c.save(); c.globalAlpha *= 1 - Math.min(.5, z / 200); shadow(c, x, y, 26 * (1 - Math.min(.4, z / 240))); c.restore();
    const sq = a.squash || 1, ba = a.burst ? time - a.burst : 9, bk = ba < .06 ? ba / .06 : Math.pow(Math.max(0, 1 - (ba - .06) / .45), 1.6), G = MK3_GL[T.torso];
    if (bk > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * bk; const R = 86; c.drawImage(fxGlow(G), x - R, y - z - Hh.core - R, R * 2, R * 2); c.restore(); }
    const o = { sx: 2 - sq, sy: sq }; mk3Put(c, e, x, y - z, { ...o, tints: bk > 0 ? [['#ffffff', .45 * bk]] : a.flash > 0 ? [['#ff8a6a', .3]] : null }); if (bk > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4 * bk; mk3Put(c, e, x, y - z, o); c.restore(); }
    if (a.coreT > time || MK.rally()) { const k = .28 + .12 * Math.sin(time * 9); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.drawImage(fxGlow(G), x - 30, y - z - Hh.core - 30, 60, 60); c.restore(); }
    if (a.chg) { const k = 1 - a.chg.t / .35; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4 + .6 * k; const R = 8 + 10 * k; c.drawImage(fxGlow(MK3_GL[T.head]), x - R, y - z - Hh.eye - R, R * 2, R * 2); c.restore(); }
    if (a.hp < a.maxhp) { const w = 40, hy = y - z - Hh.eye - 30; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x - w / 2 - 1, hy - 1, w + 2, 5); c.fillStyle = '#7fe8ff'; c.fillRect(x - w / 2, hy, w * clamp(a.hp / a.maxhp, 0, 1), 3); }
    return true; }; }
/* 합체 연출: 장비에 맞는 기체가 모여들어 접히고, 그 등급의 로봇 부위가 아래에서부터 끼워진다 */
const MK3_ONLY = { leg: 'leg', torso: 'torsoback', arm: 'arm', head: 'head' };
function mk3Asm(c, a, T) {
  const A = a.asm, t = A.t, X = isoX(a.x, a.y), Y = isoY(a.x, a.y), C = MK_ASM, yi = mk3Turn(a, a.sdx, a.sdy, 20);
  c.save(); c.globalAlpha = clamp((t - .3) / .6, 0, 1); shadow(c, X, Y, 24); c.restore();
  for (const s of A.src) { const L = C.L[s.part], sx0 = isoX(s.x, s.y), sy0 = isoY(s.x, s.y), g = mkEase(clamp(t / L, 0, 1)) * .6, vx = sx0 + (X - sx0) * g, vy = sy0 + (Y - sy0) * g, q = clamp((t - L) / C.TR, 0, 1); if (q >= 1) continue;
    const fl = s.part === 'head' ? 14 + Math.sin(time * 6) * 2 : 0, lift = Math.sin(q * Math.PI * .5) * 34; c.save(); c.globalAlpha *= 1 - q * q; mk3VehDraw(c, s.part, vx, vy - fl - lift, mk3Yi(mk3Ang(X - vx, (Y - vy) * 2)), Math.floor(t * 12) % (s.part === 'arm' ? 6 : 4), { sx: 1 - q * .35, sy: 1 + q * .25, rot: q * .5 * (vx < X ? 1 : -1), tints: q > 0 ? [[mk3Hex(T[s.part]), q * .7]] : null }); c.restore();
    if (t >= L && !A.hit['f' + s.part + s.x]) { A.hit['f' + s.part + s.x] = 1; const wx = s.x + (a.x - s.x) * .6, wy = s.y + (a.y - s.y) * .6; fx('fx_smoke', wx, wy, { z: 18, size: 38, alpha: .35 }); sparks(wx, wy, '#ffd36a', 8, 18); sfx('shoot'); } }
  const done = t >= C.L.head + C.TR * .6 + C.FLY; if (done) mk3Put(c, mk3BotGet(T, 'idle', 0, yi), X, Y);
  for (const part of ['leg', 'torso', 'arm', 'head']) { const L = C.L[part] + C.TR * .6; if (t < L) continue; const q = clamp((t - L) / C.FLY, 0, 1), e = mkEase(q), s = A.src.find(z => z.part === part); let ox = 0, oy = 34; if (s) { ox = (isoX(s.x, s.y) - X) * .4; oy = (isoY(s.x, s.y) - Y) * .4 - 34; }
    if (!done) { const lk = A.hit[part] ? clamp(1 - (t - A.hit[part]) / .18, 0, 1) : 0; c.save(); c.globalAlpha *= clamp((t - L) / .12, 0, 1); mk3Put(c, mk3BotGet(T, 'idle', 0, yi, MK3_ONLY[part]), X + ox * (1 - e), Y + oy * (1 - e) - Math.sin(q * Math.PI) * 30, { sx: 1 + .04 * lk, sy: 1 - .04 * lk, rot: (1 - e) * .35 * (ox < 0 ? -1 : 1), tints: q < 1 ? [[mk3Hex(T[part]), .6 * (1 - q)]] : null }); c.restore(); }
    if (q >= 1 && !A.hit[part]) { A.hit[part] = t; const zz = { leg: 8, torso: mk3Ht(T).core, arm: mk3Ht(T).core, head: mk3Ht(T).eye }[part]; sparks(a.x, a.y, '#ffd36a', 16, zz); sparks(a.x, a.y, '#ffffff', 5, zz); fx('fx_smoke', a.x, a.y, { z: zz, size: 40, alpha: .35 }); shake(part === 'leg' ? 4 : 2); sfx(part === 'leg' ? 'boom' : 'hit'); } }
  if (t > C.glow) { const k = clamp((t - C.glow) / .15, 0, 1) * (1 - clamp((t - C.end + .1) / .1, 0, 1) * .5); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * k; for (const [yy, R, tt] of [[mk3Ht(T).core, 20, T.torso], [mk3Ht(T).eye, 12, T.head]]) c.drawImage(fxGlow(MK3_GL[tt]), X - R, Y - yy - R, R * 2, R * 2); c.restore(); } }
{ const B0 = MKB.robot; MKB.robot = function (a) { if (a.asm && !mk3Bad()) { const A = a.asm, ok = !!mk3Rdy(); A.w = (A.w || 0) + MK.dt; if (ok || A.t < .3 || A.w > 5) A.t += MK.dt; if (A.t >= MK_ASM.end) mkAsmDone(a); return; } return B0.apply(this, arguments); };
  const U0 = updSkfx; let t0 = 0; updSkfx = function (dt) { U0.apply(this, arguments); const n = performance.now(); if (n - t0 < 900) return; t0 = n; try { if (P && P.cls === 'mech' && !mk3Bad()) mk3Want(); if (MK3.pages.length && n - (MK3.use || 0) > 25000) mk3Free(); } catch (e) { console.warn('mk3', e); } }; }
{ const s = CLASSES.mech.forms[0].s.find(q => q.name === '합체!'); if (s) s.desc += ' · 기체와 로봇의 모습은 장비 등급을 따름: 투구 → 드론·머리, 갑옷 → 전차·몸통, 장갑 → 포차·팔, 신발 → 탱크·다리, 무기 → 등 추진기'; }
/* 장비 외형 시험 창: 메카닉의 기체와 로봇 */
const mk3StT = st => { const t = k => /^[a-z]{2}[NRELMS]$/.test(k || '') ? k[2] : 'N'; return { head: t(st.h), torso: t(st.z[0]), arm: t(st.z[1]), leg: t(st.z[2]), back: t(st.w) }; };
function mk3Pan(cv, st, yaw, f) { if (!cv || !mk3Gl()) return; const T = mk3StT(st), miss = ['c', ...Object.keys(T).map(p => MK3_PT[p] + T[p])].filter(k => !mk3Load(k)); const dp = Math.min(2.5, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dp), H = Math.round(cv.clientHeight * dp); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (miss.length) return; const c = cv.getContext('2d'); c.clearRect(0, 0, W, H);
  const put = (its, K, x, y) => { const B = mk3Box(its, yaw, K), S = 1.4, [w, h] = mk3Shot(its, yaw, K, B, S); c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y, K * .42, K * .2, 0, 0, 7); c.fill(); c.restore(); c.drawImage(MK3.G.cv, 0, MK3.G.cv.height - h, w, h, x + B[0], y + B[1], w / S, h / S); };
  put(mk3Bot(T, 'idle', f * 8 % 16), H * .44, W * .28, H * .86); [['head', .62, .36], ['arm', .87, .40], ['torso', .62, .84], ['leg', .87, .88]].forEach(([p, x, y]) => put(mk3Veh(p, T[p], Math.floor(f * 6) % (p === 'arm' ? 6 : 4)), H * .36, W * x, H * y)); }
