/* ===== 불러오기 정리 (2026-12-26) ============================================================================
   1) 새 3D 모습이 준비될 때까지 막을 치고 게임을 멈춘다. 옛날 캐릭터 그림은 받지도 그리지도 않는다 (3D를 못 쓰는 기기나 '장비 외형'을 끈 사람만 받는다).
   2) 지역 그림은 처음 필요해진 순간에 받는다. 새 지역에 들어서면 화면에 보이는 그림이 다 올 때까지만 잠깐 막을 친다.
   3) 다음에 들을 이야기 음성은 미리 받아 둔다. 1·2장 이야기 음성은 작은 묶음으로 따로 두었다 (27MB 묶음을 기다리지 않는다). */
// (그림 받는 순서를 정하는 앞부분은 ld0_body.js 에 있다: 다른 코드보다 먼저 실행되어야 한다)
function ldZone(id) { const L = LD_ZA[id]; if (!L) return; for (const k of L.split(' ')) { const e = LD.by[k]; if (e && !e.st) ldGo(e, 0); } }

/* ---------- 옛날 캐릭터 그림 대신 크기·장수만 ---------- */
function ldGl() { if (LD.gl != null) return LD.gl; try { const c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl'); LD.gl = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (_) { LD.gl = false; } return LD.gl; }
const ld3d = () => GRX.on && !GRX.no3d && ldGl();
function ldStubs() { if (!ld3d()) return; if (!LD.px) { LD.px = document.createElement('canvas'); LD.px.width = LD.px.height = 1; } const B = new Set(GR_CLS.map(z => z[2]));
  for (const k in A8_MAN) if (k.startsWith('char_') && !A8[k] && !A8_ST[k]) { const b = k.split('_').slice(0, 3).join('_'); if (!B.has(b) || LD.real.has(b)) continue; const m = A8_MAN[k]; A8[k] = { ...m, img: LD.px, cols: m.cols || m.n, stub: 1 }; A8_ST[k] = 2; } }
function ldReal(b) { if (LD.real.has(b)) return; LD.real.add(b); for (const k in A8_MAN) if (k.startsWith(b + '_') && A8[k] && A8[k].stub) { delete A8[k]; A8_ST[k] = 0; if (!A8_LAZY.includes(k)) A8_LAZY.push(k); } for (const w of [...A8_WANT]) if (w.startsWith(b) || b.startsWith(w.slice(0, -1))) A8_WANT.delete(w); a8Want(b + '_'); }
// 옛 그림을 그리려는 자리: 새 모습이 있으면 새 모습의 서기·걷기로, 아직 없으면 그리지 않는다
function ldOld(D0, T, a) { const [c, b, act, f, x, y, sx, sy, o] = a, s = A8[b + '_idle_SE'] || A8[b + '_walk_SE']; if (!s || !s.stub) return D0.apply(T, a);
  if (!P || !started) return true; if (!ld3d()) { ldReal(b); return true; }
  const me = b === `char_${P.cls}_${P.form || 0}`, q = GR_CLS.find(z => z[2] === b), g = GR_CLS.find(z => z[1] === GRX.cls);
  if (GRX.base && g && q && (q[1] === GRX.cls || (me && g[2].startsWith('char_' + P.cls + '_')))) { const w = act === 'walk'; return D0.call(T, c, GRX.base, w ? 'walk' : 'idle', w ? (me ? grStep() : f) : time * 9, x, y, sx, sy, Object.assign({}, o, { look: null, scale: ((o && o.scale) || 1) * 2 / GR_DEN }, w ? { rot: 0, oy: 0, sx: 1, sy: 1 } : {})); }
  if (!b.startsWith('char_' + P.cls + '_')) ldReal(b); return true; }
{ const L = loadA8; loadA8 = function () { try { LD.th = new Set(['gd', 'gb', 'gz', 'gj', 'gl'].map(k => grUrl(k, 'gear_' + k + '.webp'))); ldStubs(); setTimeout(ldStubs, 0); setTimeout(ldStubs, 1200); } catch (e) { console.warn('ld', e); } return L.apply(this, arguments); }; }
{ const W = a8Want; a8Want = function (pre) { if (/^char_/.test(pre)) ldStubs(); const r = W.apply(this, arguments); if (LD.up && !LD.a8.has(pre)) LD.a8.add(pre); return r; }; }
{ const G = grLoad; grLoad = function (k) { if (GRX.d[k]) return G(k); LD.g[1]++; const r = G(k); r.then(() => LD.g[0]++, () => LD.g[1]--); return r; }; }

/* ---------- 막 ---------- */
{ const s = document.createElement('style'); s.textContent = '#ldov{background:radial-gradient(ellipse at center,#16100a,#040302)!important}#ldRe{margin-top:4px;padding:9px 18px;font-size:14px;color:#ecd08f;background:#1c150c;border:1px solid #8a6a34;border-radius:6px}#ldRe[hidden]{display:none}'; document.head.appendChild(s); }
heroVeil = function () { LD.hero = 1; LD.up = 1; LD.t0 = LD.chg = performance.now(); LD.look = LD.fr = LD.pct = 0; LD.g0 = LD.g.slice(); LD.a8.clear(); LD.sig = ''; ldMsg('영웅을 불러오는 중…'); ldTick(); };
function ldVeil() { if (LD.up || !started || !P) return; LD.hero = 0; LD.up = 1; LD.t0 = LD.chg = performance.now(); LD.look = LD.t0; LD.fr = LD.pct = 0; LD.g0 = LD.g.slice(); LD.a8.clear(); LD.sig = ''; ldMsg('길을 여는 중…'); ldTick(); }
function ldMsg(t) { const o = $('ldov'); o.hidden = false; LD.txt = t; $('ldTxt').textContent = t; $('ldFill').style.transform = 'scaleX(0)'; if (!$('ldRe')) { const b = document.createElement('button'); b.id = 'ldRe'; b.textContent = '다시 받기'; b.hidden = true; $('ldFill').parentNode.after(b); b.onclick = () => { GRX.err = ''; GRX.tries = 0; GRX.again = 0; LD.chg = performance.now(); b.hidden = true; for (const e of LD.wait) LD.set.call(e.im, e.v); }; } $('ldRe').hidden = true; }
function ldLook() { if (!LD.hero) return true; const c = grMine(); if (!c) return false; if (!ld3d()) { const b = `char_${P.cls}_${P.form || 0}`; ldReal(b); const ks = Object.keys(A8_MAN).filter(k => k.startsWith(b) && /_(idle|walk|move)_[A-Z]+$/.test(k)); return ks.every(k => A8_ST[k] >= 2); }
  const k = grWorn(c).map(x => x || '').join('_'); return !!(GRX.base && GRX.cls === c && GRX.cur && GRX.key === k && (!GRJ.cur || !grLzN(GRJ.cur))); }
function ldTick() { clearTimeout(LD.tm); if (!LD.up) return; const now = performance.now(); if (!P) { LD.up = 0; $('ldov').hidden = true; return; }
  LD.tm = setTimeout(ldTick, 100); let look = false; try { look = started && ldLook(); } catch (e) { console.warn('ld', e); look = now - LD.t0 > 20000; }
  if (GRX.err && ld3d() && LD.hero && (GRX.tries || 0) >= 6) { if (/fetch|network|load|\b[45]\d\d$/i.test(GRX.err)) { GRX.tries = 3; GRX.again = 0; } else { GRX.no3d = 1; LD.g0 = LD.g.slice(); } }   // 끝내 3D를 못 쓰는 기기만 예전 그림으로
  if (look && !LD.look) LD.look = now;
  const ak = []; for (const p of LD.a8) if (!/^char_/.test(p)) for (const k in A8_MAN) if (k.startsWith(p) && /_SE$/.test(k) && /_(idle|move|walk)_/.test(k)) ak.push(k); const ad = ak.filter(k => A8_ST[k] >= 2).length;
  const gd = LD.g[0] - LD.g0[0], gn = Math.max(LD.hero ? 9 : 0, LD.g[1] - LD.g0[1]), w = LD.wait.size; LD.wm = Math.max(LD.wm || 0, w); if (!w && LD.fr < 2) LD.wm = 0;
  const vo = !LD.hero || !LD.vo || LD.vo === 2 || (LD.look && now - LD.look > 6000), bk = !LD.hero ? 0 : look ? 16 : GRX.busy || GRJ.fill ? Math.min(15, GRX.bk || 0) : 0, tot = gn + ak.length + LD.wm + (LD.hero ? 16 : 0), fin = Math.min(gn, look ? gn : gd) + ad + (LD.wm - w) + bk, pc = Math.min(.99, fin / Math.max(1, tot)); LD.pct = Math.max(LD.pct, pc);
  const sig = [gd, ad, w, look, bk].join(); if (sig !== LD.sig) { LD.sig = sig; LD.chg = now; $('ldRe').hidden = true; }
  $('ldFill').style.transform = `scaleX(${LD.pct})`; const idle = now - LD.chg; $('ldTxt').textContent = idle > 12000 ? '연결이 느려 조금 더 걸립니다…' : `${LD.txt} ${Math.round(LD.pct * 100)}%`; if (idle > 20000) $('ldRe').hidden = false;
  const rest = LD.fr >= 3 && now - LD.t0 > 350 && !w && ad >= ak.length && SPR.icons && !(ZONE.big && BM.left) && !(H3.on && H3.left) && !(typeof groundDirty === 'number' && groundDirty);
  if (look && ((rest && vo) || now - LD.look > (LD.hero ? 45000 : 10000))) { clearTimeout(LD.tm); LD.up = 0; LD.wm = 0; $('ldov').hidden = true; LD.rel = 1; ldPump(); } }
{ const r0 = renderGround; renderGround = function () { const r = r0.apply(this, arguments); if (typeof BM === 'object' && ZONE && ZONE.big) BM.left = 1; return r; }; }
{ const p0 = paused; paused = function () { return !!LD.up || p0.apply(this, arguments); }; }
{ const r0 = render; render = function () { if (LD.up && LD.hero && !LD.look && LD.fr > 3 && performance.now() - LD.rt < 400) return; LD.fr++; const r = r0.apply(this, arguments); LD.rt = performance.now(); return r; }   /* 막 뒤에서는 드문드문만 그려 새 모습 준비에 힘을 몰아준다 */; }
// 새 지역: 그 지역에 쓰이는 그림을 한꺼번에 부르고, 첫 화면에 보이는 것이 아직이면 잠깐 기다린다
setTimeout(() => { const z = loadZone; loadZone = function () { const r = z.apply(this, arguments); try { if (P) ldZone(zoneId); if (P && started && !LD.up) { const n = LD.fr; const t = setInterval(() => { if (LD.up) return clearInterval(t); if (LD.fr < n + 2) return; clearInterval(t); if ([...LD.wait].some(e => e.st !== 2)) ldVeil(); }, 30); } } catch (e) { console.warn('ld', e); } return r; }; }, 0);

/* ---------- 고르는 동안 미리 받기 · 메인 화면 영상은 들어가면 멈춘다 ---------- */
function ldPre(cls, form) { try { if (!ld3d()) return; const q = GR_CLS.find(z => z[2] === `char_${cls}_${form || 0}`); if (q) grBody(q[1]).catch(() => { }); } catch (_) { } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pick]'); if (b) { const s = typeof SAVES === 'object' && SAVES && SAVES[b.dataset.pick]; ldPre(b.dataset.pick, s && s.form); } }, true);
setTimeout(() => { try { let c = ''; try { c = localStorage.getItem('lg-last-cls') || ''; } catch (_) { } const L = Object.values(SAVES || {}).filter(s => s && s.cls), v = L.find(s => s.cls === c) || L[0]; if (!P && v) ldPre(v.cls, v.form); } catch (_) { } }, 1500);
setTimeout(() => { const S0 = startGame; startGame = function () { try { const v = document.querySelector('#flMain video.bg'); if (v && !v.__src) { v.pause(); v.__src = v.innerHTML; v.innerHTML = ''; v.removeAttribute('src'); v.load(); } } catch (_) { } const r = S0.apply(this, arguments); try { localStorage.setItem('lg-last-cls', P.cls); } catch (_) { } try { ldZone(zoneId); LD.vo = 1; ldVoice(true); } catch (e) { console.warn('ld', e); } return r; };
  const M = flMainShow; flMainShow = function (on) { try { const v = document.querySelector('#flMain video.bg'); if (on && v && v.__src) { v.innerHTML = v.__src; v.__src = ''; v.load(); const p = v.play(); if (p) p.catch(() => { }); } } catch (_) { } return M.apply(this, arguments); }; }, 0);

/* ---------- 이야기 음성 ---------- */
const LD_VS = new Set('__LDVS__'.split(' ')), LD_VX = {};   // 따로 둔 1·2장 이야기 음성 (vo/qs_<번호>.mp3)
{ const V = voPart; voPart = function (k, o, n) { if (!LD_VX.ok) { LD_VX.ok = 1; for (const h of LD_VS) { if (NV_IDX[h]) LD_VX['n' + NV_IDX[h][0]] = h; if (QV_IDX[h]) LD_VX['q' + QV_IDX[h][0]] = h; } } const h = LD_VX[k + o]; if (!h) return V(k, o, n);
    return fetch('vo/qs_' + h + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => V(k, o, n)); }; }
// 글에 맞는 녹음 찾기 (대화창이 찾는 순서와 같다: 마을 사람 → 이야기 묶음 → 새로 녹음한 것)
function ldVoOf(src) { const t = String(src).replace(/\\n/g, ' ').replace(/\\(['"`])/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), best = (L, ok) => { let z = null; for (const e of L) if (ok(e) && t.includes(e[1]) && (!z || e[1].length > z[1].length)) z = e; return z; };
  const a = NV_LIST.find(q => NV_IDX[q[0]] && t.includes(q[1])); if (a) return () => voPart('n', ...NV_IDX[a[0]]); const b = best(QV_LIST, e => QV_IDX[e[0]]); if (b) return () => voPart('q', ...QV_IDX[b[0]]); const c = best(Q5V, () => 1); return c && (() => fetch('vo/q5_' + c[0] + '.mp3').then(r => r.arrayBuffer())); }
function ldVoice(first) { const L = P && Q && STORY[Q.stage]; if (!L) { LD.vo = 2; return; } const i = Q.sq && Q.sq.s === Q.stage ? Q.sq.i : 0, key = Q.stage + ':' + i; if (LD.vk === key && !first) return; LD.vk = key; const ps = [];
  const add = s => { if (!s) return; for (const d of [s.d, ...(s.ch || []).map(c => c.reply)]) if (d) { const g = ldVoOf(d); if (g) ps.push(g()); } }; add(L[i]); add(L[i + 1] || (STORY[Q.stage + 1] || [])[0]);
  Promise.all(ps.map(p => p.catch(() => 0))).then(() => { LD.vo = 2; }); }
setInterval(() => { try { if (started && P && Q && !LD.up) ldVoice(); if (A8_PAR() < 10) { const k = Object.keys(NV_BUF); if (k.length > 5) for (const h of k.slice(0, k.length - 4)) if (!(NV_CUR && NV_CUR.h === h)) delete NV_BUF[h]; } } catch (_) { } }, 1000);   // 풀어 놓은 소리는 최근 것만 남긴다
const LD_ZA = __LDZA__;
// 들어간 뒤 한가할 때 다른 형태의 모습까지 준비해 둔다 (형태를 바꾸는 순간 바로 보이게)
setInterval(() => { try { if (!started || !P || !P.alive || LD.up || GRX.busy || GRX.pan || GRJ.fill || !ld3d() || !LD.look || performance.now() - LD.look < 3000 || (LD.pf || 0) > 4) return; const w = grOther(); if (w) grPrep(...w); } catch (_) { LD.pf = (LD.pf || 0) + 1; } }, 1500);

