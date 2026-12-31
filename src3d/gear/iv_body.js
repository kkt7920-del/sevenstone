/* ===== 2026-12-15 인트로 영상 =====
   새 게임을 처음 시작하면 글 프롤로그 대신 인트로 영상(약 81초, 내레이션·자막 포함)을 띄운다. 언제든 '건너뛰기'.
   영상이 없거나 못 불러오면(아티팩트처럼 영상 파일이 없는 곳) 예전 글 프롤로그를 그대로 보여 준다.
   설정 창에 '인트로 영상 보기' 단추를 둔다. 영상이 도는 동안 게임 소리는 끈다. */
const INTRO_URL = 'intro/lastguardian_intro.mp4';
// 아티팩트에는 영상 파일을 그대로 둘 수 없어서(한 파일 32MB 제한) 조각으로 나눠 올렸다. 2026-12-26부터 AV1.
// 받는 대로 이어 붙여 바로 재생한다(MediaSource). 깃허브 페이지에서는 원래 mp4를 그대로 쓴다. (2026-12-16)
const IV_PARTS = ['c75195d5f91676d729fc705824b36b1a', '257c6f1f67c40a6b2afd9bb945e53fed'];
const IV_SRC = { intro: { url: INTRO_URL, av: 1, parts: IV_PARTS },   // 장 영상은 여기에 더한다 (2026-12-24)
  ch1: { url: 'intro/ch1_open.mp4', av: 1, parts: ['5df248a641c62fdfd1561bad78ed42fe'], name: '1장 영상' }, jade: { url: 'intro/ch1_truth.mp4', av: 1, parts: ['68a5c2b601ec29f0ca7efc9faa4019b2'], name: '비취가 담은 진실' },
  ch2: { url: 'intro/ch2_open.mp4', av: 1, grain: 1, parts: ['494c033affa7aeb1476d1902208de137'], name: '2장 영상' },
  amber: { url: 'intro/ch2_truth.mp4', av: 1, grain: 1, parts: ['de8f37a035b270c72accac280638b35f'], name: '땅의 호박이 담은 진실' },
  ch3: { url: 'intro/ch3_open.mp4', av: 1, grain: 1, parts: ['f35528e3793a32935f67685406db8497'], name: '3장 영상' },
  ruby: { url: 'intro/ch3_truth.mp4', av: 1, grain: 1, parts: ['33fa8f6e9e8a18cb55adc190d876c44b'], name: '루비가 담은 진실' },
  ch4: { url: 'intro/ch4_open.mp4', av: 1, grain: 1, parts: ['ec046da7e0e977c1cf9fc09e14d11c4b'], name: '4장 영상' },
  topaz: { url: 'intro/ch4_truth.mp4', av: 1, grain: 1, parts: ['77b0091295aea6f94194a4082edf6448'], name: '황옥이 담은 진실' },
  ch5: { url: 'intro/ch5_open.mp4', av: 1, grain: 1, parts: ['da5002fb04dfe834ed0807e42df25409'], name: '5장 영상' },
  ch6: { url: 'intro/ch6_open.mp4', av: 1, grain: 1, parts: ['26a5cc168d88d422126bce686670e4ad'], name: '6장 영상' },
  sapphire: { url: 'intro/ch5_truth.mp4', av: 1, grain: 1, parts: ['678d70c7bf2fad27e615b9e7545c64e7', '17f57daa3dc55304e3080f494fe49923', 'bd6f6034f6269204b6b6864c19ab25ea'], name: '청옥이 담은 진실' } };
const IV_MIME = 'video/mp4; codecs="avc1.640028, mp4a.40.2"', IV_AV = 'video/mp4; codecs="av01.0.08M.08, mp4a.40.2"';   // av: AV1로 줄인 영상 (용량 약 1/4, 2026-12-26)
const ivMime = key => IV_SRC[key].av ? IV_AV : IV_MIME;
const ivUseParts = () => !!window.__ivTest || !/github\.io$|^127\.|^localhost$/.test(location.hostname);
const ivPartUrl = (i, key) => window.__ivTest ? 'iv/av_' + key + '_' + i + '.wasm' : /\//.test(IV_SRC[key].parts[i]) ? IV_SRC[key].parts[i] : '/_blob/' + IV_SRC[key].parts[i];   // '/'가 든 것은 아티팩트에 함께 둔 파일
function ivUnwrap(buf) {   // wasm 껍데기(사용자 정의 구역) 안의 영상 조각을 꺼낸다
  const u = new Uint8Array(buf); let i = 9; const leb = () => { let r = 0, s = 0, b; do { b = u[i++]; r += (b & 127) * Math.pow(2, s); s += 7; } while (b & 128); return r; };
  leb(); const nl = leb(); i += nl; return u.subarray(i); }
function ivFetch(i, sig, key) {
  return fetch(ivPartUrl(i, key), (window.AbortSignal && sig instanceof AbortSignal) ? { signal: sig } : {}).then(r => { if (!r.ok) throw new Error('part ' + i); return r.arrayBuffer(); }).then(ivUnwrap); }
function ivAttach(v, sig, onProg, onFail, key) {   // 조각을 받아 이어 붙인다: MediaSource가 되면 받는 즉시 재생, 안 되면 다 받은 뒤 재생
  const N = IV_SRC[key].parts.length, got = []; let done = 0; const prog = () => onProg(done / N);
  const want = i => got[i] || (got[i] = ivFetch(i, sig, key).then(b => { done++; prog(); return b; }));
  const MS = window.ManagedMediaSource || window.MediaSource;
  if (IV_SRC[key].av && !(MS && MS.isTypeSupported && MS.isTypeSupported(IV_AV)) && !v.canPlayType(IV_AV)) { setTimeout(() => onFail(new Error('AV1을 못 트는 기기')), 0); return true; }   // 영상은 건너뛰고 이야기만 잇는다
  if (MS && MS.isTypeSupported && MS.isTypeSupported(ivMime(key))) {
    const ms = new MS(); try { v.disableRemotePlayback = true; } catch (_) { }
    v.src = URL.createObjectURL(ms);
    ms.addEventListener('sourceopen', () => {
      let sb; try { sb = ms.addSourceBuffer(ivMime(key)); } catch (e) { onFail(e); return; }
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
/* 2026-12-26 필름 입자: 영상에 구워 넣으면 용량의 2/3를 먹어서, 입자 없는 영상을 틀고 화면에서 덧입힌다 (세기 σ≈3/255, 초당 30번 자리만 옮김) */
function ivGrain(w, v) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), g = new Float32Array(N * N), b = new Float32Array(N * N); let q = 7;
  const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < g.length; i++) g[i] = rnd() + rnd() + rnd() - 1.5;
  for (const [A, B, st] of [[g, b, 1], [b, g, N]]) for (let i = 0; i < N * N; i++) { const y = i / N | 0, h = i % N, f = k => st === 1 ? A[y * N + (h + k + N) % N] : A[((y + k + N) % N) * N + h]; B[i] = f(0) * .4 + (f(1) + f(-1)) * .24 + (f(2) + f(-2)) * .06; }
  let sd = 0; for (let i = 0; i < g.length; i++) sd += g[i] * g[i]; sd = Math.sqrt(sd / g.length);
  for (let i = 0; i < g.length; i++) { const k = g[i] / sd * 3.2, o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = k > 0 ? 255 : 0; im.data[o + 3] = Math.min(8, Math.round(Math.abs(k))); }
  x.putImageData(im, 0, 0); const bx = document.createElement('div'), la = document.createElement('div'); bx.id = 'ivGrain'; bx.style.cssText = 'position:absolute;overflow:hidden;pointer-events:none'; la.style.cssText = 'position:absolute;left:0;top:0;will-change:transform;background-image:url(' + c.toDataURL('image/png') + ')';
  bx.appendChild(la); v.after(bx); let T = N, t0 = 0, n = 0, W = 0, H = 0;
  const fit = () => { const vw = v.videoWidth || 1920, vh = v.videoHeight || 1080, k = Math.min(w.clientWidth / vw, w.clientHeight / vh); W = w.clientWidth; H = w.clientHeight; T = N * k;
    bx.style.width = vw * k + 'px'; bx.style.height = vh * k + 'px'; bx.style.left = (W - vw * k) / 2 + 'px'; bx.style.top = (H - vh * k) / 2 + 'px'; la.style.width = vw * k + T + 'px'; la.style.height = vh * k + T + 'px'; la.style.backgroundSize = T + 'px ' + T + 'px'; };
  const go = t => { if (!bx.isConnected) return; requestAnimationFrame(go); if (t - t0 < 30 || v.paused) return; t0 = t; if (W !== w.clientWidth || H !== w.clientHeight) fit(); n++; la.style.transform = 'translate3d(' + -(n * 197 % N) / N * T + 'px,' + -(n * 311 % N) / N * T + 'px,0)'; };
  v.addEventListener('loadedmetadata', fit); fit(); requestAnimationFrame(go);
}
function playIntro(after, key) {
  key = IV_SRC[key] ? key : 'intro'; const nm = IV_SRC[key].name || '인트로 영상';
  if (document.getElementById('ivWrap')) return;
  const w = document.createElement('div'); w.id = 'ivWrap';
  w.innerHTML = '<video id="ivVid" playsinline preload="auto"></video><div id="ivLoad">' + nm + '을 불러오는 중…</div><button id="ivSkip">건너뛰기 ▶</button><button id="ivSound" hidden>🔊 소리 켜기</button>';
  const st = document.createElement('style'); st.id = 'ivCss';
  st.textContent = '#ivWrap{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center}'
    + '#ivWrap video{width:100%;height:100%;object-fit:contain;background:#000}'
    + '#ivWrap button{position:absolute;font:600 15px/1 sans-serif;color:#f0e2c4;background:rgba(20,16,12,.62);border:1px solid rgba(220,190,130,.55);border-radius:6px;padding:10px 16px;cursor:pointer}'
    + '#ivSkip{right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,env(safe-area-inset-bottom,0px))}'
    + '#ivLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:600 15px/1.4 sans-serif;color:#e8d6ae;letter-spacing:.04em;text-shadow:0 1px 4px #000;pointer-events:none}'
    + '#ivSound{left:max(18px,env(safe-area-inset-left,0px));bottom:max(18px,env(safe-area-inset-bottom,0px))}';
  if (!document.getElementById('ivCss')) document.head.appendChild(st);
  document.body.appendChild(w);
  const v = w.querySelector('video'); if (IV_SRC[key].grain) try { ivGrain(w, v); } catch (_) { }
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
  if (ivUseParts()) { const live = ivAttach(v, ac.signal, k => { if (ld && !ld.hidden) ld.textContent = nm + '을 불러오는 중… ' + Math.round(k * 100) + '%'; }, e => { console.warn('intro parts', e); end(false); }, key);
    if (!live) return; }
  else v.src = IV_SRC[key].url;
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
