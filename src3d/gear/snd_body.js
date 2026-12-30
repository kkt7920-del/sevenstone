/* ===== 스킬 효과음 (2026-12-13) =====================================================================================
   스킬마다 하나씩 만든 효과음(Ludo)을 직업별 묶음 파일 sfx/sk_{직업}.json 에 담아 둔다 ({ "형태_번호": base64 mp3 }).
   직업을 고르면 그 직업 묶음만 받아 둔다. 스킬을 쓰면(기본 공격이 된 신화 세트 스킬 포함) 그 소리가 나고,
   그 순간 스킬이 내던 합성음은 잠깐(0.35초) 줄여서 겹치지 않게 한다. */
const SKS = { cls: null, buf: {}, loading: null, quietUntil: 0 };
function sksLoad(cls) {
  if (!AUD.ctx || !cls || SKS.cls === cls || SKS.loading === cls) return;
  SKS.loading = cls;
  fetch('sfx/sk_' + cls + '.json').then(r => r.ok ? r.json() : null).then(async J => {
    if (!J || SKS.loading !== cls) return; const out = {};
    for (const k in J) { try { const bin = Uint8Array.from(atob(J[k]), ch => ch.charCodeAt(0)); out[k] = await AUD.ctx.decodeAudioData(bin.buffer); } catch (e) { } }
    SKS.buf = out; SKS.cls = cls; SKS.loading = null;
  }).catch(() => { SKS.loading = null; });
}
function sksPlay(f, i, vol) {
  try {
    if (!P || !AUD.ctx || !AUD.on || AUD.ctx.state !== 'running') return false;
    if (SKS.cls !== P.cls) { sksLoad(P.cls); return false; }
    const b = SKS.buf[f + '_' + i]; if (!b) return false;
    const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = (vol || .9) * (AUD.sfx ? 1 : (AUD.sfxVol ?? .7)); s.buffer = b; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start();
    SKS.quietUntil = performance.now() + 350; return true;
  } catch (e) { return false; }
}
{ const us = useSkill; useSkill = function (i) {
    const cd0 = P && P.skillCd ? P.skillCd[i] || 0 : 0, f = P ? P.form : 0, q0 = SKS.quietUntil;
    if (P && SKS.cls === P.cls && SKS.buf[f + '_' + i]) SKS.quietUntil = performance.now() + 350;   // 스킬 안의 합성음보다 먼저 막아 둔다
    const r = us.apply(this, arguments);
    if (P && P.skillCd && (P.skillCd[i] || 0) > cd0 + .01) sksPlay(f, i); else SKS.quietUntil = q0;
    return r; }; }
{ const ba = basicAttack; basicAttack = function (t) { const i = mainSkillIdx(); if (i >= 0 && t && t.alive) sksPlay(P.form, i, .75); return ba.apply(this, arguments); }; }
// 스킬 효과음이 난 직후, 스킬 안에서 부르는 합성음(FXC)은 잠깐 쉰다 — 맞는 소리(hit) 같은 기본음은 그대로
{ const sf = sfx; sfx = function (name) { if (FXC && performance.now() < SKS.quietUntil && name !== 'hit' && name !== 'crit') return; return sf.apply(this, arguments); }; }
{ const rc = recalc; recalc = function () { rc.apply(this, arguments); if (P && AUD.ctx && SKS.cls !== P.cls) sksLoad(P.cls); }; }
