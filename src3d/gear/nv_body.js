/* ===== 2026-12-14 마을 사람들 목소리: 대화창에 뜬 글과 같은 대사의 녹음이 있으면 읽어 준다 (창을 닫거나 다음 글로 넘어가면 멈춘다) ===== */
const NV_LIST = __NVLIST__, NV_IDX = __NVIDX__, NV_BUF = {};   // [hash, line] pairs; every recording sits in one pack file (the artifact holds a limited number of files)
let NV_PACK = null; const nvPack = () => NV_PACK || (NV_PACK = fetch('vo/npcv_pack.mp3').then(r => r.arrayBuffer()).catch(e => { NV_PACK = null; throw e; }));
// 2026-12-23: 음성은 27MB 묶음(c/386)에 들어 있다. 통째로 받으면 휴대폰에서 대화창을 닫은 뒤에야 도착하므로, 지금 필요한 대사 구간만 받아 온다. 서버가 구간 받기를 못 하면 한 번만 통째로 받아 두고 잘라 쓴다
const VO_AT = { q: 96, n: 20861406 }; let VO_ALL = null;   // 묶음 안에서 quest_pack · npcv_pack 이 시작하는 자리 (bld.sh 가 확인한다)
function voPart(k, o, n) { const s = VO_AT[k] + o, cut = ab => ab.slice(s, s + n); if (VO_ALL) return VO_ALL.then(cut); const u = /github\.io$|^127\.|^localhost$/.test(location.hostname) ? 'c/386.wasm' : '/_blob/1749eb2c67057018296b301a6a28d643';
  return fetch(u, { headers: { Range: `bytes=${s}-${s + n - 1}` } }).then(r => { if (r.status === 206) return r.arrayBuffer(); if (!r.ok) throw new Error('voice ' + r.status); if (!VO_ALL) { VO_ALL = r.arrayBuffer(); VO_ALL.catch(() => { VO_ALL = null; }); } return VO_ALL.then(cut); }); }
let NV_CUR = null;
function nvHash(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
function nvStop() { if (NV_CUR) { try { NV_CUR.g.gain.setTargetAtTime(0, AUD.ctx.currentTime, .06); NV_CUR.s.stop(AUD.ctx.currentTime + .3); } catch (_) { } NV_CUR = null; } }
function nvPlay(html) {
  nvStop(); if (typeof html !== 'string' || !AUD.ctx || !AUD.on) return; const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const hit = NV_LIST.find(([h0, line]) => NV_IDX[h0] && t.includes(line)); if (!hit) return; const h = hit[0]; nvLast = h;
  const go = buf => { try { const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.35; s.buffer = buf; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(); NV_CUR = { s, g, h }; s.onended = () => { if (NV_CUR && NV_CUR.s === s) NV_CUR = null; }; } catch (_) { } };
  if (NV_BUF[h]) return go(NV_BUF[h]);
  (NV_IDX[h] ? voPart('n', NV_IDX[h][0], NV_IDX[h][1]).then(ab => AUD.ctx.decodeAudioData(ab)) : Promise.reject()).then(b => { NV_BUF[h] = b; if ($('dialog') && !$('dialog').hidden && nvLast === h) go(b); }).catch(() => { });
}
let nvLast = null;
{ const SD0 = showDialog; showDialog = function (title, sub, body) { try { nvLast = null; nvPlay(body); } catch (_) { } return SD0.apply(this, arguments); }; }
{ const CD1 = closeDialog; closeDialog = function () { nvStop(); return CD1.apply(this, arguments); }; }
