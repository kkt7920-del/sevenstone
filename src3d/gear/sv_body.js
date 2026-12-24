
/* ===== 장비 개편 (2026-12-22) ====================================================================================
   ① 스킬 변형: 전설 무기·보조무기에는 1·2단계 공격 스킬을, 신화 무기·보조무기에는 3·4단계 공격 스킬을 바꾸는 옵션이 하나씩 붙는다.
      무기와 보조무기가 같은 스킬을 바꾸면 두 변형이 함께 터진다
   ② 세트는 머리 · 갑옷 · 손 · 다리 네 부위만. 스킬 세트의 효과(피해 +25% → 재사용 절반 → 기본 공격이 됨·정신력 소모 없음)는 방어구가 이어받는다
   ③ 사파이어에 MP 충전 % (정신력이 차오르는 모든 양이 그만큼 늘어남)
   변형으로 생기는 피해는 스킬 레벨·스킬 피해를 그대로 따라가고, 변형이 변형을 다시 부르지는 않는다 */
const SV_SLOT = ['weapon', 'offhand'], SV_SET = ['head', 'armor', 'hands', 'feet'];
const SV_LEG = '#ffb050', SV_MYT = '#ff7a6a';
const SVV = {
  split: { t: 1, n: '갈래', tx: '양옆으로 한 갈래씩 더 나감 (각 위력 50%)' },
  echo: { t: 1, n: '메아리', tx: '0.35초 뒤 한 번 더 저절로 나감 (위력 60%)' },
  burst: { t: 1, n: '파열', tx: '맞은 적의 몸에서 폭발이 일어나 주변 1.7칸에 공격력 70% 피해 (한 번 쓸 때 적마다 한 번)' },
  chain: { t: 1, n: '연쇄', tx: '맞은 적에게서 가까운 적 둘에게 번개가 튀어 각 공격력 80% 피해' },
  pull: { t: 1, n: '흡인', tx: '피해 +30%, 맞은 자리 3.2칸 안의 적을 한곳으로 끌어모음' },
  exec: { t: 1, n: '처단', tx: '생명력 35% 이하인 적에게 피해 +80%, 쓰러뜨리면 남은 재사용 대기 절반' },
  triple: { t: 2, n: '삼중주', tx: '쓰고 나서 두 번 더 저절로 되풀이됨 (각 위력 65%)' },
  vortex: { t: 2, n: '모래 폭풍', tx: '처음 맞은 자리에 3초 동안 모래 폭풍이 일어 4칸 안의 적을 빨아들이며 0.3초마다 공격력 35% 피해, 끝에 200% 폭발' },
  storm: { t: 2, n: '천벌', tx: '4초 동안 주변 적에게 낙뢰가 8번 떨어져 각 공격력 120% 피해와 0.3초 기절' },
  quake: { t: 2, n: '대지 분쇄', tx: '쓴 방향으로 땅이 7칸 갈라지며 차례로 솟구쳐 각 공격력 200% 피해와 0.6초 기절' },
  fury: { t: 2, n: '무한', tx: '피해 +40%, 정신력을 쓰지 않으며 적을 쓰러뜨릴 때마다 재사용 대기 1.5초 감소' },
};
const SV_NO = /소환|호출|출격|덫|골렘|늑대 무리|새 떼|정령의 나무|부활|설치|배치|무전|테이밍|동면|수리|정비|치유|회복|가호|성역|섬김|합체|덤블링|사냥꾼의 표식|스모크 쉐이드|^축복|디바인 인챈트|과충전|전장 질주|공격 명령|격려하기|매운 먹이|유인 먹이|유대의 맹세/;
const SV_BUFF = /^(\d+(\.\d)?초 동안 (주는|받는|피해|공격|이동|치명|기본|스킬|동료)|함성|포효해|투기를|근육|맹세|기본 공격이)/;
const svMob = sk => /돌진|뛰어|도약|파고들|날아가 |질주|굴러|구르|미끄러|순간이동|내달|튕겨 다|솟구쳤|걸어 나가|뒤로 .*날아|공중제비|공중에서|달려가/.test(sk.desc || '');
const svChan = sk => /(회전하며|회전시키며|이동 가능|빙글빙글|연타|몸을 굴려|빨아당기며|뿜음)/.test(sk.desc || '') || /아주르 드래곤|미러 레기온|부대|대화형식|새 떼|데스페라도|광상곡|패닝 샷/.test(sk.name);
function svStage(sk) { const q = sk.req || 1; return q <= 2 ? 1 : q <= 4 ? 2 : q <= 7 ? 3 : 4; }
function svSkills(cls, f, t) { const F = CLASSES[cls] && CLASSES[cls].forms[f]; if (!F) return [];
  return F.s.map((s, i) => [s, i]).filter(([s]) => s && (t === 1 ? svStage(s) <= 2 : svStage(s) >= 3) && !s.tog && (s.mp || 0) > 0 && !s.bmods && !s.aura && !s.dur && /피해|\d%/.test(s.desc || '') && !SV_NO.test(s.name + (s.desc || '').slice(0, 46)) && !SV_BUFF.test(s.desc || '')).map(([, i]) => i); }
function svKinds(sk, t) { const L = t === 1 ? ['burst', 'chain', 'pull', 'exec'] : ['vortex', 'storm', 'quake', 'fury'], still = !svMob(sk) && !svChan(sk);
  if (still) { L.push(t === 1 ? 'echo' : 'triple'); if (t === 1 && /일직선|앞쪽|앞으로|날려|날아가|던져|쏘|꿰뚫/.test(sk.desc || '')) L.push('split'); } return L; }
function svRoll(cls, t, f) { let fs = f == null ? (rnd() < .5 ? [0, 1] : [1, 0]) : [f, 1 - f];
  for (const g of fs) { const L = svSkills(cls, g, t); if (!L.length) continue; const i = L[Math.floor(rnd() * L.length)], K = svKinds(CLASSES[cls].forms[g].s[i], t); return { id: `${cls}:${g}:${i}`, v: K[Math.floor(rnd() * K.length)] }; } return null; }
const svSkillOf = sv => { const [c, f, i] = sv.id.split(':'); return CLASSES[c] && CLASSES[c].forms[+f] && CLASSES[c].forms[+f].s[+i]; };
const svTxt = sv => { const s = svSkillOf(sv), V = SVV[sv.v]; return s && V ? `<b>[${s.name}] ${V.n}</b> · ${V.tx}` : ''; };
function svGive(it, f) { if (!it || !SV_SLOT.includes(it.slot) || (it.rar !== 3 && it.rar !== 4) || it.sv) return it; const s = svRoll(it.cls || P.cls, it.rar === 4 ? 2 : 1, f); if (s) it.sv = s; return it; }

/* ---------- 세트 부위: 머리 · 갑옷 · 손 · 다리 ---------- */
SKSET_PIECES.length = 0; SKSET_PIECES.push(...SV_SET);
for (const S of SETS) { S.pieces.length = 0; S.pieces.push(...SV_SET); }
{ const MK0 = makeItem; makeItem = function (slot, ilvl, rar, cls, form) {
    if (rar === 5 && !SV_SET.includes(slot)) rar = rnd() < .15 ? 4 : 3;   // 세트가 될 수 없는 부위는 전설(가끔 신화)로 나온다
    const a = Array.prototype.slice.call(arguments); a[2] = rar; const it = MK0.apply(this, a);
    try { svGive(it, it && it.uq ? +it.uq.split(':')[1] : form); } catch (e) { console.warn('sv', e); } return it; }; }

/* ---------- 보석: 사파이어 = 정신력 + MP 충전 % ---------- */
Object.assign(STAT_LABEL, { mpC: 'MP 충전' }); PCT.add('mpC'); if (!STAT_ORDER.includes('mpC')) STAT_ORDER.push('mpC');
{ const X0 = itExtras; itExtras = function (it) { X0.apply(this, arguments); if (!GEAR_OK(it)) return; for (const gm of it.gems || []) if (gm && GEM_MPC[gm[0]]) it.st.mpC = +((it.st.mpC || 0) + GEM_MPC[gm[0]][gm[1]]).toFixed(3); }; }
{ const R0 = recalc; recalc = function () { const r = R0.apply(this, arguments); try { if (P) { P.mpC = Math.min(1.5, gearSum().mpC || 0); svBind(); P.svMp = P.mp; } } catch (e) { console.warn('sv recalc', e); } return r; }; }
{ const U0 = update; update = function (dt) { const r = U0.apply(this, arguments);
    if (P && P.alive && P.mpC > 0 && P.svMp != null) { const g = P.mp - P.svMp; if (g > 0 && P.mp < P.maxmp) P.mp = Math.min(P.maxmp, P.mp + g * P.mpC); }
    if (P) P.svMp = P.mp; return r; }; }

/* ---------- 변형 실행 ---------- */
let SV_ON = {}, SV_VAL = new Map(), SV_BUSY = 0, SV_NM = {}, SV_LAST = null;   // SV_LAST: 위력 표식이 사라지는 스킬(곰 동작·아이언봇 탄)을 위해 방금 쓴 변형 스킬을 잠깐 기억
function svList(f, i) { return (P && SV_ON[f + ':' + i]) || null; }
function svBind() { SV_ON = {}; SV_NM = {}; SV_LAST = null; for (const sl of SV_SLOT) { const it = P.gear && P.gear[sl]; if (!it || !it.sv || !SVV[it.sv.v]) continue; const [c, f, i] = it.sv.id.split(':'); if (c !== P.cls) continue;
    const k = f + ':' + i; (SV_ON[k] = SV_ON[k] || { vs: [], f: +f, i: +i, hit: new Set(), t: -9, icd: -9 }).vs.push(it.sv.v); svWrap(CLASSES[c].forms[+f].s[+i], k); if (+f === P.form) SV_NM[CLASSES[c].forms[+f].s[+i].name] = k; } }
// 스킬 함수에 한 번만 끼운다. 스킬마다 아주 조금 다른 위력 값(천만분의 일)을 표식으로 써서, 늦게 터지는 피해도 어느 스킬이 낸 것인지 안다
function svWrap(sk, key) { if (!sk || sk.__sv || !sk.fn) return; try { skAct(sk); } catch (_) { } sk.__sv = 1; const f0 = sk.fn, eps = 1 + (+key.split(':')[1] + 1) * 3e-7;
  sk.fn = function (a, lv) { const V = P && SV_ON[key]; if (!V || P.form !== V.f) return f0.apply(this, arguments);
    SKM *= eps; if (SV_VAL.size > 400) SV_VAL.clear(); SV_VAL.set(SKM, key); const rep = SKRR || SV_BUSY, m0 = SKM; if (!rep && time - V.t > .3) { V.hit = new Set(); V.first = null; V.t = time; } SV_LAST = { key, t: time };
    const mp0 = P.mp, r = f0.apply(this, arguments); if (r === false || rep) return r;
    try { svCast(sk, V, a || { dx: P.fdx, dy: P.fdy, x: P.x + P.fdx * 3, y: P.y + P.fdy * 3 }, lv, m0); } catch (e) { console.warn('svCast', e); } return r; }; }
function svCast(sk, V, a, lv, m0) { if (time - V.icd < .9) return; const n = c => V.vs.includes(c); V.icd = time;
  if (n('split')) for (const g of [1, -1]) later(.04, () => skReRun(sk, V.f, V.i, a, .5, g * .42));
  if (n('echo') || n('triple')) later(.02, () => { V.act = (P.skT ?? 99) < 5 && P.skA && A8_MAN[`char_${P.cls}_${P.form}_${P.skA}_SE`] ? P.skA : 'atk'; });
  if (n('echo')) { later(.35, () => skReRun(sk, V.f, V.i, a, .6, 0)); svShade(V, a, .3, 1); }
  if (n('triple')) for (const k of [1, 2]) { later(.32 * k, () => skReRun(sk, V.f, V.i, a, .65, 0)); svShade(V, a, .32 * k - .05, k % 2 ? 1 : -1); }
  if (n('storm')) for (let k = 0; k < 8; k++) later(.25 + k * .48, () => svBolt(m0));
  if (n('quake')) { const dx = a.dx || P.fdx, dy = a.dy || P.fdy, x = P.x, y = P.y; for (let k = 0; k < 5; k++) later(.12 + k * .085, () => svRift(x + dx * (1.3 + k * 1.4), y + dy * (1.3 + k * 1.4), m0)); } }
// 메아리 · 삼중주: 되풀이될 때 내 잔상이 옆에서 같은 동작을 한 번 더 한다
function svShade(V, a, t, g) { later(t, () => { if (!P || !P.alive || P.form !== V.f) return; const dx = P.fdx, dy = P.fdy, k = `char_${P.cls}_${P.form}_${V.act || 'atk'}_SE`, M = A8_MAN[k], D = M ? Math.min(.95, M.n * M.ms / 1000) : .5;
  addGhost(P.x - dy * .42 * g - dx * .12, P.y + dx * .42 * g - dy * .12, dx - dy, (dx + dy) * .5, { dur: D + .12, actT: 0, col: '#ffe2b4', al: .72 }); const q = GHOSTS[GHOSTS.length - 1]; if (q) { q.svAct = V.act || 'atk'; q.svD = D; } }); }
{ const G0 = drawGhost; drawGhost = function (c, g) { const M = g.svAct && A8_MAN[`char_${g.cls}_${g.form}_${g.svAct}_SE`]; if (!M) return G0.apply(this, arguments);
    const k = g.t / g.dur, al = Math.min(1, g.t / .06) * (k > .6 ? (1 - k) / .4 : 1); c.save(); c.globalAlpha = Math.max(0, al) * g.al; let ok = false; try { ok = drawA8(c, `char_${g.cls}_${g.form}`, g.svAct, Math.min(M.n - 1, g.actT / g.svD * M.n), isoX(g.x, g.y), isoY(g.x, g.y), g.sdx, g.sdy, { tints: [[g.col, .42]] }); } catch (_) { } c.restore(); if (!ok) return G0.apply(this, arguments); }; }
function svHurt(x, y, r, mult, m0, o) { const s0 = SKM; SKM = m0; SV_BUSY++; try { for (const m of monsters) if (m.alive && !m.tamed && !m.ally && m !== (o && o.skip) && dxy(x, y, m.x, m.y) < r + m.def.r * .5) { dmgMonster(m, P.power * mult, { __sv: 1, __spl: 1, nofx: 1, color: (o && o.col) || '#ffd9a0' }); if (o && o.stun && m.alive && !(m.def.boss || m.def.sb)) m.stun = Math.max(m.stun || 0, o.stun); } } finally { SKM = s0; SV_BUSY--; } }
const svFx = (k, x, y, o) => { try { const A = ANIM[k]; if (!A) return null; const n = effects.length; effects.push(Object.assign({ type: 'anim', key: k, x, y, z: 0, t: 0, dur: A.n * A.ms / 1000, size: 120, flip: rnd() < .5, rot: 0, alpha: 1 }, o)); return effects[n]; } catch (_) { return null; } };
function svBolt(m0) { if (!P || !P.alive) return; const L = monsters.filter(m => m.alive && !m.tamed && !m.ally && dxy(P.x, P.y, m.x, m.y) < 7.5); if (!L.length) return; const m = L[Math.floor(rnd() * L.length)], x = m.x, y = m.y, A = ANIM.ln_bolt;
  if (A) svFx('ln_bolt', x, y, { size: 250, z: (A.py - .5) * 250 * A.fh / A.fw }); prcPuff(x, y, .7, time + .05, .85); prcSparks(x, y, 6, 0, 0, 6, time + .03); shake(2.5); sfx('boom'); svHurt(x, y, 1.1, 1.2, m0, { stun: .3, col: '#dfe8ff' }); }
function svRift(x, y, m0) { if (typeof canStand === 'function' && !canStand(x, y, true)) return; const e = svFx('dr_rock', x, y, { type: 'anim_g', size: 165, alpha: .95 }); if (e) { const A = ANIM.dr_rock; e.z = (A.py - .5) * e.size * A.fh / A.fw; }
  prcPuff(x, y, .85, time + .02, .9); prcSparks(x, y, 4, P.fdx * .4, P.fdy * .4, 3, time); shake(3); sfx('boom'); svHurt(x, y, 1.35, 2, m0, { stun: .6 }); }
function svVortex(x, y, m0) { const E = { x, y, t0: time, n: 0 }, spin = k => { const an = time * 7 + k * 2.1, r = 2.6 * (1 - ((time * 1.3 + k * .33) % 1)) + .3; prcPuff(x + Math.cos(an) * r, y + Math.sin(an) * r, .42 + r * .12, time, .7); };
  for (let q = 0; q < 30; q++) later(q * .1, () => { spin(q); if (!(OPT && OPT.fxLow)) spin(q + 1.5); for (const m of monsters) { if (!m.alive || m.def.boss || m.def.sb || m.tamed || m.ally) continue; const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d > .5 && d < 4) { const s = Math.min(d - .3, .16), nx = m.x + (dx / d) * s - (dy / d) * s * .45, ny = m.y + (dy / d) * s + (dx / d) * s * .45; if (canStand(nx, ny, true)) { m.x = nx; m.y = ny; } } } });
  for (let q = 1; q <= 10; q++) later(q * .3 - .02, () => svHurt(x, y, 4, .35, m0, { col: '#e8d2a8' }));
  later(3.05, () => { for (let q = 0; q < 7; q++) { const an = q / 7 * TAU; prcPuff(x + Math.cos(an) * .9, y + Math.sin(an) * .9, .95, time + rnd() * .04, .95); } const e = svFx('rk_fist', x, y, { type: 'anim_g', size: 300 }); if (e) { const A = ANIM.rk_fist; e.z = (A.py - .5) * e.size * A.fh / A.fw; } shake(5); sfx('boom'); svHurt(x, y, 3, 2, m0, { stun: .4 }); }); }
function svArc(a, b, m0) { PRC.q.push({ k: 'arc', x: a.x, y: a.y, z: Math.min(40, (a.def.h || 44) * .5), x2: b.x, y2: b.y, z2: Math.min(40, (b.def.h || 44) * .5), t0: time, d: .2, sd: rnd() * 1e6 }); prcSparks(b.x, b.y, 24, 0, 0, 4, time); const s0 = SKM; SKM = m0; SV_BUSY++; try { dmgMonster(b, P.power * .8, { __sv: 1, __spl: 1, nofx: 1, color: '#cfe4ff' }); } finally { SKM = s0; SV_BUSY--; } }
// 맞는 순간의 변형
{ const D0 = dmgMonster; dmgMonster = function (m, base, o) {
    if (SV_BUSY || !P || !m || !m.alive || typeof base !== 'number' || (o && (o.__sv || o.dot || o.ally))) return D0.apply(this, arguments);
    const key = SV_VAL.get(SKM) || SV_NM[SKN] || (SV_LAST && !BASIC && time - SV_LAST.t < 1.6 ? SV_LAST.key : null), V = key && SV_ON[key]; if (!V) return D0.apply(this, arguments);
    const n = c => V.vs.includes(c), m0 = SKM, a = Array.prototype.slice.call(arguments); let k = 1; if (n('pull')) k *= 1.3; if (n('fury')) k *= 1.4; if (n('exec') && m.hp <= (m.maxhp || m.hp) * .35) k *= 1.8; a[1] = base * k;
    const x = m.x, y = m.y, r = D0.apply(this, a);
    try {
      if (!m.alive) { if (n('exec') && P.skillCd) P.skillCd[V.i] = (P.skillCd[V.i] || 0) * .5; if (n('fury') && P.skillCd) P.skillCd[V.i] = Math.max(0, (P.skillCd[V.i] || 0) - 1.5); }
      // 메아리 · 삼중주: 되풀이되는 타격이 빗나가지 않게, 맞은 적은 마지막 타격까지 그 자리에 붙들렸다가 한꺼번에 튕겨 난다
      if (m.alive && (n('echo') || n('triple')) && !m.def.boss && !m.def.sb && !m.def.brk) { const u = V.t + (n('triple') ? 1.15 : .85); if (time < u) { if (!m.hhStart) { m.hhStart = time; m.hhHits = 1; m.hhOx = P.x; m.hhOy = P.y; } m.hhUntil = Math.max(m.hhUntil || 0, u); m.kx = m.ky = 0; m.fly = null; m.flyZ = 0; } }
      if (o && o.__spl || V.hit.has(m) || V.hit.size > 24) return r; V.hit.add(m); const no = V.hit.size;
      if (n('burst') && no <= 8) later(.05, () => { const A = ANIM.fb_boom; if (A) svFx('fb_boom', x, y, { size: 118, z: 24 }); prcPuff(x, y, .8, time, .9); prcSparks(x, y, 18, 0, 0, 6, time); shake(2); if (no <= 3) sfx('boom'); svHurt(x, y, 1.7, .7, m0, { col: '#ffc890' }); });
      if (n('chain') && no <= 6) later(.04, () => { const w = q => dxy(x, y, q.x, q.y) + (V.hit.has(q) ? 9 : (q.svA || 0) > time ? 4 : 0), L = monsters.filter(q => q.alive && q !== m && !q.tamed && !q.ally && dxy(x, y, q.x, q.y) < 4.5).sort((p, q) => w(p) - w(q)).slice(0, 2); L.forEach((q, i) => { q.svA = time + .3; later(.05 + i * .06, () => { if (q.alive) svArc({ x, y, def: m.def }, q, m0); }); }); });   // 아직 맞지 않은 가까운 적부터
      if (n('pull')) { const C = V.first || (V.first = { x, y }); if (no === 1) later(.08, () => { for (const q of monsters) { if (!q.alive || q.def.boss || q.def.sb || q.tamed || q.ally) continue; const dx = C.x - q.x, dy = C.y - q.y, d = Math.hypot(dx, dy); if (d < .7 || d > 3.2) continue; prcPuff(q.x, q.y, .4, time, .7); for (let s = 1; s <= 8; s++) later(s * .02, () => { if (!q.alive) return; const nx = q.x + dx * .1, ny = q.y + dy * .1; if (canStand(nx, ny, true)) { q.x = nx; q.y = ny; } }); } prcPuff(C.x, C.y, .8, time + .1, .85); }); }
      if (n('vortex') && no === 1 && time - (V.vt || -9) > 3) { V.vt = time; svVortex(x, y, m0); }
    } catch (e) { console.warn('sv hit', e); }
    return r; }; }
// 변형이 없는 다른 스킬을 쓰면 '방금 쓴 변형 스킬' 기억을 지운다
{ const U0 = useSkill; useSkill = function (i) { if (SV_LAST && P && !SV_ON[P.form + ':' + i]) SV_LAST = null; return U0.apply(this, arguments); }; }
// 무한: 정신력을 쓰지 않는다
{ const M0 = skMp; skMp = function (sk) { const r = M0.apply(this, arguments); try { if (r > 0 && sk && sk.__sv && P) { const i = curForm().s.indexOf(sk), V = i >= 0 && svList(P.form, i); if (V && V.vs.includes('fury')) return 0; } } catch (_) { } return r; }; }
// 연쇄 번개 줄기: 굵기가 들쭉날쭉한 꺾인 빛줄기 (흰 심 + 푸른 가장자리)
{ const T0 = window.btTop; window.btTop = c => { let L = null; for (let i = 0; i < PRC.q.length; i++) if (PRC.q[i].k === 'arc') { (L = L || []).push(PRC.q[i]); }
    if (T0) T0(c); if (!L) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const e of L) { const t = time - e.t0; if (t < 0 || t > e.d) continue; const k = 1 - t / e.d, x0 = isoX(e.x, e.y), y0 = isoY(e.x, e.y) - e.z, x1 = isoX(e.x2, e.y2), y1 = isoY(e.x2, e.y2) - e.z2, D = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / D, ny = (x1 - x0) / D, R = mulberry32((e.sd + Math.floor(t * 40) * 77) | 0), n = Math.max(7, Math.round(D / 6)), P0 = []; let wk = 0;
      for (let q = 0; q <= n; q++) { const u = q / n; wk = wk * .8 + (R() - .5) * 8; const w = wk * Math.sin(Math.PI * u) * 1.5; P0.push([x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w]); }
      for (const [w, col, al] of [[7, '80,130,255', .16], [2.2, '165,200,255', .5], [.9, '250,252,255', .95]]) { c.strokeStyle = `rgba(${col},${al * k})`; c.lineWidth = w * (.7 + R() * .5); c.beginPath(); P0.forEach((p, q) => q ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      const b = P0[Math.floor(n * .55)], an = Math.atan2(y1 - y0, x1 - x0) + (R() < .5 ? .7 : -.7); c.strokeStyle = `rgba(190,215,255,${.5 * k})`; c.lineWidth = .9; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] + Math.cos(an) * 9 + (R() - .5) * 5, b[1] + Math.sin(an) * 9); c.lineTo(b[0] + Math.cos(an) * 19, b[1] + Math.sin(an) * 19 + (R() - .5) * 6); c.stroke(); }
    c.restore(); }; }

/* ---------- 설명 · 스킬 창 ---------- */
{ const T0 = itemTip; itemTip = function (it) { let h = T0.apply(this, arguments); if (!it || !it.sv || !svSkillOf(it.sv)) return h; const my = it.rar === 4, sk = svSkillOf(it.sv), [, f] = it.sv.id.split(':');
    const add = `<div class="sec" style="color:${my ? SV_MYT : SV_LEG}">&lt;${my ? '신화' : '전설'} 스킬 변형 · ${svStage(sk)}단계&gt;</div><ul><li style="color:${my ? '#ffb0a0' : '#ffd9a0'}">${svTxt(it.sv)}</li><li class="mute">${formName(it.sv.id.split(':')[0], +f)} 형태에서 이 스킬을 쓸 때</li></ul>`;
    let at = -1; for (const s of ['<div class="sec" style="color:#ffb050">&lt;전설', '<div class="sec" style="color:#ffcf6a">', '<div class="sec" style="color:#ff6a6a">', '<div class="sec" style="color:#c8a8ff">', '<div class="sec">&lt;설명&gt;']) { at = h.indexOf(s); if (at >= 0) break; }
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add; }; }
{ const S0 = skTierTxt; skTierTxt = function (f, i) { const r = S0.apply(this, arguments), V = P && SV_ON[f + ':' + i]; return V ? r + V.vs.map(v => ` <b style="color:${SVV[v].t === 2 ? SV_MYT : SV_LEG}" title="${SVV[v].tx}">◆ ${SVV[v].n}</b>`).join('') : r; }; }

/* ---------- 세공사: 스킬 변형 새기기 ---------- */
IT_PANELS.svp = function () { const it = selGear(), ok = it && it.sv && svSkillOf(it.sv), M = MATS(), my = ok && it.rar === 4, pay = P.gold >= 3000 && M.enh >= 5; let rows = '';
  if (ok) { const cls = it.cls || P.cls, t = my ? 2 : 1; for (const f of [0, 1]) for (const i of svSkills(cls, f, t)) { const s = CLASSES[cls].forms[f].s[i], on = it.sv.id === `${cls}:${f}:${i}`; rows += `<div class="srow" style="cursor:default;grid-template-columns:1fr auto"><div><b style="color:${on ? SV_MYT : '#ffd0b0'}">${s.name} <small style="color:#a89a80">(${formName(cls, f)} · ${svStage(s)}단계)</small></b></div><button class="rsbtn" data-a="svs${f}_${i}" ${pay ? '' : 'disabled'} style="margin-left:auto">${on ? '다른 변형으로' : '새기기'}</button></div>`; } }
  return panelHead('SKILL RUNE', '세공사 · 스킬 변형 새기기', '전설·신화 <b style="color:#ffe9a8">무기나 보조무기</b>를 고르고 바꿀 스킬을 누르세요. 전설은 1·2단계, 신화는 3·4단계 공격 스킬에 새길 수 있어요. 어떤 변형이 나올지는 새겨 봐야 알아요. 비용 3,000냥 · 강화석 5개.')
    + itemRow(it, it ? (ok ? svTxt(it.sv) : '스킬 변형이 없는 장비예요') : '') + rows + resLine() + '</div>'; };
{ const m0 = IT_PANELS.mskp; IT_PANELS.mskp = function () { return m0.apply(this, arguments).replace('무기·보조무기·장갑·반지', '머리·갑옷·손·다리'); }; }
{ const A0 = IT_ACT; IT_ACT = function (a) { const m = /^svs(\d)_(\d+)$/.exec(a); if (!m || RSX.mode !== 'svp') return A0.apply(this, arguments); const g = selGear(), M = MATS(); if (!g || !g.sv || P.gold < 3000 || M.enh < 5) return true;
    const cls = g.cls || P.cls, sk = CLASSES[cls].forms[+m[1]].s[+m[2]], id = `${cls}:${m[1]}:${m[2]}`, K = svKinds(sk, g.rar === 4 ? 2 : 1).filter(v => !(g.sv.id === id && g.sv.v === v)); P.gold -= 3000; M.enh -= 5; g.sv = { id, v: K[Math.floor(rnd() * K.length)] };
    itRefresh(g); RSX.itRes = [`새겼습니다 · ${svTxt(g.sv)}`, 1]; sfx('level'); rsxRender(); return true; }; }
{ const G0 = gemTalk; gemTalk = function () { const r = G0.apply(this, arguments); try { const box = document.querySelector('#dlgActions'); if (box) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = '스킬 변형 새기기 (전설·신화 무기)'; b.onclick = () => { closeDialog(); rsxOpen('svp'); }; box.insertBefore(b, box.lastElementChild); } } catch (_) { } return r; }; }

/* ---------- 예전 장비 바꾸기: 한 번만 ----------
   무기·보조무기·장신구에 있던 세트는 스킬 변형으로 바뀌고, 잃는 세트 조각 대신 같은 세트의 방어구를 하나씩 돌려준다 */
const SV_TO = { weapon: 'head', offhand: 'armor', ring: 'feet', ear: 'hands', neck: 'head', belt: 'armor' };
function svConvert(it, give) { if (!it || !GEAR_OK(it)) return 0; let n = 0;
  if (it.set && !SV_SET.includes(it.slot)) { const set = it.set, to = SV_TO[it.slot], rar = it.rar; try { let g; IT_BUSY = 1; try { g = makeItem(to, it.ilvl, rar, it.cls || P.cls); } finally { IT_BUSY = 0; } g.set = set; const S = getSet(set); g.ln = rar === 4 && skSetSkill(set) ? skSetSkill(set).name : S ? S.n : g.ln; g.enh = it.enh || 0; g.sock = Math.max(g.sock || 0, 2); g.gems = g.gems || []; rebuildItem(g); give(g); } catch (e) { console.warn('sv give', e); }
    if (SV_SLOT.includes(it.slot) && /^sk:/.test(set)) { const id = set.slice(3), sk = svSkillOf({ id }), [c, f, i] = id.split(':'), t = sk && svStage(sk) >= 3 ? 2 : 1; if (it.rar === 5) it.rar = t === 2 ? 4 : 3; if (sk && it.rar === (t === 2 ? 4 : 3) && svSkills(c, +f, t).includes(+i)) { const K = svKinds(sk, t); it.sv = { id, v: K[Math.floor(rnd() * K.length)] }; } }   // 모으던 그 스킬의 변형으로
    it.set = null; if (it.rar === 5) it.rar = 4; n = 1; }
  if (!it.sv) { svGive(it, it.uq ? +it.uq.split(':')[1] : null); if (it.sv) n = 1; }
  if (n || (it.gems || []).some(Boolean)) rebuildItem(it); return n; }
{ const S0 = startGame; startGame = function () { const r = S0.apply(this, arguments);
    try { if (P && !Q.svMig) { const G = [], back = []; for (const k in P.gear) if (P.gear[k]) G.push(P.gear[k]); G.push(...P.bag); let n = 0; for (const it of G) n += svConvert(it, g => back.push(g));
        let left = 0; for (const g of back) { if (P.bag.length < BAG_MAX) P.bag.push(g); else if (typeof STASH !== 'undefined' && STASH.items.length < stashCap()) { STASH.items.push(g); left++; } else drops.push({ x: P.x + rnd(), y: P.y + rnd(), k: 'item', item: g, t: 0 }); } if (left) stashSave();
        Q.svMig = 1; if (n) { P.newItem = true; setTimeout(() => toast(`장비가 새로워졌습니다 · 전설·신화 무기에 스킬 변형${back.length ? ` · 세트 방어구 ${back.length}개를 돌려드렸어요` : ''}`, 'gold'), 3500); } recalc(); persist(); }
      if (typeof STASH !== 'undefined' && !STASH.sv) { const back = []; for (const it of STASH.items) svConvert(it, g => back.push(g)); STASH.items.push(...back); STASH.sv = 1; stashSave(); } } catch (e) { console.warn('sv mig', e); }
    return r; }; }
