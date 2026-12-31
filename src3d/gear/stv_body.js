/* ===== 2026-12-24 장 영상 =====
   ch1  · 새 캐릭터의 이름을 정한 직후, 하울 마을에 들어가기 전에 나온다 (인트로를 아직 안 봤으면 인트로부터)
   jade · 바르톨이 쓰러지며 바닥에 떨어진 초록 보석을 주우면 보석 속으로 빨려 들어가며 나온다 → tg_body.js. 언제든 건너뛸 수 있고, 설정에서 다시 본다.
   ch2  · 1장을 마치며 오르나에게 보상을 받은 직후 한 번 나온다 (2026-12-25)
   amber · 아자르가 쓰러지며 떨어뜨린 호박빛 보석을 주우면 나온다 → tg_body.js (2026-12-25)
   topaz · 헬렐(아벨)이 쓰러지며 떨어뜨린 노란 보석을 주우면 나온다 → tg_body.js (2026-12-27)
   ruby · 라칸이 쓰러지며 떨어뜨린 붉은 보석을 주우면 나온다 → tg_body.js (2026-12-27)
   ch4  · 3장을 마치며 오르나에게 보상을 받은 직후 한 번 나온다 (2026-12-27)
   ch5  · 4장을 마치며 오르나에게 보상을 받은 직후 한 번 나온다 (2026-12-30)
   sapphire · 니므가 쓰러지며 떨어뜨린 푸른 보석을 주우면 나온다 → tg_body.js (2026-12-30)
   보석을 정화할 때는 영상이 나오지 않는다 (2026-12-25 규디 요청) */
const stvOff = () => navigator.webdriver && !window.__ivTest;
// 보상 창이 열릴 때 첫 조각을 미리 받아 두어 영상이 바로 시작되게 한다
function stvWarm(k) { if (stvOff() || Q.vCh2 || !ivUseParts()) return; fetch(ivPartUrl(0, k)).then(r => r.arrayBuffer()).catch(() => {}); }
function stvCh3() { if (stvOff() || Q.vCh3) return; Q.vCh3 = 1; persist(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다 · 설정 › 게임에서 다시 볼 수 있습니다'); }, 'ch3'); }   // 2장을 마치며 오르나에게 보상을 받은 직후 (2026-12-26)
function stvCh4() { if (stvOff() || Q.vCh4 || !IV_SRC.ch4) return; Q.vCh4 = 1; persist(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다 · 설정 › 게임에서 다시 볼 수 있습니다'); }, 'ch4'); }   // 3장을 마치며 오르나에게 보상을 받은 직후 (2026-12-27)
function stvCh5() { if (stvOff() || Q.vCh5 || !IV_SRC.ch5) return; Q.vCh5 = 1; persist(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다 · 설정 › 게임에서 다시 볼 수 있습니다'); }, 'ch5'); }   // 4장을 마치며 오르나에게 보상을 받은 직후 (2026-12-30)
function stvCh6() { if (stvOff() || Q.vCh6 || !IV_SRC.ch6) return; Q.vCh6 = 1; persist(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다 · 설정 › 게임에서 다시 볼 수 있습니다'); }, 'ch6'); }   // 5장을 마치며 오르나에게 보상을 받은 직후 (2026-12-31)
function stvCh2() { if (stvOff() || Q.vCh2) return; Q.vCh2 = 1; persist(); playIntro(null, 'ch2'); }
{ const an = flAskName; flAskName = function (cls, done) {
    return an.call(this, cls, n => { if (stvOff()) return done(n);
      const ch1 = () => playIntro(() => done(n), 'ch1');
      if (!FL.seen) { FL.seen = true; playIntro(ch1); } else ch1(); }); }; }
// 설정 · 게임: 장 영상 다시 보기
{ const os2 = openSettings; openSettings = function () { const r = os2.apply(this, arguments);
    try { const a = document.getElementById('stIntro'), c = a && a.closest('.card'); if (c && !document.getElementById('stCh1')) {
        const row = (t, d, id) => { const e = document.createElement('div'); e.className = 'r'; e.innerHTML = `<div><b>${t}</b><small>${d}</small></div><button class="btn" id="${id}">보기</button>`; c.appendChild(e); };
        row('1장 · 무너진 맹세', '백성을 사랑했던 군주가 어떻게 이렇게 되었는가', 'stCh1'); document.getElementById('stCh1').onclick = () => { closeDialog(); playIntro(null, 'ch1'); };
        if (typeof Q === 'object' && Q && (Q.vJade || (Q.pure && Q.pure.includes('jade')))) { row('비취가 담은 진실', '보석 속에서 본 바르톨의 거래와 마지막', 'stJade'); document.getElementById('stJade').onclick = () => { closeDialog(); playIntro(null, 'jade'); }; }
        if (typeof Q === 'object' && Q && Q.stage >= 5) { row('2장 · 땅의 심장', '풍요롭던 오아시스에 기근이 찾아온 날', 'stCh2'); document.getElementById('stCh2').onclick = () => { closeDialog(); playIntro(null, 'ch2'); }; }
        if (typeof Q === 'object' && Q && (Q.vAmber || Q.stage >= 9 || (Q.stones || []).includes('amber'))) { row('땅의 호박이 담은 진실', '보석 속에서 본 아자르의 밤과 비', 'stAmber'); document.getElementById('stAmber').onclick = () => { closeDialog(); playIntro(null, 'amber'); }; }
        if (typeof Q === 'object' && Q && Q.stage >= 9) { row('3장 · 본능의 도시', '아인샘을 떠난 마차가 돌아오지 않는다', 'stCh3'); document.getElementById('stCh3').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'ch3'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.ruby && ((Q.vGem && Q.vGem.ruby) || Q.stage >= 13 || (Q.stones || []).includes('ruby'))) { row('루비가 담은 진실', '보석 속에서 본 배고픈 남매와 빵 하나', 'stRuby'); document.getElementById('stRuby').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'ruby'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.ch4 && Q.stage >= 13) { row('4장 · 신이 된 사람', '아벨이 신이 되어 있다는 소문이 들려온다', 'stCh4'); document.getElementById('stCh4').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'ch4'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.topaz && ((Q.vGem && Q.vGem.topaz) || Q.stage >= 17 || (Q.stones || []).includes('topaz'))) { row('황옥이 담은 진실', '보석 속에서 본, 도우러 온 사람이 신이 되기까지', 'stTopaz'); document.getElementById('stTopaz').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'topaz'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.ch5 && Q.stage >= 17) { row('5장 · 하늘의 절망', '엘을 잃은 사람들이 저마다 믿을 것을 만든다', 'stCh5'); document.getElementById('stCh5').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'ch5'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.sapphire && ((Q.vGem && Q.vGem.sapphire) || Q.stage >= 21 || (Q.stones || []).includes('sapphire'))) { row('청옥이 담은 진실', '보석 속에서 본 니므와 아들, 그리고 벽돌 하나', 'stSapphire'); document.getElementById('stSapphire').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'sapphire'); }; }
        if (typeof Q === 'object' && Q && IV_SRC.ch6 && Q.stage >= 21) { row('6장 · 별 없는 바닷가', '빛이 닿지 않는 땅에서, 불은 곧 두려움이 된다', 'stCh6'); document.getElementById('stCh6').onclick = () => { closeDialog(); playIntro(ok => { if (!ok) toast('영상을 불러오지 못했습니다'); }, 'ch6'); }; } } } catch (e) { console.warn('stv', e); }
    return r; }; }
// 영상이 도는 동안에는 뒤의 게임을 멈춘다: 휴대폰에서 영상이 끊기지 않고, 그 사이 다치지도 않는다
{ const fs0 = frameStep; frameStep = function (now) { if (started && document.getElementById('ivWrap')) { last = now; return; } return fs0.apply(this, arguments); }; }
