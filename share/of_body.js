/* ===== 숲을 합쳐 두고 그리기 (2027-01-02) =====
   벌목장 숲길처럼 나무가 빽빽한 곳에서는 한 화면에 300그루가 30겹으로 겹쳐 프레임 시간의 거의 전부를 차지했다(그래픽카드가 있는 컴퓨터에서도 100ms 넘게).
   빽빽한 숲은 세로 띠(폭 192)로 나누어, 띠 안에서 사람·괴물·다른 물건이 사이로 지나갈 수 없는 나무들끼리 한 장으로 합쳐 둔다.
   띠끼리는 화면에서 겹치지 않으므로 앞뒤 순서는 예전과 똑같다. 드문드문 선 나무는 예전처럼 한 그루씩 그리며 바람에 흔들린다.
   플레이어를 가리는 나무는 그 나무만 떼어 비쳐 보이게 그린다. 화면 픽셀에 맞춰 만들므로 흐려지지 않는다 */
const OF = { on: 1, ok: 0, st: null, n: -1, z: '', s: 0, s1: 0, sn: 0, miss: 0, mt: 0, runs: [], cols: 0, W: 192, fr: 0, bud: 0, made: 0, px: 0, max: 0, vis: [] };
const OF_RE = /^prop[34]_(pine|oak|cyp|oliv|gcliff|ccliff|grock|crock|swam|thor|birch|dead|crag|cliff|rock|bush)/, OF_SW = /^prop[34]_(pine|oak|bush|reed|swam|thor|cypA|oliv|herb|gras)/;
const ofEl = o => o.k === 'prop' && !o.ground && !o.gate && !o.center && !o.lhouse && !o.hchar && !o.c1chest && !o.twmark && !o.hide && typeof o.spr === 'string' && OF_RE.test(o.spr);
const ofDep = o => o.k === 'house' ? o.x + o.y + 2 : o.k === 'tower' ? 48 : o.k === 'prop' ? o.x + o.y + (o.w + o.d) / 2 + (o.dz || 0) : o.k === 'iwall' ? o.x + o.y - 1 : o.k === 'door' ? o.x + o.y + 2 : o.k === 'wall' ? o.x + o.y + 1 : o.x + o.y;
function ofFree(r) { for (const g of r.sg || []) if (g.cv) { OF.px -= g.cv.width * g.cv.height; g.cv.width = g.cv.height = 0; } r.sg = null; r.ky = null; }
function ofClear() { for (const r of OF.runs) ofFree(r); OF.runs = []; OF.ok = 0; for (const o of OF.mem || []) o.ofb = 0; OF.mem = []; }
function ofBuild(s) {
  ofClear(); OF.s = s; OF.miss = 0; OF.mt = performance.now(); const E = [], X = [], cox = camOX, coy = camOY;
  statics.forEach((o, i) => { if (o.k === 'portal' || o.ground) return; if (ofEl(o)) { const S = SPR[o.spr]; if (!S) OF.miss++; else { const q = o.sc || 1, w = S.w * q, h = S.h * q; if (h <= 262 && w <= 250) { const b = P2(o.x + o.w, o.y + o.d, 0), t = o.sc ? P2(o.x + o.w * (1 + o.sc) / 2, o.y + o.d * (1 + o.sc) / 2, 0) : b; E.push({ o, i, d: ofDep(o), X: t[0] - cox, Y: t[1] - coy + (o.oy ?? (o.w > 1 ? 10 : 6)) * q, w, h, q, bx: b[0] - cox, by: b[1] - coy, hw: S.h > 110 ? S.w * .42 : 0, hh: S.h * .9, fr: 0 }); return; } } }
    const S = SPR[o.spr], x = isoX(o.x + (o.w || 1) / 2, o.y + (o.d || 1) / 2) - cox; X.push([ofDep(o), x, Math.max(S ? S.w * (o.sc || 1) / 2 : 60, ((o.w || 1) + (o.d || 1)) * 16) + 4]); });
  for (const o of TERR_OCC) X.push([o.x + o.y + .01, isoX(o.x, o.y) - cox, 70]);
  if (E.length < 60) return;
  // 드문드문 선 나무는 빼 둔다 (흔들리는 나무만)
  const B = new Map(), bk = (x, y) => Math.floor(x / 96) + ',' + Math.floor(y / 72); for (const e of E) { const k = bk(e.X, e.Y); let a = B.get(k); if (!a) B.set(k, a = []); a.push(e); }
  const D = []; for (const e of E) { let n = 0; if (OF_SW.test(e.o.spr)) { const cx = Math.floor(e.X / 96), cy = Math.floor(e.Y / 72); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const f of B.get((cx + i) + ',' + (cy + j)) || []) if (Math.abs(f.X - e.X) < 96 && Math.abs(f.Y - e.Y) < 72) n++; } else n = 99; if (n >= 7) D.push(e); else X.push([e.d, e.X, e.w / 2 + 4]); }
  if (D.length < 60) return; D.sort((a, b) => a.d - b.d || a.i - b.i);
  // 띠마다 지나갈 수 있는 깊이
  const cw = Math.round(OF.W * s), W = cw / s, c0 = Math.floor((-N * HW) / W) - 2, nc = Math.ceil((2 * N * HW) / W) + 4, DN = 2 * N + 8, wk = new Uint8Array(nc * DN), xs = Array.from({ length: nc }, () => []), L = Array.from({ length: nc }, () => []);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!block[y * N + x]) { const px = (x - y) * HW, a = Math.floor((px - 56) / W) - c0, b = Math.floor((px + 56) / W) - c0; for (let c = Math.max(0, a); c <= Math.min(nc - 1, b); c++) wk[c * DN + x + y + 1] = 1; }
  for (const [d, x, w] of X) for (let c = Math.max(0, Math.floor((x - w) / W) - c0), b = Math.min(nc - 1, Math.floor((x + w) / W) - c0); c <= b; c++) xs[c].push(d);
  for (const e of D) { e.o.ofb = 1; e.c0 = Math.floor((e.X - e.w / 2 - 1) / W) - c0; e.c1 = Math.floor((e.X + e.w / 2 + 1) / W) - c0; for (let c = Math.max(0, e.c0); c <= Math.min(nc - 1, e.c1); c++) L[c].push(e); }
  for (let c = 0; c < nc; c++) { const q = xs[c].sort((a, b) => a - b); let r = null, qi = 0, y0 = 0; const end = () => { if (r) { r.d = (r.m[0].d + r.m[r.m.length - 1].d) / 2; OF.runs.push(r); } r = null; };
    for (const e of L[c]) { if (r) { const a = r.m[r.m.length - 1].d, b = e.d; let cut = e.Y - y0 > 300; if (!cut && b > a) { for (let k = Math.max(0, Math.ceil(a - .6)); k <= Math.min(DN - 1, Math.floor(b + .6)); k++) if (wk[c * DN + k] && k + .6 > a && k - .6 < b) { cut = true; break; } } if (!cut) { while (qi < q.length && q[qi] < a) qi++; if (qi < q.length && q[qi] <= b) cut = true; } if (cut) end(); }
      if (!r) { r = { c: c + c0, m: [], t: 1e9, b: -1e9, use: 0, sg: null, ky: null }; y0 = e.Y; } r.m.push(e); r.t = Math.min(r.t, e.Y - e.h); r.b = Math.max(r.b, e.Y); } end(); }
  OF.cw = cw; OF.mem = D.map(e => e.o); OF.ok = 1; }
// 나무들(L)을 띠 한 칸에 그린다
function ofPaint(g, r, L, ox, oy, s) { for (const e of L) { const o = e.o; drawSpr(g, o.spr, e.X + ox, e.Y + oy, { flip: o.flip, scale: e.q, alpha: o.fa < .985 ? o.fa : undefined }); } }
function ofBake(r, act) {
  ofFree(r); const s = OF.s, x0 = r.c * OF.cw, G = []; let L = []; const end = () => { if (!L.length) return; let t = 1e9, b = -1e9, l = 1e9, q = -1e9; for (const e of L) { t = Math.min(t, e.Y - e.h); b = Math.max(b, e.Y); l = Math.min(l, e.X - e.w / 2); q = Math.max(q, e.X + e.w / 2); }
      const X0 = Math.max(x0, Math.floor(l * s) - 1), X1 = Math.min(x0 + OF.cw, Math.ceil(q * s) + 1), Y0 = Math.floor(t * s) - 1, Y1 = Math.ceil(b * s) + 1, w = X1 - X0, h = Y1 - Y0; if (w > 0 && h > 0) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.setTransform(s, 0, 0, s, -X0, -Y0); ofPaint(g, r, L, 0, 0, s); G.push({ cv, X0, Y0 }); OF.px += w * h; } L = []; };
  for (const e of r.m) if (act.includes(e)) { end(); G.push({ e }); } else L.push(e); end(); r.sg = G; r.ims = [...new Set(r.m.map(e => e.o.spr))].map(k => [k, SPR[k] && SPR[k].img]); OF.made++; }
// 지금 화면의 띠들을 그릴 목록에 넣는다
function ofPush(list) {
  const t = ctx.getTransform(), s = t.a; if (Math.abs(s - OF.s1) > 1e-4) { OF.s1 = s; OF.sn = 0; } else OF.sn++;
  if (OF.st !== statics || OF.n !== statics.length || OF.z !== zoneId || (OF.sn > 8 && Math.abs(s - OF.s) > 1e-4) || (OF.miss && performance.now() - OF.mt > 2500)) { OF.st = statics; OF.n = statics.length; OF.z = zoneId; if (typeof h3On === 'function' && h3On() || (ZONE && ZONE.cave)) { ofClear(); OF.s = s; OF.miss = 0; } else ofBuild(s); }
  if (!OF.ok) return; OF.fr++; OF.bud = performance.now(); const W = OF.cw / OF.s, px = isoX(P.x, P.y) - camOX, py = isoY(P.x, P.y) - 30 - camOY, pd = P.x + P.y, V = OF.vis = [];
  const l = -t.e / s - camOX, tp = -t.f / s - camOY, w = cv.width / s, h = cv.height / s;
  for (const r of OF.runs) { const x = r.c * W; if (x > l + w || x + W < l || r.t > tp + h || r.b < tp) continue; r.use = OF.fr; const A = []; for (const e of r.m) { const o = e.o; if (e.fr !== OF.fr) { e.fr = OF.fr; if (e.hw) occl(o, pd < o.x + o.y + (o.w + o.d) / 2 && Math.abs(px - e.bx) < e.hw && py < e.by && py > e.by - e.hh); } if (o.fa < .985) A.push(e); } r.ac = A; V.push(r); list.push({ d: r.d, f: 'of', o: r }); }
  // 곧 화면에 들어올 띠를 한 번에 하나씩 미리 만들어 둔다
  if (!V.some(r => !r.sg)) { let b = null, q = 1e9; for (const r of OF.runs) { if (r.sg) continue; const x = r.c * W, dx = Math.max(l - x - W, x - l - w, 0), dy = Math.max(tp - r.b, r.t - tp - h, 0); if (dx > W * 1.5 || dy > 220) continue; if (dx + dy < q) { q = dx + dy; b = r; } } if (b) { b.use = OF.fr; ofBake(b, []); b.ky = ''; } }
  if (OF.px > (A8_MOB() ? 9e6 : 16e6) && OF.fr % 30 === 0) { const R = OF.runs.filter(r => r.sg && r.use < OF.fr - 20).sort((a, b) => a.use - b.use); for (const r of R) { if (OF.px < (A8_MOB() ? 6e6 : 11e6)) break; ofFree(r); } } }
function ofDraw(c, r) {
  const t = c.getTransform(), same = Math.abs(t.a - OF.s) < 1e-4, ky = r.ac.length ? r.ac.map(e => e.i).join() : '';
  if (!r.sg || r.ky !== ky || r.ims.some(([k, m]) => !SPR[k] || SPR[k].img !== m)) { if (!r.sg || performance.now() - OF.bud < 9 || r.ky !== ky) { ofBake(r, r.ac); r.ky = ky; } }
  const k = t.a / OF.s, Ox = same ? Math.round(t.a * camOX + t.e) : t.a * camOX + t.e, Oy = same ? Math.round(t.d * camOY + t.f) : t.d * camOY + t.f; c.save();
  for (const g of r.sg) { if (g.cv) { c.setTransform(k, 0, 0, k, Ox, Oy); c.imageSmoothingEnabled = !same; c.drawImage(g.cv, g.X0, g.Y0); } else { c.save(); c.setTransform(1, 0, 0, 1, Ox, Oy); c.beginPath(); c.rect(r.c * OF.cw * k, -1e5, OF.cw * k, 2e5); c.clip(); c.setTransform(t.a, 0, 0, t.d, Ox, Oy); c.imageSmoothingEnabled = true; ofPaint(c, r, [g.e], 0, 0, t.a); c.restore(); } }
  c.restore(); }
/*OF_END*/
