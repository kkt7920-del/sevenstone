R("wk: cls === 'app' &&","wk: cls === 'inq' ? .86 : cls === 'app' &&")
R("|| (clip === 'hawk' && f >= 14.4 && f < 66);","|| (clip === 'hawk' && f >= 14.4 && f < 66) || (clip === 'cthrow' && f >= 9 && f < 38) || (clip === 'cwhirl' && f >= 6 && f < 33);")
R("p.cls === 'arc' || p.cls === 'rng' ? null : p.cls === 'lan' ?","p.cls === 'arc' || p.cls === 'rng' ? null : p.cls === 'inq' ? IQ_TRC[c] : p.cls === 'lan' ?")
R("LN_TRC = { slash:","IQ_TRC = { atk: [[4, 13]], atk2: [[4.5, 13]], smash: [[10.5, 17]], combo: [[7, 14], [30, 37]], execute: [[16, 24]], behead: [[15, 25]], spin: [[7, 31]], leap: [[17, 25]], ground: [[12, 17]] }, LN_TRC = { slash:")
R("(P.cls === 'lance' && (P.form === 1 ?","(P.cls === 'priest' && P.form === 1 && !sk.tog) || (P.cls === 'lance' && (P.form === 1 ?")
R("function grWarDraw(c, act, f, x, y, sdx, sdy, o, D0) {","function grWarDraw(c, act, f, x, y, sdx, sdy, o, D0) { if (GRX.cls === 'inq') { if (!(GR_PL || FX2_IN === 2)) return act === 'walk' || act === 'idle' ? false : D0('idle', time * 9); const r = iqDraw(c, act, x, y, sdx, sdy, o); return r === null ? (act === 'walk' || act === 'idle' ? false : D0('idle', time * 9)) : r; }\n ")
R("/* ===== 레인저 (2026-12-23) =====","""/* ===== 이단심판관 (2026-12-23) =====
   동작은 기술 코드의 초에 맞춘 0.02초 장면. 사슬은 3D 손에서 나가고, 사슬 끝에는 들고 있던 바로 그 철퇴가 달린다 */
const IQ_T = { '사슬 던지기': 'cthrow', '사슬 휘감기': 'cwhirl', '족쇄': 'cbind', '사슬 도약': 'leap', '향로 강타': 'smash', '정화의 불길': 'cast', '화형대': 'ground', '잿더미 비': 'sky', '낙인 인두': 'thrust', '자백 강요': 'pull', '고문대': 'combo', '이단 선고': 'verdict', '처형인의 일격': 'execute', '단두': 'behead', '공개 처형': 'spin', '대화형식': 'sky', '금식 기도': 'pray', '참회의 침묵': 'pray', '고행의 채찍': 'lash', '심문관의 권위': 'shout' };
// 지금 보여야 할 동작과 장면 (없으면 null)
function iqNow() { const W = GR_WS, C = GRX.lv.D.clip, el = (time - W.t0) * 50, k = IQ_T[W.nm];
  if (W.nm === '사슬 도약' && P.dash && !P.dash.roll) { if (W.dq !== W.t0) { W.dq = W.t0; W.dd = Math.max(.05, P.dash.t); } W.ld = time; return ['leap', 20 * Math.max(0, Math.min(1, 1 - P.dash.t / W.dd))]; }
  if (W.ba > W.t0) { const f = (time - W.ba) * 50, a = W.bn % 2 ? 'atk' : 'atk2'; return f < C[a].n - 1 ? [a, f] : null; }
  if (!k) return null; if (k === 'leap') { const f = 21.5 + (time - (W.ld || -9)) * 50; return W.ld >= W.t0 && f < C.leap.n - 1 ? ['leap', f] : null; }
  let f = el; if (k === 'pray') f = el < 16 ? el : el < 114 ? 30 - 14 * Math.cos((el - 16) / 49 * Math.PI * 2) : 44 + el - 114; return f < C[k].n - 1 ? [k, f] : null; }
function iqDraw(c, act, x, y, sdx, sdy, o) { const W = GR_WS, pd = pickDir(GRX.base, 'walk', sdx, sdy); if (P.dash && P.dash.roll) W.nm = ''; if (act === 'walk') { W.nm = ''; W.ba = Math.min(W.ba, time - 9); return null; } const n = iqNow(); return n && pd ? grLvDraw(c, n[0], n[1], GR_DIR[pd[0]], 8, x, y, { ...o, rot: 0, sx: 1, sy: 1 }) : null; }
const iqOn = () => GRX.cls === 'inq' && grWarOn();
// 손(자루를 쥔 곳)이 있는 땅 위 자리와 높이
function iqAt(h) { const n = iqNow(), L = GRX.lv, C = n && L.D.clip[n[0]]; if (!C) return null; const cf = Math.max(0, Math.min(C.n - 1, Math.round(n[1]))), m = grMul(C[h + '_Wrist'], cf * 12, L.D.grip[h], 1), K = GR_PX / 1.02 * GR_SZ.inq * ((CHAR_OPT.char_priest_1 || {}).scale || 1), KT = K / 45.25, D = rgDir(P.fdx, P.fdy), ft = L.D.foot || (L.D.foot = grFoot(L.D)), X = m[3], Z = m[11];
  return { x: P.x + KT * (D.fx * Z + D.fy * X), y: P.y + KT * (D.fy * Z - D.fx * X), z: (m[7] - ft) * Math.cos(Math.PI / 6) * K + (P.z || 0), n }; }
const iqXY = h => { const q = iqAt(h); return q && [isoX(q.x, q.y), isoY(q.x, q.y) - q.z, q]; };
{ const H0 = FA.hand; FA.hand = function (act) { if (!iqOn()) return H0.apply(this, arguments); if (P.skA !== act || time - GR_WS.t0 > 1.2) return null;
    if (act !== 'cwhirl') return iqXY(act === 'cbind' ? 'L' : 'R'); const q = iqAt('R'); if (!q || q.n[0] !== 'cwhirl') return null; const f = q.n[1], dx = q.x - P.x, dy = q.y - P.y, l = Math.hypot(dx, dy) || 1, e = Math.min(1, Math.max(0, Math.min((f - 5) / 6, (34 - f) / 5))), r = l + (2.05 - l) * e * e * (3 - 2 * e); return [isoX(P.x + dx / l * r, P.y + dy / l * r), isoY(P.x + dx / l * r, P.y + dy / l * r) - 40, r]; };
  const C0 = FA.chain, E0 = FA.chainEnd, pub = () => iqOn() && GR_WS.nm === '공개 처형' && time - GR_WS.t0 < .9;
  FA.chain = function (c, x0, y0, x1, y1, a, sag, t) { if (sag === 0 && pub()) return; if (sag === 5 && iqOn() && GR_WS.nm === '자백 강요' && time - GR_WS.t0 < .52) { const h = iqXY('L'); if (h) return C0.call(this, c, h[0], h[1], x1, y1, a, sag, t); } return C0.apply(this, arguments); };
  const L0 = FA.flame; FA.flame = function (c, x, y, h, a, seed) { if (h === 26 && seed === 4 && pub()) return; return L0.apply(this, arguments); };
  FA.chainEnd = function (c, x, y, ang, a, s = 15, t = 0) { if (!iqOn()) return E0.apply(this, arguments); if (s === 17 && pub()) return; const im = TW_TH.im || (TW_TH.im = Object.assign(new Image(), { src: grUrl('th', 'gear_th.webp') })), i = GR_TH.indexOf((GRX.key.split('_')[2] || '').split('~')[0]); if (!im.complete || !im.naturalWidth || i < 0) return E0.apply(this, arguments);
    const z = 23; c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, a); c.translate(x, y); c.rotate(ang + .94); c.drawImage(im, i % 9 * 96, (i / 9 | 0) * 96, 96, 96, -z * .55, -z * 1.45, z * 2, z * 2); c.restore(); };
  const S0 = skMotion; skMotion = function (sk) { const r = S0.apply(this, arguments); try { if (sk && sk.name === '사슬 휘감기' && iqOn()) pfx({ x: P.x, y: P.y, dur: .72, upd: e => e.t >= e.dur, top: c => { const b = FA.hand('cwhirl'), h = iqXY('R'); if (!b || !h || h[2].n[1] < 5.5 || h[2].n[1] > 33.5) return; FA.chain(c, h[0], h[1], b[0], b[1], 1, 3, 0); FA.chainEnd(c, b[0], b[1], Math.atan2(b[1] - h[1], b[0] - h[0]), 1, 15, 0); } }); } catch (_) { } return r; }; }
/* ===== 레인저 (2026-12-23) =====""")
R("ACG = 'atk whip","ACI = 'atk atk2 cthrow cwhirl cbind leap smash cast ground sky pray thrust pull combo verdict lash shout execute behead spin'.split(' '), ACG = 'atk whip"); R("st.c === 'rng' ? ACG : [])","st.c === 'rng' ? ACG : st.c === 'inq' ? ACI : [])")
R("const GR_AN = { lan:","const GR_AN = { inq: { atk2: '되받아 후리기', leap: '사슬 도약', combo: '고문대', thrust: '낙인 인두', shout: '심문관의 권위', spin: '공개 처형', cast: '정화의 불길' }, lan:")
R("['whip', '권총 타격'],","['atk2', '두 번째 공격'], ['cthrow', '사슬 던지기'], ['cwhirl', '사슬 휘감기'], ['cbind', '족쇄'], ['smash', '향로 강타'], ['ground', '화형대'], ['sky', '하늘 부르기'], ['pray', '기도'], ['pull', '자백 강요'], ['verdict', '이단 선고'], ['lash', '고행의 채찍'], ['execute', '처형인의 일격'], ['behead', '단두'], ['whip', '권총 타격'],")

# 전용 옷
s=s.replace("(ra|ln|rn)","(ra|ln|rn|qn)").replace("c[rnh][A-Z]","c[rnhq][A-Z]"); R("{ r: 'oa', n: 'ol', h: 'od' }","{ r: 'oa', n: 'ol', h: 'od', q: 'oq' }"); R("{ ra: 'oa', ln: 'ol', rn: 'od' }","{ ra: 'oa', ln: 'ol', rn: 'od', qn: 'oq' }"); R("cls === 'rng' ? await grBody","cls === 'rng' || cls === 'inq' ? await grBody")
R("rng: { wear: GR_WEARG, helm: GR_HELMG, at: 201, z: 'rn', h: 'ch' } };","rng: { wear: GR_WEARG, helm: GR_HELMG, at: 201, z: 'rn', h: 'ch' }, inq: { wear: GR_WEARI, helm: GR_HELMI, at: 228, z: 'qn', h: 'cq' } };")
R("const GR_WEARG = [","const GR_WEARI = [['', '원래 옷'], ['qnN', '심문관 판금'], ['qnR', '희귀 푸른 날개'], ['qnE', '에픽 자수정'], ['qnL', '전설 황금 용'], ['qnM', '신화 심연의 눈'], ['qnS', '세트 수호천사']], GR_HELMI = [['', '기본 (벗음)'], ['cqN', '심문관 철가면'], ['cqR', '희귀 푸른 날개 철가면'], ['cqE', '에픽 자수정 철가면'], ['cqL', '전설 황금 용 철가면'], ['cqM', '신화 심연의 철가면'], ['cqS', '세트 수호천사 철가면']];\nconst GR_WEARG = [")
R("궁수·창술사·레인저만 갈아입을","궁수·창술사·레인저·이단심판관만 갈아입을"); R("궁수·창술사·레인저만 만들어져","궁수·창술사·레인저·이단심판관만 만들어져")
R("/^ch/.test(k) ? 222 + 'NRELMS'.indexOf(k[2])","/^ch/.test(k) ? 222 + 'NRELMS'.indexOf(k[2]) : /^cq/.test(k) ? 249 + 'NRELMS'.indexOf(k[2])")
s=s.replace("i / 9 | 0, 26]","i / 9 | 0, 29]")
R("  if (cls === 'inq' && w) { const lv = w.lvl || w.lv || w.ilv || w.req || P.lvl || 1, z = grHash(w); wp = w.rar","  if (cls === 'inq' && w) wp = iqW(w);")  if False else None
i_=s.index("  if (cls === 'inq' && w) {"); j_=s.index("\n",i_); s=s[:i_]+"  if (cls === 'inq' && w) wp = iqW(w);"+s[j_:]
R("function grWorn(cls) {","const iqW = w => { const lv = w.lvl || w.lv || w.ilv || w.req || P.lvl || 1, z = grHash(w); return w.rar === 3 ? 'L' + (z % 8 + 1) : w.rar === 4 ? 'M' + (z % 5 + 1) : w.rar === 5 ? 'S' + (z % 8 + 1) : lv >= 65 ? 't4' : lv >= 42 ? 't3' : lv >= 16 ? 't2' : 't1'; };\nfunction grWorn(cls) {")
R("const rnOk = it =>","const iqOk = it => !!it && it.slot === 'weapon' && (it.cls || (P && P.cls)) === 'priest' && itemForm(it, 'priest') === 1, rnOk = it =>")
R("twCell = it => { if (rnOk(it)) {","twCell = it => { if (iqOk(it)) { const i = GR_TH.indexOf(iqW(it)); return [i % 9, i / 9 | 0, 29]; } if (rnOk(it)) {")
R("|| lnOk(it) || rnOk(it)) && twCell","|| lnOk(it) || rnOk(it) || iqOk(it)) && twCell"); R("|| lnOk(d.item) || rnOk(d.item))","|| lnOk(d.item) || rnOk(d.item) || iqOk(d.item))")
