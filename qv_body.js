/* ===== 2026-12-15 퀘스트 대사 음성: 이야기 대화창·선택지 답·오르나의 안내를 읽어 준다 (133개, vo/quest_pack.mp3)
   마을 사람 음성(npcv_pack)에 없는 글이면 이 묶음에서 찾는다. 묶음은 크므로 필요한 대사만 HTTP Range로 받아 온다 ===== */
const QV_LIST = __QVLIST__, QV_IDX = __QVIDX__;
let QV_WHOLE = null;
function qvFetch(h) {
  const [o, n] = QV_IDX[h], url = 'vo/quest_pack.mp3';
  const whole = () => (QV_WHOLE || (QV_WHOLE = fetch(url).then(r => r.arrayBuffer()).catch(e => { QV_WHOLE = null; throw e; }))).then(ab => ab.slice(o, o + n));
  return fetch(url, { headers: { Range: `bytes=${o}-${o + n - 1}` } }).then(r => r.status === 206 ? r.arrayBuffer() : whole()).catch(whole);
}
function qvPlay(html) {
  if (typeof html !== 'string' || !AUD.ctx || !AUD.on) return; const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  let hit = null; for (const e of QV_LIST) if (QV_IDX[e[0]] && t.includes(e[1]) && (!hit || e[1].length > hit[1].length)) hit = e;   // the longest match is the real line
  if (!hit) return; const h = hit[0]; nvLast = h;
  const go = buf => { try { nvStop(); const s = AUD.ctx.createBufferSource(), g = AUD.ctx.createGain(); g.gain.value = 1.35; s.buffer = buf; s.connect(g); g.connect(AUD.sfx || AUD.master || AUD.ctx.destination); s.start(); NV_CUR = { s, g, h }; s.onended = () => { if (NV_CUR && NV_CUR.s === s) NV_CUR = null; }; } catch (_) { } };
  if (NV_BUF[h]) return go(NV_BUF[h]);
  qvFetch(h).then(ab => AUD.ctx.decodeAudioData(ab)).then(b => { NV_BUF[h] = b; if ($('dialog') && !$('dialog').hidden && nvLast === h) go(b); }).catch(() => { });
}
{ const SD = showDialog; showDialog = function (title, sub, body) { const r = SD.apply(this, arguments); try { if (nvLast === null) qvPlay(body); } catch (_) { } return r; }; }
