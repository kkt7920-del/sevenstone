/* ===== 2026-12-14 하울 마을 손질: 행상인 미로는 상점 앞에, 무너진 집 하나는 세공소가 되고 세공사 브람이 그 앞에 선다 ===== */
{ const g0 = ZONES.c1town.gen; ZONES.c1town.gen = function () { const r = g0.apply(this, arguments);
    const stand = (x, y) => { if (canStand(x, y, false)) return [x, y]; const o = nearestOpen(x, y, false); return o ? [o[0] + .5, o[1] + .5] : [x, y]; };
    const npcs = ZONES.c1town.npcs || [], npc = id => npcs.find(n => n.id === id);
    // 미로: the general store's open counter (its south-east side, by the stall)
    const store = statics.find(o => o.spr === 'bld_l_store'), mi = npc('miro');
    if (store && mi) { const [x, y] = stand(store.x + store.w - .6, store.y + store.d + .7); mi.x = x; mi.y = y; mi.fx = -1; }
    // 세공소: the burned house nearest the store side of the square becomes the gem cutter's shop
    let best = null, bd = 1e9; for (const o of statics) if (o.spr === 'bld_ruin') { const d = dxy(o.x + 1.5, o.y + 1.5, 82.5, 60.5); if (d < bd) { bd = d; best = o; } }
    const gm = npc('gem');
    if (best) { best.spr = 'bld_shop'; best.label = '세공소'; best.oy = 10; best.flip = false;   // 2026-12-15: 상점(미로)과 같은 쪽을 보게
      for (let yy = Math.floor(best.y) - 1; yy < best.y + best.d + 1; yy++) for (let xx = Math.floor(best.x) - 1; xx < best.x + best.w + 1; xx++) { const j = yy * N + xx; if (tile[j] === 10) tile[j] = 0; }   // the scorched ground grows back
      if (typeof groundDirty !== 'undefined') groundDirty = performance.now() + 50; }
    c1PlaceNpcs();
    return r; }; }
// 2026-12-15: 마을에서 게임을 시작하면 마을이 사람들보다 먼저 만들어져 미로·브람이 제자리를 못 찾았다.
// 사람 목록이 정해질 때마다(그리고 마을이 만들어질 때마다) 상점·세공소 앞으로 다시 세운다
function c1PlaceNpcs() {
  if (zoneId !== 'c1town' || !ZONES.c1town) return;
  const stand = (x, y) => { if (canStand(x, y, false)) return [x, y]; const o = nearestOpen(x, y, false); return o ? [o[0] + .5, o[1] + .5] : [x, y]; };
  const npcs = ZONES.c1town.npcs || [], npc = id => npcs.find(n => n.id === id);
  const store = statics.find(o => o.spr === 'bld_l_store'), mi = npc('miro');
  if (store && mi) { const [x, y] = stand(store.x + store.w - .6, store.y + store.d + .7); mi.x = x; mi.y = y; mi.fx = -1; }
  const shop = statics.find(o => o.label === '세공소'), gm = npc('gem');
  if (shop && gm) { const [x, y] = shop.flip ? stand(shop.x + shop.w + .7, shop.y + shop.d - 1.2) : stand(shop.x + shop.w - 1.2, shop.y + shop.d + .7); gm.x = x; gm.y = y; gm.fx = shop.flip ? 1 : -1; }
}
{ const nl = npcList; npcList = function (zone) { const r = nl.apply(this, arguments); if (zone === 'c1town') setTimeout(c1PlaceNpcs, 0); return r; }; }
