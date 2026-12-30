
/* ===== 장비 개편 (2026-12-22) ====================================================================================
   ① 스킬 변형: 전설 무기·보조무기에는 1·2단계 공격 스킬을, 신화 무기·보조무기에는 3·4단계 공격 스킬을 바꾸는 옵션이 하나씩 붙는다.
      무기와 보조무기가 같은 스킬을 바꾸면 두 변형이 함께 터진다
   ② 세트는 머리 · 갑옷 · 손 · 다리 네 부위만. 스킬 세트의 효과(피해 +25% → 재사용 절반 → 기본 공격이 됨·정신력 소모 없음)는 방어구가 이어받는다
   ③ 사파이어에 MP 충전 % (정신력이 차오르는 모든 양이 그만큼 늘어남)
   변형으로 생기는 피해는 스킬 레벨·스킬 피해를 그대로 따라가고, 변형이 변형을 다시 부르지는 않는다 */
const SV_SLOT = ['weapon', 'offhand'], SV_SET = ['head', 'armor', 'hands', 'feet'];
const SV_LEG = '#ffb050', SV_MYT = '#ff7a6a';
const SVV = {};   // 예전 변형(갈래·메아리·연쇄…)은 2026-12-30 삭제. 이제 스킬마다 정해진 전설·신화 모습만 있다 (sf_body)
function svStage(sk) { const q = sk.req || 1; return q <= 2 ? 1 : q <= 4 ? 2 : q <= 7 ? 3 : 4; }
let svSkills = (cls, f) => Object.keys(SFV_T).filter(k => k.startsWith(`${cls}:${f}:`)).map(k => +k.split(':')[2]).sort((a, b) => a - b), svKinds = (sk, t) => [t === 1 ? 'xl' : 'xm'];
function svRoll(cls, t, f) { let fs = f == null ? (rnd() < .5 ? [0, 1] : [1, 0]) : [f, 1 - f];
  for (const g of fs) { const L = svSkills(cls, g, t); if (!L.length) continue; const i = L[Math.floor(rnd() * L.length)], K = svKinds(CLASSES[cls].forms[g].s[i], t); return { id: `${cls}:${g}:${i}`, v: K[Math.floor(rnd() * K.length)] }; } return null; }
const svSkillOf = sv => { const [c, f, i] = sv.id.split(':'); return CLASSES[c] && CLASSES[c].forms[+f] && CLASSES[c].forms[+f].s[+i]; };
const svTxt = sv => sfvTxt(sv);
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
let svCast = () => { };
function svHurt(x, y, r, mult, m0, o) { const s0 = SKM; SKM = m0; SV_BUSY++; try { for (const m of monsters) if (m.alive && !m.tamed && !m.ally && m !== (o && o.skip) && dxy(x, y, m.x, m.y) < r + m.def.r * .5) { dmgMonster(m, P.power * mult, { __sv: 1, __spl: 1, nofx: 1, color: (o && o.col) || '#ffd9a0' }); if (o && o.stun && m.alive && !(m.def.boss || m.def.sb)) m.stun = Math.max(m.stun || 0, o.stun); } } finally { SKM = s0; SV_BUSY--; } }
const svFx = (k, x, y, o) => { try { const A = ANIM[k]; if (!A) return null; const n = effects.length; effects.push(Object.assign({ type: 'anim', key: k, x, y, z: 0, t: 0, dur: A.n * A.ms / 1000, size: 120, flip: rnd() < .5, rot: 0, alpha: 1 }, o)); return effects[n]; } catch (_) { return null; } };
function svArc(a, b, m0) { PRC.q.push({ k: 'arc', x: a.x, y: a.y, z: Math.min(40, (a.def.h || 44) * .5), x2: b.x, y2: b.y, z2: Math.min(40, (b.def.h || 44) * .5), t0: time, d: .2, sd: rnd() * 1e6 }); prcSparks(b.x, b.y, 24, 0, 0, 4, time); const s0 = SKM; SKM = m0; SV_BUSY++; try { dmgMonster(b, P.power * .8, { __sv: 1, __spl: 1, nofx: 1, color: '#cfe4ff' }); } finally { SKM = s0; SV_BUSY--; } }
// 변형이 없는 다른 스킬을 쓰면 '방금 쓴 변형 스킬' 기억을 지운다
{ const U0 = useSkill; useSkill = function (i) { if (SV_LAST && P && !SV_ON[P.form + ':' + i]) SV_LAST = null; return U0.apply(this, arguments); }; }
// 연쇄 번개 줄기: 굵기가 들쭉날쭉한 꺾인 빛줄기 (흰 심 + 푸른 가장자리)
{ const T0 = window.btTop; window.btTop = c => { let L = null; for (let i = 0; i < PRC.q.length; i++) if (PRC.q[i].k === 'arc') { (L = L || []).push(PRC.q[i]); }
    if (T0) T0(c); if (!L) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const e of L) { const t = time - e.t0; if (t < 0 || t > e.d) continue; const k = 1 - t / e.d, x0 = isoX(e.x, e.y), y0 = isoY(e.x, e.y) - e.z, x1 = isoX(e.x2, e.y2), y1 = isoY(e.x2, e.y2) - e.z2, D = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / D, ny = (x1 - x0) / D, R = mulberry32((e.sd + Math.floor(t * 40) * 77) | 0), n = Math.max(7, Math.round(D / 6)), P0 = []; let wk = 0;
      for (let q = 0; q <= n; q++) { const u = q / n; wk = wk * .8 + (R() - .5) * 8; const w = wk * Math.sin(Math.PI * u) * 1.5; P0.push([x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w]); }
      for (const [w, col, al] of [[7, '80,130,255', .16], [2.2, '165,200,255', .5], [.9, '250,252,255', .95]]) { c.strokeStyle = `rgba(${col},${al * k})`; c.lineWidth = w * (.7 + R() * .5); c.beginPath(); P0.forEach((p, q) => q ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      const b = P0[Math.floor(n * .55)], an = Math.atan2(y1 - y0, x1 - x0) + (R() < .5 ? .7 : -.7); c.strokeStyle = `rgba(190,215,255,${.5 * k})`; c.lineWidth = .9; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] + Math.cos(an) * 9 + (R() - .5) * 5, b[1] + Math.sin(an) * 9); c.lineTo(b[0] + Math.cos(an) * 19, b[1] + Math.sin(an) * 19 + (R() - .5) * 6); c.stroke(); }
    c.restore(); }; }

/* ---------- 설명 · 스킬 창 ---------- */
{ const T0 = itemTip; itemTip = function (it) { let h = T0.apply(this, arguments); if (it) sfvFix(it); if (!it || !it.sv || !SFV_T[it.sv.id] || !svSkillOf(it.sv)) return h; const my = it.rar === 4, sk = svSkillOf(it.sv), [, f] = it.sv.id.split(':');
    const add = `<div class="sec" style="color:${my ? SV_MYT : SV_LEG}">&lt;${my ? '신화' : '전설'} 스킬 · ${svStage(sk)}단계&gt;</div><ul><li style="color:${my ? '#ffb0a0' : '#ffd9a0'}">${svTxt(it.sv)}</li><li class="mute">${formName(it.sv.id.split(':')[0], +f)} 형태에서 이 스킬을 쓸 때</li></ul>`;
    let at = -1; for (const s of ['<div class="sec" style="color:#ffb050">&lt;전설', '<div class="sec" style="color:#ffcf6a">', '<div class="sec" style="color:#ff6a6a">', '<div class="sec" style="color:#c8a8ff">', '<div class="sec">&lt;설명&gt;']) { at = h.indexOf(s); if (at >= 0) break; }
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add; }; }
{ const S0 = skTierTxt; skTierTxt = function (f, i) { const r = S0.apply(this, arguments), V = P && SV_ON[f + ':' + i]; return V ? r + V.vs.map(v => ` <b style="color:${SVV[v].t === 2 ? SV_MYT : SV_LEG}" title="${SVV[v].tx}">◆ ${SVV[v].n}</b>`).join('') : r; }; }

/* ---------- 세공사: 스킬 변형 새기기 ---------- */
IT_PANELS.svp = function () { const it = selGear(), ok = it && (sfvFix(it), it.sv) && SFV_T[it.sv.id] && svSkillOf(it.sv), M = MATS(), my = ok && it.rar === 4, pay = P.gold >= 3000 && M.enh >= 5; let rows = '';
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
