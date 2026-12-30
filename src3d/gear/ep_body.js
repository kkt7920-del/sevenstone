/* ===== 에픽 몬스터 (2026-12-12) =========================================================================================
   1장 맵의 무리마다 가끔 '에픽' 한 마리가 섞인다: 같은 몬스터라도 번개·신속·흡혈·강철·화염·빙결·마비 가운데 한 속성을 지니고,
   더 단단하고 세며, 머리 위에 속성 색 이름과 체력 바가 늘 보이고 발밑에 속성 빛이 돈다. 쓰러뜨리면 정예처럼 장비를 떨어뜨린다. */
const EPIC = [
  { k: 'bolt', n: '번개의', col: '#9fd0ff', rgb: '150,200,255', d: '때릴 때 번개가 한 번 더 내리친다' },
  { k: 'haste', n: '신속한', col: '#ffe27a', rgb: '255,226,122', d: '빠르게 움직이고 빠르게 때린다' },
  { k: 'vamp', n: '흡혈하는', col: '#ff6a7a', rgb: '255,90,110', d: '입힌 피해만큼 체력을 빨아들인다' },
  { k: 'iron', n: '강철의', col: '#c8d2dc', rgb: '200,210,220', d: '받는 피해가 절반, 체력이 더 많다' },
  { k: 'fire', n: '화염의', col: '#ff9a4a', rgb: '255,140,60', d: '맞으면 몇 초 동안 불에 탄다' },
  { k: 'frost', n: '빙결의', col: '#8fe8ff', rgb: '140,230,255', d: '맞으면 잠시 느려진다' },
  { k: 'shock', n: '마비의', col: '#d9a6ff', rgb: '210,160,255', d: '맞으면 가끔 몸이 굳는다' }
];
function epicMake(m) {
  const A = EPIC[Math.floor(rnd() * EPIC.length)], d = m.def;
  m.ep = A; m.lvl += 1;
  m.def = Object.assign({}, d, { name: A.n + ' ' + d.name, elite: true, cd: d.cd != null ? d.cd * (A.k === 'haste' ? .55 : 1) : d.cd, spd: d.spd != null ? d.spd * (A.k === 'haste' ? 1.35 : 1.05) : d.spd });
  m.maxhp = Math.round(m.maxhp * (A.k === 'iron' ? 4.2 : 3)); m.hp = m.maxhp; m.dmg *= 1.4; m.xp = Math.round(m.xp * 4);
  if (P && started) logMsg(`[에픽] ${m.def.name}이(가) 나타났습니다! · ${A.d}`, 'gold');
}
// packs: when one wakes, sometimes one of its members (not the leader) is an epic
{ const bs = bmSpawn; bmSpawn = function () {
    const before = new Set(monsters); bs();
    if (!ZONE || !ZONE.ch1) return;
    const fresh = monsters.filter(m => !before.has(m) && m.pack && !m.def.boss);
    const packs = new Set(fresh.map(m => m.pack));
    for (const p of packs) { if (p._epDone) continue; p._epDone = 1; if (rnd() > (p.r > 3 ? .32 : .16)) continue;
      const pool = fresh.filter(m => m.pack === p && m.type !== p.lead); if (pool.length) epicMake(pool[Math.floor(rnd() * pool.length)]); }
  }; }
// what each power does when an epic hits you
{ const hp0 = hurtPlayer; let inner = false; hurtPlayer = function (amt, src) {
    const A = src && src.ep && !inner ? src.ep : null; const before = P ? P.hp : 0;
    hp0.apply(this, arguments);
    if (!A || !P || !P.alive) return; const dealt = Math.max(0, before - P.hp);
    if (A.k === 'bolt') { later(.18, () => { if (!P.alive || !src.alive) return; inner = true; hurtPlayer(src.dmg * .45, null); inner = false; if (typeof mtThunder === 'function') mtThunder(P.x, P.y, .6); else sparks(P.x, P.y, A.col, 10, 30); floater(P.x, P.y, '번개', A.col, 13, 70); }); }
    else if (A.k === 'vamp' && dealt > 0 && src.alive) { const h = Math.round(dealt * .6); src.hp = Math.min(src.maxhp, src.hp + h); floater(src.x, src.y, '+' + h, A.col, 13, 60); }
    else if (A.k === 'fire') { P._epBurn = { until: time + 4, dps: Math.max(1, src.dmg * .12), acc: 0 }; floater(P.x, P.y, '화상', A.col, 13, 70); }
    else if (A.k === 'frost') { P._epSlow = time + 2.2; floater(P.x, P.y, '둔화', A.col, 13, 70); }
    else if (A.k === 'shock' && rnd() < .2 && !(P._epStun > time)) { P._epStun = time + .8; floater(P.x, P.y, '마비', A.col, 14, 72); ring(P.x, P.y, .9, `rgba(${A.rgb},.9)`, .4, 3); }
  }; }
// 강철: takes half the damage
{ const dm0 = dmgMonster; dmgMonster = function (m, base, o) { if (m && m.ep && m.ep.k === 'iron') base *= .5; return dm0.call(this, m, base, o); }; }
// burning, slowed and stunned on the player (only for the frame's update, the stats are put back afterwards)
{ const up0 = update; update = function (dt) {
    if (!P || !P.alive) return up0.apply(this, arguments);
    const b = P._epBurn; if (b && b.until > time) { b.acc += dt; if (b.acc >= .5) { b.acc = 0; P.hp -= Math.round(b.dps * .5); floater(P.x, P.y, '-' + Math.round(b.dps * .5), '#ff9a4a', 12, 50); if (P.hp <= 0) { P.hp = 0; die(); } } }
    const sp = P.speed, slow = P._epSlow > time, stun = P._epStun > time;
    if (stun) { P.speed = 0; P.moveTo = null; P.path = null; } else if (slow) P.speed = sp * .6;
    try { return up0.apply(this, arguments); } finally { if (P) P.speed = sp; }
  }; }
// looks: the power's light at the feet, its colour on the name, and the health bar always shown
{ const dm = drawMonster; drawMonster = function (c, m) {
    if (m.ep && m.alive) { const x = isoX(m.x, m.y), y = isoY(m.x, m.y), A = m.ep, t = time, p = .55 + .25 * Math.sin(t * 4 + m.seed);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 2, x, y, 30); g.addColorStop(0, `rgba(${A.rgb},${.55 * p})`); g.addColorStop(1, `rgba(${A.rgb},0)`); c.fillStyle = g;
      c.beginPath(); c.ellipse(x, y, 30, 15, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(${A.rgb},${.8 * p})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 22, 11, 0, 0, TAU); c.stroke(); c.restore(); }
    dm.apply(this, arguments);
    if (m.ep && m.alive) { const x = isoX(m.x, m.y), y = isoY(m.x, m.y), d = m.def, A = m.ep, w = 44, bx = x - w / 2, by = y - d.h - 14;
      c.save(); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(bx - 1, by - 1, w + 2, 6); c.fillStyle = A.col; c.fillRect(bx, by, w * Math.max(0, m.hp / m.maxhp), 4);
      c.font = '700 11px "IBM Plex Sans KR", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const nm = `Lv${m.lvl} ${d.name}`; c.fillStyle = 'rgba(0,0,0,.75)'; c.fillText(nm, x + 1, by - 4); c.fillStyle = A.col; c.fillText(nm, x, by - 5); c.restore(); }
  }; }
