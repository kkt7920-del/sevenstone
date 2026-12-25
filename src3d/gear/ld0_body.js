/* ===== 불러오기 정리 앞부분 (2026-12-26): 모든 그림 요청을 여기서 한 번 거른다. 설명은 ld_body.js ===== */
const LD = { up: 0, q: [], run: 0, by: {}, wait: new Set(), rel: 0, g: [0, 0], a8: new Set(), real: new Set(), t0: 0, look: 0, fr: 0, vo: 0, chg: 0, sig: '', pct: 0, rt: 0, gt: 0 };
const ldB = p => (window.__IDX || {})[p];
{ const D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), NOW = /^art\/(icons|main_bg|banner\/|stash)/;
  LD.set = D.set;
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: true, get() { return D.get.call(this); }, set(v) {
    const p = typeof v === 'string' ? v.replace(/^\.\//, '') : ''; let hold = /^(art|anim)\//.test(p) && !NOW.test(p) || /^a8\/(veh_|fx_|pk_prhammer)/.test(p);
    if (!hold && p) try { hold = LD.th && LD.th.has(p); } catch (_) { }
    if (!hold || this.__ld) return D.set.call(this, v);
    const k = p.replace(/^.*\/|\.\w+$/g, ''), e = { im: this, p, v, k, spr: 0, st: 0 }; this.__ld = 1; LD.q.push(e);
    try { if (/^art\//.test(p) && ART_MAN[k] && !Object.prototype.hasOwnProperty.call(SPR, k)) { e.spr = 1; LD.by[k] = e;
        Object.defineProperty(SPR, k, { configurable: true, enumerable: false, get() { ldWant(e); return undefined; }, set(x) { Object.defineProperty(SPR, k, { value: x, writable: true, configurable: true, enumerable: true }); } }); } } catch (_) { }
    if (LD.rel) ldPump(); } }); }
function ldGo(e, bg) { if (e.st) return; e.st = 1; e.bg = bg; if (bg) LD.run++; const end = ok => { if (e.st === 2) return; e.st = 2; LD.wait.delete(e); if (/^tex/.test(e.k)) { const n = performance.now(); if (e.w) groundDirty = LD.gt = n + 40; else groundDirty = n < LD.gt ? LD.gt : 0; }   /* 지금 땅에 안 쓰는 무늬 때문에 바닥을 다시 칠하지 않는다 */ if (e.bg) { LD.run--; ldPump(); } };
  e.im.addEventListener('load', () => end(1)); e.im.addEventListener('error', () => { if ((e.n = (e.n || 0) + 1) < 4) setTimeout(() => LD.set.call(e.im, e.v), 900 * e.n); else end(0); }); LD.set.call(e.im, e.v);
  const b = ldB(e.p); if (b !== undefined) for (const x of LD.q) if (!x.st && ldB(x.p) === b) ldGo(x, 0); }   // 같은 묶음에 든 그림은 함께 꺼낸다
function ldWant(e) { if (e.st === 2) return; e.w = 1; LD.wait.add(e); ldGo(e, 0); }
// 급하지 않은 것: 막이 걷힌 뒤 조금씩 받는다. 다른 장의 지역 그림은 휴대폰에서는 그 지역에 갈 때 받는다
function ldPump() { if (!LD.rel) return; const mob = A8_PAR() < 10, par = mob ? 2 : 6; if (!LD.so) { LD.so = 1; const w = e => /^anim\/(prc|fx_)/.test(e.p) ? 0 : /^anim\//.test(e.p) ? 1 : 2; LD.q.sort((a, b) => w(a) - w(b)); } for (const e of LD.q) { if (LD.run >= par) break; if (e.st || (mob && e.spr)) continue; ldGo(e, 1); } if (LD.q.length > 40) LD.q = LD.q.filter(e => !e.st); }
