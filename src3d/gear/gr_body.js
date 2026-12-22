/* ===== 장비 외형 (2026-12-22) ==================================================================================
   몸·투구·무기를 3D로 두고, 장비를 바꾸는 순간에만 기기가 8방향 서기·걷기 그림을 새로 그려 저장한다.
   그 뒤로는 지금까지처럼 저장된 그림만 쓰므로 움직일 때 부담은 그대로다. 투구는 머리뼈, 무기는 손뼈(주먹 한가운데)에 붙는다.
   동작(뼈 움직임)은 미리 계산해 묶음에 넣어 두었고, 3D 라이브러리 없이 WebGL로 직접 그린다.
   아직 서기·걷기만 있으므로 공격·스킬 동안에는 원래 그림이 나온다. 설정 → 장비 외형 시험에서 고르고, 내 캐릭터에 켤 수 있다.
   직업 몸은 GR_CLS, 투구는 GR_HELM, 무기는 GR_WEAP에 한 줄씩 더하면 늘어난다 (묶음 만드는 법: src3d/gear/export2.py) */
const GRX = { d: {}, cur: null, key: '', busy: '', ms: 0, on: false, err: '', n: 0 };
const GR_BLOB = { inq: '886392126cfbf0f1ec5c4833a13a0a51', mage: 'b4caa15e331a716c40cccb4a2984d14a', tamer: '87b190df36fe58179994998a148c08bd', elem: 'f90f45f0f76114194e5d4b2bd123426f', steel: 'd1ba4ec74dca900c0a8253726fd6d6e6', plume: '6057fa539f56f9c8825fc14dd019185b', glad: '16a86c7beeec24f75aa969d493fb5a50', horn: '93bbe24e814777a8cb22793e1f1643e1', hood: '49715769de96de2161a85be5b2281a6d', t1: '8d72136aab8b2590b9f646c7c22b8b6d', t2: '5d0e953007f793c0b39c888fd1c9b009', t3: '5423603f1f885bc6b7cfcbb9d4ede9a5', t4: '377e7ef36c260b669e7210ae6a84d22e', L1: '32169c338a4f50de5ca47c7dbef22ddc', L2: '18d18243b8c7bffead35544d26152d3e', L3: 'b75945414814539f01a464321132e5f0', L4: '2bcbbf7f23c938eb7a9a6e97ff84e984', L5: 'e8f3602df870b7c4c5b56827b6e9b572', L6: '4d8dac10f538c723fda198a6f144cd1e', L7: 'e4476b991d6fc58a81db213135e7112d', L8: '802fb847a89ebe2f992742090e504eed', M1: '60d8ea53d300701360c33522c2837058', M2: 'fa838697278bc50db7522071018279a6', M3: '946d3d3b7b97116b9a3c50dc88e8a83b', M4: 'f0a2b64349b5fdf2252687805b11cd76', M5: 'f297d77a65472cf119ff1c7a6069d9b0', S1: '0f0b85e2dd27bc554c499862b306b2b9', S2: '391bd788d38a2ad92bf4e8da82b8d35b', S3: '170fb815d5ea92cac1f684e3d70eef68', S4: '6983129192a4005e80ebcbb02f3c6b78', S5: 'ecb5e37c0a10a13e5fa02013c89b1a70', S6: 'd3f23639f7043dc1a1d12c4d7674a504', S7: '2336142797dfa5f3d4dff7de974b960e', S8: '50e4eb4397a71652856a9de166cf91c0', sword: '02d81e5306a8397ad672278ca94f3f8f', khopesh: '0cec7e3d1dce59fa1aa833f0de2a3611', spear: '102dbc7ddec87237adfc5dc639aba987', club: '5504d2f105e062e41f6abfc50c4a2708', frost: 'bfa27a92b8fdba31987bbce8ec06798a', staff: '149c098f14f087b0396dc0d43855394a', scepter: '0b4467eac42fa45859017d1ee2139391', bscep: 'c029f7e1d9f035ef6e74a83aabdf154f', whip: 'b955e9c5e62dc97dab12a417bd349e6d', flute: 'f09b15664c2092728e48699456304fff', shield: '22480109aa9e8613fb472eb1e012ca7e', th: '7e7af6fb227e37911fe9a24b71d8d19c' , war: '8a9e9a5ff7bb8d0c7560e250b99e4474', great: '2c71f2ad548eb65bc090a500a6336b29' };
const GR_CLS = [['견습기사'], ['전사', 'war', 'char_sword_1'], ['창술사'], ['궁수'], ['도적'], ['격투가'], ['사제'], ['이단심판관', 'inq', 'char_priest_1'], ['매지션', 'mage', 'char_mage_0'], ['드루이드'], ['메카닉'], ['아이언봇'], ['레인저'], ['스피릿'], ['조련사', 'tamer', 'char_tamer_0'], ['정령사', 'elem', 'char_tamer_1']];
const GR_HK = { inq: 1, mage: .92, tamer: .9, elem: .9, war: 1.02 };   // 머리 크기에 맞춘 투구 배율
const GR_HELM = [['', '기본 (벗음)'], ['steel', '강철 투구'], ['plume', '붉은 깃 투구'], ['glad', '검투사 투구'], ['horn', '황금 뿔 투구'], ['hood', '순례자 두건']];
const GR_WEAP = { inq: [['레벨대별', '#5aa0f0', [['t1', '향로 철퇴'], ['t2', '이단 심판 철퇴'], ['t3', '화형의 철퇴'], ['t4', '종교재판 철퇴']]],
    ['전설', '#f0a030', [['L1', '핏빛 심연'], ['L2', '흑철 단죄'], ['L3', '메마른 제단'], ['L4', '보이지 않는 사슬'], ['L5', '대언자의 금박'], ['L6', '탑지기의 종'], ['L7', '꺼지지 않는 등불'], ['L8', '마지막 고해']]],
    ['신화', '#ff4a4a', [['M1', '멸망의 철퇴'], ['M2', '천공의 철퇴'], ['M3', '심연의 철퇴'], ['M4', '태초의 철퇴'], ['M5', '종언의 철퇴']]],
    ['세트', '#4ad070', [['S1', '족쇄의 철퇴'], ['S2', '도약의 철퇴'], ['S3', '화형대의 철퇴'], ['S4', '잿더미의 철퇴'], ['S5', '고문대의 철퇴'], ['S6', '선고의 철퇴'], ['S7', '처형인의 철퇴'], ['S8', '대화형의 철퇴']]]],
  war: [['대검', '#5aa0f0', [['great', '강철 대검']]]],
  mage: [['지팡이', '#5aa0f0', [['frost', '서리 결정 지팡이'], ['bscep', '심연의 지팡이'], ['staff', '뼈 지팡이'], ['scepter', '뼈 홀']]]],
  tamer: [['조련 도구', '#5aa0f0', [['whip', '채찍'], ['flute', '피리']]]],
  elem: [['지팡이', '#5aa0f0', [['bscep', '심연의 지팡이'], ['frost', '서리 결정 지팡이'], ['staff', '뼈 지팡이']]]],
  all: [['공용', '#c9c4b8', [['sword', '장검'], ['khopesh', '곡도'], ['spear', '창'], ['club', '곤봉']]]] };
const GR_OFF = [['', '없음'], ['shield', '둥근 방패']];
const GR_TH = 'steel plume glad horn hood t1 t2 t3 t4 L1 L2 L3 L4 L5 L6 L7 L8 M1 M2 M3 M4 M5 S1 S2 S3 S4 S5 S6 S7 S8 sword khopesh spear club frost staff scepter bscep whip flute shield great'.split(' ');
const GR_DIR = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 };
const GR_CW = 200, GR_CH = 208, GR_AX = 100, GR_AY = 168, GR_PX = 133;   // 한 칸 크기, 발 위치, 캐릭터 키(그림 점)
const GR_GH = /github\.io$|^127\.|^localhost$/.test(location.hostname), grUrl = (k, f) => !GR_GH && GR_BLOB[k] ? '/_blob/' + GR_BLOB[k] : 'anim/gear/' + f;
function grLoad(k) { if (GRX.d[k]) return GRX.d[k];
  return GRX.d[k] = fetch(grUrl(k, 'g_' + k + '.wasm')).then(r => { if (!r.ok) throw new Error(k + ' ' + r.status); return r.arrayBuffer(); }).then(async b => {
    const u = ivUnwrap(b), L = new DataView(u.buffer, u.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + L))), F = q => { const [o, n] = h[q]; return u.slice(4 + L + o, 4 + L + o + n); };
    const M = JSON.parse(new TextDecoder().decode(F('man'))), im = new Image(), l = URL.createObjectURL(new Blob([F('webp')], { type: 'image/webp' })); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = l; }); URL.revokeObjectURL(l);
    const o = { ...M, k, pos: F('pos'), nor: F('nor'), uv: F('uv'), idx: F('idx'), tex: im }; if (h.J) { o.J = F('J'); o.W = F('W'); } for (const c in M.clip || {}) for (const q of ['skin', 'Head', 'R_Wrist', 'L_Wrist']) o.clip[c][q] = new Float32Array(F(c + '.' + q).buffer);
    return o; }).catch(e => { delete GRX.d[k]; throw e; }); }
const GR_VS = `attribute vec3 aP; attribute vec3 aN; attribute vec2 aT; attribute vec4 aJ; attribute vec4 aW; uniform vec4 uB[81]; uniform vec4 uM[3]; uniform float uS; uniform float uQ; uniform mat4 uV; uniform vec2 uY; varying vec3 vN; varying vec2 vT;
vec3 bn(float j, vec4 p){ int i = int(j + .5) * 3; return vec3(dot(uB[i], p), dot(uB[i + 1], p), dot(uB[i + 2], p)); }
void main(){ vec4 p = vec4(aP * uQ, 1.), n = vec4(aN, 0.); vec3 q, m;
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
  const U = {}, A = {}; for (const k of ['uB', 'uM', 'uS', 'uV', 'uY', 'uT', 'uG', 'uQ']) U[k] = g.getUniformLocation(pr, k); for (const k of ['aP', 'aN', 'aT', 'aJ', 'aW']) A[k] = g.getAttribLocation(pr, k);
  const buf = (t, d) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; };
  const up = m => { const o = { m, p: buf(g.ARRAY_BUFFER, m.pos), n: buf(g.ARRAY_BUFFER, m.nor), t: buf(g.ARRAY_BUFFER, m.uv), i: buf(g.ELEMENT_ARRAY_BUFFER, m.idx), J: m.J && buf(g.ARRAY_BUFFER, m.J), W: m.W && buf(g.ARRAY_BUFFER, m.W), x: g.createTexture() };
    g.bindTexture(g.TEXTURE_2D, o.x); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m.tex); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return o; };
  const at = (l, b, n, t, nm) => { if (l < 0) return; if (!b) { g.disableVertexAttribArray(l); g.vertexAttrib4f(l, 0, 0, 0, 0); return; } g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, t, nm, n === 3 ? (t === g.BYTE ? 4 : 8) : 0, 0); };
  const bind = o => { g.uniform1f(U.uQ, o.m.q); at(A.aP, o.p, 3, g.SHORT, true); at(A.aN, o.n, 3, g.BYTE, true); at(A.aT, o.t, 2, g.UNSIGNED_SHORT, true); at(A.aJ, o.J, 4, g.UNSIGNED_BYTE, false); at(A.aW, o.W, 4, g.UNSIGNED_BYTE, true); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.i); g.bindTexture(g.TEXTURE_2D, o.x); };
  return { cv, g, U, up, bind }; }
const grBmp = c => { const f = () => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; }; if (!window.createImageBitmap) return Promise.resolve(f()); return createImageBitmap(c).catch(f); };
const grMul = (a, o, b, k) => { const m = new Float32Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) m[i * 4 + j] = (a[o + i * 4] * b[j] + a[o + i * 4 + 1] * b[4 + j] + a[o + i * 4 + 2] * b[8 + j]) * (j < 3 ? k : 1) + (j === 3 ? a[o + i * 4 + 3] : 0); return m; };   // 3×4 행렬 곱
const GR_I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
// 장비 구성 하나를 8방향 × (서기 · 걷기)로 그린다. 방향 하나를 그릴 때마다 한 프레임씩 쉬어 화면이 멈추지 않게 한다
async function grBake(cls, helm, weap, off) { const t0 = performance.now(), [D, H, W, O] = await Promise.all([grLoad(cls), helm && grLoad(helm), weap && grLoad(weap), off && grLoad(off)]); let work = 0; const G = grGL(), { g, U, cv } = G, out = {};
  try { const B = G.up(D), its = [], cols = 8; if (H) its.push([G.up(H), 'Head', GR_I, GR_HK[cls] || 1]); if (W) its.push([G.up(W), 'R_Wrist', D.grip.R, 1]); if (O) { const m = D.grip.L.slice(); for (let i = 0; i < 3; i++) m[i * 4 + 3] -= m[i * 4 + 2] * .045 + m[i * 4] * .05; its.push([G.up(O), 'L_Wrist', m, 1]); }
    cv.width = GR_CW * cols; cv.height = GR_CH * 2; g.enable(g.DEPTH_TEST); g.enable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0);
    // 발밑을 원점으로, 30도 위에서 내려다보는 평행 투영
    const el = Math.PI / 6, ce = Math.cos(el), se = Math.sin(el), K = GR_PX / 1.02, a = 2 * K / GR_CW, b = 2 * K / GR_CH, ox = 2 * GR_AX / GR_CW - 1, oy = 1 - 2 * GR_AY / GR_CH, fy = D.foot || (D.foot = grFoot(D));
    g.uniformMatrix4fv(U.uV, false, new Float32Array([a, 0, 0, 0, 0, b * ce, -se * .3, 0, 0, -b * se, -ce * .3, 0, ox, oy - fy * b * ce, 0, 1])); g.uniform1i(U.uT, 0);
    for (const c of ['idle', 'walk']) { const C = D.clip[c], ms = its.map(([, bn, m, k]) => Array.from({ length: C.n }, (_, i) => grMul(C[bn], i * 12, m, k)));
      for (const d in GR_DIR) { const w0 = performance.now(), y = GR_DIR[d] * Math.PI / 4; g.uniform2f(U.uY, Math.cos(y), Math.sin(y)); g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
        const each = f => { for (let i = 0; i < C.n; i++) { const X = (i % cols) * GR_CW, Y = (1 - (i / cols | 0)) * GR_CH; g.viewport(X, Y, GR_CW, GR_CH); g.scissor(X, Y, GR_CW, GR_CH); f(i); } };
        G.bind(B); g.uniform1f(U.uS, 1); g.uniform1f(U.uG, .16); each(i => { g.uniform4fv(U.uB, C.skin.subarray(i * C.bones * 12, (i + 1) * C.bones * 12)); const R = D.ranges; g.drawElements(g.TRIANGLES, helm ? R[0][1] : R[0][1] + R[1][1], g.UNSIGNED_SHORT, 0); });
        its.forEach(([o], q) => { G.bind(o); g.uniform1f(U.uS, 0); g.uniform1f(U.uG, .55); each(i => { g.uniform4fv(U.uM, ms[q][i]); g.drawElements(g.TRIANGLES, o.m.ranges[0][1], g.UNSIGNED_SHORT, 0); }); });
        if (g.isContextLost()) throw new Error('그래픽 메모리가 부족합니다');
        out[c + '_' + d] = { ax: GR_AX, ay: GR_AY + 4, fw: GR_CW, fh: GR_CH, n: C.n, ms: c === 'walk' ? 50 : 110, cols, img: await grBmp(cv) }; work += performance.now() - w0; await new Promise(r => requestAnimationFrame(r)); } }
  } finally { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.width = cv.height = 1; }
  return { sheets: out, ms: work, all: performance.now() - t0 }; }
function grFoot(D) { let lo = 9; const C = D.clip.idle, P3 = new Int16Array(D.pos.buffer), S = C.skin, z = D.q / 32767; for (let i = 0; i < D.n; i += 3) { let y = 0; for (let q = 0; q < 4; q++) { const w = D.W[i * 4 + q] / 255; if (!w) continue; const o = D.J[i * 4 + q] * 12 + 4; y += w * ((S[o] * P3[i * 4] + S[o + 1] * P3[i * 4 + 1] + S[o + 2] * P3[i * 4 + 2]) * z + S[o + 3]); } if (y < lo) lo = y; } return lo; }
async function grSet(cls, helm, weap, off) { const key = [cls, helm, weap, off].map(x => x || '').join('_'); if (GRX.key === key && GRX.cur) return GRX.cur; if (GRX.busy) { GRX.next = [cls, helm, weap, off]; return null; } GRX.busy = key; GRX.err = '';
  try { const r = await grBake(cls, helm, weap, off), base = 'grx' + (++GRX.n), old = GRX.base; for (const k in r.sheets) { const [c, d] = k.split('_'); A8[`${base}_${c}_${d}`] = r.sheets[k]; }
    GRX.cur = r; GRX.key = key; GRX.base = base; GRX.cls = cls; GRX.ms = r.ms; GRX.all = r.all; if (old) for (const k of Object.keys(A8)) if (k.startsWith(old + '_')) { const i = A8[k].img; delete A8[k]; if (i && i.close) setTimeout(() => i.close(), 500); }
    return r; } catch (e) { GRX.err = String(e && e.message || e).slice(0, 120); console.warn('gear', e); return null; }
  finally { GRX.busy = ''; const q = GRX.next; GRX.next = null; if (q) grSet(...q); } }
/* 장착한 아이템 → 모습. 투구: 없음 기본 머리 · 노말/희귀 강철 · 에픽 붉은 깃 · 전설/세트 검투사 · 신화 황금 뿔.
   이단심판관 무기: 노말~에픽은 아이템 레벨대, 전설·신화·세트는 아이템마다 정해진 모양 */
const grHash = it => { const t = String(it.n || it.name || '') + (it.uq || '') + (it.set || ''); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
function grWorn(cls) { const G = (P && P.gear) || {}, h = G.head, w = G.weapon; const hl = !h ? '' : h.rar === 4 ? 'horn' : h.rar >= 3 ? 'glad' : h.rar === 2 ? 'plume' : 'steel'; let wp = { inq: 't1', mage: 'frost', tamer: 'whip', elem: '', war: 'great' }[cls];
  if (cls === 'inq' && w) { const lv = w.lvl || w.lv || w.ilv || w.req || P.lvl || 1, z = grHash(w); wp = w.rar === 3 ? 'L' + (z % 8 + 1) : w.rar === 4 ? 'M' + (z % 5 + 1) : w.rar === 5 ? 'S' + (z % 8 + 1) : lv >= 65 ? 't4' : lv >= 42 ? 't3' : lv >= 16 ? 't2' : 't1'; }
  return [cls, hl, wp, '']; }
const grMine = () => { const b = started && P ? `char_${P.cls}_${P.form || 0}` : '', c = GR_CLS.find(x => x[2] === b); return c && c[1]; };
const grOptOn = () => { try { return localStorage.getItem('lg-gear3d') === '1'; } catch (_) { return !!GRX.opt; } };
function grOpt(v) { GRX.opt = v; try { localStorage.setItem('lg-gear3d', v ? '1' : '0'); } catch (_) { } GRX.on = v; GRX.err = ''; }
GRX.on = grOptOn();
setInterval(() => { try { const c = GRX.on && !GRX.pan && !GRX.err && grMine(); if (c) grSet(...grWorn(c)); } catch (_) { } }, 400);
{ const D0 = drawA8; drawA8 = function (c, base, act, f, x, y, sdx, sdy, o) { if (GRX.on && !GRX.pan && GRX.base && (act === 'walk' || act === 'idle') && base.startsWith('char_')) { const q = GR_CLS.find(z => z[2] === base); if (q && q[1] === GRX.cls && grMine() === GRX.cls) return D0.call(this, c, GRX.base, act, f, x, y, sdx, sdy, Object.assign({}, o, { look: null, rot: 0 })); } return D0.apply(this, arguments); }; }
/* 시험 창: 직업 → 투구 · 무기 · 보조 · 동작. 고르는 즉시 갈아 끼운다 */
function grPanel() { GRX.pan = 1; const my = grMine(), st = GRX.st || (GRX.st = { c: my || 'inq', h: 'steel', w: 't1', o: '', tab: 'h', act: 'walk' }), ds = Object.keys(GR_DIR), dv = { S: [0, 1], SE: [1, 1], E: [1, 0], NE: [1, -1], N: [0, -1], NW: [-1, -1], W: [-1, 0], SW: [-1, 1] };
  const esc = (k, n, on, at, col) => { const i = GR_TH.indexOf(k); return `<button class="gc${on ? ' on' : ''}" data-${at}="${k}" style="--gc:${col || '#8a7a5a'}"><i${i < 0 ? ' class="no"' : ` style="background-position:${-(i % 9) * 56}px ${-(i / 9 | 0) * 56}px"`}></i><span>${n}</span></button>`; };
  const wl = c => [...(GR_WEAP[c] || []), ...GR_WEAP.all, ['', '', [['', '맨손']]]];
  showDialog('장비 외형 시험', '', `<div class="grx"><div class="gv"><canvas id="grCv" width="720" height="560"></canvas><p id="grMsg"></p></div><div class="gp"><div class="gcls">${[...GR_CLS].sort((a, b) => !!b[1] - !!a[1]).map(([n, k]) => `<button data-c="${k || ''}"${k ? '' : ' class="lock"'}>${n}</button>`).join('')}</div><div class="gtab">${[['h', '투구'], ['w', '무기'], ['o', '보조'], ['a', '동작']].map(([k, n]) => `<button data-t="${k}">${n}</button>`).join('')}</div><div class="gl" id="grL"></div></div></div>`,
    [{ label: GRX.on ? '내 캐릭터 적용 끄기' : '내 캐릭터에 적용', fn: () => { grOpt(!GRX.on); toast(GRX.on ? '장비 외형을 켰습니다. 장착한 투구와 무기에 따라 모습이 바뀝니다' : '장비 외형을 껐습니다'); GRX.pan = 0; closeDialog(); } }, { label: '닫기', ghost: true, fn: () => { GRX.pan = 0; closeDialog(); } }]);
  document.querySelector('#dialog .sheet').classList.add('wide');
  const cv = $('grCv'), g = cv.getContext('2d'), msg = $('grMsg'), L = $('grL'), root = document.querySelector('.grx');
  const list = () => { root.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', !!b.dataset.c && b.dataset.c === st.c)); root.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab)); const y = L.scrollTop;
    L.innerHTML = st.tab === 'h' ? `<div class="gg">${GR_HELM.map(([k, n]) => esc(k, n, k === st.h, 'h')).join('')}</div>` : st.tab === 'o' ? `<div class="gg">${GR_OFF.map(([k, n]) => esc(k, n, k === st.o, 'o')).join('')}</div>` : st.tab === 'a' ? `<div class="gg">${[['walk', '걷기'], ['idle', '서기']].map(([k, n]) => `<button class="gc tx${k === st.act ? ' on' : ''}" data-a="${k}"><span>${n}</span></button>`).join('')}</div><small>공격과 스킬 동작은 아직 없습니다. 내 캐릭터에 적용해도 공격하는 동안에는 원래 모습이 나옵니다.</small>`
      : wl(st.c).map(([t, col, w]) => (t ? `<h4 style="color:${col}">${t}</h4>` : '') + `<div class="gg">${w.map(([k, n]) => esc(k, n, k === st.w, 'w', col)).join('')}</div>`).join(''); L.scrollTop = y; };
  const go = async () => { list(); msg.textContent = '새 모습을 그리는 중…'; await grSet(st.c, st.h, st.w, st.o); const t = () => { if (GRX.busy) return setTimeout(t, 60); msg.textContent = GRX.err ? '준비하지 못했습니다: ' + GRX.err : `이 기기에서 준비 ${(GRX.ms / 1000).toFixed(2)}초`; }; t(); };
  root.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.c != null) { if (!d.c) return toast('이 직업은 3D 몸을 만든 뒤에 껴 볼 수 있습니다'); if (d.c !== st.c) { st.c = d.c; if (!wl(st.c).some(x => x[2].some(q => q[0] === st.w))) st.w = wl(st.c)[0][2][0][0]; L.scrollTop = 0; go(); } } else if (d.t) { st.tab = d.t; L.scrollTop = 0; list(); } else if (d.a) { st.act = d.a; list(); } else { for (const k of ['h', 'w', 'o']) if (d[k] != null) st[k] = d[k]; go(); } };
  const draw = () => { if (!cv.isConnected || $('dialog').hidden) { GRX.pan = 0; return; } requestAnimationFrame(draw); const t = performance.now(); g.clearRect(0, 0, 720, 560); if (!GRX.base) return;
    const one = (d, x, y, s) => { const [a, b] = dv[d]; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 17 * s, 7 * s, 0, 0, 7); g.fill(); drawA8(g, GRX.base, st.act, t / (st.act === 'walk' ? 50 : 110), x, y, a, b, { scale: s }); };
    one(ds[Math.floor(t / 1100) % 8], 360, 392, 4.6); ds.forEach((d, i) => one(d, 50 + i * 88.5, 530, 1.3)); }; draw(); go(); const on = root.querySelector('.gcls .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
{ const os1 = openSettings; openSettings = function () { const r = os1.apply(this, arguments);
    try { const box = document.querySelector('#dialog .set2'); if (box && !document.getElementById('stGear')) { const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = '<div class="r"><div><b>장비 외형 시험</b><small>직업마다 투구와 무기를 갈아 끼워 봅니다</small></div><button class="btn" id="stGear">열기</button></div>'; box.prepend(c); document.getElementById('stGear').onclick = grPanel; } } catch (e) { console.warn('gear set', e); }
    return r; }; }
{ const s = document.createElement('style'); s.textContent = `.grx{display:flex;flex-direction:column;gap:10px}.grx button{font:inherit;color:#e8dcc0;cursor:pointer;background:rgba(20,15,10,.6);border:1px solid rgba(200,170,110,.25);border-radius:8px}
.grx .gv{position:relative}.grx canvas{display:block;width:100%;border-radius:10px;background:radial-gradient(circle at 50% 45%,#6f5b43,#241c14 78%)}.grx #grMsg{position:absolute;left:10px;top:8px;margin:0;font-size:13px;color:#ffd98a;text-shadow:0 1px 3px #000}
.grx .gp{display:flex;flex-direction:column;gap:10px;min-width:0}.gcls{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}.gcls button{flex:none;min-height:40px;padding:6px 13px;border-radius:20px!important}.gcls .on{background:#c9964a!important;color:#1a1208!important;font-weight:700}.gcls .lock{opacity:.4}
.gtab{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid rgba(200,170,110,.3)}.gtab button{min-height:42px;background:none!important;border:0!important;border-bottom:3px solid transparent!important;border-radius:0!important;opacity:.65}.gtab .on{opacity:1;font-weight:700;border-bottom-color:#ffc46a!important;color:#ffd98a!important}
.gl{height:250px;overflow-y:auto;overscroll-behavior:contain}.gl h4{margin:10px 0 6px;font-size:14px}.gl h4:first-child{margin-top:0}.gl small{display:block;margin-top:10px;opacity:.75}.gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px;margin-bottom:4px}
.gc{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 3px 7px!important;min-width:0}.gc i{width:56px;height:56px;background:url(${grUrl('th', 'gear_th.webp')}) 0 0/504px auto no-repeat}.gc i.no{background:none;border:1px dashed rgba(200,170,110,.4);border-radius:50%;width:34px;height:34px;margin:11px}.gc span{font-size:12px;line-height:1.25;text-align:center;word-break:keep-all}.gc.tx{min-height:48px;justify-content:center}.gc.tx span{font-size:15px}.gc.on{border-color:var(--gc)!important;box-shadow:inset 0 0 0 1px var(--gc);background:rgba(200,150,74,.22)!important}
@media (max-height:560px),(min-width:760px){.grx{flex-direction:row}.grx .gv{flex:0 0 46%}.grx .gp{flex:1}.gl{height:min(300px,calc(100vh - 290px));min-height:110px}}`; document.head.appendChild(s); }
/* 메인 화면에서 여는 설정: 창이 메인 화면 위로 오게 하고, 게임 안에서만 쓰는 '메뉴로' 단추는 감춘다 */
{ const s = document.createElement('style'); s.textContent = 'body.flset #dialog{z-index:70}body.flset #dialog .set2 .card:has(#stNick){display:none}'; document.head.appendChild(s);
  const on = () => { const m = document.getElementById('flMain'); return !started && m && !m.hidden; };
  const sd = showDialog; showDialog = function (t, u, b, a) { const f = on(); document.body.classList.toggle('flset', !!f); return sd.call(this, t, u, b, f && Array.isArray(a) ? a.filter(x => x.label !== '메뉴로') : a); }; }
/* 휴대폰 로딩 멈춤 (2026-12-22): 휴대폰은 서기·걷기·기본 공격 그림만 먼저 받고 나머지는 쓸 때 받는데, 로딩 막대는 전체 그림 수를 세고 있어서
   23~59%에서 멈춘 채 30초 제한까지 기다렸다. 실제로 받기로 한 그림만 세고, 4초 동안 더 들어오는 것이 없으면 기다리지 않고 들어간다 */
{ const p0 = a8Progress, W = { pre: '', d: -1, t: 0 }; a8Progress = function (pre) { if (!A8_MOB() || !/^char_[a-z]+_$/.test(pre)) return p0.apply(this, arguments);
    const ks = Object.keys(A8_MAN).filter(k => k.startsWith(pre) && /_(idle|walk|move|atk|atk2)_[A-Z]+$/.test(k)), d = ks.filter(k => A8_ST[k] >= 2).length, now = performance.now();
    if (W.pre !== pre || W.d !== d || now - W.last > 1500) { W.pre = pre; W.d = d; W.t = now; } W.last = now; return now - W.t > 4000 ? [ks.length, ks.length] : [d, ks.length]; }; }
