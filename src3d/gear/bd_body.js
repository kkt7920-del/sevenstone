/* ===== 2026-12-25 몸이 겹치지 않게 (규디 요청) =====
   걸어 들어가면 몬스터 한가운데에 겹쳐 서던 것. 가까이 붙으면 몬스터가 옆으로 밀려나고, 보스처럼 큰 몸은 주인공이 비켜선다.
   대시·도약·기술 이동 중에는 막지 않는다. 벽에 몰린 몬스터는 천천히 비집고 지나갈 수 있어 갇히지 않는다. */
function bdGap(m) { const d = m.def, r = d.r || .5, g = Math.min(1.5, r * .7 + .42); return d.range > 0 ? Math.min(g, Math.max(.5, d.range * .92)) : g; }
function bdStep(dt) {
  if (!P || !P.alive || P.dash || P.leap || P.z > 4 || P.spin > 0) return; const mx = 5.5 * dt;
  for (const m of monsters) { if (!m.alive || m.dead > 0 || m.z > 6 || /^brk_/.test(m.type) || m.leap || m.dash) continue; const g = bdGap(m); let dx = m.x - P.x, dy = m.y - P.y; if (dx > g || dx < -g || dy > g || dy < -g) continue; let d = Math.hypot(dx, dy); if (d >= g) continue;
    if (d < .02) { dx = P.fdx || 1; dy = P.fdy || 0; d = Math.hypot(dx, dy) || 1; } const ux = dx / d, uy = dy / d, need = Math.min(mx, g - Math.min(g, Math.hypot(m.x - P.x, m.y - P.y)));
    const free = !m.def.boss && m.def.spd > 0; let done = 0;
    if (free) for (const a of [0, .7, -.7]) { const c = Math.cos(a), s = Math.sin(a), x = m.x + (ux * c - uy * s) * need, y = m.y + (ux * s + uy * c) * need; if (canStand(x, y, true)) { m.x = x; m.y = y; done = 1; break; } }
    if (!done) { const n = free ? need * .35 : need; for (const a of [0, .7, -.7, 1.3, -1.3]) { const c = Math.cos(a), s = Math.sin(a), x = P.x - (ux * c - uy * s) * n, y = P.y - (ux * s + uy * c) * n; if (canStand(x, y)) { P.x = x; P.y = y; break; } } } } }
{ const U = updPlayer; updPlayer = function (dt) { const r = U.apply(this, arguments); try { bdStep(dt || 0); } catch (_) { } return r; }; }
