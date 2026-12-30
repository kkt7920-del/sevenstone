/* ===== 보스 대사로 기술 알리기 =====
   바닥에 깔리던 안내 장판(경고 원·부채꼴·직선)을 없애고, 보스가 기술을 쓰기 직전에 하는 말로 무슨 기술인지 알려 준다.
   - 대사는 화면 위쪽 자막(보스 이름과 함께)으로 나온다.
   - 기술마다 대사가 정해져 있어서, 대사를 들으면 어떻게 피해야 할지 알 수 있다.                                     */
function bossLineUi() {
  let d = document.getElementById('bossLine'); if (d) return d;
  d = document.createElement('div'); d.id = 'bossLine'; d.innerHTML = '<small></small><b></b>';
  const st = document.createElement('style');
  st.textContent = '#bossLine{position:fixed;left:6%;right:6%;top:17vh;text-align:center;pointer-events:none;z-index:38;opacity:0;transform:translateY(-6px);transition:opacity .25s,transform .25s}'
    + '#bossLine.on{opacity:1;transform:none}#bossLine small{display:block;color:#c9a46a;font:600 clamp(11px,1.5vw,14px) serif;letter-spacing:.08em;text-shadow:0 1px 4px #000}'
    + '#bossLine b{display:inline-block;margin-top:2px;padding:4px 14px;border-radius:6px;background:rgba(10,6,4,.55);color:#ffe9c8;font:700 clamp(15px,2.3vw,22px)/1.35 serif;text-shadow:0 2px 6px #000}';
  document.head.appendChild(st); document.body.appendChild(d); return d;
}
let BL_T = 0;
function bossSay(m, text, col) {
  if (!m || !text) return;
  const d = bossLineUi(); d.querySelector('small').textContent = (m.def && m.def.name) || ''; d.querySelector('b').textContent = text; d.classList.add('on');
  const my = ++BL_T; later(2.6, () => { if (my === BL_T) d.classList.remove('on'); });
}

// 기술마다 하는 말. sp1·sp2·sp3 = 그 보스가 쓰는 기술 칸 (공용: sp1 내리꽂기, sp3 파동, sp2 부하 부르기)
const BOSS_LINES = {
  sky: { sp1: '네가 선 그 자리에 벼락을 내리리라!', sp3: '날개의 폭풍이 사방으로 퍼져 나간다!', sp2: '무너진 자들이여, 일어나 싸워라!' },
  moon: { sp1: '꺼진 별들이 네 머리 위로 떨어진다!', sp3: '어둠의 물결이 퍼져 나간다, 삼켜져라!', sp2: '꺼진 별들아, 모여라!' },
  fruit: { sp1: '신의 벌이 네 발밑에서 터진다!', sp3: '타락의 파동이 사방으로 번진다!', sp2: '내 열매들아, 깨어나라!' },
  c1fang: { sp1: '크르릉—! (네 발밑의 땅을 할퀴어 터뜨린다)', sp3: '우우우우—! (울부짖음이 사방으로 퍼진다)', sp2: '(무리를 부르는 긴 울음)' },
  c1hoard: { sp1: '이건 다 내 거야! 네 머리 위로 쏟아 주마!', sp3: '더… 더! (썩은 기운이 사방으로 퍼진다)', sp2: '굶주린 자들아, 먹어라!' },
  c1bone: { sp1: '이름 없는 뼈들이 네 발밑에서 솟는다!', sp3: '망자의 울림이 퍼져 나간다… 이름을 잊어라!', sp2: '일어나라, 이름 없는 자들아!' },
  c1draft: { sp1: '창을 던져라! 저 녀석이 선 자리로!', sp3: '창을 들어라! 사방으로 밀어내라!', sp2: '징집병들, 정렬!' },
  c2fang: { sp1: '제물이 선 땅이 터진다! 도망치지 못한다!', sp3: '어머니 땅의 울림이 퍼진다, 피를 바쳐라!', sp2: '땅에 엎드려라, 형제들이여!' },
  c2well: { sp1: '네 발밑에서 피가 터져 나온다!', sp3: '핏물이 차오른다… 사방으로 넘쳐흐른다!', sp2: '우물에 무릎 꿇어라!' },
  c2azar: { sp1: '피가 모자라다! 네가 선 자리를 터뜨려라!', sp3: '땅이 울린다… 더, 더 멀리 퍼져라!', sp2: '제물들아, 일어나 춤춰라!' },
  bellgolem: { sp1: '데에엥— (종의 울림이 사방으로 퍼진다)', sp2: '녹슨 것들아, 일어나라!' },
  idolking: { sp1: '나를 우러러보라! 네 머리 위로 빛이 쏟아진다!', sp2: '빛을 섬기는 자들이여, 오라!' },
  beastking: { sp1: '크르르… (네가 선 자리로 몸을 날리려 한다)', sp2: '무리여, 피를 쫓아라!' },
  boss: { sp1: '시든 꽃잎이여, 사방으로 흩날려라!', sp2: '시들어라, 모두!' }
};
// 기술을 쓰는 순간 그 보스가 원래 하던 짧은 외침·경고 원은 빼고, 위 대사로 바꿔 말한다
{ const ba = bossAbilities; bossAbilities = function (m, dt) {
    const sb = m.def.sb; if (sb === 'c2grave' || sb === 'c2gate' || sb === 'c2fang' || sb === 'c2well' || sb === 'c2azar') return ba.apply(this, arguments);   // 시몬·아론은 기술마다 직접 말한다
    const L = BOSS_LINES[sb || m.type], before = { sp1: m.sp1, sp2: m.sp2, sp3: m.sp3 }, rg = m.raged;
    const ep = effects.push, fl = floater; let said = [];
    effects.push = function (e) { if (e && e.type === 'ring' && (e.dur || 0) >= .65) { try { bTele({ type: 'circle', x: e.x, y: e.y, r: e.r || 1, dur: e.dur }); } catch (_) { } return effects.length; } return ep.apply(this, arguments); };   // 2026-12-19 경고 원 → 빨간 장판(차오르면 터짐)
    floater = function (x, y, t) { if (L && x === m.x && y === m.y && typeof t === 'string') { said.push(t); return; } return fl.apply(this, arguments); };
    try { return ba.apply(this, arguments); }
    finally { effects.push = ep; floater = fl;
      let used = false;
      if (L) for (const k of ['sp1', 'sp3', 'sp2']) if (L[k] && before[k] != null && m[k] > before[k] + .5) { bossSay(m, L[k]); used = true; break; }
      if (!rg && m.raged) { const B = sb && STORY_BOSS[sb]; bossSay(m, (B && B.rage) || said[0] || '크아아아—!', '#ff8a6a'); }
      else if (!used && said.length) bossSay(m, said[0]); } }; }

// 1장 하울의 군주 바르톨: 바닥 경고를 그리지 않고, 큰 기술마다 대사로 알린다
{ if (typeof BT_ACTS !== 'undefined') {
    const say = { quake: '땅을 갈라 주마! 내 앞에 서지 마라!', triple: '세 번 베어 주마, 받아 보아라!', charge: '길을 비켜라! 그대로 짓밟고 지나간다!', jump: '하늘에서 내려찍는다! 그 자리에 있어 보아라!' };
    // 2026-12-22: 기술 대사는 바르톨 등장 · 페이즈 대사와 같은 목소리(bt_intro를 본뜬 녹음 vo/bt_sk_*.mp3)로 읽는다. 공용 보스 목소리 묶음은 쓰지 않는다
    window.BT_SK_TEXT = new Set(Object.values(say));
    for (const k in say) { const f = BT_ACTS[k]; if (f) BT_ACTS[k] = function (m) { bossSay(m, say[k], '#ff9a6a'); try { btVoice('bt_sk_' + k); } catch (_) { } return f.apply(this, arguments); }; }
    const fl = floater; floater = function (x, y, t) { if (zoneId === 'c1throne' && (t === '돌진' || t === '내려찍기')) return; return fl.apply(this, arguments); };
  }
  const BT_TELE = { cone: 1, fan: 1, line: 1, circle: 1 };
  const bg = btGround; btGround = function (c) {
    if (BOSS_TELE || typeof BTS === 'undefined' || !BTS.fx) return bg.apply(this, arguments);
    const keep = BTS.fx; BTS.fx = keep.filter(f => !(f.type in BT_TELE)); try { return bg.apply(this, arguments); } finally { BTS.fx = keep; } };   // 판정용 기록은 그대로, 그림만 뺀다
}
