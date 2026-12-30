/* ===== 바르톨의 왕좌 (2026-12-12) ================================================================================
   시든 전장 끝(옛 선돌 공터)의 문 → 바르톨의 왕좌: 대각선으로 길게 뻗은 알현실, 끝에 해골 왕좌.
   바르톨은 등에 대검을 멘 채 앉아 있다가, 플레이어가 다가오면 연출(화면 고정·자막·음성) 속에 일어나 대검을 뽑는다.
   1트 → 방어구(파란 줄)를 다 깎으면 그로기(무릎 꿇음, 받는 피해 1.5배) → 2트 → 그로기 → 3트(붉게 달아오름).
   1트: 크게 베기 · 검 꽂아 부채꼴 지진 · 3연속 크게 베기
   2트: + 해골 병사 소환 · 돌진 · 점프 내려찍기(착지 + 전방 광역)
   3트: 몸이 붉어지고 공속 상승, 소환 2배(빠른 해골), 베기마다 검기 3줄 */
const BT_TH = { x: 6.5, y: 6.5 };   // where Bartol sits: on the throne, on the upper step of the dais in the north corner
const BT_FLOOR = { x: 22.5, y: 22.5 };
const BT_RUG = 25.5, BT_HALL = 35;   // 2026-12-19: 알현실을 2~35칸으로 넓힘, 싸움판 한가운데 큰 문양 융단   // where he lands when he leaps down to fight
const BTS = { fx: [], waves: [], cine: null };
function genC1Throne() {
  const R = mulberry32(9911);
  tile.fill(6); block.fill(1);
  const open = (x, y, t) => { if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return; const i = y * N + x; tile[i] = t; block[i] = 0; };
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const a = x + .5 - (y + .5), s = x + y + 1;          // a: across the hall, s: along it
    if (x >= 2 && y >= 2 && x <= BT_HALL && y <= BT_HALL) open(x, y, 8);        // the throne chamber: a wide square hall
    if (Math.abs(a) <= 4.6 && s >= 66 && s <= 82) open(x, y, 8);      // the gallery toward the door
    if (Math.abs(a) <= 2.6 && s > 80 && s <= 93) open(x, y, 8);
    if (x <= 14 && y <= 14) tile[y * N + x] = 2;                      // the dais stone
    if (Math.abs(a) <= 1.2 && s > 33 && s <= 93) tile[y * N + x] = 1;   // the red runner up to the foot of the dais
    if (x <= 8 && y <= 8 && x >= 2 && y >= 2) tile[y * N + x] = 11;    // the upper step: dark marble
  }
  for (const [x, y] of [[15, 10], [15, 11], [15, 12], [15, 13], [10, 15], [11, 15], [12, 15], [13, 15], [9, 5], [9, 6], [9, 7], [5, 9], [6, 9], [7, 9]]) tile[y * N + x] = 1;   // carpeted stairs
  // the throne itself: a solid block in the corner of the upper step
  for (let y = 2; y <= 5; y++) for (let x = 2; x <= 5; x++) block[y * N + x] = 1;
  statics.push({ k: 'btspr', spr: 'bt_throne', x: 4.4, y: 4.4, ox: 0, oy: 30 });
  // pillars: a ring round the chamber, then pairs down the gallery
  const pil = (x, y) => { const i = Math.floor(y) * N + Math.floor(x); if (!block[i]) { block[i] = 1; statics.push({ k: 'pillar', x: Math.floor(x) + .5, y: Math.floor(y) + .5 }); } };
  for (const v of [4, 10, 16, 22, 28]) { pil(BT_HALL - 1, v); pil(v, BT_HALL - 1); }
  for (const v of [18, 24, 30]) { pil(3, v); pil(v, 3); }
  for (const s2 of [72, 80]) for (const a of [-3.6, 3.6]) pil((s2 + a) / 2, (s2 - a) / 2);
  // fire bowls at the front corner of the dais and by the door
  for (const [x, y] of [[16.5, 15.5], [15.5, 16.5], [32.5, 17.5], [17.5, 32.5], [31.5, 26.5], [26.5, 31.5], [39.5, 37.5], [37.5, 39.5]]) { const i = Math.floor(y) * N + Math.floor(x); if (block[i]) continue; const L = { k: 'brazier', x, y, z: 22, r: 110, a: .62, fire: true }; statics.push(L); LAMPS.push(L); }
  // set pieces: war banners along the back walls, black knight statues beside the stairs, gold candelabra
  const piece = (spr, x, y, o = {}) => { if (o.solid !== 0) block[Math.floor(y) * N + Math.floor(x)] = 1; statics.push(Object.assign({ k: 'btspr', spr, x, y }, o)); };
  for (const [x, y, fl] of [[2.4, 7.6, 1], [7.6, 2.4, 0], [2.4, 12.6, 1], [12.6, 2.4, 0], [2.4, 21, 1], [21, 2.4, 0], [2.4, 27, 1], [27, 2.4, 0], [2.4, 33, 1], [33, 2.4, 0]]) piece('bt_banner', x, y, { flip: !!fl, oy: 8, solid: 0 });
  piece('bt_statue', 16.9, 8.1, { oy: 14 }); piece('bt_statue', 8.1, 16.9, { oy: 14 }); for (const v of [24, 30]) { piece('bt_statue', 4.6, v, { oy: 14 }); piece('bt_statue', v, 4.6, { oy: 14 }); }
  for (const [x, y] of [[10.6, 3.4], [3.4, 10.6], [20.6, 16.4], [16.4, 20.6], [31.4, 21.4], [21.4, 31.4]]) { piece('bt_candle', x, y, { oy: 10 }); LAMPS.push({ x, y, z: 95, r: 90, a: .5, col: '255,200,120' }); }
  LAMPS.push({ x: 7.5, y: 7.5, z: 120, r: 120, a: .5, col: '255,170,110' });
  for (const [k, x, y] of [['prop3_bonesA', 30.5, 6.5], ['prop3_bonesA', 6.5, 30.5], ['prop4_chainA', 33, 12.5], ['prop4_chainA', 12.5, 33], ['prop3_bonesA', 33.2, 31.5], ['prop3_bonesA', 28.5, 33.4]]) statics.push({ k: 'prop', spr: k, x: x - .5, y: y - .5, w: 1, d: 1, sc: 1 });
  for (const s2 of [70, 80]) for (const a of [-4.6, 4.6]) LAMPS.push({ x: (s2 + a) / 2, y: (s2 - a) / 2, z: 60, r: 80, a: .35, col: '255,120,70' });
  // walls: tall rock faces behind, low ones in front; none behind the throne (it stands against the dark)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (tile[i] !== 6) continue;
    let near = false, front = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (!block[j]) { near = true; if (dx <= 0 && dy <= 0) front = true; } }
    if (!near || (x <= 7 && y <= 7)) continue;
    statics.push({ k: 'rock', x: x + .5, y: y + .5, h: front || x + y >= 64 ? 12 + R() * 6 : 70 + R() * 30, v: R() });
  }
  statics.push({ k: 'portal', id: 'c1throneOut', to: 'c1seed', at: { x: 64, y: 106 }, name: '시든 전장', x: 45.6, y: 45.6, reach: 1.3, ax: 45.6, ay: 45.6, hh: 40, hw: 50, hue: '190,230,160' });
  for (let i = 0; i < N * N; i++) { const t = tile[i], v = R(), x = i % N, y = (i / N) | 0, ck = ((x + y) & 1) * 3;
    tcol[i] = t === 6 ? `hsl(18,10%,${5 + v * 3}%)` : t === 1 ? `hsl(354,${50 + v * 8}%,${19 + v * 4}%)` : t === 11 ? `hsl(${(x + y) & 1 ? 355 : 30},${(x + y) & 1 ? 30 : 8}%,${(x + y) & 1 ? 14 : 22}%)` : t === 2 ? `hsl(32,${10 + v * 4}%,${30 + v * 4 + ck}%)` : `hsl(28,6%,${16 + v * 5 + ck}%)`; }
}
ZONES.c1throne = { name: '바르톨의 왕좌', town: '바르톨의 왕좌', gen: genC1Throne, safe: { x: 44.6, y: 44.6, r: 1.6 }, spawn: { x: 43.2, y: 43.2 }, boss: { type: 'boss', x: BT_TH.x, y: BT_TH.y, lvl: 20 }, dark: false, ch1: 1, hue: '255,90,70', tex: { 1: 'tex_bt_carpet', 2: 'tex_bt_dais', 8: 'tex_bt_hall', 11: 'tex_bt_marble' }, tint: { 1: '#8a1018' },
  // the dais: two steps, each reached by a flight of stairs on both open sides
  terrain: { seed: 41, faceTex: 'tex_bt_face', cragTex: 'tex_bt_face', faceMul: ['#ffffff', '#d8cfc4', '#7a7268'], lip: 'rgba(226,182,88,.95)', plates: [{ r: [2, 2, 14, 14], h: 1, rough: 0, stairs: [[15, 10, 2], [15, 11, 2], [15, 12, 2], [15, 13, 2], [10, 15, 4], [11, 15, 4], [12, 15, 4], [13, 15, 4]] },
    { r: [2, 2, 8, 8], h: 2, rough: 0, stairs: [[9, 5, 2], [9, 6, 2], [9, 7, 2], [5, 9, 4], [6, 9, 4], [7, 9, 4]] }] } };
SMOOTH_OFF.add('c1throne');
// the old boss spot at the end of the ashen field is now the door to the throne room
if (typeof C1Z !== 'undefined') { C1Z.c1seed.boss = null; ZONES.c1seed.boss = null;
  const g0 = ZONES.c1seed.gen; ZONES.c1seed.gen = function () { g0(); statics.push({ k: 'portal', id: 'c1throneIn', to: 'c1throne', at: { x: 43.2, y: 43.2 }, name: '바르톨의 왕좌', x: 64, y: 111, reach: 1.4, ax: 64, ay: 111, hh: 40, hw: 50, hue: '255,90,70' }); }; }
setTimeout(() => { const bw = bossWanted; bossWanted = function () { if (zoneId === 'c1throne') return Q.stage >= 3; return bw(); }; }, 0);
// the throne picture (a Ludo render), drawn on the ground layer so nothing can stand behind it
{ const im = new Image(); im.onload = () => { SPR.bt_rug = { img: im, w: im.width / 2, h: im.height / 2 }; }; setTimeout(() => { im.src = 'art/int_rug.webp'; }, 900); }
for (const k of ['bt_throne', 'bt_banner', 'bt_statue', 'bt_candle']) { const im = new Image(); im.onload = () => { SPR[k] = { img: im, w: im.width / 2, h: im.height / 2 }; }; setTimeout(() => { im.src = 'art/' + k + '.webp'; }, 800); }


/* ---------- 왕좌 방의 바닥 무늬: 붉은 융단, 검은 대리석(금 상감), 단의 돌판, 단 옆면의 돌벽 ---------- */
setTimeout(function btTex() {
  const mk = (k, draw) => { const c = document.createElement('canvas'); c.width = c.height = 384; const g = c.getContext('2d'); draw(g, mulberry32(k.length * 97 + 13)); SPR[k] = { img: c, w: 192, h: 192 }; };
  mk('tex_bt_carpet', (g, R) => { g.fillStyle = '#6a0d14'; g.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '20,0,4' : '150,30,40'},${.05 + R() * .07})`; g.fillRect(R() * 384, R() * 384, 2, 2); }
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const cx = x * 128 + 64, cy = y * 128 + 64; g.strokeStyle = 'rgba(214,170,80,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(214,170,80,.5)'; g.beginPath(); g.arc(cx, cy, 5, 0, 6.3); g.fill(); g.fillStyle = 'rgba(40,0,6,.35)'; g.beginPath(); g.moveTo(cx, cy - 64); g.lineTo(cx + 12, cy - 52); g.lineTo(cx, cy - 40); g.lineTo(cx - 12, cy - 52); g.fill(); } });
  mk('tex_bt_marble', (g, R) => { g.fillStyle = '#17141a'; g.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(230,225,240,${.05 + R() * .12})`; g.lineWidth = .6 + R() * 1.4; g.beginPath(); let x = R() * 384, y = R() * 384; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .4) * 60; y += (R() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k <= 3; k++) { g.fillStyle = 'rgba(222,178,84,.85)'; g.fillRect(k * 128 - 2, 0, 4, 384); g.fillRect(0, k * 128 - 2, 384, 4); }
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { g.fillStyle = 'rgba(222,178,84,.8)'; g.beginPath(); g.arc(x * 128, y * 128, 7, 0, 6.3); g.fill(); } });
  mk('tex_bt_dais', (g, R) => { g.fillStyle = '#4a423c'; g.fillRect(0, 0, 384, 384);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const v = R(); g.fillStyle = `rgb(${66 + v * 20},${58 + v * 16},${52 + v * 14})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${R() * .1})`; g.fillRect(x * 64 + 2 + R() * 58, y * 64 + 2 + R() * 58, 3, 3); } }
    for (let k = 0; k <= 3; k++) { g.fillStyle = 'rgba(196,152,70,.55)'; g.fillRect(k * 128 - 1.5, 0, 3, 384); g.fillRect(0, k * 128 - 1.5, 384, 3); } });
  // 2026-12-19 알현실 바닥: 어두운 점판암 큰 판석 (엇갈려 깔고 닳은 모서리, 금 간 자국)
  mk('tex_bt_hall', (g, R) => { g.fillStyle = '#1c1916'; g.fillRect(0, 0, 384, 384);
    for (let r = 0; r < 4; r++) { let x = R() * 120; const y = r * 96; while (x < 384 + 140) { const w = 100 + R() * 70, v = R(), col = `rgb(${52 + v * 16},${47 + v * 14},${43 + v * 12})`;
        for (const ox of [0, -384]) { const X = x + ox; g.fillStyle = col; g.fillRect(X + 2, y + 2, w - 4, 92);
          const gr = g.createLinearGradient(X, y, X + w, y + 96); gr.addColorStop(0, 'rgba(255,240,220,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fillRect(X + 2, y + 2, w - 4, 92);
          g.fillStyle = 'rgba(255,235,210,.07)'; g.fillRect(X + 2, y + 2, w - 4, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X + 2, y + 92, w - 4, 2); }
        x += w; } }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '200,185,165'},${.03 + R() * .05})`; g.fillRect(R() * 384, R() * 384, 2, 2); }
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { let x = R() * 384, y = R() * 384, a = R() * 6.28; g.strokeStyle = 'rgba(8,6,5,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (R() - .5) * .9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } });
  mk('tex_bt_face', (g, R) => { g.fillStyle = '#2a2420'; g.fillRect(0, 0, 384, 384);
    for (let y = 0; y < 12; y++) for (let x = -1; x < 6; x++) { const v = R(), ox = (y % 2) * 32; g.fillStyle = `rgb(${50 + v * 22},${44 + v * 18},${40 + v * 14})`; g.fillRect(x * 64 + ox + 2, y * 32 + 2, 60, 28); }
    for (let y = 0; y < 384; y += 96) { g.fillStyle = 'rgba(205,160,75,.6)'; g.fillRect(0, y, 384, 3); } });
}, 0);

/* ---------- 목소리 ---------- */
const BT_VO = {};
// 2026-12-22: 바르톨 기술 대사 녹음은 이 아티팩트 파일 칸이 가득 차서 따로 올린 자료(_blob)로도 둔다. 깃허브 페이지에서는 vo/ 파일을 그대로 쓴다
const BT_VO_BL = { bt_sk_quake: 'c0f31945f3b30148afc60f5e6ae27631', bt_sk_triple: 'c15b0f57f5c45018d97e8fa3259a85df', bt_sk_charge: '99fe2d0c54184ebaac73717da3686d56', bt_sk_jump: 'b0e6545b81de70edf774191e69074a6b' };
function btVoUrl(k) { const gh = /github\.io$|^127\.|^localhost$/.test(location.hostname); return !gh && BT_VO_BL[k] ? '/_blob/' + BT_VO_BL[k] : 'vo/' + k + '.mp3'; }
function btVoice(k) {
  const go = buf => { try { if (!AUD.ctx || !AUD.on) return;
      if (window.__btCur) { const o = window.__btCur; window.__btCur = null; try { o.g.gain.setTargetAtTime(0, AUD.ctx.currentTime, .06); o.s.stop(AUD.ctx.currentTime + .25); } catch (_) { } }   // 2026-12-22: 대사가 겹치지 않게 앞 대사는 짧게 줄이고 끝낸다
      const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.1; s.buffer = buf; s.connect(g); g.connect(AUD.ctx.destination); s.start(); window.__btCur = { s, g }; s.onended = () => { if (window.__btCur && window.__btCur.s === s) window.__btCur = null; }; } catch (e) { } };
  if (BT_VO[k] && BT_VO[k].buf) return go(BT_VO[k].buf);
  if (!AUD.ctx) return; BT_VO[k] = BT_VO[k] || {};
  fetch(btVoUrl(k)).then(r => r.arrayBuffer()).then(a => AUD.ctx.decodeAudioData(a)).then(b => { BT_VO[k].buf = b; go(b); }).catch(() => { });
}
function btPreload() { if (!AUD.ctx) return; for (const k of ['bt_intro', 'bt_ph2', 'bt_ph3', 'bt_die', 'bt_summon', 'bt_sk_quake', 'bt_sk_triple', 'bt_sk_charge', 'bt_sk_jump']) if (!BT_VO[k]) { BT_VO[k] = {}; fetch(btVoUrl(k)).then(r => r.arrayBuffer()).then(a => AUD.ctx.decodeAudioData(a)).then(b => { BT_VO[k].buf = b; }).catch(() => { }); } }

/* ---------- 연출 화면: 위아래 검은 띠, 자막, 이름 ---------- */
function btUi() {
  let d = document.getElementById('btCine'); if (d) return d;
  d = document.createElement('div'); d.id = 'btCine';
  d.innerHTML = '<i class="t"></i><i class="b"></i><div class="cap"></div><div class="ttl"><small>무너진 맹세의 주인</small><b>하울의 군주 바르톨</b></div>';
  const st = document.createElement('style');
  st.textContent = '#btCine{position:fixed;inset:0;pointer-events:none;z-index:40}#btCine i{position:absolute;left:0;right:0;height:13vh;background:#000;transition:transform .6s}#btCine .t{top:0;transform:translateY(-100%)}#btCine .b{bottom:0;transform:translateY(100%)}#btCine.on .t,#btCine.on .b{transform:none}'
    + '#btCine .cap{position:absolute;left:8%;right:8%;bottom:15vh;text-align:center;color:#f2e2c4;font:600 clamp(15px,2.4vw,24px)/1.4 serif;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .3s}#btCine .cap.on{opacity:1}'
    + '#btCine .ttl{position:absolute;left:0;right:0;top:30vh;text-align:center;opacity:0;transition:opacity .5s,letter-spacing 1.2s;letter-spacing:.05em}#btCine .ttl.on{opacity:1;letter-spacing:.18em}#btCine .ttl small{display:block;color:#c9a46a;font:600 clamp(12px,1.6vw,16px) serif}#btCine .ttl b{display:block;color:#ffe3b0;font:700 clamp(26px,5vw,52px) serif;text-shadow:0 0 18px #a01a0a,0 3px 8px #000}'
    + '#btArm{height:6px;margin-top:3px;background:rgba(0,0,0,.55);border-radius:3px;overflow:hidden}#btArm i{display:block;height:100%;background:linear-gradient(90deg,#6fa8e8,#cfe4ff);transform-origin:left;transition:transform .15s}#btPh{font-size:11px;color:#ffcf9a;margin-left:6px}';
  document.head.appendChild(st); document.body.appendChild(d); return d;
}
function btCap(txt) { const c = btUi().querySelector('.cap'); if (!txt) { c.classList.remove('on'); return; } c.textContent = txt; c.classList.add('on'); }
function btBars(on) { btUi().classList.toggle('on', !!on); }
function btTitle(on) { btUi().querySelector('.ttl').classList.toggle('on', !!on); }
function btHud(m) {
  const bb = $('bossbar'); if (!bb) return;
  let a = document.getElementById('btArm'); if (!a) { a = document.createElement('div'); a.id = 'btArm'; a.innerHTML = '<i></i>'; bb.appendChild(a); const p = document.createElement('span'); p.id = 'btPh'; $('bossName').after(p); }
  const B = m && m.alive ? m.bt : null; a.hidden = !B; const ph = document.getElementById('btPh'); if (ph) ph.textContent = B ? (B.ph === 3 ? '· 3단계 · 분노' : `· ${B.ph}단계`) + (B.st === 'groggy' ? ' · 그로기!' : '') : '';
  if (B) a.firstChild.style.transform = `scaleX(${B.arm / B.armMax})`;
}

/* ---------- 바르톨 ---------- */
const BT_SPD = () => 1;   // phase 3 speed lives in B.sp
function btInit(m) {
  m.x = m.hx = BT_TH.x; m.y = m.hy = BT_TH.y; m.skx = 0; m.sky = 1; m.kx = m.ky = 0;
  m.bt = { st: 'sit', ph: 1, arm: 0, armMax: 1, t: 0, anim: null, cd: 1.6, sp: 1, act: null, n: 0 };
  btPreload(); a8Want('mon_btK_');
}
function btArmFill(m) { const B = m.bt; B.armMax = Math.round(m.maxhp * [0, .3, .34, .38][B.ph]); B.arm = B.armMax; }
function btAnim(m, k, mul, f0) { const A = A8_MAN['mon_btK_' + k + '_S'] || A8_MAN['mon_btK_' + k + '_SE']; if (!A) return 0; if (!A8['mon_btK_' + k + '_S'] && !A8['mon_btK_' + k + '_SE']) a8Want('mon_btK_' + k + '_');
  const dur = A.n * A.ms / 1000 / (m.bt.sp * (mul || 1)); m.bt.anim = { k, t0: time, dur, f0: f0 || 0 }; return dur; }
function btFace(m, tx, ty) { const dx = tx - m.x, dy = ty - m.y; m.skx = dx - dy; m.sky = (dx + dy) * .5; m.sdx = m.skx; m.sdy = m.sky; }
const btAng = m => Math.atan2((m.sky * 2 - m.skx) / 2, (m.sky * 2 + m.skx) / 2);   // world facing angle back from the screen facing
// movement skills (dashes, slides, rolls, leaps, blinks) pass through Bartol's attacks: flagged states, being in the air,
// or simply moving much faster than walking just now all count
// 8개 직업의 이동기를 하나씩 확인해서 묶음 (2026-12-12)
//  돌진(startDash: 돌격 찌르기·랜스 차지·돌진 장타·부스터 돌진·부스터 레그·구르기 사격·차지·실드 러시·돌진·윙 대시·사슬 도약 등) → P.dash
//  도약(도약 내려베기·점프 스피어·도약 할퀴기·기가 슬램·로켓 어퍼 등) → P.leap / P.ibFall / 공중(P.z)
//  곰 변신 이동(렌드·베어 리프·그리즐리 볼·육중한 돌진) → P.drMove 중 이동하는 것만 (껴안기·물어뜯기·처형·던지기·동면은 제자리라 제외)
//  레인저·도적 미끄러짐(윈드밀·글라이드·질풍 질주) → P.wm / P.sgGl / P.arWheel / P.rgSpin
//  궁수 몸놀림(백스텝 샷·덤블링·그래플 애로우·질풍 질주) → P.arPose 중 bflip·roll·whirl·wheel (속사 자세는 제외)
//  원래 무적이 있는 기술(회피 사격·연막 돌진·데스 플립·블래스트 점프·전장 질주·블링크) → P.invulT 그대로
//  순간이동(그림자 걸음)·팬텀 엣지처럼 위치가 확 바뀌는 기술 → 걸음보다 훨씬 빠르게 움직이면 잠깐 회피(P.btFastT)
//  모으기 자세(저격·슈퍼노바의 P.charge)는 이동이 아니어서 뺌
const MV_DR = { rend: 1, ball: 1, pin: 1, charge: 1 }, MV_AR = { bflip: 1, roll: 1, whirl: 1, wheel: 1 };
function btEvade() { if (!P) return false; const dm = P.drMove, ap = P.arPose;
  return !!(P.dash || P.leap || P.ibFall || P.ibJabFly || P.wm || P.sgGl || P.arWheel || P.rgSpin
    || (dm && MV_DR[dm.kind]) || (ap && MV_AR[ap.kind] && time < ap.t0 + ap.dur) || (P.z || 0) > 4 || (P.btFastT || 0) > time); }
function btDodged() { if (!btEvade()) return false; if ((P.btDodgeSaid || 0) < time) { P.btDodgeSaid = time + .4; floater(P.x, P.y, '회피', '#bfe6ff', 14, 64); } return true; }
function btHurt(m, mult, o) { if (!P.alive || btDodged()) return; hurtPlayer(m.dmg * mult, m); if (o && o.knock) { const d = dist(P, m) || 1; P.kx = (P.kx || 0) + (P.x - m.x) / d * o.knock; P.ky = (P.ky || 0) + (P.y - m.y) / d * o.knock; } }
const btInCone = (m, r, half, ang) => { const d = dxy(P.x, P.y, m.x, m.y); if (d > r + .3) return false; if (d < .9) return true; return Math.abs(angDiff(Math.atan2(P.y - m.y, P.x - m.x), ang)) < half; };
function btTele(o) { o.t = 0; BTS.fx.push(o); return o; }
// one big swing in front: warning cone, then the hit (and in phase 3, three sword waves)
function btSwing(m, at, r, half, mult, style) {
  const ang = btAng(m); btTele({ type: 'cone', x: m.x, y: m.y, ang, r, half, dur: at, col: '255,70,40' });
  later(at, () => { if (!m.alive || m.bt.st !== 'fight') return; if (btInCone(m, r, half, ang)) btHurt(m, mult, { knock: 3 });
    const st = style || (half > 1 ? 'sweep' : 'chop'); btxSlash(m, ang, r, half, st); sfx('crackbell', 40);
    if (st === 'chop') { const fx2 = m.x + Math.cos(ang) * r * .75, fy2 = m.y + Math.sin(ang) * r * .75; btxImpact(fx2, fy2, .55, { red: m.bt.ph === 3 }); btxFrac(fx2, fy2, { type: 'radial', R: 1.4, rays: 7, rings: 3, lift: 7, pit: .5, heat: m.bt.ph === 3 ? 1 : .35, dur: 5 }); } else shake(4);
    if (m.bt.ph === 3) for (const k of [-1, 0, 1]) { const a = ang + k * .32; BTS.waves.push({ x: m.x + Math.cos(a) * .8, y: m.y + Math.sin(a) * .8, dx: Math.cos(a), dy: Math.sin(a), spd: 7.5, life: 1.25, t: 0, hit: false, dmg: m.dmg * .9 }); } });
}
const BT_ACTS = {
  slash(m) { const big = m.bt.n % 2; btAnim(m, big ? 'atk2' : 'atk'); btSwing(m, .42 / m.bt.sp, 3.3, big ? 1.15 : .8, 1.5, big ? 'sweep' : 'chop'); return 1.25; },
  triple(m) { const d = btAnim(m, 'combo', 1.15) || 2.4; for (const [f, st] of [[.18, 'sweep'], [.42, 'sweep'], [.66, 'chop']]) { later(d * f - .3 / m.bt.sp, () => { if (m.alive && m.bt.st === 'fight') { btFace(m, P.x, P.y); const a = btAng(m), nx = m.x + Math.cos(a) * .7, ny = m.y + Math.sin(a) * .7; if (btCan(m, nx, ny)) { m.x = nx; m.y = ny; } } });
      later(d * f - .3 / m.bt.sp, () => { if (m.alive && m.bt.st === 'fight') btSwing(m, .3 / m.bt.sp, 3.6, 1.2, 1.2, st); }); } return d + .3; },
  quake(m) { const d = btAnim(m, 'quake') || 1.6, ang = btAng(m), hitAt = d * .42, R = 7.5, half = .6;
    btTele({ type: 'fan', x: m.x, y: m.y, ang, r: R, half, dur: hitAt + .1, hitAt, seed: rnd() * 99 });
    later(hitAt, () => { if (!m.alive || m.bt.st !== 'fight') return; const sx0 = m.x + Math.cos(ang) * .9, sy0 = m.y + Math.sin(ang) * .9; btxFrac(sx0, sy0, { type: 'fan', ang, half, R, rays: 7, rings: 6, lift: 15, ringDelay: .07, heat: m.bt.ph === 3 ? 1 : .7, dur: 6.5 }); btxImpact(sx0, sy0, .7, { red: m.bt.ph === 3 }); });
    for (let w = 0; w < 3; w++) later(hitAt + w * .2, () => { if (!m.alive || m.bt.st !== 'fight') return; const r0 = w * R / 3, r1 = (w + 1) * R / 3, d2 = dxy(P.x, P.y, m.x, m.y);
      if (d2 >= r0 && d2 < r1 + .4 && btInCone(m, r1, half, ang)) btHurt(m, 1.35, { knock: 2 });
      for (let k = 0; k < 4; k++) { const a = ang + (k / 3 - .5) * half * 1.8, rr = (r0 + r1) / 2 + .5; btxImpact(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr, .38); } shake(6 + w); });
    return d + .4; },
  summon(m) { const d = btAnim(m, 'cry') || 2; if (!m.bt.noSummonVo) { btVoice('bt_summon'); btCap('죽은 자들이여, 다시 칼을 들어라!'); later(2.6, () => btCap('')); } m.bt.noSummonVo = 0; sfx('crackbell', 80);
    later(d * .5, () => { if (!m.alive) return; const n = m.bt.ph === 3 ? 6 : 3; btxFrac(m.x, m.y, { type: 'radial', R: 3.2, rays: 11, rings: 3, lift: 9, heat: .9, dur: 6 }); BTX.tr.push({ k: 'shock', x: m.x, y: m.y, r: 3.6, t: 0, dur: .5 }); shake(6);
      for (let k = 0; k < n; k++) { const a = k * TAU / n + rnd() * .4, x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (!canStand(x, y, true)) continue;
        const s = spawnMonster(k % 3 === 2 ? 'skl3' : 'skl1', x, y, 6); s.aggro = true; s.hx = m.x; s.hy = m.y; s.btMin = 1; btxImpact(x, y, .45, { red: 1 }); for (let i = 0; i < 6; i++) btxP({ k: 'smoke', x: x + (rnd() - .5) * .5, y: y + (rnd() - .5) * .5, z: 6, vz: 40 + rnd() * 50, life: 1.6 + rnd(), size: 30 + rnd() * 20, grow: 1.8, drag: .4, a0: .65 });
        if (m.bt.ph === 3) { s.def = Object.assign({}, s.def, { spd: s.def.spd * 1.45, cd: s.def.cd * .6, tint: '#ff5a3a' }); } } });
    return d + .2; },
  charge(m) { const ang = Math.atan2(P.y - m.y, P.x - m.x), L = Math.min(10, dxy(P.x, P.y, m.x, m.y) + 2.5), wind = .75 / m.bt.sp; btFace(m, P.x, P.y);
    btTele({ type: 'line', x: m.x, y: m.y, ang, len: L, w: 1.1, dur: wind, col: '255,70,40' }); floater(m.x, m.y, '돌진', '#ff9a6a', 15, 170);
    later(wind, () => { if (!m.alive || m.bt.st !== 'fight') return; const d = btAnim(m, 'charge', 1.3) || 1.4; m.bt.dash = { ang, left: L, spd: L / Math.max(.35, d * .45), hit: false }; btTele({ type: 'line', x: m.x, y: m.y, ang, len: L, w: 1.1, dur: Math.max(.35, d * .45), col: '255,70,40' }); });
    return wind + 1.5 / m.bt.sp; },
  jump(m) { const tx = P.x, ty = P.y, wind = .3; btFace(m, tx, ty); const d = btAnim(m, 'jump', .9, 3) || 1.4;
    btTele({ type: 'circle', x: tx, y: ty, r: 2.6, dur: d * .55, col: '255,70,40' }); { const pl = dxy(m.x, m.y, tx, ty); if (pl > 1) btTele({ type: 'line', x: m.x, y: m.y, ang: Math.atan2(ty - m.y, tx - m.x), len: pl, w: .8, dur: d * .55, col: '255,70,40' }); } floater(m.x, m.y, '내려찍기', '#ff9a6a', 15, 170);
    m.bt.leap = { x0: m.x, y0: m.y, x1: tx, y1: ty, t: 0, dur: d * .55 };
    later(d * .55, () => { if (!m.alive) return; const ang = btAng(m); if (dxy(P.x, P.y, m.x, m.y) < 2.6) btHurt(m, 1.8, { knock: 5 });
      btTele({ type: 'cone', x: m.x, y: m.y, ang, r: 6.2, half: .75, dur: .35, col: '255,140,60' });
      later(.35, () => { if (m.alive && btInCone(m, 6.2, .75, ang)) btHurt(m, 1.3, { knock: 4 }); for (let k = 0; k < 5; k++) { const a = ang + (k / 4 - .5) * 1.3, rr = 2.2 + rnd() * 3.6; btxImpact(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr, .35); } });
      btxFrac(m.x, m.y, { type: 'radial', R: 2.7, rays: 10, rings: 4, lift: 18, pit: .8, heat: m.bt.ph === 3 ? 1 : .55, dur: 8 }); btxImpact(m.x, m.y, 1.4, { red: m.bt.ph === 3 }); btxFrac(m.x + Math.cos(ang) * 2.4, m.y + Math.sin(ang) * 2.4, { type: 'fan', ang, half: .6, R: 4, rays: 5, rings: 4, lift: 10, ringDelay: .06, heat: .5, dur: 7 }); void ({ type: 'rwave', x: m.x, y: m.y, r0: .4, r1: 3.2, w: 16, t: 0, dur: .45, rgb: '255,140,80', core: '255,240,220' }); shake(12); sfx('boom'); });
    return d + .5 + wind; }
};
function btPick(m) {
  const B = m.bt, pd = dist(P, m);
  const pool = B.ph === 1 ? [['slash', 4], ['quake', 2], ['triple', 2]] : [['slash', 3], ['quake', 2], ['triple', 2], ['summon', B.ph === 3 ? 1.6 : 1.2], ['charge', pd > 4 ? 3 : 1], ['jump', pd > 3 ? 2.4 : 1]];
  const alive = monsters.filter(s => s.alive && s.btMin).length; const ok = pool.filter(([k]) => !(k === 'summon' && alive >= (B.ph === 3 ? 7 : 4)) && k !== B.last);
  const near = ok.filter(([k]) => pd < 3.6 || k === 'charge' || k === 'jump' || k === 'quake' || k === 'summon');
  if (!near.length) return null;
  let r = rnd() * near.reduce((a, b) => a + b[1], 0); for (const [k, w] of near) if ((r -= w) < 0) return k; return near[0][0];
}
function btCine(m) {
  const B = m.bt; B.st = 'cine'; B.t = 0; BTS.cine = { m };
  const tsx = (m.x - m.y) * HW, tsy = (m.x + m.y) * HH - 24 - 2 * LV - 70; window.BT_CAM = { tx: tsx, ty: tsy };
  btBars(1); btAnim(m, SITK());
  const say = [[.6, '또 하나의 산 자가… 내 왕좌 앞에 섰구나.'], [5.6, '무릎 꿇어라.'], [7.5, '이 땅의 주인은… 바르톨이다.']];
  later(.6, () => btVoice('bt_intro'));
  for (const [t, s] of say) later(t, () => btCap(s));
  later(5.5, () => { if (m.alive) btAnim(m, 'rise'); });
  later(7.4, () => { if (m.alive && A8_MAN.mon_btK_draw_S) btAnim(m, 'draw'); });
  later(11.1, () => { btCap(''); btTitle(1); shake(8); sfx('crackbell', 120); flash(.25, '255,80,40'); });
  later(12.8, () => { btTitle(0); btBars(0); window.BT_CAM = null; BTS.cine = null; if (!m.alive) return; B.st = 'fight'; B.anim = null; B.cd = 2.2; btArmFill(m); m.aggro = true; btLeapDown(m); toast('하울의 군주 바르톨 · 파란 방어구 줄을 깎으면 무너집니다', 'gold'); });
}
const SITK = () => A8_MAN.mon_btK_sit_S ? 'sit' : 'atk';
function btLeapDown(m) {   // from the throne down onto the floor of the hall
  const d = btAnim(m, 'jump', .8, 3) || 1.2; m.bt.leap = { x0: m.x, y0: m.y, x1: BT_FLOOR.x, y1: BT_FLOOR.y, t: 0, dur: d * .55, h: 160 };
  later(d * .55, () => { if (!m.alive) return; btxFrac(m.x, m.y, { type: 'radial', R: 3, rays: 11, rings: 4, lift: 20, pit: .9, heat: .5, dur: 10 }); btxImpact(m.x, m.y, 1.5); if (dxy(P.x, P.y, m.x, m.y) < 2.6) btHurt(m, 1, { knock: 6 }); });
}
const btCan = (m, nx, ny) => canStand(nx, ny, true) && (!TERR || stepOk(tIdx(m.x, m.y), tIdx(nx, ny)));
function btBreak(m) {
  const B = m.bt; B.st = 'groggy'; B.t = 0; B.arm = 0; B.act = null; B.dash = null; B.leap = null; BTS.fx = BTS.fx.filter(f => f.type === 'crack');
  btAnim(m, 'groggy'); B.anim.loop = 1; floater(m.x, m.y, '방어구 파괴! 그로기', '#9fd0ff', 20, 190); btxShards(m.x, m.y, 60); BTX.tr.push({ k: 'shock', x: m.x, y: m.y, r: 2.4, t: 0, dur: .4 }); flash(.2, '160,200,255'); shake(10); sfx('crackbell', 140);
}
function btNext(m) {   // after the groggy: the next phase starts with a roar
  const B = m.bt; if (B.ph >= 3) { B.st = 'fight'; B.anim = null; B.cd = .6; return; }
  B.ph++; B.st = 'trans'; B.t = 0; const d = btAnim(m, B.ph === 3 ? 'rage' : 'cry') || 2;
  btVoice(B.ph === 3 ? 'bt_ph3' : 'bt_ph2'); btCap(B.ph === 3 ? '이 피가… 끓는구나. 모두 잿더미가 되어라!' : '감히… 나의 갑주를! 일어나라, 나의 병사들이여!');
  floater(m.x, m.y, B.ph === 3 ? '분노' : '2단계', '#ff7a5a', 20, 200); btxImpact(m.x, m.y, .9, { red: B.ph === 3 }); if (B.ph === 3) for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, sp = 1 + rnd() * 3; btxP({ k: 'ember', x: m.x, y: m.y, z: 20 + rnd() * 50, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 40 + rnd() * 90, life: 1 + rnd() * 1.5, size: 3 + rnd() * 3 }); } shake(9); flash(.25, B.ph === 3 ? '255,40,20' : '255,160,90');
  later(5.6, () => btCap('')); later(Math.max(d, 2.2), () => { if (!m.alive) return; if (B.ph === 3) B.sp = 1.38; btArmFill(m); B.st = 'fight'; B.anim = null; B.cd = .4; if (B.ph >= 2) { B.noSummonVo = 1; const d2 = BT_ACTS.summon(m); if (B.ph === 3) B.cd = d2 + 1.2 * B.sp; } });
}
function btTick(m, dt) {
  const B = m.bt; B.t += dt; m.atk = 99; m.kx = m.ky = 0; btHud(m);
  if (B.st === 'sit') { m.x = BT_TH.x; m.y = BT_TH.y; m.skx = 0; m.sky = 1; m.aggro = false; if (P.alive && P.x < BT_HALL - .5 && P.y < BT_HALL - .5 && P.x + P.y < 60) btCine(m); return; }
  if (B.st === 'cine') { m.x = BT_TH.x; m.y = BT_TH.y; m.skx = 0; m.sky = 1; P.moveTo = null; P.path = null; P.target = null; P.invulT = Math.max(P.invulT || 0, time + .3); return; }
  if (B.st === 'groggy') { if (B.t > 6) btNext(m); return; }
  if (B.st === 'trans') return;
  // fight
  m.aggro = true;
  if (B.dash) { const D = B.dash, st = Math.min(D.left, D.spd * dt), nx = m.x + Math.cos(D.ang) * st, ny = m.y + Math.sin(D.ang) * st; D.left -= st;
    if (btCan(m, nx, ny)) { m.x = nx; m.y = ny; } else D.left = 0;
    if (!D.hit && dxy(P.x, P.y, m.x, m.y) < 1.2) { D.hit = true; btHurt(m, 1.5, { knock: 6 }); shake(7); btxImpact(P.x, P.y, .4); }
    if (D.left <= 0) { B.dash = null; btxImpact(m.x, m.y, .5); } }
  if (B.leap) { const L = B.leap; L.t += dt; const f = Math.min(1, L.t / L.dur); m.x = L.x0 + (L.x1 - L.x0) * f; m.y = L.y0 + (L.y1 - L.y0) * f; m.lift = Math.sin(f * Math.PI) * (L.h || 120); if (f >= 1) { B.leap = null; m.lift = 0; if (!canStand(m.x, m.y, true)) { m.x = L.x0; m.y = L.y0; } } }
  B.cd -= dt * B.sp;
  const busy = B.anim && time - B.anim.t0 < B.anim.dur;
  if (busy || B.dash || B.leap) return;
  if (!P.alive) return;
  const pd = dist(P, m); btFace(m, P.x, P.y);
  // 분노 단계(3단계)는 기술이 끝난 뒤 1.2초, 큰 기술 뒤에는 1.7초를 쉰다
  if (B.cd <= 0) { const k = btPick(m); if (k) { B.last = k; B.n++; B.cd = BT_ACTS[k](m) + (B.ph === 3 ? (k === 'slash' ? 1.2 : 1.7) * B.sp : .55); return; } }
  if (pd > 2.2) navTo(m, P.x, P.y, m.def.spd * (B.ph === 3 ? 1.35 : 1) * dt, true, dt);
}
function btWaves(dt) {
  for (const w of BTS.waves) { w.t += dt; w.x += w.dx * w.spd * dt; w.y += w.dy * w.spd * dt;
    if (!w.hit && P.alive && dxy(P.x, P.y, w.x, w.y) < .75) { w.hit = true; if (btDodged()) continue; hurtPlayer(w.dmg); for (let i = 0; i < 14; i++) { const a = rnd() * 6.283, sp = 2 + rnd() * 4; btxP({ k: 'spark', x: P.x, y: P.y, z: 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 30 + rnd() * 120, life: .25 + rnd() * .3, size: 1.5 }); } btxP({ k: 'flash', x: P.x, y: P.y, z: 30, life: .12, size: 30 }); }
    if (!canStand(w.x, w.y, false)) w.t = w.life; }
  BTS.waves = BTS.waves.filter(w => w.t < w.life);
  for (const f of BTS.fx) f.t += dt; BTS.fx = BTS.fx.filter(f => f.t < f.dur);
}
// the throne room's own thinking replaces the usual monster update for Bartol (status effects still tick)
{ const um = updMonsterInner; updMonsterInner = function (m, dt) {
    if (!m.bt) return um(m, dt);
    const s = m.stun; m.stun = 1; um(m, dt); m.stun = 0; void s;
    if (!m.alive) { if (!m.bt.dead) { m.bt.dead = 1; BTS.fx = []; BTS.waves = []; btHud(null); btCap(''); later(.7, () => btxImpact(m.x, m.y, 1)); btVoice('bt_die'); btCap('왕좌는… 아직… 내 것이다…'); later(3.8, () => btCap('')); } return; }
    btTick(m, dt);
  }; }
let BT_Z0 = null, BT_PX = null, BT_PY = null;
{ const ub = update; update = function (dt) {
  // 순간이동형(암살·어쌔시네이트·그림자 걸음 등)은 스킬을 쓰는 순간 자리가 바뀌므로, 지난 프레임 끝 위치와도 비교
  if (P && P.alive && zoneId === BT_Z0 && BT_PX != null) { const j = dxy(P.x, P.y, BT_PX, BT_PY); if (j > 1.2 && j < 9) P.btFastT = time + .35; }
  const px0 = P && P.x, py0 = P && P.y; ub(dt); if (P && P.alive && dt > 0 && zoneId === BT_Z0) { const d = dxy(P.x, P.y, px0, py0), v = d / dt; if (v > Math.max(pspd() * 1.6, 5.5) && d < 9) P.btFastT = time + (d > 1.2 ? .3 : .15); } BT_Z0 = zoneId; BT_PX = P ? P.x : null; BT_PY = P ? P.y : null; if (zoneId === 'c1throne') { btWaves(dt); btxTick(dt); } else if (BTS.fx.length || BTS.waves.length || BTX.p.length) { BTS.fx = []; BTS.waves = []; BTX.p = []; BTX.d = []; BTX.tr = []; BTX.gh = []; } }; }
{ const sb = spawnBoss; spawnBoss = function () { sb(); if (zoneId !== 'c1throne') return; const b = monsters.find(m => m.alive && m.def.boss); if (b && !b.bt) btInit(b); }; }
// damage: the armour takes the blows first; the floors keep each phase until the armour breaks
{ const dm = dmgMonster; dmgMonster = function (m, base, o = {}) {
    if (!m || !m.bt || !m.alive) return dm(m, base, o);
    const B = m.bt, BIG = 1e9, h0 = m.hp; m.hp = h0 + BIG; const r = dm(m, base, o); const got = Math.max(0, h0 + BIG - m.hp); m.hp = h0;
    if (B.st === 'sit' || B.st === 'cine' || B.st === 'trans') { if (got > 0 && rnd() < .3) floater(m.x, m.y, '무적', '#ffcf80', 12, 160); return r; }
    if (B.st === 'groggy') m.hp = h0 - got * 1.5;
    else if (B.arm > 0) { B.arm -= got; m.hp = h0 - got * .3; if (B.arm <= 0) { btBreak(m); } }
    else m.hp = h0 - got;
    const floor = B.ph === 1 ? m.maxhp * .67 : B.ph === 2 ? m.maxhp * .34 : 0;
    if (B.ph < 3 && m.hp < floor) { m.hp = floor; if (B.st === 'fight') btBreak(m); }
    if (m.hp <= 0) { m.hp = 0; kill(m); }
    return r; }; }

/* ---------- 그리기 ---------- */
{ const dr = drawMonSprite; drawMonSprite = function (c, m, x, y, ld, fl) {
    if (!m.bt || !m.alive) return dr(c, m, x, y, ld, fl);
    const k = 'mon_btK', B = m.bt; if (B.st !== 'sit' && B.st !== 'cine') shadow(c, x, y, 40);
    if (!A8[k + '_move_S']) { a8Want(k + '_'); a8Kick(k + '_'); return; }
    const tints = fl ? [['#ffffff', .7]] : []; if (B.ph === 3) tints.push(['#ff2a10', .34 + .12 * Math.sin(time * 6)]); if (B.st === 'groggy') tints.push(['#8fb8ff', .18]);
    const opt = { scale: 1, tints: tints.length ? tints : null, oy: -(m.lift || 0) };
    let sdx = m.skx ?? 0, sdy = m.sky ?? 1; if (B.st === 'sit' || B.st === 'cine') { sdx = 0; sdy = 1; }
    const SEAT = 55; if (B.st === 'sit') { opt.oy = -SEAT; opt.scale = 1.3; } if (B.st === 'cine' && B.anim) { const e = Math.min(1, (time - B.anim.t0) / B.anim.dur); if (B.anim.k === 'sit') { opt.oy = -SEAT; opt.scale = 1.3; } else if (B.anim.k === 'rise') { opt.oy = -SEAT * (1 - e); opt.scale = 1.3 - .3 * e; } }
    if (B.st === 'sit') { const kk = SITK(); return drawA8(c, k, kk, kk === 'sit' ? time * 1000 / A8_MAN[k + '_sit_S'].ms : 0, x, y, sdx, sdy, opt); }
    const A = B.anim;
    if (A) { const man = A8_MAN[k + '_' + A.k + '_S'] || A8_MAN[k + '_' + A.k + '_SE'], el = (time - A.t0) / A.dur;
      if (man && (el < 1 || A.loop || B.st === 'cine' || B.st === 'trans')) { const f0 = A.f0 || 0, f = A.loop ? (el * man.n) % man.n : Math.min(man.n - 1, f0 + el * (man.n - f0));
        if (A8[k + '_' + A.k + '_S'] || A8[k + '_' + A.k + '_SE']) return drawA8(c, k, A.k, f, x, y, sdx, sdy, opt); } }
    if (m.mv > 0) return drawA8(c, k, 'move', time * 1000 / A8[k + '_move_S'].ms * (B.ph === 3 ? 1.3 : 1), x, y, sdx, sdy, opt);
    return drawA8(c, k, 'atk', 0, x, y, sdx, sdy, opt);
  }; }
function btGround(c) {
  if (zoneId !== 'c1throne') return;
  if (SPR.bt_rug) { const R = SPR.bt_rug, sc = 6.4 * HW * 2 / R.img.width; c.drawImage(R.img, isoX(BT_RUG, BT_RUG) - R.img.width * sc / 2, isoY(BT_RUG, BT_RUG) - R.img.height * sc / 2, R.img.width * sc, R.img.height * sc); }
  btxGround(c);
  for (const f of BTS.fx) {
    const a = Math.min(1, f.t / .12) * (1 - Math.max(0, (f.t - f.dur + .15) / .15)), pr = Math.min(1, f.t / f.dur);
    if (f.type === 'cone' || f.type === 'fan') {
      const steps = 18, poly = (rr) => { c.beginPath(); c.moveTo(isoX(f.x, f.y), isoY(f.x, f.y)); for (let s = 0; s <= steps; s++) { const an = f.ang - f.half + 2 * f.half * s / steps; c.lineTo(isoX(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), isoY(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr)); } c.closePath(); };
      if (f.type === 'cone') { poly(f.r); c.fillStyle = `rgba(255,45,35,${.2 * a})`; c.fill(); c.strokeStyle = `rgba(255,45,35,${.75 * a})`; c.lineWidth = 2; c.stroke(); poly(f.r * pr); c.fillStyle = `rgba(255,45,35,${.36 * a})`; c.fill(); }
      else {   // the ground splits along jagged lines fanning out from the sword
        const hit = f.t >= f.hitAt; poly(f.r); c.fillStyle = hit ? `rgba(255,120,40,${.1 * a})` : `rgba(255,70,40,${.1 * a})`; c.fill();
        if (!hit) { poly(f.r * Math.min(1, f.t / f.hitAt)); c.fillStyle = `rgba(255,70,40,${.16 * a})`; c.fill(); }
      }
    } else if (f.type === 'line') {
      const ex = f.x + Math.cos(f.ang) * f.len, ey = f.y + Math.sin(f.ang) * f.len, nx = -Math.sin(f.ang) * f.w / 2, ny = Math.cos(f.ang) * f.w / 2;
      const pts = [[f.x + nx, f.y + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [f.x - nx, f.y - ny]];
      c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(isoX(px, py), isoY(px, py)) : c.moveTo(isoX(px, py), isoY(px, py))); c.closePath();
      c.fillStyle = `rgba(255,45,35,${(.2 + .2 * pr) * a})`; c.fill(); c.strokeStyle = `rgba(255,45,35,${.8 * a})`; c.lineWidth = 2; c.stroke();
    } else if (f.type === 'circle') {
      c.fillStyle = `rgba(255,45,35,${.2 * a})`; isoRing(c, f.x, f.y, f.r); c.fill(); c.strokeStyle = `rgba(255,45,35,${.8 * a})`; c.lineWidth = 2.5; isoRing(c, f.x, f.y, f.r); c.stroke();
      c.fillStyle = `rgba(255,45,35,${.36 * a})`; isoRing(c, f.x, f.y, f.r * pr); c.fill();
    }
  }
}
window.btGround = btGround;
// nothing else lives in the throne room: only Bartol and the dead he calls up
{ const ts = trySpawn; trySpawn = function () { if (zoneId === 'c1throne') return; return ts(); }; }

// set pieces of the throne room drawn in the depth-sorted pass (the raised dais would otherwise paint over them)
function btDrawSpr(c, o) { if (!SPR[o.spr]) return; drawSpr(c, o.spr, isoX(o.x, o.y) + (o.ox || 0), isoY(o.x, o.y) + (o.oy || 0), { flip: o.flip, scale: o.scale }); }

/* ===== 바르톨 스킬 효과: 사실적인 연기·흙먼지·돌 파편·불티·땅 갈라짐·검의 궤적 (2026-12-12) =====
   만화풍 그림 효과 대신 직접 그리는 입자들: 부드러운 연기 덩어리 여러 장을 겹치고, 돌 조각은 중력과 튕김,
   불티는 가산 혼합 선, 땅의 금은 어두운 틈 안쪽에 식어 가는 붉은 빛. 바닥 자국은 땅 층에, 나머지는 위층에. */
const BTX = { p: [], d: [], tr: [], gh: [], tex: null };
function btxTex() {
  if (BTX.tex) return BTX.tex; const T = BTX.tex = {};
  const puff = (seed, rgb) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), R = mulberry32(seed);
    // a few lobes, each built from many small soft blots: billowing edges, lit tops, darker bellies
    const lobes = []; for (let i = 0; i < 5; i++) { const a = R() * 6.283, r = 8 + R() * 22; lobes.push([64 + Math.cos(a) * r, 66 + Math.sin(a) * r * .8, 16 + R() * 16]); }
    for (const [lx, ly, lr] of lobes) for (let i = 0; i < 70; i++) { const a = R() * 6.283, d = Math.pow(R(), .7) * lr, x = lx + Math.cos(a) * d, y = ly + Math.sin(a) * d * .85, s = 3 + R() * 9, top = (ly - y) / lr;
      const l = .78 + top * .3 + (R() - .5) * .25, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${rgb.map(v => Math.max(0, Math.min(255, Math.round(v * l)))).join(',')},${.1 + R() * .12})`); gr.addColorStop(1, `rgba(${rgb.join(',')},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    // soften the outer rim so overlapping puffs blend
    g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(64, 64, 20, 64, 64, 64); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.75, 'rgba(0,0,0,.8)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, 128, 128);
    return c; };
  T.smoke = [0, 1, 2, 3].map(k => puff(101 + k, [58, 54, 52]));
  T.dust = [0, 1, 2, 3].map(k => puff(201 + k, [128, 110, 88]));
  T.ash = [0, 1].map(k => puff(301 + k, [36, 26, 24])); T.wisp = [0, 1, 2, 3].map(k => puff(401 + k, [120, 22, 14]));
  const glow = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.35, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
  T.ember = glow('255,140,60'); T.hot = glow('255,230,180'); T.red = glow('255,50,20'); T.steel = glow('190,215,255');
  return T;
}
const btxP = o => { BTX.p.push(Object.assign({ t: 0, z: 0, vx: 0, vy: 0, vz: 0, rot: rnd() * 6.28, vr: (rnd() - .5) * 2, v: Math.floor(rnd() * 4) }, o)); };
// a heavy blow into the ground: a dust skirt rolling out, a column of smoke, stones thrown up, sparks off the blade
function btxImpact(x, y, pw = 1, o = {}) {
  for (let i = 0; i < 24 * pw; i++) { const a = rnd() * 6.283, s = (1.4 + rnd() * 3) * pw; btxP({ k: 'dust', x, y, z: 4 + rnd() * 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 4 + rnd() * 22, life: 1 + rnd() * 1.1, size: (20 + rnd() * 22) * Math.sqrt(pw), grow: 2.2, drag: 2.4, a0: .55 }); }
  for (let i = 0; i < 7 * pw; i++) btxP({ k: 'smoke', x: x + (rnd() - .5) * .8, y: y + (rnd() - .5) * .8, z: 10 + rnd() * 20, vz: 26 + rnd() * 34, vx: (rnd() - .5) * .5, vy: (rnd() - .5) * .5, life: 1.8 + rnd() * 1.4, size: (26 + rnd() * 22) * Math.sqrt(pw), grow: 2, drag: .6, a0: .4 });
  for (let i = 0; i < 18 * pw; i++) { const a = rnd() * 6.283, s = (1 + rnd() * 3.5) * pw; btxP({ k: 'rock', x, y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 140 + rnd() * 260 * pw, life: 1.4 + rnd(), size: 2.5 + rnd() * 5 * Math.min(1.4, pw), shade: rnd() }); }
  if (pw >= .5) for (let i = 0; i < 12 * pw; i++) { const a = rnd() * 6.283, s = 2 + rnd() * 5; btxP({ k: 'spark', x, y, z: 12, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 80 + rnd() * 220, life: .25 + rnd() * .4, size: 1.6 }); }
  if (o.red) for (let i = 0; i < 20 * pw; i++) { const a = rnd() * 6.283, s = rnd() * 1.6; btxP({ k: 'ember', x, y, z: 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 30 + rnd() * 70, life: 1 + rnd() * 1.4, size: 3 + rnd() * 3 }); }
  BTX.d.push({ k: 'scorch', x, y, r: .9 * pw + .4, t: 0, dur: 6 });
  if (pw >= .5) BTX.tr.push({ k: 'shock', x, y, r: 2.2 * pw + .6, t: 0, dur: .45 });
  shake(5 + 4 * pw); sfx('boom');
}
// cracks run out from a point along a fan: dark split ground with a red heat inside that cools
function btxCracks(x, y, ang, half, R, n, o = {}) {
  const lines = [];
  for (let k = 0; k < n; k++) { let a = ang + (n > 1 ? (k / (n - 1) - .5) * half * 2 : 0) + (rnd() - .5) * .12, px = x, py = y; const pts = [[px, py]], L = R * (.75 + rnd() * .3), step = .45;
    for (let s = step; s < L; s += step) { a += (rnd() - .5) * .45; px += Math.cos(a) * step; py += Math.sin(a) * step; pts.push([px, py]);
      if (rnd() < .12) { let ba = a + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .6), bx = px, by = py; const bp = [[bx, by]]; for (let b = 0; b < 3 + rnd() * 4; b++) { ba += (rnd() - .5) * .5; bx += Math.cos(ba) * .35; by += Math.sin(ba) * .35; bp.push([bx, by]); } lines.push({ pts: bp, w: .55, d0: s / L }); } }
    lines.push({ pts, w: 1, d0: 0 }); }
  BTX.d.push({ k: 'cracks', x, y, lines, R, t: 0, dur: o.dur || 5, grow: o.grow || .45, heat: o.heat ?? 1 });
  return lines;
}
// the blade's path: a bright sweep that wipes through the air and fades (style: 'sweep' level cut, 'chop' top-down blow)
function btxSlash(m, ang, r, half, style, o = {}) { BTX.tr.push({ k: 'slash', x: m.x, y: m.y, ang, r, half, style, t: 0, dur: (o.dur || .32), sw: o.sw || .14, red: m.bt && m.bt.ph === 3, dir: o.dir || (rnd() < .5 ? 1 : -1) }); }
function btxShards(x, y, z) { for (let i = 0; i < 28; i++) { const a = rnd() * 6.283, s = 1.5 + rnd() * 4; btxP({ k: 'shard', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 60 + rnd() * 200, life: 1.2 + rnd() * .8, size: 4 + rnd() * 6 }); }
  for (let i = 0; i < 30; i++) { const a = rnd() * 6.283, s = 2 + rnd() * 6; btxP({ k: 'spark', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rnd() * 200 - 40, life: .3 + rnd() * .4, size: 1.8, cool: 1 }); } }
function btxTick(dt) {
  for (const p of BTX.p) { p.t += dt; const dr = Math.exp(-(p.drag || 0) * dt); p.vx *= dr; p.vy *= dr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
    if (p.k === 'rock' || p.k === 'shard' || p.k === 'spark') { p.vz -= (p.k === 'spark' ? 520 : 900) * dt; if (p.z < 0) { p.z = 0; if (p.k === 'spark') p.t = p.life; else { p.vz = -p.vz * .28; p.vx *= .45; p.vy *= .45; p.vr *= .5; if (Math.abs(p.vz) < 30) { p.vz = 0; p.vx *= .2; p.vy *= .2; } } } }
    else if (p.k === 'ember') { p.vz = Math.max(p.vz - 20 * dt, 18); p.vx += (rnd() - .5) * dt * 2; p.vy += (rnd() - .5) * dt * 2; }
    else { p.vz *= Math.exp(-.8 * dt); } }
  BTX.p = BTX.p.filter(p => p.t < p.life); { const cap = (OPT.fxLow || window.__lowDpr2) ? 240 : 500; if (BTX.p.length > cap) BTX.p.splice(0, BTX.p.length - cap); }
  for (const d of BTX.d) d.t += dt; BTX.d = BTX.d.filter(d => d.t < d.dur);
  for (const d of BTX.tr) d.t += dt; BTX.tr = BTX.tr.filter(d => d.t < d.dur);
  for (const g of BTX.gh) g.t += dt; BTX.gh = BTX.gh.filter(g => g.t < .45);
  // the waves cut a groove in the floor, spray grit to both sides and trail a red haze that thins into smoke
  for (const w of BTS.waves) { w.trail = w.trail || []; w.trail.unshift([w.x, w.y]); if (w.trail.length > 9) w.trail.pop();
    if (!w.groove) { w.groove = { k: 'groove', pts: [[w.x, w.y]], t: 0, dur: 4.5, live: 1 }; BTX.d.push(w.groove); 
      btxP({ k: 'flash', x: w.x, y: w.y, z: 30, life: .14, size: 46 }); for (let i = 0; i < 8; i++) { const a = Math.atan2(w.dy, w.dx) + (rnd() - .5) * 1.4, sp = 3 + rnd() * 4; btxP({ k: 'spark', x: w.x, y: w.y, z: 28, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 40 + rnd() * 80, life: .2 + rnd() * .25, size: 1.3 }); } }
    const G = w.groove; G.t = 0; const lp = G.pts[G.pts.length - 1]; if (dxy(lp[0], lp[1], w.x, w.y) > .12) G.pts.push([w.x, w.y]);
    const sx2 = -w.dy, sy2 = w.dx;
    for (const sd of [-1, 1]) if (rnd() < .55) btxP({ k: 'dust', x: w.x, y: w.y, z: 2, vx: sx2 * sd * (1.5 + rnd() * 1.5) - w.dx * .5, vy: sy2 * sd * (1.5 + rnd() * 1.5) - w.dy * .5, vz: 10 + rnd() * 18, life: .55 + rnd() * .4, size: 9 + rnd() * 9, grow: 2, drag: 3, a0: .45 });
    if (rnd() < .25) btxP({ k: 'rock', x: w.x, y: w.y, z: 2, vx: sx2 * (rnd() - .5) * 4, vy: sy2 * (rnd() - .5) * 4, vz: 90 + rnd() * 120, life: .9, size: 1.6 + rnd() * 2, shade: rnd() });
    if (rnd() < .9) btxP({ k: 'wisp', x: w.x - w.dx * .3 + sx2 * (rnd() - .5) * 1.6, y: w.y - w.dy * .3 + sy2 * (rnd() - .5) * 1.6, z: 18 + rnd() * 26, vx: -w.dx * .5, vy: -w.dy * .5, vz: 14 + rnd() * 16, life: .45 + rnd() * .35, size: 10 + rnd() * 10, grow: 2.2, drag: 1.5, a0: .55 });
    if (rnd() < .3) btxP({ k: 'ember', x: w.x + sx2 * (rnd() - .5) * 1.4, y: w.y + sy2 * (rnd() - .5) * 1.4, z: 20 + rnd() * 20, vx: -w.dx, vy: -w.dy, vz: 10 + rnd() * 30, life: .35 + rnd() * .3, size: 1.6 + rnd() * 1.6 }); }
  for (const d of BTX.d) if (d.k === 'groove' && d.live && !BTS.waves.some(w => w.groove === d)) d.live = 0;
  // phase 3: heat comes off him
  const b = monsters.find(m => m.bt && m.alive); if (b && b.bt.ph === 3 && b.bt.st !== 'groggy' && rnd() < dt * 26) btxP({ k: 'ember', x: b.x + (rnd() - .5) * .9, y: b.y + (rnd() - .5) * .9, z: 10 + rnd() * 70, vx: (rnd() - .5) * .3, vy: (rnd() - .5) * .3, vz: 30 + rnd() * 40, life: .8 + rnd() * .9, size: 2 + rnd() * 3 });
  if (b && b.bt.dash && (b.ghT = (b.ghT || 0) + dt) > .05) { b.ghT = 0; const A = b.bt.anim; if (A) { const man = A8_MAN['mon_btK_' + A.k + '_S']; BTX.gh.push({ x: b.x, y: b.y, k: A.k, f: man ? Math.min(man.n - 1, (time - A.t0) / A.dur * man.n) : 0, sdx: b.skx, sdy: b.sky, t: 0 }); }
    for (let i = 0; i < 2; i++) btxP({ k: 'dust', x: b.x + (rnd() - .5) * .6, y: b.y + (rnd() - .5) * .6, z: 4, vx: -Math.cos(b.bt.dash.ang) * (1 + rnd()), vy: -Math.sin(b.bt.dash.ang) * (1 + rnd()), vz: 8 + rnd() * 10, life: .9 + rnd() * .6, size: 28 + rnd() * 18, grow: 1.6, drag: 2, a0: .6 });
    BTX.d.push({ k: 'scrape', x: b.x, y: b.y, ang: b.bt.dash.ang, t: 0, dur: 4 }); }
}
// ground layer: scorch, cracks, scrapes, burnt streaks
function btxGround(c) {
  const T = btxTex();
  for (const d of BTX.d) { const fade = Math.min(1, (d.dur - d.t) / 1.2), sx = isoX(d.x, d.y), sy = isoY(d.x, d.y);
    if (d.k === 'scorch' || d.k === 'burn' || d.k === 'scrape') {
      c.save(); c.translate(sx, sy); c.scale(1, .5); if (d.k !== 'scorch') c.rotate(Math.atan2(Math.sin(d.ang) + Math.cos(d.ang), Math.cos(d.ang) - Math.sin(d.ang)));
      const R = d.k === 'scorch' ? d.r * HW * 1.3 : 20; c.globalAlpha = (d.k === 'burn' ? .45 : .6) * fade; c.drawImage(T.ash[0], -R, -R * (d.k === 'scorch' ? 1 : .45), R * 2, R * (d.k === 'scorch' ? 2 : .9));
      if (d.k === 'burn' && d.t < .8) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * (1 - d.t / .8); c.drawImage(T.red, -14, -7, 28, 14); }
      c.restore(); continue; }
    if (d.k === 'crater') { const im = sgVImg('fx_crater'); if (im) { const M = SGFX_MAN.fx_crater, w = d.r * HW * 2.6; c.save(); c.globalAlpha = Math.min(1, d.t / .1) * fade; c.drawImage(im, sx - w / 2, sy - w * M.fh / M.fw / 2, w, w * M.fh / M.fw); c.restore(); } continue; }
    if (d.k === 'cracks') { const g = Math.min(1, d.t / d.grow), heat = d.heat * Math.max(0, 1 - d.t / (d.dur * .7));
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const path = (L) => { const n = Math.max(2, Math.floor(L.pts.length * Math.min(1, Math.max(0, (g - L.d0 * .6) / (1 - L.d0 * .6))))); c.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = L.pts[i]; i ? c.lineTo(isoX(px, py), isoY(px, py)) : c.moveTo(isoX(px, py), isoY(px, py)); } };
      for (const L of d.lines) { path(L); c.strokeStyle = `rgba(150,135,118,${.35 * fade})`; c.lineWidth = 3.6 * L.w; c.stroke(); c.save(); c.translate(0, -1); path(L); c.strokeStyle = `rgba(10,6,4,${.9 * fade})`; c.lineWidth = 2.2 * L.w; c.stroke(); c.restore(); }
      if (heat > .02) { c.globalCompositeOperation = 'lighter'; for (const L of d.lines) { path(L); c.strokeStyle = `rgba(255,${60 + heat * 70},20,${.55 * heat})`; c.lineWidth = 1.6 * L.w; c.stroke(); c.strokeStyle = `rgba(255,210,140,${.4 * heat * heat})`; c.lineWidth = .8; c.stroke(); } }
      c.restore(); }
  }
  const b = monsters.find(m => m.bt && m.alive); if (b && b.bt.ph === 3) { const sx = isoX(b.x, b.y), sy = isoY(b.x, b.y); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .28 + .08 * Math.sin(time * 7); c.drawImage(BTX.tex.red, sx - 70, sy - 26, 140, 52); c.restore(); }
}
// top layer: smoke and dust, stones, shards, ghosts, blade sweeps, shock rings, sparks and embers
function btxTop(c) {
  const T = btxTex();
  for (const g of BTX.gh) drawA8(c, 'mon_btK', g.k, g.f, isoX(g.x, g.y), isoY(g.x, g.y), g.sdx, g.sdy, { alpha: .32 * (1 - g.t / .45), tints: [['#ff3a18', .55]] });
  for (const d of BTX.tr) if (d.k === 'shock') { const k = d.t / d.dur, sx = isoX(d.x, d.y), sy = isoY(d.x, d.y), R = (.3 + k * .7) * d.r * HW * Math.SQRT2;
    c.save(); c.translate(sx, sy); c.scale(1, HH / HW); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,240,220,${.18 * (1 - k) * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.stroke();
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(120,104,86,${.22 * (1 - k)})`; c.lineWidth = 18 * (1 - k) + 4; c.stroke(); c.restore(); }
  const soft = BTX.p.filter(p => p.k === 'dust' || p.k === 'smoke' || p.k === 'wisp').sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const p of soft) { const k = p.t / p.life, a = p.a0 * Math.min(1, p.t / .08) * Math.pow(1 - k, 1.4), s = p.size * (1 + k * (p.grow - 1)), im = (p.k === 'dust' ? T.dust : p.k === 'wisp' ? T.wisp : T.smoke)[p.v];
    c.save(); c.globalAlpha = a; c.translate(isoX(p.x, p.y), isoY(p.x, p.y) - p.z); c.rotate(p.rot); c.drawImage(im, -s, -s * .8, s * 2, s * 1.6); c.restore(); }
  for (const p of BTX.p) if (p.k === 'rock' || p.k === 'shard') { const k = p.t / p.life, a = Math.min(1, (1 - k) * 3), sx = isoX(p.x, p.y), sy = isoY(p.x, p.y);
    c.save(); const sh = Math.max(0, 1 - p.z / 60); if (sh > 0) { c.globalAlpha = a * .3 * sh; c.fillStyle = '#000'; c.beginPath(); c.ellipse(sx, sy, p.size * .8, p.size * .35, 0, 0, 6.283); c.fill(); } c.globalAlpha = a; c.translate(sx, sy - p.z); c.rotate(p.rot); const s = p.size;
    if (p.k === 'rock') { const l = 22 + p.shade * 14; c.fillStyle = `hsl(28,9%,${l}%)`; c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(-s * .3, -s * .9); c.lineTo(s * .8, -s * .5); c.lineTo(s, s * .4); c.lineTo(-s * .2, s * .8); c.closePath(); c.fill();
      c.fillStyle = `hsl(30,8%,${l + 16}%)`; c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(-s * .3, -s * .9); c.lineTo(s * .8, -s * .5); c.lineTo(0, -s * .1); c.closePath(); c.fill(); }
    else { c.fillStyle = '#2a2e36'; c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, -s * .55); c.lineTo(s * .9, s * .1); c.lineTo(-s * .2, s * .45); c.closePath(); c.fill(); c.fillStyle = `rgba(200,220,255,${.5 + .5 * Math.sin(p.t * 18 + p.rot * 5)})`; c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, -s * .55); c.lineTo(s * .3, -s * .3); c.closePath(); c.fill(); }
    c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const d of BTX.tr) if (d.k === 'slash') btxDrawSlash(c, d, T);
  c.restore(); for (const w of BTS.waves) btxDrawWave(c, w, T); c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of BTX.p) { if (p.k !== 'spark' && p.k !== 'ember' && p.k !== 'flash') continue; const k = p.t / p.life, sx = isoX(p.x, p.y), sy = isoY(p.x, p.y) - p.z;
    if (p.k === 'flash') { const s = p.size * (1 + p.t / p.life); c.globalAlpha = 1 - p.t / p.life; c.drawImage(T.hot, sx - s, sy - s, s * 2, s * 2); continue; }
    if (p.k === 'spark') { const L = .03; c.globalAlpha = 1 - k; c.strokeStyle = p.cool ? '#d8e8ff' : '#ffd890'; c.lineWidth = p.size; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - (p.vx - p.vy) * HW * L, sy - ((p.vx + p.vy) * HH - p.vz) * L); c.stroke(); }
    else { const fl = .7 + .3 * Math.sin(p.t * 22 + p.rot * 9); c.globalAlpha = (1 - k) * fl; const s = p.size * 3; c.drawImage(T.ember, sx - s, sy - s, s * 2, s * 2); c.globalAlpha = (1 - k); c.fillStyle = '#ffe0a0'; c.fillRect(sx - .8, sy - .8, 1.6, 1.6); } }
  c.restore(); c.globalAlpha = 1;
}
function btxDrawSlash(c, d, T) {
  const k = d.t / d.dur, head = Math.min(1, d.t / d.sw), fade = d.t < d.sw ? 1 : Math.max(0, 1 - (d.t - d.sw) / (d.dur - d.sw)), N = 26;
  const zc = 44, pt = (u, rr) => {   // u: 0..1 along the swing, rr: distance out (tiles)
    if (d.style === 'chop') { const ph = -1.2 + u * 2.5, f = Math.max(0, Math.sin(ph)) * rr + .3, wx = d.x + Math.cos(d.ang) * f, wy = d.y + Math.sin(d.ang) * f; return [isoX(wx, wy), isoY(wx, wy) - Math.max(4, zc + Math.cos(ph) * rr * 34)]; }
    const an = d.ang + d.dir * (u * 2 - 1) * d.half, wx = d.x + Math.cos(an) * rr, wy = d.y + Math.sin(an) * rr; return [isoX(wx, wy), isoY(wx, wy) - zc + u * 10]; };
  const tail = Math.max(0, head - .55), cols = d.red ? [['255,40,10', 1], ['255,120,60', .7], ['255,230,200', .5]] : [['255,150,70', .9], ['255,220,170', .7], ['255,255,255', .45]];
  const strip = (r0, r1, colA, aMul) => { for (let i = 0; i < N; i++) { const u0 = tail + (head - tail) * i / N, u1 = tail + (head - tail) * (i + 1) / N, w = i / N; const a = w * w * aMul * fade; if (a < .01) continue;
      const p0 = pt(u0, r1), p1 = pt(u1, r1), p2 = pt(u1, r0), p3 = pt(u0, r0); c.fillStyle = `rgba(${colA},${a})`; c.beginPath(); c.moveTo(...p0); c.lineTo(...p1); c.lineTo(...p2); c.lineTo(...p3); c.closePath(); c.fill(); } };
  strip(d.r * .45, d.r * 1.02, cols[0][0], .35); strip(d.r * .72, d.r * .98, cols[1][0], .6); strip(d.r * .88, d.r * .96, cols[2][0], .9);
  if (d.t < d.sw) { const [hx, hy] = pt(head, d.r * .95); c.globalAlpha = .9; c.drawImage(T.hot, hx - 16, hy - 16, 32, 32); c.globalAlpha = 1;
    if (rnd() < .7) { const u = head, an = d.ang + d.dir * (u * 2 - 1) * d.half; btxP({ k: 'spark', x: d.x + Math.cos(an) * d.r * .9, y: d.y + Math.sin(an) * d.r * .9, z: zc, vx: Math.cos(an) * 3, vy: Math.sin(an) * 3, vz: 60 + rnd() * 80, life: .25 + rnd() * .25, size: 1.4 }); } }
}
window.btTop = c => { if (zoneId === 'c1throne') btxTop(c); };

/* ===== 땅이 실제로 부서지는 표현 (2026-12-12) =====
   맞은 자리 바닥(그려진 바닥 그림 그대로)을 돌판 조각으로 잘라, 조각마다 솟거나 꺼지고 기울게 그린다.
   조각 사이 틈은 깊고 어둡게, 틈 안쪽은 달아오른 붉은 빛이 식어 가며, 바깥으로는 가는 실금이 뻗는다.
   type 'radial': 한 점에 내리꽂힌 충격(가운데 움푹 꺼짐, 둘레 조각이 솟음) · 'fan': 부채꼴로 밀려 나가는 지진(조각이 차례로 들썩임) */
function btxFrac(x, y, o) {
  const T = btxTex(), R0 = o.R, fan = o.type === 'fan', nRay = o.rays || 8, nRing = o.rings || 3, hgt = (typeof hAt === 'function' ? hAt(x, y) : 0) * LV;
  const S = (wx, wy) => [(wx - wy) * HW, (wx + wy) * HH];   // screen offset of a world offset
  // rays (bent a little as they go out) and rings at jittered radii
  const rays = []; for (let j = 0; j < nRay; j++) { const base = fan ? o.ang + (j / (nRay - 1) - .5) * o.half * 2 : o.ang0 = (o.ang0 ?? rnd() * 6.283), a0 = fan ? base : base + j / nRay * 6.283 + (rnd() - .5) * .35; rays.push({ a: a0, bend: (rnd() - .5) * .35 }); }
  const rr = []; for (let i = 0; i < nRing; i++) rr.push(i === 0 ? (o.pit ? o.pit * R0 * .35 : (fan ? 0 : .12 * R0)) : R0 * (i / (nRing - 1)) * (.88 + rnd() * .2));
  const V = rr.map((r, i) => rays.map(ry => { const a = ry.a + ry.bend * (r / R0), q = r * (i && i < nRing - 1 ? .9 + rnd() * .2 : 1); return [Math.cos(a) * q, Math.sin(a) * q]; }));
  // jagged shared edges, made once so both neighbours break along the same line
  const jag = (p, q, n, amp) => { const out = [p]; const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; for (let k = 1; k < n; k++) { const f = k / n, w = (rnd() - .5) * amp * L; out.push([p[0] + dx * f - dy / L * w, p[1] + dy * f + dx / L * w]); } out.push(q); return out; };
  const E = {}, edge = (a, b, n, amp) => { const k = a < b ? a + '|' + b : b + '|' + a; if (!E[k]) { const [i0, j0] = a.split(',').map(Number), [i1, j1] = b.split(',').map(Number); E[k] = { from: a, pts: jag(V[i0][j0 % nRay], V[i1][j1 % nRay], n, amp) }; } const e = E[k]; return e.from === a ? e.pts : e.pts.slice().reverse(); };
  const cells = [], J = fan ? nRay - 1 : nRay;
  for (let i = 0; i < nRing - 1; i++) for (let j = 0; j < J; j++) {
    const a = `${i},${j}`, b = `${i},${(j + 1) % nRay}`, c2 = `${i + 1},${(j + 1) % nRay}`, d = `${i + 1},${j}`;
    const poly = [...edge(a, b, i ? 3 : 1, .18).slice(0, -1), ...edge(b, c2, 4, .22).slice(0, -1), ...edge(c2, d, 4, .18).slice(0, -1), ...edge(d, a, 4, .22).slice(0, -1)];
    if (fan && i === 0) poly.splice(0, 1, V[0][0]);
    cells.push({ i, j, poly });
  }
  // the canvas area this break covers (screen offsets), with room for heaving plates
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const c of cells) for (const p of c.poly) { const [sx, sy] = S(...p); bx0 = Math.min(bx0, sx); by0 = Math.min(by0, sy); bx1 = Math.max(bx1, sx); by1 = Math.max(by1, sy); }
  const M = 46; bx0 = Math.floor(bx0 - M); by0 = Math.floor(by0 - M); bx1 = Math.ceil(bx1 + M); by1 = Math.ceil(by1 + M); const W = bx1 - bx0, H = by1 - by0;
  // what the floor looks like there right now (the ground picture, plus the rug that is painted over it)
  const floor = document.createElement('canvas'); floor.width = W; floor.height = H; const fg = floor.getContext('2d');
  const gx = (x - y) * HW + N * HW + bx0, gy = (x + y) * HH + by0 - hgt; fg.drawImage(ground, gx, gy, W, H, 0, 0, W, H);
  if (SPR.bt_rug) { const Rg = SPR.bt_rug, sc = 6.4 * HW * 2 / Rg.img.width, rx = N * HW - Rg.img.width * sc / 2, ry = BT_RUG * 2 * HH - Rg.img.height * sc / 2; fg.drawImage(Rg.img, rx - gx, ry - gy, Rg.img.width * sc, Rg.img.height * sc); }
  const toC = p => { const [sx, sy] = S(...p); return [sx - bx0, sy - by0]; };
  // under the plates: a dark broken bed, deeper toward the middle; a pit where the blow landed
  const bed = document.createElement('canvas'); bed.width = W; bed.height = H; const bg = bed.getContext('2d');
  const [ox, oy] = toC([0, 0]);
  for (const c of cells) { bg.beginPath(); c.poly.forEach((p, k) => { const [px, py] = toC(p); k ? bg.lineTo(px, py) : bg.moveTo(px, py); }); bg.closePath(); const f = c.i / (nRing - 1); bg.fillStyle = `rgb(${18 + f * 18},${13 + f * 13},${10 + f * 10})`; bg.fill(); }
  if (!fan) { const pr = Math.max(rr[0], R0 * .12) * HW * 1.45, gr = bg.createRadialGradient(ox, oy, 0, ox, oy, pr); gr.addColorStop(0, 'rgba(6,3,2,.95)'); gr.addColorStop(.7, 'rgba(24,18,14,.85)'); gr.addColorStop(1, 'rgba(40,32,26,0)');
    bg.save(); bg.translate(ox, oy); bg.scale(1, .5); bg.translate(-ox, -oy); bg.fillStyle = gr; bg.beginPath(); bg.arc(ox, oy, pr, 0, 6.283); bg.fill(); bg.restore();
    const R2 = mulberry32((x * 997 + y * 131) | 0); for (let k = 0; k < 60; k++) { const a = R2() * 6.283, d = R2() * pr * .9, px = ox + Math.cos(a) * d, py = oy + Math.sin(a) * d * .5, s = 1 + R2() * 3.5; bg.fillStyle = `rgba(${90 + R2() * 50},${78 + R2() * 40},${66 + R2() * 30},.9)`; bg.fillRect(px - s / 2, py - s / 2, s, s * .7); } }
  // hairline cracks running on past the broken area
  bg.lineCap = 'round';
  for (let j = 0; j < nRay; j++) { let [px, py] = V[nRing - 1][j]; let a = rays[j].a + rays[j].bend; const L = R0 * (.35 + rnd() * .5); bg.beginPath(); bg.moveTo(...toC([px, py]));
    for (let s = 0; s < L; s += .25) { a += (rnd() - .5) * .6; px += Math.cos(a) * .25; py += Math.sin(a) * .25; bg.lineTo(...toC([px, py])); }
    bg.strokeStyle = 'rgba(12,8,6,.8)'; bg.lineWidth = 1.4; bg.stroke(); bg.strokeStyle = 'rgba(200,185,165,.12)'; bg.lineWidth = 1; bg.save(); bg.translate(0, 1); bg.stroke(); bg.restore(); }
  // heat in the seams: every shared edge glows (strongest near the blow)
  const glow = document.createElement('canvas'); glow.width = W; glow.height = H; const gg = glow.getContext('2d'); gg.lineCap = 'round'; gg.lineJoin = 'round';
  for (const e of Object.values(E)) { const mid = e.pts[Math.floor(e.pts.length / 2)], f = Math.min(1, Math.hypot(...mid) / R0); gg.beginPath(); e.pts.forEach((p, k) => { const [px, py] = toC(p); k ? gg.lineTo(px, py) : gg.moveTo(px, py); });
    gg.shadowColor = 'rgba(255,80,20,1)'; gg.shadowBlur = 8; gg.strokeStyle = `rgba(255,${90 + (1 - f) * 90},30,${.9 - f * .55})`; gg.lineWidth = 3 - f * 1.6; gg.stroke(); gg.shadowBlur = 0; gg.strokeStyle = `rgba(255,235,190,${.7 - f * .6})`; gg.lineWidth = 1; gg.stroke(); }
  // the plates: each a piece of the real floor, pulled in a little so the seams open
  const frags = cells.map(c => { const pts = c.poly.map(toC), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, f = c.i / Math.max(1, nRing - 2);
    const gap = (fan ? 1.6 : 2.2) + (1 - f) * (fan ? 2.4 : 3.2), ins = pts.map(([px, py]) => { const dx = px - cx, dy = py - cy, l = Math.hypot(dx, dy) || 1; return [px - dx / l * gap, py - dy / l * gap * .7]; });
    const sink = !fan && c.i === 0, up = (o.lift || 10) * (sink ? -.6 : (fan ? 1 - f * .55 : (c.i === 1 ? 1 : .45))) * (.6 + rnd() * .7);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [px, py] of ins) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
    x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const pw = Math.max(1, Math.ceil(x1) + 1 - x0), ph = Math.max(1, Math.ceil(y1) + 1 - y0), img = document.createElement('canvas'); img.width = pw; img.height = ph;
    const ig = img.getContext('2d'); ig.beginPath(); ins.forEach(([px, py], k) => k ? ig.lineTo(px - x0, py - y0) : ig.moveTo(px - x0, py - y0)); ig.closePath(); ig.clip(); ig.drawImage(floor, -x0, -y0);
    const dir = Math.atan2(cy - oy, cx - ox); return { pts: ins, img, ix: x0, iy: y0, cx, cy, up, rot: (rnd() - .5) * (sink ? .16 : .1), push: (sink ? -1 : 1) * (1.5 + rnd() * 2.5), dir, delay: (o.ringDelay || 0) * c.i + rnd() * .03, res: sink ? .9 : .32 + rnd() * .2 }; }).sort((a, b) => a.cy - b.cy);
  BTX.d.push({ k: 'frac', x, y, bx0, by0, W, H, floor, bed, glow, frags, t: 0, dur: o.dur || 7, heat: o.heat ?? .8, hgt });
}
function btxDrawFrac(c, d) {
  const sx = isoX(d.x, d.y) + d.bx0, sy = isoY(d.x, d.y) + d.by0, fade = Math.min(1, (d.dur - d.t) / 1.6), A0 = c.globalAlpha;
  c.save(); c.globalAlpha = A0 * fade; c.drawImage(d.bed, sx, sy);
  const heat = d.heat * Math.max(0, 1 - d.t / (d.dur * .55)) * (.85 + .15 * Math.sin(d.t * 17));
  if (heat > .02) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A0 * fade * heat; c.drawImage(d.glow, sx, sy); c.restore(); }
  for (const f of d.frags) {
    const u = d.t - f.delay; if (u < 0) { c.drawImage(f.img, sx + f.ix, sy + f.iy); continue; }
    const k = u < .1 ? u / .1 : f.res + (1 - f.res) * Math.exp(-(u - .1) * 7), h = f.up * k, px = Math.cos(f.dir) * f.push * Math.min(1, u / .1), py = Math.sin(f.dir) * f.push * .5 * Math.min(1, u / .1);
    // the plate's broken side, showing under its edge when it rises
    if (h > .5) { c.beginPath(); f.pts.forEach(([qx, qy], n) => n ? c.lineTo(sx + qx + px, sy + qy + py) : c.moveTo(sx + qx + px, sy + qy + py)); c.closePath(); c.fillStyle = '#2a221c'; c.fill(); }
    c.save(); c.translate(sx + f.cx + px, sy + f.cy + py - h); c.rotate(f.rot * k); c.translate(-(sx + f.cx), -(sy + f.cy));
    c.beginPath(); f.pts.forEach(([qx, qy], n) => n ? c.lineTo(sx + qx, sy + qy) : c.moveTo(sx + qx, sy + qy)); c.closePath();
    c.drawImage(f.img, sx + f.ix, sy + f.iy); if (h < -.5) { c.fillStyle = `rgba(0,0,0,${Math.min(.45, -h / 20)})`; c.fill(); } else if (h > .5) { c.fillStyle = `rgba(255,245,230,${Math.min(.12, h / 80)})`; c.fill(); }
    c.strokeStyle = 'rgba(240,225,205,.22)'; c.lineWidth = 1; c.stroke(); c.restore();
  }
  c.restore();
}
{ const g0 = btxGround; btxGround = function (c) { for (const d of BTX.d) if (d.k === 'frac') btxDrawFrac(c, d); g0(c); }; }

// a blade of force: a flat half-moon skimming over the floor, crosswise to its path, horns trailing.
// It has body: a dim underside and a bright top a little above it, joined by a white-hot leading edge;
// inside, streaks of fire stream backward through it; it thins and dissolves toward its trailing side.
function btxFireTex() {
  if (BTX.fire) return BTX.fire; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), R = mulberry32(77);
  for (let i = 0; i < 220; i++) { const x = R() * 256, y = R() * 128, w = 20 + R() * 70, h = 2 + R() * 7, t = R(), col = t < .15 ? '255,250,225' : t < .45 ? '255,190,90' : t < .8 ? '255,80,30' : '150,15,8';
    for (const ox of [-256, 0, 256]) { const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, w / 2); gr.addColorStop(0, `rgba(${col},${.22 + R() * .2})`); gr.addColorStop(1, `rgba(${col},0)`); g.save(); g.translate(x + ox, y); g.scale(1, h / w); g.translate(-(x + ox), -y); g.fillStyle = gr; g.fillRect(x + ox - w / 2, y - w / 2, w, w); g.restore(); } }
  return BTX.fire = c;
}
function btxDrawWave(c, w, T) {
  const a = Math.min(1, w.t / .05, (w.life - w.t) * 3.5), grow = w.t > w.life - .28 ? 1 + (w.t - (w.life - .28)) * 1.4 : 1;
  const OW = 300, OH = 190, CX = 150, CY = 120; let off = w.off; if (!off) { off = w.off = document.createElement('canvas'); off.width = OW; off.height = OH; }
  const g = off.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, OW, OH);
  const f = [w.dx, w.dy], sd = [-w.dy, w.dx], L = 1.12 * grow, B = .58 * grow, Z = 26;
  const pt = (u, bul, z) => { const wx = f[0] * bul * (1 - u * u) + sd[0] * u * L - f[0] * Math.abs(u) * .15, wy = f[1] * bul * (1 - u * u) + sd[1] * u * L - f[1] * Math.abs(u) * .15; return [CX + (wx - wy) * HW, CY + (wx + wy) * HH - z]; };
  const crescent = z => { g.beginPath(); for (let k = 0; k <= 24; k++) { const u = -1 + 2 * k / 24; const p = pt(u, B, z); k ? g.lineTo(...p) : g.moveTo(...p); } for (let k = 24; k >= 0; k--) { const u = -1 + 2 * k / 24; g.lineTo(...pt(u, B * .12, z)); } g.closePath(); };
  // underside and top sheet
  crescent(Z - 10); g.fillStyle = 'rgba(110,10,4,.55)'; g.fill();
  crescent(Z); g.fillStyle = 'rgba(255,70,25,.5)'; g.fill();
  // fire streaming backward through the body
  const sa = Math.atan2((f[0] + f[1]) * HH, (f[0] - f[1]) * HW), F = btxFireTex(), scroll = (w.t * 520) % 256;
  g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(CX, CY - Z); g.rotate(sa); g.scale(1, .6);
  g.drawImage(F, -scroll - 128, -64); g.drawImage(F, -scroll + 128, -64); g.globalAlpha = .7; g.drawImage(F, -((scroll * 1.6) % 256) - 128, -40, 256, 80); g.drawImage(F, -((scroll * 1.6) % 256) + 128, -40, 256, 80); g.restore();
  // the leading face: a curtain between top and underside along the outer arc, white-hot at the top
  g.beginPath(); for (let k = 0; k <= 24; k++) { const u = -1 + 2 * k / 24; g[k ? 'lineTo' : 'moveTo'](...pt(u, B, Z)); } for (let k = 24; k >= 0; k--) { const u = -1 + 2 * k / 24; g.lineTo(...pt(u, B, Z - 10)); } g.closePath();
  const [tx0, ty0] = pt(0, B, Z), cg = g.createLinearGradient(tx0, ty0, tx0, ty0 + 12); cg.addColorStop(0, 'rgba(255,248,230,.95)'); cg.addColorStop(.4, 'rgba(255,150,70,.7)'); cg.addColorStop(1, 'rgba(160,20,8,.2)'); g.fillStyle = cg; g.fill();
  // dissolve toward the back: keep the leading side, fade the trailing side
  const [bx, by] = pt(0, B * .12, Z), mg = g.createLinearGradient(tx0, ty0, bx + (bx - tx0) * .6, by + (by - ty0) * .6); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(.55, 'rgba(0,0,0,.75)'); mg.addColorStop(1, 'rgba(0,0,0,.05)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = mg; g.fillRect(0, 0, OW, OH); g.globalCompositeOperation = 'source-over';
  // the razor edge itself
  g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k <= 24; k++) { const u = -1 + 2 * k / 24; g[k ? 'lineTo' : 'moveTo'](...pt(u, B, Z)); }
  g.strokeStyle = 'rgba(255,200,120,.75)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(255,255,245,1)'; g.lineWidth = 1.2; g.stroke();
  // onto the scene: a smear of the last positions, a soft bloom, then the blade
  c.save(); c.globalCompositeOperation = 'lighter';
  // 잔상은 4장 → 2장으로 (알파를 합쳐 같은 밝기)
  { const tr = w.trail || []; [[1, .2], [3, .1]].forEach(([n, al]) => { const q = tr[n]; if (!q) return; c.globalAlpha = a * al; c.drawImage(off, isoX(q[0], q[1]) - CX, isoY(q[0], q[1]) - CY); }); }
  c.globalAlpha = a * .22; c.drawImage(off, isoX(w.x, w.y) - CX * 1.12, isoY(w.x, w.y) - CY * 1.12, OW * 1.12, OH * 1.12);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = a * .95; c.drawImage(off, isoX(w.x, w.y) - CX, isoY(w.x, w.y) - CY); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .45 * a; c.drawImage(T.red, isoX(w.x, w.y) - 60, isoY(w.x, w.y) - 18, 120, 36);
  c.restore();
}
// the swath a blade of force leaves skimming over the floor: a soft scorch, darker down the middle, with glowing grit that cools
{ const g1 = btxGround; btxGround = function (c) {
    for (const d of BTX.d) { if (d.k !== 'groove' || d.pts.length < 2) continue; const fade = Math.min(1, (d.dur - d.t) / 1.5), heat = Math.max(0, 1 - d.t / 2.4);
      const line = () => { c.beginPath(); d.pts.forEach(([x, y], k) => k ? c.lineTo(isoX(x, y), isoY(x, y)) : c.moveTo(isoX(x, y), isoY(x, y))); };
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      line(); c.strokeStyle = `rgba(30,18,12,${.18 * fade})`; c.lineWidth = 46; c.stroke();
      line(); c.strokeStyle = `rgba(22,12,8,${.28 * fade})`; c.lineWidth = 24; c.stroke();
      line(); c.strokeStyle = `rgba(12,6,4,${.35 * fade})`; c.lineWidth = 8; c.stroke();
      if (heat > .02) { c.globalCompositeOperation = 'lighter'; line(); c.strokeStyle = `rgba(255,70,20,${.18 * heat * fade})`; c.lineWidth = 18; c.stroke();
        const R2 = mulberry32(d.seed || (d.seed = 1 + Math.floor(rnd() * 1e6))); for (let i = 1; i < d.pts.length; i++) for (let k = 0; k < 3; k++) { const [x0, y0] = d.pts[i], ox = (R2() - .5) * 1.2, oy = (R2() - .5) * 1.2, fl = .6 + .4 * Math.sin(d.t * 9 + i * 3 + k);
          c.fillStyle = `rgba(255,${120 + R2() * 100},60,${.8 * heat * fade * fl})`; const s2 = 1 + R2() * 1.6; c.fillRect(isoX(x0 + ox, y0 + oy) - s2 / 2, isoY(x0 + ox, y0 + oy) - s2 / 2, s2, s2); } }
      c.restore(); }
    g1(c); }; }

/* ===== 화면 가운데 알림 없애기 (2026-12-12): 모바일에서 시야를 가리던 가운데 안내·아이템 획득 알림은 띄우지 않고 대화창 기록에만 남김 ===== */
toast = function (msg, cls) { if (typeof msg === 'string' && (() => { try { return BUILD === 'mobile'; } catch (_) { return false; } })()) msg = msg.replace(/\s?\((?:[A-Z]|Shift|Tab|Space|Esc|Alt)\)/g, ''); logMsg(msg, cls === 'gold' ? 'gold' : 'sys');
  // 확인·경고 문구(한 번 더 누르기, 가득 참, 부족 등)는 놓치지 않게 화면 아래쪽 작은 띠로 잠깐 보여 줌 (가운데는 비워 둠)
  if (typeof msg === 'string' && /한 번 더|가득|부족|없습니다|없어요|할 수 없|못 |필요해요|필요합니다|쿨|잠겨/.test(msg)) { let el = document.getElementById('toastPill'); if (!el) { el = document.createElement('div'); el.id = 'toastPill'; document.body.appendChild(el); }
    el.textContent = msg.replace(/<[^>]+>/g, ''); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1700); } };

/* ===== 이동기 회피를 모든 지역(챕터 1~7)으로 (2026-12-12): 이동기를 쓰는 동안에는 보스의 공격 전부와
   몬스터 기술(투사체·바닥 장판·충격파·정예 에픽 몬스터의 기술)을 받지 않음. 일반 몬스터의 평타는 그대로 맞음 ===== */
{ const hp0 = hurtPlayer; hurtPlayer = function (amt, src) {
    if (P && P.alive && btEvade() && (!src || (src.def && src.def.boss) || src.ep || src.bt)) { if ((P.btDodgeSaid || 0) < time) { P.btDodgeSaid = time + .4; floater(P.x, P.y, '회피', '#bfe6ff', 14, 64); } return; }
    return hp0.apply(this, arguments); }; }

/* ---------- 2026-12-19 알현실 분위기: 높은 창에서 비스듬히 내려오는 빛줄기, 바닥에 깔린 붉은 연기, 떠오르는 불티 ---------- */
const BT_SHAFT = [[2, 11], [2, 19], [2, 27], [11, 2], [19, 2], [27, 2]];
{ const g0 = btGround; btGround = function (c) { g0.apply(this, arguments); if (zoneId !== 'c1throne') return;
    try { const t = time; c.save(); c.globalCompositeOperation = 'lighter';
      for (const [wx, wy] of BT_SHAFT) { const fx = wx < 3 ? wx + 7 : wy * 1 + 0, fy = wy < 3 ? wy + 7 : wy; const px = wx < 3 ? wx + 7.5 : wx + 1.5, py = wy < 3 ? wy + 7.5 : wy + 1.5, X = isoX(px, py), Y = isoY(px, py), fl = .8 + .2 * Math.sin(t * .7 + wx + wy);
        const g = c.createRadialGradient(X, Y, 4, X, Y, 90); g.addColorStop(0, `rgba(255,205,150,${.16 * fl})`); g.addColorStop(1, 'rgba(255,205,150,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 90, 40, 0, 0, TAU); c.fill(); }
      c.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 9; k++) { const ph = (t * .02 + k / 9) % 1, x = 8 + ((k * 11.7) % 24) + ph * 3, y = 10 + ((k * 7.3) % 22) - ph * 2, X = isoX(x, y), Y = isoY(x, y), a = Math.sin(ph * Math.PI) * .14;
        const g = c.createRadialGradient(X, Y, 10, X, Y, 170); g.addColorStop(0, `rgba(90,20,18,${a})`); g.addColorStop(1, 'rgba(90,20,18,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, 170, 70, 0, 0, TAU); c.fill(); }
      c.restore(); } catch (_) { } }; }
{ const t0 = window.btTop; window.btTop = c => { if (t0) t0(c); if (zoneId !== 'c1throne') return;
    try { const t = time; c.save(); c.globalCompositeOperation = 'lighter';
      for (const [wx, wy] of BT_SHAFT) { const top = [isoX(wx + .3, wy + .3), isoY(wx + .3, wy + .3) - 300], px = wx < 3 ? wx + 7.5 : wx + 1.5, py = wy < 3 ? wy + 7.5 : wy + 1.5, bx = isoX(px, py), by = isoY(px, py), fl = .8 + .2 * Math.sin(t * .7 + wx + wy);
        const g = c.createLinearGradient(top[0], top[1], bx, by); g.addColorStop(0, `rgba(255,210,160,${.13 * fl})`); g.addColorStop(.75, `rgba(255,190,140,${.05 * fl})`); g.addColorStop(1, 'rgba(255,190,140,0)'); c.fillStyle = g;
        c.beginPath(); c.moveTo(top[0] - 16, top[1]); c.lineTo(top[0] + 16, top[1]); c.lineTo(bx + 70, by); c.lineTo(bx - 70, by); c.closePath(); c.fill(); }
      for (let k = 0; k < 46; k++) { const life = ((t * (.09 + (k % 5) * .02) + k * .137) % 1), x = 6 + ((k * 13.37) % 28) + Math.sin(t * .8 + k) * .6, y = 6 + ((k * 7.91) % 28), z = life * 230, X = isoX(x, y), Y = isoY(x, y) - z, a = Math.sin(life * Math.PI) * (.35 + (k % 3) * .15);
        c.fillStyle = k % 4 ? `rgba(255,${120 + (k % 7) * 15},50,${a})` : `rgba(230,220,210,${a * .6})`; c.fillRect(X, Y, k % 4 ? 2 : 1.5, k % 4 ? 2 : 1.5); }
      c.restore(); } catch (_) { } }; }
