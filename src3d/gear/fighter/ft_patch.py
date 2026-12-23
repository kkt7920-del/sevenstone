p='/home/claude/gun/game/gr_body.js'; s=open('/tmp/gr_body.rg2_live.js',encoding='utf-8').read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("['격투가'],","['격투가', 'fit', 'char_rogue_1'],"); R("|| c === 'prs' || c === 'rog', GR_LB = {","|| c === 'prs' || c === 'rog' || c === 'fit', GR_LB = {"); R("rog: 'char_rogue_0' };","rog: 'char_rogue_0', fit: 'char_rogue_1' };")
R("prs: 1.10, rog: 1.08 }","prs: 1.10, rog: 1.08, fit: 1.10 }"); R("prs: .92, rog: .92,","prs: .92, rog: .92, fit: .92,"); R("prs: 1.0, rog: 1.0 }","prs: 1.0, rog: 1.0, fit: 1.0 }")
R("  if (cls === 'rog') { if (GRX.d.rog_)","  if (cls === 'fit') { if (GRX.d.fit_) return GRX.d.fit_; const [W, K] = await Promise.all(['fit', 'wft'].map(grLoad)); return GRX.d.fit_ = { ...W, k: 'fit', clip: K.clip, foot: undefined, wsk: 1 }; }   // 격투가: 전사 뼈대로 옮긴 몸 + 주먹·발차기 동작\n  if (cls === 'rog') { if (GRX.d.rog_)")
R("cls === 'prs' || cls === 'rog' ? await grBody","cls === 'prs' || cls === 'rog' || cls === 'fit' ? await grBody"); R("/^(sh|ps|pd)[A-Z]/","/^(sh|ps|pd|kf)[A-Z]/")
R("p.cls === 'rog' ? RG_TRC[c] :","p.cls === 'rog' ? RG_TRC[c] : p.cls === 'fit' ? null :")
R("(P.cls === 'rogue' && P.form === 0 && !sk.tog)","(P.cls === 'rogue' && !sk.tog)")
R("function grWarDraw(c, act, f, x, y, sdx, sdy, o, D0) {","function grWarDraw(c, act, f, x, y, sdx, sdy, o, D0) { if (GRX.cls === 'fit') { if (!(GR_PL || FX2_IN === 2)) return act === 'walk' || act === 'idle' ? false : D0('idle', time * 9); const r = ftDraw3(c, act, x, y, sdx, sdy, o); return r === null ? (act === 'walk' || act === 'idle' ? false : D0('idle', time * 9)) : r; }\n ")
R("rog: 'dgN' }[cls]","rog: 'dgN', fit: '' }[cls]"); R("  if (cls === 'rog') return [cls, hl ||","  if (cls === 'fit') return [cls, hl, w ? 'kg' + ftG(w) : wp, w ? 'kf' + ftG(w) : '', wearOf(G, 'wn')];   // 권갑은 두 손에 함께 낀다\n  if (cls === 'rog') return [cls, hl ||")
R("/* ===== 도적 (2026-12-23) =====","""/* ===== 격투가 (2026-12-23) =====
   주먹과 발이 닿는 장면이 기술 코드에서 피해가 들어가는 초와 같다 (한 장 0.02초) */
const FT_T = { '팜 스트라이크': 'palm', '헌드레드 피스트': 'hundred', '사이클론 킥': 'cyclone', '투기 해방': 'power', '아이언 스킨': 'iron', '토네이도 롤': 'whirl', '스피닝 버드 킥': 'bird', '헤븐 크래셔': 'heaven', '돌려차기': 'kick', '낙화각': 'axe', '기공탄': 'ki1', '기공파': 'beam', '기공 폭발': 'burst', '기공 유도탄': 'ki5', '운기행공': 'breath', '투혼 기합': 'kiai', '연환각': 'triple', '호격권': 'tiger', '파천권': 'pacheon', '승룡권': 'dragon', '~guard': 'guard', '~calm': 'calm', '~iron': 'iron' };
const FT_HOLD = { palm: .46, hundred: 1.05, cyclone: 1.6, power: .5, iron: .4, whirl: 0, bird: 1.95, heaven: .74, kick: .36, axe: .5, ki1: .26, beam: .5, burst: .4, ki5: .44, breath: 2, kiai: 1, triple: .42, tiger: 1.36, pacheon: .4, dragon: .7 };   // 달리다가 써도 이만큼은 기술을 보여 준다 (초)
const ftOn = () => GRX.cls === 'fit' && grWarOn();
function ftNow() { const W = GR_WS, C = GRX.lv.D.clip, el = (time - W.t0) * 50, k = FT_T[W.nm];
  if (W.ba > W.t0 && !(k && W.nm[0] !== '~' && el < (FT_HOLD[k] || .9) * 50)) { const f = (time - W.ba) * 50, a = W.bn % 2 ? 'atk2' : 'atk'; return f < C[a].n - 1 ? [a, f] : null; }
  if (!k) return null; let f = el;
  if (k === 'bird') { const t = el / 50; if (t < 0 || t > 2.3) return null; const H = .43, S = .73; for (let i = 0; i < 3; i++) { const a = t - i * S; if (a < (i < 2 ? H : 9)) { return a * 50 < C.twist.n - 1 ? ['twist', Math.min(22.9, a * 51)] : null; } if (a < S) return ['skick', Math.min(14.9, (a - H) * 50)]; } return null; }
  if (k === 'cyclone' && P.cyc && el > 34) f = el - 30.6;
  return f < C[k].n - 1 ? [k, f] : null; }
function ftDraw3(c, act, x, y, sdx, sdy, o) { const W = GR_WS, k = FT_T[W.nm], pd = pickDir(GRX.base, 'walk', sdx, sdy); if (P.dash && P.dash.roll) W.nm = ''; if (act === 'walk' && !(k && W.nm[0] !== '~' && time - W.t0 < (k === 'whirl' ? 1.82 : k === 'bird' ? 1.9 : .1))) { W.nm = ''; W.ba = Math.min(W.ba, time - 9); return null; } const n = ftNow(); return n && pd ? grLvDraw(c, n[0], n[1], GR_DIR[pd[0]], 8, x, y, { ...o, rot: 0, sx: 1, sy: 1 }) : null; }
{ const U0 = useSkill; useSkill = function (i) { if (!(P && P.cls === 'rogue' && P.form === 1)) return U0.apply(this, arguments); const k = '1:' + i, was = !!(P.tog && P.tog[k]), r = U0.apply(this, arguments); try { const sk = curForm().s[i]; if (sk && sk.tog && !was && P.tog && P.tog[k]) Object.assign(GR_WS, { on: 1, nm: sk.name === '호흡 조절' ? '~calm' : sk.name === '강철 근육' ? '~iron' : '~guard', t0: time, act: '', last: -9 }); } catch (_) { } return r; }; }
{ const U1 = updPlayer; updPlayer = function (dt) { if (!(P && P.cls === 'rogue' && P.form === 1 && ftOn())) return U1.apply(this, arguments);
    const W = GR_WS, el = time - W.t0, k = FT_T[W.nm], hold = !P.dash && !P.leap && el >= 0 && el < (FT_HOLD[k] || 0), K = hold ? { ...keys } : null, J = JOY.on, x = P.x, y = P.y; if (hold) { keys.up = keys.down = keys.left = keys.right = 0; JOY.on = 0; }
    try { return U1.apply(this, arguments); } finally { if (hold) { Object.assign(keys, K); JOY.on = J; } if (P.walk > 0 && Math.hypot(P.x - x, P.y - y) < 1e-4 && (hold || k) && el < 2.3) P.walk = 0; } }; }
/* ===== 도적 (2026-12-23) =====""")
s=s.replace("(ra|ln|rn|qn|tn|pn|vn)","(ra|ln|rn|qn|tn|pn|vn|wn)").replace("c[rnhqtpv][A-Z]","c[rnhqtpvw][A-Z]"); R("p: 'op', v: 'ov' }","p: 'op', v: 'ov', w: 'ow' }"); R("pn: 'op', vn: 'ov' }","pn: 'op', vn: 'ov', wn: 'ow' }")
NM=[('N','가죽 글러브'),('R','희귀 푸른 매 글러브'),('A','희귀 은색 권갑'),('E','에픽 흑호 글러브'),('B','에픽 금색 권갑'),('L','전설 호랑이 글러브'),('D','전설 청룡 글러브'),('W','고유 백호의 권갑'),('M','신화 심연의 마수 글러브'),('S','세트 백사자 글러브')]
R("  rog: [['단검',","  fit: [['권갑', '#e8c880', ["+', '.join(f"['kg{k}', '{n}']" for k,n in NM)+"]]],\n  rog: [['단검',")
R("at: 340, z: 'vn', h: 'cv' } };","at: 340, z: 'vn', h: 'cv' }, fit: { wear: GR_WEARW, helm: GR_HELMW, at: 374, z: 'wn', h: 'cw' } };")
R("const GR_WEARV = [","const GR_WEARW = [['', '남색 도복 (기본)'], ['wnN', '수련 도복'], ['wnR', '희귀 푸른 날개 도복'], ['wnE', '에픽 자수정 도복'], ['wnL', '전설 황금 호랑이 도복'], ['wnM', '신화 심연의 도복'], ['wnS', '세트 수호천사 도복']], GR_HELMW = [['', '흰 머리띠 (기본)'], ['cwN', '수련 머리띠'], ['cwR', '희귀 푸른 날개 머리띠'], ['cwE', '에픽 자수정 머리띠'], ['cwL', '전설 황금 호랑이 머리띠'], ['cwM', '신화 심연의 머리띠'], ['cwS', '세트 수호천사 머리띠']];\\nconst GR_WEARV = [".replace("\\n","\n"))
R("사제·도적만 갈아입을","사제·도적·격투가만 갈아입을"); R("사제·도적만 만들어져","사제·도적·격투가만 만들어져")
R("/^cv/.test(k) ? 361 + 'NRELMSB'.indexOf(k[2])","/^cv/.test(k) ? 361 + 'NRELMSB'.indexOf(k[2]) : /^kg[A-Z]$/.test(k) ? ftC(k[2]) : /^cw/.test(k) ? 395 + 'NRELMS'.indexOf(k[2])")
n_=s.count("i / 9 | 0, 41]"); s=s.replace("i / 9 | 0, 41]","i / 9 | 0, 45]"); print('rows',n_)
R("function fmFix(it, fresh) { ","const FT_NM = { N: '가죽 글러브', R: '푸른 매 글러브', A: '은색 권갑', E: '흑호 글러브', B: '금색 권갑', L: '호랑이 글러브', D: '청룡 글러브', M: '심연의 마수 글러브', S: '백사자 글러브' };   // 글러브 이름은 모습을 따른다\nfunction fmFix(it, fresh) { if (kgOk(it) && !it.uq && it.name) it.name = it.name.replace(/(황금 호랑이 너클|맹호 너클|강철 너클|철 너클|가죽 글러브|푸른 매 글러브|은색 권갑|흑호 글러브|금색 권갑|심연의 마수 글러브|호랑이 글러브|청룡 글러브|백사자 글러브)$/, FT_NM[ftG(it)]); ")
R("const dgOk = it =>","const ftG = it => { if (it && it.uq) return 'W'; const k = arBow(it)[2], a = { R: 'A', E: 'B', L: 'D' }[k]; return a && (it.id || 0) % 2 ? a : k; }, ftC = k => 'NRELMS'.includes(k) ? 368 + 'NRELMS'.indexOf(k) : 401 + 'ABDW'.indexOf(k), kgOk = it => !!it && it.slot === 'weapon' && (it.cls || (P && P.cls)) === 'rogue' && itemForm(it, 'rogue') === 1, dgOk = it =>")
R("twCell = it => { if (dgOk(it))","twCell = it => { if (kgOk(it)) { const i = ftC(ftG(it)); return [i % 9, i / 9 | 0, 45]; } if (dgOk(it))")
R("|| hmOk(it) || dgOk(it)) && twCell","|| hmOk(it) || dgOk(it) || kgOk(it)) && twCell"); R("|| hmOk(d.item) || dgOk(d.item))","|| hmOk(d.item) || dgOk(d.item) || kgOk(d.item))")
R("ACV = 'atk atk2 thr","ACF = 'atk atk2 palm hundred kick triple cyclone axe ki1 ki5 beam burst power iron guard calm breath kiai heaven tiger pacheon dragon whirl'.split(' '), ACV = 'atk atk2 thr"); R("st.c === 'rog' ? ACV : [])","st.c === 'rog' ? ACV : st.c === 'fit' ? ACF : [])")
R("const GR_AN = { rog:","const GR_AN = { fit: { atk: '오른손 지르기', atk2: '왼손 지르기', kick: '돌려차기', guard: '받아치기', whirl: '토네이도 롤' }, rog:")
R("['pthrow', '망치 던지기'],","['pthrow', '망치 던지기'], ['palm', '팜 스트라이크'], ['hundred', '헌드레드 피스트'], ['triple', '연환각'], ['cyclone', '사이클론 킥'], ['axe', '낙화각'], ['ki1', '기공탄'], ['ki5', '기공 유도탄'], ['beam', '기공파'], ['burst', '기공 폭발'], ['power', '투기 해방'], ['iron', '아이언 스킨'], ['calm', '호흡 조절'], ['breath', '운기행공'], ['kiai', '투혼 기합'], ['heaven', '헤븐 크래셔'], ['tiger', '호격권'], ['pacheon', '파천권'], ['dragon', '승룡권'], ")
R("i === 3 && /^ov/.test(p.X[i].k) ? .10 :","i === 3 && /^ov/.test(p.X[i].k) ? .10 : /^ow/.test(p.X[i].k) ? .30 :")
R("/^(ra|ln|rn|qn|tn|pn|vn|wn)/.test(p.Z[i].k) ? .32 : .5","/^wn/.test(p.Z[i].k) ? .07 : /^(ra|ln|rn|qn|tn|pn|vn)/.test(p.Z[i].k) ? .32 : .5")
open(p,'w',encoding='utf-8').write(s)
