/* ===== 2026-12-14 퀘스트 방향 화살표: 지금 할 일의 목표 쪽으로 플레이어 발밑에 금빛 화살표 ===== */
// 목표가 다른 지역이면 그 지역으로 가는 출구를, 처치 임무면 가장 가까운 대상 괴물을, 대화면 그 사람을 가리킨다. 가까이 오면 사라진다
function qaZoneRoute(to) {   // the portal here that leads (directly, or first step of the shortest way through the 하울 roads) toward `to`
  const ps = statics.filter(o => o.k === 'portal' && o.to);
  const direct = ps.find(o => o.to === to); if (direct) return direct;
  if (typeof C1_GATES === 'undefined' || !C1_GATES[zoneId]) return ps.find(o => o.to === 'c1town' || o.to === 'mist') || null;
  const prev = { [zoneId]: null }, q = [zoneId];
  while (q.length) { const z = q.shift(); if (z === to) break; for (const g of Object.values(C1_GATES[z] || {})) { const nz = g[2]; if (nz in prev || !C1_GATES[nz]) continue; prev[nz] = z; q.push(nz); } }
  let z = C1_GATES[to] ? to : 'c1town'; if (!(z in prev)) return ps.find(o => o.to === 'c1town') || null;
  while (prev[z] && prev[z] !== zoneId) z = prev[z];
  return ps.find(o => o.to === z) || null;
}
function qaTarget() {
  if (!P || !Q || !P.alive) return null;
  const s = storyCur(), here = (ZONE.npcs || []), npcAt = id => { const n = here.find(x => x.id === id); return n ? [n.x, n.y] : null; };
  const homeZone = () => (C1_GATES && C1_GATES[zoneId]) || zoneId === 'c1town' ? 'c1town' : 'mist';
  const toZone = z => { const p = qaZoneRoute(z); return p ? [p.ax ?? p.x, p.ay ?? p.y] : null; };
  if (!s) return npcAt('orna') || toZone(homeZone());   // chapter walked: back to 오르나
  if (s.t === 'talk') return npcAt(s.npc) || toZone(s.zone || homeZone());
  if (s.t === 'read' || s.t === 'go') return s.zone === zoneId ? storyXY(s) : toZone(s.zone);
  if (s.t === 'purify') return (zoneId === 'c1town' || zoneId === 'mist') ? [BELL.x, BELL.y] : toZone(homeZone());
  if (s.t === 'kill') {
    if (s.zone && s.zone !== zoneId) return toZone(s.zone);
    let best = null, bd = 1e9; for (const m of monsters) { if (!m.alive || m.tamed || m.ally) continue; if (s.far && dxy(m.x, m.y, 24, 24) < TOWN_R + 1) continue; const d = dxy(P.x, P.y, m.x, m.y); if (d < bd) { bd = d; best = m; } }
    return best ? [best.x, best.y] : null;
  }
  return null;
}
let QA = { t: 0, tgt: null, a: 0, ang: null };
function qaDraw(c) {
  if (!P || !started) return;
  if (time - QA.t > .25) { QA.t = time; try { QA.tgt = qaTarget(); } catch (_) { QA.tgt = null; } }
  const T = QA.tgt, d = T ? dxy(P.x, P.y, T[0], T[1]) : 0, on = T && d > 2.6 && P.alive && !paused();
  QA.a += ((on ? 1 : 0) - QA.a) * .12; if (QA.a < .02 || !T) return;
  const want = Math.atan2(T[1] - P.y, T[0] - P.x); if (QA.ang == null) QA.ang = want;
  let da = want - QA.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; QA.ang += da * .2;   // turns smoothly
  const ux = Math.cos(QA.ang), uy = Math.sin(QA.ang), nx = -uy, ny = ux, pz = P.z || 0;
  const W = (f, s) => [isoX(P.x + ux * f + nx * s, P.y + uy * f + ny * s), isoY(P.x + ux * f + nx * s, P.y + uy * f + ny * s)];
  const pulse = .5 + .5 * Math.sin(time * 4);
  c.save(); c.lineJoin = 'round';
  // two chevrons that flow outward, then the main arrow head
  for (let k = 0; k < 2; k++) { const f = .95 + ((time * .9 + k * .5) % 1) * .35, al = QA.a * (.55 - Math.abs(((time * .9 + k * .5) % 1) - .5)) ;
    const a = W(f, -.32), b = W(f + .28, 0), e = W(f, .32);
    c.globalAlpha = Math.max(0, al); c.strokeStyle = 'rgba(255,226,150,1)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.stroke(); }
  const t1 = W(2.05, 0), l = W(1.55, -.42), m = W(1.68, 0), r = W(1.55, .42);
  c.globalAlpha = QA.a * .85;
  c.fillStyle = 'rgba(30,20,8,.55)'; c.beginPath(); c.moveTo(t1[0], t1[1] + 2); c.lineTo(l[0], l[1] + 2); c.lineTo(m[0], m[1] + 2); c.lineTo(r[0], r[1] + 2); c.closePath(); c.fill();   // a soft shadow under it
  const g = c.createLinearGradient(m[0], m[1], t1[0], t1[1]); g.addColorStop(0, '#c8902e'); g.addColorStop(1, '#ffe7a6');
  c.fillStyle = g; c.strokeStyle = `rgba(255,244,210,${.6 + .4 * pulse})`; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(t1[0], t1[1]); c.lineTo(l[0], l[1]); c.lineTo(m[0], m[1]); c.lineTo(r[0], r[1]); c.closePath(); c.fill(); c.stroke();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = QA.a * (.18 + .14 * pulse); c.fill();
  c.restore();
}
{ const g0 = btGround; btGround = function (c) { g0.apply(this, arguments); try { qaDraw(c); } catch (_) { } }; }
