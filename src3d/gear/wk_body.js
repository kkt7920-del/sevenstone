/* ===== 걷기 동작 바로잡기 (2026-12-15) =====
   몇몇 몬스터의 걷기 시트는 4~5초짜리 걷기 동작을 16칸에 담아, 한 시트 안에 걸음이 세 번 들어 있었다.
   그래서 칸마다 다리가 크게 건너뛰고(뚝뚝 끊김) 다리가 세 배 빨리 움직였다. 16칸을 걸음의 같은 순간끼리
   다시 늘어놓으면 한 번의 걸음이 16칸으로 고르게 이어진다(그림은 그대로, 보여 주는 순서만 바꾼다). */
const A8_ORD = (() => { const p = [0, 11, 6, 1, 12, 7, 2, 13, 8, 3, 14, 9, 4, 15, 10, 5], o = {};
  for (const k of ['mon_az', 'mon_pr', 'mon_xa', 'mon_xg', 'mon_xm', 'mon_xr', 'mon_xs', 'mon_xz', 'mon_skB', 'mon_skR', 'mon_btK']) o[k + '_move'] = p; return o; })();
{ const d = drawA8; drawA8 = function (c, base, act, f) { const p = A8_ORD[base + '_' + act];
    if (p && Number.isFinite(f)) { const i = ((Math.floor(f) % 16) + 16) % 16; arguments[3] = p[i] + (f - Math.floor(f)); }
    return d.apply(this, arguments); }; }

/* ===== 오브젝트 방향 맞추기 (2026-12-15) =====
   앞면이 있는 오브젝트(제단·사당·묘비·천막·우물·집 등)는 그림이 왼쪽 아래(+y)를 보고 있고, 좌우로 뒤집으면 오른쪽 아래(+x)를 본다.
   지역을 만든 뒤, 각 오브젝트가 사람들이 다니는 쪽을 보게 좌우를 정한다:
   가까운 이야기 장소의 한가운데가 앞쪽에 있으면 그쪽을, 아니면 들어오는 곳(도착 지점)을, 그것도 아니면 열린 땅(길은 두 배)이 더 많은 쪽을 본다. */
const FACE_SPR = /^(prop_(throne|shrine|grave|mirror|hiderack|tent|campruin|scaffold|spring|cairn|scarecrow|stall_a|stall_b|guildhall|inn)|bld_(?!bridge)|c2_(hall|house|house2|ruin|stall))/;
function faceProps() {
  if (typeof statics === 'undefined' || !block) return;
  const open = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !block[y * N + x] && tile[y * N + x] !== 3 ? (tile[y * N + x] === 1 ? 2 : 1) : 0;
  const spots = (ZONE && ZONE.spots || []).filter(s => s && s.r >= 5), home = (ZONE && (ZONE.spawn || ZONE.safe)) || null;
  for (const o of statics) {
    if (o.k !== 'prop' || o.fixFace || !FACE_SPR.test(o.spr || '')) continue;   // fixFace: the zone set its own way to face
    const w = o.w || 1, d = o.d || 1, x = Math.floor(o.x), y = Math.floor(o.y), cx = x + w / 2, cy = y + d / 2;
    let face = null;
    const sp = spots.find(s => dxy(cx, cy, s.x, s.y) < s.r + 6 && dxy(cx, cy, s.x, s.y) > 1.5);
    if (sp) { const vx = sp.x - cx, vy = sp.y - cy; if (vx > 0 || vy > 0) face = vy >= vx ? 'y' : 'x'; }
    if (!face && home && dxy(cx, cy, home.x, home.y) < 40) { const vx = home.x - cx, vy = home.y - cy; if (vx > 0 || vy > 0) face = vy >= vx ? 'y' : 'x'; }
    if (!face) { let A = 0, B = 0;
      for (let yy = y + d; yy < y + d + 5; yy++) for (let xx = x - 1; xx < x + w + 1; xx++) A += open(xx, yy);
      for (let xx = x + w; xx < x + w + 5; xx++) for (let yy = y - 1; yy < y + d + 1; yy++) B += open(xx, yy);
      if (A > B * 1.15) face = 'y'; else if (B > A * 1.15) face = 'x'; }
    if (face) o.flip = face === 'x';
  }
}
{ const lz = loadZone; loadZone = function () { const r = lz.apply(this, arguments); try { faceProps(); } catch (_) { } return r; }; }
