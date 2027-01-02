/* ===== 연금술사·정령사 소리 (2027-01-02) =====
   예전 조련사(채찍·짐승) 때 소리가 그대로 나던 것을 기술에 맞는 새 소리로 바꾼다. 묶음(sfx/sk_tamer.json)에는
   기술을 쓰면 나는 소리(형태_번호, 터지는 때까지 한 벌)와 그 순간에 따로 나는 소리(e_ 깨짐·폭발, s_ 정령이 쏨, h_ 정령이 맞힘)가 들어 있다.
   한 벌짜리 소리가 나는 동안에는 같은 순간의 잔소리(합성음)를 쉬게 한다 */
const SN = { on: 1, mute: [], last: {}, n: 0 };
// 번호별로 한 벌 소리가 이미 담고 있는 순간들(초): 그때의 따로 소리는 쉰다
const SN_W = { '0_0': [[0, .9]], '0_1': [[0, 1]], '0_2': [[0, .4]], '0_3': [[0, 2.2]], '0_4': [[0, 1.5]], '0_5': [[0, .3], [2.7, 3.3]], '0_6': [[0, .8]], '0_7': [[0, .3], [1.6, 2.1]], '0_11': [[0, 1.75]], '0_12': [[0, .6]], '0_13': [[0, .4], [2, 2.9]], '0_15': [[0, .6]], '0_16': [[0, .7]], '0_17': [[0, .6]], '0_19': [[0, 1.8]], '0_20': [[0, .9]], '0_21': [[0, .9]], '0_22': [[0, .9]], '0_23': [[0, 1.2]], '0_24': [[0, 1.6]], '0_25': [[0, 1.1]], '0_26': [[0, .6]], '0_27': [[0, .9]], '0_28': [[0, .4]], '0_29': [[0, 1.1]],
  '1_1': [[0, 1]], '1_2': [[0, 1]], '1_3': [[0, 1.3]], '1_5': [[0, 1.2]], '1_6': [[0, .6]], '1_7': [[0, 1]], '1_9': [[0, .7]], '1_10': [[0, 3.6]], '1_11': [[0, 1]], '1_13': [[0, 1.1]], '1_14': [[0, 1.5]], '1_15': [[0, 4.4]], '1_20': [[0, .5]], '1_21': [[0, .6]], '1_22': [[0, .6]], '1_23': [[0, 1.5]] };
function snReady() { return !!(SN.on && P && P.cls === 'tamer' && SKS.cls === 'tamer' && SKS.buf.e_thud); }
function snMuted() { if (!SN.mute.length) return false; SN.mute = SN.mute.filter(w => w[1] > time && w[0] < time + 9); return SN.mute.some(w => time >= w[0] && time < w[1]); }
const snQuiet = (d, t = 0) => { SN.mute.push([time + t, time + t + d]); };
function snPlay(name, vol = 1, gap = 70, vary = .05) {
  if (!snReady()) return false; try {
    if (!AUD.on || AUD.ctx.state !== 'running') return true; const b = SKS.buf[name]; if (!b) return false; const now = performance.now(); if (now - (SN.last[name] || 0) < gap || SN.n > 14) return true; SN.last[name] = now;
    const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); s.buffer = b; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary; g.gain.value = .9 * Math.min(1.3, vol) * (AUD.sfx ? 1 : (AUD.sfxVol ?? .7)); s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); SN.n++; s.onended = () => { SN.n--; try { g.disconnect(); } catch (_) { } }; s.start(); return true;
  } catch (_) { return false; } }
const snEv = (name, vol, gap) => snReady() && (snMuted() || snPlay(name, vol, gap));   // 한 벌 소리 속이면 쉰다
const snSwap = id => { const V = SV_ON[id]; return !!(V && V.vs && V.vs.includes('xl') && SFV_M['tamer:' + id]); };   // 장비가 기술을 통째로 바꿨으면 한 벌 소리를 쓰지 않는다
{ const p0 = sksPlay; sksPlay = function (f, i, vol) { if (!snReady()) return p0.apply(this, arguments); const k = f + '_' + i; SKS.quietUntil = performance.now() + 350; if (f === 0 && snSwap(f + ':' + i)) return true; if (!SKS.buf[k]) return false; const ok = snPlay(k, (vol || .9) / .9, 60, .015); for (const w of SN_W[k] || []) snQuiet(w[1] - w[0], w[0]); return ok; }; }
// 켜 두는 기술은 켤 때 소리가 난다
{ const u0 = useSkill; useSkill = function (i) { const sk = P && P.cls === 'tamer' && curForm().s[i], k = P && P.form + ':' + i, was = !!(P && P.tog && P.tog[k]); if (sk && snReady() && SKS.buf[P.form + '_' + i] && !(P.form === 0 && snSwap(k))) snQuiet(.02); const r = u0.apply(this, arguments); if (sk && sk.tog && !was && P.tog && P.tog[k] && snReady()) sksPlay(P.form, i); return r; }; }
{ const s0 = sfx; sfx = function (name) { if (snReady() && (name === 'skill' || name === 'boom' || name === 'magic' || name === 'transform' || name === 'shoot')) { if (name === 'boom') snEv('h_fire', 1, 130); return; } return s0.apply(this, arguments); }; }
{ const M = { boom: ['h_fire', 1], fire: ['h_fire', .7], ice: ['e_shatter', .5], elec: ['h_thunder', .8], wind: ['h_wind', .7], dark: ['e_dark', .7], slash: ['e_claw', .5], impact: ['e_thud', .5], poison: null };
  const e0 = elemSnd; elemSnd = function (key) { if (snReady()) { const e = elemOf(key); if (e in M) { if (M[e]) snEv(M[e][0], M[e][1], 140); return; } if (snMuted()) return; } return e0.apply(this, arguments); }; }
{ const a0 = atkSnd; atkSnd = function () { if (snReady()) return; return a0.apply(this, arguments); }; }
{ const h0 = spShotHit; spShotHit = function (k) { if (snReady()) snPlay('h_' + k, snMuted() ? .22 : .42, 110); return h0.apply(this, arguments); }; }
{ const t0 = spShotTrack; spShotTrack = function (a) { if (a && snReady()) snPlay('s_' + a.kind, snMuted() ? .3 : .6, 90); return t0.apply(this, arguments); }; }
{ const b0 = spBurst; spBurst = function (a) { if (a && snReady()) snPlay('h_' + a.kind, 1.1, 90); return b0.apply(this, arguments); }; }
{ const e0 = spiritEvolveFx; spiritEvolveFx = function () { if (snReady()) { snQuiet(.3); snPlay('e_evolve', 1, 400); } return e0.apply(this, arguments); }; }
/*SN_END*/
