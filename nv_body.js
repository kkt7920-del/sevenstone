/* ===== 2026-12-14 마을 사람들 목소리: 대화창에 뜬 글과 같은 대사의 녹음이 있으면 읽어 준다 (창을 닫거나 다음 글로 넘어가면 멈춘다) ===== */
const NV_LIST = __NVLIST__, NV_IDX = __NVIDX__, NV_BUF = {};   // [hash, line] pairs; every recording sits in one pack file (the artifact holds a limited number of files)
let NV_PACK = null; const nvPack = () => NV_PACK || (NV_PACK = fetch('vo/npcv_pack.mp3').then(r => r.arrayBuffer()).catch(e => { NV_PACK = null; throw e; }));
let NV_CUR = null;
function nvHash(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
function nvStop() { if (NV_CUR) { try { NV_CUR.g.gain.setTargetAtTime(0, AUD.ctx.currentTime, .06); NV_CUR.s.stop(AUD.ctx.currentTime + .3); } catch (_) { } NV_CUR = null; } }
function nvPlay(html) {
  nvStop(); if (typeof html !== 'string' || !AUD.ctx || !AUD.on) return; const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const hit = NV_LIST.find(([h0, line]) => NV_IDX[h0] && t.includes(line)); if (!hit) return; const h = hit[0]; nvLast = h;
  const go = buf => { try { const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.35; s.buffer = buf; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(); NV_CUR = { s, g, h }; s.onended = () => { if (NV_CUR && NV_CUR.s === s) NV_CUR = null; }; } catch (_) { } };
  if (NV_BUF[h]) return go(NV_BUF[h]);
  (NV_IDX[h] ? nvPack().then(ab => AUD.ctx.decodeAudioData(ab.slice(NV_IDX[h][0], NV_IDX[h][0] + NV_IDX[h][1]))) : Promise.reject()).then(b => { NV_BUF[h] = b; if ($('dialog') && !$('dialog').hidden && nvLast === h) go(b); }).catch(() => { });
}
let nvLast = null;
{ const SD0 = showDialog; showDialog = function (title, sub, body) { try { nvLast = null; nvPlay(body); } catch (_) { } return SD0.apply(this, arguments); }; }
{ const CD1 = closeDialog; closeDialog = function () { nvStop(); return CD1.apply(this, arguments); }; }
// the recordings come in early once the hero is in the village, so the first line is not late
{ const t = setInterval(() => { try { if (started && zoneId === 'c1town') { clearInterval(t); setTimeout(() => nvPack().catch(() => { }), 4000); } } catch (_) { } }, 2000); }
