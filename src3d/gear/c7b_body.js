/* ===== 7장 새 보스 둘 (2026-12-24) =====
   군단의 횃불잡이(torchm): 불타는 하울, 부서진 제단으로 가는 길을 막는다. 지금 게임에 나온다.
   이름 잊은 가디언(lostg): 7장 '비석의 땅'의 보스. 싸움 방식만 먼저 만들어 두었고, 그 지역이 생기면 자리에 세운다.
   몸은 둘 다 있던 3D 그림을 빌려 쓴다 (새 몸은 크레딧 승인 뒤에). */
const C7B = { last: null };
(function () {
  const mk = (id, base, o) => { if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], { boss: true, elite: true, deadT: 2.4 }, o); };
  mk('torchm', 'c3mbJ', { name: '군단의 횃불잡이', hp: 250000, dmg: 455, spd: 1.25, range: 2.2, cd: 1.1, xp: 6200, r: 1, sb: 'c7torch', scale: 1.95, h: 178, tint: '#1a0a08', tintA: .42, aura: '255,120,40' });
  mk('lostg', 'c4mbG', { name: '이름 잊은 가디언', hp: 290000, dmg: 480, spd: 1.1, range: 2.3, cd: 1.15, xp: 7600, r: 1.05, sb: 'c7lost', scale: 1.95, h: 192, tint: '#2c2848', tintA: .55, aura: '150,120,255' });
  Object.assign(STORY_BOSS, {
    c7torch: { col: '255,130,50', fx: 'fx_explosion', strike: '재가 될 때까지 태워라!', wave: '불길이 번진다!', call: '어둠아, 불빛을 따라오너라!', adds: ['hfsum', 'hfhound'], lv: 69, rage: '제단은 이미 무너졌다! 너도 함께 타라!' },
    c7lost: { col: '160,130,255', fx: 'fx_dark', strike: '물러가라… 여기는 아직 전장이다', wave: '이름이… 떠오르지 않는다…', call: '일어나라, 함께 쓰러졌던 자들아', adds: ['hfsum'], lv: 78, rage: '나는… 누구를 위해 싸웠는가!' }
  });
  try { Object.assign(BOSS_LINES, {
    c7torch: { sp1: '네가 선 그 자리를 태워 주마!', sp3: '불길이 사방으로 번진다!', sp2: '어둠아, 불빛을 따라오너라!' },
    c7lost: { sp1: '물러가라… 여기는 아직 전장이다', sp3: '이름이… 떠오르지 않는다…', sp2: '일어나라, 함께 쓰러졌던 자들아' }
  }); } catch (_) { }
  try { Object.assign(BP_LINE, {
    torchm: ['마을 하나로는 불이 모자라는군!', '그분이 태우라 하셨다! 모조리!'],
    lostg: ['비석마다… 이름이 있는데… 내 것만 없다…', '빛이여… 왜 나를 두고 갔는가!']
  }); } catch (_) { }
  // 처음 잡을 때 나오는 고유 장비
  try { const add = (t, slot, who, n, st, sp, lore) => { BU[t] = { slot, boss: t, who, n, st, sp, tx: Object.keys(sp).map(k => BG_SP[k](sp[k])).join(' · '), lore }; BU_OF[t] = t; };
    add('torchm', 'hands', '군단의 횃불잡이', '횃불잡이의 그을린 장갑', { power: 14, armor: 26 }, { bossD: .1 }, '하울을 태운 손에서 벗겨 냈다. 아직도 연기 냄새가 난다.');
    add('lostg', 'armor', '이름 잊은 가디언', '이름 잊은 가디언의 갑옷', { armor: 64, hp: 160 }, { dr: .09 }, '안쪽에 이름을 새긴 자국이 있다. 글자만 지워졌다.');
  } catch (e) { console.warn('c7b', e); }
})();

const c7Ang = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// 땅 위의 부채꼴 (a0에서 a1까지, 안쪽 반지름 r0, 바깥 r1)
function c7Wedge(c, x, y, r0, r1, a0, a1) { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / .13)); c.beginPath();
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, X = x + Math.cos(a) * r1, Y = y + Math.sin(a) * r1; i ? c.lineTo(isoX(X, Y), isoY(X, Y)) : c.moveTo(isoX(X, Y), isoY(X, Y)); }
  for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, X = x + Math.cos(a) * r0, Y = y + Math.sin(a) * r0; c.lineTo(isoX(X, Y), isoY(X, Y)); } c.closePath(); }

/* ---------- 횃불잡이 1) 횃불 던지기: 횃불이 날아가 떨어질 자리가 빨갛게 차오르고, 떨어진 자리는 5초 동안 탄다 ---------- */
function c7Torches(m, n) {
  try { bossSay(m, '횃불을 던진다! 발밑을 보아라!', '#ffb070'); } catch (_) { } m.actT = 0; m._skAlt = true; m._hold = time + .7;
  const L = []; for (let k = 0; k < n; k++) { const a = rnd() * TAU, r = k ? 1.8 + rnd() * 3.6 : 0, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r, d = 1.35 + k * .12; if (k && !canStand(x, y, false)) continue; L.push({ x, y, d }); bTele({ type: 'circle', x, y, r: 1.7, dur: d }); }
  C7B.last = { k: 'torch', L }; const sx = m.x, sy = m.y, dur = 1.35 + n * .12 + 5;
  for (const f of L) later(f.d, () => { f.on = time; try { fx('fx_explosion', f.x, f.y, { z: 10, size: 130, cap: 20 }); sfx('boom'); } catch (_) { } shake(3); if (m.alive && P.alive && dxy(P.x, P.y, f.x, f.y) < 1.7) hurtPlayer(m.dmg * 1.05, m); });
  let tick = 0; spxAdd({ dur,
    upd: q => { if (!P.alive || !m.alive || time < tick) return; if (L.some(f => f.on && time - f.on > .3 && time - f.on < 5 && dxy(P.x, P.y, f.x, f.y) < 1.35)) { tick = time + .5; hurtPlayer(m.dmg * .28, m); } },
    td: (c, q) => { for (const f of L) {
        if (!f.on) { const k = Math.min(1, q.t / f.d), x = sx + (f.x - sx) * k, y = sy + (f.y - sy) * k, z = 60 * (1 - k) + Math.sin(k * Math.PI) * 130, X = isoX(x, y), Y = isoY(x, y) - z;   // 돌며 날아가는 횃불
          c.save(); c.translate(X, Y); c.rotate(q.t * 11); c.strokeStyle = '#4a2f1a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(9, 0); c.stroke(); c.restore();
          const cs = Math.cos(q.t * 11), sn = Math.sin(q.t * 11); sgFire(c, X + cs * 14, Y + sn * 14 + 8, .42, 1, f.d, time, 1); continue; }
        const u = time - f.on; if (u > 5) continue; const a = Math.min(1, u / .2) * Math.min(1, (5 - u) / .8);
        for (let i = 0; i < 5; i++) { const t = i * 2.4 + f.d * 7, r = i ? .85 : 0, x = f.x + Math.cos(t) * r, y = f.y + Math.sin(t) * r; sgFire(c, isoX(x, y), isoY(x, y) + 4, .55 + (i % 3) * .1, a * .92, i * .23 + f.d, time, i % 2 ? 1 : -1); } } },
    gd: (c, q) => { for (const f of L) { if (!f.on) continue; const u = time - f.on; if (u > 5) continue; const a = Math.min(1, (5 - u) / .8); c7Wedge(c, f.x, f.y, 0, 1.45, 0, TAU); c.fillStyle = `rgba(24,10,6,${.5 * a})`; c.fill(); c.strokeStyle = `rgba(255,70,30,${.55 * a})`; c.lineWidth = 2; c.stroke(); } } });
}
/* ---------- 횃불잡이 2) 조여 오는 불의 고리: 고리에는 끊어진 틈이 하나 있다. 틈에 서면 불이 지나간다
   2단계: 고리가 두 번(틈의 자리가 바뀜) · 3단계: 불이 조여 오는 동안 틈이 천천히 돈다 ---------- */
function c7FireRing(m, ph) { return st => {
  const C = { x: m.x, y: m.y }, R0 = 10.5, TELE = 2.1, SW = 1.9, n = ph >= 2 ? 2 : 1, rings = []; let g = Math.atan2(P.y - C.y, P.x - C.x) + 1.2 + rnd() * .8;
  for (let k = 0; k < n; k++) { rings.push({ t0: k * (TELE + SW + .25), g, half: ph >= 3 ? .5 : .46, rot: ph >= 3 ? (rnd() < .5 ? -1 : 1) * .55 : 0, hit: 0 }); g += Math.PI * (.6 + rnd() * .8); }
  const D = rings[n - 1].t0 + TELE + SW; C7B.last = { k: 'ring', C, rings };
  try { bossSay(m, ph >= 3 ? '불의 고리가 돈다! 달아나 보아라!' : '불이 조여 온다! 빠져나갈 틈이 있을까?', '#ffb070'); } catch (_) { }
  const gap = (f, q) => f.g + f.rot * Math.max(0, Math.min(1, (q - f.t0 - TELE) / SW)), rad = (f, q) => R0 - (R0 - .4) * ((q - f.t0 - TELE) / SW);
  spxAdd({ dur: D + .3,
    upd: q => { if (!m.alive || !P.alive) return; for (const f of rings) { const u = q.t - f.t0 - TELE; if (u < 0 || u > SW || f.hit) continue; const d = dxy(P.x, P.y, C.x, C.y); if (d < .9) continue;
          if (Math.abs(d - rad(f, q.t)) < .5 && c7Ang(Math.atan2(P.y - C.y, P.x - C.x), gap(f, q.t)) > f.half + .06) { f.hit = 1; C6HIT(st, m, 1.15, '불길!'); } }
        if (!q.b && q.t > TELE) { q.b = 1; shake(5); try { sfx('boom'); } catch (_) { } } },
    gd: (c, q) => { for (const f of rings) { const u = q.t - f.t0; if (u < 0 || u > TELE + SW) continue; const k = Math.min(1, u / TELE), a0 = gap(f, q.t) + f.half, a1 = a0 + TAU - f.half * 2, r1 = u < TELE ? R0 : Math.max(.5, rad(f, q.t));
          c7Wedge(c, C.x, C.y, .5, r1, a0, a1); c.fillStyle = 'rgba(255,45,35,.13)'; c.fill(); c.strokeStyle = 'rgba(255,60,40,.75)'; c.lineWidth = 2; c.stroke();
          if (u < TELE) { c7Wedge(c, C.x, C.y, R0 - (R0 - .5) * k, R0, a0, a1); c.fillStyle = 'rgba(255,45,35,.24)'; c.fill(); }   // 바깥에서 안으로 빨갛게 차오른다
          if (f.rot) { const s = Math.sign(f.rot), e = a0 - f.half, r = 5; c.strokeStyle = 'rgba(255,210,120,.8)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 8; i++) { const a = e + s * (i / 8) * .4, X = C.x + Math.cos(a) * r, Y = C.y + Math.sin(a) * r; i ? c.lineTo(isoX(X, Y), isoY(X, Y)) : c.moveTo(isoX(X, Y), isoY(X, Y)); }
            const e1 = e + s * .4; for (const dr of [-.5, .5]) { const X = C.x + Math.cos(e1) * r, Y = C.y + Math.sin(e1) * r, X2 = C.x + Math.cos(e1 - s * .1) * (r + dr), Y2 = C.y + Math.sin(e1 - s * .1) * (r + dr); c.moveTo(isoX(X, Y), isoY(X, Y)); c.lineTo(isoX(X2, Y2), isoY(X2, Y2)); } c.stroke(); } } },
    td: (c, q) => { for (const f of rings) { const u = q.t - f.t0 - TELE; if (u < -.35 || u > SW) continue; const R = u < 0 ? R0 : Math.max(.5, rad(f, q.t)), G = gap(f, q.t), N = Math.max(8, Math.round(TAU * R / .85)), al = u < 0 ? 1 + u / .35 : Math.min(1, (SW - u) / .25), P0 = [];
          for (let i = 0; i < N; i++) { const a = i / N * TAU; if (c7Ang(a, G) < f.half) continue; const x = C.x + Math.cos(a) * R, y = C.y + Math.sin(a) * R; P0.push([isoY(x, y), isoX(x, y), i]); }
          P0.sort((p, r) => p[0] - r[0]); for (const [Y, X, i] of P0) sgFire(c, X, Y + 6, .78 + (i % 3) * .12, al, i * .37, time, i % 2 ? 1 : -1); } } });
  return D; }; }

/* ---------- 이름 잊은 가디언 1) 비석의 이름: 네 비석 가운데 하나에만 금빛 이름이 떠오른다. 그 곁에 서면 어둠이 비켜 가고 그가 이름을 기억해 낸다
   3단계: 이름이 중간에 다른 비석으로 옮겨 간다 ---------- */
function c7Names(m, ph) { return st => {
  const C = { x: m.x, y: m.y }, S = [], a0 = rnd() * TAU, TELE = ph >= 3 ? 4 : 3.2;
  for (let k = 0; k < 4; k++) { let x, y; for (let r = 5; r > 2; r -= .5) { x = C.x + Math.cos(a0 + k * TAU / 4) * r; y = C.y + Math.sin(a0 + k * TAU / 4) * r; if (canStand(x, y, false)) break; } S.push({ x, y }); }
  let g = Math.floor(rnd() * 4); const g2 = (g + 1 + Math.floor(rnd() * 3)) % 4, SAFE_R = 1.9; const cur = t => ph >= 3 && t > 1.7 ? g2 : g; C7B.last = { k: 'name', S, cur, g, g2, ph };
  try { bossSay(m, ph >= 3 ? '이름이… 옮겨 간다… 잡아 다오…' : '어느 비석이냐… 내 이름이 적힌 것은…', '#c8b8ff'); } catch (_) { }
  later(TELE, () => { if (!m.alive) return; const s = S[cur(9)]; shake(9); flash(.22, '40,20,80'); try { sfx('boom'); } catch (_) { } if (P.alive && dxy(P.x, P.y, C.x, C.y) < 13 && dxy(P.x, P.y, s.x, s.y) > SAFE_R) C6HIT(st, m, 1.35, '이름 없는 어둠에 삼켜졌다!'); });
  spxAdd({ dur: TELE + .9,
    gd: (c, q) => { const k = Math.min(1, q.t / TELE), s = S[cur(q.t)], boom = q.t > TELE, R = 13;
        c.save(); c7Wedge(c, C.x, C.y, 0, R, 0, TAU); c.fillStyle = boom ? `rgba(18,8,40,${.7 * (1 - (q.t - TELE) / .9)})` : 'rgba(255,45,35,.1)'; c.fill();
        if (!boom) { c7Wedge(c, C.x, C.y, 0, R * k, 0, TAU); c.fillStyle = 'rgba(255,45,35,.2)'; c.fill(); }
        c7Wedge(c, s.x, s.y, 0, SAFE_R, 0, TAU); c.fillStyle = 'rgba(255,214,120,.34)'; c.fill(); c.strokeStyle = 'rgba(255,226,150,.95)'; c.lineWidth = 3; c.stroke(); c.restore(); },
    td: (c, q) => { const rise = Math.min(1, q.t / .4) * Math.min(1, (TELE + .9 - q.t) / .4), O = S.map((s, i) => [isoY(s.x, s.y), s, i]).sort((p, r) => p[0] - r[0]);
        for (const [Y, s, i] of O) { const X = isoX(s.x, s.y), on = i === cur(q.t), H = 92 * rise, W = 40, im = (SPR.c7_stA || SPR.menhir || {}).img;
          c.save(); c.globalAlpha = rise; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X, Y, 28, 12, 0, 0, TAU); c.fill();
          if (im && (im.naturalWidth || im.width)) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = H * iw / ih; c.drawImage(im, X - w / 2, Y - H + 6, w, H); }
          else { c.fillStyle = '#5c5a66'; c.beginPath(); c.moveTo(X - W / 2, Y); c.lineTo(X - W / 2 + 4, Y - H * .85); c.quadraticCurveTo(X, Y - H * 1.08, X + W / 2 - 4, Y - H * .85); c.lineTo(X + W / 2, Y); c.closePath(); c.fill(); }
          c.globalCompositeOperation = 'lighter'; const col = on ? '255,214,120' : '130,100,230', pu = .75 + .25 * Math.sin(q.t * 6 + i), gr = c.createRadialGradient(X, Y - H * .5, 2, X, Y - H * .5, on ? 70 : 34); gr.addColorStop(0, `rgba(${col},${(on ? .6 : .28) * pu})`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(X - 70, Y - H * .5 - 70, 140, 140);
          c.restore(); } } });
  return TELE + .1; }; }
/* ---------- 이름 잊은 가디언 2) 옛 검술: 앞 → 등 뒤 → 다시 앞, 부채꼴이 차례로 차오르며 벤다 ---------- */
function c7OldSword(m, ph) {
  const base = Math.atan2(P.y - m.y, P.x - m.x), n = ph >= 2 ? 3 : 2, C = { x: m.x, y: m.y }; m._hold = time + .9 + n * .75; m.actT = 0; m._skAlt = false;
  try { bossSay(m, '몸은… 이 싸움을 기억한다!', '#c8b8ff'); } catch (_) { } C7B.last = { k: 'sword', base, n, C };
  for (let k = 0; k < n; k++) { const ang = base + (k % 2 ? Math.PI : 0), dl = k * .75, f = { x: C.x, y: C.y, r: 5.4, ang, half: 1.05 };
    later(dl, () => { if (m.alive) bTele(Object.assign({ type: 'cone', dur: .95 }, f)); });
    later(dl + .95, () => { if (!m.alive) return; m.actT = 0; m.lunge = .25; shake(5); try { sfx('slash'); } catch (_) { }
      for (let q = 0; q < 9; q++) { const a = ang - .95 + 1.9 * q / 8, r = 3.2 + rnd() * 2; try { mgPuff({ x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, z: 4, vx: Math.cos(a) * 1.1, vy: Math.sin(a) * 1.1, vz: 10 + rnd() * 12, size: 22 + rnd() * 14, grow: 2.2, life: .7 + rnd() * .5, a: .3, col: '118,108,98' }); } catch (_) { } }
      // 칼바람: 바깥 날 쪽만 또렷하고 안쪽과 꼬리는 스러지는 얇은 결 (넓은 색 면은 쓰지 않는다)
      spxAdd({ dur: .42, td: (c, q) => { const u = q.t / .42, hd = ang - 1.05 + 2.1 * Math.min(1, u * 2), fade = u < .5 ? 1 : 1 - (u - .5) / .5; c.save(); c.translate(0, -24); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let b = 0; b < 11; b++) { const r = 5.25 - b * .19 + Math.sin(b * 2.3) * .05, len = 1.15 * (1 - b * .055), al = (b ? .2 * Math.pow(.8, b) + (b % 3 === 1 ? .07 : 0) : .5) * fade;
          for (let k = 0; k < 14; k++) { const a0 = hd - len * k / 14, a1 = hd - len * (k + 1) / 14; if (a0 < ang - 1.05) break; const w = Math.pow(1 - k / 14, 1.5);
            c.strokeStyle = b ? `rgba(168,158,205,${al * w})` : `rgba(236,232,246,${al * w})`; c.lineWidth = (b ? 7 : 3) * (.35 + .65 * w); c.beginPath(); const x0 = C.x + Math.cos(a0) * r, y0 = C.y + Math.sin(a0) * r, x1 = C.x + Math.cos(a1) * r, y1 = C.y + Math.sin(a1) * r; c.moveTo(isoX(x0, y0), isoY(x0, y0)); c.lineTo(isoX(x1, y1), isoY(x1, y1)); c.stroke(); } } c.restore(); } });
      if (P.alive && c2InCone(f, P.x, P.y)) hurtPlayer(m.dmg * 1.1, m); }); }
}
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    const k = m && m.def && m.def.sb; if (k !== 'c7torch' && k !== 'c7lost') return sb.apply(this, arguments);
    if (m._pBusy) { m.sp1 = Math.max(m.sp1, 2); m.sp3 = Math.max(m.sp3 ?? 0, 2); m._q2 = Math.max(m._q2 ?? 0, 1.5); return; }
    if (m.sp2 < 1 && monsters.filter(q => q.alive && (q.type === 'hfsum' || q.type === 'hfhound')).length >= 5) m.sp2 = 3;   // 부하는 대여섯까지만
    const r = sb.apply(this, arguments); if (!P.alive || !m.aggro) return r;
    const ph = (m.bp && m.bp.ph) || 1, near = dxy(m.x, m.y, P.x, P.y) < 13; if (!near || m._rbTired > time || (m.bp && m.bp.st !== 'fight')) return r;
    m._pt = (m._pt ?? 7) - dt; m._q2 = (m._q2 ?? 3.5) - dt;
    if (m._pt <= 0) { m._pt = ph >= 3 ? 13 : 16; if (k === 'c7torch') c6Pattern(m, c7FireRing(m, ph), '헉… 불이… 나를 두고 갔다…'); else c6Pattern(m, c7Names(m, ph), '그래… 그 이름이다… 누군가 나를 부르고 있었다…'); return r; }
    if (m._q2 <= 0 && time > (m._hold || 0)) { m._q2 = ph >= 3 ? 6 : 7.5; if (k === 'c7torch') c7Torches(m, 2 + ph); else c7OldSword(m, ph); }
    return r; }; }
// 마지막 말
{ const k0 = kill; kill = function (m) { const was = m && m.alive, r = k0.apply(this, arguments);
    try { if (was && !m.alive && m.type === 'torchm') bossSay(m, '늦었다… 그분은 이미… 제단에…', '#ffb070'); else if (was && !m.alive && m.type === 'lostg') bossSay(m, '이름은… 돌이 아니라… 엘께서 기억하고 계셨구나…', '#ffe0a0'); } catch (_) { } return r; }; }
// 불타는 하울: 세린을 구한 뒤 제단 남쪽 길에 횃불잡이가 선다
const C7T = { x: 64, y: 74, said: 0 };
setInterval(() => { try {
    if (zoneId !== 'c1town' || !P || !P.alive || paused()) return; const s = storyCur(); if (!s || s.t !== 'kill' || s.only !== 'torchm') { C7T.said = 0; return; }
    let m = monsters.find(q => q.alive && q.type === 'torchm');
    if (!m) { const [x, y] = nearestOpen(C7T.x, C7T.y, false) || [C7T.x, C7T.y]; m = spawnMonster('torchm', x + .5, y + .5, 70); if (!m) return; m.sp1 = 5; m.sp2 = 16; m.sp3 = 9; m.hx = m.x; m.hy = m.y; C7T.said = 0; try { fx('fx_explosion', m.x, m.y, { z: 20, size: 160 }); } catch (_) { } }
    if (!C7T.said && dxy(m.x, m.y, P.x, P.y) < 11) { C7T.said = 1; m.aggro = true; shake(7); flash(.25, '255,120,40'); bossSay(m, '여기까지다. 그분의 일이 끝날 때까지, 아무도 못 지나간다!', '#ffb070'); }
  } catch (_) { } }, 400);
// 불타는 하울에는 어둠의 소환체만 나온다 (마을 둘레의 1장 좀비·해골 무리가 섞여 나오던 것을 막음)
{ const b0 = bmSpawn; bmSpawn = function () { if (zoneId === 'c1town' && hfSt() === 1) return; return b0.apply(this, arguments); }; }
