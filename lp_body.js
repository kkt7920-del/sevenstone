/* 2026-12-16 몬스터가 맞을 때의 번쩍임: 흰색 대신 반투명 파란 빛 (patch_sg가 몬스터 그리기의 흰 번쩍임을 이 값으로 바꾼다) */
var HIT_TINT = ['rgb(60,130,255)', .55];
/* ===== 2026-12-16 모바일: 꾹 누르면 정보 =====
   휴대폰에는 마우스를 올리는 동작이 없어서 아이템·연마석(접두 옵션)·상점 물건·업적 정보를 볼 수 없었다.
   가방·장비·창고·상점·연마 창의 칸을 꾹 누르면(0.4초) 정보 창이 손가락 근처에 뜬다. 아무 곳이나 한 번 누르면 닫힌다. */
(function () {
  const LP_MS = 400;
  const st = document.createElement('style');
  st.textContent = '#lpTip{position:fixed;z-index:10050;width:min(300px,calc(100vw - 16px));max-height:min(72vh,560px);overflow:auto;-webkit-overflow-scrolling:touch;box-shadow:0 6px 24px rgba(0,0,0,.7);border:1px solid #8a6d3a!important;border-radius:6px;font-size:13px;pointer-events:auto}'
    + '#lpTip .lpX{display:block;margin-top:8px;text-align:center;color:#a89a80;font-size:11px}'
    + '#rsx,#rsx *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'
    + '.lpOn{outline:2px solid #ffd77a;outline-offset:-2px}';
  document.head.appendChild(st);
  let T = null, cell = null, sx = 0, sy = 0, eatClick = false;
  const tip = () => document.getElementById('lpTip');
  const close = () => { const t = tip(); if (t) t.remove(); document.querySelectorAll('.lpOn').forEach(e => e.classList.remove('lpOn')); };
  const polishItem = el => {   // 연마 창: 첫 줄은 고른 장비, 둘째 줄은 연마석
    const row = el.closest('.srow'), win = el.closest('.rsw'); if (!row || !win || !/POLISH/.test((win.querySelector('.rsh b') || {}).textContent || '')) return null;
    const rows = [...win.querySelectorAll('.srow')], k = rows.indexOf(row);
    if (k === 0 && RSX.tgt) return RSX.tgt.from === 'eq' ? P.gear[RSX.tgt.slot] : P.bag[RSX.tgt.i];
    if (k === 1 && RSX.stone != null) return P.bag[RSX.stone];
    return null; };
  const target = el => el.closest('[data-bi],[data-eq],[data-si],[data-sti],[data-ach]') || (el.closest('#rsx .srow .rscell, #rsx .srow') ? el.closest('.srow') : null);
  function html(c) {
    const d = c.dataset; let hv = null;
    if (d.bi != null) { if (!P.bag[+d.bi]) return ''; hv = { from: 'bag', i: +d.bi }; }
    else if (d.eq != null) { if (!P.gear[d.eq]) return ''; hv = { from: 'eq', slot: d.eq }; }
    else if (d.si != null) hv = { from: 'shop', i: +d.si };
    else if (d.sti != null) hv = { from: 'stash', i: +d.sti };
    else if (d.ach != null) hv = { ach: +d.ach };
    else { const it = polishItem(c); return it ? itemTip(it, 'bag') : ''; }
    const R = document.getElementById('rsxTip'); if (!R) return '';
    const h0 = RSX.hover; RSX.hover = hv; let out = '';
    try { rsxTipRender(); out = R.innerHTML; } catch (e) { console.warn('lp tip', e); }
    RSX.hover = h0; try { rsxTipRender(); } catch (_) { }
    return out;
  }
  function show(c, x, y) {
    const h = html(c); if (!h) return false;
    close(); const t = document.createElement('div'); t.id = 'lpTip'; t.className = 'rsw rsx-tip';
    t.innerHTML = h + '<span class="lpX">아무 곳이나 누르면 닫혀요</span>'; document.body.appendChild(t);
    c.classList.add('lpOn');
    const W = innerWidth, H = innerHeight, r = t.getBoundingClientRect();
    let L = Math.max(8, Math.min(W - r.width - 8, x - r.width / 2));
    let Tp = y - r.height - 28; if (Tp < 8) Tp = Math.min(H - r.height - 8, y + 28); if (Tp < 8) Tp = 8;
    t.style.left = L + 'px'; t.style.top = Tp + 'px';
    try { navigator.vibrate && navigator.vibrate(12); } catch (_) { }
    return true;
  }
  const cancel = () => { if (T) clearTimeout(T); T = null; cell = null; };
  document.addEventListener('pointerdown', e => {
    const t = tip();
    if (t) { if (!t.contains(e.target)) { close(); eatClick = true; e.stopPropagation(); e.preventDefault(); } return; }
    eatClick = false;
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    const rsx = document.getElementById('rsx'); if (!rsx || rsx.hidden || !rsx.contains(e.target)) return;
    const c = target(e.target); if (!c) return;
    cancel(); cell = c; sx = e.clientX; sy = e.clientY;
    T = setTimeout(() => { T = null; if (!cell) return; if (show(cell, sx, sy)) { eatClick = true; if (RSX.drag) { try { if (RSX.drag.g) RSX.drag.g.remove(); } catch (_) { } RSX.drag = null; document.body.classList.remove('invdragging'); } } }, LP_MS);
  }, true);
  document.addEventListener('pointermove', e => { if (cell && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel(); }, true);
  document.addEventListener('pointerup', cancel, true); document.addEventListener('pointercancel', cancel, true);
  document.addEventListener('click', e => { if (eatClick) { eatClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('dblclick', e => { if (tip()) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { const rsx = document.getElementById('rsx'); if (rsx && !rsx.hidden && rsx.contains(e.target)) e.preventDefault(); }, true);
  // 창이 닫히거나 다시 그려지면 떠 있던 정보 창도 닫는다
  { const c0 = rsxClose; rsxClose = function () { close(); return c0.apply(this, arguments); }; }
  // 휴대폰 안내 문구
  { const i0 = rsxInv; rsxInv = function () { const h = i0.apply(this, arguments); return (window.MB_BUILD === 'mobile' || (window.matchMedia && matchMedia('(pointer: coarse)').matches)) ? h.replace('누르면 정보 · 두 번 누르면 장착', '꾹 누르면 정보 · 두 번 누르면 장착') : h; }; }
})();
/* ===== 2026-12-16 모바일 최적화: 프레임 제한(배터리 절약) =====
   설정에서 '30프레임'을 고르면 화면을 1초에 30번만 그린다. 발열·배터리 소모가 크게 준다. (휴대폰 기본은 그대로 60) */
{ const fs0 = frameStep; let lastF = 0;
  frameStep = function (now) { if (OPT.fpsCap === 30 && now - lastF < 30) return; lastF = now; return fs0.apply(this, arguments); }; }
{ const os3 = openSettings; openSettings = function () { const r = os3.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stFps')) { const c = document.createElement('div'); c.className = 'card';
        const on = OPT.fpsCap === 30;
        c.innerHTML = `<div class="r"><div><b>프레임 제한</b><small>30프레임: 휴대폰 발열·배터리 절약</small></div><div class="seg" id="stFps"><button data-v="60" class="${on ? '' : 'on'}">60</button><button data-v="30" class="${on ? 'on' : ''}">30</button></div></div>`;
        box.appendChild(c); c.querySelectorAll('#stFps button').forEach(b => b.onclick = () => { OPT.fpsCap = +b.dataset.v === 30 ? 30 : 0; try { saveOpt(); } catch (_) { } openSettings(); }); } } catch (e) { console.warn('fps set', e); }
    return r; }; }
/* ===== 2026-12-16 레벨업 포인트 줄이기: 스킬 15→5, 능력치 5→3 =====
   이미 키운 캐릭터는 한 번, 새 기준으로 스킬·능력치를 모두 돌려받는다 (스킬 = 레벨×5, 능력치 = (레벨−1)×3). 장비·업적 보너스는 그대로. */
{ const SGp = startGame; startGame = function (cls, save) { const r = SGp.apply(this, arguments);
    try { if (P && typeof Q === 'object' && Q && !Q.pt3) { Q.pt3 = 1;
        if (save && P.lvl > 1) { const c = CLASSES[P.cls];
          if (c && c.stats) P.stats = { ...c.stats }; P.points = 3 * (P.lvl - 1);
          P.skills = { '0:0': 1, '1:0': 1 }; P.spts = 5 * P.lvl; P.tog = {}; P.atk = [[null, null, null, null], [null, null, null, null]];
          if (P.bars) P.bars = P.bars.map(b => Array.isArray(b) ? b.map(() => null) : b);
          try { recalc(true); } catch (_) { } P.hp = Math.min(P.hp, P.maxhp); P.mp = Math.min(P.mp, P.maxmp);
          setTimeout(() => toast(`레벨업 보상이 바뀌어(스킬 5 · 능력치 3) 스킬 ${P.spts}개·능력치 ${P.points}개를 돌려받았어요. 다시 찍어 주세요`, 'gold'), 2600); }
        try { persist(); } catch (_) { } } } catch (e) { console.warn('pt3', e); }
    return r; }; }
