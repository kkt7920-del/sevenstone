/* ===== 2026-12-26 전리품 줍기 (휴대폰) =====
   1. 바닥의 장비가 쓰러진 보스·마을 사람보다 먼저 눌린다. 이름표와 그림 어디를 눌러도 되고, 손가락은 조금 빗나가도 알아듣는다
   2. 누르다 손가락이 살짝 밀려도 엉뚱한 곳으로 걷지 않고, 발이 닿지 않는 자리의 장비는 손으로 끌려온다
   3. 보스가 떨어뜨린 장비는 시신 위에 겹치지 않고 걸어갈 수 있는 둘레에 하나씩 놓이며, 그 방에 있는 동안 사라지지 않는다 */
const LZ = { sx: 0, sy: 0, cx: 0, cy: 0, touch: 0, d0: 0, t0: 0 };
cv.addEventListener('pointerdown', e => { LZ.touch = e.pointerType !== 'mouse'; LZ.sx = LZ.cx = e.clientX; LZ.sy = LZ.cy = e.clientY; }, true);
cv.addEventListener('pointermove', e => { LZ.cx = e.clientX; LZ.cy = e.clientY; }, true);
const lzItem = d => d && d.k === 'item' && !d.got;
function lzAt(px, py) {   // 누른 자리의 장비: 이름표 → 그림, 손가락이면 둘레까지
  let best = null, bs = 1; let k = 1; try { k = Math.max(.35, Math.abs(ctx.getTransform().a) * cv.getBoundingClientRect().width / cv.width) || 1; } catch (_) { } const pad = LZ.touch ? Math.min(26, 15 / k) : 3;
  const hit = (d, x0, y0, x1, y1, w) => { const dx = Math.max(x0 - px, 0, px - x1), dy = Math.max(y0 - py, 0, py - y1), q = Math.hypot(dx, dy) / pad; if (q >= 1) return; const s = q * .8 + w + Math.min(.15, Math.hypot(px - (x0 + x1) / 2, py - (y0 + y1) / 2) / 900); if (s < bs || !best) { bs = s; best = d; } };
  if (typeof LBL === 'object') for (const r of LBL.r) if (lzItem(r[3]) && drops.includes(r[3])) hit(r[3], r[0] - r[2] / 2, r[1] - 12, r[0] + r[2] / 2, r[1] + 4, 0);
  for (const d of drops) if (lzItem(d)) { const x = isoX(d.x, d.y), y = isoY(d.x, d.y); hit(d, x - 17, y - 34, x + 17, y + 8, .05); }
  return best;
}
function lzGo(d) { P.loot = d; P.target = null; P.pick = null; P.interact = null; P.path = null; P.moveTo = { x: d.x, y: d.y }; LZ.t0 = time; LZ.d0 = dxy(d.x, d.y, P.x, P.y); effects.push({ type: 'click', x: d.x, y: d.y, t: 0, dur: .4 }); if (P.bag.length >= BAG_MAX) toast('가방이 가득 찼습니다', 'red'); }
{ const hc = handleClick; handleClick = function () {
    try { if (P && P.alive && !CS.on && drops.length) { const px = pointer.x, py = pointer.y; let d = lzAt(px, py);
        if (d && d !== lootAt(px, py) && monsterAt(px, py)) d = null;   // 싸우는 중에는 빗나간 손가락보다 적이 먼저
        if (d && TGM.on && zoneId === tgK().zone && Math.hypot(px - isoX(TGM.x, TGM.y), py - isoY(TGM.x, TGM.y) + 14) < 18) d = null;   // 보석을 똑바로 누르면 보석
        if (!d && zoneId === 'c1throne' && Q.btBody && !monsters.some(m => m.alive && m.bt)) { const b = Q.btBody, bx = isoX(b.x, b.y), by = isoY(b.x, b.y);   // 바르톨 둘레에 장비가 남아 있으면 말 대신 줍기
          if (Math.abs(px - bx) < 62 && py > by - 46 && py < by + 22 && !(TGM.on && Math.hypot(px - isoX(TGM.x, TGM.y), py - isoY(TGM.x, TGM.y) + 14) < 40)) { let q = 1e9; for (const o of drops) if (lzItem(o) && dxy(o.x, o.y, b.x, b.y) < 4.2) { const s = Math.hypot(px - isoX(o.x, o.y), py - isoY(o.x, o.y) + 12); if (s < q) { q = s; d = o; } } } }
        if (d) { lzGo(d); return; } } } catch (e) { console.warn('lz', e); }
    return hc.apply(this, arguments); }; }
{ const up = update; update = function (dt) { const r = up.apply(this, arguments);
    try { const d = P && P.loot; for (const o of drops) if (o.keep && o.t > 60) o.t = 60;
      if (lzItem(d) && drops.includes(d) && P.alive && P.bag.length < BAG_MAX) {
        const far = Math.hypot(LZ.cx - LZ.sx, LZ.cy - LZ.sy) > 30, joy = (typeof JOY === 'object' && JOY.on && Math.hypot(JOY.x, JOY.y) > .22) || keys.up || keys.down || keys.left || keys.right;
        if ((pointer.down && far) || P.target || P.interact) P.loot = null;
        else { if (!joy && P.moveTo && dxy(P.moveTo.x, P.moveTo.y, d.x, d.y) > .3) { P.moveTo = { x: d.x, y: d.y }; P.path = null; }   // 손가락이 조금 밀려도 가던 장비로
          const q = dxy(d.x, d.y, P.x, P.y); if (q < LZ.d0 - .12) { LZ.d0 = q; LZ.t0 = time; }
          if (q < 7 && time - LZ.t0 > .7) { const k = Math.min(1, dt * 9 / Math.max(.4, q)); d.x += (P.x - d.x) * k; d.y += (P.y - d.y) * k; } } } } catch (_) { }
    return r; }; }
// 보스의 장비를 시신 둘레, 걸어갈 수 있는 곳에 하나씩 놓는다
{ const k0 = kill; kill = function (m) { const was = m && m.alive, old = was ? new Set(drops) : null, r = k0.apply(this, arguments);
    try { if (was && !m.alive && m.def && (m.def.boss || m.bt) && !m.btMin && !m.ally && P) { const N = drops.filter(d => d.k === 'item' && !old.has(d)); if (N.length) {
          const C = []; for (let a = 0; a < 24; a++) for (const R of [1.7, 2.6, 3.5]) { const x = m.x + Math.cos(a / 24 * 6.283) * R, y = m.y + Math.sin(a / 24 * 6.283) * R; if (!blockedAt(x, y) && !solidAt(x, y)) C.push({ x, y, s: dxy(x, y, P.x, P.y) + R * .3 }); } C.sort((a, b) => a.s - b.s);
          const U = drops.filter(d => d.k === 'item' && old.has(d)).map(d => [d.x, d.y]); let tries = 0;
          for (const d of N) { d.keep = 1; for (const c of C) { if (c.u || U.some(u => dxy(u[0], u[1], c.x, c.y) < 1.15)) continue; let p = c.s < 1.4; if (!p && tries++ < 14) { try { const q = findPath(P.x, P.y, c.x, c.y); p = !!(q && q.length); } catch (_) { } } if (!p) { c.u = 1; continue; } c.u = 1; d.x = c.x; d.y = c.y; U.push([c.x, c.y]); break; } } } } } catch (e) { console.warn('lz drop', e); }
    return r; }; }
