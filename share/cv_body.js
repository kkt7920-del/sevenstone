/* ===== 캐릭터 보관실 (2027-01-02) =====
   6열 × 6줄, 모두 36칸. 전에는 직업마다 한 명씩만 저장됐는데, 이제 칸마다 한 명씩 저장해 같은 직업도 여럿 만들 수 있다.
   SAVES의 열쇠가 직업에서 칸 번호(0~35)로 바뀌었고, 기기에는 칸마다 따로(lg-ch-번호) 적는다: 8초마다 지금 캐릭터 한 명만 쓰면 되고, 한 칸이 잘못돼도 나머지는 무사하다.
   예전 저장(mistbell-saves-v2)은 처음 한 번 옮겨 담고, 지우지 않고 그대로 남겨 둔다 */
const CV = { N: 36, cur: null, want: null, sel: 0, mv: null, full: 0 };
const cvGet = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const cvSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (_) { return false; } };
const cvKey = i => 'lg-ch-' + i, cvOk = s => !!(s && typeof s === 'object' && CLASSES[s.cls]);
const cvFree = () => { for (let i = 0; i < CV.N; i++) if (!SAVES[i]) return i; return null; };
const cvCount = () => { let n = 0; for (let i = 0; i < CV.N; i++) if (SAVES[i]) n++; return n; };
function cvWrite(i) { const s = SAVES[i], ok = cvSet(cvKey(i), s ? JSON.stringify(s) : null); if (!ok && !CV.full) { CV.full = 1; toast('이 기기의 저장 공간이 모자라 캐릭터를 저장하지 못했습니다', 'bad'); } else if (ok) CV.full = 0; return ok; }
function cvAdopt(s) { const i = cvFree(); if (i == null) return null; SAVES[i] = s; return i; }   // 빈 칸에 담기
readSaves = function () {
  const o = {}; for (let i = 0; i < CV.N; i++) { try { const s = JSON.parse(cvGet(cvKey(i)) || 'null'); if (cvOk(s)) o[i] = s; } catch (_) { } }
  if (cvGet('lg-ch-v') !== '1') { let old = {}; try { old = JSON.parse(cvGet(SAVES_KEY) || '{}') || {}; } catch (_) { } try { const a = JSON.parse(cvGet('mistbell-save-v1') || 'null'); if (cvOk(a) && !old[a.cls]) old[a.cls] = a; } catch (_) { }
    let ok = true; for (const k of Object.keys(CLASSES)) { const s = old[k]; if (!cvOk(s)) continue; let i = 0; while (i < CV.N && o[i]) i++; if (i >= CV.N) break; o[i] = s; ok = cvSet(cvKey(i), JSON.stringify(s)) && ok; } if (ok) cvSet('lg-ch-v', '1'); }
  const c = cvGet('lg-ch-cur'); CV.sel = c != null && o[c] ? +c : +(Object.keys(o)[0] || 0); return o; };
persist = function () { const d = saveData(); if (!d) return; if (CV.cur == null) { CV.cur = cvFree(); if (CV.cur == null) return; } d.at = Date.now(); SAVES[CV.cur] = d; cvWrite(CV.cur); };
// 시작할 때 어느 칸인지 정한다: 저장된 캐릭터면 그 칸, 새 캐릭터면 고른 빈 칸(없으면 첫 빈 칸)
{ const s0 = startGame; startGame = function (cls, save) { let i = null; if (save) { for (let k = 0; k < CV.N; k++) if (SAVES[k] === save) i = k; } if (i == null) i = CV.want != null && !SAVES[CV.want] ? CV.want : cvFree(); CV.cur = i; CV.want = null; if (i != null) cvSet('lg-ch-cur', String(i)); cvHide(); return s0.apply(this, arguments); }; }
const CV_FC = { gun: [[.275, .20], [.708, .20]], lance: [[.24, .21], [.667, .40]], mage: [[.29, .26], [.815, .20]], mech: [[.325, .32], [.70, .28]], priest: [[.275, .24], [.797, .34]], rogue: [[.24, .28], [.715, .24]], sword: [[.297, .22], [.64, .22]], tamer: [[.29, .25], [.767, .20]] };
function cvFace(s, q = .56) { const f = (CV_FC[s.cls] || [[.25, .3], [.75, .3]])[s.form ? 1 : 0], cl = v => Math.max(0, Math.min(100, v * 100)).toFixed(1); return `background-image:url(art/banner/${s.cls}.jpg);background-size:${(200 / q).toFixed(0)}% ${(100 / q).toFixed(0)}%;background-position:${cl((f[0] - q / 4) / (1 - q / 2))}% ${cl((f[1] - q / 2) / (1 - q))}%`; }
const cvEsc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), cvJob = s => { const c = CLASSES[s.cls]; return s.form ? c.alt : c.name; }, cvName = s => (s.q && s.q.pname) || cvJob(s);
{ const st = document.createElement('style'); st.textContent =
  '#cvBox{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;gap:8px;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:radial-gradient(ellipse 90% 70% at 50% 0,rgba(96,70,34,.45),transparent 70%),linear-gradient(#15100b,#070605);color:#e8dcc0;font-family:var(--ui);user-select:none}#cvBox[hidden]{display:none}'
  + '#cvBox .cvh{display:flex;align-items:center;gap:12px;flex:none}#cvBox h2{margin:0;font:700 20px/1.1 var(--display);color:#ecd08f;letter-spacing:.06em;white-space:nowrap}#cvBox .cvn{font-size:13px;color:#b9a67e;font-variant-numeric:tabular-nums;white-space:nowrap}#cvBox .cvm{flex:1;min-width:0;text-align:right;font-size:13px;color:#ffd98a}'
  + '#cvBox button{font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#cvBox .cvk{min-height:40px;padding:0 14px;background:rgba(20,14,8,.7);border:1px solid #6b5330;border-radius:7px;font-size:14px;white-space:nowrap}'
  + '#cvBox .cvw{flex:1;min-height:0;display:flex;gap:12px}#cvGrid{flex:1;min-width:0;min-height:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(6,minmax(0,1fr));gap:5px}'
  + '#cvGrid .cvc{position:relative;display:flex;align-items:center;gap:7px;min-width:0;min-height:0;padding:3px;overflow:hidden;text-align:left;border:1px solid #57432a;border-radius:6px;background:linear-gradient(180deg,#2b2117,#17110b)}#cvGrid .cvc.no{justify-content:center;border:1px dashed #4a3a25;background:rgba(0,0,0,.28);color:#77684c;font-size:20px;line-height:1}'
  + '#cvGrid .cvc .fc{flex:none;height:100%;aspect-ratio:1;border-radius:4px;background-repeat:no-repeat;background-color:#111}#cvGrid .cvc .tx{min-width:0;flex:1;line-height:1.25}#cvGrid .cvc b{display:block;font-size:14px;font-weight:700;color:#f3e6c6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cvGrid .cvc i{display:block;font-style:normal;font-size:12px;color:#b9a67e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cvGrid .cvc u{display:block;text-decoration:none;overflow:hidden;text-overflow:ellipsis}'
  + '#cvGrid .cvc.on{border:1px solid #ffd98a;box-shadow:0 0 0 1px #ffd98a,0 0 14px rgba(255,200,100,.28);color:#ffd98a}#cvGrid.mv .cvc{border-color:#8fb8d8}'
  + '#cvSide{flex:none;width:min(270px,30vw);display:flex;flex-direction:column;gap:8px;min-height:0;overflow-y:auto;scrollbar-width:thin}#cvSide .art{flex:1 1 90px;min-height:64px;max-height:230px;border-radius:8px;border:1px solid #6b5330;background-size:cover;background-repeat:no-repeat;background-color:#0c0906}#cvSide h3{margin:0;font:700 19px/1.2 var(--display);color:#f3dfae;overflow-wrap:anywhere}#cvSide p{margin:2px 0 0;font-size:13px;line-height:1.5;color:#c9b48a}'
  + '#cvSide .go{min-height:46px;flex:none;border-radius:8px;border:1px solid #c99a4e;background:linear-gradient(180deg,#7a5a2a,#3c2a12);font:700 17px/1 var(--display);color:#ffeec4}#cvSide .rw{display:flex;gap:6px;flex:none}#cvSide .rw .cvk{flex:1;padding:0 4px;font-size:13px}#cvSide .del{color:#f0a890;border-color:#7a4434}#cvSide .del.arm{background:#7a2418;color:#fff;border-color:#e07a60}'
  + '@media (max-height:470px){#cvBox{gap:6px;padding-top:max(6px,env(safe-area-inset-top));padding-bottom:max(6px,env(safe-area-inset-bottom))}#cvBox h2{font-size:17px}#cvGrid{gap:4px}#cvGrid .cvc b{font-size:13px}#cvGrid .cvc i{font-size:12px;color:#e0cfa4}#cvGrid .cvc u{display:none}#cvSide{gap:6px}#cvSide h3{font-size:16px}#cvSide p{font-size:12px;line-height:1.4}}'
  + '@media (max-height:470px) and (min-aspect-ratio:1/1){#cvGrid .cvc .fc{-webkit-mask:linear-gradient(90deg,#000 55%,rgba(0,0,0,.25));mask:linear-gradient(90deg,#000 55%,rgba(0,0,0,.25))}#cvGrid .cvc .tx{position:absolute;left:3px;right:6px;text-align:right;text-shadow:0 0 3px #000,0 0 3px #000,0 1px 4px #000}}'
  + '@media (max-aspect-ratio:1/1){#cvBox .cvw{flex-direction:column}#cvGrid .cvc{flex-direction:column;gap:2px;padding:3px;text-align:center}#cvGrid .cvc.no{flex-direction:row}#cvGrid .cvc .fc{flex:1 1 0;min-height:0;height:auto;width:100%;aspect-ratio:auto;background-size:cover!important}#cvGrid .cvc .tx{flex:none;width:100%}#cvGrid .cvc b{font-size:12px}#cvGrid .cvc i{font-size:11px}#cvGrid .cvc u{display:none}#cvSide{width:auto;overflow:visible}#cvSide .art{display:none}#cvBox .cvm{display:none}}';
  document.head.appendChild(st); }
function cvHide() { const b = $('cvBox'); if (b) b.hidden = true; CV.mv = null; }
function cvShow() { let b = $('cvBox'); if (!b) { b = document.createElement('div'); b.id = 'cvBox'; b.innerHTML = '<div class="cvh"><button class="cvk" data-v="main">◀ 처음으로</button><h2>캐릭터 보관실</h2><span class="cvn"></span><span class="cvm"></span><button class="cvk" data-v="tst" hidden>시험용 캐릭터</button></div><div class="cvw"><div id="cvGrid"></div><div id="cvSide"></div></div>'; document.body.appendChild(b); b.addEventListener('click', cvClick); b.addEventListener('dblclick', e => { const c = e.target.closest('[data-c]'); if (c && SAVES[c.dataset.c] && CV.mv == null) cvPlay(+c.dataset.c); }); }
  flMainShow(false); b.hidden = false; CV.mv = null; CV.tp = 0; CV.arm = 0; if (CV.cur != null && SAVES[CV.cur]) CV.sel = CV.cur; cvRender(); }
function cvRender() {
  const b = $('cvBox'); if (!b) return; const n = cvCount(), s = SAVES[CV.sel]; b.querySelector('.cvn').textContent = `${n} / ${CV.N}`; b.querySelector('.cvm').textContent = CV.mv != null ? `${cvName(SAVES[CV.mv])}을(를) 옮길 칸을 누르세요` : '';
  const g = $('cvGrid'); g.className = CV.mv != null ? 'mv' : ''; let h = ''; for (let i = 0; i < CV.N; i++) { const c = SAVES[i], on = i === (CV.mv != null ? CV.mv : CV.sel) ? ' on' : ''; h += c ? `<button class="cvc${on}" data-c="${i}" aria-label="${i + 1}번 칸 ${cvEsc(cvName(c))} 레벨 ${c.lvl}"><span class="fc" style="${cvFace(c)}"></span><span class="tx"><b>${cvEsc(cvName(c))}</b><i>Lv ${c.lvl | 0}<u> ${cvEsc(cvJob(c))}</u></i></span></button>` : `<button class="cvc no${on}" data-c="${i}" aria-label="${i + 1}번 빈 칸">＋</button>`; } g.innerHTML = h;
  const sd = $('cvSide'), del = (() => { try { const d = JSON.parse(cvGet('lg-ch-del') || 'null'); return cvOk(d) ? d : null; } catch (_) { return null; } })();
  { const q = b.querySelector('[data-v=tst]'); q.hidden = !cvTstOn(); q.style.borderColor = CV.tp ? '#ffd98a' : ''; }
  if (CV.tp) sd.innerHTML = cvTstHtml(); else if (s) { const t = s.at ? new Date(s.at) : null, o = s.form ? 100 : 0; sd.innerHTML = `<div class="art" style="background-image:url(art/banner/${s.cls}.jpg);background-position:${o}% 20%"></div><div><h3>${cvEsc(cvName(s))}</h3><p>Lv ${s.lvl | 0} · ${cvEsc(CLASSES[s.cls].name)} ⇄ ${cvEsc(CLASSES[s.cls].alt)}<br>${s.q && s.q.tst ? '시험용 · ' : ''}${fmtGold(s.gold || 0)}냥${t ? ` · ${t.getMonth() + 1}월 ${t.getDate()}일 플레이` : ''}</p></div><button class="go" data-v="play">플레이하기</button><div class="rw"><button class="cvk" data-v="name">이름</button><button class="cvk" data-v="move">${CV.mv != null ? '취소' : '자리'}</button><button class="cvk del${CV.arm ? ' arm' : ''}" data-v="del">${CV.arm ? '정말 삭제' : '삭제'}</button></div>`; }
  else sd.innerHTML = `<div><h3>빈 칸</h3><p>새 캐릭터를 만들 수 있습니다. 같은 직업도 여러 명 만들 수 있고, 창고는 모든 캐릭터가 함께 씁니다.</p></div><button class="go" data-v="new">새 캐릭터 만들기</button>${del ? `<button class="cvk" data-v="undo">지운 ${cvEsc(cvName(del))}(Lv ${del.lvl | 0}) 되살리기</button>` : ''}`;
}
function cvPlay(i) { const s = SAVES[i]; if (!s) return; try { ldPre(s.cls, s.form); } catch (_) { } try { audioInit(); } catch (_) { } startGame(null, s); }
function cvNew(i) { CV.want = i; cvHide(); buildCards(); flSetMode('new'); const it = $('intro'); if (it) it.scrollTop = 0; }
function cvClick(e) {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset; try { sfx('ui'); } catch (_) { }
  if (d.c != null) { const i = +d.c; CV.tp = 0; if (CV.mv != null) { const a = CV.mv; if (a !== i) { const x = SAVES[a], y = SAVES[i]; SAVES[i] = x; if (y) SAVES[a] = y; else delete SAVES[a]; if (cvWrite(i)) cvWrite(a); if (CV.cur === a) CV.cur = i; else if (CV.cur === i) CV.cur = a; cvSet('lg-ch-cur', String(CV.cur == null ? i : CV.cur)); } CV.mv = null; CV.sel = i; }
    else { if (CV.sel === i && !SAVES[i]) { cvNew(i); return; } CV.sel = i; } CV.arm = 0; cvRender(); return; }
  const s = SAVES[CV.sel], v = d.v; if (v !== 'tst' && v !== 'tadd' && v !== 'tdel') CV.tp = 0;
  if (v === 'main') { cvHide(); flToMain(); return; }
  if (v === 'play') { cvPlay(CV.sel); return; } if (v === 'new') { cvNew(CV.sel); return; }
  if (v === 'tst') { CV.tp = CV.tp ? 0 : 1; CV.mv = null; CV.arm = 0; cvRender(); return; } if (v === 'tadd') { cvTstAdd(); return; } if (v === 'tdel') { cvTstDel(); return; }
  if (v === 'move') CV.mv = CV.mv != null ? null : CV.sel;
  else if (v === 'del' && s) { if (!CV.arm) CV.arm = 1; else { cvSet('lg-ch-del', JSON.stringify(s)); delete SAVES[CV.sel]; cvWrite(CV.sel); if (CV.cur === CV.sel) CV.cur = null; CV.arm = 0; } cvRender(); return; }
  else if (v === 'undo') { try { const o = JSON.parse(cvGet('lg-ch-del') || 'null'); if (cvOk(o) && !SAVES[CV.sel]) { SAVES[CV.sel] = o; if (cvWrite(CV.sel)) cvSet('lg-ch-del', null); } } catch (_) { } }
  else if (v === 'name' && s) { flAskName(s.cls, n => { s.q = s.q || {}; s.q.pname = n; cvWrite(CV.sel); cvRender(); }); const w = $('flName'); if (w) { w.querySelector('p').textContent = '새 이름을 적어 주세요.'; w.querySelector('#flGo').textContent = '이 이름으로'; const q = w.querySelector('#flNm'); q.value = cvName(s).slice(0, 10); } }
  CV.arm = 0; cvRender();
}
// 들어가는 길: 플레이하기 → (캐릭터가 있으면) 보관실 → 빈 칸 → 직업 고르기 → 이름. 게임에서 나오면 보관실로
{ const p0 = flPlay; flPlay = function () { if (flAny() || cvTstOn()) { FL.seen = false; cvShow(); return; } CV.want = 0; return p0.apply(this, arguments); }; }
{ const b0 = backToSelect; backToSelect = function () { const r = b0.apply(this, arguments); CV.sel = CV.cur == null ? CV.sel : CV.cur; cvShow(); return r; }; }
openCharMenu = function () { const c = CLASSES[P.cls]; showDialog('캐릭터 바꾸기', `${(Q && Q.pname) || c.name} · Lv ${P.lvl}`, '<p>캐릭터 보관실로 갑니다. 지금 캐릭터는 저장되어 나중에 이어서 할 수 있습니다.</p>', [{ label: '취소', ghost: true, fn: closeDialog }, { label: '보관실로', fn: () => backToSelect() }]); };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.flBack'); if (b && flAny()) { e.stopPropagation(); e.preventDefault(); CV.want = null; cvShow(); } }, true);
{ const m0 = flSetMode; flSetMode = function (m) { const r = m0.apply(this, arguments); const b = document.querySelector('.flBack'); if (b) b.textContent = flAny() ? '◀ 보관실로' : '◀ 처음으로'; return r; }; }
/* ---------- 시험용 캐릭터 (2027-01-02) ----------
   직업마다 한 명씩 16명: 만렙 500 · 세트 네 부위 · 신화 장비 +10 · 스킬 모두 최고 · 이야기 모두 끝남(99). 저장 내용은 tst_make.py가 게임을 켜서 만든 tstch.json.
   공유 주소에서는 끝에 #test 를 붙여 한 번 연 기기에서만 단추가 보인다. 시험용은 거래와 창고를 쓸 수 없다: 다른 플레이어나 진짜 캐릭터에게 장비가 넘어가지 않게 */
let CV_TST = null;
function cvTstOn() { try { if (/(^|[#&?])test\b/.test(location.hash)) cvSet('lg-tst', '1'); return !/(^|\.)github\.io$/.test(location.hostname) || cvGet('lg-tst') === '1'; } catch (_) { return false; } }
const cvTstAt = k => { for (let i = 0; i < CV.N; i++) { const s = SAVES[i]; if (s && s.q && s.q.tst && (k == null || s.q.tst === k)) return i; } return null; };
function cvTstHtml() { let n = 0; for (let i = 0; i < CV.N; i++) if (SAVES[i] && SAVES[i].q && SAVES[i].q.tst) n++;
  return `<div><h3>시험용 캐릭터</h3><p>열여섯 직업을 한 명씩 빈 칸에 넣습니다. 레벨 500, 세트 장비, 모든 스킬, 이야기를 모두 끝낸 상태입니다.<br>거래와 창고는 쓸 수 없습니다.</p></div><button class="go" data-v="tadd"${CV.tb ? ' disabled' : ''}>${CV.tb ? '넣는 중…' : n ? '처음 상태로 다시 넣기' : '16명 넣기'}</button>${n ? `<button class="cvk del${CV.ta ? ' arm' : ''}" data-v="tdel">${CV.ta ? '정말 모두 빼기' : `시험용 ${n}명 모두 빼기`}</button>` : ''}`; }
async function cvTstAdd() { if (CV.tb) return; CV.tb = 1; CV.ta = 0; cvRender(); let add = 0, no = 0, first = null;
  try { if (!CV_TST) { const r = await fetch('tstch.json'); if (!r.ok) throw new Error(r.status); CV_TST = await r.json(); }
    for (const o of CV_TST) { if (!cvOk(o)) continue; let i = cvTstAt(o.q.tst); if (i == null) i = cvFree(); if (i == null) { no++; continue; } const had = SAVES[i]; SAVES[i] = JSON.parse(JSON.stringify(o)); if (!cvWrite(i)) { if (had) SAVES[i] = had; else delete SAVES[i]; no++; break; } add++; if (first == null) first = i; }
    if (first != null) CV.sel = first; CV.tp = 0; toast(no ? `${add}명을 넣었습니다 · 자리가 모자라 ${no}명은 넣지 못했습니다` : `시험용 캐릭터 ${add}명을 넣었습니다`, 'gold'); } catch (e) { console.warn('tst', e); toast('시험용 캐릭터를 불러오지 못했습니다. 잠시 뒤에 다시 눌러 주세요', 'bad'); }
  CV.tb = 0; cvRender(); }
function cvTstDel() { if (!CV.ta) { CV.ta = 1; cvRender(); return; } CV.ta = 0; for (let i = 0; i < CV.N; i++) if (SAVES[i] && SAVES[i].q && SAVES[i].q.tst) { delete SAVES[i]; cvWrite(i); if (CV.cur === i) CV.cur = null; } CV.tp = 0; cvRender(); }
const cvIsTst = () => !!(P && Q && Q.tst), cvNo = w => toast(`시험용 캐릭터는 ${w} 쓸 수 없습니다`, 'bad');
{ const a = stashIn, b = stashOut, c = stashUp, d = ahShow, e = ahCollect, f = ahPoll, g = ahOp;
  stashIn = function () { return cvIsTst() ? cvNo('창고를') : a.apply(this, arguments); }; stashOut = function () { return cvIsTst() ? cvNo('창고를') : b.apply(this, arguments); }; stashUp = function () { return cvIsTst() ? cvNo('창고를') : c.apply(this, arguments); };
  ahShow = function () { return cvIsTst() ? cvNo('거래를') : d.apply(this, arguments); }; ahCollect = async function () { return cvIsTst() ? undefined : e.apply(this, arguments); }; ahPoll = async function () { return cvIsTst() ? undefined : f.apply(this, arguments); }; ahOp = async function () { return cvIsTst() ? { no: '시험용 캐릭터는 거래할 수 없습니다' } : g.apply(this, arguments); }; }
/*CV_END*/
