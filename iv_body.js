/* ===== 2026-12-15 인트로 영상 =====
   새 게임을 처음 시작하면 글 프롤로그 대신 인트로 영상(약 81초, 내레이션·자막 포함)을 띄운다. 언제든 '건너뛰기'.
   영상이 없거나 못 불러오면(아티팩트처럼 영상 파일이 없는 곳) 예전 글 프롤로그를 그대로 보여 준다.
   설정 창에 '인트로 영상 보기' 단추를 둔다. 영상이 도는 동안 게임 소리는 끈다. */
const INTRO_URL = 'intro/lastguardian_intro.mp4';
// 아티팩트에는 영상 파일을 그대로 둘 수 없어서(한 파일 32MB 제한) 화질 그대로 조각 8개로 나눠 올렸다.
// 받는 대로 이어 붙여 바로 재생한다(MediaSource). 깃허브 페이지에서는 원래 mp4를 그대로 쓴다. (2026-12-16)
const IV_PARTS = ['43f96e68852e32a2868c514b3384dec7', '00f35fc7f626d36cad5ef39424fb718b', '600122686a027fc65434dd59bcb5a20e', '9fa1c53cc560c4b898149647ee43f4af', 'faf946ffe759800cbd42c5dea73470e8', '9ebb9c41a39e93b0271fb6863d9c207b', '6070f731dc11e99eef293da91fd9ad78', '9a905fd0b8c85f36648c7f19ecc545d2'];
const IV_MIME = 'video/mp4; codecs="avc1.640028, mp4a.40.2"';
const ivUseParts = () => !!window.__ivTest || !/github\.io$|^127\.|^localhost$/.test(location.hostname);
const ivPartUrl = i => window.__ivTest ? 'iv/v' + i + '.wasm' : '/_blob/' + IV_PARTS[i];
function ivUnwrap(buf) {   // wasm 껍데기(사용자 정의 구역) 안의 영상 조각을 꺼낸다
  const u = new Uint8Array(buf); let i = 9; const leb = () => { let r = 0, s = 0, b; do { b = u[i++]; r += (b & 127) * Math.pow(2, s); s += 7; } while (b & 128); return r; };
  leb(); const nl = leb(); i += nl; return u.subarray(i); }
function ivFetch(i, sig) { return fetch(ivPartUrl(i), (window.AbortSignal && sig instanceof AbortSignal) ? { signal: sig } : {}).then(r => { if (!r.ok) throw new Error('part ' + i); return r.arrayBuffer(); }).then(ivUnwrap); }
function ivAttach(v, sig, onProg, onFail) {   // 조각을 받아 이어 붙인다: MediaSource가 되면 받는 즉시 재생, 안 되면 다 받은 뒤 재생
  const N = IV_PARTS.length, got = []; let done = 0; const prog = () => onProg(done / N);
  const want = i => got[i] || (got[i] = ivFetch(i, sig).then(b => { done++; prog(); return b; }));
  const MS = window.ManagedMediaSource || window.MediaSource;
  if (MS && MS.isTypeSupported && MS.isTypeSupported(IV_MIME)) {
    const ms = new MS(); try { v.disableRemotePlayback = true; } catch (_) { }
    v.src = URL.createObjectURL(ms);
    ms.addEventListener('sourceopen', () => {
      let sb; try { sb = ms.addSourceBuffer(IV_MIME); } catch (e) { onFail(e); return; }
      const append = b => new Promise((ok, no) => { const f = () => { sb.removeEventListener('updateend', f); sb.removeEventListener('error', g); ok(); }, g = () => { sb.removeEventListener('updateend', f); sb.removeEventListener('error', g); no(new Error('append')); };
        sb.addEventListener('updateend', f); sb.addEventListener('error', g); sb.appendBuffer(b); });
      (async () => { for (let i = 0; i < N; i++) { want(i); if (i + 1 < N) want(i + 1); const b = await want(i); if (sig.aborted) return; await append(b); got[i] = null; }
        if (ms.readyState === 'open') ms.endOfStream(); })().catch(e => { if (!sig.aborted) onFail(e); });
    }, { once: true });
    return true;   // 바로 재생 가능
  }
  Promise.all(Array.from({ length: N }, (_, i) => want(i))).then(bs => { if (sig.aborted) return; v.src = URL.createObjectURL(new Blob(bs, { type: 'video/mp4' })); v.play().catch(() => { v.muted = true; const s = document.getElementById('ivSound'); if (s) s.hidden = false; v.play().catch(() => onFail()); }); }).catch(e => { if (!sig.aborted) onFail(e); });
  return false;
}
function playIntro(after) {
  if (document.getElementById('ivWrap')) return;
  const w = document.createElement('div'); w.id = 'ivWrap';
  w.innerHTML = '<video id="ivVid" playsinline preload="auto"></video><div id="ivLoad">인트로 영상을 불러오는 중…</div><button id="ivSkip">건너뛰기 ▶</button><button id="ivSound" hidden>🔊 소리 켜기</button>';
  const st = document.createElement('style'); st.id = 'ivCss';
  st.textContent = '#ivWrap{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center}'
    + '#ivWrap video{width:100%;height:100%;object-fit:contain;background:#000}'
    + '#ivWrap button{position:absolute;font:600 15px/1 sans-serif;color:#f0e2c4;background:rgba(20,16,12,.62);border:1px solid rgba(220,190,130,.55);border-radius:6px;padding:10px 16px;cursor:pointer}'
    + '#ivSkip{right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,env(safe-area-inset-bottom,0px))}'
    + '#ivLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:600 15px/1.4 sans-serif;color:#e8d6ae;letter-spacing:.04em;text-shadow:0 1px 4px #000;pointer-events:none}'
    + '#ivSound{left:max(18px,env(safe-area-inset-left,0px));bottom:max(18px,env(safe-area-inset-bottom,0px))}';
  if (!document.getElementById('ivCss')) document.head.appendChild(st);
  document.body.appendChild(w);
  const v = w.querySelector('video');
  // game sound off while it plays
  let g0 = null; try { if (AUD && AUD.master && AUD.master.gain) { g0 = AUD.master.gain.value; AUD.master.gain.value = 0; } } catch (_) { }
  let done = false; const ac = window.AbortController ? new AbortController() : { signal: {}, abort() { } };
  const ld = w.querySelector('#ivLoad'); v.addEventListener('playing', () => { if (ld) ld.hidden = true; });
  const end = (ok) => { if (done) return; done = true; try { ac.abort(); ac.signal.aborted = true; } catch (_) { } try { v.pause(); } catch (_) { } try { if (v.src && v.src.startsWith('blob:')) URL.revokeObjectURL(v.src); } catch (_) { } w.remove();
    try { if (g0 != null) AUD.master.gain.value = g0; } catch (_) { }
    if (after) after(ok); };
  w.querySelector('#ivSkip').onclick = () => end(true);
  w.querySelector('#ivSound').onclick = (e) => { v.muted = false; e.target.hidden = true; };
  v.addEventListener('ended', () => end(true));
  v.addEventListener('error', () => { console.warn('intro video error', v.error && v.error.code); end(false); });
  if (ivUseParts()) { const live = ivAttach(v, ac.signal, k => { if (ld && !ld.hidden) ld.textContent = '인트로 영상을 불러오는 중… ' + Math.round(k * 100) + '%'; }, e => { console.warn('intro parts', e); end(false); });
    if (!live) return; }
  else v.src = INTRO_URL;
  const p = v.play();
  if (p && p.catch) p.catch(() => { v.muted = true; w.querySelector('#ivSound').hidden = false; v.play().catch(() => end(false)); });
}
{ const sp0 = showPrologue; showPrologue = function () {
    playIntro(ok => { if (ok) toast('광장 동쪽의 길잡이 오르나를 눌러 말을 걸어 보세요.'); else sp0(); }); }; }
// 설정 · 게임: 인트로 영상 다시 보기
{ const os1 = openSettings; openSettings = function () { const r = os1.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stIntro')) { const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = '<div class="r"><div><b>인트로 영상</b><small>라스트 가디언의 시작 이야기를 다시 봅니다</small></div><button class="btn" id="stIntro">보기</button></div>';
        box.appendChild(c); document.getElementById('stIntro').onclick = () => { closeDialog(); playIntro(); }; } } catch (e) { console.warn('intro set', e); }
    return r; }; }
