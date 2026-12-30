/* ===== 7장 몬스터 10종 새 몸 (2026-12-25 규디 요청 "3단계") =====
   빌려 쓰던 앞 장 몬스터에 색만 입히던 것을 제 몸으로 바꿈. 사람 모습 여섯은 무기를 따로 만들어 손에 쥐였고,
   짐승 넷은 발끝을 땅에 붙인 채 관절을 풀어 움직인다 */
const C7M_MAN = __C7MMAN__;
Object.assign(SK_SPR, { bo7: 1, vi7: 1, ra7: 1, aw7: 1, sr7: 1, ho7: 1, sp7: 1, ak7: 1, st7: 1, de7: 1 });
setTimeout(() => { Object.assign(A8_MAN, C7M_MAN); for (const k in C7M_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k); }, 0);
(function () {
  const look = (id, spr, o) => { const d = MT[id]; if (!d || !C7M_MAN['mon_' + spr + '_move_SE']) return; d.spr = spr; delete d.tint; delete d.tintA; delete d.shade; Object.assign(d, { standA: 'move', standF: 0, deadT: 1.5 }, o); };
  look('c7boar', 'bo7', { scale: 1.35, h: 82, r: .62, range: 1.75 });              // 성난 멧돼지 · 머리를 낮췄다가 엄니로 쳐올린다
  look('c7viper', 'vi7', { scale: 1.35, h: 62, r: .55, range: 1.95 });             // 돌담 독사 · 몸을 세웠다가 내리꽂아 문다
  look('c7raid', 'ra7', { scale: 1.4, h: 130, r: .6 });               // 군단 약탈병 · 도끼
  look('c7arch', 'aw7', { scale: 1.4, h: 122, r: .54 });              // 군단 궁수 · 뿔활
  look('c7spear', 'sr7', { scale: 1.4, h: 127, r: .58, range: 2.3, standA: 'atk' }); // 군단 창병 · 넓은 창날
  look('c7hound', 'ho7', { scale: 1.35, h: 86, r: .62, range: 1.75 });             // 어둠에서 빚은 사냥개 · 웅크렸다 뛰어들어 문다
  look('c7spid', 'sp7', { scale: 1.35, h: 76, r: .6, range: 1.75 });               // 동굴 거미 · 앞다리를 치켜들었다 내리찍는다
  look('c7acol', 'ak7', { scale: 1.4, h: 124, r: .54 });              // 의식의 시종 · 뼈 지팡이
  look('c7stat', 'st7', { scale: 1.4, h: 146, r: .68 });              // 비석 파수상 · 두 주먹으로 내려찍기
  look('c7dead', 'de7', { scale: 1.4, h: 124, r: .56 });              // 옛 전장의 망자 · 녹슨 검
})();
