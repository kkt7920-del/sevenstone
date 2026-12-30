/* ===== 보스 목소리 (2026-12-15): 보스가 기술을 쓰며 말하는 자막과 같은 대사의 녹음이 있으면 그 목소리로 읽는다.
   녹음은 마을 사람 목소리와 같은 묶음 파일(vo/npcv_pack.mp3) 끝에 붙여 두었다. 괄호 속 설명은 읽지 않는다. */
const BV_IDX = {"932cebec": [5996785, 30978], "8c390fa5": [6027763, 39128], "7b90783f": [6066891, 42263], "0150301d": [6109154, 35680], "fadc3a24": [6144834, 41009], "a20d280a": [4172208, 32202], "54a119d3": [4204410, 27500], "a5202d09": [4231910, 38784], "2bfffa02": [4270694, 47875], "6b0b835a": [4318569, 39590], "a772e34e": [4358159, 14826], "92822e5b": [4372985, 22976], "f1adcb0c": [4395961, 34541], "7681f8f7": [4430502, 42065], "5f1162c4": [4472567, 24197], "0d40eeb1": [4496764, 31882], "1ad493b9": [4528646, 30001], "c914bda6": [4558647, 18402], "4ce55eee": [4577049, 11820], "22d93a60": [4588869, 21217], "10c4fe0b": [4610086, 30621], "aae6507e": [4640707, 49742], "a09aea4b": [4690449, 68237], "b444086c": [4758686, 40051], "600baa54": [4798737, 24064], "192d906d": [4822801, 31274], "4e39f97c": [4854075, 56038], "faa73aee": [4910113, 45694], "53cd1fb7": [4955807, 33155], "7c3ac934": [4988962, 51067], "6856c77e": [5040029, 38841], "ac08f070": [5078870, 42290], "39d0b77d": [5121160, 50126], "dd332b13": [5171286, 42290], "27b2a33d": [5213576, 41118], "576021bd": [5254694, 23563], "ad5ec25c": [5278257, 22636], "ad447e3b": [5300893, 29168], "2e87fe47": [5330061, 30109], "e2ce5b3a": [5360170, 27914], "3e524f4a": [5388084, 29374], "9dd82cc4": [5417458, 31568], "3934384a": [5449026, 19656], "347b7f85": [5468682, 28272], "18aca459": [5496954, 26078], "1423bbbc": [5523032, 21062], "7fe50485": [5544094, 20122], "15c24c24": [5564216, 27338], "d53279db": [5591554, 33672], "f5bc999c": [5625226, 32060], "42674360": [5657286, 28926], "6606d8de": [5686212, 30517], "23ea0061": [5716729, 35469], "97735e99": [5752198, 50599], "9e32d175": [5802797, 47444], "54d87a1d": [5850241, 44350], "69abd47c": [5894591, 33901]}, BV_BUF = {};
let BV_CUR = null;
function bvPlay(text) {
  if (!AUD.ctx || !AUD.on || typeof text !== 'string') return;
  if (window.BT_SK_TEXT && BT_SK_TEXT.has(text)) return;   // 바르톨 기술 대사는 바르톨 목소리로 따로 읽는다
  const key = text.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(), h = nvHash(key), at = BV_IDX[h]; if (!at) return;
  const go = buf => { try { if (BV_CUR) { try { BV_CUR.g.gain.setTargetAtTime(0, AUD.ctx.currentTime, .05); BV_CUR.s.stop(AUD.ctx.currentTime + .2); } catch (_) { } }
      const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.5; s.buffer = buf; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(); BV_CUR = { s, g };
      s.onended = () => { if (BV_CUR && BV_CUR.s === s) BV_CUR = null; }; } catch (_) { } };
  if (BV_BUF[h]) return go(BV_BUF[h]);
  const t0 = time; voPart('n', at[0], at[1]).then(ab => AUD.ctx.decodeAudioData(ab)).then(b => { BV_BUF[h] = b; if (time - t0 < 1.5) go(b); }).catch(() => { });
}
{ const bs = bossSay; bossSay = function (m, text) { const r = bs.apply(this, arguments); try { bvPlay(text); } catch (_) { } return r; }; }
// the pack comes in early once a fight could start (any zone with a boss, a cave lord, or a chapter boss)
{ const t = setInterval(() => { try { if (started && ((ZONE && ZONE.boss) || (typeof C1X_LORD !== 'undefined' && C1X_LORD[zoneId]) || monsters.some(m => m.def && m.def.boss))) { clearInterval(t); } } catch (_) { } }, 1500); }
