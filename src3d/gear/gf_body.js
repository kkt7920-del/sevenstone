/* ===== 한 벌 차림 (2026-12-26 오후): 갑옷의 계열이 옷 한 벌을 정하고, 등급이 오를수록 갖춰지고 화려해진다 =====
   · 투구·장갑·신발은 갑옷과 같은 계열의 모양으로 보인다. 얼마나 화려한지는 그 부위의 등급을 따른다 (하나만 바꿔도 모습이 바뀐다)
   · 쇠갑옷 직업만 계열 투구를 쓰고, 나머지는 직업 고유 모자를 계열 색으로 쓴다
   · 보스 장비는 특별한 보상이라 늘 제 모양 그대로 */
/* ===== 장비 어울림 (2026-12-26, 규디 선택 A안): 장비 모양은 그대로, 크기는 몸에 맞게 · 색은 갑옷에 어울리게 =====
   투구·어깨·장갑·신발을 몸 크기에 맞춰 조금 줄이고, 몸에서 멀리 튀어나온 뿔·깃·수정은 짧게 누른다.
   입은 갑옷의 색판을 기준으로 다른 부위를 물들인다. 갑옷이 없거나 직업 고유 옷이면 직업에 맞는 쇠·가죽 빛을 기준으로 한다 */
const GF = { tx: new Map(), ps: new WeakMap(), m: new Map(), z: new WeakMap(), on: true };
const GF_SC = { h: .93, p: .88, f: .86, g: .92 }, GF_LIM = { h: 1.08, c: 1.15, b: 1.1, p: 1.35, g: 1.3, f: 1.25, w: 1.15 };
//            판            둘째 판       안쪽          쇠            테두리        가죽          빛            유리          천
const GF_BASE = { metal: [[.46,.48,.52],[.30,.31,.34],[.13,.13,.15],[.60,.61,.63],[.55,.50,.40],[.22,.15,.10],[.55,.72,.90],[.12,.14,.18],[.24,.24,.30]],
  leather: [[.33,.25,.18],[.42,.34,.25],[.13,.10,.08],[.56,.54,.50],[.52,.42,.26],[.24,.16,.10],[.75,.72,.55],[.16,.14,.12],[.30,.25,.20]] };
const GF_SLIM = new Set('lan arc rog mage tamer elem fit rng'.split(' '));
const GF_HEAD = { spr: 1.26, mage: 1.2, mech: 1.17, ibot: 1.04, tamer: 1.2, elem: 1.26, lan: 1.13, arc: 1.13 };   // 머리(머리카락·고글)가 큰 직업은 투구를 줄이지 않는다: 얼굴이 투구를 뚫고 나오지 않게
const gfDes = (c, s) => { const y = c[0] * .3 + c[1] * .55 + c[2] * .15; return c.map(v => y + (v - y) * s); };
function gfLead(cls, wear) { const [w, kit] = String(wear || '').split('|'), q = (kit || '').split(',').find(x => x.startsWith('c:')), v = q && q.slice(2); if (v && GK_ST[v[0]] && v[0] !== 'O') return { id: v, pal: gkPal(v[0], v[1], +v[2] || 0, +v[3] || 0) };
  const metal = 'app war lan prs inq spr'.includes(cls), c = (w || '').split(',')[0], r = c && /[NRELMS]$/.test(c) ? c.slice(-1) : 'N', T = GK_T[r], P = (metal ? GF_BASE.metal : GF_BASE.leather).slice(); if (T[1]) P[4] = P[4].map((x, i) => x + (T[1][i] - x) * .6); return { id: (metal ? '#m' : '#l') + r, pal: P }; }
// 등급 단계: 갖춰 입는 부위 · 어깨 크기 · 튀어나온 장식을 남기는 정도 · 빛 · 옷감의 진하기
const GF_T = { N: { keep: 'h', p: .8, ex: .10, gl: .3, sat: .55 }, R: { keep: 'hcgf', p: .8, ex: .20, gl: .5, sat: .65 }, E: { keep: 'hcgfpw', p: .86, ex: .38, gl: .75, sat: .72 }, L: { keep: 'hcgfpwb', p: 1.02, ex: .65, gl: 1, sat: .8 }, M: { keep: 'hcgfpwb', p: 1.16, ex: .95, gl: 1.25, sat: .85 }, S: { keep: 'hcgfpwb', p: 1.12, ex: .9, gl: 1.2, sat: .85 } };
const GF_METAL = new Set('app war prs lan'.split(' '));   // 계열 투구를 쓰는 직업
function gfTex(tid, L) { const key = tid + '|' + L.id; let c = GF.tx.get(key); if (c) return c; const src = gkTex(tid); c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, 128, 64), A = gkPal(tid[0], tid[1], +tid[2] || 0, +tid[3] || 0);
  for (let i = 0; i < 128; i++) { const m = Math.min(8, i / 14 | 0), a = gfDes(A[m], .62), l = gfDes(L.pal[m], .62), t = m === 6 ? a : a.map((v, q) => v + (l[q] - v) * .7), T = tid[1], k = m === 6 ? GF_T[T].gl : m === 4 && 'LMS'.includes(T) ? 1.13 : T === 'N' ? .85 : .94; for (let j = 0; j < 64; j++) { const o = (j * 128 + i) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = Math.min(255, im.data[o + q] / Math.max(.02, A[m][q]) * t[q] * k); } }
  x.putImageData(im, 0, 0); if (GF.tx.size > 160) GF.tx.clear(); GF.tx.set(key, c); return c; }
function gfPos(m) { let r = GF.ps.get(m); if (r) return r; const q = m.gfp[0], p = new Int16Array(m.pos.slice().buffer), z = m.q / 32767, lim = GF_LIM[q] || 1.2, T = GF_T[m.gft[1]] || GF_T.E, sc = q === 'p' ? T.p : GF_SC[q] || 1, limb = q === 'g' || q === 'f', ct = v => Math.max(-32767, Math.min(32767, v));
  for (let i = 0; i < p.length; i += 4) { const X = p[i] * z, Y = p[i + 1] * z, Z = p[i + 2] * z, d = limb ? Math.hypot(X, Z) : Math.hypot(X, Y, Z), k = d > lim ? sc * (lim + (d - lim) * T.ex) / d : sc; p[i] = ct(p[i] * k); p[i + 2] = ct(p[i + 2] * k); if (!limb) p[i + 1] = ct(p[i + 1] * k); }
  r = new Uint8Array(p.buffer); GF.ps.set(m, r); return r; }
{ const M0 = gkMesh; gkMesh = function (s, part, t, bv, st) { const r = M0.apply(this, arguments); if (r && !r.gfp) { r.gfp = part; r.gft = (st || s.k) + (bv || ''); r.gfi = s.k + (st || '') + (bv || '') + part; } return r; }; }
function gfMesh(m, L) { if (!m || !m.gfp || !/^[hcpbwgf]/.test(m.gfp)) return m; const key = m.gfi + '|' + L.id; let r = GF.m.get(key); if (r && r.src === m) return r; r = { ...m, src: m, pos: gfPos(m), tex: gfTex(m.gft, L) }; if (GF.m.size > 120) GF.m.clear(); GF.m.set(key, r); return r; }
// 그림 옷감 물들이기: 색이 있는 천에만 계열 색을 입히고, 쇠·흰 천처럼 색이 없는 곳은 그대로 둔다. pi = 색판 번호, w = 세기, sat = 원래 색의 진하기
function gfWear(m, L, pi, w, sat) { if (!m || !m.tex) return m; const id = [L.id, pi, w, sat].join(), t = m.tex; let q = GF.z.get(m); if (!q) GF.z.set(m, q = new Map()); if (q.has(id)) return q.get(id); const W = t.width || t.naturalWidth, H = t.height || t.naturalHeight; if (!W || !H) return m;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t, 0, 0); const im = x.getImageData(0, 0, W, H), D = im.data, a = gfDes(L.pal[pi], .85), ya = Math.max(.05, a[0] * .3 + a[1] * .55 + a[2] * .15), A0 = a[0] / ya, A1 = a[1] / ya, A2 = a[2] / ya;
  for (let i = 0; i < D.length; i += 4) { const r = D[i], g = D[i + 1], b = D[i + 2], y = r * .3 + g * .55 + b * .15, mx = Math.max(r, g, b), mn = Math.min(r, g, b); let k = mx ? ((mx - mn) / mx - .22) * 4 : 0; k = k < 0 ? 0 : k > 1 ? w : k * w; let v = y + (r - y) * sat; D[i] = v + (y * A0 - v) * k; v = y + (g - y) * sat; D[i + 1] = v + (y * A1 - v) * k; v = y + (b - y) * sat; D[i + 2] = v + (y * A2 - v) * k; }   // 배열이 0~255로 알아서 자른다
  x.putImageData(im, 0, 0); const r = { ...m, tex: c }; if (q.size > 2) q.clear(); q.set(id, r); return r; }
// 갑옷(없으면 투구·장갑·신발 차례)의 계열로 나머지 부위의 모양을 맞춘다
{ const W0 = grWorn; grWorn = function (cls) { const G = P && P.gear; if (!GF.on || !G || !grKn(cls)) return W0.apply(this, arguments); const a = G.armor || G.head || G.hands || G.feet; if (!a) return W0.apply(this, arguments); const k = gkOf(a), S = {}; let r;
    for (const s of ['armor', 'head', 'hands', 'feet']) { const it = G[s]; if (!it || it === a || it.bv) continue; S[s] = it; G[s] = { ...a, slot: s, rar: it.rar, gk: k, bv: 0, bn: it.bn, name: it.name, set: a.set }; }
    try { r = W0.apply(this, arguments); } finally { Object.assign(G, S); } if (!GF_METAL.has(cls) && r[4] && !(G.head && G.head.bv)) r[4] = r[4].replace(/([|,])h:[^,]*(,|$)/, (m, x, y) => y ? x : x === '|' ? '' : ''); return r; }; }
setTimeout(() => { const P0 = grParts; grParts = async function (cls, helm, weap, off, wear) { const p = await P0.apply(this, arguments); if (!GF.on || !p) return p; try { const L = gfLead(cls, wear), [ws, kit] = String(wear || '').split('|'), w = (ws || '').split(','), own = L.id[0] === '#', T = x => GF_T[(/[NRELMS]$/.exec(x || '') || ['N'])[0]];
      if (p.KT) p.KT = p.KT.filter(([m]) => !m || !m.gfp || !GF_T[m.gft[1]] || m.gft.length > 2 && m.gft[2] !== '0' && !GK_TOWN.includes(m.gft[0]) || GF_T[m.gft[1]].keep.includes(m.gfp[0])).map(([m, b, M]) => [gfMesh(m, L), b, m && m.gfp && m.gfp[0] === 'w' && GF_SLIM.has(cls) ? M.map((x, i) => i % 4 === 3 ? x : i >= 4 && i < 8 ? x : x * (cls === 'arc' || cls === 'lan' ? .74 : .82)) : m && m.gfp && m.gfp[0] === 'h' && GF_HEAD[cls] ? M.map((x, i) => i % 4 === 3 ? x : x * (h => i % 4 === 2 ? h : 1 + (h - 1) * .5)(/^[BRW]/.test(m.gft) ? Math.min(1.08, GF_HEAD[cls]) : GF_HEAD[cls])) : M]);   // 노말은 옷과 장갑·신발뿐, 희귀는 가슴판·손목·정강이, 에픽은 어깨·허리, 전설부터 등 장식
      const bot = cls === 'mech' || cls === 'ibot', dru = cls === 'druid', cl = own || dru ? 0 : bot ? .45 : .55;   // 드루이드는 털까지 물들지 않게 그대로
      if (p.Z) p.Z = p.Z.map((z, i) => z && gfWear(z, L, i === 0 || bot ? 8 : 5, i === 0 ? cl : own || dru ? 0 : .3, dru ? .85 : T(w[i]).sat)); if (p.HT) p.HT = gfWear(p.HT, L, 8, own ? 0 : .6, T(helm).sat);
      if (p.X) p.X = p.X.map((z, i) => { if (!z) return z; if (i === 3) return gfWear(z, L, 8, own ? 0 : .6, T(helm).sat); const t = T(w[i]); return t === GF_T.N || (i === 2 && (t === GF_T.R || t === GF_T.E)) ? null : gfWear(z, L, 4, own ? 0 : .6, t.sat); }); } catch (e) { console.warn('gf', e); } return p; }; }, 0);
