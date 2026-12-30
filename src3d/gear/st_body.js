/* ===== 하울 마을 창고 상자 (2026-12-13) ===================================================================================
   광장의 창고 상자를 누르면 가방 옆에 창고 창이 열린다. 모든 직업이 같은 창고를 함께 쓴다(브라우저에 따로 저장).
   금화로 단계를 올리면 칸이 늘고 상자 모습이 바뀐다: 나무 24 → 구리 36 → 은 48 → 금 60 → 크리스탈 72 → 다이아 96.
   가방 물건: 누르고 '창고에 넣기'(또는 두 번 누르기) · 창고 물건: 누르고 '가방으로 꺼내기'(또는 두 번 누르기). */
const STASH_T = [
  { n: '나무 상자', cap: 24, cost: 0, col: '#c9a27a' },
  { n: '구리 상자', cap: 36, cost: 1500, col: '#e0915a' },
  { n: '은 상자', cap: 48, cost: 5000, col: '#d6dde6' },
  { n: '금 상자', cap: 60, cost: 15000, col: '#ffd45a' },
  { n: '크리스탈 상자', cap: 72, cost: 40000, col: '#9fe6ff' },
  { n: '다이아 상자', cap: 96, cost: 100000, col: '#d9f4ff' }
];
const STASH_KEY = 'sevenstone-stash';
const STASH = (() => { try { const o = JSON.parse(localStorage.getItem(STASH_KEY) || '{}'); return { tier: Math.max(0, Math.min(5, o.tier | 0)), items: Array.isArray(o.items) ? o.items : [] }; } catch (_) { return { tier: 0, items: [] }; } })();
const stashCap = () => STASH_T[STASH.tier].cap;
function stashSave() { try { localStorage.setItem(STASH_KEY, JSON.stringify(STASH)); } catch (_) { } }
const stashSpr = () => SPR['stash_' + STASH.tier] ? 'stash_' + STASH.tier : 'int_chest';
for (let k = 0; k < 6; k++) { const im = new Image(), key = 'stash_' + k; im.onload = () => { SPR[key] = { img: im, w: im.width * .32, h: im.height * .32 }; try { for (const o of statics) if (o.stash) o.spr = stashSpr(); } catch (_) { } }; im.onerror = () => { }; setTimeout(() => { im.src = 'art/' + key + '.webp'; }, k === STASH.tier ? 0 : 900); }
// the chest on the square
{ const g0 = ZONES.c1town.gen; ZONES.c1town.gen = function () { g0.apply(this, arguments);
    let [x, y] = [61.6, 66.4]; if (!canStand(x, y, false)) { const o = nearestOpen(x, y, false); if (o) { x = o[0] + .5; y = o[1] + .5; } }
    statics.push({ k: 'prop', spr: stashSpr(), x: x - .5, y: y - .5, w: 1, d: 1, id: 'stash', name: '창고 상자', ax: x + .2, ay: y + .9, oy: 8, stash: 1 }); }; }
{ const oi = openInteract; openInteract = function (it) { if (it && it.id === 'stash') { RSX.stab = 0; rsxOpen('stash'); return; } return oi.apply(this, arguments); }; }
// the stash window (left of the bag)
function rsxStash() {
  const T = STASH_T[STASH.tier], cap = T.cap, nt = Math.ceil(cap / 24), tab = Math.min(RSX.stab || 0, nt - 1), sel = RSX.sel;
  let cells = ''; for (let i = 0; i < 24; i++) { const gi = tab * 24 + i; cells += gi < cap ? cellHtml(STASH.items[gi], `data-sti="${gi}"`, sel && sel.from === 'stash' && sel.i === gi) : '<span class="rscell lock" title="잠긴 칸"></span>'; }
  const tabs = Array.from({ length: 4 }, (_, k) => `<button class="rsbag${k === tab ? ' on' : ''}${k >= nt ? ' lock' : ''}" data-stab="${k}">${ROMAN[k]}</button>`).join('');
  const it = selItem(sel), nx = STASH_T[STASH.tier + 1];
  const act = it && sel.from === 'bag' ? `<button class="rsbtn" data-a="stin" ${STASH.items.length >= cap ? 'disabled' : ''}>창고에 넣기</button>` : it && sel.from === 'stash' ? `<button class="rsbtn" data-a="stout" ${P.bag.length >= BAG_MAX ? 'disabled' : ''}>가방으로 꺼내기</button>` : '<span class="qty" style="font-size:11px;color:#8a7a60">물건을 고르세요</span>';
  const up = nx ? `<button class="rsbtn" data-a="stup" ${P.gold < nx.cost ? 'disabled' : ''} title="${nx.cap}칸으로">${nx.n}로 · ${fmtGold(nx.cost)}냥</button>` : '<span class="qty" style="font-size:11px;color:#9fe6ff">최고 단계</span>';
  return `<div class="rsw rsx-shop rsx-stash"><div class="rsh"><b>STORAGE</b><small style="color:${T.col}">${T.n} · ${STASH.items.length}/${cap}</small><button data-a="close" aria-label="닫기">×</button></div>
    <div class="stbig"><span class="stimg" style="${SPR['stash_' + STASH.tier] ? `background-image:url(art/stash_${STASH.tier}.webp)` : ''}"></span><div><b style="color:${T.col}">${T.n}</b><small>모든 직업이 함께 쓰는 창고 · 다음: ${nx ? `${nx.n} ${nx.cap}칸` : '없음'}</small></div></div>
    <div class="rsfoot stact">${act}${up}</div>
    <div class="rstabs">${tabs}</div><div class="rsgrid">${cells}</div></div>`;
}
{ const s0 = selItem; selItem = function (sel) { if (sel && sel.from === 'stash') return STASH.items[sel.i] || null; return s0.apply(this, arguments); }; }
function stashIn(i) { const it = P.bag[i]; if (!it || STASH.items.length >= stashCap()) { if (it) toast('창고가 가득 찼어요'); return; } P.bag.splice(i, 1); STASH.items.push(it); stashSave(); persist(); RSX.sel = { from: 'stash', i: STASH.items.length - 1 }; RSX.stab = Math.floor((STASH.items.length - 1) / 24); sfx('ui'); }
function stashOut(i) { const it = STASH.items[i]; if (!it || P.bag.length >= BAG_MAX) { if (it) toast('가방이 가득 찼어요'); return; } STASH.items.splice(i, 1); it.id = itemSeq++; P.bag.push(it); stashSave(); persist(); RSX.sel = { from: 'bag', i: P.bag.length - 1 }; sfx('ui'); }
function stashUp() { const nx = STASH_T[STASH.tier + 1]; if (!nx || P.gold < nx.cost) return; P.gold -= nx.cost; STASH.tier++; stashSave(); persist();
  for (const o of statics) if (o.stash) { o.spr = stashSpr(); sparks(o.x + .5, o.y + .5, nx.col, 24, 50); ring(o.x + .5, o.y + .5, 1.3, 'rgba(255,230,160,.9)', .5, 5); }
  logMsg(`창고 상자가 ${nx.n}로 바뀌었습니다 · ${nx.cap}칸`, 'gold'); floater(P.x, P.y, nx.n + '!', nx.col, 16, 90); sfx('coin'); }
{ const a0 = rsxAct; rsxAct = function (a) {
    if (a === 'stin' && RSX.sel && RSX.sel.from === 'bag') { stashIn(RSX.sel.i); rsxRender(); return; }
    if (a === 'stout' && RSX.sel && RSX.sel.from === 'stash') { stashOut(RSX.sel.i); rsxRender(); return; }
    if (a === 'stup') { stashUp(); rsxRender(); return; }
    return a0.apply(this, arguments); }; }
{ const r0 = rsxRender; rsxRender = function () {
    if (RSX.mode === 'stash' && !$('rsx').hidden) { const M = $('rsxMain');
      // the stash panel goes in front of the bag, then the usual wiring
      const inv = rsxInv; rsxInv = () => rsxStash() + inv(); try { r0.apply(this, arguments); } finally { rsxInv = inv; }
      const hov = h => { RSX.hover = h; rsxTipRender(); };
      M.querySelectorAll('[data-sti]').forEach(el => { const i = +el.dataset.sti;
        el.addEventListener('mouseenter', () => hov({ from: 'stash', i })); el.addEventListener('mouseleave', () => hov(null));
        el.addEventListener('click', () => { if (!STASH.items[i]) return; RSX.sel = { from: 'stash', i }; rsxRender(); });
        el.addEventListener('dblclick', () => { if (STASH.items[i]) { stashOut(i); rsxRender(); } }); });
      M.querySelectorAll('[data-stab]').forEach(el => el.addEventListener('click', () => { const k = +el.dataset.stab; if (k * 24 < stashCap()) { RSX.stab = k; rsxRender(); } }));
      // in the storage, a double tap on a bag item puts it away (instead of wearing it)
      M.querySelectorAll('[data-bi]').forEach(el => el.addEventListener('dblclick', e => { e.stopImmediatePropagation(); const i = +el.dataset.bi; if (P.bag[i]) { stashIn(i); rsxRender(); } }, true));
      return; }
    return r0.apply(this, arguments); }; }
{ const st = document.createElement('style'); st.textContent = `
  .rsx-stash .stbig{display:flex;gap:8px;align-items:center;padding:4px 8px;border-bottom:1px solid #3a2a14}.rsx-stash .stact{display:flex;gap:6px;justify-content:space-between;align-items:center;padding:5px 8px}
  .rsx-stash .stimg{width:40px;height:40px;flex:none;background:url(art/int_chest.webp) center/contain no-repeat}
  .rsx-stash .stbig b{display:block;font-size:13px}.rsx-stash .stbig small{display:block;color:#a89878;font-size:10.5px}
  .rsx-stash .rstabs{display:flex;gap:3px;padding:5px 8px 0}.rsx-stash .rsgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;padding:6px 8px}
  #quest small.c1s{color:#e8c98a}
  body.mobile .rsx-stash .rsgrid{grid-template-columns:repeat(8,1fr)}
  body.mobile #dialog .sheet #dlgActions{position:sticky;bottom:-18px;z-index:2;padding-top:10px;padding-bottom:10px;background:linear-gradient(to bottom,rgba(16,22,36,0),#111827 14px)}
  #toastPill{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:60;pointer-events:none;padding:5px 14px;border-radius:14px;background:rgba(20,14,8,.86);border:1px solid #6a5230;color:#f3dfb0;font-size:12.5px;white-space:nowrap;opacity:0;transition:opacity .25s}
  #toastPill.on{opacity:1}`; document.head.appendChild(st); }

/* ===== 하울 마을 세공사 (2026-12-13): 접두사 부여(연마석 새기기) · 접두사 바꾸기(금화, 부서지지 않음) · 연마석 사기 ===== */
const RR_FEE = [60, 150, 400, 1000, 2500];
NPC_NAME.gem = '세공사 브람';
setTimeout(() => { const L = (ZONES.c1town.npcs || []).slice(); if (L.some(n => n.id === 'gem')) return; const g = { id: 'gem', name: '세공사 브람', x: 59.8, y: 57.0, reach: 1.6, fx: -1 }; Object.defineProperty(g, 'spr', { get: SPR_NPC_GEM, enumerable: true }); L.push(g); npcList('c1town', L); }, 0);
function SPR_NPC_GEM() { return 'npc_gem'; }
function gemTalk() {
  DLG_MODE = 'npc';
  showDialog('세공사 브람', '하울 마을 · 세공소', '<p>칼을 두드리던 손으로 이젠 보석을 깎소. 망가진 것보다 고칠 수 있는 걸 만지고 싶어서.</p><p>장비에 <b>접두사</b>를 새겨 주거나(연마석이 필요하오), 이미 붙은 접두사를 다른 것으로 바꿔 주지. 바꾸는 건 금화만 받소. 장비가 부서질 일은 없소.</p>', [
    { label: '접두사 부여 (연마석 새기기)', fn: () => { closeDialog(); rsxOpen('polish'); } },
    { label: '접두사 바꾸기', fn: () => { closeDialog(); rsxOpen('reroll'); } },
    { label: '연마석 사기', fn: () => { closeDialog(); openShop('pfx'); } },
    { label: '닫기', ghost: true, fn: closeDialog }]);
}
{ const oi = openInteract; openInteract = function (it) { if (it && it.id === 'gem') { const s = storyCur && storyCur(); if (!(s && s.t === 'talk' && s.npc === 'gem')) { gemTalk(); return; } } return oi.apply(this, arguments); }; }
function rsxReroll() {
  const sel = RSX.sel, it = sel && (sel.from === 'bag' || sel.from === 'eq') ? selItem(sel) : null, ok = it && it.pfx && it.pfx.length;
  const rows = ok ? it.pfx.map((p, i) => `<div class="srow" style="cursor:default"><div><b style="color:#7fc8ff">${p.name}</b><small style="color:#a89a80">${STAT_LABEL[p.k]} +${fmtStat(p.k, p.v)} · ${p.t + 1}단계</small></div><button class="rsbtn" data-a="rr${i}" ${P.gold < RR_FEE[p.t] ? 'disabled' : ''} style="margin-left:auto">바꾸기 · ${fmtGold(RR_FEE[p.t])}냥</button></div>`).join('') : '';
  const res = RSX.rrRes ? `<div style="padding:6px 8px;color:#7fe08a;font-weight:700">${RSX.rrRes}</div>` : '';
  return `<div class="rsw rsx-shop"><div class="rsh"><b>REFORGE</b><small>세공사 브람 · 접두사 바꾸기</small><button data-a="close" aria-label="닫기">×</button></div>
    <div style="padding:8px;color:#c9b48a;font-size:11px;line-height:1.5">가방이나 착용 칸에서 <b style="color:#ffe9a8">장비</b>를 고른 뒤, 바꿀 접두사를 누르세요. 같은 단계의 다른 접두사로 바뀝니다. <span style="color:#7fe08a">장비는 부서지지 않습니다.</span></div>
    <div class="srow" style="cursor:default">${cellHtml(it, '')}<div><b style="color:${it ? RAR[it.rar].c : '#8a7a60'}">${it ? it.name : '장비를 고르세요'}</b><small style="color:#a89a80">${it ? (ok ? '접두사 ' + it.pfx.length + '개' : '바꿀 접두사가 없습니다 · 연마석으로 먼저 새기세요') : ''}</small></div></div>${rows}${res}</div>`;
}
function rerollPfx(i) {
  const sel = RSX.sel, it = sel && (sel.from === 'bag' || sel.from === 'eq') ? selItem(sel) : null; if (!it || !it.pfx || !it.pfx[i]) return;
  const p = it.pfx[i], fee = RR_FEE[p.t]; if (P.gold < fee) return;
  const pool = (PFX_POOL[it.slot] || PFX_POOL.trinket).filter(k => k !== p.key && !it.pfx.some(q => q.key === k)); if (!pool.length) { toast('바꿀 수 있는 다른 접두사가 없어요'); return; }
  P.gold -= fee; const np = makePfx(pool[Math.floor(rnd() * pool.length)], p.t, it.ilvl || 1); it.pfx[i] = np; rebuildItem(it); recalc(); persist();
  RSX.rrRes = `${p.name} → ${np.name} (${STAT_LABEL[np.k]} +${fmtStat(np.k, np.v)})`; sfx('level'); sparks(P.x, P.y, '#9fd0ff', 10, 30);
}
{ const a0 = rsxAct; rsxAct = function (a) { if (RSX.mode === 'reroll' && /^rr\d$/.test(a)) { rerollPfx(+a.slice(2)); rsxRender(); return; } return a0.apply(this, arguments); }; }
{ const r0 = rsxRender; rsxRender = function () {
    if (RSX.mode === 'reroll' && !$('rsx').hidden) { const inv = rsxInv; rsxInv = () => rsxReroll() + inv(); try { return r0.apply(this, arguments); } finally { rsxInv = inv; } }
    if (RSX.mode !== 'reroll') RSX.rrRes = null;
    return r0.apply(this, arguments); }; }

/* ===== 하울 마을 사람들 3D 모델 (2026-12-13): 오르나·미로·하나·세린·포나·세공사 브람 + 들판의 오스·한나. SE 한 방향, 24프레임 대기 동작 ===== */
const NPC_MAN = {"npc_hana_idle_SE":{"ax":34.5,"ay":137.9,"fw":73,"fh":140,"ms":188,"n":24,"cols":6},"npc_pona_idle_SE":{"ax":20.7,"ay":104.5,"fw":57,"fh":106,"ms":167,"n":24,"cols":6},"npc_hanna_idle_SE":{"ax":26.3,"ay":133.1,"fw":70,"fh":139,"ms":186,"n":24,"cols":6},"npc_orna_idle_SE":{"ax":35.6,"ay":123.5,"fw":79,"fh":135,"ms":165,"n":24,"cols":6},"npc_miro_idle_SE":{"ax":44.8,"ay":147.5,"fw":97,"fh":149,"ms":188,"n":24,"cols":6},"npc_serin_idle_SE":{"ax":50.4,"ay":132.7,"fw":91,"fh":134,"ms":420,"n":4,"cols":4},"npc_os_idle_SE":{"ax":31.7,"ay":142.9,"fw":73,"fh":150,"ms":186,"n":24,"cols":6},"npc_gem_idle_SE":{"ax":32.4,"ay":137.5,"fw":77,"fh":140,"ms":229,"n":24,"cols":6}};
function npcFrame(n) { const M = A8_MAN[n.spr + '_idle_SE']; if (!M || !(M.n > 1)) return 0; return Math.floor((time * 1000 + (n.x * 977 % 1500)) / (M.ms || 180)) % M.n; }
setTimeout(() => {
  Object.assign(A8_MAN, NPC_MAN); for (const k in NPC_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k);
  const give = (zone, ids) => { const z = ZONES[zone]; if (!z) return; for (const n of z.npcs || []) if (ids.includes(n.id) && !Object.getOwnPropertyDescriptor(n, 'spr')?.get) n.spr = 'npc_' + n.id; };
  give('c1town', ['orna', 'miro', 'hana', 'serin', 'pona']); give('c1saw', ['os']); give('c1grave', ['hanna']);
}, 0);

setTimeout(() => { try { if (BUILD === 'mobile') document.body.classList.add('mobile'); } catch (_) { } }, 0);

/* ===== 하울 마을 여관 (2026-12-13): 쉬면 체력·정신력이 다 차고 나쁜 상태가 풀림 ===== */
function c1InnTalk() {
  const fee = Q.beaTold ? 0 : 10 + (P.lvl || 1) * 2;
  DLG_MODE = 'npc';
  showDialog('여관 주인 베아', '하울 마을 · 여관 「등불 쉼터」', '<p>전쟁 통에 손님이 끊겼지만 등불은 늘 켜 둬요. 돌아올 사람이 있으니까요.</p><p>따뜻한 국 한 그릇에 마른 이불 한 채. 한숨 자고 나면 몸이 가벼워질 거예요.</p>', [
    { label: fee ? `쉬어 간다 (${fee}냥)` : '쉬어 간다 (무료)', disabled: P.gold < fee, fn: () => { if (P.gold < fee) return; P.gold -= fee; closeDialog(); fadeT = .9;
        later(.45, () => { P.hp = P.maxhp; P.mp = P.maxmp; for (const k of ['poison', 'burn', 'slowT', 'chillT', 'stunT', '_epBurn']) if (P[k]) P[k] = 0; persist();
          floater(P.x, P.y, '푹 쉬었다', '#ffe0a0', 15, 90); logMsg(`여관에서 쉬었습니다 · 체력과 정신력이 모두 찼습니다${fee ? ` (${fee}냥)` : ''}`, 'gold'); sfx('level'); }); } },
    { label: '닫기', ghost: true, fn: closeDialog }]);
}
{ const oi = openInteract; openInteract = function (it) { if (it && it.id === 'inn' && zoneId === C1_TOWN) { c1InnTalk(); return; } return oi.apply(this, arguments); }; }
