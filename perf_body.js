// ===== 2026-12-14 모바일 가볍게: 숲 나무는 미리 줄인 그림을 그대로 찍고, 작은 빛 번짐은 많을 때 덜 그린다 =====
(() => {
  if (window.MB_BUILD !== 'mobile') return;
  // 1) 나무: 화면 배율에 맞춰 한 번만 줄여 둔 그림을 정수 픽셀로 찍는다 (회전 흔들림 없이) — 숲에서 가장 큰 부담
  const TC = new Map(); let TC_D = 0;
  function treeImg(tk, s, flip) {
    const D = DPR * ZOOM; if (Math.abs(D - TC_D) > 1e-3) { TC.clear(); TC_D = D; }
    const S = SPR[tk], q = Math.round(s * 20) / 20, key = tk + '|' + q + '|' + (flip ? 1 : 0); let e = TC.get(key);
    if (!e) {
      const w = Math.max(1, Math.round(S.w * q * D)), h = Math.max(1, Math.round(S.h * q * D)), cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h;
      const c = cv2.getContext('2d'); c.imageSmoothingQuality = 'high'; if (flip) { c.translate(w, 0); c.scale(-1, 1); } c.drawImage(S.img, 0, 0, w, h);
      e = { cv: cv2, w, h }; TC.set(key, e);
    }
    return e;
  }
  const T0 = drawTree;
  drawTree = function (c, o) {
    const tk = o.mist ? (o.v < .5 ? 'tree_mist' : 'tree_alt') : o.v < .35 ? 'tree_alt' : 'tree', S = SPR[tk];
    if (!S || !S.img || !(S.img.naturalWidth || S.img.width) || c !== ctx) return T0(c, o);
    const sx = isoX(o.x, o.y), sy = isoY(o.x, o.y); shadow(c, sx, sy, 16 * o.s);
    const al = occl(o, P.x + P.y < o.x + o.y && behindRect(sx, sy, S.w * o.s * .42, S.h * o.s * .92)), e = treeImg(tk, o.s, o.v > .5), t = c.getTransform();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (al != null) c.globalAlpha *= al;
    c.drawImage(e.cv, Math.round(t.a * sx + t.e - e.w / 2), Math.round(t.d * (sy + 3) + t.f - e.h)); c.restore();
  };
  // 2) 빛 번짐(rgGlow): 거의 안 보이는 것은 건너뛰고, 한 화면에 너무 많으면 작은 것부터 줄인다
  let RG_N = 0;
  const R0 = render; render = function () { RG_N = 0; return R0.apply(this, arguments); };
  rgGlow = function (c, x, y, r, rgb, a) {
    if (a <= .015) return;
    const rp = r * DPR * ZOOM; if (rp < 1.2) return;
    if (++RG_N > (OPT.fxLow ? 200 : 420) && rp < 14 && a < .7) return;
    c.globalAlpha = a; c.drawImage(fxGlow(rgb), x - r, y - r, r * 2, r * 2);
  };
})();
