/* ===== 2026-12-14 장비 아이템은 저절로 줍지 않는다: 땅에 떨어진 장비(이름표)를 누르면 걸어가서 줍는다. 금화·물약·꽃은 지금처럼 저절로 ===== */
function lootAt(px, py) {
  let best = null, bd = 1e9; const c = ctx; c.save(); c.font = '600 10.5px "IBM Plex Sans KR", sans-serif';
  for (const d of drops) { if (d.k !== 'item' || d.got) continue; const x = isoX(d.x, d.y), y = isoY(d.x, d.y) - 4, w = Math.max(18, c.measureText(d.item.name).width / 2 + 8);
    const onLabel = Math.abs(px - x) < w && py > y - 28 && py < y + 6, dd = Math.hypot(px - x, py - (y - 10)); if (onLabel && dd < bd) { bd = dd; best = d; } }
  c.restore(); return best;
}
{ const HC = handleClick; handleClick = function () {
    if (!P || !P.alive) return HC.apply(this, arguments);
    const d = lootAt(pointer.x, pointer.y);
    if (d) { P.loot = d; P.target = null; P.pick = null; P.interact = null; P.path = null; P.moveTo = { x: d.x, y: d.y }; effects.push({ type: 'click', x: d.x, y: d.y, t: 0, dur: .4 }); return; }
    P.loot = null; return HC.apply(this, arguments); }; }
