p='/home/claude/gun/game/gr_body.js'; s=open('/tmp/gr_body.iq_live.js',encoding='utf-8').read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("['스피릿'],","['스피릿', 'spr', 'char_gun_1'],"); R("|| c === 'rng' || c === 'inq', GR_LB = {","|| c === 'rng' || c === 'inq' || c === 'spr', GR_LB = {"); R("inq: 'char_priest_1' };","inq: 'char_priest_1', spr: 'char_gun_1' };")
R("rng: 1.12, inq: 1.10 }","rng: 1.12, inq: 1.10, spr: 1.10 }"); R("rng: .92, inq: .92,","rng: .92, inq: .92, spr: .92,"); R("lan: 1.06, rng: 1.06 }","lan: 1.06, rng: 1.06, spr: 1.0 }")
R("  if (cls === 'rng') { if (GRX.d.rng_)","  if (cls === 'spr') { if (GRX.d.spr_) return GRX.d.spr_; const [W, K] = await Promise.all(['spr', 'wst'].map(grLoad)); return GRX.d.spr_ = { ...W, k: 'spr', clip: K.clip, foot: undefined, wsk: 1 }; }   // 스피릿: 전사 뼈대로 옮긴 몸 + 두 손 산탄총 동작\n  if (cls === 'rng') { if (GRX.d.rng_)")
R("cls === 'rng' || cls === 'inq' ? await grBody","cls === 'rng' || cls === 'inq' || cls === 'spr' ? await grBody")
R("p.cls === 'arc' || p.cls === 'rng' ? null :","p.cls === 'arc' || p.cls === 'rng' || p.cls === 'spr' ? null :")
R("  if (GRX.cls === 'rng') { if (GR_PL || FX2_IN === 2) {","""  if (GRX.cls === 'spr') { if (GR_PL || FX2_IN === 2) { const r = spDraw(c, act, x, y, sdx, sdy, o); return r === null ? (act === 'walk' || act === 'idle' ? false : D0('idle', time * 9)) : r; }
    if (act === 'walk' || act === 'idle') return false; const C = GRX.lv.D.clip[spCl(act)], pd = pickDir(GRX.base, 'walk', sdx, sdy); return C && pd ? grLvDraw(c, spCl(act), Math.min(C.n - 1, Math.round(f / ((A8['char_gun_1_' + act + '_SE'] || {}).n || 24) * C.n)), GR_DIR[pd[0]], 8, x, y, o) : D0('idle', time * 9); }
  if (GRX.cls === 'rng') { if (GR_PL || FX2_IN === 2) {""")
R("/* ===== 레인저 (2026-12-23) =====","""/* ===== 스피릿 (2026-12-23) =====
   동작의 비율이 예전 그림과 똑같다(산탄·폭탄·무전이 그 장면 번호에 맞춰 나간다). 산탄은 3D 산탄총의 총구에서, 수류탄은 3D 왼손에서 나간다 */
const SP_MZ = [.505, .062];
function spDraw(c, act0, x, y, sdx, sdy, o) { const act = spCl(act0), W = GR_WS, C = GRX.lv.D.clip, pd = pickDir(GRX.base, 'walk', sdx, sdy), yi = pd ? GR_DIR[pd[0]] : 1, q = { ...o, rot: 0, sx: 1, sy: 1 }, out = (clip, f) => grLvDraw(c, clip, f, yi, 8, x, y, q), N = W.sp, D = skDur('char_gun_1_' + act0 + '_SE');
  if (act === 'walk') { W.sp = null; return time - Math.max(W.ba, W.rt || -9) < 3.5 ? out('runb', grStep() % 16) : null; }
  if (act !== 'idle' && act0 === CUR_SKA && CUR_SKT < D && C[act]) { const K = C[act], cf = Math.min(K.n - 1, CUR_SKT / D * K.n); W.sp = { a: act, cf, t: time }; W.rt = time; return out(act, cf); }
  if (P.actT < .88 && time - P.actT > (N ? N.t : -9)) { const f = P.actT / a8Dur('char_gun_1_atk_SE', (CHAR_OPT.char_gun_1 || {}).fast) * C.atk.n; if (f < C.atk.n - 1) return out('atk', f); return null; }
  if (N) { const f = N.cf + (time - N.t) * 50; if (f < C[N.a].n - 1) return out(N.a, f); W.sp = null; }
  return null; }
const spCl = a => a === 'throw' ? 'toss' : a;   // 창술사의 '창 던지기'와 이름이 겹치지 않게
const spOn = () => GRX.cls === 'spr' && grWarOn();
// 3D 손이나 총 위의 한 점이 게임 땅에서 어디인지
function spAt(e, act, fr, h, pts) { const L = GRX.lv, C = L.D.clip[spCl(act)]; if (!C) return null; const n = (A8['char_gun_1_' + act + '_SE'] || {}).n || (SGM.act[act] || []).length || 24, cf = Math.max(0, Math.min(C.n - 1, Math.round((fr | 0) / n * C.n))), m = grMul(C[h + '_Wrist'], cf * 12, L.D.grip[h], 1), K = GR_PX / 1.02 * GR_SZ.spr * ((CHAR_OPT.char_gun_1 || {}).scale || 1), KT = K / 45.25, KZ = Math.cos(Math.PI / 6) * K, D = rgDir(e.fdx, e.fdy), ft = L.D.foot || (L.D.foot = grFoot(L.D));
  return { D, KT, m, p: pts.map(([u, v]) => { const X = m[0] * u + m[1] * v + m[3], Y = m[4] * u + m[5] * v + m[7], Z = m[8] * u + m[9] * v + m[11]; return { x: e.x + KT * (D.fx * Z + D.fy * X), y: e.y + KT * (D.fy * Z - D.fx * X), z: (Y - ft) * KZ + (e.z || 0) }; }) }; }
{ const M0 = sgMuz; sgMuz = function (e, act, fr) { const A = spOn() && spAt(e, act, fr, 'R', [SP_MZ, [SP_MZ[0] + .12, SP_MZ[1]]]); if (!A) return M0.apply(this, arguments); const [p, q] = A.p, D = A.D;
    const gx = q.x - p.x, gy = q.y - p.y, h = Math.hypot(gx, gy), sx = (gx - gy) * HW, sy = (gx + gy) * HH - (q.z - p.z), sl = Math.hypot(sx, sy) || 1, off = Math.atan2(e.fdy, e.fdx) - Math.atan2(D.fy, D.fx), c = Math.cos(off), s = Math.sin(off), ux = h ? gx / h : D.fx, uy = h ? gy / h : D.fy;
    return { x: p.x, y: p.y, z: p.z, gx: ux * c - uy * s, gy: ux * s + uy * c, h: h / (.12 * A.KT), up: A.m[4], sa: Math.atan2(sy / sl, sx / sl) }; };
  const H0 = sgHand; sgHand = function (e, act, fr) { const A = spOn() && spAt(e, act, fr, 'L', [[0, 0]]); return A ? A.p[0] : H0.apply(this, arguments); }; }
/* ===== 레인저 (2026-12-23) =====""")
exec(open('/tmp/sp_patch2.py').read()) if __import__('os').path.exists('/tmp/sp_patch2.py') else None
open(p,'w',encoding='utf-8').write(s)
