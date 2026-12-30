/* ===== 1장 · 갈망의 군주: 새 맵을 진짜 1장으로 (2026-12-12) ==========================================================
   옛 '하울 변경 숲'(mist)은 쓰지 않는다. 그리로 가던 모든 길은 새 하울 마을(c1town)로 온다.
   마을 바깥 들판에 다른 장으로 가는 옛 출구 셋(광산 마을 돌문 · 루멘 교역도시 · 솔바람 구릉)을 그대로 둔다.
   1장 이야기(오르나 → 남은 사람들 → 벌목장 → 농가 → 묘지 → 전장 → 기사단장)는 새 맵 위에서 진행된다. */
const HUB_EXITS = [
  { id: 'gate', name: '돌문 · 광산 마을', x: 112, y: 26, hue: '255,200,140' },
  { id: 'tocity', to: 'city', at: { x: 5.4, y: 24.5 }, name: '루멘 교역도시', x: 22, y: 20, hue: '255,220,140' },
  { id: 'tohills', to: 'hills', at: { x: 24.5, y: 5 }, name: '솔바람 구릉', x: 106, y: 106, hue: '190,230,160' }
];
const hubNear = id => { const e = HUB_EXITS.find(o => o.id === id), dx = 64 - e.x, dy = 64 - e.y, l = Math.hypot(dx, dy); return { x: e.x + dx / l * 3, y: e.y + dy / l * 3 }; };
// every way into the old forest now leads to the new village, next to the exit that matches where you came from
{ const lz = loadZone; loadZone = function (id) { return lz.call(this, id === 'mist' ? C1_TOWN : id); }; }
{ const tv = travel; travel = function (id, at) {
    if (id === 'mist') { id = C1_TOWN;
      at = !at ? null : at.x > 40 ? hubNear('gate') : at.x < 8 ? hubNear('tocity') : at.y > 40 ? hubNear('tohills') : null; }
    return tv.call(this, id, at); }; }
// the altar of El stands in the middle of the new square
Object.assign(BELL, { x: 64, y: 64, ax: 64.2, ay: 65.5 });

setTimeout(() => {
  if (typeof MT !== 'undefined' && MT.boss) MT.boss.name = '하울의 군주 바르톨';
  // the knight-commander only stands at the end of the ashen field once the story has brought you there
  { const bw = bossWanted; bossWanted = function () { if (zoneId === 'c1seed') return !!ZONE.boss && Q.stage >= 3; return bw(); }; }
  const T = C1_TOWN;
  STORY[0] = [
    { t: 'talk', npc: 'orna', zone: T, title: '길잡이 오르나와 대화하기', hint: '하울 마을 광장 · 제단 옆 · 머리 위 ! 표시',
      d: `<p>가디언이로구먼. 엘께서 아직 이 땅을 잊지 않으셨어. …보다시피 하울은 이제 폐허일세. 불탄 집, 무너진 성벽, 아무도 돌보지 않는 밭.</p><p>밤이면 죽은 병사들이 일어나 걸어 다니네. 마을까지 내려온 적도 있어. 남은 사람은 몇 되지 않아.</p>`,
      ch: [{ label: '이곳에 무슨 일이 있었습니까?', reply: `<p>하울이 처음부터 이랬던 건 아닐세. 숲과 들이 넉넉했고, 이웃 나라 사람들이 장을 보러 오던 땅이었지.</p><p>젊은 군주가 왕좌에 오르던 날을 기억하네. 백성을 아끼는 좋은 군주였어. 우리는 다 기뻐했지. …그런데 어느 날 <b>회색 망토를 쓴 자</b>가 성에 다녀간 뒤로, 모든 게 달라졌다네.</p>` },
           { label: '죽은 병사들은 어디서 옵니까?', reply: `<p>전쟁에서 돌아오지 못한 우리 아들들일세. 군주가 일으켜 세웠다는 소문이 있어. …자세한 건 마을 사람들에게 들어 보게. 다들 하나씩 잃은 게 있으니.</p>` }] },
    { t: 'talk', npc: 'serin', zone: T, title: '약초꾼 세린 만나기', hint: '하울 남쪽 입구 광장 · 우물가',
      d: `<p>어서 와요. 전쟁터에서 돌아온 사람들을 돌보고 있어요. 돌아온 사람이 몇 안 돼요. 약보다 붕대가 더 빨리 떨어져요.</p><p>군주님은 나라를 지키려는 거라고 했어요. 그래서 다들 보냈죠. 남편도, 아들도, 오빠도… 지켜야 할 마을은 이렇게 비어 가는데.</p>` },
    { t: 'talk', npc: 'hana', zone: T, title: '대장장이 하나 만나기', hint: '하울 마을 광장 · 대장간 앞',
      d: `<p>…이 망치로 쟁기를 만들던 때가 있었지. 군주의 명령이 내려온 뒤로는 창날과 칼만 두드렸어. 밤낮으로.</p><p>내가 만든 창을 들고 나간 아이들이 하나도 돌아오지 않더군. 그래서 손을 놓았네. 이제는 무엇을 만들어야 할지 모르겠어. 자네 무기라면… 손봐 주지.</p>` },
    { t: 'talk', npc: 'miro', zone: T, title: '행상인 미로 만나기', hint: '하울 마을 광장 · 상점 앞',
      d: `<p>장사요? 하고말고. 전쟁 통에도 장사는 됐소. 이쪽에도 곡식을 팔고, 저쪽에도 칼을 팔았지. 덕분에 금화는 넉넉하오.</p><p>…그런데 이상하지. 금화가 쌓일수록 살 사람이 없어지더군. 손님이 다 전쟁터에 누워 있으니.</p>`,
      ch: [{ label: '양쪽에 다 팔았습니까?', reply: `<p>…다들 그랬소. 군주님도 더 많이, 나도 더 많이. 그게 그때는 당연했소.</p>` }, { label: '물건을 보여 주세요', reply: `<p>좋소, 좋소. 언제든 들르시오. 금화는 이제 별 쓸모가 없지만, 그래도 받기는 하오.</p>` }] },
    { t: 'talk', npc: 'pona', zone: T, title: '우리지기 포나 만나기', hint: '하울 마을 광장 · 조련사 우리 앞',
      d: `<p>주인들이 전쟁에 끌려가고 남은 짐승들을 돌보고 있어요. 아빠도 끌려갔어요.</p><p>밤에 숲 쪽에서 발소리가 들리면 아빠인가 싶어서 나가 봐요. …근데 아빠는 그렇게 쇳소리를 내면서 걷지 않았어요.</p>` },
    { t: 'go', zone: 'c1saw', x: 66, y: 74, r: 5, title: '벌목장 숲길의 벌목장으로 가기', hint: '하울 마을 서쪽 출구 → 벌목장 숲길' },
    { t: 'talk', npc: 'os', zone: 'c1saw', title: '나무꾼 오스와 이야기하기', hint: '벌목장 숲길 · 벌목장',
      d: `<p>왔구먼. 보다시피 남아난 나무가 없네.</p><p>방책을 세워라, 창을 만들어라. 군주님 명령이라는데 내가 별수 있나. 그래서 이 숲을 다 베었지. 그 창을 우리 아들 녀석이 들고 나갔어. 내가 벤 나무로 만든 창을 말일세. 그 뒤로는 도끼만 잡으면 그 녀석 얼굴이 떠올라.</p><p>저기 그루터기 옆에 명령서가 아직 박혀 있을 걸세. 붉은 봉인이 찍힌 거. 가서 한번 보게.</p>` },
    { t: 'read', zone: 'c1saw', x: 60, y: 70, name: '징집 명령서', title: '그루터기에 박힌 징집 명령서 읽기', hint: '벌목장 숲길 · 벌목장 · 빛기둥',
      d: `<p class="lore">"나라를 지키기 위하여, 열다섯이 넘은 사내는 모두 창을 들고 성으로 모일 것. 숲의 나무는 남김없이 베어 방책으로 삼을 것. — 하울의 군주"</p><p>붉은 봉인 옆에 손톱으로 긁은 글씨가 남아 있다. <b>"지키려다 다 잃겠소."</b></p>` },
    { t: 'kill', zone: 'c1saw', n: 20, title: '벌목장 숲길의 죽은 병사들 잠재우기', hint: '벌목장 숲길 어디서든' },
    { t: 'read', zone: 'c1farm', x: 58, y: 54, name: '시종의 일기 · 첫 장', title: '불탄 농가에서 시종의 일기 찾기', hint: '하울 마을 북쪽 출구 → 버려진 농가 들판 · 불탄 농가',
      d: `<p>재 속에서 그을린 가죽 표지의 일기가 나온다. 군주의 시종이 쓴 것이다.</p><p class="lore">"오늘 밤도 군주께서는 잠들지 못하신다. 나는 촛불을 들고 문가에 서 있다. 회색 망토를 쓴 자가 다녀간 뒤로 같은 말만 되뇌신다. '나라가 불탈 것이다. 나는 아무것도 아닌 자가 될 것이다.' 물잔을 드려도 받지 않으신다. 그자가 남긴 초록 보석만, 손이 하얘지도록 쥐고 계신다."</p>` },
    { t: 'kill', zone: 'c1farm', n: 20, title: '농가를 떠도는 망자들 잠재우기', hint: '버려진 농가 들판 어디서든' },
    { t: 'talk', npc: 'hanna', zone: 'c1grave', title: '옛 묘지 언덕의 어머니 한나 만나기', hint: '하울 마을 동쪽 출구 → 옛 묘지 언덕 · 새 무덤들',
      d: `<p>우리 아이는 열여섯이었어요. 징집 명령서에 이름이 적혀 있었죠. 군주님이 나라를 지키려는 거라고 했어요.</p><p>그런데 밤마다 저 언덕에서 그 아이 목소리가 들려요. "엄마, 아직 싸워야 해요." …무덤 속에서도 싸우고 있어요. 제발, 그 아이를 쉬게 해 주세요.</p>` },
    { t: 'kill', zone: 'c1grave', n: 25, title: '묘지를 떠도는 망자들 잠재우기', hint: '옛 묘지 언덕 어디서든' },
    { t: 'talk', npc: 'hanna', zone: 'c1grave', title: '한나에게 돌아가기', hint: '옛 묘지 언덕 · 한나',
      d: `<p>…조용해졌어요. 그 아이 목소리가 마지막으로 들렸어요. "엄마, 이제 집에 가도 돼요?"</p><p>네가 지키려던 건 이 나라가 아니라 나였구나. 이제 됐다. 이제 쉬어라, 아가. <b>잘 가거라.</b></p><p>…고마워요. 전쟁이 시작되고 처음으로 작별을 말했어요.</p>` },
    { t: 'read', zone: 'c1seed', x: 36, y: 72, name: '시종의 일기 · 마지막 장', title: '불탄 보급 수레에서 일기 마지막 장 찾기', hint: '하울 마을 남쪽 출구 → 시든 전장 · 불탄 보급 수레',
      d: `<p>수레 바퀴 아래 찢겨 나간 일기의 마지막 장이 끼어 있다.</p><p class="lore">"이기고 돌아오신 밤일수록 군주의 손은 더 떨린다. 어제는 내 이름을 부르지 못하셨다. 열다섯 해를 곁에서 모신 이름을. 보석을 놓으시라 했더니, 나를 처음 보는 사람처럼 보셨다. 이제는 군주께서 보석을 쥔 것이 아니다. <b>보석이 군주를 쥐고 있다.</b> 지금도 벽 너머로 들린다. 더… 더… 더…"</p>` },
    { t: 'kill', zone: 'c1seed', n: 30, title: '끝나지 않는 싸움 잠재우기', hint: '시든 전장 어디서든' },
    { t: 'talk', npc: 'orna', zone: T, title: '오르나에게 돌아가 전장의 일 전하기', hint: '하울 마을 광장 · 제단 옆',
      d: `<p>일기의 마지막 장이라… 그렇구먼. 군주는 예언이 두려워 나라를 지키려 했고, 지키려고 싸울수록 나라는 불탔어. 예언을 이룬 건 그 예언을 피하려던 그의 선택들이었네.</p><p>들었나, 남쪽 전장의 쇳소리를. 하울의 군주, <b>바르톨</b>이 아직도 싸움을 끝내지 못하고 있는 걸세. 죽은 병사들까지 다시 일으켜 세우고, 홀로 왕좌를 지키고 있지. 그를 멈춰 세우지 않으면, 하울에는 아침이 오지 않을 걸세.</p>`,
      done: () => { Q.stage = 3; $('quest').dataset.sig = ''; persist(); toast('임무: 시든 전장 끝 선돌 공터 너머 하울의 군주 바르톨 쓰러뜨리기', 'gold'); } }
  ];
  STORY[4] = [
    { t: 'talk', npc: 'serin', zone: T, title: '세린에게 전장 소식 전하기', hint: '하울 남쪽 입구 광장 · 우물가',
      d: `<p>전장의 쇳소리가 그쳤어요! 밤새 아무도 걸어 다니지 않았대요. 한나 아주머니는 오늘 아침에 처음으로 무덤에 꽃을 놓았어요.</p><p>그 초록 보석… 군주님이 지니고 있던 거예요? 이상해요. 보고 있으면 자꾸 더 갖고 싶어져요. 제단에 가져가 보세요.</p>` },
    ...(STORY[4] || []).filter(s => s.t === 'purify' || s.t === 'equip')
  ];
  // 오르나: stages of chapter 1 told on the new map (later chapters keep their own words)
  const ot = ornaTalk;
  ornaTalk = function () {
    if (Q.stage > 4) return ot();
    if (storyOrna()) return;
    DLG_MODE = 'npc'; const close = { label: '닫기', ghost: true, fn: closeDialog }, sub = '하울 마을 · 엘의 길잡이';
    if (Q.stage < 3) { showDialog('길잡이 오르나', sub, `<p>전장 끝 선돌 공터의 <b>하울의 군주 바르톨</b>을 쓰러뜨려 주게. 하울 마을 남쪽 출구로 나가면 시든 전장일세.</p>`, [close]); Q.stage = 3; persist(); }
    else if (Q.stage === 3) showDialog('길잡이 오르나', sub, `<p>바르톨은 시든 전장 끝, 선돌이 둘러선 공터에 있네. 하울 마을 남쪽 출구로 나가 전장을 가로질러 가게. 죽은 병사들이 그를 지키고 있으니 조심하고.</p>`, [close]);
    else try { stvWarm('ch2'); } catch (e) { } finally { showDialog('길잡이 오르나', sub, `<p>보석이 맑아졌구먼. 군주의 가슴에서 나온 그 보석은, 갈망이었네. 갈망은 채울수록 더 비어 가지.</p><p>왕좌에 오르던 날, 그는 이 제단 앞에서 맹세했어. 백성을 제 목숨처럼 지키겠다고. 그 맹세가 그렇게 무너질 줄은, 아무도 몰랐네. …불쌍한 아이. 이제는 편히 쉬게 두세.</p><p>미로에게 가 보게. 동쪽 돌문 너머 소식을 듣고 있다더군.</p>`,
      [{ label: '받기', fn: () => { P.gold += 400; P.pots.hp += 2; P.pots.mp += 2; Q.stage = 5; persist(); toast('제1장 1부 완료 · 보상을 받았습니다.', 'gold'); closeDialog(); try { stvCh2(); } catch (e) { console.warn('ch2v', e); } } }]); }
  };
}, 0);
