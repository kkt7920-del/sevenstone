/* ===== 첫 화면 게임 설명 (2027-01-01) =====
   첫 화면의 짧은 소개 글 + '게임 설명' 창: 게임 소개 · 화면 설명(실제 게임 화면에 번호) · 조작법 · 직업. 설정에서도 다시 볼 수 있다. */
const AB_UI = {
  m: { n: '휴대폰', w: 844, h: 390, img: 'art/ui_m.webp', L: [
    [6, 6, 170, 17, '지역 이름과 지도', '지금 있는 곳입니다. 지도는 이 지역 지도, 전체는 대륙 지도, ≡는 게임 메뉴, 임은 임무 창 켜기·끄기'],
    [737, 6, 101, 19, '임무 창', '누르면 할 일이 펼쳐지고, 그곳으로 저절로 걸어가 이야기를 이어 갑니다. 화면을 누르면 멈춥니다'],
    [86, 354, 63, 30, '기본 공격 · 부 기본', '적을 누르면 쓰는 공격입니다. 스킬을 끌어다 놓아 바꿀 수 있고, 부 기본은 기본 칸을 쓸 수 없을 때 대신 나갑니다'],
    [155, 320, 156, 66, '스킬 칸 10개', '누르면 가까운 적에게, 누른 채 끌면 원하는 방향으로 씁니다. 길게 누르면 설명이 나오고, 그대로 기본·특수 칸으로 끌면 공격 칸에 등록됩니다'],
    [315, 353, 182, 33, '레벨 · 생명력 · 정신력 · 경험치', '빨강은 생명력, 파랑은 정신력(스킬을 쓰는 힘), 맨 아래 줄은 경험치입니다'],
    [500, 355, 28, 28, '변신', '같은 직업의 두 번째 모습으로 바꿉니다. 모습마다 스킬이 다릅니다'],
    [533, 352, 156, 34, '물약 칸', '벨트를 차면 열립니다. 눌러서 마시고, 빈 칸을 누르면 물약을 고릅니다'],
    [692, 353, 34, 32, '메뉴', '능력치, 스킬, 가방, 캐릭터, 이동, 소리, 대화창, 설정을 엽니다. 빨간 점은 아직 안 쓴 포인트가 있다는 표시입니다'],
    [731, 354, 63, 30, '특수 공격 · 부 특수', '기본 공격보다 먼저 나가는 스킬을 놓는 칸입니다. 쓸 수 없을 때는 부 특수, 기본, 부 기본 차례로 이어집니다']] },
  d: { n: '컴퓨터', w: 1600, h: 900, img: 'art/ui_d.webp', L: [
    [6, 6, 228, 22, '지역 이름과 지도', '지금 있는 위치와 지역입니다. 지도(Tab)는 이 지역 지도, 전체(M)는 대륙 지도, ≡는 게임 메뉴, 임은 임무 창'],
    [1394, 6, 200, 182, '임무 창', '할 일과 가까운 사건이 나옵니다. 글을 누르면 그곳으로 저절로 걸어가고, 안내(L)에서 지역과 추천 사냥터를 봅니다. 맨 아래는 모은 세븐스톤입니다'],
    [11, 815, 322, 75, '대화창', '얻은 물건, 전투 기록, 안내 글이 쌓입니다'],
    [349, 811, 42, 82, '기본 공격 · 부 기본', '적을 누르면 쓰는 공격입니다. 스킬을 끌어다 놓아 바꿀 수 있고, 부 기본은 기본 칸을 쓸 수 없을 때 대신 나갑니다'],
    [405, 805, 226, 94, '스킬 칸 10개', '1 2 3 Q E · R T G Z X 키로, 마우스가 가리키는 방향에 씁니다. 스킬 창(K)에서 끌어다 놓습니다. 길게 누른 채 기본·특수 칸으로 끌면 공격 칸에 등록됩니다'],
    [642, 784, 300, 20, '이름 · 레벨 · 돈', '닉네임, 지금 레벨, 가진 돈(냥)입니다', 1],
    [694, 806, 194, 26, '능력치 · 변신 · 스킬', 'STAT(C)은 능력치, 가운데(F)는 두 번째 모습으로 변신, SKILL(K)은 스킬 배우기. 빛나면 쓸 포인트가 있습니다', 1],
    [640, 832, 300, 67, '생명력 · 정신력 · 경험치', '빨강은 생명력, 파랑은 정신력(스킬을 쓰는 힘), 보라는 경험치입니다', 1],
    [951, 806, 226, 50, '물약 칸', '벨트를 차면 열립니다. 눌러서 마시고, 빈 칸을 누르면 물약을 고릅니다'],
    [951, 859, 222, 40, '메뉴', '가방(I), 캐릭터, 이동, 소리, 대화창, 설정을 엽니다', 1],
    [1193, 811, 42, 82, '특수 공격 · 부 특수', '기본 공격보다 먼저 나가는 스킬을 놓는 칸입니다. 쓸 수 없을 때는 부 특수, 기본, 부 기본 차례로 이어집니다'],
    [1249, 815, 340, 75, '사냥 정보', '사냥한 시간과 처치 수, 얻은 경험치와 돈입니다']] } };
const AB_CLS = [['sword', '견습기사', '한손검과 방패로 빠르게 베고 막기', '전사', '대검으로 느리지만 넓게 쓸어 버리기'], ['lance', '창술사', '긴 창으로 여럿을 한 줄로 꿰뚫기', '궁수', '멀리서 화살 퍼붓기'],
  ['rogue', '도적', '쌍단검과 덫으로 급소 노리기', '격투가', '맨주먹 연타와 기공'], ['priest', '사제', '빛의 망치로 싸우며 치유', '이단심판관', '사슬과 불로 심판'],
  ['mage', '매지션', '불·얼음·번개 마법', '드루이드', '거대한 곰으로 변해 싸우기'], ['mech', '메카닉', '전투 기체를 설치하고 합체', '아이언봇', '날개 달린 로봇 슈트를 입고 전투'],
  ['gun', '레인저', '쌍권총으로 쉴 새 없이 사격', '스피릿', '산탄총과 폭탄, 포격 지원'], ['tamer', '연금술사', '강철·모래·독약·어둠을 다루기', '정령사', '불·물·바람·번개의 정령 부르기']];
{ const st = document.createElement('style'); st.textContent = `
@media (min-height:521px){body.hud1:not(.mob) #dock.dwide .core{position:relative;gap:0!important;justify-content:flex-start!important;align-self:center}
 body.hud1:not(.mob) #dock.dwide .core .modes{position:absolute;left:0;right:0;bottom:calc(100% + 2px);margin:0!important}
 body.hud1:not(.mob) #dock.dwide .core .cmdbar{margin-top:0!important;margin-bottom:-1px!important}body.hud1:not(.mob) #dock.dwide .core .gem{margin-bottom:-4px}}
#flMain .hd .ds{margin-top:14px;max-width:min(560px,86vw);font:500 clamp(13px,1.25vw,16px)/1.6 var(--ui);color:#e9dfc8;text-shadow:0 1px 3px #000,0 0 12px #000;word-break:keep-all;text-wrap:balance}
@media (max-height:620px){#flMain .hd .ds{margin-top:8px;font-size:13px;line-height:1.45;max-width:78vw}#flMain .hd{margin-top:28vh!important}#flMain .mn{display:grid!important;grid-template-columns:1fr 1fr;width:min(460px,60vw)!important}}
#flInfo{position:fixed;inset:0;z-index:9001;display:flex;align-items:center;justify-content:center;background:rgba(4,4,6,.78);color:#e8dcc0;font:400 15px/1.6 var(--ui)}
#flInfo .bx{display:flex;flex-direction:column;width:min(980px,100vw - 20px);height:min(760px,100dvh - 20px);border:1px solid #6b5330;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#221a11,#120e09)}
#flInfo .tb{display:flex;align-items:stretch;border-bottom:1px solid #4d3c22;flex:none}#flInfo .tb button{flex:1;min-height:48px;padding:0 4px;font:600 15px/1.2 var(--ui);color:#b8a780;background:none;border:0;border-bottom:3px solid transparent;cursor:pointer;word-break:keep-all}
#flInfo .tb button.on{color:#f3dfae;border-bottom-color:#c9a25a}#flInfo .tb #flInfoX{flex:0 0 52px;font-size:20px;color:#d9c8a0}
#flInfo .bd{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:18px clamp(14px,3vw,28px) 22px;word-break:keep-all;user-select:text;-webkit-user-select:text}
#flInfo h3{margin:22px 0 8px;font:700 18px/1.35 var(--display);color:#ecd08f}#flInfo .bd>h3:first-child{margin-top:0}#flInfo p{margin:0 0 10px;max-width:50em}
#flInfo ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}#flInfo li b{color:#f3e2b8}
#flInfo .sw2{display:flex;gap:8px;margin-bottom:12px}#flInfo .sw2 button{min-height:40px;padding:0 18px;font:600 14px/1 var(--ui);color:#c9b48a;background:#1a140c;border:1px solid #5a4728;border-radius:8px;cursor:pointer}#flInfo .sw2 button.on{color:#1a1208;background:#d3ad63;border-color:#d3ad63}
#flInfo .sc{position:relative;width:100%;border:1px solid #6b5330;border-radius:6px;overflow:hidden;background:#0b0906}#flInfo .sc img{display:block;width:100%;height:100%}
#flInfo .sc i{position:absolute;border:2px solid #ffd766;border-radius:5px;box-shadow:0 0 0 1px rgba(0,0,0,.7)}#flInfo .no{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#ffd766;color:#1a1208;font:700 13px/1 var(--ui);font-style:normal;flex:none;box-shadow:0 1px 3px #000}
#flInfo .sc .no{position:absolute;transform:translate(-50%,-50%);width:clamp(17px,2.6vw,24px);height:clamp(17px,2.6vw,24px);font-size:clamp(11px,1.5vw,13px)}
#flInfo .ls{margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px 26px}#flInfo .ls li{display:grid;grid-template-columns:24px minmax(0,1fr);gap:4px 10px;align-content:start}#flInfo .ls b{align-self:center}#flInfo .ls div{grid-column:2}#flInfo .ls span.cr{grid-column:2;display:block;border:1px solid #4d3c22;border-radius:5px;background-repeat:no-repeat;margin:2px 0}
#flInfo .ks{display:grid;grid-template-columns:minmax(96px,auto) minmax(0,1fr);gap:9px 14px;margin:0}#flInfo .ks dt{font-weight:600;color:#f3e2b8}#flInfo .ks dd{margin:0}
#flInfo .cl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:14px}#flInfo .cl figure{margin:0;border:1px solid #4d3c22;border-radius:8px;overflow:hidden;background:#17110a}#flInfo .cl img{display:block;width:100%;aspect-ratio:2.1;object-fit:cover;object-position:50% 12%}#flInfo .cl figcaption{padding:10px 12px 12px;font-size:14px;display:grid;gap:4px}#flInfo .cl b{color:#f3e2b8}
#flInfo .gm{display:flex;gap:10px;margin:4px 0 12px;flex-wrap:wrap}#flInfo .gm i{width:30px;height:30px}
#flInfo .ft2{flex:none;display:flex;gap:10px;padding:10px 14px;border-top:1px solid #4d3c22}#flInfo .ft2 button{flex:1;min-height:46px}#flInfo .ft2 .nmBack{font:600 15px/1 var(--ui);color:#d9c8a0;background:rgba(20,14,8,.6);border:1px solid #6b5330;border-radius:8px;cursor:pointer}#flInfo .ft2 .flBtn{padding:10px}
@media (max-height:520px){#flInfo .bx{height:calc(100dvh - 8px)}#flInfo .tb button{min-height:42px;font-size:14px}#flInfo .bd{padding-top:12px}#flInfo .ft2{padding:6px 12px}#flInfo .ft2 button{min-height:40px}}
@media (max-width:520px){#flInfo .tb button{font-size:14px}#flInfo .tb #flInfoX{flex-basis:44px}}`; document.head.appendChild(st); }
function abPage(t, dev) {
  if (t === 0) return `<h3>일곱 보석과 마지막 가디언</h3><p>창조의 신 엘이 이레 동안 지은 세상. 가디언들이 금지된 열매를 먹던 날, 일곱 보석은 금이 간 채 흩어지고 세상은 죽음과 악함에 물들었습니다.</p><p>당신은 엘의 자녀, 마지막 가디언입니다. 일곱 지역의 이야기를 따라가며 악함의 가디언을 넘어서고, 세븐스톤을 되찾아 세상을 회복하세요.</p>
<h3>이렇게 즐깁니다</h3><ul><li><b>이야기를 따라가기</b><br>마을 사람의 부탁을 듣고 사냥터와 던전을 지나 장마다 보스를 만납니다. 첫 길잡이는 하울 마을 광장의 오르나입니다.</li><li><b>키우기</b><br>레벨이 오르면 스킬과 능력치 포인트를 받습니다. 사냥으로 얻은 장비를 입으면 모습도 바뀝니다.</li><li><b>보스와 싸우기</b><br>바닥에 붉은 자리가 보이면 곧 공격이 떨어집니다. 그 자리에서 벗어나세요.</li><li><b>저장</b><br>지금 쓰는 기기에 저절로 저장됩니다. 다른 기기나 다른 브라우저에서는 이어지지 않습니다.</li></ul>
<p style="margin-top:16px">휴대폰은 가로로 눕히면 화면이 넓어 편합니다.</p>`;
  if (t === 1) { const U = AB_UI[dev], pc = (a, b) => (a / b * 100).toFixed(2) + '%';
    const mk = U.L.map(([x, y, w, h, , , s], i) => `<i style="left:${pc(x, U.w)};top:${pc(y, U.h)};width:${pc(w, U.w)};height:${pc(h, U.h)}"></i><span class="no" style="left:${pc(s ? x - (dev === 'm' ? 0 : 4) : Math.max(dev === 'm' ? 14 : 16, Math.min(U.w - 16, x + w / 2)), U.w)};top:${pc(s ? y + h / 2 : y > U.h / 2 ? y - (dev === 'm' ? 12 : 18) : y + h + (dev === 'm' ? 10 : 16), U.h)}">${i + 1}</span>`).join('');
    const cr = ([x, y, w, h]) => { const m = dev === 'm' ? 3 : 4, X = Math.max(0, x - m), Y = Math.max(0, y - m), W = Math.min(U.w - X, w + m * 2), H = Math.min(U.h - Y, h + m * 2), k = Math.min(300 / W, 92 / H, dev === 'm' ? 1.9 : 1.5); return `<span class="cr" style="width:${(W * k).toFixed(0)}px;height:${(H * k).toFixed(0)}px;max-width:100%;background-image:url(${U.img});background-size:${(U.w * k).toFixed(1)}px ${(U.h * k).toFixed(1)}px;background-position:${(-X * k).toFixed(1)}px ${(-Y * k).toFixed(1)}px"></span>`; };
    return `<div class="sw2">${['m', 'd'].map(k => `<button data-dev="${k}" class="${k === dev ? 'on' : ''}">${AB_UI[k].n} 화면</button>`).join('')}</div><div class="sc" style="aspect-ratio:${U.w}/${U.h}"><img src="${U.img}" alt="${U.n} 게임 화면">${mk}</div><ul class="ls">${U.L.map((q, i) => `<li><span class="no">${i + 1}</span><b>${q[4]}</b>${cr(q)}<div>${q[5]}</div></li>`).join('')}</ul>`; }
  const dl = L => `<dl class="ks">${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  if (t === 2) { const M = '<h3>휴대폰</h3>' + dl([['바닥 누르기', '그 자리로 걸어갑니다'], ['누른 채 끌기', '손가락을 따라 계속 걷습니다'], ['빠르게 두 번 누르기', '그쪽으로 굴러서 피합니다'], ['적 누르기', '쫓아가서 공격합니다'], ['사람 누르기', '다가가서 말을 겁니다'], ['스킬 누르기', '가장 가까운 적에게 씁니다'], ['스킬 끌기', '끈 방향으로 조준하고, 손을 떼면 나갑니다. 단추로 되돌아와 놓으면 취소'], ['스킬 길게 누르기', '스킬 설명을 봅니다'], ['임무 창 누르기', '할 일이 있는 곳으로 저절로 갑니다']]),
      D = '<h3>컴퓨터</h3>' + dl([['왼쪽 클릭', '걷기, 적 공격, 말 걸기. 누르고 있으면 계속 걷습니다'], ['W A S D · 방향키', '직접 걷기'], ['빠르게 두 번 클릭', '그쪽으로 굴러서 피하기'], ['1 2 3 Q E R T G Z X', '스킬 쓰기 (마우스가 가리키는 방향)'], ['F', '변신'], ['K · C · I', '스킬 · 능력치 · 가방'], ['Tab · M', '지역 지도 · 대륙 지도'], ['J · L', '세븐스톤 · 안내서'], ['Esc', '창 닫기, 게임 메뉴']]) + '<p style="margin-top:12px">키는 게임 안 설정에서 바꿀 수 있습니다.</p>';
    return (dev === 'm' ? M + D : D + M) + '<h3>알아 두면 좋아요</h3><ul><li>마을 광장에는 괴물이 들어오지 못하고 생명력이 빨리 찹니다.</li><li>장비는 가까이 지나가면 저절로 줍습니다.</li><li>임무 자동 진행 중에 사냥은 직접 하고 싶다면 설정에서 퀘스트 자동 사냥을 끄세요.</li></ul>'; }
  return `<p>직업은 여덟 가지이고, 직업마다 두 가지 모습으로 변신합니다. 캐릭터는 직업마다 하나씩 따로 저장됩니다.</p><div class="cl">${AB_CLS.map(([k, a, b, c, d]) => `<figure><img loading="lazy" src="art/banner/${k}.jpg" alt=""><figcaption><div><b>${a}</b> · ${b}</div><div><b>${c}</b> · ${d}</div></figcaption></figure>`).join('')}</div>`; }
function abOpen(tab) {
  if ($('flInfo')) return; const w = document.createElement('div'), menu = !started; w.id = 'flInfo'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', '게임 설명');
  let t = tab || 0, dev = matchMedia('(pointer: coarse)').matches ? 'm' : 'd';
  w.innerHTML = `<div class="bx"><div class="tb">${['게임 소개', '화면 설명', '조작법', '직업'].map((n, i) => `<button data-t="${i}">${n}</button>`).join('')}<button id="flInfoX" aria-label="닫기">✕</button></div><div class="bd"></div><div class="ft2"><button class="nmBack" id="flInfoBack">◀ 뒤로 가기</button>${menu ? '<button class="flBtn" id="flInfoGo">플레이하기</button>' : ''}</div></div>`;
  document.body.appendChild(w); const bd = w.querySelector('.bd'), paint = top => { bd.innerHTML = abPage(t, dev); if (top) bd.scrollTop = 0; w.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', +b.dataset.t === t)); }; paint(1);
  let pushed = false; try { if (/github\.io$|^127\.|^localhost$/.test(location.hostname)) { history.pushState({ lgInfo: 1 }, ''); pushed = true; } } catch (_) { }
  const onPop = () => { pushed = false; shut(); }, onKey = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); shut(); } };
  const shut = () => { if (!w.isConnected) return; removeEventListener('popstate', onPop); removeEventListener('keydown', onKey, true); w.remove(); if (pushed) { pushed = false; try { history.back(); } catch (_) { } } };
  addEventListener('popstate', onPop); addEventListener('keydown', onKey, true);
  for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'wheel']) w.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  w.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (e.target === w) return shut(); if (!b) return; if (b.dataset.t) { t = +b.dataset.t; paint(1); } else if (b.dataset.dev) { dev = b.dataset.dev; paint(); } else if (b.id === 'flInfoGo') { shut(); flPlay(); } else shut(); });
}
{ const p0 = paused; paused = function () { return !!$('flInfo') || p0.apply(this, arguments); }; }
{ const os = openSettings; openSettings = function () { const r = os.apply(this, arguments);
    try { const a = document.getElementById('stIntro'), c = a && a.closest('.card'); if (c && !document.getElementById('stAbout')) { const e = document.createElement('div'); e.className = 'r'; e.innerHTML = '<div><b>게임 설명</b><small>화면 설명, 조작법, 직업을 봅니다</small></div><button class="btn" id="stAbout">보기</button>'; c.insertBefore(e, c.firstChild); document.getElementById('stAbout').onclick = () => { closeDialog(); abOpen(1); }; } } catch (e) { console.warn('about', e); }
    return r; }; }
{ const fi = flMainInit; flMainInit = function () { const r = fi.apply(this, arguments); try { const m = $('flMain'); if (m && !m.querySelector('#flAbout')) {
      const d = document.createElement('div'); d.className = 'ds'; d.textContent = '흩어진 일곱 보석을 찾아 세상을 회복하는 액션 RPG. 여덟 직업 중 하나를 골라 일곱 지역의 이야기를 따라가세요.'; m.querySelector('.hd').appendChild(d);
      const b = document.createElement('button'); b.className = 'flBtn sub'; b.id = 'flAbout'; b.textContent = '게임 설명'; m.querySelector('#flmNew').after(b); b.onclick = () => abOpen(0); } } catch (e) { console.warn('about', e); } return r; }; }
