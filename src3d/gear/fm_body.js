/* ===== 동작이 없던 스킬에 동작 붙이기 (2026-12-15) ================================================================
   스킬 시트도 없고 공격 동작도 다시 시작하지 않아, 쓰는 순간 캐릭터가 가만히 서 있거나(버프·명령) 걷는 자세로
   미끄러지던(돌진·회전) 스킬들에 그 직업이 가진 동작 중 맞는 것을 붙인다. 돌진 중에는 찌르기, 회전 중에는 회전 동작. */
const SK_FORCE = {
  'sword:0': { '차지': 'thrust', '와일드 댄서': 'spin' },
  'sword:1': { '휠윈드': 'whirl', '돌진': 'thrust' },
  'lance:0': { '창술 집중': 'skill', '질풍': 'skill', '철벽 자세': 'skill', '전장의 함성': 'skill' },
  'rogue:0': { '스모크 쉐이드': 'focus', '급소 간파': 'focus', '그림자 습격': 'stab' },
  'priest:0': { '섬김': 'pray' },
  'priest:1': { '이단 선고': 'shout' },
  'mage:0': { '블링크': 'chant' },
  'mech:0': { '드릴 암': 'skill', '캐터필러': 'install', '부스터 레그': 'skill' },
  'tamer:0': { '테이밍': 'throw', '공격 명령': 'point', '귀환의 휘파람': 'flute', '쓰다듬기': 'pet', '격려하기': 'cheer', '매운 먹이': 'throw', '야성 각성': 'cheer', '유대의 맹세': 'cheer' },
  'tamer:1': { '바람의 이동': 'sky', '전광석화': 'sky' }
};
{ const us = useSkill; useSkill = function (i) {
    const cd0 = P && P.skillCd ? P.skillCd[i] || 0 : 0, r = us.apply(this, arguments);
    try { if (P && P.skillCd && (P.skillCd[i] || 0) > cd0 + .01) { const sk = curForm().s[i], act = sk && (SK_FORCE[P.cls + ':' + P.form] || {})[sk.name], k = `char_${P.cls}_${P.form}_${act}`;
        if (act && A8_MAN[k + '_SE'] && !((P.skT ?? 99) < 1)) { P.skT = 0; P.skA = act; P.mvCutT = -1; if (!A8[k + '_SE']) a8Want(k + '_'); } } } catch (_) { }
    return r; }; }
