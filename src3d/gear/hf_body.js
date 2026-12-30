/* ===== 7장 서막 · 불타는 하울 (2026-12-21)
   6장이 끝나면 오르나가 북쪽 하늘에 멈춘 별을 보고 오라고 한다. 가디언이 북쪽 언덕에 오른 사이 회색 망토와 어둠의 소환체들이
   하울을 덮친다. 도망쳐 온 오스의 말을 듣고 돌아오면 마을이 불타고 있다: 소환체를 물리치고, 갇힌 하나·미로·세린을 구하고,
   부서진 제단 아래 쓰러진 오르나를 만난다. 여섯 보석은 모두 사라졌다. 그 뒤 하울은 폐허로 남고, 이야기가 모두 끝나면
   haulRestore()로 원래대로 돌아온다.
   상태: 0 평소 · 1 불타는 중(25단계 4번째 일부터 제단까지) · 2 폐허(26단계부터) */
const HF = { RUN: { x: 64, y: 9 }, KILL_N: 10, END_STAGE: 99, fires: [], vis: [], smokeT: 0, spawnT: 0, ch: {} };
function hfSt() {
  if (!P || !Q || Q.haulRest || Q.stage >= HF.END_STAGE) return 0;
  if (Q.stage === 25) return Q.sq && Q.sq.s === 25 && Q.sq.i >= 3 ? 1 : 0;
  return Q.stage >= 26 ? 2 : 0;
}
const hfVs = () => zoneId === 'c7town' ? (typeof c7Burned === 'function' && c7Burned() ? 2 : 0) : zoneId === 'c1town' ? hfSt() : 0;   // 지금 화면에 보일 불탄 정도 (2026-12-25 길갈도 같은 그림을 쓴다)
const hfOn = () => hfVs() > 0;
// 이야기가 모두 끝나면 부른다: 하울이 원래 모습으로 돌아온다
function haulRestore() { if (!Q) return; Q.haulRest = 1; persist(); if (zoneId === 'c1town') travel('c1town', { x: P.x, y: P.y }); }
// 지금 서 있는 자리를 그대로 두고 하울을 다시 짓는다 (불이 붙을 때 · 불이 꺼질 때)
function hfRebuild() { if (zoneId !== 'c1town') return; const x = P.x, y = P.y; travel('c1town', { x, y }); }

/* ---------- 어둠의 소환체 ---------- */
(function () {
  const mk = (id, base, o) => { if (!MT[base]) return; MT[id] = Object.assign({}, MT[base], o); delete MT[id].sb; };
  mk('hfsum', 'c6shade', { name: '어둠의 소환체', tint: '#0a0510', tintA: .84, shade: 0 });
  mk('hfhound', 'c6hound', { name: '어둠의 소환 사냥개', tint: '#0a0510', tintA: .84, shade: 0 });
})();

/* ---------- 이야기 ---------- */
NPC_NAME.hfrun = '도망쳐 온 나무꾼 오스'; NPC_NAME.hforna = '길잡이 오르나';
setTimeout(() => {
  STORY[25] = [
    { t: 'talk', npc: 'orna', title: '길잡이 오르나와 이야기하기', hint: '하울 마을 광장 동쪽',
      d: `<p>엘리후가 본 그 별 말일세. 동쪽으로 흐르던 별 하나가 하울 북쪽 하늘에서 멈췄다는구먼. 밤새 떨지도 않고 그 자리에 떠 있다네.</p><p>여섯 보석은 제단에 맡겨 두고 가게. 엘의 제단만큼 든든한 곳은 없으니. 가디언, 북쪽 언덕에 올라 그 별이 무엇을 가리키는지 보고 오게.</p>` },
    { t: 'go', zone: 'c1town', x: HF.RUN.x, y: HF.RUN.y, r: 1.8, title: '흘러간 별을 쫓아 하울 북쪽 언덕으로', hint: '하울 마을 북쪽 길 끝 언덕 · 빛기둥' },
    { t: 'talk', npc: 'hfrun', zone: 'c1town', title: '도망쳐 온 사람의 이야기 듣기', hint: '하울 북쪽 언덕',
      d: `<p>(마을 쪽에서 한 사람이 비틀거리며 달려와 당신 앞에 쓰러진다. 나무꾼 오스다. 얼굴이 그을음투성이다.)</p><p>헉, 헉… 가디언! 큰일 났네, 마을이 불타고 있어! 어둠 속에서 괴물들이 쏟아져 나왔네. 집이란 집에 다 불이 붙었어. 그 난리 통에 회색 망토를 쓴 자가 제단 쪽으로 걸어가더군. 서두르지도 않고 말일세.</p><p>오르나가, 오르나가 아직 제단에 있네! 나는 됐으니 어서 가 보게!</p>`,
      done: () => { flash(.35, '255,120,40'); shake(8); sfx('boom'); toast('하울 마을이 불타고 있습니다! 마을로 돌아가세요', 'red'); persist(); hfRebuild(); } },
    { t: 'kill', zone: 'c1town', n: HF.KILL_N, title: '불타는 하울에서 어둠의 소환체 물리치기', hint: '하울 마을 안 · 불길 속' },
    { t: 'talk', npc: 'hana', zone: 'c1town', title: '대장간에 갇힌 대장장이 하나 구하기', hint: '하울 광장 북서쪽 대장간 · 불길 속',
      d: `<p>(대장간 지붕이 불길에 휩싸여 있다. 무너진 들보 아래에서 하나가 망치를 쥔 채 버티고 있다.)</p><p>가디언! 와 줬구나…! 들보가 다리를 눌러서 꼼짝도 못 했어.</p><p>저 괴물들, 회색 망토를 쓴 자가 불러낸 거야. 그자가 손짓할 때마다 어둠에서 기어 나왔어. 난 괜찮으니 미로부터! 상점 쪽에 갇혀 있어!</p>` },
    { t: 'talk', npc: 'miro', zone: 'c1town', title: '상점에 갇힌 행상인 미로 구하기', hint: '하울 광장 북동쪽 상점 · 불길 속',
      d: `<p>(무너진 진열대 뒤에서 미로가 연기에 콜록거리며 기어 나온다.)</p><p>쿨럭… 살았다, 살았어! 물건이야 다시 모으면 되지만 목숨은 아니잖아.</p><p>세린이 아래 우물가에서 다친 사람들을 붙들고 안 나오고 있어. 제발 그쪽으로 가 줘!</p>` },
    { t: 'talk', npc: 'serin', zone: 'c1town', title: '입구 광장의 약초꾼 세린 구하기', hint: '하울 남쪽 입구 광장 · 우물가',
      d: `<p>(세린이 우물가에서 다친 아이를 업고 있다.)</p><p>가디언님! 다친 사람들은 다 밖으로 옮겼어요. 그런데… 오르나 할머니가 안 보여요. 마지막으로 본 게 제단 쪽이었어요.</p><p>제단에서 이상한 빛이 번쩍였어요. 보랏빛도, 금빛도 아닌… 잿빛 같은 회색 빛이요.</p>` },
    { t: 'kill', zone: 'c1town', n: 1, only: 'torchm', title: '제단 길을 막은 군단의 횃불잡이 쓰러뜨리기', hint: '하울 마을 한가운데 · 부서진 제단 남쪽 길' },   // 2026-12-24 새 보스 (c7b_body.js)
    { t: 'talk', npc: 'hforna', zone: 'c1town', title: '엘의 제단으로 달려가기', hint: '하울 마을 한가운데 · 부서진 제단',
      d: `<p>(엘의 제단이 무너져 내려 부서진 돌더미가 되어 있다. 회색 망토는 이미 어디에도 없다. 보석이 놓여 있던 자리는 텅 비었고, 부서진 제단 위에 회색 깃털 하나만 남아 있다.)</p><p>(제단 아래, 오르나 할머니가 쓰러져 있다.)</p><p><b>오르나</b>: "가디언… 왔구먼. 미안하네. 지키겠다고 해 놓고는…"</p><p><b>오르나</b>: "그자가 제단에 손을 대자 보석들이 전부 그 손으로 날아갔단다. 그리고 웃으며 말하더구나. '그릇이 한곳에 모이기를 기다렸다'고…"</p><p><b>오르나</b>: "그자가 사라진 쪽으로 어둠이 길게 끌려 있었네. 그 흔적을 쫓게. 나는 괜찮아. …엘께서 아직 자네를 보내 주셨으니."</p>`,
      done: () => hfSteal() }
  ];
  STORY[26] = [{ t: 'wait', title: '회색 망토의 흔적을 쫓아 7장의 땅으로', hint: '7장 준비 중 · 하울의 오르나가 기다린다' }];
}, 140);
// 여섯 보석을 모두 빼앗긴다 (돌려받을 때를 위해 무엇이 있었는지는 남겨 둔다)
function hfSteal() {
  Q.hfStolen = { stones: (Q.stones || []).slice(), pure: (Q.pure || []).slice(), sock: (Q.sock || []).slice() };
  Q.stones = []; Q.pure = []; Q.sock = [];
  Q.stage = 26; Q.sq = { s: 26, i: 0, c: 0 }; $('quest').dataset.sig = ''; persist();
  try { recalc(); } catch (_) { }
  flash(.4, '120,120,130'); sfx('boom');
  later(.6, () => { toast('여섯 보석을 모두 빼앗겼습니다', 'red'); later(1.6, () => toast('제7장 · 회색 망토의 흔적을 쫓아서', 'gold')); });
  later(1.2, () => { try { hfRebuild(); } catch (_) { } });
}
// 예전 7장(생명나무 성소)을 걷던 저장은 새 7장의 처음으로 돌아온다
{ const m0 = storyMigrate; storyMigrate = function () { const r = m0.apply(this, arguments);
    try { if (Q && !Q.hf7) { if (Q.stage >= 25 && Q.stage < 99) { const drop = a => (a || []).filter(x => x !== 'amethyst'); Q.stones = drop(Q.stones); Q.pure = drop(Q.pure); Q.sock = drop(Q.sock); Q.stage = 25; Q.sq = { s: 25, i: 0, c: 0 }; } Q.hf7 = 1; } } catch (_) { }
    return r; }; }
// 폐허가 된 하울에서 오르나와 이야기하기
{ const ot0 = ornaTalk; ornaTalk = function () {
    if (Q && Q.stage >= 26 && hfSt() === 2) { DLG_MODE = 'npc';
      showDialog('길잡이 오르나', '무너진 하울 · 엘의 길잡이', `<p>(오르나가 부서진 제단 곁에 앉아 있다. 이마에 붕대를 감았다.)</p><p>마을은 다시 세우면 되네. 사람들이 살아 있으니까. …보석은 다르지. 그자가 그 보석으로 무엇을 하려는지 알아내야 하네.</p><p>길갈에서 있었던 일은 들었네. 이제 어둠의 성채만 남았구먼. 길이 열리면 가게, 가디언. 혼자는 말고.</p><p class="res">8장은 준비 중입니다.</p>`,
        [{ label: '닫기', fn: closeDialog }]); return; }
    return ot0.apply(this, arguments); }; }

/* ---------- 사람들: 불타는 동안은 갇힌 사람들과 쓰러진 오르나만, 폐허가 된 뒤에는 다시 모두 ---------- */
const HF_RUIN_LINES = {
  serin: '<p>다친 사람이 많지만 다들 살아 있어요. 약초는 다 타 버렸어요. 그래도 손은 남았잖아요.</p>',
  pona: '<p>불이 났을 때 짐승들 우리 문을 다 열어 줬어요. 몇 마리는 돌아왔어요. 돌아온 애들 보니까 눈물이 나요.</p>',
  hana: null, miro: null
};
setTimeout(function hfNpcs() {
  const d = Object.getOwnPropertyDescriptor(ZONES.c1town, 'npcs'); if (!d || !d.get) return setTimeout(hfNpcs, 200);
  const g = d.get;
  const run = { id: 'hfrun', name: NPC_NAME.hfrun, spr: 'npc_os', x: HF.RUN.x + .9, y: HF.RUN.y + .7, reach: 1.7, fx: -1, lines: () => '<p>하울로… 어서요!</p>' };
  const orna = { id: 'hforna', name: '길잡이 오르나', spr: 'npc_orna', lie: 1, x: 65.2, y: 68.2, reach: 1.9, fx: -1, lines: () => '<p>(오르나가 쓰러져 있다.)</p>' };
  Object.defineProperty(ZONES.c1town, 'npcs', { configurable: true, get: () => {
    const L = g(), st = hfSt(), i = Q && Q.sq && Q.sq.s === 25 ? Q.sq.i : -1;
    for (const n of L) if (n.id in HF_RUIN_LINES && HF_RUIN_LINES[n.id]) { if (!n._hfl) n._hfl = n.lines || 0; n.lines = st === 2 ? () => HF_RUIN_LINES[n.id] : n._hfl || undefined; }
    if (st === 1) { const out = []; for (const n of L) { if ((n.id === 'hana' && i <= 4) || (n.id === 'miro' && i <= 5) || (n.id === 'serin' && i <= 6)) out.push(n); } if (Q.stage === 25) out.push(orna); return out; }
    if (Q && Q.stage === 25 && i === 2) return L.concat([run]);
    return L; } });
}, 60);
// 쓰러진 오르나: 누운 모습
{ const dn = drawNpc; drawNpc = function (c, n) {
    if (!n || !n.lie) return dn.apply(this, arguments);
    const x = isoX(n.x, n.y), y = isoY(n.x, n.y); shadow(c, x - 10, y, 22);
    if (n.spr && !a8Ready(n.spr) && a8Has(n.spr)) a8Want(n.spr + '_');
    c.save(); c.translate(x, y); c.rotate(-1.38); c.translate(-x, -y + 4); drawA8(c, n.spr, 'idle', 0, x, y + 2, -1, .5, {}); c.restore();
    signPlate(c, n.name, x - 14, y - 46); }; }

/* ---------- 마을 모습: 불탄 집 · 그을린 땅 · 부서진 제단 · 불길 ---------- */
const HF_BLD = /^(bld_|h3_|tw_|prop_inn|prop_stall|prop_haystack|prop_cart|prop_crops|prop_fence|prop_orepile|prop_shrine|tower)/;
{ const g0 = ZONES.c1town.gen; ZONES.c1town.gen = function () { const r = g0.apply(this, arguments); try { hfPost(); } catch (e) { console.warn('hfPost', e); } return r; }; }
function hfPost() {
  HF.fires.length = 0; const st = hfVs(); if (!st) return;
  const R = mulberry32(7171), C = 64;
  // 그을린 땅: 집 둘레와 광장 곳곳 (길돌은 그대로)
  const scorch = (x, y, r) => { for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { if (xx < 1 || yy < 1 || xx > N - 2 || yy > N - 2) continue; const j = yy * N + xx; if ((tile[j] === 0 || tile[j] === 9) && dxy(xx + .5, yy + .5, x, y) < r * (.75 + R() * .4)) tile[j] = 10; } };
  for (const o of statics) { if (o.k !== 'prop' || !o.spr || !HF_BLD.test(o.spr)) continue;
    if (o.spr === 'h3_altar') { o.spr = 'h3_altar_broken'; o.hcharNo = 1; continue; }   // 새 하울: 부서진 제단 그림이 따로 있다
    if (o.h3house && R() < .42) { o.spr = 'h3_house_ruin_b'; } else if (o.twhouse && R() < .5) { o.spr = R() < .5 ? 'prop4_burntA' : 'prop4_burntA_b'; o.sc = 1.35; }
    o.hchar = 1; if (o.spr === 'tower') { o.hbroken = 1; continue; }
    if (/^bld_|h3_|tw_|prop_inn/.test(o.spr)) scorch(o.x + o.w / 2, o.y + o.d / 2, Math.max(o.w, o.d) * .5 + 1.6); }
  for (let k = 0; k < 26; k++) { const a = R() * TAU, d = 5 + R() * 24; scorch(C + Math.cos(a) * d, C + Math.sin(a) * d, .8 + R() * 1.6); }
  scorch(C, C, 3.2);
  // 불길: 지붕마다 둘셋, 집 앞 땅에 하나, 길에 흩어진 잔불 (폐허가 된 뒤에는 연기 나는 잔불만)
  const add = (x, y, s, z, a, b, u, v) => { const o = { k: 'prop', hfire: 1, x, y, w: .2, d: .2, s, z, a: a ?? 1, ph: R(), fl: R() < .5 ? -1 : 1, b, u, v }; statics.push(o); HF.fires.push(o); };
  // 지붕 불길은 집 그림에 붙인다 (u: 그림 가운데에서 가로 몫, v: 바닥에서 높이 몫) — 집 바로 앞 깊이로 그려 지붕 위에 얹힌다
  for (const o of statics.slice()) { if (!o.hchar || o.hbroken || !/^bld_|h3_|tw_|prop_inn/.test(o.spr)) continue; const fx = o.x + o.w + .15, fy = o.y + o.d + .15, big = o.w * o.d >= 12;
    if (st === 1) { const n = big ? 3 : 2; for (let k = 0; k < n; k++) add(fx, fy, (big ? 1.25 : 1.05) * (.8 + R() * .4), 70, 1, o, (k - (n - 1) / 2) * .22 + (R() - .5) * .08, .55 + R() * .22);
      add(o.x + o.w + .6, o.y + o.d * (.2 + R() * .6), .55 + R() * .3, 0, .95); }
    else if (R() < .55) add(fx, fy, .4 + R() * .15, 40, .75, o, (R() - .5) * .3, .45 + R() * .15); }
  for (const o of statics.slice()) if (o.hchar && !o.hbroken && /^prop_(stall|haystack|cart)/.test(o.spr) && (st === 1 || R() < .4)) add(o.x + .5, o.y + .5, st === 1 ? .7 + R() * .3 : .3, 6, st === 1 ? 1 : .7);
  if (st === 1) for (let k = 0, tries = 0; k < 18 && tries < 400; tries++) { const a = R() * TAU, d = 6 + R() * 24, x = C + Math.cos(a) * d, y = C + Math.sin(a) * d; if (!canStand(x, y, false)) continue; add(x, y, .38 + R() * .35, 0, .9); k++; }
  // 제단 둘레의 등불은 쓰러졌다
  for (const l of LAMPS) if (dxy(l.x, l.y, C, C) < (typeof H3 !== 'undefined' && H3.on ? 7.5 : 5)) l.on = () => false;
}
// 그을린 그림: 한 번만 만들어 둔다 (밝기·채도를 낮추고 위쪽에 그을음)
function hfChar(k) {
  const hit = HF.ch[k]; if (hit) return hit.img ? hit : null;
  const S = SPR[k], im = S && S.img; if (!im) return null; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h || im.complete === false) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  try { const D = g.getImageData(0, 0, w, h), p = D.data, R = mulberry32(w * 7 + h);
    const spots = []; for (let i = 0; i < 9; i++) spots.push([R() * w, R() * h * .8, (.06 + R() * .12) * w]);
    for (let y = 0; y < h; y++) { const top = 1 - y / h, soot = .34 + .3 * (1 - top);
      for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (!p[o + 3]) continue; const L = p[o] * .3 + p[o + 1] * .59 + p[o + 2] * .11;
        let v = (L * .7 + (p[o] + p[o + 1] + p[o + 2]) / 3 * .3) * soot; for (const [sx, sy, sr] of spots) { const d = Math.hypot(x - sx, (y - sy) * 1.4); if (d < sr) v *= .45 + .55 * d / sr; }
        p[o] = Math.min(255, v * 1.08 + 4); p[o + 1] = v * .9 + 2; p[o + 2] = v * .76; } }
    g.putImageData(D, 0, 0); } catch (_) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,10,8,.62)'; g.fillRect(0, 0, w, h); }
  return (HF.ch[k] = { img: cv });
}
// 부서진 제단: 아래 단만 남고, 첨탑은 꺾여 옆에 쓰러져 있다. 둘레에 돌 부스러기
function hfAltar(c, o) {
  const S = SPR[o.spr]; if (!S) return false; const ch = hfChar(o.spr), im = ch ? ch.img : S.img, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
  const [ax, ay] = P2(o.x + o.w, o.y + o.d, 0), by = ay + (o.oy ?? (o.w > 1 ? 10 : 6)), w = S.w, h = S.h, L = ax - w / 2, T = by - h, R = mulberry32(31);
  // 쓰러진 첨탑 (먼저 그려서 남은 단 뒤로 숨는 곳이 없게: 앞쪽 왼편 바닥에 눕힌다)
  c.save(); c.translate(ax - w * .2, by + 10); c.rotate(-1.33); c.globalAlpha = .98;
  c.drawImage(im, iw * .28, ih * .02, iw * .44, ih * .5, -w * .22, -h * .5, w * .44, h * .5); c.restore();
  // 남은 단: 높이 38% 위를 들쭉날쭉하게 잘라 낸다
  c.save(); c.beginPath(); const cut = by - h * .38; c.moveTo(L - 4, by + 4); c.lineTo(L - 4, cut + 18);
  for (let k = 0; k <= 14; k++) { const x = L + w * k / 14; c.lineTo(x, cut + (k % 2 ? -10 - R() * 26 : 6 + R() * 18) * (k > 4 && k < 10 ? 1.3 : .8)); }
  c.lineTo(L + w + 4, by + 4); c.closePath(); c.clip(); c.drawImage(im, L, T, w, h); c.restore();
  // 돌 부스러기: 제단 그림에서 떼어 낸 조각들
  for (let k = 0; k < 16; k++) { const sx = iw * (.3 + R() * .4), sy = ih * (.45 + R() * .25), s = iw * (.035 + R() * .05), a = R() * TAU, d = .35 + R() * .5;
    const px = ax + Math.cos(a) * w * d * .62, py = by - 14 + Math.sin(a) * w * d * .3; c.save(); c.translate(px, py); c.rotate(R() * TAU); c.drawImage(im, sx, sy, s, s, -s * w / iw / 2, -s * w / iw / 2, s * w / iw, s * w / iw); c.restore(); }
  return true;
}
{ const dp = drawProp; drawProp = function (c, o) {
    if (o && o.hfire) { if (!hfOn()) return; let X = isoX(o.x, o.y), Y = isoY(o.x, o.y) - o.z;
      if (o.b) { const B = o.b, S = SPR[B.spr]; if (!S) return; const [ax, ay] = P2(B.x + B.w, B.y + B.d, 0); X = ax + o.u * S.w * (B.flip ? -1 : 1); Y = ay + (B.oy ?? (B.w > 1 ? 10 : 6)) - o.v * S.h; o.z = isoY(o.x, o.y) - Y; } if (X < -120 || X > VW + 120 || Y < -160 || Y > VH + 200) return;
      sgFire(c, X, Y, o.s, o.a * (.9 + .1 * Math.sin(time * 9 + o.ph * 9)), o.ph, time, o.fl); HF.vis.push([X, Y - 22 * o.s, o.s, o.a]); return; }
    if (o && o.hchar && hfOn()) {
      if (o.hbroken) { if (hfAltar(c, o)) return; }
      const S = SPR[o.spr], ch = S && hfChar(o.spr);
      if (ch) { const im0 = S.img; S.img = ch.img; try { return dp.apply(this, arguments); } finally { S.img = im0; } } }
    return dp.apply(this, arguments); }; }

/* ---------- 화면: 불빛과 연기, 재 ---------- */
{ const dg = drawLampGlow; drawLampGlow = function (c) { const r = dg.apply(this, arguments); try { if (hfOn()) hfOverlay(c); } catch (_) { } HF.vis.length = 0; return r; }; }
function hfOverlay(c) {
  const st = hfVs(), t = time;
  c.save();
  // 빛깔: 불타는 동안은 그을린 주황, 폐허는 잿빛
  c.globalCompositeOperation = 'multiply'; c.fillStyle = st === 1 ? 'rgb(206,142,108)' : 'rgb(178,170,162)'; c.fillRect(0, 0, VW, VH);
  // 불빛: 불길마다 흔들리는 빛
  c.globalCompositeOperation = 'lighter';
  for (const [X, Y, s, a] of HF.vis) { const R = (st === 1 ? 150 : 70) * Math.max(.5, s) * (.9 + .1 * Math.sin(t * 11 + X)); c.globalAlpha = (st === 1 ? .42 : .22) * a; c.drawImage(GLOW_FIRE, X - R, Y - R, R * 2, R * 2); }
  if (st === 1) { c.globalAlpha = .1 + .03 * Math.sin(t * 3); const g = c.createLinearGradient(0, VH, 0, VH * .45); g.addColorStop(0, 'rgba(255,110,40,1)'); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }
  // 떠다니는 재와 불티
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  for (let k = 0; k < (st === 1 ? 70 : 40); k++) { const sp = 14 + (k * 37 % 23), x = ((k * 211.7 + t * (6 + k % 5) * (k % 2 ? 1 : -1)) % VW + VW) % VW, y = ((k * 97.3 + t * sp) % (VH + 40)) - 20;
    c.fillStyle = `rgba(${k % 3 ? '70,66,64' : '150,146,140'},${.35 + (k % 4) * .1})`; c.fillRect(x + Math.sin(t * 1.3 + k) * 6, y, 2 + (k % 3), 2); }
  if (st === 1) { c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 34; k++) { const sp = 30 + (k * 53 % 40), y = VH - ((k * 131.9 + t * sp) % (VH + 60)), x = ((k * 173.3) % VW) + Math.sin(t * 2 + k * 1.7) * 22, a = .5 + .4 * Math.sin(t * 7 + k);
      c.fillStyle = `rgba(255,${150 + (k % 4) * 20},70,${a})`; c.fillRect(x, y, 2, 2); } }
  // 가장자리: 연기에 덮인 어둠
  c.globalCompositeOperation = 'source-over';
  const v = c.createRadialGradient(VW / 2, VH * .48, Math.min(VW, VH) * .28, VW / 2, VH * .5, Math.max(VW, VH) * .72);
  v.addColorStop(0, 'rgba(10,6,4,0)'); v.addColorStop(1, st === 1 ? 'rgba(26,8,4,.72)' : 'rgba(14,12,12,.6)'); c.fillStyle = v; c.fillRect(0, 0, VW, VH);
  c.restore();
}

/* ---------- 움직임: 연기 기둥 · 소환체가 마을을 휘젓는다 ---------- */
{ const u0 = update; update = function (dt) { u0.apply(this, arguments); try { hfTick(dt); } catch (e) { if (!window.__hfErr) { window.__hfErr = 1; console.warn('hfTick', e); } } }; }
function hfTick(dt) {
  if (!P) return; const st = hfVs(); if (!st) return;
  // 연기: 가까운 불길에서 짙은 연기가 피어오른다
  HF.smokeT -= dt; if (HF.smokeT <= 0 && HF.fires.length && typeof mgPuff === 'function') { HF.smokeT = st === 1 ? .09 : .3;
    for (let k = 0; k < 3; k++) { const f = HF.fires[(rnd() * HF.fires.length) | 0]; if (dxy(f.x, f.y, P.x, P.y) > 22) continue;
      mgPuff({ x: f.x + (rnd() - .5) * .4, y: f.y + (rnd() - .5) * .4, z: f.z + 30 * f.s, vx: .25 + rnd() * .3, vy: -.1 - rnd() * .2, vz: 34 + rnd() * 26, size: (st === 1 ? 18 : 12) * f.s + 6, grow: 2.6, life: st === 1 ? 3.4 : 2.6, a: st === 1 ? .34 : .22, col: st === 1 ? '34,28,26' : '72,68,66' });
      if (st === 1 && rnd() < .5 && typeof mgEmbers === 'function') mgEmbers(f.x, f.y, f.z + 20 * f.s, '255,150,60', 2, 1.2, 70); } }
  if (st !== 1) return;
  // 불타는 동안 마을은 안전한 곳이 아니다
  SAFE = { x: -999, y: -999, r: 0 }; if (!HF.navOff) { HF.navOff = 1; townNav.fill(0); }
  const i = Q.sq && Q.sq.s === 25 ? Q.sq.i : 0, inV = dxy(P.x, P.y, 64, 64) < 33; HF.spawnT -= dt;
  if (!inV || HF.spawnT > 0 || paused()) return; HF.spawnT = 1.1;
  const live = monsters.filter(m => m.alive && (m.type === 'hfsum' || m.type === 'hfhound')).length, cap = i <= 3 ? 7 : i === 7 ? 1 : 4;
  if (live >= cap) return;
  for (let tries = 0; tries < 12; tries++) { const a = rnd() * TAU, d = 8 + rnd() * 5, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
    if (dxy(x, y, 64, 64) > 31 || !canStand(x, y, true)) continue;
    const m = spawnMonster(rnd() < .72 ? 'hfsum' : 'hfhound', x, y, Math.max(69, Math.min(P.lvl, 75))); if (!m) return; m.aggro = true;
    try { fx('fx_dark', x, y, { z: 0, size: 80, quiet: true }); } catch (_) { } break; }
}
// 마을을 다시 지을 때마다 길찾기와 안전 구역을 새로 맞춘다
{ const lz = loadZone; loadZone = function () { HF.navOff = 0; HF.vis.length = 0; return lz.apply(this, arguments); }; }
