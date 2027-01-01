p='index_new.html'; s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep("""<button class="flBtn go" id="flGo">여정을 시작한다</button></div>';
  document.body.appendChild(w);""","""<button class="flBtn go" id="flGo">여정을 시작한다</button><button class="nmBack" id="flNmBack">◀ 뒤로 가기</button></div>';
  document.body.appendChild(w);
  // 뒤로 가기 (2027-01-01): 이름을 정하지 않고 캐릭터 고르는 화면으로 돌아간다. 휴대폰의 뒤로 가기와 Esc도 같다
  const GHN = /github\\.io$|^127\\.|^localhost$/.test(location.hostname); let pushed = false; try { if (GHN) { history.pushState({ lgName: 1 }, ''); pushed = true; } } catch (_) { }
  const onPop = () => { pushed = false; back(); }, onEsc = e => { if (e.key === 'Escape') back(); };
  const shut = () => { removeEventListener('popstate', onPop); removeEventListener('keydown', onEsc, true); if (w.isConnected) w.remove(); if (pushed) { pushed = false; try { history.back(); } catch (_) { } } };
  const back = () => { if (!w.isConnected) return; shut(); const it = $('intro'); if (it) it.hidden = false; flMainShow(false); flSetMode('new'); };
  addEventListener('popstate', onPop); addEventListener('keydown', onEsc, true); w.querySelector('#flNmBack').onclick = back;""")
rep("w.remove(); done(n); };\n  w.querySelector('#flGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go();","shut(); done(n); };\n  w.querySelector('#flGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go();")
rep("#flName .go{margin-top:8px;width:100%}';","#flName .go{margin-top:8px;width:100%}'\n  + '#flName .nmBack{display:block;width:100%;min-height:44px;margin-top:10px;font:600 15px/1 var(--ui);color:#d9c8a0;background:rgba(20,14,8,.6);border:1px solid #6b5330;border-radius:8px;cursor:pointer}#flName .nmBack:hover{color:#f3dfae;border-color:#a9803f}';")
open(p,'w',encoding='utf8').write(s)
