/* ===== 2026-12-18 임무 창: 필드 이벤트 · 모바일 한 줄 칩 · 보상 상자 등급 =====
   1) 지금 지역의 필드 이벤트(습격·축복·사연·숨긴 상자·구출·호위)와 아직 안 연 보상 상자를 임무 창에 보여 준다.
      가까운 것부터 셋까지, 화면 기준 방향 화살표와 거리(칸)를 붙인다. 끝난 이벤트는 사라진다.
   2) 모바일: 접힌 임무 창은 '◆ 임무 · 이벤트 2' 한 줄 칩으로만 남는다. 누르면 전체가 펼쳐진다(원래처럼 잠시 뒤 다시 접힘).
   3) 보상 상자 모양이 등급마다 다르다: 숨긴 상자 = 나무 상자, 이벤트 보상(습격·구출·호위) = 은빛 철 상자,
      굴 주인의 보물 = 붉은 칠 황금 상자. 상자 둘레 빛도 등급 색으로, 은빛 상자는 물약 하나·금화를 더 준다. */
const QP_ARW = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
function qpDir(x, y) { const dx = x - P.x, dy = y - P.y, sx = dx - dy, sy = (dx + dy) * .5, d = Math.hypot(dx, dy);
  const i = ((Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) % 8) + 8) % 8; return { a: QP_ARW[i], d: Math.round(d) }; }
function qpRows() {
  if (!P || !ZONE || !ZONE.ch1 || typeof C1X !== 'object' || !C1X.ev) return [];
  const R = [], at = (x, y) => qpDir(x, y);
  for (const e of C1X.ev) { let t = null, x = e.x, y = e.y;
    if (e.k === 'ambush') t = e.st === 1 ? `습격 ${Math.max(1, e.wave || 1)} / 3 · 막는 중` : !e.st ? `습격 · ${e.name}` : null;
    else if (e.k === 'shrine') t = !e.st ? `축복 · ${e.name}` : null;
    else if (e.k === 'lore') t = !e.st ? `사연 · ${e.name}` : null;
    else if (e.k === 'rescue') t = e.st === 1 ? `구출 ${e.freed || 0} / ${e.n} · 우리를 열어 주세요` : !e.st ? `구출 · ${e.name}` : null;
    else if (e.k === 'escort') { if (e.st === 1) { t = `호위 중 · ${e.who} 체력 ${Math.max(0, Math.round(e.hp))}%`; x = e.mx; y = e.my; } else if (!e.st) t = `호위 · ${e.who}`; }
    if (t) R.push({ t, x, y, d: dxy(P.x, P.y, x, y), act: e.st === 1 }); }
  for (const c of C1X.chests || []) if (!c.opened) R.push({ t: `${['', '상자', '보상 상자', '보물 상자'][c.tier || 1]} · ${c.name || '보물 상자'}`, x: c.cx, y: c.cy, d: dxy(P.x, P.y, c.cx, c.cy), chest: 1 });
  R.sort((a, b) => (b.act ? 1 : 0) - (a.act ? 1 : 0) || a.d - b.d);
  return R;
}
{ const sh = window.c1SideHtml, sg = window.c1SideSig;
  c1SideHtml = function () { let h = ''; try { const R = qpRows(); h = R.slice(0, 3).map(r => { const w = qpDir(r.x, r.y); return `<small class="fev${r.act ? ' on' : ''}">${r.chest ? '▣' : '◆'} ${r.t} <b>${w.a} ${w.d}칸</b></small>`; }).join('');
      const q = $('quest'); if (q) q.dataset.fev = R.length ? ` · 이벤트 ${R.length}` : ''; } catch (_) { }
    return h + (sh ? sh.apply(this, arguments) : ''); };
  c1SideSig = function () { let s = ''; try { s = qpRows().slice(0, 3).map(r => { const w = qpDir(r.x, r.y); return r.t + w.a + Math.round(w.d / 4); }).join('|') + qpRows().length; } catch (_) { }
    return s + (sg ? sg.apply(this, arguments) : ''); }; }
{ const st = document.createElement('style');
  st.textContent = '#quest small.fev{color:#d9c9a6}#quest small.fev b{font-weight:600;color:#ecd08f;margin-left:3px;white-space:nowrap}#quest small.fev.on{color:#ffb39a}'
    // mobile: folded, the panel is one small chip
    + 'body.mob #questWin:not(.qopen){width:auto!important;max-width:none!important;min-width:0!important;min-height:0!important;height:auto!important;cursor:pointer}'
    + 'body.mob #questWin:not(.qopen) .wtitle{display:none!important}'
    + 'body.mob #questWin:not(.qopen) #quest{display:flex!important;align-items:center;gap:5px;padding:3px 9px 3px 7px!important;font-size:0!important;line-height:1!important;white-space:nowrap}'
    + 'body.mob #questWin:not(.qopen) #quest > *{display:none!important}'
    + "body.mob #questWin:not(.qopen) #quest::before{content:'';flex:none;width:6px;height:6px;transform:rotate(45deg);background:#ecd08f;box-shadow:0 0 5px #ecd08f}"
    + "body.mob #questWin:not(.qopen) #quest::after{content:'임무' attr(data-fev);font-size:11px;font-weight:600;color:#f1e3c2;letter-spacing:.02em}";
  document.head.appendChild(st); }

// ---- reward chests by tier ----
function qpChestSpr() {
  const S = SPR.int_chest; if (!S || !S.img || !(S.img.naturalWidth || S.img.width) || SPR.int_chest_t2) return !!SPR.int_chest_t2;
  const W = S.img.naturalWidth || S.img.width, H = S.img.naturalHeight || S.img.height;
  const make = (fn) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.drawImage(S.img, 0, 0); const id = g.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx ? (mx - mn) / mx : 0;
      let h = 0; if (mx !== mn) { const dd = mx - mn; h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h *= 60; if (h < 0) h += 360; }
      const o = fn(h, s, v); const c = (o.v) * (o.s), x = c * (1 - Math.abs((o.h / 60) % 2 - 1)), m = o.v - c; let R, G, B; const hh = o.h;
      if (hh < 60) [R, G, B] = [c, x, 0]; else if (hh < 120) [R, G, B] = [x, c, 0]; else if (hh < 180) [R, G, B] = [0, c, x]; else if (hh < 240) [R, G, B] = [0, x, c]; else if (hh < 300) [R, G, B] = [x, 0, c]; else [R, G, B] = [c, 0, x];
      d[i] = Math.round((R + m) * 255); d[i + 1] = Math.round((G + m) * 255); d[i + 2] = Math.round((B + m) * 255); }
    g.putImageData(id, 0, 0); return { img: cv, w: S.w, h: S.h }; };
  const gold = (h, s, v) => h >= 34 && h <= 62 && s > .35 && v > .42, wood = (h, s, v) => h < 34 || h > 340;
  // 은빛 철 상자: gold trim turns to silver, the planks to blued iron
  SPR.int_chest_t2 = make((h, s, v) => gold(h, s, v) ? { h, s: s * .1, v: Math.min(1, v * 1.12) } : wood(h, s, v) ? { h: 212, s: s * .38, v: v * .78 } : { h, s, v });
  // 붉은 칠 황금 상자: red lacquered planks, the gold brighter
  SPR.int_chest_t3 = make((h, s, v) => gold(h, s, v) ? { h: Math.min(52, h + 3), s: Math.min(1, s * 1.08), v: Math.min(1, v * 1.15) } : wood(h, s, v) ? { h: 356, s: Math.min(1, s * 1.35 + .1), v: Math.min(1, v * 1.05) } : { h, s, v });
  return true;
}
const qpTier = o => o.big ? 3 : /전리품|숨겨 둔|감사|유물/.test(o.name || '') ? 2 : 1;
{ const cc = c1xChest; c1xChest = function (x, y, o) { const c = cc.apply(this, arguments); c.tier = qpTier(o || {}); if (c.tier > 1) c.spr = 'int_chest_t' + c.tier; qpChestSpr(); return c; }; }
{ const cl = c1xLoot; c1xLoot = function (c) { const was = c && !c.opened, r = cl.apply(this, arguments);
    if (was && c.tier === 2) { drops.push({ x: c.cx - .5, y: c.cy - .3, k: 'hp', n: 1, t: 0 }); drops.push({ x: c.cx + .6, y: c.cy - .2, k: 'gold', n: Math.round((c.lv || 4) * 14), t: 0 }); }
    return r; }; }
// the sprite may not be ready when the first chest is placed: fall back to the plain one until it is
{ const dp = drawProp; drawProp = function (c, o) { if (o && o.c1chest && o.tier > 1 && !SPR[o.spr]) { if (!qpChestSpr()) { const s = o.spr; o.spr = 'int_chest'; try { return dp.apply(this, arguments); } finally { o.spr = s; } } } return dp.apply(this, arguments); }; }
// the glow round a chest in its tier's colour (the old warm glow stays under the plain chests)
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); try { if (!ZONE || !ZONE.ch1 || !C1X.chests) return;
    for (const ch of C1X.chests) { if (ch.opened || (ch.tier || 1) < 2) continue; const sx = isoX(ch.cx, ch.cy), sy = isoY(ch.cx, ch.cy); if (Math.abs(sx + camOX) > 4000) continue;
      const col = ch.tier === 3 ? '255,120,70' : '170,210,255', a = .3 + .18 * Math.sin(time * 3.2 + ch.cx);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = `rgb(${col})`; c.beginPath(); c.ellipse(sx, sy - 6, ch.tier === 3 ? 34 : 28, ch.tier === 3 ? 15 : 12, 0, 0, TAU); c.fill();
      if (ch.tier === 3) { const g = c.createLinearGradient(0, sy - 130, 0, sy); g.addColorStop(0, 'rgba(255,200,120,0)'); g.addColorStop(1, `rgba(255,190,110,${a * .9})`); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(sx - 9, sy - 130, 18, 130); }
      c.restore(); } } catch (_) { } }; }
