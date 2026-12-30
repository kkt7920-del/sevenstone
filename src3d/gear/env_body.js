/* ===== 2026-12-15 배경과 건물이 한 장면처럼: 건물·큰 물체 그림을 땅의 빛깔에 맞추고(채도·대비를 조금 낮추고 같은 그늘빛을 입힘)
   밑동은 땅에 닿을수록 어둑하게(접지 그늘) — 그림을 바꾸지 않고, 처음 그릴 때 한 번만 손질해 둔다. 해상도는 그대로 ===== */
const ENV_RE = /^(bld_|prop_(inn|guildhall|tent|campruin|stall_a|stall_b|spring|wreck|crops|orepile|haystack|cart|cart_broken|timbers|logs|well|fence|tower|gate)|tower$|c2_(house|house2|hall|ruin|stall))/;
const ENV_DONE = new Set(); let ENV_BUDGET = 0;
function envGrade(k) {
  const S = SPR[k], im = S && S.img, W = im && (im.naturalWidth || im.width), H = im && (im.naturalHeight || im.height); if (!W || !H) return false;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  let id; try { id = g.getImageData(0, 0, W, H); } catch (_) { return true; }
  const d = id.data, bottom = new Int32Array(W).fill(-1);
  for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (d[(y * W + x) * 4 + 3] > 40) { bottom[x] = y; break; }
  const band = Math.max(8, H * .2), sat = .84, con = .92, br = .95, amb = [232, 218, 196];   // the ground's warm grey daylight
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k4 = (y * W + x) * 4; if (!d[k4 + 3]) continue;
    let r = d[k4], gg = d[k4 + 1], b = d[k4 + 2]; const L = .299 * r + .587 * gg + .114 * b;
    r = L + (r - L) * sat; gg = L + (gg - L) * sat; b = L + (b - L) * sat;                  // a little less colour
    r = 128 + (r - 128) * con; gg = 128 + (gg - 128) * con; b = 128 + (b - 128) * con;    // a little less punch
    r = r * br * amb[0] / 255; gg = gg * br * amb[1] / 255; b = b * br * amb[2] / 255;     // the same light as the ground
    const by = bottom[x]; if (by >= 0 && y > by - band) { const t = Math.min(1, (y - (by - band)) / band), f = 1 - .38 * t * t; r *= f; gg *= f; b *= f * .97; }   // darker where it meets the ground
    d[k4] = r; d[k4 + 1] = gg; d[k4 + 2] = b;
  }
  g.putImageData(id, 0, 0); SPR[k] = Object.assign({}, S, { img: cv, envG: 1 }); try { BSHD.delete(k); } catch (_) { }
  return true;
}
{ const ds = drawSpr; drawSpr = function (c, k, x, y, o) {
    if (!ENV_DONE.has(k) && ENV_RE.test(k) && SPR[k] && ENV_BUDGET < 2) { ENV_BUDGET++; try { if (envGrade(k)) ENV_DONE.add(k); } catch (_) { ENV_DONE.add(k); } }
    return ds.call(this, c, k, x, y, o); }; }
{ const up = update; update = function () { ENV_BUDGET = 0; return up.apply(this, arguments); }; }
// the dark hem at a building's foot a little stronger and tighter, so it does not look set down on top of the ground
{ const db = drawBuildShadows; drawBuildShadows = function (c) { db.apply(this, arguments);
    for (const o of statics) { if (o.k !== 'prop' || o.ground || !o.spr || (o.w || 1) < 2 || !BSHD_RE.test(o.spr) || !SPR[o.spr]) continue;
      const [cx, cy] = P2(o.x + o.w / 2, o.y + o.d / 2, 0); if (cx < -400 || cx > VW + 400 || cy < -200 || cy > VH + 400) continue;
      const R = (o.w + o.d) * HW * .5; c.save(); c.translate(cx, cy + 2); c.scale(1, .5); const gr = c.createRadialGradient(0, 0, R * .55, 0, 0, R * 1.02);
      gr.addColorStop(0, 'rgba(20,12,6,.30)'); gr.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R * 1.02, 0, TAU); c.fill(); c.restore(); } }; }
