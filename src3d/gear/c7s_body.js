/* ===== 7장 이야기 (제26~29단계) · 사람들 · 장면 · 보스 싸움 (2026-12-25) ===== */
/* ---------- 길갈 사람들과 애덤 ---------- */
const c7St = (s, i) => Q && (Q.stage > s || (Q.stage === s && Q.sq && Q.sq.s === s && Q.sq.i >= i));   // 이야기가 s단계 i번째 일까지 왔는가
setTimeout(() => {
  const N7 = (id, name, spr, x, y, fx, lines, o) => { NPC_NAME[id] = name; return Object.assign({ id, name, spr, x, y, reach: 1.6, fx, lines }, o || {}); };
  npcList(C7_TOWN, [
    N7('c7deb', '길갈의 어른 드보라', 'npc_c2rahel', 62, 68, 1, () => c7Burned() ? '<p>돌은 불에 타지 않아요. 둥근 돌들은 그대로 서 있지요. 우리도 여기 있을 거예요.</p>' : c7St(27, 0) ? '<p>애덤은 어려서부터 무엇이든 혼자 하려 했어요. 할아버지가 떠난 뒤로는 더했지요.</p>' : '<p>이 둥근 돌들은 우리 조상이 세웠어요. 하나는 넘어져도, 둥글게 서 있으면 서로 받쳐 준답니다.</p>'),
    N7('c7adam', '애덤', 'npc_c2ethan', 67, 58, -1, () => '<p>(애덤이 품 안의 것을 손으로 감싸 쥔다. 손가락 사이로 옅은 보랏빛이 샌다.)</p><p>…이건 제가 지켜요. 걱정 마세요.</p>', { show: () => Q && (Q.stage < 26 || (Q.stage === 26 && !c7St(26, 9))) })
  ]);
  npcList('c7ferry', [N7('c7boat', '뱃사공 이타이', 'npc_c6yona', 66, 60, 1, () => '<p>강은 누구 것도 아니지. 그래서 다 같이 건널 수 있는 걸세.</p>')]);
  npcList('c7mouth', [N7('c7adamd', '쓰러진 애덤', 'npc_c2ethan', 84, 64, -1, () => '<p>(애덤이 차가운 바위에 기대어 쓰러져 있다.)</p>', { lie: 1, reach: 1.9, show: () => Q && Q.stage === 27 })]);
  npcList('c7temple', [N7('c7wit', '길갈 여인 룻', 'npc_c4michal', 58, 68, 1, () => '<p>마을이… 우리 마을이…</p>', { show: () => Q && Q.stage === 28 && c7St(28, 7) })]);
}, 0);

/* ---------- 이야기 ---------- */
const c7Next = (n, msg, gold, pots) => () => { Q.stage = n; $('quest').dataset.sig = ''; if (gold) { P.gold += gold; P.pots.hp += pots; P.pots.mp += pots; } persist(); toast(msg, 'gold'); };
setTimeout(() => {
  const H = C1_TOWN, T = C7_TOWN;
  STORY[26] = [
    { t: 'talk', npc: 'orna', zone: H, title: '무너진 하울에서 오르나의 이야기 듣기', hint: '하울 마을 · 부서진 제단 곁',
      d: `<p>(오르나가 부서진 제단 곁에 앉아 있다. 이마에 붕대를 감았다.)</p><p>그자가 남긴 어둠이 북쪽 언덕 너머로 길게 끌려 있네. 땅이 다 검게 탔어. 흔적이 식기 전에 따라가게.</p><p>여섯을 가져갔으니 남은 것은 하나일세. <b>가디언의 자수정</b>. 그것이 어디 있는지는 아무도 몰랐는데… 그자는 알고 간 게야.</p><p>마을은 다시 세우면 되네. 서두르게, 가디언.</p>` },
    { t: 'read', zone: H, x: 57, y: 9, r: 2, name: '땅에 끌린 어둠의 흔적', title: '하울 북쪽 언덕에서 어둠의 흔적 찾기', hint: '하울 마을 북쪽 길 끝 언덕 · 빛기둥',
      d: `<p>풀이 한 줄로 검게 타 있다. 누가 무거운 어둠을 끌고 지나간 것 같다. 손을 대자 서늘하다.</p><p>흔적은 언덕을 넘어 북쪽으로, 한 번도 멈추지 않고 이어진다.</p>` },
    { t: 'go', zone: 'c7rise', x: 60, y: 70, r: 6, title: '흔적을 따라 북녘 오르막으로 오르기', hint: '하울 북쪽 언덕의 문 → 북녘 오르막' },
    { t: 'kill', zone: 'c7rise', n: 12, title: '오르막을 막은 약탈병과 사냥개 물리치기', hint: '북녘 오르막 어디서든' },
    { t: 'read', zone: 'c7rise', x: 60, y: 70, name: '길에 떨어진 회색 깃털', title: '검게 그을린 길 살펴보기', hint: '북녘 오르막 · 빛기둥',
      d: `<p>쓰러진 약탈병의 품에서 구겨진 명령서가 나온다.</p><p class="lore">"마을은 건드리지 마라. 아직은. 보랏빛 돌을 지닌 자를 찾아 뒤만 밟아라. 돌은 그분이 직접 가져가신다."</p><p>명령서 곁에 회색 깃털 하나가 떨어져 있다. 북쪽으로 둥글게 선 돌들과 밥 짓는 연기가 보인다. 마을이다.</p>` },
    { t: 'talk', npc: 'c7deb', zone: T, title: '길갈의 어른 드보라 만나기', hint: '북녘 오르막 북쪽 → 길갈 · 둥근 돌 마당',
      d: `<p>먼 길을 왔군요. 여기는 길갈이에요. 돌을 둥글게 세운 마을이라는 뜻이지요.</p><p>보랏빛 돌이요? …그 이야기를 어디서 들었어요? <b>애덤</b>의 할아버지가 그 돌을 지니고 있었어요. 세상을 떠나며 손자에게 물려줬지요.</p><p>애덤은 마당 저쪽에 있어요. 요즘은 누가 다가가기만 해도 품을 감싸 쥐어요. 살살 말해 주세요.</p>` },
    { t: 'talk', npc: 'c7adam', zone: T, title: '자수정을 지닌 애덤 만나기', hint: '길갈 · 둥근 돌 마당',
      d: `<p>…맞아요. 이게 그 돌이에요. 할아버지의 유품이에요. 할아버지가 꼭 지키라고 하셨어요.</p><p>회색 망토를 쓴 사람이 이걸 노린다고요? 당신은 여섯 개나 맡고 있다가 다 빼앗겼다면서요. 그런데 이것까지 맡기라고요?</p><p>이것만큼은 제가 지켜야 해요. 제가 지켜낼 거예요.</p>`,
      ch: [{ label: '맡기라는 게 아니야. 함께 지키자는 거야.', reply: `<p>(애덤이 잠시 당신을 본다. 손이 조금 풀렸다가, 다시 꼭 쥐어진다.)</p><p>할아버지도 그런 말을 하셨어요. 그런데 할아버지는 이제 없잖아요. 결국 남는 건 저 혼자예요.</p>` },
           { label: '나도 혼자 지킬 수 있다고 믿었어. 그래서 잃었어.', reply: `<p>(애덤이 입술을 깨문다.)</p><p>…저는 달라요. 저는 이거 하나만 지키면 되니까요. 다른 건 다 놓아도 돼요.</p>` }] },
    { t: 'talk', npc: 'c7deb', zone: T, title: '드보라에게 애덤의 이야기 듣기', hint: '길갈 · 둥근 돌 마당',
      d: `<p>거절했군요. 그럴 줄 알았어요. 하룻밤만 시간을 줘요. 애덤은 밤에 생각하고 아침에 말하는 아이예요.</p><p>그동안 부탁이 있어요. 서쪽 <b>돌담 들판</b>에 낯선 자들이 돌아다녀요. 보리를 베러 간 사람들이 돌아오질 못하고 있어요.</p>` },
    { t: 'kill', zone: 'c7wall', n: 14, title: '돌담 들판의 군단 약탈병 물리치기', hint: '길갈 서쪽 → 돌담 들판' },
    { t: 'talk', npc: 'c7deb', zone: T, title: '길갈로 돌아가 드보라에게 알리기', hint: '길갈 · 둥근 돌 마당',
      d: `<p>모두 무사히 돌아왔어요. 고마워요. 그런데… 애덤이 없어요.</p><p>새벽에 자수정을 품고 마을을 떠났어요. 문 앞에 이 쪽지만 남기고요.</p><p class="lore">"저 때문에 마을이 다치면 안 되니까 혼자 갈게요. 아무도 따라오지 마세요."</p><p>할아버지 밭의 빈집, 강가의 나루, 포도원… 그 아이가 숨을 만한 곳은 거기뿐이에요. 제발 먼저 찾아 줘요. 그 회색 망토보다 먼저요.</p>`,
      done: c7Next(27, '제7장 2막 · 애덤의 흔적을 쫓으세요', 4200, 5) }
  ];
  STORY[27] = [
    { t: 'read', zone: 'c7farm', x: 62, y: 55.5, r: 1.8, name: '애덤의 빈집', title: '할아버지의 밭에서 애덤의 빈집 살펴보기 (흔적 1 / 5)', hint: '돌담 들판 북쪽 → 할아버지의 밭 · 빛기둥',
      d: `<p>문은 열려 있고 화덕은 식어 있다. 상 위에 두 사람 몫의 그릇이 놓여 있다. 하나는 방금 쓴 것이고, 하나는 먼지가 앉도록 오래 쓰지 않은 것이다.</p><p class="lore">— 애덤의 흔적 1 —</p><p class="lore">그는 할아버지가 떠난 뒤에도 매일 두 사람 몫의 상을 차렸다.</p>` },
    { t: 'kill', zone: 'c7farm', n: 12, title: '할아버지의 밭을 짓밟는 짐승 몰아내기', hint: '할아버지의 밭 어디서든' },
    { t: 'talk', npc: 'c7boat', zone: 'c7ferry', title: '옛 나루터의 뱃사공 이타이에게 묻기 (흔적 2 / 5)', hint: '길갈 동쪽 → 옛 나루터 · 낡은 나루',
      d: `<p>젊은이 하나를 건네줬지. 뱃삯도 잊고 뛰어내리더군. 품에 뭘 안고 있던데, 꼭 잠든 아이처럼 안고 있더구먼.</p><p>이상한 건 말이야, 건너는 내내 강이 아니라 뒤만 보더라고. 아무도 없는데 말일세.</p><p class="lore">— 애덤의 흔적 2 —</p><p class="lore">"혼자냐고 물으니 그러더군. '혼자라야 안전해요.' 그런데 그 얼굴은 하나도 안전해 보이지 않았어."</p>` },
    { t: 'kill', zone: 'c7ferry', n: 12, title: '나루터에 숨은 군단 궁수와 독사 물리치기', hint: '옛 나루터 어디서든' },
    { t: 'read', zone: 'c7vine', x: 64, y: 58, r: 1.8, name: '글을 새긴 늙은 올리브나무', title: '포도원 언덕의 올리브나무 살펴보기 (흔적 3 / 5)', hint: '길갈 북쪽 → 포도원 언덕 · 빛기둥',
      d: `<p>나무 밑동에 오래전에 새긴 글이 있다. 투박하지만 또박또박한 글씨다. 애덤의 할아버지가 새긴 것이다.</p><p class="lore">"맡은 것을 네 것이라 부르지 마라."</p><p>그 아래, 며칠 되지 않은 칼자국이 있다. 누군가 글자를 지우려다 그만두었다.</p><p class="lore">— 애덤의 흔적 3 —</p><p class="lore">그는 할아버지의 말을 잊은 것이 아니었다.</p>` },
    { t: 'kill', zone: 'c7vine', n: 14, title: '포도원을 차지한 군단 창병 물리치기', hint: '포도원 언덕 어디서든' },
    { t: 'read', zone: 'c7pass', x: 62, y: 60, r: 1.8, name: '나란히 선 선돌', title: '선돌 고개의 선돌 살펴보기 (흔적 4 / 5)', hint: '포도원 언덕 동쪽 → 선돌 고개 · 빛기둥',
      d: `<p>사람 키보다 큰 비석들이 나란히 서 있다. 이름이 새겨진 것도 있고, 이름만 지워진 것도 있다. 누군가 비석에 기대어 앉았던 자리에 쪽지가 끼워져 있다.</p><p class="lore">— 애덤의 흔적 4 —</p><p class="lore">"아무도 믿지 않으면 잃을 일도 없다."</p><p>글씨가 떨려 있다.</p>` },
    { t: 'kill', zone: 'c7pass', n: 14, title: '고개를 지키는 군단 물리치기', hint: '선돌 고개 어디서든' },
    { t: 'read', zone: 'c7tower', x: 64, y: 62.5, r: 1.8, name: '꺼진 모닥불', title: '무너진 망루의 모닥불 살펴보기 (흔적 5 / 5)', hint: '선돌 고개 동쪽 → 무너진 망루 · 빛기둥',
      d: `<p>재가 아직 따뜻하다. 담요 한 장, 그리고 반쯤 탄 쪽지.</p><p class="lore">— 애덤의 흔적 5 —</p><p class="lore">"누가 밤마다 나를 부른다. 할아버지 목소리로. 동굴로 오라고 한다. 거기라면 돌을 안전하게 숨길 수 있다고."</p><p>(뒤쪽 어둠 속에서 낮게 으르렁거리는 소리가 난다.)</p>`,
      done: () => { for (let k = 0; k < 6; k++) for (let t = 0; t < 14; t++) { const a = rnd() * TAU, r = 6 + rnd() * 3, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (!canStand(x, y, true)) continue; const m = spawnMonster('c7hound', x, y, 76); if (m) { m.aggro = true; try { fx('fx_dark', x, y, { z: 0, size: 80, quiet: true }); } catch (_) { } } break; } shake(5); toast('어둠에서 사냥개가 튀어나옵니다!', 'red'); persist(); } },
    { t: 'kill', zone: 'c7tower', n: 12, title: '망루를 에워싼 사냥개와 군단 물리치기', hint: '무너진 망루 어디서든' },
    { t: 'talk', npc: 'c7adamd', zone: 'c7mouth', title: '동굴 어귀에서 애덤 찾기', hint: '무너진 망루 남쪽 → 동굴 어귀 · 동쪽 바위틈',
      d: `<p>(애덤의 손이 비어 있다. 무엇을 쥐고 있던 모양 그대로 굳어 있다.)</p><p>…할아버지 목소리였어요. 분명히 할아버지였는데. 회색 망토를 쓴 사람이… 자수정을… 가져갔어요.</p><p>제가 지킨다고 했는데. 혼자 지킨다고… 했는데.</p><p>가디언님. 할아버지가 나무에 새긴 말, 이제 알 것 같아요. 제 것이라고 부르니까… 도와 달라는 말을 못 하겠더라고요.</p><p>(애덤의 손이 천천히 풀린다. 그는 더 이상 숨을 쉬지 않는다.)</p>`,
      done: c7Next(28, '제7장 3막 · 회색 망토를 쫓아 동굴 깊은 곳으로', 5200, 6) }
  ];
  STORY[28] = [
    { t: 'read', zone: 'c7cave', x: 64, y: 76, r: 1.8, name: '의식의 자국', title: '의식의 동굴에서 바닥의 자국 살펴보기', hint: '동굴 어귀 동쪽 → 의식의 동굴 · 빛기둥',
      d: `<p>바닥에 커다란 원이 그려져 있다. 원 둘레에 움푹 팬 자리 일곱. 여섯은 비었고, 마지막 하나에서 아직 보랏빛 온기가 식어 간다.</p><p>누군가 여기서 일곱 보석을 나란히 놓고 의식을 치렀다. 원 한가운데의 그림자가 꿈틀거린다. 그림자를 드리울 것이 아무것도 없는데도.</p>` },
    { t: 'kill', zone: 'c7cave', n: 1, only: 'c7sum', title: '의식의 자국에서 솟아난 어둠의 소환체 쓰러뜨리기', hint: '의식의 동굴 · 가운데 큰 방' },
    { t: 'read', zone: 'c7stone', x: 64, y: 88, r: 1.8, name: '이름 새긴 비석들', title: '비석의 땅에서 옛 비석 읽기', hint: '의식의 동굴 북쪽 → 비석의 땅 · 빛기둥',
      d: `<p>동굴 안이라고 믿기 어려운 넓은 땅이 펼쳐진다. 비석이 끝없이 늘어서 있다. 가장 가까운 비석의 글을 읽는다.</p><p class="lore">"태초에 한 가디언이 맡은 것을 제 것이라 불렀다. 그날 하늘에서 처음으로 싸움이 있었다."</p><p class="lore">"우리는 권능을 받아 그와 싸웠고, 여기 누웠다. 이름은 돌에 새기되, 기억하시는 분은 돌이 아니시다."</p><p>비석들 사이에서 갑옷 끄는 소리가 들린다. 이름이 지워진 비석 앞에 누군가 서 있다.</p>` },
    { t: 'kill', zone: 'c7stone', n: 1, only: 'lostg', title: '이름 잊은 가디언 쓰러뜨리기', hint: '비석의 땅 · 북쪽 비석 고리' },
    { t: 'read', zone: 'c7stone', x: 64, y: 56, r: 2, name: '이름이 돌아온 비석', title: '이름이 돌아온 비석 살펴보기', hint: '비석의 땅 · 비석 고리 안',
      d: `<p>그가 쓰러진 자리의 비석에 지워졌던 글자가 천천히 떠오른다. 읽을 수 없는 옛 글자지만, 이름이라는 것은 알 수 있다.</p><p>비석 아래에 그가 마지막까지 쥐고 있던 말이 새겨진다.</p><p class="lore">"혼자 남아 지키려 하지 마라. 우리는 여럿이어서 버텼다."</p><p>동쪽 끝, 비석들이 끝나는 곳에 흰 기둥이 늘어선 옛 신전이 보인다.</p>` },
    { t: 'go', zone: 'c7temple', x: 65, y: 65, r: 3.5, title: '옛 신전으로 들어가기', hint: '비석의 땅 동쪽 → 옛 신전', done: () => { persist(); if (!Q.cs7c) csC7C(); } },
    { t: 'kill', zone: 'c7temple', n: 1, only: 'c7great', title: '깨어난 큰 소환체 쓰러뜨리기', hint: '옛 신전 앞' },
    { t: 'talk', npc: 'c7wit', zone: 'c7temple', title: '동굴까지 올라온 길갈 사람의 이야기 듣기', hint: '옛 신전 앞',
      d: `<p>(그을음투성이가 된 여인이 비석을 짚으며 걸어와 무릎을 꿇는다.)</p><p>마을이… 마을이 다 불탔어요. 쑥대밭이 됐어요.</p><p>당신이 동굴로 들어가고 나서 검은 군단이 몰려왔어요. 그 회색 망토가 손짓 한 번 하니까… 보리밭이, 집이, 전부…</p><p>드보라 어른이 저를 보냈어요. 살아 있는 사람은 돌 마당에 모여 있어요.</p>`,
      done: c7Next(29, '길갈로 돌아가세요', 9000, 8) }
  ];
  STORY[29] = [
    { t: 'read', zone: 'c7mouth', x: 84, y: 64, r: 2, name: '애덤이 누워 있던 자리', title: '동굴 어귀에서 애덤이 누웠던 자리 돌아보기', hint: '비석의 땅 → 의식의 동굴 → 동굴 어귀 · 빛기둥',
      d: `<p>자리가 비어 있다. 덮어 준 망토만 바닥에 납작하게 놓여 있다. 끌고 간 자국도, 발자국도 없다.</p><p>망토 위에 회색 깃털 하나가 얹혀 있다.</p>` },
    { t: 'go', zone: T, x: 64, y: 78, r: 5, title: '불탄 길갈로 돌아가기', hint: '동굴 어귀 → 무너진 망루 → 선돌 고개 → 길갈' },
    { t: 'read', zone: T, x: 64, y: 70, r: 1.8, name: '타다 남은 깃발', title: '둥근 돌 마당의 깃발 살펴보기', hint: '길갈 · 둥근 돌 마당 · 빛기둥',
      d: `<p>둥근 돌 한가운데에 검은 깃발이 꽂혀 있다. 일곱 구멍이 뚫린 왕관 문양. 하울을 불태운 횃불잡이가 두르고 있던 것과 같은 문양이다.</p><p>회색 망토의 사내는 혼자가 아니었다. 그에게는 군단이 있다.</p>` },
    { t: 'talk', npc: 'c7deb', zone: T, title: '살아남은 드보라와 이야기하기', hint: '길갈 · 둥근 돌 마당',
      d: `<p>애덤이… 그렇게 갔군요. (드보라가 오래 말이 없다.)</p><p>그 아이는 제 몫을 다했어요. 다만 혼자였지요. 우리가 더 일찍 손을 내밀었어야 했어요.</p><p>군단은 북쪽으로 갔어요. 해가 뜨지 않는 산 위에 성채가 있다고 해요. <b>어둠의 성채</b>요. 일곱 보석을 다 가졌으니, 이제 무언가를 깨우려 하겠지요.</p><p>이번에는 혼자 가지 말아요, 가디언. 당신이 건너온 땅마다 당신을 기억하는 사람들이 있어요.</p>`,
      done: c7Next(30, '제7장 완료 · 보상을 받았습니다', 12000, 10) }
  ];
  STORY[30] = [{ t: 'wait', title: '회색 망토의 군단을 쫓아 어둠의 성채로', hint: '8장 준비 중' }];
}, 160);
// 오르나: 7장에서는 할 일이 있으면 그 이야기부터
{ const ot = ornaTalk; ornaTalk = function () {
    if (Q && Q.stage >= 26 && Q.stage <= 29 && hfSt() === 2) { if (storyOrna()) return; }
    return ot.apply(this, arguments); }; }

/* ---------- 장면 1: 쓰러진 애덤 ---------- */
function csC7B(done) {
  csRun('c7b', async () => {
    const n = (ZONE.npcs || []).find(q => q.id === 'c7adamd') || { x: 84, y: 64 }; csLockPlayer(n.x, n.y); csCamTo(n.x, n.y + .5, 1.3); await csWait(1.5);
    csCap('', '(동굴 앞 바위틈. 애덤이 쓰러져 있다.)'); await csWait(3);
    csSay(null, '애덤', '…가디언님? 정말… 왔네요.', 3.2); await csWait(3.4);
    const b = csActor({ base: 'npc_bel', x: n.x + 5.5, y: n.y - 1.5, fx: 1, alpha: 0, hide: 0 }); csFaceTo(b, n.x + 12, n.y - 1.5); csCamTo(n.x + 3.4, n.y - .4, 1.4); csMistAt(b.x, b.y, 14, '60,50,80'); b.fade = 1.2; await csWait(1.6);
    csCap('', '(동굴 입구에 회색 망토가 서 있다. 손안에서 보랏빛이 한 번 반짝인다.)'); await csWait(3);
    csWalk(b, [[n.x + 11, n.y - 1]], 1.1); csCap('', '(그는 뒤돌아보지 않고 어둠 속으로 걸어 들어간다.)'); await csWait(1.6); b.fade = -.7; csMistAt(b.x + .8, b.y, 16, '40,34,60'); await csWait(2);
    csCamTo(n.x, n.y + .5, 1.1); await csWait(1.2); csCap('', '');
  }, () => { Q.cs7b = 1; persist(); if (done) Promise.resolve().then(done); });
}
/* ---------- 장면 2: 옛 신전, 처음으로 앞에 선 회색 망토 ---------- */
const C7C = { rise: 0 };
function csC7C(done) {
  csRun('c7c', async () => {
    const A = { x: 56, y: 56 }; csLockPlayer(A.x, A.y); csCamTo(53.5, 53.5, 1.6); await csWait(1.7);
    csCap('', '(흰 기둥이 늘어선 옛 신전. 그 앞에 한 사람이 등을 보이고 서 있다.)');
    const b = csActor({ base: 'npc_bel', x: A.x, y: A.y, fx: 1, ne: 1, alpha: 0 }); b.fade = 1; await csWait(3.2); csCamTo(58.2, 58.2, 1.8);
    csFaceTo(b, P.x, P.y); csMistAt(b.x, b.y, 10, '70,60,90'); await csWait(1);
    csSay(b, '회색 망토의 사내', '여기까지 잘 쫓아왔구나.', 3.4); await csWait(3.6);
    csSay(b, '회색 망토의 사내', '일곱이 다 모이는 데 참 오래 걸렸지. 너희가 하나하나 찾아다 준 덕분이다.', 5); await csWait(5.2);
    csSay(b, '회색 망토의 사내', '그러나 이제 너도, 이 보석의 기운이 되어야 할 것이다.', 4.6); await csWait(4.4);
    flash(.3, '120,60,200'); shake(8); try { sfx('boom'); } catch (_) { } csMistAt(61.5, 61.5, 30, '40,20,70'); csCap('', '(그가 손을 내리자 땅의 그림자가 부풀어 오른다.)'); await csWait(2.2);
    b.fade = -.5; csWalk(b, [[51.5, 51.5]], .9); csCap('', '(회색 망토는 서두르지 않고 신전의 어둠 속으로 사라진다.)'); await csWait(3); csCap('', '');
  }, () => { Q.cs7c = 1; persist(); if (done) Promise.resolve().then(done); });
}
{ const sd = storyDialog; storyDialog = function (s, who) {
    try { if (s && s.npc === 'c7adamd' && !Q.cs7b) { if (CS.on) return; csC7B(() => sd.call(this, s, who)); return; } } catch (_) { }
    return sd.apply(this, arguments); }; }
// 큰 소환체: 회색 망토가 사라진 뒤에 솟아난다. 이야기가 끝난 뒤 다시 찾아가도 한 번 맞설 수 있다
setInterval(() => { try {
    if (zoneId !== 'c7temple' || !P || !P.alive || paused() || CS.on) return; const s = storyCur(), on = s && s.t === 'kill' && s.only === 'c7great';
    if (on && !Q.cs7c) { csC7C(); return; }
    if (!on && !(Q.stage >= 29 && ZONE.__c7g !== C1X.gen)) return;
    if (monsters.some(m => m.type === 'c7great' && (m.alive || m.dead < 5))) { ZONE.__c7g = C1X.gen; return; }
    if (dxy(P.x, P.y, 64, 64) > 15) return;
    const [x, y] = nearestOpen(60, 60, false) || [60, 60], m = spawnMonster('c7great', x + .5, y + .5, 80); if (!m) return; ZONE.__c7g = C1X.gen; m.hx = m.x; m.hy = m.y; m.aggro = true; m.sp1 = 5; m.sp2 = 14; m.sp3 = 9;
    flash(.35, '90,40,160'); shake(10); try { fx('fx_dark', m.x, m.y, { z: 20, size: 260 }); sfx('boom'); } catch (_) { } bossSay(m, '일곱의… 그릇… 너도… 들어오라…', '#c8a8ff');
  } catch (_) { } }, 400);

/* ---------- 불탄 길갈: 하울을 태운 불 그림을 그대로 쓴다 (hf_body.js 의 hfVs) ---------- */
let C7_BURN = null;
{ const lz = loadZone; loadZone = function (id) { if (id === 'c7town') { C7_BURN = c7Burned(); try { BGM_ZONE.c7town = C7_BURN ? 'c6cave' : 'c5town'; } catch (_) { } } return lz.apply(this, arguments); }; }
// 둥글게 세운 돌: 마을 둘레에 선돌을 한 바퀴 (네 길은 비워 둔다). 그 뒤에 불탄 모습
{ const t0 = twGen; twGen = function (z) { const r = t0.apply(this, arguments);
    if (z === 'c7town') { try { const T = TWC.c7town, [cx, cy] = T.C, n = 40; for (let k = 0; k < n; k++) { const a = k / n * TAU, x = cx + Math.cos(a) * (T.RV + .4), y = cy + Math.sin(a) * (T.RV + .4); if (Math.abs(x - 64) < 3.6 || Math.abs(y - 64) < 3.6) continue; const X = Math.floor(x), Y = Math.floor(y), i = Y * N + X;
          for (let q = statics.length - 1; q >= 0; q--) { const s = statics[q]; if (s.k !== 'portal' && dxy(s.x + (s.w || 1) / 2, s.y + (s.d || 1) / 2, x, y) < 1.5) { if (s.w > 1) break; statics.splice(q, 1); } }
          if (tile[i] === 3) continue; propAt(k % 2 ? 'c7_men' : 'c7_men_b', X, Y, 1, 1, 1, { sc: 1.05 + (k % 3) * .12, flip: k % 3 === 0 }); } } catch (e) { console.warn('c7 ring', e); }
      if (c7Burned()) try { hfPost(); } catch (e) { console.warn('c7 burn', e); } }
    return r; }; }
setInterval(() => { try { if (zoneId === 'c7town' && C7_BURN !== null && C7_BURN !== c7Burned() && !CS.on) travel('c7town', { x: P.x, y: P.y }); } catch (_) { } }, 700);

/* ===== 보스 ===== */
Object.assign(STORY_BOSS, {
  c7sum: { col: '150,90,240', fx: 'fx_dark', strike: '그림자가… 너를 안다…', wave: '어둠이… 번진다…', call: '자국에서… 나오라…', adds: ['c7hound', 'c7acol'], lv: 78, rage: '원은… 아직… 닫히지 않았다…' },
  c7great: { col: '180,90,255', fx: 'fx_dark', strike: '들어오라…', wave: '일곱이… 하나로…', call: '작은 그림자들아… 돌아오라…', adds: ['c7hound', 'c7acol'], lv: 80, rage: '깨어난다… 그분 아래서… 깨어난다…' }
});
try { Object.assign(BOSS_LINES, { c7sum: { sp1: '그림자가… 너를 안다…', sp3: '어둠이… 번진다…', sp2: '자국에서… 나오라…' }, c7great: { sp1: '들어오라…', sp3: '일곱이… 하나로…', sp2: '작은 그림자들아… 돌아오라…' } }); } catch (_) { }
try { Object.assign(BP_LINE, { c7sum: ['원이… 돈다…', '일곱 자리에… 너를… 놓겠다…'], c7great: ['보석이… 나를… 부른다…', '그릇이 되어라… 가디언…'] }); } catch (_) { }
try { const add = (t, slot, who, n, st, sp, lore) => { BU[t] = { slot, boss: t, who, n, st, sp, tx: Object.keys(sp).map(k => BG_SP[k](sp[k])).join(' · '), lore }; BU_OF[t] = t; };
  add('c7sum', 'feet', '어둠의 소환체', '의식을 짓밟은 장화', { armor: 34, hp: 140 }, { dr: .06 }, '의식의 원을 밟고 지나간 신발. 밑창에 지워지지 않는 자국이 남았다.');
  add('c7great', 'head', '깨어난 큰 소환체', '일곱 자리의 투구', { armor: 52, power: 26 }, { bossD: .12 }, '일곱 개의 빈 구멍이 나 있다. 무엇도 끼우지 않은 채로 쓴다.'); } catch (e) { console.warn('c7 bu', e); }
const C7L = { k: null };
const c7Smoke = (x, y, n, s = 26) => { for (let i = 0; i < n; i++) try { mgPuff({ x: x + (rnd() - .5) * .9, y: y + (rnd() - .5) * .9, z: rnd() * 10, vx: (rnd() - .5) * .7, vy: (rnd() - .5) * .7, vz: 26 + rnd() * 34, size: s * (.7 + rnd() * .6), grow: 1.9, life: .9 + rnd() * .5, a: .5, col: rnd() < .3 ? '70,40,110' : '18,12,26' }); } catch (_) { } };
/* 어둠의 소환체 · 도는 의식의 원: 여덟 조각 가운데 붉게 차오르는 조각이 터진다. 차오르지 않는 조각으로 옮겨 선다.
   1단계 한 번 · 2단계 두 번(안전한 조각이 뒤바뀜) · 3단계 세 번(조각이 조금씩 돈다) */
function c7Wheel(m, ph) { return st => {
  const C = { x: m.x, y: m.y }, R = 11, n = ph >= 3 ? 3 : ph, a0 = rnd() * TAU, W = []; let t = 0;
  for (let k = 0; k < n; k++) { const d = k ? 1.45 : 2.1; W.push({ t0: t, d, off: a0 + (k % 2) * TAU / 8 + (ph >= 3 ? k * TAU / 24 : 0) }); t += d + .15; }
  C7L.k = 'wheel'; C7L.C = C; C7L.W = W; try { bossSay(m, ph >= 3 ? '원이… 돈다… 서 있을 곳은… 없다…' : '일곱 자리에… 어둠이 찬다…', '#c8a8ff'); } catch (_) { }
  const inW = (w, x, y) => { const a = ((Math.atan2(y - C.y, x - C.x) - w.off) % (TAU / 4) + TAU / 4) % (TAU / 4); return a < TAU / 8; };
  C7L.inW = inW;
  for (const w of W) later(w.t0 + w.d, () => { if (!m.alive) return; shake(7); try { sfx('boom'); } catch (_) { } for (let q = 0; q < 4; q++) for (let r = 2.4; r < R; r += 2.6) { const a = w.off + q * TAU / 4 + TAU / 16 + (rnd() - .5) * .5; c7Smoke(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r, 2, 30); }
    const d = dxy(P.x, P.y, C.x, C.y); if (P.alive && d < R && d > .8 && inW(w, P.x, P.y)) C6HIT(st, m, 1.2, '어둠이 솟았다!'); });
  spxAdd({ dur: t + .5, gd: (c, q) => { for (const w of W) { const u = q.t - w.t0; if (u < 0 || u > w.d + .45) continue; const k = Math.min(1, u / w.d), boom = u > w.d;
        for (let i = 0; i < 4; i++) { const a = w.off + i * TAU / 4; c7Wedge(c, C.x, C.y, .6, R, a, a + TAU / 8); c.fillStyle = boom ? `rgba(14,6,26,${.75 * (1 - (u - w.d) / .45)})` : 'rgba(255,45,35,.13)'; c.fill();
          if (!boom) { c.strokeStyle = 'rgba(255,60,40,.7)'; c.lineWidth = 2; c.stroke(); c7Wedge(c, C.x, C.y, .6, .6 + (R - .6) * k, a, a + TAU / 8); c.fillStyle = 'rgba(255,45,35,.22)'; c.fill(); } } } } });
  return t + .1; }; }
/* 깨어난 큰 소환체 1) 삼키는 어둠: 안쪽으로 끌어당기며 가운데가 차오른다. 버티며 바깥으로 달려 나간다.
   2단계부터는 터진 뒤 바깥 고리가 이어서 터지므로 다시 안으로 들어온다 */
function c7Pull(m, ph) { return st => {
  const C = { x: m.x, y: m.y }, R = 6.2, T1 = 2.9, two = ph >= 2, T2 = 1.5, spd = ph >= 3 ? 1.75 : 1.45, D = T1 + (two ? T2 : 0); C7L.k = 'pull'; C7L.C = C; C7L.R = R; C7L.T = [T1, D]; C7L.t0 = time;
  try { bossSay(m, two ? '삼킨다… 안에서도… 밖에서도…' : '들어오라… 그릇 안으로…', '#d0a8ff'); } catch (_) { }
  const pb = (r0, r1, msg) => { shake(9); flash(.18, '50,20,90'); try { sfx('boom'); } catch (_) { } for (let k = 0; k < 16; k++) { const a = rnd() * TAU, r = r0 + rnd() * (r1 - r0); c7Smoke(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r, 1, 38); } const d = dxy(P.x, P.y, C.x, C.y); if (P.alive && d >= r0 && d <= r1) C6HIT(st, m, 1.35, msg); };
  later(T1, () => { if (m.alive) pb(0, R, '삼켜졌다!'); }); if (two) later(D, () => { if (m.alive) pb(R, 12.5, '어둠이 덮쳤다!'); });
  let pt = 0; spxAdd({ dur: D + .4,
    upd: q => { const dt = Math.min(.05, Math.max(0, q.t - pt)); pt = q.t; if (!m.alive || !P.alive || q.t > T1) return; const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy); if (d < 1.4 || d > 12) return; const nx = P.x + dx / d * spd * dt, ny = P.y + dy / d * spd * dt; if (canStand(nx, ny)) { P.x = nx; P.y = ny; } },
    gd: (c, q) => { const u = q.t; if (u < T1) { const k = u / T1; c7Wedge(c, C.x, C.y, 0, R, 0, TAU); c.fillStyle = 'rgba(255,45,35,.13)'; c.fill(); c.strokeStyle = 'rgba(255,60,40,.75)'; c.lineWidth = 2; c.stroke(); c7Wedge(c, C.x, C.y, R - R * k, R, 0, TAU); c.fillStyle = 'rgba(255,45,35,.2)'; c.fill();
          c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const f = (i * .377 + u * (.55 + (i % 4) * .12)) % 1, r = 12 * (1 - f) + .8, a = i * 2.4 + f * 1.5, r2 = r + .9 + f * .8, a2 = a - .12; c.strokeStyle = `rgba(20,10,34,${.5 * Math.sin(f * Math.PI)})`; c.lineWidth = 2 + f * 4; c.beginPath(); c.moveTo(isoX(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r), isoY(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r)); c.lineTo(isoX(C.x + Math.cos(a2) * r2, C.y + Math.sin(a2) * r2), isoY(C.x + Math.cos(a2) * r2, C.y + Math.sin(a2) * r2)); c.stroke(); } }
        else { const e = u - T1; if (e < .45) { c7Wedge(c, C.x, C.y, 0, R, 0, TAU); c.fillStyle = `rgba(14,6,26,${.75 * (1 - e / .45)})`; c.fill(); }
          if (two && u < D) { const k = (u - T1) / T2; c7Wedge(c, C.x, C.y, R, 12.5, 0, TAU); c.fillStyle = 'rgba(255,45,35,.13)'; c.fill(); c.strokeStyle = 'rgba(255,60,40,.75)'; c.lineWidth = 2; c.stroke(); c7Wedge(c, C.x, C.y, R, R + 6.3 * k, 0, TAU); c.fillStyle = 'rgba(255,45,35,.22)'; c.fill(); } } } });
  return D + .1; }; }
/* 깨어난 큰 소환체 2) 빼앗긴 여섯 빛: 여섯 보석의 빛이 둘레에 떠올라 가운데를 가로지르는 줄기를 쏜다. 줄기와 줄기 사이에 선다. 단계가 오르면 돌아가며 두 번, 세 번 */
const C7GEM = ['90,200,130', '230,165,70', '225,60,66', '245,205,100', '80,140,240', '120,116,255'];
function c7Six(m, ph) { return st => {
  const C = { x: m.x, y: m.y }, R = 8.6, a0 = rnd() * TAU, n = ph, T = []; let t = .5; for (let k = 0; k < n; k++) { const d = k ? 1.35 : 1.9; T.push({ t0: t, d, a: a0 + k * TAU / 12 }); t += d + .3; }
  C7L.k = 'six'; C7L.C = C; C7L.T6 = T; const L = w => [0, 1, 2].map(i => ({ x: C.x - Math.cos(w.a + i * TAU / 6) * 12, y: C.y - Math.sin(w.a + i * TAU / 6) * 12, ang: w.a + i * TAU / 6, len: 24, w: 1.35 })); C7L.L = L;
  try { bossSay(m, '빼앗은… 여섯 빛이다…', '#d0a8ff'); } catch (_) { }
  for (const w of T) { later(w.t0, () => { if (m.alive) for (const f of L(w)) bTele(Object.assign({ type: 'line', dur: w.d }, f)); }); later(w.t0 + w.d, () => { if (!m.alive) return; w.on = time; shake(6); try { sfx('magic'); } catch (_) { } if (P.alive && dxy(P.x, P.y, C.x, C.y) > 1 && L(w).some(f => c2InLine(f, P.x, P.y))) C6HIT(st, m, 1.2, '빛에 꿰뚫렸다!'); }); }
  spxAdd({ dur: t + .3, td: (c, q) => { const cur = T.reduce((a, w) => q.t >= w.t0 - .3 ? w : a, T[0]), prev = T[Math.max(0, T.indexOf(cur) - 1)], mv = Math.min(1, Math.max(0, (q.t - cur.t0 + .3) / .3)), A = prev.a + (cur.a - prev.a) * mv, al = Math.min(1, q.t / .4) * Math.min(1, (t + .3 - q.t) / .3);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const w of T) if (w.on && time - w.on < .38) { const f = 1 - (time - w.on) / .38; for (let i = 0; i < 6; i++) { const a = w.a + i * TAU / 6, X = isoX(C.x + Math.cos(a) * R, C.y + Math.sin(a) * R), Y = isoY(C.x + Math.cos(a) * R, C.y + Math.sin(a) * R) - 26, X2 = isoX(C.x, C.y), Y2 = isoY(C.x, C.y) - 26, X3 = isoX(C.x + Math.cos(a) * 12, C.y + Math.sin(a) * 12), Y3 = isoY(C.x + Math.cos(a) * 12, C.y + Math.sin(a) * 12) - 26;
            c.lineCap = 'round'; c.strokeStyle = `rgba(${C7GEM[i]},${.4 * f})`; c.lineWidth = 22 * f + 4; c.beginPath(); c.moveTo(X3, Y3); c.lineTo(X2, Y2); c.stroke(); c.strokeStyle = `rgba(255,250,240,${.75 * f})`; c.lineWidth = 5 * f + 1; c.beginPath(); c.moveTo(X3, Y3); c.lineTo(X2, Y2); c.stroke(); } }
      for (let i = 0; i < 6; i++) { const a = A + i * TAU / 6, x = C.x + Math.cos(a) * R, y = C.y + Math.sin(a) * R, X = isoX(x, y), Y = isoY(x, y) - 30 - Math.sin(time * 2 + i) * 4, g = c.createRadialGradient(X, Y, 1, X, Y, 34); g.addColorStop(0, `rgba(255,252,244,${.95 * al})`); g.addColorStop(.18, `rgba(${C7GEM[i]},${.8 * al})`); g.addColorStop(1, `rgba(${C7GEM[i]},0)`); c.fillStyle = g; c.fillRect(X - 34, Y - 34, 68, 68); }
      c.restore(); } });
  return t + .1; }; }
{ const sb = storyBossAbilities; storyBossAbilities = function (m, dt) {
    const k = m && m.def && m.def.sb; if (k !== 'c7sum' && k !== 'c7great') return sb.apply(this, arguments);
    if (m._pBusy) { m.sp1 = Math.max(m.sp1, 2.2); m.sp3 = Math.max(m.sp3 ?? 0, 2.2); return; }
    if (m.sp2 < 1 && monsters.filter(q => q.alive && /^c7(hound|acol)$/.test(q.type) && dxy(q.x, q.y, m.x, m.y) < 18).length >= 5) m.sp2 = 3;   // 부하는 다섯까지만
    const r = sb.apply(this, arguments); if (!P.alive || !m.aggro) return r;
    const ph = (m.bp && m.bp.ph) || 1; if (dxy(m.x, m.y, P.x, P.y) > 13 || m._rbTired > time || (m.bp && m.bp.st !== 'fight')) return r;
    m._pt = (m._pt ?? 6) - dt; if (m._pt > 0) return r; m._pt = k === 'c7great' ? (ph >= 3 ? 10 : 12.5) : (ph >= 3 ? 12 : 15); m._pn = (m._pn || 0) + 1;
    if (k === 'c7sum') c6Pattern(m, c7Wheel(m, ph), '원이… 흐트러진다…'); else c6Pattern(m, m._pn % 2 ? c7Pull(m, ph) : c7Six(m, ph), '빛이… 새어 나간다…');
    return r; }; }
{ const k0 = kill; kill = function (m) { const was = m && m.alive, r = k0.apply(this, arguments);
    try { if (was && !m.alive && m.type === 'c7sum') bossSay(m, '이것은… 작은… 하나일 뿐…', '#c8a8ff'); else if (was && !m.alive && m.type === 'c7great') bossSay(m, '이미… 늦었다… 일곱은… 다… 모였다…', '#c8a8ff'); } catch (_) { } return r; }; }

/* ---------- 안내서 (L) · 대륙 지도 ---------- */
setTimeout(() => { try {
  const G = GUIDE[0].groups, rq = n => ({ req: () => Q.stage >= n, rq: '7장 이야기를 따라가면 열린다' }), Z = (n, z, x, y, lv, d, o) => Object.assign({ n, z, lv, d, tp: { z, x, y } }, rq(26), o || {});
  const at = (z, k) => { const a = c1Arrive(z, k); return [a.x, a.y]; };
  const L = [Z('길갈', 'c7town', 64, 72, '', '둥글게 세운 돌들 안의 농촌 마을. 드보라 · 세공소 · 대장간 · 상점', { town: 1 }), Z('북녘 오르막', 'c7rise', ...at('c7rise', 'S'), '69–70', '하울 북쪽 언덕의 어둠의 흔적을 따라 올라오는 길'), Z('돌담 들판', 'c7wall', ...at('c7wall', 'E'), '70–71', '길갈 서쪽. 낮은 돌담과 보리밭'),
    Z('할아버지의 밭', 'c7farm', ...at('c7farm', 'S'), '71–72', '돌담 들판 북쪽. 애덤의 빈집'), Z('옛 나루터', 'c7ferry', ...at('c7ferry', 'W'), '72–73', '길갈 동쪽. 뱃사공 이타이'), Z('포도원 언덕', 'c7vine', ...at('c7vine', 'S'), '73–74', '길갈 북쪽. 글을 새긴 올리브나무'),
    Z('선돌 고개', 'c7pass', ...at('c7pass', 'W'), '74–75', '포도원 언덕 동쪽. 옛 비석이 처음 보이는 고개'), Z('무너진 망루', 'c7tower', ...at('c7tower', 'W'), '75–76', '선돌 고개 동쪽. 꺼진 모닥불', rq(27)), Z('동굴 어귀', 'c7mouth', ...at('c7mouth', 'N'), '76–77', '무너진 망루 남쪽', rq(27)),
    Z('의식의 동굴', 'c7cave', ...at('c7cave', 'T'), '77–78', '동굴 어귀 동쪽. 어둠의 소환체', Object.assign({ dun: 1 }, rq(28))), Z('비석의 땅', 'c7stone', ...at('c7stone', 'T'), '78–79', '동굴 안에 펼쳐진 옛 전장. 이름 잊은 가디언', Object.assign({ dun: 1 }, rq(28))), Z('옛 신전 · 깨어난 큰 소환체', 'c7temple', ...at('c7temple', 'T'), '80', '비석의 땅 동쪽 끝', Object.assign({ boss: 1 }, rq(28)))];
  const i = G.findIndex(g => /^7장/.test(g.t)), g = { t: '7장 · 가디언의 자수정', items: L }; if (i >= 0) G[i] = g; else G.splice(Math.max(0, G.findIndex(q => q.t === '임무')), 0, g);
  const q = G.find(g => g.t === '임무'); if (q) { q.items = q.items.filter(e => !/제7장/.test(e.n)); q.items.push({ n: '제7장 · 가디언의 자수정', lv: '69–80', d: '하울 북쪽 언덕의 어둠의 흔적 · 길갈의 애덤 · 옛 신전', tp: { z: 'c1town', x: 64, y: 67.4 }, req: () => Q.stage >= 26, rq: '불타는 하울을 지난 뒤' }); }
} catch (e) { console.warn('c7 guide', e); } }, 400);
