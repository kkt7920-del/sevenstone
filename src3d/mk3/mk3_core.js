/* ===== 메카닉 기체와 합체 로봇 3D (2026-12-24) ==================================================================
   투구 → 정찰 드론·로봇 머리, 갑옷 → 리액터 전차·몸통, 장갑 → 로켓 포차·팔, 신발 → 캐터필러 탱크·다리, 무기 → 로봇 등 추진기.
   부위마다 낀 장비의 등급(노말 N · 희귀 R · 에픽 E · 전설 L · 신화 M · 세트 S)에 따라 모양과 색이 바뀐다.
   한 번 그린 장면은 쪽(1024) 안에 모아 두고 다시 쓴다. */
const MK3 = { d: {}, f: {}, pages: [], map: new Map(), n: 0, G: null, dead: 0, up: new Map(), ms: 0, made: 0 };
const MK3_PT = { head: 'h', torso: 't', arm: 'a', leg: 'l', back: 'b' };
// 칠, 바탕칠, 뼈대, 쇠, 장식, 고무, 빛, 유리, 탄두
const MK3_PAL = {
  N: [[.17, .39, .36], [.70, .68, .62], [.25, .26, .28], [.56, .57, .59], [.54, .41, .23], [.15, .15, .16], [.30, .88, 1], [.05, .09, .12], [.80, .27, .13]],
  R: [[.11, .23, .52], [.66, .70, .77], [.18, .21, .27], [.62, .67, .75], [.62, .69, .80], [.14, .15, .18], [.25, .72, 1], [.03, .06, .14], [.24, .56, 1]],
  E: [[.30, .14, .48], [.52, .45, .66], [.18, .15, .24], [.58, .53, .68], [.62, .53, .76], [.14, .12, .18], [.84, .38, 1], [.08, .03, .14], [.86, .44, 1]],
  L: [[.50, .11, .06], [.70, .42, .12], [.22, .15, .12], [.68, .54, .35], [.80, .58, .22], [.15, .12, .11], [1, .58, .14], [.12, .03, .02], [1, .45, .10]],
  M: [[.14, .12, .135], [.36, .06, .07], [.09, .08, .095], [.40, .36, .40], [.55, .12, .11], [.09, .085, .095], [1, .15, .09], [.10, .01, .01], [.62, .06, .05]],
  S: [[.08, .38, .28], [.76, .79, .77], [.29, .33, .34], [.66, .71, .71], [.78, .62, .30], [.17, .19, .19], [.30, 1, .62], [.02, .10, .07], [.22, .92, .58]] };
const MK3_MT = [.25, .20, .75, 1, 1, 0, 0, .9, .3], MK3_RG = [.42, .46, .46, .30, .26, .85, .5, .10, .35];   // 쇠 느낌, 거칠기
const MK3_VS = `attribute vec3 aP; attribute vec2 aM; attribute vec3 aN; attribute float aE; uniform float uQ; uniform vec4 uB[3]; uniform vec4 uC[9]; uniform float uR[9]; uniform mat4 uV, uL; uniform vec2 uY; varying vec3 vN, vO, vA, vS; varying vec4 vC; varying vec4 vK;
void main(){ vec4 p = vec4(aP * uQ, 1.); vec3 q = vec3(dot(uB[0], p), dot(uB[1], p), dot(uB[2], p)), m = vec3(dot(uB[0].xyz, aN), dot(uB[1].xyz, aN), dot(uB[2].xyz, aN));
 vec3 r = vec3(q.x * uY.x + q.z * uY.y, q.y, -q.x * uY.y + q.z * uY.x); vN = vec3(m.x * uY.x + m.z * uY.y, m.y, -m.x * uY.y + m.z * uY.x); int i = int(aM.x + .5); vC = uC[i]; vK = vec4(uR[i], aM.y / 255., aE, aM.x); vO = p.xyz; vA = aN; gl_Position = uV * vec4(r, 1.); vS = (uL * vec4(r, 1.)).xyz; }`;
const MK3_FS = `#extension GL_OES_standard_derivatives : enable
precision highp float; varying vec3 vN, vO, vA, vS; varying vec4 vC; varying vec4 vK; uniform sampler2D uS; uniform float uD, uF;
float hs(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1., 0., 0.)), f.x), mix(hs(i + vec3(0., 1., 0.)), hs(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hs(i + vec3(0., 0., 1.)), hs(i + vec3(1., 0., 1.)), f.x), mix(hs(i + vec3(0., 1., 1.)), hs(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
vec4 pk(float d){ vec4 e = fract(d * vec4(1., 255., 65025., 16581375.)); return e - e.yzww * vec4(1. / 255., 1. / 255., 1. / 255., 0.); }
float up(vec2 u){ return dot(texture2D(uS, u), vec4(1., 1. / 255., 1. / 65025., 1. / 16581375.)); }
float ln(float x, float w){ float a = abs(fract(x) - .5), d = max(fwidth(x), 1e-4); return 1. - smoothstep(w, w + d, .5 - a); }
void main(){
 if (uD > .5) { gl_FragColor = pk(clamp(vS.z * .5 + .5, 0., .999)); return; }
 vec3 n = normalize(vN), l = normalize(vec3(-.55, .8, .62)), v = vec3(0., .5, .866), h = normalize(l + v); float id = vK.w, ao = vK.y, me = vC.a, rg = vK.x; vec3 a = vC.rgb;
 if (id > 5.5 && id < 6.5) { float f = .55 + .45 * max(dot(n, v), 0.); vec3 c = mix(a, vec3(1.), .34 * f * f) * (.82 + .45 * f); gl_FragColor = vec4(min(c, vec3(1.)), 1.); return; }
 float q = ns(vO * 70.) * .6 + ns(vO * 170.) * .4, w = ns(vO * 13.) * .6 + ns(vO * 29.) * .4, pt = step(id, 1.5);
 vec3 g = abs(vA); vec2 u = g.y > g.x && g.y > g.z ? vO.xz : g.x > g.z ? vO.zy : vO.xy;   // 판과 판 사이의 이음선
 vec2 ce = u / vec2(.190, .125); float rw = floor(ce.y); ce.x += hs(vec3(rw, 3., 7.)); float kx = step(.42, hs(vec3(floor(ce.x + .5), rw, 1.))), ky = step(.30, hs(vec3(floor(ce.x), floor(ce.y + .5), 5.))); float gr = max(ln(ce.x, .012) * kx, ln(ce.y, .018) * ky) * pt * (1. - step(.4, vK.z)); a *= 1. - .34 * gr;
 a *= mix(1., .84 + .30 * w, .8) * (.93 + .12 * q);
 float ed = step(.4, vK.z) * (1. - step(4.5, id)) , wr = ed * smoothstep(.30, .62, q * .55 + w * .45); a = mix(a * (1. + .30 * ed), vec3(.50, .48, .46), wr * .42 * pt); me = mix(me, .9, wr * .7 * pt);
 float ch = smoothstep(.72, .80, q * .5 + w * .5) * pt; a = mix(a, vec3(.36, .33, .31), ch * .45);   // 벗겨진 칠
 a = mix(a, a * vec3(.62, .54, .46), (1. - smoothstep(.25, .75, ao)) * .65);   // 틈에 낀 때
 a = mix(vec3(dot(a, vec3(.3, .59, .11))), a, .88); a *= a; float nl = max(dot(n, l), 0.), sh = 1.;
 { vec3 s = vS * .5 + .5; float b = .0035 + .006 * (1. - nl), o = 1. / 1024.; if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.) { sh = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) sh += step(s.z - b, up(s.xy + vec2(float(i), float(j)) * o)); sh /= 9.; } }
 float d = nl * sh, A = mix(.30, 1., ao); vec3 am = mix(vec3(.20, .17, .165), vec3(.62, .63, .70), n.y * .5 + .5) * A, sun = vec3(1.80, 1.68, 1.56);
 vec3 rf = reflect(-v, n); float sk = mix(.10, 1.35, smoothstep(-.30, .55, rf.y)) * (1. - .45 * smoothstep(.65, .98, rf.y)), sp = pow(max(dot(n, h), 0.), mix(140., 10., rg)) * mix(1.9, .25, rg), fr = pow(1. - max(dot(n, v), 0.), 4.);
 vec3 c = a * (am + sun * d) * (1. - .55 * me); vec3 F = mix(vec3(.045), a * 1.25 + .02, me); c += F * (sk * A * mix(.8, 1.5, me) + sun * sp * sh * 1.6) + vec3(.75, .82, .95) * fr * .16 * A;
 c = min(sqrt(c / (1. + c * .16)), vec3(1.)); c = mix(c, c * c * (3. - 2. * c), .42); gl_FragColor = vec4(c, 1.); }`;
function mk3GL() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!g) throw new Error('webgl'); g.getExtension('OES_standard_derivatives');
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, MK3_VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, MK3_FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
  const U = {}, A = {}; for (const k of ['uQ', 'uB', 'uC', 'uR', 'uV', 'uL', 'uY', 'uS', 'uD']) U[k] = g.getUniformLocation(pr, k); for (const k of ['aP', 'aM', 'aN', 'aE']) { A[k] = g.getAttribLocation(pr, k); g.enableVertexAttribArray(A[k]); }
  const N = 1024, tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  const rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, N, N); const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tx, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.uniform1i(U.uS, 0); g.uniform1fv(U.uR, MK3_RG); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.cullFace(g.BACK); g.clearColor(0, 0, 0, 0); cv.addEventListener('webglcontextlost', () => { MK3.dead = 1; });
  const mk0 = g.createTexture(); g.bindTexture(g.TEXTURE_2D, mk0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  return { cv, g, U, A, fb, tx, t0: mk0, N, pal: '' }; }
const MK3_I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
// 묶음 받기: h·t·a·l·b + 등급, c = 로봇 동작
function mk3Load(k) { if (MK3.d[k]) return MK3.d[k]; if (MK3.f[k]) return null; MK3.f[k] = 1;
  fetch(grUrl('mk' + k, 'g_mk' + k + '.wasm')).then(r => { if (!r.ok) throw new Error(k + ' ' + r.status); return r.arrayBuffer(); }).then(b => { const u = ivUnwrap(b), L = new DataView(u.buffer, u.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + L))), F = q => { const [o, n] = h[q]; return u.slice(4 + L + o, 4 + L + o + n); }, M = JSON.parse(new TextDecoder().decode(F('man'))), o = { M, k };
    if (k === 'c') { o.clip = {}; for (const c in M.clip) o.clip[c] = { n: M.clip[c].n, m: Float32Array.from(new Int16Array(F(c).buffer), v => v * M.clip[c].s) }; } else for (const q of ['v', 'r', 'k0', 'k1', 'k2', 'k3']) if (M[q]) o[q] = { v: F(q), i: F(q[0] + 'i' + q.slice(1)), ...M[q] };
    MK3.d[k] = o; MK3.on2 && MK3.on2(k); }).catch(e => { MK3.err = String(e); setTimeout(() => { delete MK3.f[k]; }, 8000); });
  return null; }
function mk3Up(m) { const { g } = MK3.G; if (m.b) return m.b; const f = (t, d) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; }; m.b = [f(g.ARRAY_BUFFER, m.v), f(g.ELEMENT_ARRAY_BUFFER, m.i)];
  const P3 = new Int16Array(m.v.buffer), q = m.q / 32767; m.ex = {}; const I = new Uint16Array(m.i.buffer); for (const [id, a, n] of m.g) { let e = [9, 9, 9, -9, -9, -9]; for (let i = a; i < a + n; i++) { const o = I[i] * 6; for (let k = 0; k < 3; k++) { const v = P3[o + k] * q; if (v < e[k]) e[k] = v; if (v > e[k + 3]) e[k + 3] = v; } } m.ex[id] = e; } return m.b; }
// its: [[그물, 등급, 묶음번호 → 3×4 행렬]] 을 한 장으로. K: 1단위의 화면 점 수. 돌려주는 상자는 발 자리(0,0) 기준
function mk3Box(its, yaw, K) { const cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(Math.PI / 6), B = [1e9, 1e9, -1e9, -1e9, 0]; for (const [m, , f] of its) { mk3Up(m); for (const [id] of m.g) { const T = f(id); if (!T) continue; const e = m.ex[id]; for (let k = 0; k < 8; k++) { const x = e[k & 1 ? 3 : 0], y = e[k & 2 ? 4 : 1], z = e[k & 4 ? 5 : 2], X = T[0] * x + T[1] * y + T[2] * z + T[3], Y = T[4] * x + T[5] * y + T[6] * z + T[7], Z = T[8] * x + T[9] * y + T[10] * z + T[11], a = (X * cy + Z * sy) * K, b = -(ce * Y - .5 * (-X * sy + Z * cy)) * K; if (a < B[0]) B[0] = a; if (a > B[2]) B[2] = a; if (b < B[1]) B[1] = b; if (b > B[3]) B[3] = b; B[4] = Math.max(B[4], Math.hypot(X, Y - .7, Z)); } } } return [Math.floor(B[0]) - 2, Math.floor(B[1]) - 2, Math.ceil(B[2]) + 2, Math.ceil(B[3]) + 2, B[4]]; }
function mk3Shot(its, yaw, K, B, S) { const G = MK3.G, { cv, g, U, A } = G, w = Math.ceil((B[2] - B[0]) * S), h = Math.ceil((B[3] - B[1]) * S), ce = Math.cos(Math.PI / 6), se = .5; if (cv.width < w + 4 || cv.height < h + 4) { cv.width = Math.max(cv.width, Math.ceil((w + 4) / 64) * 64); cv.height = Math.max(cv.height, Math.ceil((h + 4) / 64) * 64); }
  // 햇빛 쪽에서 본 틀 (그림자)
  const l = [-.55, .8, .62], ll = Math.hypot(...l), L = l.map(v => v / ll), X = [L[2], 0, -L[0]], xl = Math.hypot(X[0], X[2]); X[0] /= xl; X[2] /= xl; const Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]], R = 1 / Math.max(.5, B[4] + .05), c0 = .7, lm = [X[0] * R, Y[0] * R, -L[0] * R * .5, 0, X[1] * R, Y[1] * R, -L[1] * R * .5, 0, X[2] * R, Y[2] * R, -L[2] * R * .5, 0, -X[1] * R * c0, -Y[1] * R * c0, L[1] * R * .5 * c0, 1];
  const a = 2 * K * S / w, b = 2 * K * S / h, V = [a, 0, 0, 0, 0, b * ce, -se * .4, 0, 0, -b * se, -ce * .4, 0, 2 * -B[0] * S / w - 1, 1 - 2 * -B[1] * S / h, .2, 1]; g.uniform2f(U.uY, Math.cos(yaw), Math.sin(yaw)); g.uniformMatrix4fv(U.uL, false, lm);
  const all = () => { for (const [m, t, f] of its) { const [vb, ib] = mk3Up(m); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.vertexAttribPointer(A.aP, 3, g.SHORT, true, 12, 0); g.vertexAttribPointer(A.aM, 2, g.UNSIGNED_BYTE, false, 12, 6); g.vertexAttribPointer(A.aN, 3, g.BYTE, true, 12, 8); g.vertexAttribPointer(A.aE, 1, g.BYTE, true, 12, 11); g.uniform1f(U.uQ, m.q);
    if (G.pal !== t) { G.pal = t; g.uniform4fv(U.uC, MK3_PAL[t].flatMap((c, i) => [...c, MK3_MT[i]])); } for (const [id, s, n] of m.g) { const T = f(id); if (!T) continue; g.uniform4fv(U.uB, T); g.drawElements(g.TRIANGLES, n, g.UNSIGNED_SHORT, s * 2); } } };
  g.bindTexture(g.TEXTURE_2D, G.t0); g.bindFramebuffer(g.FRAMEBUFFER, G.fb); g.viewport(0, 0, G.N, G.N); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniform1f(U.uD, 1); g.uniformMatrix4fv(U.uV, false, lm); all();
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, G.tx); g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, w + 4, h + 4); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.SCISSOR_TEST); g.uniform1f(U.uD, 0); g.uniformMatrix4fv(U.uV, false, V); all(); return [w, h]; }
// 부위마다 길이가 다른 뼈대를 이어 붙여 한 장면의 자세를 만든다 (돌림은 동작에서, 간격은 부위 묶음에서)
const MK3_BN = ['pel', 'waist', 'chest', 'head', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR', 'hpL', 'knL', 'anL', 'hpR', 'knR', 'anR'];
function mk3Pose(T, clip, f) { const C = MK3.d.c.clip[clip], n = Math.max(0, Math.min(C.n - 1, f | 0)) * 147, L = MK3.d['l' + T.leg].M.b, B = MK3.d['t' + T.torso].M.b, A = MK3.d['a' + T.arm].M.b, O = new Float32Array(192), S = {};
  const rt = (i, px) => { const m = C.m.slice(n + i * 9, n + i * 9 + 9); if (px) { const c = Math.cos(px), s = Math.sin(px); for (let r = 0; r < 3; r++) { const b = m[r * 3 + 1], d = m[r * 3 + 2]; m[r * 3 + 1] = b * c + d * s; m[r * 3 + 2] = -b * s + d * c; } } return m; };
  const put = (i, px, pa, o) => { const m = rt(i, px); let p = o; if (pa != null) { const [q, t] = S[pa]; p = [0, 1, 2].map(r => t[r] + q[r * 3] * o[0] + q[r * 3 + 1] * o[1] + q[r * 3 + 2] * o[2]); } S[i] = [m, p]; }, mir = v => [-v[0], v[1], v[2]];
  const pm = C.m.subarray(n + 144, n + 147); put(0, 0, null, [pm[0] * L.H, L.H + pm[1] * L.H, pm[2] * L.H]); put(1, B.p * .5, 0, [0, B.w, 0]); put(2, B.p, 1, [0, B.c, 0]); put(3, B.p * -.55, 2, B.h);
  put(4, 0, 2, B.s); put(5, 0, 4, A.el); put(6, 0, 5, A.wr); put(7, 0, 2, mir(B.s)); put(8, 0, 7, mir(A.el)); put(9, 0, 8, mir(A.wr)); put(10, 0, 0, [L.hx, 0, 0]); put(11, 0, 10, L.kn); put(12, 0, 11, L.an); put(13, 0, 0, [-L.hx, 0, 0]); put(14, 0, 13, mir(L.kn)); put(15, 0, 14, mir(L.an));
  let lo = 9; for (const i of [12, 15]) { const [q, t] = S[i]; for (const x of [-.06, .06]) for (const z of [-.10, .22]) lo = Math.min(lo, t[1] + q[3] * x - q[4] * L.ah + q[5] * z); } const dy = lo < 0 || clip === 'idle' || clip === 'walk' || clip === 'run' ? -lo : 0;
  for (let i = 0; i < 16; i++) { const [q, t] = S[i]; for (let r = 0; r < 3; r++) { O[i * 12 + r * 4] = q[r * 3]; O[i * 12 + r * 4 + 1] = q[r * 3 + 1]; O[i * 12 + r * 4 + 2] = q[r * 3 + 2]; O[i * 12 + r * 4 + 3] = t[r] + (r === 1 ? dy : 0); } } return O; }
