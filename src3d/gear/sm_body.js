/* ===== 2026-12-17 스킬 동작 바로잡기 =====
   1) 스킬을 쓰는 순간 동작 그림이 아직 안 받아져 있으면 효과만 먼저 나가고 몸은 가만히 있었다
      → 지금 직업·형태에서 배운 스킬이 쓰는 동작 그림을 미리 받아 둔다 (배운 것만, 모바일 메모리 아끼려고).
   2) 재사용 대기 3초 미만 스킬은 동작을 건너뛰었다 (더블 슬래시·찌르기·후리기·연속 투척·기공탄 등)
      → 1초 미만(퀵 샷처럼 연타하는 것)만 건너뛴다.
   3) 창술사: 헤븐 스피어·발키리 랜스·드래곤 스피어가 기본 휘두르기만 보였다 → 찌르기(skill2) 동작.
   견습 기사: 수직 베기·그라운드 웨이브 → 내려베기, 사선 베기 → 옆베기, 아주르 드래곤·듀얼 챌린지 → 검 치켜들기.
   4) 드루이드 그리즐리 클로: 잔상만 할퀴고 곰 본체는 0.6초 동안 서 있었다 → 시작부터 본체가 번갈아 할퀸다. */
SK_SHEET.unshift([/^(헤븐 스피어|발키리 랜스|드래곤 스피어)$/, 'skill2'], [/^(수직 베기|그라운드 웨이브)$/, 'atk'], [/^사선 베기$/, 'side'], [/^(아주르 드래곤|듀얼 챌린지)$/, 'raise']);
{ const SM1 = skMotion; skMotion = function (sk) {   // wraps whatever is there (the apprentice knight has its own wrapper): short skills (1–3 s) now play their sheet too
    if (!sk || sk.tog || (sk.cd || 0) < 1 || (sk.cd || 0) >= 3) return SM1.apply(this, arguments);
    const cd = sk.cd; sk.cd = 3; try { return SM1.apply(this, arguments); } finally { sk.cd = cd; } }; }
// the sheets the learned skills of the current form will ask for
function smActs() {
  const out = new Set(), F = curForm(), pre = `char_${P.cls}_${P.form}_`;
  for (let i = 0; i < F.s.length; i++) { const sk = F.s[i]; if (!sk || sk.tog || !skLv(P.form, i)) continue;
    try { let act = skAct(sk); if (SK_SHOUT_N.test(sk.name)) out.add('shout'); const own = SK_SHEET.find(([re]) => re.test(sk.name)); if (own) act = own[1]; out.add(act);
      const src = String(sk.fn); for (const m of src.matchAll(/(?:rgMo|drMo)\(\s*'(\w+)'|skA\s*=\s*'(\w+)'/g)) out.add(m[1] || m[2]);
      if (typeof DR_MO === 'object' && DR_MO[sk.name]) out.add(DR_MO[sk.name]); } catch (_) { } }
  if (P.cls === 'mage' && P.form === 1) { out.add('atk'); out.add('atk2'); }
  return [...out].filter(a => A8_MAN[pre + a + '_SE']).map(a => pre + a + '_');
}
{ let key = '';
  setInterval(() => { try { if (!P || !started) return; const sig = P.cls + P.form + ':' + Object.keys(P.skills || {}).length; if (sig === key) return; key = sig;
      for (const p of smActs()) if (!A8[p + 'SE']) a8Want(p); } catch (_) { } }, 1500); }
// 그리즐리 클로: the bear rakes from the first instant, alternating paws, while the spectral copies strike
function smGrizzly() { const F = CLASSES.mage && CLASSES.mage.forms[1]; const sk = F && F.s.find(s => s && s.name === '그리즐리 클로');
  if (sk && !sk._sm) { const fn = sk.fn; sk.fn = function (a, lv) { const r = fn.apply(this, arguments); if (r !== false && typeof drMo === 'function') { later(.01, () => drMo('atk')); later(.32, () => drMo('atk')); } return r; }; sk._sm = 1; } }
smGrizzly(); setInterval(() => { try { smGrizzly(); } catch (_) { } }, 1000);
/* 창술사 찌르기(skill2): 시트는 0.6초 동안 창을 뒤로 뺐다가 9번째 그림에서야 뻗는데, 빛의 창은 누르자마자 몸통에서 나갔다
   → 동작을 창을 거의 다 당긴 그림(6.5번째)부터 시작해 0.16초 만에 뻗게 하고, 빛의 창도 그 순간 창끝에서 나가게 한다. */
const SM_LTIP = .42, SM_LDELAY = .14;
{ const SM2 = skMotion; skMotion = function (sk) { const r = SM2.apply(this, arguments);
    if (P && P.cls === 'lance' && P.form === 0 && P.skA === 'skill2' && P.skT === 0) P.skT = SM_LTIP; return r; }; }
{ const LL = lfxLance; lfxLance = function (o) {
    if (P && P.cls === 'lance' && P.form === 0 && o && o.kind !== 'valk') { o = Object.assign({}, o); const dx = o.dx || 0, dy = o.dy || 0;
      if (P.skA === 'skill2' && (P.skT ?? 99) < SM_LTIP + .05) o.t = -SM_LDELAY;   // the light leaves the spear as the thrust lands
      o.x += dx * .35; o.y += dy * .35; if (o.len) o.len = Math.max(.6, o.len - .35); }   // from the spear tip, not the chest
    return LL.call(this, o); }; }
{ const DL = drawLThrust; drawLThrust = function (c, e) { if (e.t < 0) return; return DL.apply(this, arguments); }; }
/* 용의 창 땅 갈라짐: 가는 선 몇 줄이던 금을 실제로 갈라진 땅처럼 — 가운데가 꺼진 구덩이, 가운데서 넓게 벌어져 끝으로 가늘어지는
   깊은 틈(안쪽은 어둡고 벌어진 가장자리는 밝게), 곁가지 금, 들려 올라간 흙판, 틈 속에서 잠깐 새어 나오는 청록빛. */
const SM_SCAR = 3.4;   // the torn ground stays a while after the glaive has gone
function smCrackBuild(e) {
  const R = [], slabs = [], N = 9;
  const walk = (x0, y0, an, L, w0, depth) => { const pts = [[x0, y0, w0]]; let x = x0, y = y0, a = an; const S = 7;
    for (let s = 1; s <= S; s++) { a += (rnd() - .5) * .55; const st = L / S; x += Math.cos(a) * st; y += Math.sin(a) * st; if (blockedAt(e.x + x, e.y + y)) break;
      pts.push([x, y, w0 * Math.pow(1 - s / S, .85)]);
      if (depth < 1 && s >= 2 && s <= 4 && rnd() < .45) walk(x, y, a + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5), L * (.35 + rnd() * .2), w0 * .45, depth + 1); }
    if (pts.length > 2) R.push(pts); };
  for (let q = 0; q < N; q++) walk(0, 0, q / N * TAU + (rnd() - .5) * .45, 1.9 + rnd() * 1.6, 11 + rnd() * 5, 0);
  for (let q = 0; q < 8; q++) { const an = q / 8 * TAU + rnd() * .6, r = .55 + rnd() * .6; slabs.push({ x: Math.cos(an) * r, y: Math.sin(an) * r, s: 9 + rnd() * 9, rot: rnd() * TAU, z: 3 + rnd() * 6, an }); }
  e.sm = { R, slabs };
}
function smCrackDraw(c, e) {
  const S = e.sm, after = e.t - LDP_HIT; if (!S || after < 0) return;
  const ha = e.t < SM_SCAR - .8 ? 1 : Math.max(0, (SM_SCAR - e.t) / .8), open = Math.min(1, after / .12), glow = Math.max(0, 1 - after / .7);
  const X = (u, v) => isoX(e.x + u, e.y + v), Y = (u, v) => isoY(e.x + u, e.y + v), cx = X(0, 0), cy = Y(0, 0);
  c.save(); c.globalAlpha = ha;
  // the sunken crater
  const rr = 1.15 * HW * 1.25; c.save(); c.translate(cx, cy); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 4, 0, 0, rr); g.addColorStop(0, 'rgba(18,11,6,.85)'); g.addColorStop(.55, 'rgba(40,26,14,.5)'); g.addColorStop(1, 'rgba(40,26,14,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fill(); c.restore();
  // the fissures: a tapering gap, dark inside, a pale broken lip along one side
  for (const pts of S.R) { const sp = pts.map(([u, v, w]) => [X(u, v), Y(u, v), w * open]); const L = [], Rr = [];
    for (let i = 0; i < sp.length; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = sp[i][2]; L.push([sp[i][0] - dy * w * .5, sp[i][1] + dx * w * .5 * .6]); Rr.push([sp[i][0] + dy * w * .5, sp[i][1] - dx * w * .5 * .6]); }
    const poly = () => { c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const p of L) c.lineTo(p[0], p[1]); for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath(); };
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(12,8,5,.95)'; poly(); c.fill();
    c.strokeStyle = 'rgba(28,18,10,.7)'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(190,160,120,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(L[0][0], L[0][1] - 1); for (const p of L) c.lineTo(p[0], p[1] - 1); c.stroke();   // the lit, raised lip
    if (glow > 0) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(120,255,225,${.75 * glow})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sp[0][0], sp[0][1]); for (const p of sp) c.lineTo(p[0], p[1]); c.stroke(); } }
  // slabs of earth heaved up round the blade
  c.globalCompositeOperation = 'source-over';
  for (const s of S.slabs) { const x = X(s.x, s.y), y = Y(s.x, s.y) - s.z * Math.min(1, after / .1) * (1 - Math.max(0, after - .9) / 1.2), w = s.s, h = s.s * .55;
    c.save(); c.translate(x, y); c.rotate(s.rot * .25);
    c.fillStyle = 'rgba(30,20,12,.9)'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(w * .45, -h * .1); c.lineTo(w * .5, h * .55); c.lineTo(-w * .45, h * .6); c.closePath(); c.fill();   // dark broken side
    c.fillStyle = 'rgba(112,88,60,.95)'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(-w * .1, -h * .55); c.lineTo(w * .5, -h * .45); c.lineTo(w * .45, -h * .1); c.closePath(); c.fill();   // the top, still ground-coloured
    c.strokeStyle = 'rgba(205,180,140,.5)'; c.lineWidth = 1; c.stroke(); c.restore(); }
  c.restore();
}
{ const DLD = drawLDrop; drawLDrop = function (c, e, mode) {
    if (e && e.cracks && !e.sm) { smCrackBuild(e); e.cracks = null;   // the old line cracks are replaced
      for (let q = 0; q < 22; q++) { const an = rnd() * TAU, sp = 1.5 + rnd() * 3.5; particle({ x: e.x + Math.cos(an) * .4, y: e.y + Math.sin(an) * .4, z: 4, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 80 + rnd() * 160, grav: 320, life: .7 + rnd() * .5, size: 2 + rnd() * 3.5, color: rnd() < .5 ? '#5a4330' : '#7b6044' }); } }   // clods of earth thrown up
    return DLD.apply(this, arguments); }; }
// keep the glaive's effect alive (only the scar is still drawn) until the scar has faded
function smLdropWrap(T) { const u = T && T.ldrop; if (!u || u._sm) return; const w = function (e, dt) { const r = u.apply(this, arguments); return r && (!e.sm || e.t > SM_SCAR); }; w._sm = 1; T.ldrop = w; }
smLdropWrap(LFX_UPD); setInterval(() => { try { smLdropWrap(LFX_UPD); if (typeof LINE_FX === 'object') smLdropWrap(LINE_FX); } catch (_) { } }, 1000);
window.smGroundFx = c => { for (const e of SKFX) if (e.k === 'ldrop' && e.sm) smCrackDraw(c, e); };   // drawn with the floor, before anything stands on it
/* 2026-12-18 직업 효과 그림이 다른 직업에 섞이던 것: 효과 바꿔 끼우기(FXMAP)가 직업마다 한 벌이라 두 번째 형태도 첫 형태의 그림을 썼다.
   궁수(창술사 둘째)는 화살이 맞을 때 창 찌르기·창 회오리가, 권법가(도적 둘째)는 주먹에 그림자 칼날이, 조련사(채찍·정령)는 모든 타격에
   드루이드의 곰 발톱 자국이 나왔다 → 형태별로: 첫 형태만 바꿔 끼우고, 조련사는 발톱을 빼고 덩굴 빛(회복·자연)만 남긴다. */
setTimeout(() => { try { const keep = (cls, form0) => { const M = FXMAP[cls]; if (!M) return; Object.defineProperty(FXMAP, cls, { configurable: true, get: () => (P && P.form === 0) ? form0(M) : {} }); };
  keep('lance', M => M); keep('rogue', M => M);
  const T = FXMAP.tamer; if (T) { const vine = {}; for (const k of ['fx_nova', 'fx_dust', 'fx_heal']) if (T[k]) vine[k] = T[k]; FXMAP.tamer = vine; } } catch (e) { console.warn('fxmap', e); } }, 0);
/* 2026-12-18 직업 전체 점검: 다른 직업의 상징 효과를 쓰던 스킬을 그 스킬에 맞는 효과로
   · 궁수 폭발 화살·백스텝 샷·그래플 애로우: 총잡이 폭발(gn_blast) → 화살이 터지는 불꽃 폭발(fx_explosion)
   · 궁수 번개 화살: 기계공 전기 불꽃(mc_spark) → 하늘에서 내리치는 번개(fx_lightning)
   · 기계공: 총잡이 폭발·타격(gn_blast·gn_impact) → 기계공 자신의 폭발(mc_blast)·금속 불꽃(mc_spark)
   · 드루이드 정령의 나무: 조련사 덩굴(tm_vine) → 이끼빛 숲의 덩굴(같은 그림을 깊은 숲 초록과 금빛 홀씨로 다시 물들인 것) */
{ const XR = { lance_1: { gn_blast: 'fx_explosion', mc_spark: 'fx_lightning' }, mech_0: { gn_blast: 'mc_blast', gn_impact: 'mc_spark' }, mech_1: { gn_blast: 'mc_blast', gn_impact: 'mc_spark' }, mage_1: { tm_vine: 'dr_vine' } };
  function smTint(src, dst, rgbLo, rgbHi) { const A = ANIM[src]; if (!A || !A.img || !(A.img.naturalWidth || A.img.width)) return null;
    try { const W = A.img.naturalWidth || A.img.width, H = A.img.naturalHeight || A.img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.drawImage(A.img, 0, 0);
      const d = g.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const L = (p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15) / 255, t = L * L;
        for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (rgbLo[c] * (1 - t) + rgbHi[c] * t) * (A.add ? L * 1.15 : (.55 + .45 * L))); }
      g.putImageData(d, 0, 0); ANIM[dst] = Object.assign({}, A, { img: cv }); return ANIM[dst]; } catch (e) { return null; } }
  const TINT = { dr_vine: ['tm_vine', [60, 120, 40], [235, 225, 140]] };
  const F1 = fx; fx = function (key) { try { const xr = P && XR[P.cls + '_' + P.form]; if (xr) { let k2 = key; if (FXC && FXMAP[P.cls] && FXMAP[P.cls][key]) k2 = FXMAP[P.cls][key];
        const to = xr[k2]; if (to) { if (TINT[to] && !ANIM[to]) smTint(TINT[to][0], to, TINT[to][1], TINT[to][2]); if (ANIM[to]) { const a = [...arguments]; a[0] = to; return F1.apply(this, a); } } } } catch (_) { }
    return F1.apply(this, arguments); }; }

/* 전사 블레이드 웨이브 (2026-12-18): 앞으로 세 걸음 나아가며 세 번 벤다. 걸음마다 대검 사선 베기 동작이 처음부터 다시 나오고,
   칼이 앞을 지나는 순간 앞쪽 부채꼴의 적을 벤다(각 80%). 세 번째 베기에서는 검기가 일직선 6칸으로 날아간다(110%). */
function swBlade3(a) {
  let dx = a && a.dx != null ? a.dx : P.fdx, dy = a && a.dy != null ? a.dy : P.fdy; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  // 거리 맞추기: 앞쪽(좌우 ±1.6칸, 9칸 안) 가장 가까운 적까지의 거리에 맞춰 걸음 폭을 정한다 — 세 번 모두 적에게 닿게
  let near = null, nd = 1e9; for (const m of monsters) { if (!m.alive) continue; const rx = m.x - P.x, ry = m.y - P.y, al = rx * dx + ry * dy, lat = Math.abs(rx * -dy + ry * dx);
    if (al > .2 && al < 9 && lat < 1.6 + m.def.r * .4 && al < nd) { nd = al; near = m; } }
  if (near) { const ax = near.x - P.x, ay = near.y - P.y, aL = Math.hypot(ax, ay) || 1; dx = ax / aL; dy = ay / aL; }   // 그 적을 똑바로 향한다
  const STEP = near ? Math.max(.35, Math.min(2.2, (nd - 1.1) / 2)) : 1;   // 첫 베기 뒤 두 걸음으로 적 앞까지: 둘째·셋째 베기는 확실히 닿고, 가까우면 첫 베기부터 닿는다
  const own = !(time < (P.bw3T || 0)); if (own) P.bw3T = time + 1;   // 옵션으로 덧붙은 재시전은 피해만 더하고 동작은 되감지 않는다
  for (let i = 0; i < 3; i++) later(i * .34, () => { if (!P.alive) return;
    P.fdx = dx; P.fdy = dy; if (own) { P.skA = 'diag'; P.skT = 0; P.swing = .3; P.actT = 0; }
    const st = i === 0 && near && nd > 2.6 ? Math.min(STEP, nd - 1.6) : STEP;   // 걸음마다 적 바로 앞까지, 지나치지 않게
    for (let k = 1; k <= 5; k++) later(k * .022, () => { if (!P.alive) return; if (near && near.alive && (near.x - P.x) * dx + (near.y - P.y) * dy < .9) return; const nx = P.x + dx * st / 5, ny = P.y + dy * st / 5; if (canStand(nx, ny)) { P.x = nx; P.y = ny; } });
    later(.17 / SW1_RATE, () => { if (!P.alive) return; let n = 0;
      for (const m of monsters) { if (!m.alive) continue; const rx = m.x - P.x, ry = m.y - P.y, al = rx * dx + ry * dy, lat = Math.abs(rx * -dy + ry * dx);
        if (al < -.4 || al > 2.3 || lat > 1.4 + m.def.r * .4) continue; n++; dmgMonster(m, P.power * .8, { color: '#e8f0ff' }); swSparks(m.x, m.y, 6); }
      try { const r = Math.atan2((dx + dy) * .5, dx - dy); fx('sw_slash', P.x + dx * .9, P.y + dy * .9, { z: 30, size: 130, rot: r + (i % 2 ? .6 : -.6), flip: i % 2 === 1, alpha: .9, quiet: true }); } catch (_) { }
      if (n) stopFrame(.05); shake(i === 2 ? 5 : 3);
      if (i === 2) swWindBlade(P.x + dx * .6, P.y + dy * .6, dx, dy, { mult: 1.1 }); }); });
}
{ const US3 = useSkill; useSkill = function (i) {
    try { const sk = P && P.cls === 'sword' && P.form === 1 && curForm().s[i];
      if (sk && sk.name === '블레이드 웨이브' && !sk._bw3) { sk.fn = swBlade3; sk._bw3 = 1; sk.desc = '앞으로 세 걸음 나아가며 세 번 베어 앞쪽 적에게 각 80% 피해, 마지막 베기에 검기가 일직선 6칸을 날아가 110% 피해'; } } catch (_) { }
    return US3.apply(this, arguments); }; }

/* 전사 스킬 모션 맞추기 (2026-12-18): 효과가 '내려찍기'인 스킬이 몸을 빙글 도는 공용 스킬 동작으로 나오던 것을,
   효과에 맞는 대검 동작으로 바꾼다 — 땅을 내려치는 스킬은 내려찍기, 두 번 부수는 스킬은 이단 내려찍기. */
const SW1_MO = { '내려치기': 'atk', '딜레이드 임팩트': 'atk', '어스 브레이커': 'atk', '타이탄 브레이커': 'atk', '균열 파동': 'atk', '어스 퀘이크': 'atk',
  '스파이크 브레이커': 'chop2', '파쇄 일격': 'chop2' };
{ const SKA2 = skAct; skAct = function (sk) { if (P && P.cls === 'sword' && P.form === 1 && sk && SW1_MO[sk.name]) return SW1_MO[sk.name]; return SKA2.apply(this, arguments); }; }
// 리프 크래시·운석 낙하: 뛰어오르는 동안 공용 공격 그림 대신 대검을 들고 공중제비 돌아 내려찍는 동작(flip)
{ const SMF = skMotion; skMotion = function (sk) { const r = SMF.apply(this, arguments);
    try { if (P && P.cls === 'sword' && P.form === 1 && sk && /^(리프 크래시|운석 낙하)$/.test(sk.name) && A8_MAN.char_sword_1_flip_SE) { P.skA = 'flip'; P.skT = 0; if (!A8.char_sword_1_flip_SE) a8Want('char_sword_1_flip_'); } } catch (_) { }
    return r; }; }

/* 전사 동작 빠르게 (2026-12-18): 스킬 동작 그림을 1.3배 빠르게 넘긴다(대검의 묵직함은 남기고 굼뜨지 않게).
   휠윈드는 몸이 도는 속도를 초당 2.6바퀴 → 3.8바퀴로, 처음 감아 도는 시간도 0.4초 → 0.25초로. */
const SW1_RATE = 1.3;
{ const PR = prSkRate; prSkRate = function () { if (P && P.cls === 'sword' && P.form === 1) return SW1_RATE; return PR.apply(this, arguments); }; }
swSpinAng = function () { const el = time - (P.swSpin0 || time), R = .25, w = TAU * 3.8; return el < R ? w * el * el / (2 * R) : w * (el - R / 2); };

// 2026-12-18 드루이드 앞발 후려치기: 맞은 적을 하얗게 붙잡아 세우지 않음 (대신 확률 기절 · 머리 위 별 표시, 기절한 채로 계속 맞음)
{ const USW = useSkill; useSkill = function (i) { const r = USW.apply(this, arguments);
    try { const sk = P && P.cls === 'mage' && P.form === 1 && curForm().s[i]; if (sk && sk.name === '앞발 후려치기') P.hhEnd = 0; } catch (_) { } return r; }; }

// 2026-12-18 물약: 가방(인벤토리) 창을 연 채로 물약을 쓰면 게임이 멈춰 있어서 0.8초 대기 시간이 줄지 않아, 두 번째부터 안 마셔지던 문제
setInterval(() => { try { if (P && P.potCd > 0 && typeof paused === 'function' && paused()) P.potCd = 0; } catch (_) { } }, 100);
