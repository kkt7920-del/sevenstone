/* ===== 2026-12-30 조련사 강화 =====
   · 새 몬스터 전부에 길들였을 때의 능력치 보너스와 고유 기술을 준다 (속성·특성표 MTR에서 뽑는다)
   · 야수의 피해를 올리고, 야수는 주인과 함께 자란다 (생명력·방어)
   · 야수가 하나도 없을 때 보통 몬스터 길들이기는 반드시 성공한다
   · 정령사: 초반 힘과 우두머리 상대 정령 피해를 올린다 */
{
  const BY = {   // 특성 → 기술 [이름, 방식, 값]
    bite: c => ['물어뜯기', 'bleed', { m: 2, dps: .6, dur: 4, col: c }], flurry: c => ['연속 베기', 'multi', { n: 4, m: .8, col: c }], cleave: c => ['휩쓸어 베기', 'cone', { r: 2.8, m: 2, col: c }],
    smash: c => ['내려찍기', 'aoe', { r: 2, m: 2, at: 't', o: { stun: 1.2 }, col: c, fx: 'fx_dust' }], charge: c => ['들이받기', 'dash', { m: 2.4, o: { knock: 5 }, col: c }], thrust: c => ['꿰뚫기', 'line', { len: 4, m: 2.1, col: c }],
    arrow: c => ['세 발 쏘기', 'shots', { n: 3, m: 1.1, col: c }], rock: c => ['바위 던지기', 'aoe', { r: 1.8, m: 1.9, at: 't', o: { stun: 1 }, col: c, fx: 'fx_dust' }], burst: c => ['힘 터뜨리기', 'aoe', { r: 2.3, m: 1.9, at: 't', col: c, fx: 'fx_nova' }],
    grab: c => ['끌어당기기', 'pull', { r: 4.2, m: 1.4, stun: 1, col: c }], hands: c => ['땅속의 손', 'aoe', { r: 2.2, m: 1.3, at: 't', o: { stun: 1.8 }, col: c, fx: 'fx_dark' }], thirst: c => ['생기 빨기', 'bite', { m: 2, heal: .15, col: c }],
    spit: c => ['오물 뱉기', 'dot', { r: 2, m: .8, dps: .6, dur: 4, at: 't', col: c, fx: 'fx_smoke' }], web: c => ['거미줄 덮기', 'aoe', { r: 2, m: 1.1, at: 't', o: { stun: 2 }, col: c, fx: 'fx_dust' }], sand: c => ['모래 끼얹기', 'aoe', { r: 2.2, m: 1.5, at: 't', o: { chill: 3 }, col: c, fx: 'fx_dust' }],
    whip: c => ['채찍 후리기', 'cone', { r: 3.2, m: 1.8, o: { stun: .6 }, col: c }], steal: c => ['틈새 찌르기', 'exec', { m: 1.8, low: .35, mult: 2, col: c }], pinch: c => ['집게 조르기', 'single', { m: 2.4, o: { stun: 1.2 }, col: c }], sleep: c => ['졸음 가루', 'aoe', { r: 2.2, m: 1, at: 't', o: { stun: 2 }, col: c, fx: 'fx_smoke' }],
    0: c => ['기운 폭발', 'aoe', { r: 2.4, m: 1.9, at: 't', col: c, fx: 'fx_nova' }]
  };
  const EL = { fire: ['불', { pow: .08 }, '공격력 +8%'], water: ['물', { hp: .12 }, '생명력 +12%'], ice: ['얼음', { hp: .12 }, '생명력 +12%'], wind: ['바람', { haste: .09 }, '공격 속도 +9%'], bolt: ['번개', { crit: .05 }, '치명타 +5%'], earth: ['대지', { armor: 22 }, '방어 +22'], light: ['빛', { mp: .2 }, '정신력 +20%'], dark: ['어둠', { crit: .05 }, '치명타 +5%'], blood: ['피', { pow: .08 }, '공격력 +8%'], poison: ['독', { haste: .08 }, '공격 속도 +8%'] };
  for (const t in MT) { const R = MTR[t], d = MT[t]; if (!R || d.brk) continue; const e = EL[R[0]] || EL.earth, c = (MTE[R[0]] || [, , '#c8e88a'])[2], big = d.boss || d.elite;
    if (!PET_BONUS[t]) { const o = {}; for (const k in e[1]) o[k] = +(e[1][k] * (big ? 1.6 : 1)).toFixed(3); PET_BONUS[t] = Object.assign(o, { txt: big ? e[2].replace(/\d+/, n => Math.round(n * 1.6)) : e[2] }); }
    if (!PET_SP[d.spr || t]) { const q = (BY[R[1]] || BY[0])(c); if (big) { q[0] = (e[0] === '빛' ? '빛의 ' : e[0] + '의 ') + '일격'; q[1] = 'aoe'; q[2] = { r: 2.8, m: 2.8, at: 't', o: { stun: 1 }, col: c, fx: 'fx_nova' }; } PET_SP[d.spr || t] = q; } }
}
// 야수: 피해 1.9배, 레벨이 오를수록 더. 주인 레벨을 따라 자란다
const TMB = { pet: 1.9, spb: 2.2 };
{ const p0 = petMods; petMods = function () { const M = p0.apply(this, arguments); M.dmg *= TMB.pet; return M; }; }
{ const s0 = spawnPet; spawnPet = function (type, lvl, hf) { if (OLD_MON.has(type)) type = 'wolf1'; return s0.call(this, type, Math.max(lvl || 1, P.lvl - 1), hf); }; }
{ const s0 = syncPets; syncPets = function () { if (P && P.pets) for (const r of P.pets) if (OLD_MON.has(r.type)) { r.type = 'wolf1'; }
    const r = s0.apply(this, arguments); if (P && P.cls === 'tamer') for (const a of allies) if (a.kind === 'pet' && !a.dead && a.lvl < P.lvl - 1) { const f = a.hp / a.maxhp, k0 = 1 + .28 * (a.lvl - 1), k1 = 1 + .28 * (P.lvl - 2); a.maxhp = Math.round(a.maxhp * k1 / k0); a.hp = a.maxhp * f; a.armor += 2 * (P.lvl - 1 - a.lvl); a.lvl = P.lvl - 1; if (a.rec) a.rec.lvl = a.lvl; } return r; }; }
// 첫 야수는 반드시 길들여진다 (보스·정예 제외)
setTimeout(() => { const s = CLASSES.tamer.forms[0].s.find(q => q && q.name === '테이밍'); if (!s) return; const t0 = s.fn; s.desc += ' · 데리고 있는 야수가 없으면 보통 몬스터는 반드시 길들여짐 · 야수는 나와 함께 자람';
  s.fn = function (a, lv) { const t = P.target; if (petAllies().length || (P.pets || []).length || (t && t.alive && (t.def.boss || t.def.elite))) return t0.apply(this, arguments);
    for (let n = 0; n < 40; n++) { const f0 = floaters.length, e0 = effects.length, r = t0.apply(this, arguments); if (r === false || petAllies().length) return r; if (n < 39) { floaters.length = f0; effects.length = e0; } } }; }, 2200);
// 정령사
{ const R0 = recalc; recalc = function () { const r = R0.apply(this, arguments); if (P && P.cls === 'tamer' && P.form === 1 && P.lvl < 14) { const k = 1 + 1.1 * (14 - P.lvl) / 13; P.power *= k; if (P.mpow) P.mpow *= k; } return r; }; }
{ const d0 = dmgMonster; dmgMonster = function (m, b, o) { if (P && P.cls === 'tamer' && P.form === 1 && m && m.def && m.def.boss) b *= o && o.ally ? TMB.spb : 1.5; return d0.call(this, m, b, o); }; }
