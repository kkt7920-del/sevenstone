/* ===== 대화창 · 퀘스트창 닫기 X (2027-01-01) =====
   오른쪽 위 X: '닫기·나중에'가 있으면 그 단추와 같고, '계속'만 있는 이야기는 끝까지 넘기고 닫는다(진행이 막히지 않게).
   꼭 골라야 하는 창(DLG_AUTO = 2)에는 X가 없다. Esc도 X와 같다. */
var DLG_CUR = 0;
const DLG_EXIT = /^(닫기|나중에|취소|그만|괜찮|다음에|다시 생각|조금 더 머무르기|돌아가기)/;
const dlgBtns = () => [...$('dlgActions').querySelectorAll('button:not(:disabled)')], dlgLbl = b => b.textContent.replace(/^\d+\./, '').trim();
function dlgX() {
  if ($('dialog').hidden) return; if (DLG_CUR === 2) return; sfx('ui');
  for (let n = 0; n < 24 && !$('dialog').hidden; n++) { const B = dlgBtns(), ex = B.find(b => DLG_EXIT.test(dlgLbl(b)));
    if (ex) { ex.click(); return; } if (DLG_CUR === 2) return; if (DLG_CUR === 1 && B.length === 1) { B[0].click(); continue; }
    try { const s = typeof storyCur === 'function' && storyCur(); if (DLG_CUR === 1 && s && s._cool) s._cool = time + 12; } catch (_) { } try { if (QAUTO.on) qaAutoSet(false, "대화를 닫아 자동 진행을 멈췄습니다"); } catch (_) { } closeDialog(); return; } }
{ const sh = document.querySelector('#dialog .sheet'), x = document.createElement('button'); x.id = 'dlgX'; x.type = 'button'; x.setAttribute('aria-label', '닫기'); x.title = '닫기 (Esc)'; x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'; sh.insertBefore(x, sh.firstChild); x.onclick = e => { e.stopPropagation(); dlgX(); };
  const st = document.createElement('style'); st.textContent = `#dlgX{position:sticky;top:-8px;float:right;z-index:6;width:44px;height:44px;margin:-10px -12px 0 8px;padding:0;display:flex;align-items:center;justify-content:center;color:#ecd08f;background:radial-gradient(circle,rgba(40,28,14,.96) 0 15px,transparent 16px);border:0;cursor:pointer}#dlgX svg{width:18px;height:18px;padding:0}#dlgX::before{content:'';position:absolute;inset:6px;border:1px solid #8a6a3a;border-radius:50%}#dlgX:hover{color:#fff}#dlgX:hover::before{border-color:#ecd08f}#dlgX[hidden]{display:none!important}`; document.head.appendChild(st);
  const S0 = showDialog; showDialog = function () { const a = DLG_AUTO; DLG_AUTO = 0; const r = S0.apply(this, arguments); DLG_CUR = a; x.hidden = a === 2; return r; }; }
