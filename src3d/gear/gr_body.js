/* ===== 장비 외형 시험 (2026-12-22) ===============================================================================
   이단심판관의 몸·투구·무기를 3D로 두고, 장비를 바꾸는 순간에만 기기가 8방향 서기·걷기 그림을 새로 그려 저장한다.
   그 뒤로는 지금까지처럼 저장된 그림만 쓰므로 움직일 때 부담은 그대로다. 투구는 머리뼈, 무기는 손뼈에 붙는다.
   동작(뼈 움직임)은 미리 계산해 묶음에 넣어 두었고, 3D 라이브러리 없이 WebGL로 직접 그린다.
   아직 서기·걷기만 있으므로 공격·스킬 동안에는 원래 그림이 나온다. 설정 → 장비 외형 시험에서 켜고 끈다 */
const GRX = { p: null, d: null, cur: null, key: '', busy: '', ms: 0, on: false, err: '', n: 0 };
const GR_BLOB = '687eaa13fce0c1b17e9b853f731351bb';
const GR_HELM = [['', '맨머리'], ['steel', '강철 투구'], ['plume', '붉은 깃 황금 투구'], ['glad', '검투사 투구']], GR_WEAP = [['mace', '향로 철퇴'], ['sword', '장검']];
const GR_DIR = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 };
const GR_CW = 176, GR_CH = 190, GR_AX = 88, GR_AY = 158, GR_PX = 133;   // 한 칸 크기, 발 위치, 캐릭터 키(그림 점)
function grLoad() { if (GRX.p) return GRX.p; const gh = /github\.io$|^127\.|^localhost$/.test(location.hostname);
  return GRX.p = fetch(!gh && GR_BLOB ? '/_blob/' + GR_BLOB : 'anim/gear_inq.wasm').then(r => { if (!r.ok) throw new Error('gear ' + r.status); return r.arrayBuffer(); }).then(async b => {
    const u = ivUnwrap(b), dv = new DataView(u.buffer, u.byteOffset), L = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + L))), F = k => { const [o, n] = h[k]; return u.slice(4 + L + o, 4 + L + o + n); };
    const M = JSON.parse(new TextDecoder().decode(F('man.json'))), img = k => new Promise((ok, no) => { const im = new Image(), l = URL.createObjectURL(new Blob([F(k)], { type: 'image/webp' })); im.onload = () => ok(im); im.onerror = no; im.src = l; });
    const mesh = async (k, m) => ({ ...m, pos: F(k + '.pos'), nor: F(k + '.nor'), uv: F(k + '.uv'), idx: F(k + '.idx'), J: h[k + '.J'] && F(k + '.J'), W: h[k + '.W'] && F(k + '.W'), tex: await img(k + '.webp') });
    const D = { body: await mesh('body', M.body), item: {}, clip: {} }; for (const k in M.item) D.item[k] = await mesh(k, M.item[k]);
    for (const c in M.clip) D.clip[c] = { ...M.clip[c], skin: new Float32Array(F(c + '.skin').buffer), Head: new Float32Array(F(c + '.Head').buffer), R_Wrist: new Float32Array(F(c + '.R_Wrist').buffer) };
    return GRX.d = D; }).catch(e => { GRX.p = null; throw e; }); }
const GR_VS = `attribute vec3 aP; attribute vec3 aN; attribute vec2 aT; attribute vec4 aJ; attribute vec4 aW; uniform vec4 uB[81]; uniform vec4 uM[3]; uniform float uS; uniform mat4 uV; uniform vec2 uY; varying vec3 vN; varying vec2 vT;
vec3 bn(float j, vec4 p){ int i = int(j + .5) * 3; return vec3(dot(uB[i], p), dot(uB[i + 1], p), dot(uB[i + 2], p)); }
void main(){ vec4 p = vec4(aP, 1.), n = vec4(aN, 0.); vec3 q, m;
 if (uS > .5) { q = bn(aJ.x, p) * aW.x + bn(aJ.y, p) * aW.y + bn(aJ.z, p) * aW.z + bn(aJ.w, p) * aW.w; m = bn(aJ.x, n) * aW.x + bn(aJ.y, n) * aW.y + bn(aJ.z, n) * aW.z; }
 else { q = vec3(dot(uM[0], p), dot(uM[1], p), dot(uM[2], p)); m = vec3(dot(uM[0], n), dot(uM[1], n), dot(uM[2], n)); }
 vec3 r = vec3(q.x * uY.x + q.z * uY.y, q.y, -q.x * uY.y + q.z * uY.x); vN = vec3(m.x * uY.x + m.z * uY.y, m.y, -m.x * uY.y + m.z * uY.x); vT = aT; gl_Position = uV * vec4(r, 1.); }`;
const GR_FS = `precision mediump float; varying vec3 vN; varying vec2 vT; uniform sampler2D uT; uniform float uG;
void main(){ vec3 n = normalize(vN), a = texture2D(uT, vT).rgb; a *= a; vec3 l = normalize(vec3(-.55, .8, .62)), v = vec3(0., .5, .866), h = normalize(l + v);
 float d = max(dot(n, l), 0.), s = pow(max(dot(n, h), 0.), 26.), r = pow(1. - max(dot(n, v), 0.), 3.) * max(n.y * .5 + .6, 0.);
 vec3 c = a * (mix(vec3(.24, .2, .22), vec3(.5, .48, .52), n.y * .5 + .5) + vec3(1.75, 1.6, 1.56) * d) + vec3(1., .9, .86) * (s * uG + r * .1 * (.35 + a));
 c = sqrt(c / (1. + c * .16)); c = mix(c, c * c * (3. - 2. * c), .45); gl_FragColor = vec4(c, 1.); }`;
function grGL() { const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) throw new Error('이 기기에서 3D를 쓸 수 없습니다');
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, GR_VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, GR_FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
  const U = {}, A = {}; for (const k of ['uB', 'uM', 'uS', 'uV', 'uY', 'uT', 'uG']) U[k] = g.getUniformLocation(pr, k); for (const k of ['aP', 'aN', 'aT', 'aJ', 'aW']) A[k] = g.getAttribLocation(pr, k);
  const buf = (t, d) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; };
  const up = m => { const o = { m, p: buf(g.ARRAY_BUFFER, m.pos), n: buf(g.ARRAY_BUFFER, m.nor), t: buf(g.ARRAY_BUFFER, m.uv), i: buf(g.ELEMENT_ARRAY_BUFFER, m.idx), J: m.J && buf(g.ARRAY_BUFFER, m.J), W: m.W && buf(g.ARRAY_BUFFER, m.W), x: g.createTexture() };
    g.bindTexture(g.TEXTURE_2D, o.x); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m.tex); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return o; };
  const at = (l, b, n, t, nm) => { if (l < 0) return; if (!b) { g.disableVertexAttribArray(l); g.vertexAttrib4f(l, 0, 0, 0, 0); return; } g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, t, nm, n === 3 && t === g.BYTE ? 4 : 0, 0); };
  const bind = o => { at(A.aP, o.p, 3, g.FLOAT, false); at(A.aN, o.n, 3, g.BYTE, true); at(A.aT, o.t, 2, g.UNSIGNED_SHORT, true); at(A.aJ, o.J, 4, g.UNSIGNED_BYTE, false); at(A.aW, o.W, 4, g.UNSIGNED_BYTE, true); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.i); g.bindTexture(g.TEXTURE_2D, o.x); };
  return { cv, g, U, up, bind }; }
const grBmp = c => { const f = () => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; }; if (!window.createImageBitmap) return Promise.resolve(f()); return createImageBitmap(c).catch(f); };
// 장비 구성 하나를 8방향 × (서기 · 걷기)로 그린다. 방향 하나를 그릴 때마다 한 프레임씩 쉬어 화면이 멈추지 않게 한다
async function grBake(helm, weap, slow) { const D = await grLoad(), t0 = performance.now(); let work = 0; const G = grGL(), { g, U, cv } = G; const out = {};
  try { const B = G.up(D.body), its = [helm, weap].filter(k => k && D.item[k]).map(k => G.up(D.item[k])), cols = 8; cv.width = GR_CW * cols; cv.height = GR_CH * 2;
    g.enable(g.DEPTH_TEST); g.enable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0);
    // 발밑을 원점으로, 30도 위에서 내려다보는 평행 투영. 세상 1칸 = GR_PX / (키가 화면에 비치는 길이)
    const el = Math.PI / 6, ce = Math.cos(el), se = Math.sin(el), K = GR_PX / 1.02, a = 2 * K / GR_CW, b = 2 * K / GR_CH, ox = 2 * GR_AX / GR_CW - 1, oy = 1 - 2 * GR_AY / GR_CH, fy = D.foot || (D.foot = grFoot(D));
    const V = new Float32Array([a, 0, 0, 0, 0, b * ce, -se * .3, 0, 0, -b * se, -ce * .3, 0, ox, oy - fy * b * ce, 0, 1]); g.uniformMatrix4fv(U.uV, false, V); g.uniform1i(U.uT, 0);
    for (const c of ['idle', 'walk']) { const C = D.clip[c]; for (const d in GR_DIR) { const w0 = performance.now(), y = GR_DIR[d] * Math.PI / 4; g.uniform2f(U.uY, Math.cos(y), Math.sin(y)); g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
        const each = f => { for (let i = 0; i < C.n; i++) { const X = (i % cols) * GR_CW, Y = (1 - (i / cols | 0)) * GR_CH; g.viewport(X, Y, GR_CW, GR_CH); g.scissor(X, Y, GR_CW, GR_CH); f(i); } };
        G.bind(B); g.uniform1f(U.uS, 1); g.uniform1f(U.uG, .16); each(i => { g.uniform4fv(U.uB, C.skin.subarray(i * C.bones * 12, (i + 1) * C.bones * 12)); const R = D.body.ranges; if (helm) g.drawElements(g.TRIANGLES, R[0][1], g.UNSIGNED_SHORT, R[0][0] * 2); else g.drawElements(g.TRIANGLES, R[0][1] + R[1][1], g.UNSIGNED_SHORT, 0); });
        for (const o of its) { G.bind(o); g.uniform1f(U.uS, 0); g.uniform1f(U.uG, .55); const m = C[o.m.bone]; each(i => { g.uniform4fv(U.uM, m.subarray(i * 12, i * 12 + 12)); g.drawElements(g.TRIANGLES, o.m.ranges[0][1], g.UNSIGNED_SHORT, 0); }); }
        if (g.isContextLost()) throw new Error('그래픽 메모리가 부족합니다');
        out[c + '_' + d] = { ax: GR_AX, ay: GR_AY + 4, fw: GR_CW, fh: GR_CH, n: C.n, ms: c === 'walk' ? 50 : 110, cols, img: await grBmp(cv) }; work += performance.now() - w0;
        if (slow !== 0) await new Promise(r => requestAnimationFrame(r)); } }
  } finally { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.width = cv.height = 1; }
  return { sheets: out, ms: work, all: performance.now() - t0 }; }
function grFoot(D) { let lo = 9; const C = D.clip.idle, b = D.body, P3 = new Float32Array(b.pos.buffer), S = C.skin; for (let i = 0; i < b.n; i += 3) { let y = 0; for (let q = 0; q < 4; q++) { const w = b.W[i * 4 + q] / 255; if (!w) continue; const o = b.J[i * 4 + q] * 12 + 4; y += w * (S[o] * P3[i * 3] + S[o + 1] * P3[i * 3 + 1] + S[o + 2] * P3[i * 3 + 2] + S[o + 3]); } if (y < lo) lo = y; } return lo; }
async function grSet(helm, weap) { const key = (helm || 'x') + '_' + (weap || 'x'); GRX.want = key; if (GRX.key === key && GRX.cur) return GRX.cur; if (GRX.busy) { GRX.next = [helm, weap]; return null; } GRX.busy = key; GRX.err = '';
  try { const r = await grBake(helm, weap), base = 'grx' + (++GRX.n), old = GRX.base; for (const k in r.sheets) { const [c, d] = k.split('_'); A8[`${base}_${c}_${d}`] = r.sheets[k]; }
    GRX.cur = r; GRX.key = key; GRX.base = base; GRX.ms = r.ms; GRX.all = r.all; if (old) for (const k of Object.keys(A8)) if (k.startsWith(old + '_')) { const i = A8[k].img; delete A8[k]; if (i && i.close) setTimeout(() => i.close(), 500); }
    return r; } catch (e) { GRX.err = String(e && e.message || e).slice(0, 120); GRX.on = false; console.warn('gear', e); return null; }
  finally { GRX.busy = ''; const q = GRX.next; GRX.next = null; if (q) grSet(q[0], q[1]); } }
// 장착한 투구의 등급에 따라 모습이 정해진다: 없음 → 맨머리, 노말·희귀 → 강철, 에픽 → 깃 투구, 전설·신화·세트 → 검투사
function grWorn() { const h = P && P.gear && P.gear.head; if (!h) return ''; const r = h.rar || 0; return r >= 3 ? 'glad' : r >= 2 ? 'plume' : 'steel'; }
const grOptOn = () => { try { return localStorage.getItem('lg-gear3d') === '1'; } catch (_) { return !!GRX.opt; } };
function grOpt(v) { GRX.opt = v; try { localStorage.setItem('lg-gear3d', v ? '1' : '0'); } catch (_) { } GRX.on = v; if (v) GRX.chk = 0; }
GRX.on = grOptOn();
setInterval(() => { try { if (!GRX.on || !started || !P || P.cls !== 'priest' || P.form !== 1 || GRX.pan || GRX.err) return; grSet(grWorn(), 'mace'); } catch (_) { } }, 400);
{ const D0 = drawA8; drawA8 = function (c, base, act, f, x, y, sdx, sdy, o) { if (base === 'char_priest_1' && GRX.on && !GRX.pan && GRX.base && (act === 'walk' || act === 'idle')) { const o2 = Object.assign({}, o, { look: null, rot: 0 }); return D0.call(this, c, GRX.base, act, f, x, y, sdx, sdy, o2); } return D0.apply(this, arguments); }; }
/* 시험 창: 투구와 무기를 골라 바로 갈아 끼워 보고, 이 기기에서 준비에 걸린 시간을 보여 준다 */
function grPanel() { GRX.pan = 1; const st = { h: GRX.ph ?? (grWorn() || 'steel'), w: GRX.pw || 'mace' }, ds = Object.keys(GR_DIR), dv = { S: [0, 1], SE: [1, 1], E: [1, 0], NE: [1, -1], N: [0, -1], NW: [-1, -1], W: [-1, 0], SW: [-1, 1] }, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const body = `<div class="grx"><canvas id="grCv" width="720" height="560"></canvas><p id="grMsg">준비하는 중…</p><div class="grr"><b>투구</b>${GR_HELM.map(([k, n]) => `<button class="btn" data-gh="${k}">${n}</button>`).join('')}</div><div class="grr"><b>무기</b>${GR_WEAP.map(([k, n]) => `<button class="btn" data-gw="${k}">${n}</button>`).join('')}</div><div class="grr"><b>동작</b><button class="btn" data-ga="walk">걷기</button><button class="btn" data-ga="idle">서기</button></div><small>내 이단심판관에 적용하면 장착한 투구 등급에 따라 모습이 바뀝니다(노말·희귀 강철, 에픽 붉은 깃, 전설 이상 검투사). 아직 서기와 걷기만 있어서, 공격과 스킬 동안에는 원래 모습이 나옵니다.</small></div>`;
  let act = 'walk'; const close = () => { GRX.pan = 0; GRX.ph = st.h; GRX.pw = st.w; closeDialog(); };
  const acts = () => [{ label: GRX.on ? '내 캐릭터 적용 끄기' : '내 캐릭터에 적용', fn: () => { GRX.err = ''; grOpt(!GRX.on); toast(GRX.on ? '장비 외형을 켰습니다. 이단심판관으로 걸으면 보입니다' : '장비 외형을 껐습니다'); close(); } }, { label: '닫기', ghost: true, fn: close }];
  showDialog('장비 외형 시험', '이단심판관', body, acts());
  const cv = $('grCv'), g = cv.getContext('2d'), msg = $('grMsg');
  const mark = () => { document.querySelectorAll('.grx [data-gh]').forEach(b => b.classList.toggle('on', b.dataset.gh === st.h)); document.querySelectorAll('.grx [data-gw]').forEach(b => b.classList.toggle('on', b.dataset.gw === st.w)); document.querySelectorAll('.grx [data-ga]').forEach(b => b.classList.toggle('on', b.dataset.ga === act)); };
  const go = async () => { mark(); msg.textContent = '새 모습을 그리는 중…'; await grSet(st.h, st.w); const t = () => { if (GRX.busy) return setTimeout(t, 60); msg.textContent = GRX.err ? '이 기기에서는 준비하지 못했습니다: ' + GRX.err : `이 기기에서 준비 ${(GRX.all / 1000).toFixed(2)}초 (그리기 ${(GRX.ms / 1000).toFixed(2)}초)`; }; t(); };
  document.querySelector('.grx').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gh != null) { st.h = b.dataset.gh; go(); } else if (b.dataset.gw) { st.w = b.dataset.gw; go(); } else if (b.dataset.ga) { act = b.dataset.ga; mark(); } };
  const draw = () => { if (!cv.isConnected || $('dialog').hidden) { if (GRX.pan) { GRX.pan = 0; GRX.ph = st.h; GRX.pw = st.w; } return; } requestAnimationFrame(draw); const t = performance.now(); g.clearRect(0, 0, 720, 560); if (!GRX.base) return;
    const one = (d, x, y, s) => { const [a, b] = dv[d]; g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 17 * s, 7 * s, 0, 0, 7); g.fill(); g.restore(); drawA8(g, GRX.base, act, act === 'walk' ? t / 50 : t / 110, x, y, a, b, { scale: s }); };
    one(ds[Math.floor(t / 1100) % 8], 360, 296, 4); ds.forEach((d, i) => one(d, 52 + i * 88, 500, 1.55)); }; draw(); go(); }
{ const os1 = openSettings; openSettings = function () { const r = os1.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stGear')) { const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = '<div class="r"><div><b>장비 외형 시험</b><small>투구와 무기를 갈아 끼운 모습을 미리 봅니다</small></div><button class="btn" id="stGear">열기</button></div>'; box.prepend(c); document.getElementById('stGear').onclick = grPanel; } } catch (e) { console.warn('gear set', e); }
    return r; }; }
{ const s = document.createElement('style'); s.textContent = '.grx{display:flex;flex-direction:column;gap:8px;align-items:stretch}.grx canvas{width:100%;max-width:520px;align-self:center;border-radius:8px;background:radial-gradient(circle at 50% 42%,#6f5b43,#2a2118 78%)}.grx p{margin:0;text-align:center;font-weight:700}.grr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.grr b{min-width:34px}.grr .btn{min-height:40px;padding:6px 10px}.grr .btn.on{outline:2px solid #ffc46a;outline-offset:-2px}.grx small{opacity:.8}'; document.head.appendChild(s); }

/* 메인 화면에서 여는 설정: 창이 메인 화면 위로 오게 하고, 게임 안에서만 쓰는 '메뉴로' 단추는 감춘다 */
{ const s = document.createElement('style'); s.textContent = 'body.flset #dialog{z-index:70}body.flset #dialog .set2 .card:has(#stNick){display:none}@media (max-height:560px){.grx canvas{width:auto;height:44vh;max-width:100%}}'; document.head.appendChild(s);
  const on = () => { const m = document.getElementById('flMain'); return !started && m && !m.hidden; };
  const sd = showDialog; showDialog = function (t, u, b, a) { const f = on(); document.body.classList.toggle('flset', !!f); return sd.call(this, t, u, b, f && Array.isArray(a) ? a.filter(x => x.label !== '메뉴로') : a); }; }
/* 휴대폰 로딩 멈춤 (2026-12-22): 휴대폰은 서기·걷기·기본 공격 그림만 먼저 받고 나머지는 쓸 때 받는데, 로딩 막대는 전체 그림 수를 세고 있어서
   23~59%에서 멈춘 채 30초 제한까지 기다렸다. 실제로 받기로 한 그림만 세고, 4초 동안 더 들어오는 것이 없으면 기다리지 않고 들어간다 */
{ const p0 = a8Progress, W = { pre: '', d: -1, t: 0 }; a8Progress = function (pre) { if (!A8_MOB() || !/^char_[a-z]+_$/.test(pre)) return p0.apply(this, arguments);
    const ks = Object.keys(A8_MAN).filter(k => k.startsWith(pre) && /_(idle|walk|move|atk|atk2)_[A-Z]+$/.test(k)), d = ks.filter(k => A8_ST[k] >= 2).length, now = performance.now();
    if (W.pre !== pre || W.d !== d || now - W.last > 1500) { W.pre = pre; W.d = d; W.t = now; } W.last = now; return now - W.t > 4000 ? [ks.length, ks.length] : [d, ks.length]; }; }
