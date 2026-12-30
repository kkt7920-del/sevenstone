/* ===== 2026-12-25 숨쉬기 (규디 요청) =====
   서 있는 동작이 거의 움직이지 않던 것(몸 높이의 0.3%). 들이쉬면 가슴이 부풀고 어깨·팔·머리가 들리며, 내쉬면 가라앉는다. 한 번에 3초 남짓 */
const BR = { up: .023, sh: .010, big: .075, back: .036, ms: 200 };
function brClip(C) { const I = C && C.idle; if (!I || I.br || !I.skin || I.n < 8 || !(I.bones >= 22)) return C; const n = I.n, nb = I.bones, S = Float32Array.from(I.skin), out = { ...I, br: 1, skin: S };
  for (const k of ['Head', 'R_Wrist', 'L_Wrist']) if (I[k]) out[k] = Float32Array.from(I[k]);
  // 가슴 가운데(3번 뼈의 자리): 처음 묶은 자세의 점을 지금 자세로 옮겨 구한다
  const at = (o, x, y, z) => [0, 4, 8].map(r => S[o + r] * x + S[o + r + 1] * y + S[o + r + 2] * z + S[o + r + 3]);
  const mul = (A, o, T) => { const m = Array.from(A.slice(o, o + 12)); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) A[o + r * 4 + c] = T[r * 4] * m[c] + T[r * 4 + 1] * m[4 + c] + T[r * 4 + 2] * m[8 + c] + (c === 3 ? T[r * 4 + 3] : 0); };
  for (let f = 0; f < n; f++) { const u = f / n, b = u < .42 ? .5 - .5 * Math.cos(u / .42 * Math.PI) : .5 + .5 * Math.cos((u - .42) / .58 * Math.PI), F = f * nb * 12, w = at(F + 12, -.0017, .02, 0), ch = at(F + 36, -.0017, .09, -.012), a = -BR.back * b, cs = Math.cos(a), sn = Math.sin(a);
    const T = (up, k) => { const A = a * k, c = Math.cos(A), s = Math.sin(A); return [1, 0, 0, 0, 0, c, -s, w[1] - c * w[1] + s * w[2] + up, 0, s, c, w[2] - s * w[1] - c * w[2]]; };   // 허리를 축으로 살짝 젖히며 들린다
    const full = T(BR.up * b, 1), arm = T((BR.up + BR.sh) * b, 1), half = T(BR.up * .45 * b, .5);
    mul(S, F + 24, half); { const k = 1 + BR.big * b; mul(S, F + 36, [k, 0, 0, ch[0] * (1 - k), 0, 1 + BR.big * .35 * b, 0, -ch[1] * BR.big * .35 * b, 0, 0, 1 + BR.big * 1.5 * b, -ch[2] * BR.big * 1.5 * b]); mul(S, F + 36, full); }
    for (let i = 4; i < 6; i++) mul(S, F + i * 12, full); for (let i = 6; i < 14; i++) mul(S, F + i * 12, arm);
    if (out.Head) mul(out.Head, f * 12, full); for (const k of ['R_Wrist', 'L_Wrist']) if (out[k]) mul(out[k], f * 12, arm); }
  C.idle = out; return C; }
{ const g0 = grBody0; grBody0 = async function (cls) { const b = await g0.apply(this, arguments); try { if (b && b.clip && !b.clip.idle.br) b.clip = brClip({ ...b.clip }); } catch (e) { console.warn('br', e); } return b; }; }
{ const D0 = drawA8; drawA8 = function (c, base, act, f, x, y, sdx, sdy, o) { if (act === 'idle' && typeof base === 'string' && base.startsWith('char_') && f) f = time * 1000 / BR.ms; return D0.call(this, c, base, act, f, x, y, sdx, sdy, o); }; }
