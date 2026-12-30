
/* ---------- 실사 스킬 효과 (2026-12-18) ----------
   만화 같은 빛무늬 대신 실제 흙먼지·돌가루·불꽃·연기로 그린 효과 11가지.
   여러 스킬이 함께 쓰던 효과를 직업(형태)별로 바꿔 그린다. fx()로 생긴 효과를 그 자리에서 바꾸므로, 다른 효과 함수를 거쳐 만들어진 것도 모두 바뀐다.
   py: 그림 속 땅에 닿는 점의 높이(0 위 ~ 1 아래) — 번개가 내리꽂히는 곳, 대검이 박히는 곳이 대상 발밑에 오게 한다. */
const FX2_MAN = {"ln_real":{"n":12,"fw":340,"fh":134,"ms":45,"add":0,"ax":170.0,"ay":67.0,"oy":0,"py":0.5,"px":0.5},"ln_bolt":{"n":14,"fw":292,"fh":221,"ms":45,"add":0,"ax":146.0,"ay":110.5,"oy":0,"py":0.813,"px":0.444},"rk_kick":{"n":12,"fw":340,"fh":210,"ms":45,"add":0,"ax":170.0,"ay":105.0,"oy":0,"py":0.5,"px":0.5},"rk_ki":{"n":14,"fw":292,"fh":227,"ms":45,"add":0,"ax":146.0,"ay":113.5,"oy":0,"py":0.5,"px":0.5},"dr_claw":{"n":12,"fw":340,"fh":194,"ms":45,"add":0,"ax":170.0,"ay":97.0,"oy":0,"py":0.5,"px":0.5},"dr_rock":{"n":12,"fw":340,"fh":269,"ms":45,"add":0,"ax":170.0,"ay":134.5,"oy":0,"py":0.5,"px":0.5},"mc_drill":{"n":12,"fw":340,"fh":338,"ms":45,"add":0,"ax":170.0,"ay":169.0,"oy":0,"py":0.5,"px":0.5},"mc_rocket":{"n":14,"fw":292,"fh":211,"ms":45,"add":0,"ax":146.0,"ay":105.5,"oy":0,"py":0.5,"px":0.5},"sw_slam":{"n":12,"fw":261,"fh":340,"ms":45,"add":0,"ax":130.5,"ay":170.0,"oy":0,"py":0.801,"px":0.501},"sw_spark":{"n":10,"fw":340,"fh":310,"ms":45,"add":1,"ax":170.0,"ay":155.0,"oy":0,"py":0.5,"px":0.5},"rk_fist":{"n":14,"fw":290,"fh":224,"ms":45,"add":0,"ax":145,"ay":112,"oy":0,"py":0.5,"px":0.5}};
(function () { for (const k in FX2_MAN) { const m = FX2_MAN[k], img = new Image();
  img.onload = () => { ANIM[k] = Object.assign({ img }, m); }; img.src = 'anim/' + k + '.webp'; } })();

// 파이어볼 실사 그림 (2026-12-18)
(function () { const M = { fb_proj: { n: 16, fw: 250, fh: 161, ms: 83, add: 0, bx: 200, by: 91.7 }, fb_boom: { n: 16, fw: 256, fh: 237, ms: 70, add: 0 }, fb_fire: { n: 16, fw: 194, fh: 250, ms: 88, add: 0 } };
  for (const k in M) { const img = new Image(); img.onload = () => { ANIM[k] = Object.assign({ img }, M[k]); }; img.src = 'anim/' + k + '.webp'; } })();
// [새 효과, 'g' = 땅에 붙임 / null = 원래 높이, 크기 배율, 투명도 배율, 방향 유지]
const FX2_REMAP = {
  lance_0: { fx_lightning: ['ln_bolt', 'g', 1.3, 1] },                                   // 번개 투창·용의 창: 실제 낙뢰
  rogue_1: { fx63_4: ['rk_fist', 'g', 2.8, 1.4], fx63_24: ['rk_kick', 'g', 1.3, 1], fx63_34: ['rk_kick', 'g', 1.3, 1],   // 권법가: 흙먼지 충격파, 발차기 흙먼지
             fx63_31: ['rk_ki', 'g', 1.5, 1], fx_explosion: ['rk_ki', 'g', 1.2, 1], fx63_28: ['rk_ki', null, .9, 1], fx_nova: ['rk_ki', 'g', .9, 1] },   // 기공탄·기공 폭발
  mage_1:  { tm_claw: ['dr_claw', 'g', 1.1, .9, 0], fx63_24: ['dr_claw', 'g', 1.1, .9, 0],   // 곰 발톱: 땅이 파이는 발톱 자국
             fx63_33: ['dr_rock', 'g', .6, .95], fx63_3: ['dr_rock', 'g', .6, .95], iq_burst: ['dr_rock', 'g', .55, .95], iq_impact: ['iq_impact', 'g', .6, .85], gn_impact: ['rk_fist', 'g', 1.6, 1] },   // 대지 강타: 갈라지는 땅과 바위
  mech_0:  { mc_spark: ['mc_drill', null, 1.0, 1], mc_blast: ['mc_rocket', 'g', 1.3, 1], fx_explosion: ['mc_rocket', 'g', 1.2, 1] },
  mech_1:  { mc_spark: ['mc_drill', null, 1.0, 1], mc_blast: ['mc_rocket', 'g', 1.3, 1], fx_explosion: ['mc_rocket', 'g', 1.2, 1] },
  sword_1: { fx_dust: ['sw_slam', 'g', .75, .85], fx63_3: ['dr_rock', 'g', .85, .95] },        // 대검 내려찍기: 땅이 쪼개지고 흙기둥
  sword_0: { fx63_24: ['sw_spark', null, .8, 1] },                                          // 견습기사: 칼날 불꽃
};
function fx2Fix(e, m) { const A = ANIM[m[0]]; if (!A) return;
  e.key = m[0]; e.size *= m[2]; e.alpha = Math.min(1, e.alpha * (m[3] || 1)); e.dur = A.n * A.ms / 1000;
  if (m[1] === 'g') e.z = 0; e.z += (A.py - .5) * e.size * A.fh / A.fw;
  if (m[4] === 0) e.flip = rnd() < .5; else { e.rot = 0; e.flip = rnd() < .5; }
  if (FX2_GROUND.has(e.key)) {   // one mark per spot: several effects of one blow landing together leave a single crater, not a pile of them
    for (const o of effects) if (o !== e && o.type === 'anim_g' && o.key === e.key && o.t < .25 && Math.hypot(o.x - e.x, o.y - e.y) < 1.4) { e.type = 'gone'; e.dur = 0; return; }
    e.type = 'anim_g'; } }
// 땅에 생기는 자국(발톱에 파인 흙, 갈라진 땅, 흙먼지 고리)은 바닥과 함께 그려 몬스터·캐릭터 아래에 깔리게 한다
const FX2_GROUND = new Set(['dr_claw', 'dr_rock', 'rk_fist', 'iq_impact']);
{ const G0 = window.smGroundFx; window.smGroundFx = c => { if (G0) try { G0(c); } catch (_) { }
    for (const e of effects) { if (e.type !== 'anim_g') continue; const A = ANIM[e.key]; if (!A) continue;
      let k = e.t / e.dur, fade = 1; if (e.d0) { k = Math.min(e.holdK, e.t / e.d0); fade = e.t < e.dur - .8 ? 1 : Math.max(0, (e.dur - e.t) / .8); }
      const fk = Math.min(A.n - 1, k * A.n), fr = Math.floor(fk), s = e.size / A.fw, x = isoX(e.x, e.y), y = isoY(e.x, e.y) - e.z, w = fr < A.n - 1 ? fk - fr : 0;
      c.save(); c.translate(x, y); if (e.flip) c.scale(-1, 1); if (e.rot) c.rotate(e.rot); if (e.sy) c.scale(1, e.sy);
      c.globalAlpha = e.alpha * fade * (1 - w); c.drawImage(A.img, fr * A.fw, 0, A.fw, A.fh, -A.fw * s / 2, -A.fh * s / 2, A.fw * s, A.fh * s);
      if (w > .02) { c.globalAlpha = e.alpha * fade * w; c.drawImage(A.img, (fr + 1) * A.fw, 0, A.fw, A.fh, -A.fw * s / 2, -A.fh * s / 2, A.fw * s, A.fh * s); }
      c.restore(); } }; }
{ const F2 = fx; fx = function (key, x, y, o) {
    const n0 = effects.length, r = F2.apply(this, arguments);
    try { const fm = P && FX2_REMAP[P.cls + '_' + P.form];
      if (fm) for (let i = n0; i < effects.length; i++) { const e = effects[i]; if (e.type === 'anim' && fm[e.key]) fx2Fix(e, fm[e.key]); } } catch (_) { }
    return r; }; }

// 창 찌르기의 맞는 자국: 대상을 꿰뚫고 앞으로 뿜어져 나가는 흙먼지·공기의 원뿔
{ const CF = cutFx; cutFx = function (t, cut, rgb) {
    if (!P || !ANIM.ln_real && cut === 'thrust' || cut !== 'thrust' && cut !== 'diag') return CF.apply(this, arguments);
    if (cut === 'diag') { const r0 = CF.apply(this, arguments);   // 견습기사 베기: 칼날이 닿는 곳에 쇠 불꽃
      try { if (ANIM.sw_spark) fx('sw_spark', t.x, t.y, { quiet: true, silent: true, z: (t.def && t.def.h || 40) * .5, cap: 6, size: 70, alpha: .9 }); } catch (_) { } return r0; }
    const fdx = P.fdx || 1, fdy = P.fdy || 0, z = (t.def && t.def.h || 40) * .5, r = Math.atan2((fdx + fdy) * .5, fdx - fdy);
    try { fx('ln_real', t.x + fdx * .25, t.y + fdy * .25, { quiet: true, silent: true, z, cap: 10, size: 230, rot: r, alpha: 1 }); } catch (_) { }
    stopFrame(.045); t.flash = Math.min(t.flash || 0, .05); }; }

// 빛의 창 찌르기(래피드 스팅·피어스 스러스트·발키리 랜스…): 선으로 그린 금빛 창 대신 창끝에서 뿜어져 나가는 흙먼지·공기의 원뿔
{ const LL2 = lfxLance; lfxLance = function (o) { o = Object.assign({}, o); o.fdur = o.kind === 'valk' ? .6 : .5; o.dur = Math.max(o.dur || .26, o.fdur); return LL2.call(this, o); }; }
{ const DL2 = drawLThrust; drawLThrust = function (c, e) {
    const A = ANIM.ln_real; if (!A || !A.img || !A.img.naturalWidth) return DL2.apply(this, arguments);
    if (e.t < 0) return;
    const p = Math.min(1, e.t / (e.fdur || e.dur)), fk = Math.min(A.n - 1, p * A.n), fr = Math.floor(fk), w = fr < A.n - 1 ? fk - fr : 0;
    const [x0, y0, ang, SL] = lfxSeg(e), big = e.kind === 'valk';
    const L = Math.min(SL * (big ? 1.2 : 1.1), big ? 360 : 260), H = L * A.fh / A.fw * (big ? 1.5 : e.kind === 'pierce' ? 1.25 : 1.05);
    c.save(); c.translate(x0, y0); c.rotate(ang);
    const draw = (f, al, sc) => { c.globalAlpha = al; c.drawImage(A.img, f * A.fw, 0, A.fw, A.fh, -L * .03, -H * sc / 2, L * sc, H * sc); };
    draw(fr, 1 - w, 1); if (w > .02) draw(fr + 1, w, 1);
    if (big) draw(Math.max(0, fr - 2), .45, 1.25);   // 발키리 랜스: 한 겹 더 크게 번지는 먼지
    c.restore(); }; }
// 피어스 스러스트·발키리 랜스: 처음 0.1초 동안 보이던 하얀 선(빛줄기)을 바로 감춘다 — 먼지 원뿔만 남게
{ const US2 = useSkill; useSkill = function (i) {
    try { const sk = P && P.cls === 'lance' && curForm().s[i];
      if (sk && !sk._fx2 && /^(피어스 스러스트|발키리 랜스)$/.test(sk.name)) { const f0 = sk.fn; sk.fn = function () { FX2_BEAM_N = 40; return f0.apply(this, arguments); }; sk._fx2 = 1; } } catch (_) { }
    return US2.apply(this, arguments); }; }
let FX2_BEAM_N = 0;
{ const DT = drawTopFx; drawTopFx = function (c) {   // the white beam those two skills push 0.1s later
    if (FX2_BEAM_N > 0 && FX2_BEAM_N--) for (const e of SKFX) if (e.k === 'beam' && !e.mk && e.t < .2) e.hide = 1;
    return DT.apply(this, arguments); }; }

/* 스킬 효과가 캐릭터를 가리지 않게 (2026-12-18): 효과를 다 그린 뒤 내 캐릭터 그림만 한 번 더 맨 위에 그린다.
   (그림자·오라·버프 표시는 다시 그리지 않는다. 투명해진 상태 — 은신·사라짐 — 는 그 투명도를 그대로 따른다) */
let FX2_PL = null, FX2_IN = 0;
{ const DPA = drawPlayerAt; drawPlayerAt = function (c) {
    if (FX2_IN === 1) FX2_PL = { a: [...arguments], skt: CUR_SKT, ska: CUR_SKA, look: CUR_LOOK, al: c.globalAlpha };
    return DPA.apply(this, arguments); }; }
{ const DP2 = drawPlayer; drawPlayer = function (c) { FX2_IN = 1; FX2_PL = null; try { return DP2.apply(this, arguments); } finally { FX2_IN = 0; } }; }
{ const DT2 = drawStoryMarks; drawStoryMarks = function (c) {   // runs right after every effect has been drawn
    const r = DT2.apply(this, arguments);
    const L = FX2_PL; FX2_PL = null;
    if (L && P && P.alive && L.al > .05) { const s0 = shadow, k0 = [CUR_SKT, CUR_SKA, CUR_LOOK];
      shadow = () => { }; CUR_SKT = L.skt; CUR_SKA = L.ska; CUR_LOOK = L.look; FX2_IN = 2;
      try { c.save(); c.globalAlpha = L.al; c.globalCompositeOperation = 'source-over'; drawPlayerAt.apply(this, [c, ...L.a.slice(1)]); }
      catch (_) { } finally { c.restore(); shadow = s0; [CUR_SKT, CUR_SKA, CUR_LOOK] = k0; FX2_IN = 0; } }
    return r; }; }

/* 땅 갈라짐 (2026-12-18): 타이탄 브레이커·어스 브레이커의 지그재그 선을 실제로 쪼개진 땅으로 — 칼이 닿은 곳에서 앞으로 뻗어 나가며
   벌어지는 깊은 틈(안은 어둡고 들린 가장자리는 밝게), 곁가지 금, 틈을 따라 들려 올라간 흙판, 튀는 흙덩이. 바닥과 함께 그려 캐릭터 아래에 깔리고 잠시 남았다가 사라진다. */
const FX2_SCAR = 2.6;
function fx2CrackBuild(e) {
  const L = e.len || 6, dx = e.dx, dy = e.dy, nx = -dy, ny = dx, S = Math.max(8, Math.round(L * 2.2)), main = [];
  let lat = 0; const w0 = 13 + rnd() * 3;
  for (let s = 0; s <= S; s++) { const al = L * s / S; lat += (rnd() - .5) * .28; lat *= .8;
    const w = w0 * (s === 0 ? .55 : Math.pow(1 - s / S, .6) * (.75 + rnd() * .45));   // widest just past the blade, thinning to a hairline
    main.push([dx * al + nx * lat, dy * al + ny * lat, w, al]); }
  const R = [main], slabs = [];
  for (let s = 2; s < S - 1; s++) if (rnd() < .38) { const [x0, y0, w, al] = main[s], sg = rnd() < .5 ? -1 : 1, an = Math.atan2(dy, dx) + sg * (.6 + rnd() * .6), bl = .5 + rnd() * 1.1, n = 4, br = [];
    for (let k = 0; k <= n; k++) br.push([x0 + Math.cos(an) * bl * k / n + (rnd() - .5) * .08, y0 + Math.sin(an) * bl * k / n + (rnd() - .5) * .08, w * .45 * (1 - k / n), al + bl * k / n * .3]);
    R.push(br); }
  for (let s = 1; s < S; s++) if (rnd() < .55) { const [x, y, w, al] = main[s], sg = rnd() < .5 ? -1 : 1, off = .25 + rnd() * .3;
    slabs.push({ x: x + nx * off * sg, y: y + ny * off * sg, s: 7 + rnd() * 9 * (1 - s / S * .5), rot: rnd() * TAU, z: 2 + rnd() * 6, al }); }
  e.cr = { R, slabs, L };
  for (let s = 1; s < S; s += 2) { const [x, y, , al] = main[s]; later(al / L * .28, () => { for (let q = 0; q < 4; q++) { const an = rnd() * TAU, sp = 1 + rnd() * 2.5;
      particle({ x: e.x + x, y: e.y + y, z: 3, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 70 + rnd() * 130, grav: 320, life: .6 + rnd() * .5, size: 2 + rnd() * 3, color: rnd() < .5 ? '#5a4330' : '#7b6044' }); }
      if (rnd() < .6) mgPuff({ x: e.x + x, y: e.y + y, z: 4, vx: 0, vy: 0, vz: 6, life: .9, size: 14, grow: 2.2, col: '150,128,100', a: .35 }); }); }
}
function fx2CrackDraw(c, e) {
  const C = e.cr; if (!C) return; const reach = Math.min(1, e.t / .28) * C.L, ha = e.t < FX2_SCAR - .7 ? 1 : Math.max(0, (FX2_SCAR - e.t) / .7);
  const X = (u, v) => isoX(e.x + u, e.y + v), Y = (u, v) => isoY(e.x + u, e.y + v);
  c.save(); c.globalAlpha = ha;
  for (const pts of C.R) { const vis = pts.filter(p => p[3] <= reach); if (vis.length < 2) continue;
    const sp = vis.map(([u, v, w, al]) => [X(u, v), Y(u, v), w * Math.min(1, (reach - al) / .8 + .25)]), Lf = [], Rt = [];
    for (let i = 0; i < sp.length; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)]; let ux = b[0] - a[0], uy = b[1] - a[1]; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
      const w = sp[i][2]; Lf.push([sp[i][0] - uy * w * .5, sp[i][1] + ux * w * .5 * .6]); Rt.push([sp[i][0] + uy * w * .5, sp[i][1] - ux * w * .5 * .6]); }
    const poly = () => { c.beginPath(); c.moveTo(Lf[0][0], Lf[0][1]); for (const p of Lf) c.lineTo(p[0], p[1]); for (let i = Rt.length - 1; i >= 0; i--) c.lineTo(Rt[i][0], Rt[i][1]); c.closePath(); };
    c.fillStyle = 'rgba(40,27,15,.45)'; c.save(); c.translate(0, 2); poly(); c.fill(); c.restore();   // the shadowed wall of the gap
    c.fillStyle = 'rgba(12,8,5,.95)'; poly(); c.fill();
    c.strokeStyle = 'rgba(28,18,10,.7)'; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(196,166,124,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(Lf[0][0], Lf[0][1] - 1); for (const p of Lf) c.lineTo(p[0], p[1] - 1); c.stroke(); }   // the raised, lit lip
  for (const s of C.slabs) { if (s.al > reach) continue; const k = Math.min(1, (reach - s.al) / .6), x = X(s.x, s.y), y = Y(s.x, s.y) - s.z * k * (1 - Math.max(0, e.t - .9) / 1.5), w = s.s, h = s.s * .55;
    c.save(); c.translate(x, y); c.rotate(s.rot * .25);
    c.fillStyle = 'rgba(30,20,12,.9)'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(w * .45, -h * .1); c.lineTo(w * .5, h * .55); c.lineTo(-w * .45, h * .6); c.closePath(); c.fill();
    c.fillStyle = 'rgba(112,88,60,.95)'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(-w * .1, -h * .55); c.lineTo(w * .5, -h * .45); c.lineTo(w * .45, -h * .1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(205,180,140,.5)'; c.lineWidth = 1; c.stroke(); c.restore(); }
  c.restore();
}
{ const G1 = window.smGroundFx; window.smGroundFx = c => { if (G1) try { G1(c); } catch (_) { }
    for (const e of effects) if (e.type === 'crack') { e.type = 'gone'; e.dur = 0; try { fx2Rupture(e); } catch (_) { } } }; }   // the old zigzag line is never drawn

/* 땅 갈라짐 v2 (2026-12-18): 선으로 그린 틈 대신, 실사 흙·바위 그림(갈라져 들린 땅)이 칼끝에서부터 줄지어 차례로 터져 나간다.
   한 칸 남짓 간격으로 깨진 땅 조각이 생기고(바닥에 깔림), 흙덩이·돌조각이 튀고, 깨진 자리는 잠시 남았다가 서서히 사라진다. */
function fx2Rupture(e) {
  const L = e.len || 6, dx = e.dx, dy = e.dy, nx = -dy, ny = dx, A = ANIM.dr_rock; if (!A) return;
  for (let s = .8, i = 0; s <= L; s += .78, i++) { const j = (rnd() - .5) * .22, x = e.x + dx * s + nx * j, y = e.y + dy * s + ny * j, k = s / L;
    later(s * .032, () => { if (blockedAt(x, y)) return;
      effects.push({ type: 'anim_g', key: 'dr_rock', x, y, z: 0, t: 0, dur: 2.4 - k * .5, d0: A.n * A.ms / 1000, holdK: .5, size: 118 * (1 - k * .3), sy: .9, flip: rnd() < .5, rot: (rnd() - .5) * .3, alpha: .95 });
      for (let q = 0; q < 5; q++) { const an = rnd() * TAU, sp = 1 + rnd() * 2.6;
        particle({ x, y, z: 3, vx: Math.cos(an) * sp + dx * 1.2, vy: Math.sin(an) * sp + dy * 1.2, vz: 90 + rnd() * 150, grav: 340, life: .6 + rnd() * .5, size: 2 + rnd() * 3.2, color: rnd() < .5 ? '#5a4330' : '#77624a' }); }
      if (i % 2 === 0) shake(2); }); }
}

/* 2026-12-18 최적화: 화면 밖에 있는 나무·소품 그림은 그리지 않는다 (흔들리는 나무는 8조각으로 그려서 화면 밖에서도 그림 호출이 많았음).
   화면 안의 그림은 그대로라 화질 변화 없음 */
{ const DS = drawSpr; drawSpr = function (c, k, x, y, o) {
    try { const S = SPR[k]; if (S && c === ctx && !(o && o.rot)) { const t = c.getTransform(), sc = (o && o.scale) || 1, w = S.w * sc * Math.abs((o && o.sx) || 1), h = S.h * sc * Math.abs((o && o.sy) || 1);
        const X = t.a * x + t.c * y + t.e, Y = t.b * x + t.d * y + t.f, oy = ((o && o.oy) || 0) * Math.abs(t.d), ox = ((o && o.ox) || 0) * Math.abs(t.a), sw = w * Math.abs(t.a) * .5 + Math.abs(ox) + 24, sh = h * Math.abs(t.d);
        if (X + sw < 0 || X - sw > c.canvas.width || Y + oy + 24 < 0 || Y + oy - sh - 24 > c.canvas.height) return true; } } catch (_) { }
    return DS.apply(this, arguments); }; }

/* 2026-12-18 모든 직업: 지금 직업·형태의 동작 그림을 미리 전부 불러옴. 처음 쓰는 방향의 스킬 동작이 아직 안 불러와져서
   서 있는 모습으로 나오던 문제 (레인저 스킬 동작이 안 나옴) */
const A8_MOB = () => { try { return A8_PAR() < 10; } catch (_) { return false; } };
setInterval(() => { try { if (P && P.cls && started && !A8_MOB()) { a8Want('char_' + P.cls + '_' + (P.form || 0) + '_'); } } catch (_) { } }, 600);   // 컴퓨터: 지금 직업 동작 전부 먼저

/* 휴대폰 메모리: 레인저는 동작 그림이 152장(풀어 놓으면 약 450MB)이라 휴대폰 웹뷰가 다 올리지 못하고, 늦게 불러온 그림(데스 플립 등)은
   읽기에 실패한 채 영영 안 나올 수 있었다. 휴대폰에서는 한동안 안 쓴 동작 그림을 내려놓고, 쓸 때 다시 불러온다.
   실패했던 그림도 다시 쓸 때 재시도. (화질은 그대로) */
const A8_USE = {};
{ const DA = drawA8; drawA8 = function (c, base, act) { A8_USE[base + '_' + act] = time; const r = DA.apply(this, arguments);
    if (!r && A8_MOB()) { const pre = base + '_' + act + '_'; for (const k of ['SE', 'S', 'E', 'NE', 'N', 'SW', 'W', 'NW']) { const kk = pre + k; if (A8_ST[kk] === 3 && A8_MAN[kk]) { A8_ST[kk] = 0; A8_TRY[kk] = 0; a8Unwant(kk); if (!A8_LAZY.includes(kk)) A8_LAZY.push(kk); } } a8Want(pre); }
    return r; }; }
// 휴대폰: 직업을 고르면 두 형태의 동작 그림을 전부(레인저는 약 640MB) 한꺼번에 올리던 것을, 서기·걷기만 먼저 올리고 나머지는 쓸 때 불러오게
{ const AW = a8Want; a8Want = function (pre) {
    if (A8_MOB() && /^char_[a-z]+_(\d_)?$/.test(pre)) { const ks = [...A8_LAZY, ...A8_Q].filter(k => k.startsWith(pre) && /_(idle|walk|move|atk|atk2)_[A-Z]+$/.test(k)); for (const k of ks) AW(k); return; }
    return AW.apply(this, arguments); }; }
function a8Unwant(k) { for (const p of [...A8_WANT]) if (k.startsWith(p)) A8_WANT.delete(p); }
// 휴대폰: 플레이어 스킬 동작 그림은 처음부터 한꺼번에 올리지 않고, 그 스킬을 처음 쓸 때 그 동작만 불러온다 (안 쓰는 동작이 메모리를 차지하지 않게)
setInterval(() => { try { if (!A8_MOB()) return; for (let i = A8_Q.length - 1; i >= 0; i--) { const k = A8_Q[i];
      if (/^char_[a-z]+_\d_/.test(k) && !/_(idle|walk|move|atk|atk2)_[A-Z]+$/.test(k) && !A8_ST[k] && !A8_PRI.has(k)) { A8_Q.splice(i, 1); if (!A8_LAZY.includes(k)) A8_LAZY.push(k); } } } catch (_) { } }, 300);

// 안전장치: 플레이어 위치가 숫자가 아니게 되면(드물게 계산이 꼬일 때) 마지막 정상 위치로 되돌림
{ const R1 = render; render = function () { try { if (P) { if (!isFinite(P.x) || !isFinite(P.y)) { if (P.lgx != null) { P.x = P.lgx; P.y = P.lgy; } } else { P.lgx = P.x; P.lgy = P.y; } } } catch (_) { } return R1.apply(this, arguments); }; }

/* ===== 2026-12-18 레인저 개선 =====
   ① 세트 효과로 '주력 스킬'이 기본 공격처럼 나갈 때 총알만 나가고 동작이 없던 것 → 그 스킬 동작도 함께 재생
   ② 데스 플립: 돌기 전에 앞쪽 적들에게 연사 → 공중에서 도는 동안 사방으로 난사
   ③ 회피 사격 · 연막 돌진: 총알을 더 촘촘하고 여러 방향으로 */
// 몸이 도는 동안 총구는 그림을 따라 사방(때로는 하늘·땅)을 향해서 총알이 엉뚱한 쪽으로 나가거나 땅에 박혔다 →
// 총구 위치에서 나가되, 방향은 주변 적들을 번갈아 겨눔 (적이 없을 때만 총구 방향)
let RG_SPR_I = 0;
function rgSpray(act, fr, side, mult, spreads) { const e = rgMe(), M = rgMuz(e, act, fr, side); if (!M) return;
  const foes = monsters.filter(m => m.alive && !m.ally && dxy(P.x, P.y, m.x, m.y) < 7.5).sort((a, b) => dxy(P.x, P.y, a.x, a.y) - dxy(P.x, P.y, b.x, b.y)).slice(0, 6);
  const T = foes.length ? foes[(RG_SPR_I++) % foes.length] : null; let ax = M.gx, ay = M.gy;
  if (T) { const dx = T.x - M.x, dy = T.y - M.y, l = Math.hypot(dx, dy) || 1; ax = dx / l; ay = dy / l; } else if (M.h < .4) { ax = P.fdx; ay = P.fdy; }
  if (M.h >= .4) rgFire(e, act, fr, side, mult, T ? { tgt: T, noProj: 1 } : { noProj: 1 }); else { rgShot(M.x, M.y, ax, ay, mult, { z: M.z }); sfx('shoot'); }
  const N = RG_N + ((P && P.proj) || 0);   // 한 번에 나가는 총알 수: 기본 2발 + 스킬 레벨 구간(+0~3) + 발사체 접두사
  for (let k = 1; k < N; k++) { const an = (k % 2 ? 1 : -1) * .24 * Math.ceil(k / 2), [dx, dy] = RGR.rot(ax, ay, an); rgShot(M.x, M.y, dx, dy, mult, { z: M.z }); } }
let RG_N = 2, RG_TIER = 0;
function rgTierOf(name) { const F = curForm(), i = F.s.findIndex(q => q && q.name === name); const raw = i >= 0 ? skLvRaw(P.form, i) + ((P && P.skAll) || 0) : 1; return Math.min(5, Math.floor(raw / 10)); }
function rgRing(n, mult, z, off = 0) { for (let i = 0; i < n; i++) { const an = off + i / n * TAU; rgShot(P.x, P.y, Math.cos(an), Math.sin(an), mult, { z }); } }
function rgUpgrade(name) {
  RG_TIER = rgTierOf(name); RG_N = 2 + RG_TIER;
  if (name === '회피 사격') rgPlan('dodge', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(f => [f, () => rgSpray('dodge', f, f % 2 ? 'L' : 'R', .3, [])]));
  else if (name === '연막 돌진') { const a = { dx: P.fdx, dy: P.fdy };
    rgPlan('dash', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map(f => [f, () => rgSpray('dash', f, f % 2 ? 'L' : 'R', .27, [])])
      .concat([[12, () => rgRing(6 + 3 * RG_TIER, .35, 40)], [28, () => { const px = P.fdx, py = P.fdy; P.fdx = -a.dx; P.fdy = -a.dy; rgCone(2.4, .9, 2.2, { knock: 5 }); P.fdx = px; P.fdy = py; rgBlow(P.x - a.dx * .8, P.y - a.dy * .8, 26, rang(-a.dx, -a.dy), true); sfx('hit'); }]])); }
  else if (name === '데스 플립') {
    rgPlan('flip', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(f => [f, () => rgSpray('flip', f, f % 2 ? 'L' : 'R', .38, [])])
      .concat([[6, () => rgRing(6 + 3 * RG_TIER, .35, 70)], [10, () => rgRing(6 + 3 * RG_TIER, .35, 80, .26)], [14, () => rgRing(6 + 3 * RG_TIER, .35, 70, .13)],
               [18, () => { aoe(P.x, P.y, 2.2, P.power * 1.6, { knock: 4, color: '#e8d8b0' }); rgDust(P.x, P.y, 1, 10); shake(4); sfx('boom'); }],
               [24, () => { rgGun(rgMe(), 'flip', 24, 'R', 3, { pierce: 1, spd: 34, life: .32, big: 1 }); shake(3); }]]));
    // 돌기 전 0.45초: 점프 준비 자세가 아니라 '서서 쏘는 자세(atk)'로 앞쪽 적들에게 양손 연사 → 그다음 뛰어올라 공중제비
    const tok = P.rgFlipTok = {}, ka = 'char_gun_0_atk_SE', da = skDur(ka) || .33; let t = 0, shot = 0;
    P.invulT = Math.max(P.invulT || 0, time + 1.75); P.skA = 'atk'; P.skT = 0; a8Want('char_gun_0_atk_');
    pfx({ x: P.x, y: P.y, dur: .7, upd: (q, dt) => { if (P.rgFlipTok !== tok || !P.alive) return true; t += dt;
        if (t < .45) { if (P.skA !== 'atk') return true; if (P.skT >= da * .95) P.skT = 0;
          while (shot < 7 && t >= shot * .065) { const side = shot % 2 ? 'L' : 'R', T = nearestMon(P.x + P.fdx * 3, P.y + P.fdy * 3, 6), fr = rgFr('atk', P.skT);
            rgGun(rgMe(), 'atk', fr, side, .5, T ? { tgt: T, turn: 40 } : {}); shot++; }
          return false; }
        P.skA = 'flip'; P.skT = 0; for (const ev of (P.rgP.flip || { ev: [] }).ev) ev.done = 0; return true; } }); }
}
{ const USR = useSkill; useSkill = function (i) { const sk = P && P.cls === 'gun' && P.form === 0 && curForm().s[i], a0 = P && P.skA, t0 = P && P.skT; const r = USR.apply(this, arguments);
    try { if (sk && /^(회피 사격|연막 돌진|데스 플립)$/.test(sk.name) && P.rgP && (P.skA !== a0 || (P.skT ?? 99) < (t0 ?? 99))) rgUpgrade(sk.name); } catch (_) { } return r; }; }
{ const BA = basicAttack; basicAttack = function (t) { const gun = P && P.cls === 'gun', ms = gun ? mainSkillIdx() : -1, sk = ms >= 0 ? curForm().s[ms] : null; const r = BA.apply(this, arguments);
    try { if (sk && !sk.tog && t && P.alive && (P.skT ?? 99) >= 99) { const cd = sk.cd; sk.cd = Math.max(cd || 0, 3); try { skMotion(sk); } finally { sk.cd = cd; } if (P.form === 0) rgUpgrade(sk.name); } } catch (_) { } return r; }; }

// '발사체·투척 수' 접두사가 레인저 스킬에도: 스킬 총알 한 발마다 옆으로 갈래 총알이 수치만큼 더 나감 (기본 공격은 제외), 사방 난사는 고리당 +3발씩
{ const RFI = rgFire; rgFire = function (e, act, fr, side, mult, o = {}) { const r = RFI.apply(this, arguments);
    try { const n = (P && P.cls === 'gun' && e === RGE && !o.basic && !o.only && !o.noProj && P.proj) || 0; if (n > 0) { const M = rgMuz(e, act, fr, side); if (M) for (let k = 1; k <= n; k++) { const an = (k % 2 ? 1 : -1) * .13 * Math.ceil(k / 2), [dx, dy] = RGR.rot(M.gx, M.gy, an); rgShot(M.x, M.y, dx, dy, mult * .8, { z: M.z, pierce: o.pierce }); } } } catch (_) { }
    return r; }; }
{ const RR = rgRing; rgRing = function (n, mult, z, off) { return RR.call(this, n + 3 * ((P && P.proj) || 0), mult, z, off); }; }

/* ===== 2026-12-18 투사체 두 갈래 강화 =====
   · 발사체 수(proj, 기존 '발사체·투척 수'): 한 번에 나가는 총알·화살·투척물 수가 늘어남(갈래)
   · 투사체 연사(rep, 새 접두사): 같은 기술의 투사체가 0.11초 간격으로 한 번 더(수치만큼) 연달아 나감. 연사분은 75% 피해
   모든 직업의 플레이어 기술 투사체에 적용 (기본 공격 제외) */
setTimeout(() => {
  Object.assign(PFX, { rep: { n: ['연발의', '속사의', '난사의', '폭주의', '광란의'], v: [1, 1, 1, 2], pk: 'rep', pv: [2, 3], int: 1 } });
  for (const n of PFX.rep.n) ALL_PFX.add(n);
  Object.assign(STAT_LABEL, { proj: '발사체 수', rep: '투사체 연사' });
  if (!STAT_ORDER.includes('rep')) STAT_ORDER.unshift('rep');
  for (const sl of ['weapon', 'offhand', 'hands']) if (PFX_POOL[sl] && !PFX_POOL[sl].includes('rep')) PFX_POOL[sl].push('rep');
  { const rp = rollPrefixes; rollPrefixes = function (slot, ilvl, rar) { const pool = PFX_POOL[slot] || PFX_POOL.trinket, keep = pool.slice();
      if (rar < 1) for (let q = pool.length - 1; q >= 0; q--) if (pool[q] === 'rep') pool.splice(q, 1);
      try { return rp.apply(this, arguments); } finally { pool.length = 0; pool.push(...keep); } }; }
  { const rc = recalc; recalc = function () { rc.apply(this, arguments); if (!P) return; const G = gearSum(); P.rep = Math.min(3, Math.round(G.rep || 0)); }; }
}, 0);
let LAST_SK_T = -9, LAST_BA_T = -9;
{ const BA2 = basicAttack; basicAttack = function () { try { LAST_BA_T = time; } catch (_) { } return BA2.apply(this, arguments); }; }
let SK_IN = 0;
const inSkill = () => SK_IN > 0 || time - LAST_SK_T < 2.5 && !(time - LAST_BA_T < .6 && LAST_BA_T > LAST_SK_T) && !BASIC;
// 연사(투사체 연사): 매지션 마법은 기술째로 다시 시전, 다른 직업은 화살·탄·투척물 단위로 다시 발사. 던지고 쏘는 기술을 0.16초 간격으로 수치만큼 한 번 더 시전 (연사분 75% 피해, 정신력·재사용 없음, 가까운 적을 다시 조준)
const REP_SK = new Set(['실드 부메랑', '소닉 블레이드', '블레이드 웨이브', '번개 투창', '삼연 창파',
  '퀵 샷', '차지 샷', '멀티 샷', '더블 샷', '바인딩 샷', '폭발 화살', '팬 애로우', '빙결 화살', '번개 화살', '피어싱 샷',
  '대거 스로우', '팬 오브 나이브즈', '연속 투척', '스플레쉬 나이프', '기공탄', '기공파', '기공 유도탄', '망치 던지기',
  '파이어볼', '아이스 랜스', '아이스볼', '라이트닝 볼트', '볼 라이트닝', '아케인 미사일',
  '로켓 암', '플라즈마 캐논 암', '손목 슈터', '미사일 흉갑', '레이저 아이', '리펄서 샷', '윙 레이저', '클러스터 봄', '숄더 캐논',
  '벅샷', '더블 배럴', '슬러그 블래스트', '프로스트 셸', '썬더 셸', '폭렬 슬러그', '그레네이드', '클러스터 밤', '점착 폭약',
  '얼음 화살', '바람 칼날']);
let REP_ON = 0;
{ const US = useSkill; useSkill = function (i) {
    const f0 = P && P.form, sk = P && curForm().s[i], cd0 = P && P.skillCd ? P.skillCd[i] : 9, mp0 = P ? P.mp : 0;
    let r; SK_IN++; try { r = US.apply(this, arguments); } finally { SK_IN--; }
    try { if (!sk) return r; const cast = (P.skillCd[i] || 0) > (cd0 || 0) + .01 || P.mp < mp0 - .01; if (cast) LAST_SK_T = time;
      if (cast && !sk.tog && P.rep > 0 && REP_SK.has(sk.name) && P.cls === 'mage' && f0 === 0) { const lv = skLv(f0, i);
        for (let k = 1; k <= P.rep; k++) later(.16 * k, () => { if (!P.alive || P.form !== f0) return; const a = aimPoint(sk.rng || 5, true);
          SKM = skMul(lv) * (1 + (P.skillP || 0)) * routeMul(f0, i) * (sk.bal || 1) * .75; FXC = 1; HOLY = holyNow(); REP_ON = 1; LAST_SK_T = time;
          try { sk.fn(a, lv); } catch (_) { } finally { SKM = 1; FXC = 0; HOLY = 0; REP_ON = 0; } }); } } catch (_) { }
    return r; }; }
// 발사체 수 · 연사 — 투사체가 생기는 순간(projs에 들어갈 때) 처리하므로 직업·기술마다 쏘는 방식이 달라도 똑같이 적용됨
let DIRS_T = -1;
{ const D0 = dirs; dirs = function (a, n, spread) { DIRS_T = time; return D0.call(this, a, n + (inSkill() ? SK_PT : 0), spread); }; }
const PF_N = {};
function pfOk(key) { if (!P || !(PJN() > 0) || DIRS_T === time || !inSkill()) return false; const c = PF_N[key] || (PF_N[key] = { t: -1, n: 0 }); if (c.t !== time) { c.t = time; c.n = 0; } return ++c.n <= 2; }
const rot = (dx, dy, k) => { const an = (k % 2 ? 1 : -1) * .16 * Math.ceil(k / 2), c = Math.cos(an), s = Math.sin(an); return [dx * c - dy * s, dx * s + dy * c]; };
function pjClone(q, ex) { const c = Object.assign({}, q, ex); for (const k in c) if (c[k] instanceof Set) c[k] = new Set(); else if (Array.isArray(c[k]) && k === 'trail') c[k] = []; return c; }
const PJ_N = { t: -1, n: 0, f: 0 };
const ARR_PUSH = Array.prototype.push; let PJ_CNT = 0;   // 점검용: 플레이어 투사체가 몇 발 생겼는지
function pjPush(...arr) { const r = ARR_PUSH.apply(this, arr); for (const q of arr) if (q && !q.hostile) PJ_CNT++;
  try { if (!P || !(PJN() > 0 || P.rep > 0)) return r;
    for (const q of arr) { if (!q || q.hostile || q.basic || q.__pj) continue; const mk = q.ally && P.cls === 'mech'; if (!mk && (!inSkill() || Math.hypot(q.x - P.x, q.y - P.y) > 1.4)) continue;
      if (PJ_N.t !== time) { PJ_N.t = time; PJ_N.n = 0; } PJ_N.n++;
      const md = (q.dmg || 0) * .7;
      // 발사체 수: 한 번에 나가는 갈래 (갈래 계산을 이미 거친 기술은 제외, 한 프레임 처음 2발까지만)
      if (PJN() > 0 && DIRS_T !== time && PJ_N.n <= 2 && !(P.cls === 'gun' && P.form === 0)) for (let k = 1; k <= PJN(); k++) {
        if (q.target && q.homing) { const others = monsters.filter(m => m.alive && m !== q.target && dist(m, q.target) < 6).sort((a, b) => dist(a, q.target) - dist(b, q.target)); const t = others[k - 1] || q.target; ARR_PUSH.call(this, pjClone(q, { target: t, dmg: md, __pj: 1 })); PJ_CNT++; }
        else if (q.vx || q.vy) { const [vx, vy] = rot(q.vx, q.vy, k); ARR_PUSH.call(this, pjClone(q, { vx, vy, dmg: md, __pj: 1, ...(q.dx != null ? { dx: rot(q.dx, q.dy, k)[0], dy: rot(q.dx, q.dy, k)[1] } : {}) })); PJ_CNT++; } }
      // 연사: 같은 발을 0.1초 간격으로 다시 (플레이어가 움직였으면 따라 옮김), 한 프레임 12발까지
      if (P.rep > 0 && PJ_N.n <= 12) { const px = mk ? 0 : P.x, py = mk ? 0 : P.y, snap = pjClone(q, {}), fr = PJ_N.n <= 2 && PJN() > 0 && DIRS_T !== time && !(P.cls === 'gun' && P.form === 0);
        for (let k = 1; k <= P.rep; k++) later(.1 * k, () => { if (!P.alive) return; const ox = mk ? 0 : P.x - px, oy = mk ? 0 : P.y - py;
          const c = pjClone(snap, { x: snap.x + ox, y: snap.y + oy, dmg: (snap.dmg || 0) * .75, __pj: 1 }); if (c.ox != null) { c.ox = c.x; c.oy = c.y; }
          if (c.target && !c.target.alive) { const t = nearestMon(c.x, c.y, 8); if (!t) return; c.target = t; }
          const list = [c]; if (fr) for (let j = 1; j <= PJN(); j++) { if (c.vx || c.vy) { const [vx, vy] = rot(c.vx, c.vy, j); list.push(pjClone(c, { vx, vy, dmg: c.dmg * .7 })); } }
          ARR_PUSH.apply(projs, list); PJ_CNT += list.length; }); } } } catch (_) { }
  return r; }
{ const R3 = render; render = function () { try { if (projs.push !== pjPush) projs.push = pjPush; } catch (_) { } return R3.apply(this, arguments); }; }
{ const MP = mgProj; mgProj = function (o) { const r = MP.apply(this, arguments);
    if (o && o.dx != null && !o.__pf && pfOk('mg')) for (let k = 1; k <= PJN(); k++) { const [a, b] = rot(o.dx, o.dy, k); MP.call(this, Object.assign({}, o, { dx: a, dy: b, __pf: 1, trail: [], hit: new Set() })); }
    return r; }; }


/* ===== 2026-12-18 메카닉 · 아이언봇 · 합체 로봇 투사체에도 발사체 수 · 연사 =====
   설치 기체·합체 로봇의 유도탄/미사일(MKM2), 아이언봇의 손바닥 탄·날개 배기 레이저·어깨 포탄·클러스터 봄(IB.shots) */
const MKC = { t: -1, n: 0 };
function mkCnt() { if (MKC.t !== time) { MKC.t = time; MKC.n = 0; } return ++MKC.n; }
function mkOther(t, k, x, y) { const c = t && t.alive ? t : nearestMon(x, y, 8); if (!c) return null;
  const o = monsters.filter(m => m.alive && m !== c && !(m.def && m.def.npc) && dist(m, c) < 6).sort((a, b) => dist(a, c) - dist(b, c)); return o[k - 1] || c; }
{ const push0 = Array.prototype.push;
  MKM2.push = function (...arr) { const r = push0.apply(this, arr);
    try { if (!P || P.cls !== 'mech' || !(PJN() > 0 || P.rep > 0)) return r;
      for (const q of arr) { if (!q || q.__pj) continue; const n = mkCnt(), snap = Object.assign({}, q, { trail: [] }), src = q.src, sx0 = src ? src.x : 0, sy0 = src ? src.y : 0;
        if (PJN() > 0 && n <= 4) for (let k = 1; k <= PJN(); k++) { const t = mkOther(q.tg, k, q.x, q.y); if (!t) break;
          push0.call(MKM2, Object.assign({}, snap, { tg: t, tx: t.x, ty: t.y, trail: [], dmg: (q.dmg || 0) * .7, x: q.x + (rnd() - .5) * .5, y: q.y + (rnd() - .5) * .5, vz: (q.vz || 0) * (.85 + rnd() * .3), __pj: 1 })); }
        if (P.rep > 0 && n <= 8) for (let k = 1; k <= P.rep; k++) later(.12 * k, () => { if (!P.alive || (src && src.dead)) return; const t = snap.tg && snap.tg.alive ? snap.tg : nearestMon(snap.x, snap.y, 8); if (!t) return;
          const ox = src ? src.x - sx0 : 0, oy = src ? src.y - sy0 : 0;
          push0.call(MKM2, Object.assign({}, snap, { x: snap.x + ox, y: snap.y + oy, tg: t, tx: t.x, ty: t.y, t: 0, trail: [], dmg: (snap.dmg || 0) * .75, __pj: 1 })); }); } } catch (_) { }
    return r; };
  IB.shots.push = function (...arr) { const r = push0.apply(this, arr);
    try { if (!P || P.cls !== 'mech' || !(PJN() > 0 || P.rep > 0) || !inSkill()) return r;
      for (const q of arr) { if (!q || q.__pj) continue; const n = mkCnt(), snap = Object.assign({}, q, { trail: [] }), px = P.x, py = P.y;
        const fdx = P.fdx || 1, fdy = P.fdy || 0, l = Math.hypot(fdx, fdy) || 1, nx = -fdy / l, ny = fdx / l;
        const variant = (b, k) => { const sd = (k % 2 ? 1 : -1) * Math.ceil(k / 2);
          if (b.k === 'laser') { const t = mkOther(b.tg, k, b.x, b.y); return t ? Object.assign({}, b, { tg: t, tx: t.x, ty: t.y, vx: b.vx + nx * sd * 2, vy: b.vy + ny * sd * 2, trail: [] }) : null; }
          if (b.k === 'bolt') { const [vx, vy] = rot(b.vx, b.vy, k); return Object.assign({}, b, { vx, vy, trail: [] }); }
          if (b.tx != null) return Object.assign({}, b, { tx: b.tx + nx * sd * 1.3, ty: b.ty + ny * sd * 1.3, trail: [] });   // 포탄 · 클러스터: 떨어지는 자리를 옆으로 벌림
          return null; };
        if (PJN() > 0 && n <= 4) for (let k = 1; k <= PJN(); k++) { const v = variant(snap, k); if (v) push0.call(IB.shots, Object.assign(v, { dmg: (snap.dmg || 0) * .7, __pj: 1 })); }
        if (P.rep > 0 && n <= 8) for (let k = 1; k <= P.rep; k++) later(.11 * k, () => { if (!P.alive) return; const ox = P.x - px, oy = P.y - py;
          const b = Object.assign({}, snap, { x: snap.x + ox, y: snap.y + oy, t: 0, trail: [], dmg: (snap.dmg || 0) * .75, __pj: 1 });
          if (b.sx != null) { b.sx += ox; b.sy += oy; }
          if (b.k === 'laser' && !(b.tg && b.tg.alive)) { const t = nearestMon(b.x, b.y, 8.5); if (!t) return; b.tg = t; b.tx = t.x; b.ty = t.y; }
          const list = [b]; if (PJN() > 0 && n <= 4) for (let j = 1; j <= PJN(); j++) { const v = variant(b, j); if (v) list.push(Object.assign(v, { dmg: b.dmg * .7 })); }
          push0.apply(IB.shots, list); if (b.k === 'laser' || b.k === 'bolt') ibHeat(b.x, b.y, b.z || 50, 7, '140,210,255', .08, .5); }); } } catch (_) { }
    return r; }; }

/* ===== 메테오: 발사체·연사가 붙으면 작은 불덩이들이 전방 하늘에서 다발로 쏟아짐 (없으면 원래의 큰 메테오 그대로) ===== */
function mgMiniMeteor(x, y, delay, loud) {
  const FALL = .72, sk = .62;
  later(delay, () => { if (!P.alive) return;
    pfx({ x, y, dur: FALL, ground: 1, draw: (c, q) => { const k = q.t / q.dur, X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y); c.globalCompositeOperation = 'source-over';
      c.fillStyle = `rgba(20,10,5,${.12 + .3 * k * k})`; mgEll(c, X, Y, .3 + .75 * k * k); c.fill();
      c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, mgRX(1.5) * (.4 + .8 * k), '255,110,30', .12 + .45 * k * k); c.globalCompositeOperation = 'source-over'; } });
    pfx({ x, y, dur: FALL, top: (c, q) => { const k = q.t / q.dur, e = k * (.45 + .55 * k), X = mgSX(q.x, q.y), Y = mgSY(q.x, q.y), mx = X - 230 * sk * (1 - e), my = Y - 470 * sk * (1 - e) - 10, R = 22 + 9 * e, A = ANIM.fb_proj;
      c.globalCompositeOperation = 'lighter'; rgGlow(c, mx, my, R * 4, '255,110,30', .45); rgGlow(c, mx, my, R * 1.7, '255,200,120', .3); c.globalCompositeOperation = 'source-over';
      if (A) { const fi = Math.floor(q.t * 1000 / A.ms) % A.n, sc = R * 3.3 / A.fw; c.globalAlpha = 1; c.save(); c.translate(mx, my); c.rotate(Math.atan2(470, 230)); c.drawImage(A.img, fi * A.fw, 0, A.fw, A.fh, -A.bx * sc, -A.by * sc, A.fw * sc, A.fh * sc); c.restore(); }
      else rgGlow(c, mx, my, R, '255,160,60', .9); },
      upd: q => { const k = q.t / q.dur, e = k * (.45 + .55 * k); if (rnd() < .5) particle({ x: q.x - (1 - e) * 3.2 * sk, y: q.y - (1 - e) * 2 * sk, z: 470 * sk * (1 - e) * .9, vx: -1 + rnd() * 2, vy: -1 + rnd() * 2, vz: 30 + rnd() * 50, grav: 200, life: .45, size: 2.5, color: rnd() < .5 ? '#ffb050' : '#ff7030', glow: true, streak: true }); } });
    later(FALL, () => { aoe(x, y, 1.6, P.power * 2.6, { color: '#ff9a50', burn: P.power * .35, knock: 1.6, kx: x, ky: y, nofx: true }); for (const m of mgNear(x, y, 1.6)) mgHitFx(m, MGC.fire, true);
      mgFireBoom(x, y, 1.6); mgCrater(x, y, .8, 3, true); shake(loud ? 7 : 4); if (loud) { sfx('boom'); mgSnd('boom', 1.2); }
      for (let i = 0; i < 6; i++) { const an = rnd() * TAU, sp = 1.5 + rnd() * 2.5; particle({ x, y, z: 8, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .7, vz: 90 + rnd() * 110, grav: 320, life: .5 + rnd() * .4, size: 2 + rnd() * 2, color: '#5a3a28' }); } }); }); }
function mgMeteorRain(a) {
  const per = 1 + PJN(), waves = 1 + (P.rep || 0);
  let ux = a.x - P.x, uy = a.y - P.y, l = Math.hypot(ux, uy); if (l < .5) { ux = P.fdx || 1; uy = P.fdy || 0; l = Math.hypot(ux, uy) || 1; } ux /= l; uy /= l;
  const nx = -uy, ny = ux, cx = l < .5 ? P.x + ux * 4 : a.x, cy = l < .5 ? P.y + uy * 4 : a.y;
  for (let w = 0; w < waves; w++) for (let j = 0; j < per; j++) { let x, y, tries = 0;
    do { const al = (w - (waves - 1) / 2) * 1.1 + (rnd() - .5) * 1.4, sd = (j - (per - 1) / 2) * 1.35 + (rnd() - .5) * .5; x = cx + ux * al + nx * sd; y = cy + uy * al + ny * sd; } while (solidAt(x, y) && ++tries < 6);
    mgMiniMeteor(x, y, .32 + w * .3 + j * .07 + rnd() * .05, j === 0); }
  later(.32, () => mgSnd('fire', 1.3)); }
{ const UM = useSkill; useSkill = function (i) {
    try { const sk = P && P.cls === 'mage' && P.form === 0 && curForm().s[i];
      if (sk && sk.name === '메테오' && !sk._mrain) { const f0 = sk.fn; sk.fn = function (a, lv) { return (P.proj > 0 || P.rep > 0) ? mgMeteorRain(a, lv) : f0.apply(this, arguments); }; sk._mrain = 1; } } catch (_) { }
    return UM.apply(this, arguments); }; }

/* ===== 2026-12-18 접두사: 스킬 재사용 대기 감소 (cdr) — 마법(파랑) 등급부터, 무기·머리·목걸이·귀걸이·반지 ===== */
setTimeout(() => {
  Object.assign(PFX, { cdr: { n: ['기민한', '쉼없는', '노련한', '숙련자의', '시간술사의'], v: [.02, .03, .05, .07], pk: 'cdr', pv: [.08, .12] } });
  for (const n of PFX.cdr.n) ALL_PFX.add(n);
  for (const sl of ['weapon', 'head', 'neck', 'ear', 'ring']) if (PFX_POOL[sl] && !PFX_POOL[sl].includes('cdr')) PFX_POOL[sl].push('cdr');
  { const rp = rollPrefixes; rollPrefixes = function (slot, ilvl, rar) { const pool = PFX_POOL[slot] || PFX_POOL.trinket, keep = pool.slice();
      if (rar < 1) for (let q = pool.length - 1; q >= 0; q--) if (pool[q] === 'cdr') pool.splice(q, 1);
      try { return rp.apply(this, arguments); } finally { pool.length = 0; pool.push(...keep); } }; }
}, 0);

/* ===== 아이언봇: 날개를 펼치는 동작(shout)의 정점에서 발사되게 — 윙 레이저 · 클러스터 봄은 0.3초 뒤에 나감 ===== */
{ const UI = useSkill; useSkill = function (i) {
    try { const sk = P && P.cls === 'mech' && P.form === 1 && curForm().s[i];
      if (sk && (sk.name === '윙 레이저' || sk.name === '클러스터 봄') && !sk._ibSync) { const f0 = sk.fn;
        sk.fn = function (a, lv) { const self = this; later(.3, () => { if (P.alive) f0.call(self, a, lv); }); }; sk._ibSync = 1; } } catch (_) { }
    return UI.apply(this, arguments); }; }

/* ===== 2026-12-18 스킬 레벨 10마다 한 단계 강화 (최종 레벨 = 배운 레벨 + 장비의 '모든 스킬 레벨')
   단계마다: 피해 +8% · 발사체가 있는 기술은 한 번에 +1발 · 재사용 대기 -5% · 정신력 -8% (5단계 = 레벨 50) ===== */
let SK_PT = 0;
function skFinal(f, i) { const r = skLvRaw(f, i); return r > 0 ? r + ((P && P.skAll) || 0) : 0; }
function skTier(f, i) { return Math.min(5, Math.floor(skFinal(f, i) / 10)); }
function PJN() { return ((P && P.proj) || 0) + (inSkill() ? SK_PT : 0); }
function skTierOfSk(s) { try { if (!P || !s) return 0; const C = CLASSES[P.cls]; for (let f = 0; f < 2; f++) { const F = C.forms ? C.forms[f] : null, L = F && F.s; const i = L ? L.indexOf(s) : -1; if (i >= 0) return skTier(f, i); } } catch (_) { } return 0; }
function skTierCd(s) { return 1 - .05 * skTierOfSk(s); }
function skTierMp(s) { return 1 - .08 * skTierOfSk(s); }
function skTierDmg(f, i) { return 1 + .08 * skTier(f, i); }
{ const UT = useSkill; useSkill = function (i) { const prev = SK_PT; try { if (P) SK_PT = skTier(P.form, i); } catch (_) { }
    const cd0 = P && P.skillCd ? P.skillCd[i] || 0 : 0, r = UT.apply(this, arguments);
    try { if (!(P && P.skillCd && (P.skillCd[i] || 0) > cd0 + .01)) SK_PT = prev; } catch (_) { SK_PT = prev; } return r; }; }
function skTierTxt(f, i) { const t = skTier(f, i); if (!t) return ''; const s = curFormOf(f).s[i]; const proj = s && /(\d\s*발|화살|단검|투척|미사일|레이저|포탄|폭탄|구체|총알|에너지탄|탄환|산탄|불덩이|운석)/.test(s.desc || '') ? ` · 발사체 +${t}` : '';
  return ` <b style="color:#8fdcff">★${t}단계</b><span style="color:#9fb8c8;font-weight:400"> 피해 +${t * 8}%${proj} · 재사용 -${t * 5}% · 정신력 -${t * 8}%</span>`; }
function curFormOf(f) { const C = CLASSES[P.cls]; return (C.forms && C.forms[f]) || curForm(); }

/* ===== 2026-12-18 접두사: 스킬 범위 % (aoeP) · 스킬 지속시간 % (durP) — 마법(파랑) 등급부터 =====
   범위: 광역 피해(aoe)·회오리·휠윈드 반경·윈드밀이 끌어모으는 거리·건호크 판정이 넓어짐
   지속시간: 버프·휠윈드 등 회전기·윈드밀 미끄러지는 시간과 거리·성역 같은 지대가 길어지고, 건호크는 +10%에 2번, +25%에 3번까지 던짐 */
setTimeout(() => {
  Object.assign(PFX, { aoeP: { n: ['넓은', '광역의', '휩쓰는', '폭풍권의', '천지의'], v: [.05, .08, .12, .16], pk: 'aoeP', pv: [.2, .3] },
    durP: { n: ['끈질긴', '지속의', '오래가는', '영속의', '영원의'], v: [.06, .1, .15, .2], pk: 'durP', pv: [.25, .35] } });
  for (const k of ['aoeP', 'durP']) { for (const n of PFX[k].n) ALL_PFX.add(n); PCT.add(k); if (!STAT_ORDER.includes(k)) STAT_ORDER.splice(2, 0, k); }
  Object.assign(STAT_LABEL, { aoeP: '스킬 범위', durP: '스킬 지속시간' });
  for (const sl of ['weapon', 'offhand', 'head', 'neck', 'ring']) if (PFX_POOL[sl] && !PFX_POOL[sl].includes('aoeP')) PFX_POOL[sl].push('aoeP');
  for (const sl of ['weapon', 'offhand', 'belt', 'ear', 'feet', 'trinket']) if (PFX_POOL[sl] && !PFX_POOL[sl].includes('durP')) PFX_POOL[sl].push('durP');
  { const rp = rollPrefixes; rollPrefixes = function (slot, ilvl, rar) { const pool = PFX_POOL[slot] || PFX_POOL.trinket, keep = pool.slice();
      if (rar < 1) for (let q = pool.length - 1; q >= 0; q--) if (pool[q] === 'aoeP' || pool[q] === 'durP') pool.splice(q, 1);
      try { return rp.apply(this, arguments); } finally { pool.length = 0; pool.push(...keep); } }; }
  { const rc = recalc; recalc = function () { rc.apply(this, arguments); if (!P) return; const G = gearSum(); P.aoeP = Math.min(.5, G.aoeP || 0); P.durP = Math.min(.6, G.durP || 0); P.areaMul = (P.areaMul || 1) * (1 + P.aoeP); }; }
}, 0);
{ const S0 = setTb; setTb = function (name, dur, mods, lv) { return S0.call(this, name, dur * (1 + ((P && P.durP) || 0)), mods, lv); }; }
{ const UD = useSkill; useSkill = function (i) { const s0 = (P && P.spin) || 0, z0 = zones.length, zs = zones;
    const r = UD.apply(this, arguments);
    try { const d = P.durP || 0; if (d > 0) { if ((P.spin || 0) > s0 + .05) P.spin *= 1 + d; if (zones === zs) for (let k = z0; k < zones.length; k++) { zones[k].t *= 1 + d; zones[k].max = (zones[k].max || zones[k].t) * (1 + d); } } } catch (_) { }
    return r; }; }
function rgHawkThrowsN() { const d = (P && P.durP) || 0; return 1 + (d >= .1 ? 1 : 0) + (d >= .25 ? 1 : 0); }
function rgHawkPlan(a, k) {
  rgPlan('hawk', [[7, () => { const dx = k ? P.fdx : a.dx, dy = k ? P.fdy : a.dy; [1, -1].forEach(sd => rgHawkGun(dx, dy, sd)); sfx('dash');
    if (k + 1 < rgHawkThrowsN()) later(1.05, () => { if (!P.alive || P.cls !== 'gun' || P.form !== 0) return; const t = nearestMon(P.x, P.y, 7);
      if (t) { const ex = t.x - P.x, ey = t.y - P.y, l = Math.hypot(ex, ey) || 1; setFace(ex / l, ey / l); }
      rgMo('hawk'); rgHawkPlan({ dx: P.fdx, dy: P.fdy }, k + 1); }); }]]); }

/* ===== 2026-12-18 모든 보스 3단계 (1장 바르톨처럼) =====
   방패 게이지(파란 막대)가 먼저 깎이고(그동안 체력은 35%만), 부서지면 4초 그로기(받는 피해 150%) → 포효와 함께 다음 단계.
   체력 67% · 34%에서 단계가 넘어가기 전까지 더 깎이지 않음(바닥). 2단계부터 부하 소환, 3단계는 붉게 달아올라 빨라지고 더 아프게 침.
   바르톨(m.bt)은 원래 방식 그대로. */
const BP_LINE = {
  azar: ['비가 오지 않는 건 제물이 모자란 탓이다! 더 바쳐라!', '땅이여, 내 딸까지 바치마! 나를 버리지 마라!'],
  rakan: ['보이느냐? 아니, 너는 나를 볼 수 없다!', '루비여… 더 깊이, 나를 삼켜라!'],
  helel: ['나는 대언자다! 거스르는 자는 심판을 받으리라!', '엘의 음성은… 바로 내 목소리다!'],
  idolking: ['빛을 우러러라! 무릎을 꿇어라!', '우상은 무너지지 않는다!'],
  beastking: ['크르르… 피 냄새가 짙어진다!', '본능대로… 모두 찢어 주마!']
};
const BP_GEN = ['아직… 끝나지 않았다!', '모두… 쓸어버리겠다!'];
function bpInit(m) { if (m.bp || m.bt) return m.bp; m.bp = { ph: 1, st: 'fight', t: 0, armMax: 0, arm: 0, dmg0: m.dmg }; bpArmFill(m); return m.bp; }
function bpArmFill(m) { const B = m.bp; B.armMax = Math.round(m.maxhp * [0, .12, .14, .16][B.ph]); B.arm = B.armMax; }
function bpBreak(m) { const B = m.bp; B.st = 'groggy'; B.t = 0; B.arm = 0; m.stun = Math.max(m.stun || 0, 4);
  floater(m.x, m.y, '방패 파괴! 그로기', '#9fd0ff', 20, 190); flash(.18, '160,200,255'); shake(8); sfx('crack'); ring(m.x, m.y, 2.4, 'rgba(160,210,255,.9)', .45, 5); }
function bpNext(m) { const B = m.bp; if (B.ph >= 3) { B.st = 'fight'; return; }
  B.ph++; B.st = 'trans'; B.t = 0; m.stun = Math.max(m.stun || 0, 1.8);
  const L = BP_LINE[m.type] || BP_GEN; try { bossSay(m, L[B.ph - 2], B.ph === 3 ? '#ff9a7a' : '#ffd890'); } catch (_) { }
  floater(m.x, m.y, B.ph === 3 ? '3단계 · 분노' : '2단계', '#ff7a5a', 20, 200); shake(10); sfx('boom'); flash(.25, B.ph === 3 ? '255,90,50' : '255,220,160');
  ring(m.x, m.y, 3.2, B.ph === 3 ? 'rgba(255,90,50,.9)' : 'rgba(255,220,160,.9)', .6, 6);
  later(1.8, () => { if (!m.alive) return; bpArmFill(m); B.st = 'fight'; if (B.ph === 3) m.dmg = B.dmg0 * 1.25; bpSummon(m); }); }
function bpSummon(m) {   // 그 지역의 일반 몬스터 2~3마리를 불러냄
  const cnt = {}; for (const q of monsters) if (q.alive && !q.def.boss && !q.def.npc && !q.ally && !q.bpAdd && q.def.dmg > 0 && !/^brk_/.test(q.type) && dist(q, m) < 30) cnt[q.type] = (cnt[q.type] || 0) + 1;
  let ty = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  if (!ty) { const pre = ({ azar: 'c2', rakan: 'c3', helel: 'c4' })[m.type] || (/^c\d/.test(m.type) ? m.type.slice(0, 2) : ''); const pool = pre ? Object.keys(MT).filter(k => k.startsWith(pre) && !MT[k].boss && !MT[k].npc && !MT[k].elite && !MT[k].ally && MT[k].dmg > 0 && !/^brk_/.test(k)) : []; ty = pool[Math.floor(rnd() * pool.length)]; }
  if (!ty) return;
  const n = m.bp.ph === 3 ? 3 : 2; for (let k = 0; k < n; k++) { let x, y, ok = false; for (let tr = 0; tr < 10 && !ok; tr++) { const an = rnd() * TAU, rr = 1.6 + rnd() * 1.8; x = m.x + Math.cos(an) * rr; y = m.y + Math.sin(an) * rr; ok = canStand(x, y, false); } if (!ok) continue;
    const s = spawnMonster(ty, x, y, Math.max(1, (m.lvl || 1) - 2)); if (s) { s.aggro = true; s.bpAdd = 1; fx('fx_dark', x, y, { z: 10, size: 120 }); } } }
{ const dm = dmgMonster; dmgMonster = function (m, base, o = {}) {
    if (!m || !m.alive || !m.def || !m.def.boss || m.bt || m.def.npc) return dm(m, base, o);
    const B = bpInit(m), BIG = 1e9, h0 = m.hp; m.hp = h0 + BIG; const r = dm(m, base, o); if (!m.alive) return r; const got = Math.max(0, h0 + BIG - m.hp); m.hp = h0;
    if (B.st === 'trans') { if (got > 0 && rnd() < .3) floater(m.x, m.y, '무적', '#ffcf80', 12, 160); return r; }
    if (B.st === 'groggy') m.hp = h0 - got * 1.5;
    else if (B.arm > 0) { B.arm -= got; m.hp = h0 - got * .35; if (B.arm <= 0) bpBreak(m); }
    else m.hp = h0 - got;
    const floor = B.ph === 1 ? m.maxhp * .67 : B.ph === 2 ? m.maxhp * .34 : 0;
    if (B.ph < 3 && m.hp < floor) { m.hp = floor; if (B.st === 'fight') bpBreak(m); }
    if (m.hp <= 0) { m.hp = 0; kill(m); }
    return r; }; }
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    const B = m && m.bp; if (!B || !m.alive) return um(m, dt);
    B.t += dt;
    if (B.st === 'groggy') { m.stun = Math.max(m.stun || 0, .2); if (B.t > 4) bpNext(m); return um(m, dt); }
    if (B.st === 'trans') { m.stun = Math.max(m.stun || 0, .2); return um(m, dt); }
    return um(m, B.ph === 3 ? dt * 1.25 : dt); }; }
{ const dr = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    const B = m && m.alive && m.bp;
    if (B && (B.ph === 3 || B.st === 'groggy')) { c.save(); c.globalCompositeOperation = 'lighter';
      if (B.ph === 3) rgGlow(c, x, y - 40, 70, '255,70,30', .22 + .1 * Math.sin(time * 6)); if (B.st === 'groggy') rgGlow(c, x, y - 50, 60, '140,190,255', .3); c.restore(); c.globalAlpha = 1; }
    return dr.apply(this, arguments); }; }
function bpHud() { const bb = $('bossbar'); if (!bb || bb.hidden) return; const m = monsters.find(q => q.alive && q.def.boss && q.aggro); if (!m || m.bt) return;
  const B = bpInit(m); let a = document.getElementById('btArm'); if (!a) { a = document.createElement('div'); a.id = 'btArm'; a.innerHTML = '<i></i>'; bb.appendChild(a); const p = document.createElement('span'); p.id = 'btPh'; $('bossName').after(p); }
  a.hidden = !(B.armMax > 0 && B.arm > 0); a.firstChild.style.transform = `scaleX(${Math.max(0, B.arm) / (B.armMax || 1)})`;
  const ph = document.getElementById('btPh'); if (ph) ph.textContent = (B.ph === 3 ? '· 3단계 · 분노' : `· ${B.ph}단계`) + (B.st === 'groggy' ? ' · 그로기!' : ''); }
{ const R4 = render; render = function () { const r = R4.apply(this, arguments); try { bpHud(); } catch (_) { } return r; }; }

/* ===== 2026-12-19 보스가 퍼뜨리는 파동·사방 발사 기술도 시전 전에 빨간 장판이 차오른 뒤 나가게 ===== */
{ const BA = bossAbilities; bossAbilities = function (m, dt) {
    try { const sb = m.def.sb, custom = /^(c2grave|c2gate|c2fang|c2well|c2azar|c2keep|c2scribe|c5nimr)$/.test(sb || '');
      const wave = sb ? (custom ? null : 'sp3') : (m.type === 'idolking' || m.type === 'beastking' ? null : 'sp1');
      if (wave && P.alive) { const key = '_tw_' + wave, cur = m[wave] ?? (wave === 'sp3' ? 9 : 0);
        if (!m[key] && cur - dt <= 0) { const R = (sb || m.type === 'bellgolem') ? 8 : 4.5; bTele({ type: 'circle', x: m.x, y: m.y, r: R, dur: .9 }); m[key] = 1; m[wave] = .9 + dt; m._hold = time + .9; }
        else if (m[key] && cur > 1.5) m[key] = 0; } } catch (_) { }
    return BA.apply(this, arguments); }; }
