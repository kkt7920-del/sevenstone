/* ===== 2026-12-15 몬스터 처치 임팩트: 폭발하며 사라짐 =====
   예전엔 죽을 때 연기(fx_smoke)와 피어오르는 푸른 연기 알갱이만 나와 맥이 빠졌다. 그걸 빼고 짧은 경직 · 흰 섬광 · 불꽃 폭발
   · 쾅 소리 · 튀는 불티 · 작은 화면 흔들림으로 바꾼다. 피와 조각난 시체는 없다: 몸은 폭발 빛 속에서 빠르게 사라진다.
   큰 보스(def.boss)와 부서지는 물건(def.brk)은 원래 연출을 그대로 둔다. 정예·굴 주인·이야기 보스는 더 세게. */
let dkGate = -9, dkN = 0;
function dkImpact(m) {
  // 폭발하며 죽는다: 피도, 조각난 시체도 없다. 몸은 흰빛으로 번쩍인 뒤 불꽃 속에서 빠르게 사라진다.
  const big = !!(m.def.elite || m.ep || m.c1lord || m.def.sb), r = m.def.r || 1, h = m.def.h || 60, z = h * .45;
  const sc = Math.min(1.7, .75 + r * .28) * (big ? 1.35 : 1);
  m.dkPop = 1;   // the body burns away fast (see the update below)
  // hit-stop, shake and the boom, gated so a sweep through a crowd doesn't stutter or roar
  if (time - dkGate > .14) { dkGate = time; dkN = 0; stopFrame(big ? .11 : .06); shake(big ? 5 : 2.6); sfx('boom'); }
  else if (++dkN < 3) shake(2.8);
  if (big) flash(.18, '255,214,160');
  // white core, then the fireball
  const n0 = effects.length; fx('fx_hit', m.x, m.y, { z, size: 120 * sc, dur: .3, silent: true, quiet: true });
  const e = effects.length > n0 ? effects[effects.length - 1] : null; if (e) later(.13, () => { e.t = e.dur + 1; });
  fx('fx_explosion', m.x, m.y, { z: z * .7, size: 150 * sc, silent: true, quiet: true });
  ring(m.x, m.y, .5 + r * .25, 'rgba(255,244,220,.95)', .15, 5);
  ring(m.x, m.y, (1 + r * .3) * (big ? 1.4 : 1), 'rgba(255,150,60,.8)', .34, 3);
  // embers flung out and falling (no dark chunks)
  const nS = big ? 22 : 14;
  for (let i = 0; i < nS; i++) {
    const a = rnd() * TAU, s = 2 + rnd() * 4.5;
    particle({ x: m.x, y: m.y, z: z + (rnd() - .5) * 16, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: 40 + rnd() * 130, grav: 300,
      life: .22 + rnd() * .3, size: 1.8 + rnd() * 2.2, color: ['#fff4d8', '#ffd27a', '#ff9a3c'][i % 3], glow: true });
  }
}
{ const kl = kill; kill = function (m) {
    if (!m || !m.def || !m.alive || m.def.boss || m.def.brk || m.ally || m.tamed) return kl.apply(this, arguments);
    // the old death: one fx_smoke plus 14 pale-blue puffs that drift up (rgba(190,205,220,.7), grav<0). Drop both.
    const f0 = fx, p0 = particle; let ate = false;
    fx = function (k) { if (k === 'fx_smoke' && !ate) { ate = true; return; } return f0.apply(this, arguments); };
    particle = function (o) { if (o && o.color === 'rgba(190,205,220,.7)' && o.grav < 0) return; return p0.apply(this, arguments); };
    let r; try { r = kl.apply(this, arguments); } finally { fx = f0; particle = p0; }
    try { if (P) dkImpact(m); } catch (_) { }
    return r; }; }
// the body burns away inside the blast: its death runs three times as fast, so it fades out in about 0.2 s
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    if (!m.alive && m.dkPop) m.dead += dt * 2;
    return um.apply(this, arguments); }; }

/* ===== 2026-12-15 한 마리를 치면 가까이 있는 녀석들도 달려온다 =====
   맞은 몬스터 둘레 6칸 안(같은 무리면 10칸 안)의 몬스터가 함께 싸움에 붙는다. 큰 보스·굴 주인·이야기 보스·부서지는 물건은
   자기 연출대로 깨어나야 하므로 끌려오지 않는다. 같은 몬스터가 계속 맞아도 0.5초에 한 번만 부른다. */
function dkCall(m) {
  if (!m || !m.def || m.def.brk || m.ally || m.tamed) return;
  if ((m.dkCallT || 0) > time) return; m.dkCallT = time + .5;
  for (const o of monsters) {
    if (o === m || !o.alive || o.aggro || o.ally || o.tamed || o.def.boss || o.def.brk || o.c1lord || o.def.sb) continue;
    const d = dxy(o.x, o.y, m.x, m.y);
    if (d < 6 || (m.pack && o.pack === m.pack && d < 10)) { o.aggro = true; o.returning = false; o.sleep = false; o.dkPull = time + 4; }
  }
}
{ const dm = dmgMonster; dmgMonster = function (m, base, o) {
    const was = m && m.alive, r = dm.apply(this, arguments);
    if (was && !(o && o.ally && !P.alive)) try { dkCall(m); } catch (_) { }
    return r; }; }
// a called monster keeps coming for a few seconds even if the player hits from farther than it would notice by itself
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    const r = um.apply(this, arguments);
    if (m.alive && !m.aggro && (m.dkPull || 0) > time && P && P.alive && dxy(m.x, m.y, m.hx ?? m.x, m.hy ?? m.y) < 20) { m.aggro = true; m.returning = false; }
    return r; }; }
