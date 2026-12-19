/* ===== 2026-12-15 NPC 그림자 =====
   NPC 발밑 그림자가 반지름 12·옅은 농도라 어두운 돌바닥에서 거의 안 보여 사람이 떠 보였다.
   발밑에 부드럽게 퍼지는 진한 그림자(가운데 진하고 가장자리로 사라짐)를 한 겹 더 깐다. 오르나·미로처럼 따로 그리는 NPC도. */
function npcShadow(c, n, R) {
  const x = isoX(n.x, n.y), y = isoY(n.x, n.y) + 1.5;
  c.save(); c.translate(x, y); c.scale(1, .42);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.45, 'rgba(0,0,0,.36)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();
}
for (const [fn, R] of [['drawNpc', 24], ['drawOrna', 22], ['drawMiro', 25]]) {
  const f0 = window[fn]; if (typeof f0 !== 'function') continue;
  window[fn] = function (c, n) { try { if (!n.atl) npcShadow(c, n, R); } catch (_) { } return f0.apply(this, arguments); };
}

/* ===== 2026-12-15 미러 레기온: 분신이 나타나고 사라질 때 연기 대신 푸른 거울빛 =====
   (몬스터 처치 연기를 없앤 것과 맞춤) 나타날 때 빛기둥·고리·거울 조각, 사라질 때 조각이 흩어지며 사라짐 */
function lgShards(x, y, n, up) {
  ring(x, y, .8, 'rgba(170,210,255,.95)', .28, 4);
  fx('fx_hit', x, y, { z: 30, size: 120, dur: .22, silent: true, quiet: true });
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, sp = 1.2 + rnd() * 2.4;
    particle({ x, y, z: 14 + rnd() * 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .6, vz: up ? 80 + rnd() * 120 : 20 + rnd() * 60, grav: up ? 160 : 60,
      life: .35 + rnd() * .35, size: 2 + rnd() * 2.5, color: rnd() < .5 ? '#dff0ff' : '#8fc2ff', glow: true }); }
}
{ const sl = skLegion; skLegion = function () {
    const f0 = fx; fx = function (k, x, y) { if (k === 'fx_smoke') { lgShards(x, y, 14, true); return; } return f0.apply(this, arguments); };
    try { return sl.apply(this, arguments); } finally { fx = f0; } }; }
// the clones' own spawn callbacks run later (later()), so swap the smoke there too while a clone is being made or leaving
{ const cu = LINE_FX.clone; LINE_FX.clone = function (e, dt) {
    const f0 = fx; fx = function (k, x, y) { if (k === 'fx_smoke') { lgShards(x, y, 16, false); return; } return f0.apply(this, arguments); };
    try { return cu.apply(this, arguments); } finally { fx = f0; } }; }
{ const lt = later; later = function (t, fn) { if (typeof fn === 'function' && /fx_smoke[\s\S]*k: 'clone'/.test(String(fn))) {
      const g = fn; fn = function () { const f0 = fx; fx = function (k, x, y) { if (k === 'fx_smoke') { lgShards(x, y, 14, true); return; } return f0.apply(this, arguments); }; try { return g.apply(this, arguments); } finally { fx = f0; } }; }
    return lt.call(this, t, fn); }; }
