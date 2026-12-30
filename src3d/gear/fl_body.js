/* ===== 2026-12-15 시작 흐름: 메인 → 인트로 영상 → 직업 선택 → 이름 → 마을 =====
   첫 화면엔 '플레이하기' 하나만(2026-12-27). 처음이면 영상(건너뛰기 가능) 뒤에 직업을 고르고 이름을 정하면 마을로 들어간다.
   저장된 캐릭터가 있으면 영상 없이 캐릭터 화면으로 가고, 저장된 카드가 맨 앞에 온다. 정한 이름은 Q.pname에 저장되어 아래 정보줄에 나온다.
   자동 점검(navigator.webdriver)에선 이름 창 없이 예전처럼 바로 시작한다. */
const FL = { seen: false, naming: false };
{ const st = document.createElement('style');
  st.textContent =
    '.intro.mMain .lede,.intro.mMain .csel{display:none!important}'
  + '.intro .flBtns{display:none;flex-direction:column;gap:12px;margin-top:34px;width:min(320px,80vw)}.intro.mMain .flBtns{display:flex}'
  + '.flBtn{font:700 18px/1 var(--display);letter-spacing:.12em;color:#f3dfae;padding:15px 18px;border-radius:8px;cursor:pointer;'
  + 'background:linear-gradient(180deg,rgba(62,46,24,.95),rgba(26,19,10,.96));border:1px solid #9c7a42;box-shadow:inset 0 1px 0 rgba(255,230,170,.18),0 6px 18px rgba(0,0,0,.45);transition:transform .12s,filter .12s}'
  + '.flBtn:hover{filter:brightness(1.15);transform:translateY(-1px)}.flBtn.sub{font-size:15px;color:#d8c69c;background:rgba(20,15,9,.8)}'
  + '.flBack{display:none;margin:0 0 10px;font:600 13px/1 sans-serif;color:#d8c69c;background:none;border:1px solid #6b5330;border-radius:6px;padding:8px 12px;cursor:pointer}.intro.mSel .flBack{display:inline-block}'
  + '.intro.mCont .card:not(.saved){display:none}'
  + '#cards .card .cact:not([hidden]){position:absolute;inset:0;width:auto;height:auto;margin:0;padding:0 8px;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;background:rgba(6,5,8,.62);z-index:6;transform:none}#cards .card .cact .btn{flex:0 1 auto;width:auto;height:auto;min-height:40px;white-space:nowrap;writing-mode:horizontal-tb;font-size:14px;line-height:1;padding:10px 12px;margin:0}'
  + '#flName{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(4,4,6,.72)}'
  + '#flName .nb{width:min(380px,90vw);padding:24px 22px 20px;border-radius:12px;background:linear-gradient(180deg,rgba(46,34,20,.97),rgba(18,13,8,.98));border:1px solid #8c6c3e;box-shadow:0 12px 40px rgba(0,0,0,.6);text-align:center;color:#e8dcc0}'
  + '#flName h3{margin:0 0 6px;font:700 20px/1.2 var(--display);color:#ecd08f}#flName p{margin:0 0 16px;font-size:13px;color:#c9b48a}'
  + '#flName .row{display:flex;gap:8px}#flName input{flex:1;min-width:0;font:600 18px/1 sans-serif;padding:12px;border-radius:8px;border:1px solid #6b5330;background:#0d0a07;color:#f3e6c6;text-align:center}'
  + '#flName .dice{width:48px;font-size:20px;border-radius:8px;border:1px solid #6b5330;background:#1a140c;color:#ecd08f;cursor:pointer}'
  + '#flName .err{min-height:18px;margin-top:8px;font-size:12px;color:#ff9a7a}#flName .go{margin-top:8px;width:100%}';
  document.head.appendChild(st);
}
const FL_NAMES = ['아론', '에녹', '세라', '노아', '레아', '하엘', '이든', '루엘', '에단', '미카', '사라', '요엘', '다엘', '라헬', '엘리', '하람'];
function flSetMode(m) {
  const box = document.querySelector('#intro .intro'); if (!box) return;
  box.classList.toggle('mMain', m === 'main'); box.classList.toggle('mSel', m !== 'main'); box.classList.toggle('mCont', m === 'cont');
  document.querySelectorAll('#cards .card').forEach(cd => { const p = cd.querySelector('[data-pick]'); cd.classList.toggle('saved', !!(p && SAVES[p.dataset.pick])); const c = cd.querySelector('[data-cont]'); if (c) c.textContent = '플레이하기'; });
  { const g = $('cards'); if (g && m !== 'main') [...g.querySelectorAll('.card.saved')].reverse().forEach(c => g.insertBefore(c, g.firstChild)); }
  if (m !== 'main') { const cs = box.querySelector('.csel'); if (cs) cs.scrollIntoView({ block: 'nearest' }); }
}
const flAny = () => typeof SAVES === 'object' && Object.keys(SAVES || {}).length > 0;
function flPlay() {   // 플레이하기: 저장된 캐릭터가 있으면 캐릭터 화면으로, 없으면 인트로 영상부터
  flMainShow(false); if (flAny()) { FL.seen = false; flSetMode('new'); return; }
  const m = FLM.muted && FLM.muted(); FL.seen = true; flMusic(false); playIntro(() => { flSetMode('new'); if (FLM.muted && !m) flMusic(true); });
}
function flInit() {
  const box = document.querySelector('#intro .intro'); if (!box || box.querySelector('.flBtns')) return;
  const head = box.firstElementChild;
  const b = document.createElement('div'); b.className = 'flBtns';
  b.innerHTML = '<button class="flBtn" id="flNew">플레이하기</button>';
  head.appendChild(b);
  const back = document.createElement('button'); back.className = 'flBack'; back.textContent = '◀ 처음으로';
  const cs = box.querySelector('.csel'); if (cs) cs.insertBefore(back, cs.firstChild);
  back.onclick = () => flSetMode('main');
  b.querySelector('#flNew').onclick = () => flPlay();
  flSetMode('main');
}
function flAskName(cls, done) {
  const cn = (CLASSES[cls] && CLASSES[cls].name) || '가디언';
  const w = document.createElement('div'); w.id = 'flName';
  w.innerHTML = `<div class="nb"><h3>가디언의 이름</h3><p>${cn}(으)로 하울 땅에 내려옵니다. 이름을 정해 주세요.</p>`
    + '<div class="row"><input id="flNm" maxlength="10" autocomplete="off" spellcheck="false"><button class="dice" id="flDice" title="다른 이름">🎲</button></div>'
    + '<div class="err" id="flErr"></div><button class="flBtn go" id="flGo">여정을 시작한다</button></div>';
  document.body.appendChild(w);
  const inp = w.querySelector('#flNm'); inp.value = FL_NAMES[Math.floor(Math.random() * FL_NAMES.length)];
  w.querySelector('#flDice').onclick = () => { let n; do n = FL_NAMES[Math.floor(Math.random() * FL_NAMES.length)]; while (n === inp.value); inp.value = n; inp.focus(); };
  const go = () => { const n = inp.value.trim().replace(/\s+/g, ' ');
    if (n.length < 1) { w.querySelector('#flErr').textContent = '이름을 한 글자 이상 적어 주세요.'; return; }
    if (n.length > 10) { w.querySelector('#flErr').textContent = '이름은 10글자까지예요.'; return; }
    w.remove(); done(n); };
  w.querySelector('#flGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); e.stopPropagation(); };
  setTimeout(() => { inp.focus(); inp.select(); }, 50);
}
// 이름 창은 카드를 누르는 순간 가로챈다 (startGame을 감싸면 다른 코드가 나중에 감싼 초기화가 건너뛰어진다)
document.addEventListener('click', e => {
  if (FL.naming || navigator.webdriver) return;
  const b = e.target.closest && e.target.closest('#cards [data-pick], #cards [data-new]'); if (!b) return;
  const k = b.dataset.pick || b.dataset.new;
  if (b.dataset.pick && SAVES[k]) return;            // a saved character: its 플레이하기/새로 시작 buttons show first
  if (b.dataset.new && !b.dataset.armed) return;     // '새로 시작' asks once more before it wipes the save
  e.stopPropagation(); e.preventDefault();
  flAskName(k, name => { FL.naming = true; try { startGame(k, null); } finally { FL.naming = false; }
    try { Q.pname = name; persist(); const h = $('hName'); if (h) h.textContent = name; } catch (_) { } });
}, true);
// the intro was already shown on the way in: in town just point to Orna
{ const sp1 = showPrologue; showPrologue = function () { if (FL.seen) { toast('광장 동쪽의 길잡이 오르나를 눌러 말을 걸어 보세요.'); return; } return sp1.apply(this, arguments); }; }
// the player's name in the info bar
{ const uh = updHud; updHud = function () { const r = uh.apply(this, arguments);
    try { const h = $('hName'); if (h && typeof Q === 'object' && Q && Q.pname && h.textContent !== Q.pname) { h.textContent = Q.pname; h.title = (CLASSES[P.cls] || {}).name || ''; } } catch (_) { }
    return r; }; }

/* ===== 메인 화면 (2026-12-15) =====
   전체 화면 배경: 일곱 악함의 가디언 앞에 홀로 선 가디언(인트로 영상의 한 컷을 앞뒤로 되감아 이은 10초 반복), 떠오르는 빛가루,
   가운데 인장과 LAST GUARDIAN 제목, 아래 메뉴(플레이하기 · 설정 · 인트로 영상). 처음 누를 때부터 1장 성 BGM이 흐르고,
   게임에 들어가면 서서히 꺼진다. */
const FLM = { aud: null, want: false };
{ const st = document.createElement('style');
  st.textContent =
    '#flMain{position:fixed;inset:0;z-index:60;overflow:hidden;background:#07080a;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;user-select:none}'
  + '#flMain[hidden]{display:none}'
  + '#flMain .bg{position:absolute;inset:-3%;width:106%;height:106%;object-fit:cover}'
  + '#flMain .rays{position:absolute;left:50%;top:36%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,150,.075) 0deg 5deg,rgba(255,214,150,0) 5deg 17deg);-webkit-mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.55) 28%,transparent 62%);mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.55) 28%,transparent 62%);animation:flRot 90s linear infinite;mix-blend-mode:screen;pointer-events:none}'
  + '@keyframes flRot{to{transform:rotate(360deg)}}'
  + '@keyframes flKen{from{transform:scale(1) translateX(0)}to{transform:scale(1.12) translateX(-1.5%)}}'
  + '#flMain .vg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 70% at 50% 45%,rgba(0,0,0,0) 0%,rgba(0,0,0,.18) 60%,rgba(0,0,0,.66) 100%),linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 25%,rgba(0,0,0,0) 72%,rgba(0,0,0,.55) 100%);pointer-events:none}'
  + '#flMain .mote{position:absolute;bottom:-10px;width:4px;height:4px;border-radius:50%;background:#ffe3a6;box-shadow:0 0 8px 2px rgba(255,210,130,.55);opacity:0;animation:flMote linear infinite;pointer-events:none}'
  + '@keyframes flMote{0%{transform:translate(0,0);opacity:0}12%{opacity:.85}85%{opacity:.6}100%{transform:translate(var(--dx),-105vh);opacity:0}}'
  + '#flMain .fog{position:absolute;left:-50%;right:-50%;bottom:8%;height:42%;background:radial-gradient(ellipse 30% 60% at 30% 60%,rgba(200,200,205,.16),transparent 70%),radial-gradient(ellipse 35% 55% at 75% 50%,rgba(210,210,215,.13),transparent 70%);animation:flFog 38s ease-in-out infinite alternate;pointer-events:none}'
  + '@keyframes flFog{from{transform:translateX(-6%)}to{transform:translateX(6%)}}'
  + '@media (orientation:portrait){#flMain .bg{object-position:50% 50%}}'
  + '#flMain .hd{position:relative;margin-top:44vh;display:flex;flex-direction:column;align-items:center;text-align:center;animation:flIn 2.2s ease both}'
  + '@keyframes flIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'
  + '#flMain .hd h1{margin:6px 0 0;font-size:clamp(46px,min(9.5vw,12.5vh),132px)!important;line-height:1;letter-spacing:.09em!important;background:linear-gradient(180deg,#fff4d2 0%,#ecd08f 48%,#a9772f 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 3px 12px rgba(0,0,0,.95)) drop-shadow(0 0 34px rgba(0,0,0,.7)) drop-shadow(0 0 22px rgba(255,200,120,.22))}'
  + '#flMain .hd .tag{margin-top:12px;font:500 clamp(14px,1.9vw,20px)/1.4 var(--display);letter-spacing:.32em;color:#d9c8a0;text-shadow:0 1px 6px #000}'
  + '#flMain .mn{position:absolute;left:max(5vw,24px);bottom:max(9vh,48px);display:flex;flex-direction:column;gap:12px;width:min(300px,78vw);animation:flIn 2.6s .5s ease both}'
  + '#flMain .mn .flBtn{background:linear-gradient(180deg,rgba(40,30,16,.78),rgba(14,10,6,.86));backdrop-filter:blur(3px)}'
  + '#flMain .ft{position:absolute;bottom:12px;left:0;right:0;text-align:center;font-size:11px;letter-spacing:.18em;color:rgba(220,205,170,.55)}'
  + '#flMain .snd{position:absolute;top:14px;right:16px;font-size:18px;background:rgba(10,8,5,.5);border:1px solid rgba(200,170,110,.4);border-radius:6px;color:#e8d6a8;width:40px;height:36px;cursor:pointer}'
  + '@media (max-height:620px){#flMain .ft{display:none}#flMain .hd{margin-top:38vh}#flMain .hd .tag{display:none}#flMain .mn{bottom:16px;width:min(240px,32vw);gap:8px}#flMain .mn .flBtn{padding:10px 8px;font-size:15px}}'
  + '@media (orientation:portrait){#flMain .hd{margin-top:36vh}#flMain .mn{left:0;right:0;margin:0 auto;bottom:max(5vh,28px);width:min(280px,76vw);gap:9px}#flMain .ft{display:none}}';
  document.head.appendChild(st);
}
function flMusic(on) {
  FLM.want = on;
  if (on) {
    if (FLM.aud) { FLM.aud.play().catch(() => { }); flFade(.42); return; }
    if (FLM.loading) return; FLM.loading = true;
    const use = (src, b) => { if (FLM.aud) return; const a = new Audio(b ? URL.createObjectURL(b) : src); a.loop = true; a.volume = 0; a.preload = 'auto'; FLM.aud = a;
      if (FLM.want) { a.play().catch(() => { }); flFade(.5); } };
    const old = () => { const I = typeof BGM_IDX === 'object' && BGM_IDX.c1keep; if (!I) return; if (I[2]) { fetch(I[2]).then(r => r.blob()).then(b => use(null, b)).catch(() => { }); return; }
      fetch('vo/bgm_pack.mp3', { headers: { Range: `bytes=${I[0]}-${I[0] + I[1] - 1}` } }).then(r => r.arrayBuffer().then(b => r.status === 206 ? b : b.slice(I[0], I[0] + I[1])))
        .then(b => use(null, new Blob([b], { type: 'audio/mpeg' }))).catch(() => { }); };
    // 메인 전용 웅장한 테마(3분, 반복): GitHub는 art/main_bgm.mp3, 아티팩트는 저장소 자산, 둘 다 없으면 예전 성채 음악
    const tryUrl = (u, next) => fetch(u, { method: 'HEAD' }).then(r => r.ok ? use(u) : next()).catch(next);
    void tryUrl; old();   // 새 테마가 기계음처럼 들려 예전 성채 음악으로 되돌림
  } else flFade(0);
}
function flFade(to) { const a = FLM.aud; if (!a) return; clearInterval(FLM.ft); FLM.ft = setInterval(() => { const v = a.volume + (to > a.volume ? .02 : -.03);
    if ((to > a.volume && v >= to) || (to <= a.volume && v <= to)) { a.volume = Math.max(0, Math.min(1, to)); clearInterval(FLM.ft); if (to === 0) a.pause(); } else a.volume = Math.max(0, Math.min(1, v)); }, 60); }
function flMainShow(on) { const m = $('flMain'); if (m) { m.hidden = !on; if (on && FLM.vRetry) setTimeout(FLM.vRetry, 0); } }
function flMainInit() {
  if ($('flMain') || !$('intro')) return;
  const m = document.createElement('div'); m.id = 'flMain';
  let motes = ''; for (let i = 0; i < 26; i++) motes += `<i class="mote" style="left:${(Math.random() * 100).toFixed(1)}%;--dx:${((Math.random() - .5) * 120).toFixed(0)}px;animation-duration:${(9 + Math.random() * 10).toFixed(1)}s;animation-delay:-${(Math.random() * 18).toFixed(1)}s;transform:scale(${(.5 + Math.random()).toFixed(2)})"></i>`;
  m.innerHTML = '<video class="bg" poster="art/main_bg.jpg" autoplay muted loop playsinline webkit-playsinline preload="auto"><source src="art/main_bg.mp4" type="video/mp4"><source src="/_blob/1f3bbf4508711c69f2a8e6c407a96d8e" type="video/mp4"></video><div class="fog"></div><div class="vg"></div>' + motes
    + '<div class="hd"><h1 class="lgT">LAST GUARDIAN</h1><div class="tag">일곱 보석과 마지막 가디언</div></div>'
    + '<div class="mn"><button class="flBtn" id="flmNew">플레이하기</button>'
    + '<button class="flBtn sub" id="flmSet">설정</button><button class="flBtn sub" id="flmIntro">인트로 영상</button></div>'
    + '<button class="snd" id="flmSnd" title="소리">🔊</button><div class="ft">쿼터뷰 액션 RPG · 프로토타입</div>';
  document.body.appendChild(m);
  // the last guardian before the seven: a 10 s there-and-back loop of the intro shot (fog drifting, cape in the wind)
  // the canvas animation always runs underneath; the real video fades in over it once it is actually playing
  // (where there is no video file, like the artifact, the canvas simply stays)
  const vb = m.querySelector('video.bg'); vb.style.opacity = 0; vb.style.transition = 'opacity 1.4s';
  const cbg = flCanvasBg(m, vb);
  vb.addEventListener('playing', () => { vb.style.opacity = 1; setTimeout(() => { if (cbg) cbg.stop = true; }, 1600); });
  vb.muted = true; vb.defaultMuted = true; vb.play().catch(() => { });
  // 절전 모드 등으로 자동 재생이 막히면 첫 터치·클릭에 다시 재생하고, 메인으로 돌아올 때도 다시 튼다
  const vRetry = () => { if (vb.paused && !m.hidden) vb.play().catch(() => { }); };
  ['pointerdown', 'touchstart', 'keydown'].forEach(t => document.addEventListener(t, vRetry, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', vRetry); FLM.vRetry = vRetry;
  flFx(m);
  // music starts with the first touch (browsers block sound before it)
  let muted = false; try { muted = localStorage.getItem('lg-main-mute') === '1'; } catch (_) { }
  const snd = m.querySelector('#flmSnd'); snd.textContent = muted ? '🔇' : '🔊';
  const first = () => { m.removeEventListener('pointerdown', first, true); if (!muted && !m.hidden) flMusic(true); };
  m.addEventListener('pointerdown', first, true);
  snd.onclick = e => { e.stopPropagation(); muted = !muted; snd.textContent = muted ? '🔇' : '🔊'; try { localStorage.setItem('lg-main-mute', muted ? '1' : '0'); } catch (_) { } flMusic(!muted); };
  m.querySelector('#flmNew').onclick = () => flPlay();
  m.querySelector('#flmSet').onclick = () => openSettings();
  m.querySelector('#flmIntro').onclick = () => { flMusic(false); playIntro(() => { if (!muted) flMusic(true); }); };
  // leaving for the game: the title music fades out
  let wasIn = false; setInterval(() => { const inGame = $('intro').hidden; if (inGame && !wasIn) { flMusic(false); flMainShow(false); } wasIn = inGame; }, 300);
  FLM.muted = () => muted;
}
// '◀ 처음으로' goes back to the main screen
{ const sm = flSetMode; flSetMode = function (mode) { const r = sm.apply(this, arguments); if (mode === 'main') flMainShow(true); return r; }; }
setTimeout(() => { flInit(); if (!navigator.webdriver) flMainInit(); }, 0);

/* 영상을 못 불러오는 곳(아티팩트: 용량 한도·바깥 파일 금지)에선 같은 정지 그림을 캔버스로 직접 움직인다:
   천천히 다가가는 화면 · 거인들이 유령처럼 일렁임 · 후광이 숨 쉬듯 밝아짐 · 안개 세 겹이 서로 다른 속도로 흐름 */
function flCanvasBg(m, vb) {
  const cv = document.createElement('canvas'); cv.className = 'bg'; cv.style.animation = 'none'; vb.parentNode.insertBefore(cv, vb); const H0 = { stop: false };
  const img = new Image(); img.src = 'art/main_bg.jpg';
  const IW = 1920, IH = 1080;
  const HALO = [[174, 210], [420, 171], [684, 120], [978, 45], [1281, 120], [1533, 171], [1782, 216]];
  // fog textures: soft value noise, made once
  const fog = [0, 1, 2].map(k => { const w = 512, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = h * (.38 + Math.random() * .24), r = 30 + Math.random() * 60, a = .05 + Math.random() * .08;
      for (const ox of [-w, 0, w]) { const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, r); gr.addColorStop(0, `rgba(215,215,220,${a})`); gr.addColorStop(1, 'rgba(215,215,220,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y - r, r * 2, r * 2); } }
    g.globalCompositeOperation = 'destination-in'; const vm = g.createLinearGradient(0, 0, 0, h); vm.addColorStop(0, 'rgba(0,0,0,0)'); vm.addColorStop(.3, 'rgba(0,0,0,1)'); vm.addColorStop(.7, 'rgba(0,0,0,1)'); vm.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vm; g.fillRect(0, 0, w, h);
    return c; });
  const ctx2 = cv.getContext('2d'); let W = 0, H = 0, t0 = performance.now();
  const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); };
  size(); addEventListener('resize', size);
  const draw = (now) => {
    if (!document.body.contains(cv) || H0.stop) return;
    requestAnimationFrame(draw);
    if (m.hidden || !img.complete || !img.naturalWidth) return;
    const t = (now - t0) / 1000;
    // cover-fit, fixed camera
    const z = 1, s = Math.max(W / IW, H / IH) * z, dw = IW * s, dh = IH * s, ox = (W - dw) / 2, oy = (H - dh) / 2;   // 카메라는 고정, 장면만 움직임
    ctx2.clearRect(0, 0, W, H);
    // the seven: the upper part sways in thin strips, like something not quite of this world
    const split = 700, strip = 6;
    for (let y = 0; y < split; y += strip) { const k = 1 - y / split, dx = Math.sin(t * .9 + y * .021) * 3.4 * k + Math.sin(t * .37 + y * .007) * 2.6 * k;
      ctx2.drawImage(img, 0, y, IW, strip + 2, ox + dx * s, oy + y * s, dw, (strip + 2) * s); }
    ctx2.drawImage(img, 0, split, IW, IH - split, ox, oy + split * s, dw, (IH - split) * s);
    // halos breathe
    ctx2.globalCompositeOperation = 'lighter';
    HALO.forEach(([hx, hy], i) => { const a = .1 + .09 * (.5 + .5 * Math.sin(t * 1.1 + i * 1.7)), r = (i === 3 ? 95 : 70) * s, x = ox + hx * s, y = oy + hy * s;
      const gr = ctx2.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,236,200,${a})`); gr.addColorStop(1, 'rgba(255,236,200,0)'); ctx2.fillStyle = gr; ctx2.fillRect(x - r, y - r, r * 2, r * 2); });
    ctx2.globalCompositeOperation = 'source-over';
  };
  requestAnimationFrame(draw);
  return H0;
}

/* 메인 화면 효과 층 (영상·캔버스 둘 다 위에): 하늘을 흐르는 먹구름, 가끔 치는 번개와 번쩍임, 땅 위를 흐르는 안개 세 겹 */
function flFx(m) {
  const cv = document.createElement('canvas'); cv.className = 'fx'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const vg = m.querySelector('.vg'); m.insertBefore(cv, vg);
  const fogOld = m.querySelector('.fog'); if (fogOld) fogOld.remove();
  const mk = (w, h, n, y0, y1, r0, r1, col, a0, a1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    for (let i = 0; i < n; i++) { const x = Math.random() * w, y = h * (y0 + Math.random() * (y1 - y0)), r = r0 + Math.random() * (r1 - r0), a = a0 + Math.random() * (a1 - a0);
      for (const ox of [-w, 0, w]) { const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x + ox - r, y - r, r * 2, r * 2); } }
    g.globalCompositeOperation = 'destination-in'; const vm = g.createLinearGradient(0, 0, 0, h); vm.addColorStop(0, 'rgba(0,0,0,0)'); vm.addColorStop(.3, '#000'); vm.addColorStop(.7, '#000'); vm.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vm; g.fillRect(0, 0, w, h); return c; };
  const fogs = [0, 1, 2].map(() => mk(512, 256, 70, .38, .62, 30, 60, '220,220,226', .06, .13));
  const cloud = mk(768, 256, 50, .35, .65, 50, 110, '25,24,30', .14, .26);
  const g = cv.getContext('2d'); let W = 0, H = 0; const t0 = performance.now();
  const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); };
  size(); addEventListener('resize', size);
  let nextBolt = 4 + Math.random() * 4, bolt = null;
  const boltPath = () => { const pts = []; let x = W * (.15 + Math.random() * .7), y = 0; const L = H * (.22 + Math.random() * .18);
    while (y < L) { pts.push([x, y]); x += (Math.random() - .5) * W * .05; y += H * (.02 + Math.random() * .035); } pts.push([x, y]); return pts; };
  const draw = now => {
    if (!document.body.contains(cv)) return; requestAnimationFrame(draw);
    if (m.hidden) return;
    const t = (now - t0) / 1000, u = Math.max(W, H * 16 / 9) / 1920;
    g.clearRect(0, 0, W, H);
    // dark clouds rolling across the sky
    { const cw = cloud.width * u * 2.2, ch = cloud.height * u * 1.6; let x = (-(t * 18 * u) % cw + cw) % cw - cw; g.globalAlpha = .5; for (; x < W; x += cw) g.drawImage(cloud, x, -ch * .42, cw, ch); }
    // lightning: a jagged bolt in the sky and the whole scene flashing, every few seconds
    if (t > nextBolt) { bolt = { t, pts: boltPath() }; nextBolt = t + 6 + Math.random() * 7; }
    if (bolt) { const e = t - bolt.t, fl = e < .08 ? 1 : e < .16 ? .25 : e < .26 ? .8 : Math.max(0, 1 - (e - .26) / .5);
      if (fl <= 0 && e > .3) bolt = null;
      else { g.globalAlpha = fl * .22; g.fillStyle = '#dfe6ff'; g.fillRect(0, 0, W, H);
        if (e < .5) { g.globalAlpha = fl; g.strokeStyle = 'rgba(235,240,255,.95)'; g.lineWidth = 2.2 * u + 1; g.shadowColor = '#cfe0ff'; g.shadowBlur = 18 * u;
          g.beginPath(); bolt.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.shadowBlur = 0; } } }
    // fog in three layers, each at its own pace and direction
    [[.70, 34, .55, .9], [.58, -26, .4, 1.1], [.82, 46, .5, .8]].forEach(([yy, sp, al, sc], k) => { const f = fogs[k], fw = f.width * sc * u * 2.4, fh = f.height * sc * u * 1.3, y = H * yy - fh / 2;
      let x = ((t * sp * u) % fw + fw) % fw - fw; g.globalAlpha = al; for (; x < W; x += fw) g.drawImage(f, x, y, fw, fh); });
    g.globalAlpha = 1;
  };
  requestAnimationFrame(draw);
}

/* 게임 안에서 돌아오기: '처음 화면으로'는 메인 화면으로, 메뉴의 '캐릭터 선택으로'는 새 직업 선택 화면(저장된 캐릭터)으로 */
function flToMain() { flSetMode('main'); if (FLM.muted && !FLM.muted()) flMusic(true); }
{ const qb = $('quitBack'); if (qb) qb.addEventListener('click', e => { e.stopImmediatePropagation(); $('quitScr').hidden = true; flToMain(); }, true); }
{ const bs = backToSelect; backToSelect = function () { const r = bs.apply(this, arguments); try { flMainShow(false); flSetMode('new'); } catch (_) { } return r; }; }
/* ===== 2026-12-16 닉네임 바꾸기: 설정 창에서 언제든 바꿀 수 있고, 이름 없이 저장된 캐릭터로 들어오면 한 번 물어본다 ===== */
function flRename(first) {
  if (document.getElementById('flName')) return;
  const w = document.createElement('div'); w.id = 'flName';
  w.innerHTML = `<div class="nb"><h3>${first ? '가디언의 이름' : '닉네임 바꾸기'}</h3><p>${first ? '아직 이름이 없어요. 머리 위와 정보줄에 보일 이름을 정해 주세요.' : '머리 위와 정보줄에 보일 이름을 바꿉니다. (10글자까지)'}</p>`
    + '<div class="row"><input id="flNm" maxlength="10" autocomplete="off" spellcheck="false"><button class="dice" id="flDice" title="다른 이름">🎲</button></div>'
    + `<div class="err" id="flErr"></div><button class="flBtn go" id="flGo">${first ? '이 이름으로 하기' : '바꾸기'}</button>${first ? '' : '<button class="flBtn go sub" id="flNo" style="margin-top:6px">취소</button>'}</div>`;
  document.body.appendChild(w);
  const inp = w.querySelector('#flNm'); inp.value = (typeof Q === 'object' && Q && Q.pname) || FL_NAMES[Math.floor(Math.random() * FL_NAMES.length)];
  w.querySelector('#flDice').onclick = () => { let n; do n = FL_NAMES[Math.floor(Math.random() * FL_NAMES.length)]; while (n === inp.value); inp.value = n; inp.focus(); };
  const go = () => { const n = inp.value.trim().replace(/\s+/g, ' ');
    if (n.length < 1) { w.querySelector('#flErr').textContent = '이름을 한 글자 이상 적어 주세요.'; return; }
    if (n.length > 10) { w.querySelector('#flErr').textContent = '이름은 10글자까지예요.'; return; }
    w.remove(); try { Q.pname = n; persist(); const h = $('hName'); if (h) h.textContent = n; toast(`이제 ${n}(으)로 불려요`); } catch (_) { } };
  w.querySelector('#flGo').onclick = go; const no = w.querySelector('#flNo'); if (no) no.onclick = () => w.remove();
  inp.onkeydown = e => { if (e.key === 'Enter') go(); if (e.key === 'Escape' && !first) w.remove(); e.stopPropagation(); };
  ['keyup', 'keypress'].forEach(t => inp.addEventListener(t, e => e.stopPropagation()));
  setTimeout(() => { inp.focus(); inp.select(); }, 50);
}
{ const os2 = openSettings; openSettings = function () { const r = os2.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stNick')) { const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = `<div class="r"><div><b>닉네임</b><small>지금 이름: ${(Q && Q.pname) || '(없음)'}</small></div><button class="btn" id="stNick">바꾸기</button></div>`;
        box.insertBefore(c, box.firstChild); document.getElementById('stNick').onclick = () => { closeDialog(); flRename(false); }; } } catch (e) { console.warn('nick set', e); }
    return r; }; }
setInterval(() => { try { if (FL.askedNick || navigator.webdriver) return; const it = $('intro'); if (!it || !it.hidden || !P || !P.alive || typeof Q !== 'object' || !Q || Q.pname) return;
    if (!$('dialog').hidden || document.getElementById('ivWrap') || document.getElementById('flName')) return; FL.askedNick = true; setTimeout(() => flRename(true), 1500); } catch (_) { } }, 2000);
