/* ===== 2026-12-15 보스 HP바: 화면 위쪽 가운데 =====
   큰 보스(def.boss)뿐 아니라 이야기 보스(def.sb), 굴 주인(c1lord)도 싸움이 붙으면 위쪽 가운데에 이름과 HP바를 띄운다.
   예전 규칙(아래쪽 bottom:76/112/168/190px)은 모두 덮어쓴다. */
{ const st = document.createElement('style');
  st.textContent =
    '#hud #bossbar{top:max(10px,env(safe-area-inset-top,0px))!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;'
  + 'width:min(480px,calc(100% - 430px))!important;min-width:200px!important;z-index:41;text-align:center;pointer-events:none}'
  + '#hud #bossbar .nm{font-size:15px;color:#f0dcb0;letter-spacing:.06em;margin-bottom:3px;text-shadow:0 1px 3px #000,0 0 6px #000}'
  + '#hud #bossbar .bar{position:relative;height:14px;background:rgba(14,10,9,.78);border:1px solid #8c6c3e;border-radius:3px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.65)}'
  + '#hud #bossbar .bar i{background:linear-gradient(#c0402e,#74190f)!important}'
  + '#hud #bossbar .bar .hbTrail{position:absolute;left:0;top:0;bottom:0;width:100%;background:#e8c27a;opacity:.55;transform-origin:left;transition:transform .5s .25s;z-index:0}'
  + '#hud #bossbar .bar #bossFill{position:relative;z-index:1}'
  + '#hud #bossbar .bar em{position:absolute;inset:0;z-index:2;font:600 10px/14px sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 2px #000}'
  + '#hud.hbOn #toast{top:max(74px,calc(env(safe-area-inset-top,0px) + 74px))!important}'
  + '@media (max-width:1060px){#hud #bossbar{width:min(380px,calc(100% - 360px))!important;min-width:170px!important}}'
  + '@media (max-height:520px) and (orientation:landscape){#hud #bossbar .nm{font-size:12px;margin-bottom:2px}#hud #bossbar .bar{height:11px}#hud #bossbar .bar em{font-size:9px;line-height:11px}}'
  // 세로로 좁은 화면: 위쪽 양옆 창 사이가 좁아서 그 창들 바로 아래, 가운데에 넓게
  + '@media (max-width:640px) and (orientation:portrait){#hud #bossbar{top:var(--hbTop,96px)!important;width:calc(100% - 24px)!important}#hud.hbOn #toast{top:calc(var(--hbTop,96px) + 52px)!important}body.hbOn #bossLine{top:calc(var(--hbTop,96px) + 50px)!important}}';
  document.head.appendChild(st);
}
let hbKey = '', hbF = '', hbOn = null;
function hbPick() {
  let best = null, bs = -1;
  for (const m of monsters) {
    if (!m.alive || m.ally || m.tamed) continue;
    const s = m.def.boss ? 3 : m.def.sb ? 2 : m.c1lord ? 1 : 0;
    if (!s || !m.aggro) continue;
    if (s > bs || (s === bs && dxy(m.x, m.y, P.x, P.y) < dxy(best.x, best.y, P.x, P.y))) { best = m; bs = s; }
  }
  return best;
}
{ const uh = updHud; updHud = function (dt) {
    const r = uh.apply(this, arguments);
    const bb = $('bossbar'), hud = $('hud'); if (!bb || !hud) return r;
    const bar = bb.querySelector('.bar');
    if (bar && !bar.querySelector('em')) { const tr = document.createElement('i'); tr.className = 'hbTrail'; bar.prepend(tr); bar.appendChild(document.createElement('em')); }
    const m = (typeof P !== 'undefined' && P && monsters) ? hbPick() : null;
    bb.hidden = !m; if (hbOn !== !!m) { hbOn = !!m; hud.classList.toggle('hbOn', hbOn); document.body.classList.toggle('hbOn', hbOn); }
    if (!m) { hbKey = ''; return r; }
    const f = Math.max(0, Math.min(1, m.hp / m.maxhp));
    if (hbKey !== m.def.name) { hbKey = m.def.name; $('bossName').textContent = m.def.name; }
    const fs = f.toFixed(4), fill = $('bossFill'); fill.style.transformOrigin = 'left'; fill.style.transform = `scaleX(${fs})`;
    if (fs !== hbF) { hbF = fs; const tr = bar.querySelector('.hbTrail'); if (tr) tr.style.transform = `scaleX(${fs})`; bar.querySelector('em').textContent = Math.ceil(f * 100) + '%'; }
    // 세로 화면: 왼쪽·오른쪽 위 창 중 더 긴 쪽 바로 아래
    if (innerWidth <= 640 && innerHeight > innerWidth) {
      const a = document.querySelector('.tl'), b = document.querySelector('.tr');
      const h = Math.max(a ? a.getBoundingClientRect().bottom : 0, b ? b.getBoundingClientRect().bottom : 0);
      if (h > 0) document.documentElement.style.setProperty('--hbTop', Math.round(h + 4) + 'px');
    }
    return r; }; }
