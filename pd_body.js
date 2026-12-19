/* ===== 2026-12-14 공격 명령: 동료가 순간이동하지 않고 표적까지 흙먼지를 일으키며 빠르게 달려가 덮친다 ===== */
function petDash(p, t, onHit) { p.dash = { t, onHit, t0: time, spd: 11 + Math.min(4, dist(p, t) * .5) }; p.focus = t; p.tgt = t; p.path = null; }
{ const UA = updAllies; updAllies = function (dt) {
    for (const p of allies) { const D = p.dash; if (!D) continue; if (p.dead) { p.dash = null; continue; }
      const t = D.t; if (!t.alive || time - D.t0 > 1.8) { p.dash = null; continue; }
      const dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1e-3, reach = (t.def.r || .4) + (p.def.r || .4) * .6 + .1;
      p.sdx = dx - dy; p.sdy = (dx + dy) * .5; p.face = Math.sign(p.sdx) || p.face; p.fx = p.face;
      if (d <= reach) { p.dash = null; p.actT = 0; p.lunge = .22; p.cd = Math.max(p.cd, .5); try { D.onHit && D.onHit(); } catch (_) { } continue; }
      const st = Math.min(d - reach, D.spd * dt), nx = p.x + dx / d * st, ny = p.y + dy / d * st;
      if (canStand(nx, ny, true)) { p.x = nx; p.y = ny; } else if (time - D.t0 > .35) { petClose(p, t); }   // something in the way: leap the rest as before
      p.mv = .15; p.cd = Math.max(p.cd, .15);
      if (rnd() < .7) particle({ x: p.x - dx / d * .35, y: p.y - dy / d * .35, z: 2, vx: (rnd() - .5) * .7, vy: (rnd() - .5) * .7, vz: 16 + rnd() * 12, grav: 40, life: .45, size: 4 + rnd() * 3, color: 'rgba(150,125,95,.5)' });   // dust kicked up
    }
    const held = allies.filter(p => p.dash).map(p => [p, p.x, p.y]);
    const r = UA.apply(this, arguments);
    for (const [p, x, y] of held) if (p.dash && !p.dead) { p.x = x; p.y = y; p.mv = .15; }   // while dashing, the usual walking doesn't pull it about
    return r; }; }
