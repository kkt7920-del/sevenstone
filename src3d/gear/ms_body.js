/* ===== 2026-12-14 몬스터 그림자: 몸의 실루엣을 바닥에 비스듬히 눕혀 그린다 (빛은 화면 왼쪽 앞에서, 그림자는 오른쪽 뒤로) ===== */
const SHD = new Map(), SHD_MAX = 64;
function shdImg(k, A) {   // a black silhouette of the whole sheet at half size (a shadow needs no detail), kept for the sheets in use
  const e = cacheGet(SHD, k); if (e) return e;
  const W = A.img.width, H = A.img.height, cv2 = document.createElement('canvas'); cv2.width = Math.max(1, Math.ceil(W / 2)); cv2.height = Math.max(1, Math.ceil(H / 2));
  const g = cv2.getContext('2d'); g.drawImage(A.img, 0, 0, cv2.width, cv2.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, cv2.width, cv2.height);
  return cachePut(SHD, k, cv2, SHD_MAX);
}
function monCast(c, base, act, f, x, y, sdx, sdy, o) {
  const pd = pickDir(base, act, sdx, sdy); if (!pd) return; const k = `${base}_${act}_${pd[0]}`, A = A8[k]; if (!A || !A.img) return;
  const n = A.n, fi = n > 1 ? ((Math.floor(f) % n) + n) % n : 0, s = (o.scale || 1) / 2 * (A.ds || 1), cols = A.cols || n, im = shdImg(k, A), sx = im.width / A.img.width;
  c.save(); c.translate(x, y + 1); c.transform(1, 0, -.72, .36, 0, 0); if (pd[1]) c.scale(-1, 1);
  c.globalAlpha *= (o.alpha ?? 1) * .3;
  c.drawImage(im, (fi % cols) * A.fw * sx, Math.floor(fi / cols) * A.fh * sx, A.fw * sx, A.fh * sx, -A.ax * s, -A.ay * s, A.fw * s, A.fh * s);
  c.restore();
}
{ const DA = drawA8; drawA8 = function (c, base, act, f, x, y, sdx, sdy, o = {}) { if (base && base.startsWith('mon_') && !o.noCast) { try { monCast(c, base, act, f, x, y, sdx, sdy, o); } catch (_) { } } return DA.apply(this, arguments); }; }
