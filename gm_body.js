/* ===== 2026-12-15 보석·강화석·연마석 그림 + 가방의 재료 칸 + 보석을 장비 위로 끌어다 놓아 박기 =====
   art/gems.webp 한 장(192px 칸 18개): 루비·사파이어·에메랄드·토파즈·자수정 · 강화석 · 연마석 12계열 */
const GM_N = 18, GM_STONE = { str: 6, agi: 7, int: 8, vit: 9, luk: 10, spi: 11, power: 12, armor: 13, hp: 14, mp: 15, crit: 16, haste: 17 };
const gmCss = n => `background-image:url(art/gems.webp);background-size:${GM_N * 100}% 100%;background-position:${n / (GM_N - 1) * 100}% 0;background-repeat:no-repeat`;
// 보석 등급: 조각난 → 완벽한, 그림은 같고 빛깔과 크기로 나눈다
const GM_GF = ['saturate(.55) brightness(.78)', 'saturate(.8) brightness(.9)', 'none', 'saturate(1.15) brightness(1.1) drop-shadow(0 0 3px rgba(255,255,255,.45))', 'saturate(1.3) brightness(1.2) drop-shadow(0 0 5px rgba(255,240,200,.8))'];
const GM_GS = [.7, .8, .9, .96, 1];
{ const ii = itemIcon; itemIcon = function (it, slot) {
    if (it && it.slot === 'stone' && it.pf && GM_STONE[it.pf.key] != null) return `<span class="ic img" style="--rc:${RAR[it.rar].c};${gmCss(GM_STONE[it.pf.key])}">${SLOT.stone ? SLOT.stone.g : ''}</span>`;
    return ii.apply(this, arguments); }; }
const gemFitTxt = t => Object.values(SOCK_SH).filter(S => S.ok.includes(t)).map(S => S.n).join('·');
function gmGemCell(t, g, n) {
  return `<span class="rscell gmc" data-gem="${t}${g}" title="${gemName(t, g)} × ${n} · ${GEM_SH[t].f} ${gemFitTxt(t)} 소켓에 끌어다 놓으면 박혀요"><span class="ic img" style="${gmCss(t)};filter:${GM_GF[g]};transform:scale(${GM_GS[g]})"></span><i class="gmp">${'•'.repeat(g + 1)}</i><i class="gms">${GEM_SH[t].f}</i><span class="lv">${n}</span></span>`;
}
function gmMatsHtml() {
  const M = MATS(); let c = `<span class="rscell gmc" data-enh="1" title="강화석 × ${M.enh} · 대장장이 하나에게서 장비 강화에 써요"><span class="ic img" style="${gmCss(5)}"></span><span class="lv">${M.enh}</span></span>`;
  M.gem.forEach((r, t) => r.forEach((n, g) => { if (n > 0) c += gmGemCell(t, g, n); }));
  return `<div class="rsmats"><span class="bl">재료</span><div class="rsmg">${c}</div></div>`;
}
// 재료는 따로 창을 두지 않고 가방 칸 안에 함께 놓는다: 장비·물약은 앞에서부터, 재료는 마지막 가방의 끝 빈칸부터 채운다
function gmMatCells() {
  const M = MATS(), L = [];
  if (M.enh > 0) L.push(`<span class="rscell gmc" data-enh="1" title="강화석 × ${M.enh} · 대장장이 하나에게서 장비 강화에 써요"><span class="ic img" style="${gmCss(5)}"></span><span class="lv">${M.enh}</span></span>`);
  M.gem.forEach((r, t) => r.forEach((n, g) => { if (n > 0) L.push(gmGemCell(t, g, n)); }));
  return L;
}
function gmMergeMats(h) {
  const L = gmMatCells(); if (!L.length) return h;
  const bn = Math.max(1, P.bagN || 1), tot = bn * BAG_PER, tab = Math.min(RSX.btab || 0, 4), empt = [];
  for (let i = tot - 1; i >= 0 && empt.length < L.length; i--) if (!P.bag[i]) empt.push(i);
  empt.reverse(); const over = L.slice(empt.length);
  empt.forEach((gi, k) => { if (Math.floor(gi / BAG_PER) !== tab) return; h = h.replace(new RegExp(`<button class="rscell(?: sel)?" data-bi="${gi}"></button>`), L[k]); });
  if (over.length && tab === bn - 1) { const last = `data-bi="${tot - 1}"`, a = h.indexOf(last); if (a >= 0) { const e = h.indexOf('</button>', a) + 9; h = h.slice(0, e) + over.join('') + h.slice(e); } }
  // 재료가 다른 가방에 있으면 그 탭에 작은 점
  const tabs = new Set(empt.map(gi => Math.floor(gi / BAG_PER))); if (over.length) tabs.add(bn - 1);
  tabs.forEach(k => { if (k !== tab) h = h.replace(`data-btab="${k}"`, `data-btab="${k}" data-mats="1"`); });
  return h;
}
{ const inv = rsxInv; rsxInv = function () { const h = inv.apply(this, arguments); try { return gmMergeMats(h); } catch (e) { console.warn('mats', e); return h; } }; }
// 끌어다 놓기 (가방 끌기와 따로 움직인다)
const GMD = { d: null };
function gmSocket(it, t, g) {
  if (!GEAR_OK(it)) { toast('보석은 장비에만 박을 수 있어요'); return false; }
  const M = MATS(); if (!(M.gem[t][g] > 0)) return false;
  if (!gemFits(it, t)) { toast(`${GEM_SH[t].f} ${gemName(t, g)}은(는) ${gemFitTxt(t)} 소켓 보석이에요 · 이 장비는 ${sockShape(it).n} 소켓(${sockShape(it).fit})`); return false; }
  if (!it.sock) { toast('이 장비에는 소켓이 없어요 · 세공사 브람에게 구멍을 뚫어 달라고 하세요'); return false; }
  it.gems = it.gems || []; let i = -1; for (let k = 0; k < it.sock; k++) if (!it.gems[k]) { i = k; break; }
  if (i < 0) { toast('빈 소켓이 없어요 · 세공사 브람에게서 보석을 빼거나 구멍을 더 뚫을 수 있어요'); return false; }
  M.gem[t][g]--; it.gems[i] = [t, g]; itRefresh(it);
  toast(`${it.name}에 ${gemName(t, g)}을(를) 박았습니다 · ${gemTxt(t, g)}`, 'gold'); sfx('chime'); try { sparks(P.x, P.y, `rgb(${GEMS[t].col})`, 12, 30); } catch (_) { }
  return true;
}
document.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('[data-gem],[data-enh]'); if (!el || $('rsx').hidden) return;
  GMD.d = { el, sx: e.clientX, sy: e.clientY, pid: e.pointerId, on: false, g: null };
}, true);
document.addEventListener('pointermove', e => {
  const D = GMD.d; if (!D || e.pointerId !== D.pid) return;
  if (!D.on && D.el.dataset.gem && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) > 7) { D.on = true; D.g = document.createElement('div'); D.g.className = 'invghost'; D.g.innerHTML = D.el.innerHTML; document.body.appendChild(D.g); document.body.classList.add('invdragging'); }
  if (!D.on) return; D.g.style.left = e.clientX + 'px'; D.g.style.top = e.clientY + 'px';
  const t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest('[data-eq],[data-bi]');
  document.querySelectorAll('.invdrop,.invno').forEach(x => x !== c && x.classList.remove('invdrop', 'invno'));
  if (c) { const it = c.dataset.eq ? P.gear[c.dataset.eq] : P.bag[+c.dataset.bi], ok = it && GEAR_OK(it) && gemFits(it, +D.el.dataset.gem[0]); c.classList.toggle('invdrop', !!ok); c.classList.toggle('invno', !ok); }
});
document.addEventListener('pointerup', e => {
  const D = GMD.d; if (!D || e.pointerId !== D.pid) return; GMD.d = null;
  if (!D.on) {   // 눌렀다 떼기: 무엇인지 알려 준다
    if (D.el.dataset.enh) toast(`강화석 ${MATS().enh}개 · 대장장이 하나에게서 장비 강화(+1~+10)에 써요`);
    else { const t = +D.el.dataset.gem[0], g = +D.el.dataset.gem[1]; toast(`${GEM_SH[t].f} ${gemName(t, g)} × ${MATS().gem[t][g]} · ${gemTxt(t, g)} · ${gemFitTxt(t)} 장비에 끌어다 놓으면 박혀요`); }
    return; }
  D.g.remove(); document.body.classList.remove('invdragging'); document.querySelectorAll('.invdrop,.invno').forEach(x => x.classList.remove('invdrop', 'invno'));
  RSX.noClick = performance.now();
  const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest('[data-eq],[data-bi]'); if (!c) return;
  const it = c.dataset.eq ? P.gear[c.dataset.eq] : P.bag[+c.dataset.bi]; if (!it) return;
  const t = +D.el.dataset.gem[0], g = +D.el.dataset.gem[1];
  if (gmSocket(it, t, g)) { persist(); rsxRender(); }
});
document.addEventListener('pointercancel', () => { const D = GMD.d; if (D && D.g) D.g.remove(); GMD.d = null; document.body.classList.remove('invdragging'); });
{ const st = document.createElement('style'); st.textContent = '.rsmats{display:flex;align-items:flex-start;gap:6px;padding:4px 6px;border-top:1px solid #3a2a14}.rsmats .bl{font-size:11px;color:#c9b48a;padding-top:8px;white-space:nowrap}.rsmg{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;flex:1}.gmc{touch-action:none;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(150,190,230,.22)}.rsbag[data-mats]::after{content:"";position:absolute;right:2px;top:2px;width:5px;height:5px;border-radius:50%;background:#8fc2ff}.rsbag{position:relative}.gmc .ic{display:block}.gmc .gms{position:absolute;right:2px;top:0;font-size:9px;color:#fff;text-shadow:0 1px 1px #000;font-style:normal;line-height:11px}.invno{outline:2px solid #e05a4a !important;outline-offset:-2px}.gmc .gmp{position:absolute;left:2px;top:0;font-size:7px;letter-spacing:-1px;color:#ffe9a8;text-shadow:0 1px 1px #000;font-style:normal;line-height:10px}';
  document.head.appendChild(st); }

// 예전에 아무 장비에나 박아 둔 보석은, 맞지 않는 소켓이면 한 번 가방(재료)으로 돌려준다
{ const sg = startGame; startGame = function (cls, save) { const r = sg.apply(this, arguments);
    try { if (P && !Q.gemSh) { const M = MATS(); let n = 0; for (const it of [...P.bag, ...SLOTS.map(s => P.gear[s])]) if (it && it.gems) it.gems.forEach((gm, i) => { if (gm && !gemFits(it, gm[0])) { M.gem[gm[0]][gm[1]]++; it.gems[i] = null; n++; itRefresh(it); } });
        Q.gemSh = 1; if (n) setTimeout(() => toast(`보석 소켓 모양이 생겼어요 · 맞지 않는 보석 ${n}개를 재료 칸으로 돌려드렸어요`, 'gold'), 2500); persist(); } } catch (e) { console.warn('gemSh', e); }
    return r; }; }
