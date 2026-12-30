/* ===== 바르톨의 최후 (2026-12-13) ==================================================================================
   마지막 일격에 바로 죽지 않는다: 무릎 꿇고 → 보석이 마지막으로 으르렁댐 → 초록 보석이 몸에서 빠져나감(붉은 기운이 걷힘)
   → 제정신이 돌아온 바르톨의 마지막 말 → 쓰러짐. 자막 오른쪽 아래 '건너뛰기'. 이 동안 플레이어는 멈추고 피해를 받지 않는다.
   그 뒤 여관 주인 베아에게 그의 마지막 말을 전할 수 있다(이후 여관 숙박 무료). */
const BL_SAY = [   // [시작, 대사, 음성 파일] — 음성 길이에 맞춰 띄운다
  [5.8, '…아. 속삭임이… 멎었구나.', 'bt_last1'],
  [10.1, "그 보석이 '더, 더' 하고 속삭였지. 나는 그것이… 백성을 지키는 길인 줄 알았다.", 'bt_last2'],
  [20.5, '하울의 아이들을 전장으로 내몬 것은, 나였다. 죽어서까지… 쉬게 두지 않았구나.', 'bt_last3'],
  [30.2, '가디언이여. 나도 처음엔… 백성을 아끼던 군주였다.', 'bt_last4'],
  [37.0, '저 보석 안에… 내가 저버린 맹세가 있다. …보아 다오.', 'bt_last5'],
  [43.9, '마을에 등불은… 아직 켜져 있나. 베아가… 기다리고 있을 텐데.', 'bt_last6'],
  [51.7, '…이제… 집에 가도… 되겠지.', 'bt_last7']];
const BL_END = 58.2, BL_FALL0 = 51.7, BL_FALL1 = 54.7;   // 마지막 줄: 고개를 들고 → 말이 끝나면 앞으로 쓰러진다
// 마지막 말 음성: 미리 받아 두고, 건너뛰면 바로 멈춘다
function blVoPre() { if (!AUD.ctx) return; for (const [, , k] of BL_SAY) if (!BT_VO[k]) { BT_VO[k] = {}; fetch('vo/' + k + '.mp3').then(r => r.arrayBuffer()).then(a => AUD.ctx.decodeAudioData(a)).then(b => { BT_VO[k].buf = b; }).catch(() => { }); } }
function blVo(k) { try { blVoStop(); const v = BT_VO[k]; if (!AUD.ctx || !AUD.on || !v || !v.buf) return; const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.25; s.buffer = v.buf; s.connect(g); g.connect(AUD.ctx.destination); s.start(); BL.src = s; } catch (e) { } }
function blVoStop() { try { if (BL.src) BL.src.stop(); } catch (e) { } BL.src = null; }
const BL = { m: null, t: 0, gem: null };
function blUi() {
  const d = btUi(); let s = document.getElementById('blSkip'); if (s) return s;
  s = document.createElement('button'); s.id = 'blSkip'; s.textContent = '건너뛰기 ▸';
  s.style.cssText = 'position:absolute;right:3vw;bottom:3vh;pointer-events:auto;background:rgba(0,0,0,.35);color:#c9b48e;border:1px solid #5a4a32;border-radius:14px;padding:5px 12px;font:600 13px serif;display:none;cursor:pointer';
  s.onclick = e => { e.stopPropagation(); blSkip(); }; d.appendChild(s); return s;
}
function blStart(m) {
  const B = m.bt; B.st = 'last'; B.dead = 1; B.act = null; B.dash = null; B.leap = null; m.hp = 1; m.lift = 0;
  BTS.fx = []; BTS.waves = []; btHud(null); btCap(''); BL.m = m; BL.t = 0; BL.gem = null; BL.said = -1; BL.hT = null; a8Want('mon_btH_');
  for (const s of monsters) if (s.alive && s.btMin) { s.hp = 0; kill(s); btxImpact(s.x, s.y, .3); }
  m.skx = 0; m.sky = 1; btAnim(m, 'groggy'); B.anim.loop = 1;
  const mx = (m.x + P.x) / 2, my = (m.y + P.y) / 2; window.BT_CAM = { tx: (mx - my) * HW, ty: (mx + my) * HH - 24 - 2 * LV - 50 };
  btBars(1); blUi().style.display = 'block'; blVoPre();
  stopFrame(.18); shake(12); flash(.45, '255,240,220'); sfx('crackbell', 90); btxImpact(m.x, m.y, 1.2, { red: 1 }); btxShards(m.x, m.y, 50);
  later(.5, () => { if (BL.m !== m) return; btVoice('bt_die'); btCap('왕좌는… 아직… 내 것이다…'); });
}
function blGemOut(m) {   // the green shard tears itself out of his chest; the red rage goes with it
  const B = m.bt; B.ph = 0; B.human = 1; BL.hT = BL.t; flash(.55, '220,255,225'); sfx('crackbell', 160); shake(5);
  BL.gem = { x: m.x, y: m.y, t0: time };
  for (let i = 0; i < 40; i++) { const a = rnd() * 6.283, sp = .5 + rnd() * 2.5; btxP({ k: 'ember', x: m.x, y: m.y, z: 40 + rnd() * 50, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 20 + rnd() * 60, life: 1 + rnd() * 1.2, size: 2 + rnd() * 3 }); }
  for (let i = 0; i < 8; i++) btxP({ k: 'smoke', x: m.x + (rnd() - .5) * .6, y: m.y + (rnd() - .5) * .6, z: 30, vz: 30 + rnd() * 40, life: 1.8 + rnd(), size: 30 + rnd() * 20 });
}
function blFinish(m) {
  if (BL.m !== m) return; BL.m = null; BL.gem = null; btCap(''); blUi().style.display = 'none';
  Q.btLast = 1; Q.btBody = { x: +m.x.toFixed(2), y: +m.y.toFixed(2) }; persist();
  m.hp = 0; kill(m); shake(6); btxImpact(m.x, m.y, .8);
  for (let i = 0; i < 30; i++) btxP({ k: 'ember', x: m.x + (rnd() - .5) * 1.2, y: m.y + (rnd() - .5) * 1.2, z: 5 + rnd() * 40, vx: (rnd() - .5) * .4, vy: (rnd() - .5) * .4, vz: 15 + rnd() * 30, life: 2 + rnd() * 2, size: 1.5 + rnd() * 2 });
  // 2026-12-17 쓰러진 뒤에도 미리 예약된 공격(검기·파동)이 플레이어를 때리던 문제: 몇 초 동안 남은 공격을 지운다
  for (let i = 1; i <= 25; i++) later(i * .2, () => { BTS.waves = []; BTS.fx = []; });
  later(1.9, () => { if (!Q.cs1b && !Q.gem1) bgChoice(); else { btBars(0); window.BT_CAM = null; } });
}
function blSkip() { const m = BL.m; if (!m) return; blVoStop(); if (m.bt.ph) blGemOut(m); blFinish(m); }
// the killing blow starts the scene instead
{ const k0 = kill; kill = function (m) {
    if (m && m.bt && m.alive && !m.bt.dead && zoneId === 'c1throne' && !Q.btLast) { blStart(m); return; }
    return k0.apply(this, arguments); }; }
{ const dm = dmgMonster; dmgMonster = function (m) { if (m && m.bt && m.bt.st === 'last') return 0; return dm.apply(this, arguments); }; }
{ const bt0 = btTick; btTick = function (m, dt) {
    const B = m.bt; if (B.st !== 'last') return bt0(m, dt);
    m.atk = 99; m.kx = m.ky = 0; m.aggro = false; m.hp = 1; m.skx = 0; m.sky = 1; m.sdx = 0; m.sdy = 1;
    for (const s of monsters) if (s.alive && s.btMin) { s.hp = 0; kill(s); btxImpact(s.x, s.y, .3); }   // late summons crumble too
    BTS.waves = []; BTS.fx = [];
    P.moveTo = null; P.path = null; P.target = null; P.invulT = Math.max(P.invulT || 0, time + .4);
    BL.t += dt; const t = BL.t;
    if (B.ph && t >= 5.0) blGemOut(m);
    for (let i = BL.said + 1; i < BL_SAY.length && BL_SAY[i][0] <= t; i++) { BL.said = i; btCap(BL_SAY[i][1]); blVo(BL_SAY[i][2]); }
    if (BL.said < 0 && t > 4.9) btCap('');
    if (t >= BL_END) blFinish(m);
  }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); const g = BL.gem; if (!g || zoneId !== 'c1throne') return;
    g.t = time - g.t0; const up = Math.min(1, g.t / 1.4), fall = Math.max(0, Math.min(1, (g.t - 1.6) / .5));
    const z = fall ? 105 * (1 - fall * fall) : 62 + 43 * Math.sin(up * Math.PI / 2), gx = g.x + .35 * fall, gy = g.y + .35 * fall;
    const sx = isoX(gx, gy) - 44 * (1 - fall), sy = isoY(gx, gy) - z, pul = .75 + .25 * Math.sin(g.t * 5), r = 26 * (fall >= 1 ? .55 : 1) * pul;
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(sx, sy, 0, sx, sy, r);
    gr.addColorStop(0, 'rgba(200,255,210,.95)'); gr.addColorStop(.3, 'rgba(70,230,120,.6)'); gr.addColorStop(1, 'rgba(20,120,50,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); c.restore();
    if (typeof tgGem === 'function' && tgGem(c, sx, sy, 24, 1, Math.sin(g.t * 1.7) * .35)) return; c.save(); c.translate(sx, sy); c.rotate(g.t * (fall >= 1 ? .3 : 2.2)); c.fillStyle = '#3fdc7a'; c.strokeStyle = '#d9ffe4'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, -7); c.lineTo(4.5, 0); c.lineTo(0, 7); c.lineTo(-4.5, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }; }
{ const h0 = btHurt; btHurt = function (m) { if (m && m.bt && (m.bt.st === 'last' || m.bt.dead || !m.alive)) return; return h0.apply(this, arguments); }; }
{ const u0 = useSkill; useSkill = function () { if (BL.m || (typeof BG_CHOICE === 'object' && BG_CHOICE.on)) return; return u0.apply(this, arguments); };
  const b0 = basicAttack; basicAttack = function (t) { if ((BL.m && (!t || t === BL.m)) || (t && t.bt && (t.bt.st === 'last' || t.bt.dead))) return; return b0.apply(this, arguments); }; }
// leaving the room or the scene being cut by a zone change: tidy up
{ const lz = loadZone; loadZone = function () { if (BL.m) { blVoStop(); BL.m = null; BL.gem = null; btCap(''); btBars(0); window.BT_CAM = null; blUi().style.display = 'none'; } return lz.apply(this, arguments); }; }

/* ---------- 베아에게 전하는 말 ---------- */
{ const inn0 = c1InnTalk; c1InnTalk = function () {
    if (!Q.btLast || Q.beaTold) return inn0();
    DLG_MODE = 'npc';
    showDialog('여관 주인 베아', '하울 마을 · 여관 「등불 쉼터」', '<p>어서 와요. …오늘은 표정이 무거워 보이네요. 무슨 일 있었어요?</p>', [
      { label: '바르톨의 마지막 말을 전한다', fn: () => {
          showDialog('여관 주인 베아', '하울 마을 · 여관 「등불 쉼터」', '<p>…그 사람이… 그렇게 말했어요?</p><p>왕좌에 오르던 날, 꼭 돌아오겠다고 했어요. 늦어도 좋으니 등불만 켜 두라고. 바보 같은 사람. 그 말 하나 붙들고 이 등불을 몇 해나 켜 뒀는데.</p><p>…그래요. 이제 집에 왔네요.</p><p>오늘 밤엔 등불을 끄고 잘게요. 고마워요, 가디언. 앞으로 여기서 쉬어 가는 건 돈 받지 않을게요. 그 사람 대신… 받아 줘요.</p>', [
            { label: '닫기', fn: () => { Q.beaTold = 1; persist(); closeDialog(); logMsg('여관 「등불 쉼터」에서 이제 무료로 쉴 수 있습니다', 'gold'); } }]); } },
      { label: '나중에', ghost: true, fn: closeDialog }]);
  }; }
{ const bi = btInit; btInit = function (m) { bi(m); blVoPre(); }; }

/* ---------- 원래 모습의 바르톨: 보석이 빠지면 사람으로 돌아와 무릎 꿇고, 마지막에 쓰러진다. 쓰러진 몸은 왕좌의 방에 남는다 ---------- */
const BTH_MAN = {"mon_btH_kneel_S": {"ax": 47.5, "ay": 108.4, "fw": 95, "fh": 109, "ms": 200, "n": 25, "cols": 5}, "mon_btH_fall_S": {"ax": 84.7, "ay": 138.1, "fw": 163, "fh": 184, "ms": 124, "n": 26, "cols": 6}};
setTimeout(() => { Object.assign(A8_MAN, BTH_MAN); for (const k in BTH_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); });   // A8 표는 본문 뒤에 만들어진다
function blFallFrame(t) {   // 0~2: 고개를 든다 · 말하는 동안 멈춤 · 그 뒤 쓰러짐
  const A = BTH_MAN.mon_btH_fall_S, ms = A.ms / 1000;
  if (t < BL_FALL0) return -1; if (t < BL_FALL1) return Math.min(2, (t - BL_FALL0) / ms);
  return Math.min(A.n - 1, 2 + (t - BL_FALL1) / ms);
}
function blDrawHuman(c, x, y, a) {
  const t = BL.t, f = blFallFrame(t), o = { alpha: a };
  if (f < 0) return drawA8(c, 'mon_btH', 'kneel', t * 1000 / BTH_MAN.mon_btH_kneel_S.ms, x, y, 0, 1, o);
  const k = Math.min(1, (t - BL_FALL0) / .35);   // 한쪽 무릎 → 두 무릎: 짧게 겹쳐 넘긴다
  if (k < 1) drawA8(c, 'mon_btH', 'kneel', t * 1000 / BTH_MAN.mon_btH_kneel_S.ms, x, y, 0, 1, { alpha: a * (1 - k) });
  return drawA8(c, 'mon_btH', 'fall', f, x, y, 0, 1, { alpha: a * k });
}
{ const dr = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    if (!m.bt || !m.bt.human) return dr.apply(this, arguments);
    if (!m.alive) return;                                   // 썩은 몸의 쓰러짐 대신 남겨 둔 몸을 바닥에 그린다
    const e = Math.min(1, (BL.t - (BL.hT || 0)) / .9);
    if (e < 1) { c.save(); c.globalAlpha *= 1 - e; dr.apply(this, arguments); c.restore(); }
    shadow(c, x, y, 34);
    if (!A8.mon_btH_kneel_S) { a8Want('mon_btH_'); if (e < 1) return; c.save(); c.globalAlpha *= .9; dr.apply(this, arguments); c.restore(); return; }
    blDrawHuman(c, x, y, e);
  }; }
{ const g0 = btGround; btGround = function (c) { g0(c); if (zoneId !== 'c1throne' || !Q.btBody || BL.m) return;
    if (monsters.some(m => m.alive && m.bt)) return;
    if (!A8.mon_btH_fall_S) { a8Want('mon_btH_'); return; }
    drawA8(c, 'mon_btH', 'fall', BTH_MAN.mon_btH_fall_S.n - 1, isoX(Q.btBody.x, Q.btBody.y), isoY(Q.btBody.x, Q.btBody.y), 0, 1); }; window.btGround = btGround; }
