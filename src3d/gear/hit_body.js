/* ===== 2026-12-16 몬스터가 맞는 효과: 하얀 섬광 대신 반투명 파란 빛 =====
   흰색으로 터지던 타격 효과(fx_hit, 검사 sw_impact, 총잡이 gn_impact)를 처음 쓸 때 한 번만 파랗게 물들인 복사본을 만들어 둔다.
   (캔버스 필터가 없는 브라우저도 있어서 픽셀을 직접 물들인다. 매 프레임 비용 없음) */
(function () {
  const HITB = new Set(['fx_hit', 'sw_impact', 'gn_impact']), BUSY = {};
  function blueCopy(k) {
    const A = ANIM[k]; if (!A || !A.img || !A.img.naturalWidth) return null;
    try {
      const W = A.img.naturalWidth, H = A.img.naturalHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d'); g.drawImage(A.img, 0, 0); const d = g.getImageData(0, 0, W, H), p = d.data;
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const L = (p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15) / 255;
        if (A.add) { p[i] = 255 * L * L * .5; p[i + 1] = 255 * L * .72; p[i + 2] = 255 * Math.min(1, L * 1.25); }   // 더해 그리는(검은 바탕) 그림: 어두운 곳은 그대로 어둡게
        else { p[i] = 40 + 150 * L * L; p[i + 1] = 100 + 140 * L; p[i + 2] = 200 + 55 * L; p[i + 3] = p[i + 3] * .85; } }
      g.putImageData(d, 0, 0);
      ANIM[k + '_b'] = Object.assign({}, A, { img: cv }); try { FX_TONE[k + '_b'] = '80,150,255'; } catch (_) { }
      return ANIM[k + '_b'];
    } catch (e) { BUSY[k] = 1; console.warn('hit tint', k, e); return null; }
  }
  const FX0 = fx;
  fx = function (key, x, y, o) {
    try {
      let k2 = key; if (FXC && P && FXMAP[P.cls]) { const m = FXMAP[P.cls][key]; if (m && ANIM[m]) k2 = m; }
      if (HITB.has(k2) && !BUSY[k2]) { const B = ANIM[k2 + '_b'] || blueCopy(k2); if (B) { o = Object.assign({}, o || {}); o.alpha = (o.alpha ?? 1) * .75; return FX0.call(this, k2 + '_b', x, y, o); } }
    } catch (_) { }
    return FX0.apply(this, arguments);
  };
})();
