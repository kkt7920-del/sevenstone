/* ===== 배경음과 타격음 (2026-12-15, Ludo) =====================================================================
   배경음: 지역마다 정한 곡을 끊김 없이 반복한다. 보스와 싸우는 동안은 그 장의 보스전 곡으로 바뀌고, 곡이 바뀔 때는 1.5초에 걸쳐 겹쳐 넘어간다.
   곡은 vo/bgm_pack.mp3 한 파일에 이어 붙여 두고, 필요한 곡만 그 부분만 받아(Range) 소리 요소로 튼다 (휴대폰 메모리를 아끼려고 풀어 두지 않는다).
   타격음: 기본 공격의 종류(베기·둔기·화살/총알·마법)에 맞는 소리, 치명타에는 묵직한 소리를 덧붙이고, 해골을 때리면 뼈 소리가 섞인다.
   내가 맞는 소리, 몬스터가 쓰러지는 소리도 같은 묶음(vo/npcv_pack.mp3)에서 꺼내 쓴다. 크기는 설정의 효과음·배경음 막대를 따른다. */
const BGM_IDX = {"c1town": [0, 1201730, "vo/bgm_c1town.mp3"], "c1field": [1201494, 1201582], "c1keep": [0, 1201518, "vo/bgm_c1keep.mp3"], "c1cave": [3604594, 1201582], "c2town": [4806176, 1201799], "c2field": [6007975, 1213574], "c2cave": [7221549, 1204672], "c1boss": [8426221, 1201518], "c2boss": [9627739, 1201799], "c4town": [0, 809089, "vo/bgm_c4town.mp3"], "c4field": [0, 801751, "vo/bgm_c4field.mp3"], "c4cave": [0, 801731, "vo/bgm_c4cave.mp3"], "c4boss": [0, 801751, "vo/bgm_c4boss.mp3"], "c3town": [0, 791982, "vo/bgm_c3town.mp3"], "c3field": [0, 817297, "vo/bgm_c3field.mp3"], "c3cave": [0, 801647, "vo/bgm_c3cave.mp3"], "c3boss": [0, 807892, "vo/bgm_c3boss.mp3"], "c5town": [0, 778177, "vo/bgm_c5town.mp3"], "c5field": [0, 811614, "vo/bgm_c5field.mp3"], "c5cave": [0, 801751, "vo/bgm_c5cave.mp3"], "c5boss": [0, 798750, "vo/bgm_c5boss.mp3"], "c6town": [0, 893096, "vo/bgm_c6town.mp3"], "c6field": [0, 910139, "vo/bgm_c6field.mp3"], "c6cave": [0, 901760, "vo/bgm_c6cave.mp3"], "c6boss": [0, 905437, "vo/bgm_c6boss.mp3"]};
const BGM_ZONE = { c1town: 'c1town', c1saw: 'c1field', c1farm: 'c1field', c1grave: 'c1field', c1seed: 'c1field', c1camp: 'c1field', c1pass: 'c1field',
  c1burg: 'c1keep', c1keep: 'c1keep', c1d1: 'c1cave', c1d2: 'c1cave', c1d3: 'c1cave', c1d4: 'c1cave', c1throne: 'c1boss',
  c2town: 'c2town', c2river: 'c2field', c2thorn: 'c2field', c2aqua: 'c2field', c2altar: 'c2field', c2road: 'c2field', c2d1: 'c2cave', c2d2: 'c2cave', c2d3: 'c2cave', c2d4: 'c2cave', c2great: 'c2boss',
  c4town: 'c4town', c4road: 'c4field', c4silent: 'c4field', c4wheat: 'c4field', c4quarry: 'c4field', c4lake: 'c4field', c4exile: 'c4field', c4hill: 'c4field', c4court: 'c4field',
  c4d1: 'c4cave', c4d2: 'c4cave', c4d3: 'c4cave', c4d4: 'c4cave', c4d5: 'c4cave', c4d6: 'c4boss',
  c3town: 'c3town', c3pass: 'c3field', c3slum: 'c3field', c3quarry: 'c3field', c3forest: 'c3field', c3farm: 'c3field', c3marsh: 'c3field', c3hill: 'c3field', c3fort: 'c3field', c3d1: 'c3cave', c3d2: 'c3cave', c3d3: 'c3cave', c3d4: 'c3cave', c3d5: 'c3cave', c3d6: 'c3cave',
  c5town: 'c5town', c5mist: 'c5field', c5rope: 'c5field', c5quarry: 'c5field', c5site: 'c5field', c5ash: 'c5field', c5ridge: 'c5field', c5fall: 'c5field', c5stair: 'c5field', c5d0: 'c5cave', c5d1: 'c5cave', c5d2: 'c5cave', c5d3: 'c5cave', c5d4: 'c5cave', c5d5: 'c5boss' };
const BGM = { cur: null, want: null, el: {}, url: {}, loading: {}, fade: [], full: null };
function bgmVol() { return AUD.on ? (AUD.musVol ?? .35) * .9 : 0; }
function bgmData(t) {   // just this track's bytes; if the host ignores Range, the whole pack once
  const [o, n, file] = BGM_IDX[t];
  if (file) return fetch(file).then(r => r.arrayBuffer());   // 4장부터는 곡마다 따로 된 작은 파일
  const whole = () => (BGM.full || (BGM.full = fetch('vo/bgm_pack.mp3').then(r => r.arrayBuffer()))).then(ab => ab.slice(o, o + n));
  return fetch('vo/bgm_pack.mp3', { headers: { Range: `bytes=${o}-${o + n - 1}` } }).then(r => r.status === 206 ? r.arrayBuffer() : (r.status === 200 ? r.arrayBuffer().then(ab => { BGM.full = Promise.resolve(ab); return ab.slice(o, o + n); }) : whole())).catch(whole);
}
function bgmEl(t) {
  if (BGM.el[t]) return Promise.resolve(BGM.el[t]);
  if (BGM.loading[t]) return BGM.loading[t];
  return BGM.loading[t] = bgmData(t).then(ab => { const a = new Audio(); a.src = BGM.url[t] = URL.createObjectURL(new Blob([ab], { type: 'audio/mpeg' })); a.loop = true; a.preload = 'auto'; a.volume = 0; BGM.el[t] = a; return a; });
}
function bgmTo(t) {
  if (BGM.want === t) return; BGM.want = t;
  for (const [k, a] of Object.entries(BGM.el)) if (k !== t) BGM.fade.push({ a, from: a.volume, t: 0 });
  if (!t) { BGM.cur = null; return; }
  bgmEl(t).then(a => { if (BGM.want !== t) return; BGM.fade = BGM.fade.filter(f => f.a !== a); BGM.cur = t; a.volume = 0; const p = a.play(); if (p && p.catch) p.catch(() => { BGM.blocked = 1; }); }).catch(() => { });
}
function bgmTick(dt) {
  if (!started || !P) { if (BGM.want) bgmTo(null); } else {
    // a boss fight near the hero brings in the chapter's battle music
    let t = BGM_ZONE[zoneId] || null;
    if (t && !/boss/.test(t)) { const b = monsters.find(m => m.alive && (m.def.boss || m.c1lord || m.def.sb) && m.aggro && dxy(m.x, m.y, P.x, P.y) < 16); if (b) t = zoneId.startsWith('c6') || zoneId.startsWith('c7') ? 'c6boss' : zoneId.startsWith('c5') ? 'c5boss' : zoneId.startsWith('c4') ? 'c4boss' : zoneId.startsWith('c3') ? 'c3boss' : zoneId.startsWith('c2') ? 'c2boss' : 'c1boss'; }
    if (t !== BGM.want) bgmTo(t);
  }
  const v = bgmVol();
  for (const f of BGM.fade) { f.t += dt; f.a.volume = Math.max(0, f.from * (1 - f.t / 1.5)); if (f.t >= 1.5) { try { f.a.pause(); } catch (_) { } } }
  BGM.fade = BGM.fade.filter(f => f.t < 1.5);
  const a = BGM.cur && BGM.el[BGM.cur]; if (a) { a.volume = Math.max(0, Math.min(v, a.volume + dt * Math.max(v, .05) / 1.5)); if (a.paused && !BGM.blocked) { const p = a.play(); if (p && p.catch) p.catch(() => { BGM.blocked = 1; }); } }
}
// browsers only start sound after a touch: try again on the next one
document.addEventListener('pointerdown', () => { if (BGM.blocked) { BGM.blocked = 0; const a = BGM.cur && BGM.el[BGM.cur]; if (a) a.play().catch(() => { BGM.blocked = 1; }); } }, { passive: true });
// the old wind-and-bell ambience stays only where there is no music of our own
{ const at = ambienceTick; ambienceTick = function (dt) { try { bgmTick(dt); } catch (e) { } if (BGM_ZONE[zoneId] && started) { if (AUD.amb && AUD.amb.length) stopAmbience(); AUD.ambZone = zoneId; return; } return at.apply(this, arguments); }; }

// ---- hit sounds ----
const HITS = { buf: {}, loading: false, last: {} };
function hitsLoad() { if (HITS.loading || !AUD.ctx) return; HITS.loading = true;
  const E = Object.values(HIT_IDX), o0 = Math.min(...E.map(e => e[0])), o1 = Math.max(...E.map(e => e[0] + e[1])); voPart('n', o0, o1 - o0).then(ab => Promise.all(Object.entries(HIT_IDX).map(([k, [o, n]]) => AUD.ctx.decodeAudioData(ab.slice(o - o0, o - o0 + n)).then(b => { HITS.buf[k] = b; }).catch(() => { })))).catch(() => { HITS.loading = false; }); }
function hitPlay(k, vol, gap, rate) {
  const b = HITS.buf[k]; if (!b || !AUD.ctx || !AUD.on || AUD.ctx.state !== 'running') return false;
  const now = performance.now(); if (now - (HITS.last[k] || 0) < gap) return true; HITS.last[k] = now;
  try { const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate || (.93 + Math.random() * .14); g.gain.value = vol; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(); } catch (_) { }
  return true;
}
const HIT_KIND = { 'sword:0': 'slash', 'sword:1': 'slash', 'lance:0': 'slash', 'lance:1': 'arrow', 'rogue:0': 'slash', 'rogue:1': 'blunt', 'priest:0': 'magic', 'priest:1': 'blunt',
  'mage:0': 'magic', 'mage:1': 'slash', 'mech:0': 'blunt', 'mech:1': 'blunt', 'gun:0': 'arrow', 'gun:1': 'arrow', 'tamer:0': 'magic', 'tamer:1': 'magic' };
let HIT_M = null;
{ const dm = dmgMonster; dmgMonster = function (m) { const p = HIT_M; HIT_M = m; try { return dm.apply(this, arguments); } finally { HIT_M = p; } }; }
{ const hs = hitSnd; hitSnd = function (ally, crit) {
    if (ally || !P) return hs.apply(this, arguments);
    if (!HITS.buf.slash) { hitsLoad(); return hs.apply(this, arguments); }
    const k = HIT_KIND[P.cls + ':' + P.form] || 'slash';
    if (!hitPlay(k, .75, 55)) return hs.apply(this, arguments);
    if (crit) hitPlay('crit', .8, 110);
    const m = HIT_M; if (m && m.def && (/^sk/.test(m.def.spr || '') || /해골|뼈/.test(m.def.name || '')) && Math.random() < .6) hitPlay('bone', .55, 90);
  }; }
{ const hp = hurtPlayer; hurtPlayer = function (amt) { const h0 = P && P.hp; const r = hp.apply(this, arguments); if (P && P.alive !== false && P.hp < h0) hitPlay('hurt', .7, 260); return r; }; }
{ const kl = kill; kill = function (m) { const r = kl.apply(this, arguments); if (m && m.def && !m.def.boss && !m.ally && !m.tamed) hitPlay('death', .55, 90); return r; }; }
{ const t = setInterval(() => { try { if (started && AUD.ctx) { clearInterval(t); setTimeout(hitsLoad, 1500); } } catch (_) { } }, 1000); }
