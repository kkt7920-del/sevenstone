
/* ===== 2026-12-15 머리 위 이름표: 캐릭터에 마우스를 대거나(PC) 꾹 누르면(모바일)
   이름 · 레벨 · HP바가 머리 위에 뜬다. 다른 플레이어가 생기면 window.OTHER_PLAYERS
   ([{x,y,z,name,lvl,hp,maxhp,cls}])에 넣기만 하면 같은 방식으로 보인다. ===== */
const NP = { a: new Map(), press: null };
function npList() {
  const L = [];
  if (P && P.alive) { const c = CLASSES[P.cls] || {}; L.push({ key: 'me', x: P.x, y: P.y, z: P.z || 0, name: (Q && Q.pname) || (P.form ? c.alt : c.name) || '가디언', lvl: P.lvl, hp: P.hp, maxhp: P.maxhp, job: P.form ? c.alt : c.name, me: true }); }
  for (const o of (window.OTHER_PLAYERS || [])) if (o && o.hp > 0) L.push({ key: 'o:' + (o.id ?? o.name), x: o.x, y: o.y, z: o.z || 0, name: o.name, lvl: o.lvl, hp: o.hp, maxhp: o.maxhp, job: o.job || '' });
  return L;
}
function npHit(e, px, py) { const sx = isoX(e.x, e.y), sy = isoY(e.x, e.y) - e.z; return Math.abs(px - sx) < 24 && py > sy - 84 && py < sy + 8; }
cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') NP.press = { t: performance.now(), id: e.pointerId }; }, true);
['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (NP.press && NP.press.id === e.pointerId) { if (NP.press.on) NP.press.keep = performance.now() + 2500; NP.press.done = true; } }));
function npWanted(e) {
  if (!started || !pointer.over && !(NP.press && !NP.press.done)) { /* fall through for keep */ }
  const over = npHit(e, pointer.x, pointer.y);
  if (pointer.mouse) return pointer.over && over;
  const pr = NP.press; if (!pr) return false;
  if (!pr.done) { if (over && performance.now() - pr.t > 420) { pr.on = pr.on || e.key; } return pr.on === e.key; }
  return pr.on === e.key && performance.now() < (pr.keep || 0);
}
function npDraw(c) {
  const dt = 1 / 60;
  for (const e of npList()) {
    let a = NP.a.get(e.key) || 0; a = npWanted(e) ? Math.min(1, a + dt * 7) : Math.max(0, a - dt * 4); NP.a.set(e.key, a); if (a <= .01) continue;
    // HP바 하나 안에 "닉네임 Lv N" (직업은 넣지 않음)
    const sx = Math.round(isoX(e.x, e.y)), sy = Math.round(isoY(e.x, e.y) - e.z - 84 - (1 - a) * 6);
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 10px "Noto Sans KR", sans-serif'; const txt = `${e.name || ''}  Lv ${e.lvl ?? 1}`;
    const bw = Math.max(72, Math.ceil(c.measureText(txt).width) + 18), bh = 12, bx = sx - bw / 2, by = sy - bh / 2, k = Math.max(0, Math.min(1, e.hp / (e.maxhp || 1)));
    c.fillStyle = 'rgba(8,6,5,.82)'; c.beginPath(); c.roundRect(bx - 1.5, by - 1.5, bw + 3, bh + 3, 6); c.fill();
    c.strokeStyle = 'rgba(214,180,110,.65)'; c.lineWidth = 1; c.stroke();
    c.save(); c.beginPath(); c.roundRect(bx, by, bw, bh, 5); c.clip();
    c.fillStyle = 'rgba(60,12,10,.9)'; c.fillRect(bx, by, bw, bh);
    const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, e.me ? '#d8463a' : '#3f7fd6'); g.addColorStop(1, e.me ? '#7e1812' : '#1d3f7a'); c.fillStyle = g; c.fillRect(bx, by, bw * k, bh);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(bx, by, bw * k, 3); c.restore();
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(txt, sx, sy + .5);
    c.fillStyle = e.me ? '#fff1cf' : '#e4eeff'; c.fillText(txt, sx, sy + .5);
    c.restore();
  }
}
{ const tf = drawTopFx; drawTopFx = function (c) { const r = tf.apply(this, arguments); try { npDraw(c); } catch (_) { } return r; }; }
