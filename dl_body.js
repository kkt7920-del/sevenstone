/* ===== 2026-12-14 디아블로풍 화면 (OPT.dlook): 세상은 조금 어둡고 차갑게, 주인공 둘레만 등불처럼 밝게, 가장자리는 깊게 ===== */
function dlLook(c) {
  if (!OPT.dlook || !P) return;
  const px = isoX(P.x, P.y), py = isoY(P.x, P.y) - 28 - (P.z || 0), R = Math.max(VW, VH);
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(180,174,190)'; c.fillRect(0, 0, VW, VH);   // a darker, cooler world
  c.globalCompositeOperation = 'source-over';
  const g = c.createRadialGradient(px, py, R * .07, px, py, R * .62);   // the hero's pool of light; the dark closes in beyond it
  g.addColorStop(0, 'rgba(5,5,9,0)'); g.addColorStop(.3, 'rgba(5,5,9,.14)'); g.addColorStop(.65, 'rgba(5,5,9,.52)'); g.addColorStop(1, 'rgba(3,3,6,.74)');
  c.fillStyle = g; c.fillRect(0, 0, VW, VH);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13; c.drawImage(GLOW_WARM, px - R * .22, py - R * .14, R * .44, R * .28);   // warm light on and around the hero
  c.restore();
}
{ const L0 = drawLampGlow; drawLampGlow = function (c) { if (!OPT.dlook) return L0.apply(this, arguments); dlLook(c);
    const sv = LAMPS.map(o => o.a); LAMPS.forEach(o => { o.a = Math.min(.7, (o.a ?? .32) * 1.45); }); try { return L0.apply(this, arguments); } finally { LAMPS.forEach((o, i) => { o.a = sv[i]; }); } }; }
// 2: drifting low fog (two soft noise layers that slide with the world) and a colder, less saturated grade on the game picture only (the HUD keeps its colours)
let DL_FOG = null;
function dlFogTex() {
  if (DL_FOG) return DL_FOG; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
  const L = [[8, .55], [16, .3], [32, .15]], rnd2 = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const val = (x, y, f, s) => { const X = x / S * f, Y = y / S * f, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, w = q => (q % f + f) % f, sm = t => t * t * (3 - 2 * t);
    const a = rnd2(w(x0), w(y0), s), b = rnd2(w(x0 + 1), w(y0), s), c2 = rnd2(w(x0), w(y0 + 1), s), d = rnd2(w(x0 + 1), w(y0 + 1), s), u = sm(fx), v = sm(fy); return a + (b - a) * u + (c2 - a) * v + (a - b - c2 + d) * u * v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let n = 0; L.forEach(([f, a], k) => n += val(x, y, f, k + 3) * a); n = Math.max(0, Math.min(1, (n - .42) * 2.2)); const i = (y * S + x) * 4; im.data[i] = 196; im.data[i + 1] = 204; im.data[i + 2] = 214; im.data[i + 3] = n * 255; }
  g.putImageData(im, 0, 0); return DL_FOG = c;
}
function dlFog(c) {
  if (!OPT.dlook || !P) return; const T = dlFogTex(), z = 3.2;   // one texel = 3.2 screen units: big soft banks
  c.save(); const pat = c.createPattern(T, 'repeat');
  for (const [sp, al, ox] of [[7, .2, 0], [-4, .14, 97]]) { const m = new DOMMatrix([z, 0, 0, z * .55, (camOX + time * sp + ox) % (256 * z), (camOY * .9 + ox) % (256 * z * .55)]); pat.setTransform(m); c.globalAlpha = al; c.fillStyle = pat; c.fillRect(0, 0, VW, VH); }
  c.restore();
}
{ const L1 = drawLampGlow; drawLampGlow = function (c) { if (OPT.dlook) { try { dlFog(c); } catch (_) { } } return L1.apply(this, arguments); }; }
function dlGrade() { try { const on = !!OPT.dlook; cv.style.filter = on ? 'saturate(.72) contrast(1.12) brightness(.96)' : ''; } catch (_) { } }
setInterval(dlGrade, 500);
