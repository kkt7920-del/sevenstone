/* ===== 가디언 안내서 다시 짜기 (2026-12-15) =====================================================================
   예전 안내서는 옛 1·2장 지역(하울 변경 숲·녹슨 주조장·폐광)을 가리키고 있었다. 지금의 대륙 지도에 맞춰 다시 묶는다:
   지금 추천 → 1장 하울 변경(마을·사냥터·지하·보스) → 2장 땅의 심장 → 3장 이후 → 임무 → 도움말과 콘텐츠.
   지역은 걸어서 이어지는 순서대로 적고, 지금 레벨에 맞는 곳에는 '추천' 표시를 붙인다.                              */
setTimeout(() => {   // GUIDE is defined further down the page script
{
  const st = n => () => Q.stage >= n;
  const Z = (n, z, x, y, lv, d, o = {}) => Object.assign({ n, z, lv, d, tp: { z, x, y } }, o);
  const C1 = [
    Z('하울 마을', 'c1town', 64, 67.4, '', '길잡이 오르나 · 행상인 미로 · 대장장이 하나 · 약초꾼 세린 · 우리지기 포나 · 세공사 브람', { town: 1 }),
    Z('벌목장 숲길', 'c1saw', 122.4, 64, '1–4', '마을 서쪽. 나무꾼 오스의 벌목장과 은빛 이끼 샘'),
    Z('버려진 농가 들판', 'c1farm', 64, 122.4, '3–6', '마을 북쪽. 불탄 농가와 멈춘 풍차'),
    Z('옛 묘지 언덕', 'c1grave', 5.6, 64, '5–8', '마을 동쪽. 어머니 한나와 무너진 예배당'),
    Z('시든 전장', 'c1seed', 64, 5.6, '7–10', '마을 남쪽. 무너진 방책 진지와 전사자 무덤'),
    Z('오스의 야영지', 'c1camp', 64, 8, '10–13', '시든 전장 남쪽. 가운데 천막과 모닥불은 쉼터'),
    Z('폐성 아랫마을', 'c1burg', 64, 5.6, '12–15', '야영지 남쪽. 불탄 성읍, 광장에서 동문으로 나가면 폐성'),
    Z('군주의 폐성', 'c1keep', 5, 38.2, '13–15', '해자 둑길 → 바깥 성마당 → 성채 위 왕좌의 방 문')];
  const C1D = [
    Z('뿌리 아래 굴', 'c1d1', 98.5, 122.8, '4–6', '구불구불한 흙굴 · 벌목장 숲길과 버려진 농가 들판을 잇는다'),
    Z('곡식 창고 지하', 'c1d2', 5.2, 98.5, '5–7', '네모난 창고방과 곧은 복도'),
    Z('납골 회랑', 'c1d3', 29.5, 5.2, '7–9', '십자 회랑과 벽감 무덤'),
    Z('참호 갱도', 'c1d4', 122.8, 29.5, '8–10', '지그재그 참호와 대피호')];
  const C1B = [Z('왕좌의 방 · 하울의 군주 바르톨', 'c1keep', 24.5, 9.6, '20', '군주의 폐성 성채 위 문으로 들어간다 (시든 전장 남쪽 끝 선돌 공터로도 갈 수 있다)', { req: st(3), rq: '길잡이 오르나에게 부탁을 받은 뒤', boss: 1 })];
  const C2 = [
    Z('돌문 고갯길', 'c1pass', 5.6, 64, '10–13', '옛 묘지 언덕 동쪽 → 고갯길 → 마른 강바닥. 1장에서 2장으로 걸어서 가는 길'),
    Z('아인샘 마을', 'c2town', 64, 67, '', '샘지기 오벳 · 족장의 딸 야엘 · 라헬 · 제물의 형 에단', { town: 1 }),
    Z('마른 강바닥', 'c2river', 122.4, 64, '11–14', '마을 서쪽. 좌초한 배들과 제물들의 우리'),
    Z('가시덤불 황무지', 'c2thorn', 64, 122.4, '13–16', '마을 북쪽. 가시에 덮인 밭과 호박빛 결정'),
    Z('무너진 수로', 'c2aqua', 5.6, 64, '15–18', '마을 동쪽. 나그네 쉼터와 말라붙은 저수지'),
    Z('제단 언덕', 'c2altar', 64, 5.6, '17–20', '마을 남쪽. 이름 새긴 돌기둥과 작은 기우제 제단들'),
    Z('피의 행렬길', 'c2road', 64, 5.6, '19–22', '제단 언덕 남쪽. 큰 제단까지 곧게 뻗은 행렬길'),
    Z('소금 호수', 'c2salt', 5.6, 64, '18–21', '무너진 수로 동쪽. 하얀 소금 바닥과 소금 캐는 이들의 천막'),
    Z('모래폭풍 언덕', 'c2storm', 64, 5.6, '20–23', '소금 호수 남쪽. 늘 모래바람이 부는 언덕과 묻힌 기둥들'),
    Z('바위 협곡', 'c2canyon', 5.6, 64, '21–24', '피의 행렬길 동쪽. 붙잡힌 사람들을 우리에서 풀어 주는 일(구출)'),
    Z('낙타 대상의 무덤길', 'c2caravan', 122.4, 64, '19–22', '피의 행렬길 서쪽. 길 잃은 대상 상인을 오아시스까지 지키는 일(호위)')].map(e => e.town || e.z === 'c1pass' ? e : Object.assign(e, { req: st(5), rq: '1장을 마친 뒤' }));
  C2[1].req = st(5); C2[1].rq = '1장을 마친 뒤';
  const C2D = [
    Z('광신도의 지하 기도처', 'c2d1', 98.5, 122.8, '14–16', '둥근 큰 기도실과 고리 복도'),
    Z('피의 우물 성소', 'c2d2', 5.2, 98.5, '15–17', '핏물 호수 위 둑길과 섬'),
    Z('광신도의 납골당', 'c2d3', 29.5, 5.2, '17–19', '뼈벽 미로'),
    Z('제물의 통로', 'c2d4', 122.8, 29.5, '18–21', '긴 행렬길과 제물 우리'),
    Z('말라붙은 지하 저수조', 'c2d5', 98.5, 122.8, '20–22', '소금 호수 북쪽 끝. 반듯한 저수 칸과 곧은 물길'),
    Z('광신도 납골 미궁', 'c2d6', 5.2, 64, '22–24', '바위 협곡 동쪽 끝 · 모래폭풍 언덕 남쪽 끝. 뼈를 모신 회랑')].map(e => Object.assign(e, { req: st(5), rq: '1장을 마친 뒤' }));
  const C2B = [Z('큰 제단 · 광기의 족장 아자르', 'c2road', 64.5, 111.5, '25', '피의 행렬길 끝 광장의 계단을 오르면 보스 방', { req: st(7), rq: '야엘이 끌려간 뒤', boss: 1 })];
  // 3장 이후: the old guide's entries, sorted into their chapters by the stage that opens them; the old 1·2장 places are dropped
  const old = GUIDE[0], LEG = new Set(['mist', 'minetown', 'mine', 'foundry']);
  const chOf = e => { const m = e.req && String(e.req).match(/Q\.stage >= (\d+)/), s = m ? +m[1] : 9; return s >= 25 ? 7 : s >= 21 ? 6 : s >= 17 ? 5 : s >= 13 ? 4 : 3; };
  const later = { 3: [], 4: [], 5: [], 6: [], 7: [] };
  for (const k of ['hunt', 'dun']) for (const e of old[k] || []) { if (typeof e === 'string' || !e.tp || LEG.has(e.tp.z) || /^c[12]/.test(e.tp.z)) continue; later[chOf(e)].push(Object.assign({}, e, { dun: k === 'dun' })); }
  const CH = { 3: '본능의 땅', 4: '빛의 우상', 5: '하늘의 절망', 6: '꺼진 별과 달', 7: '가디언의 자수정' };
  const QUEST = [
    { n: '제1장 · 무너진 맹세', lv: '1–15', d: '길잡이 오르나에게서 시작 · 하울의 군주 바르톨 · 신록의 보석', tp: { z: 'c1town', x: 64, y: 67.4 } },
    { n: '제2장 · 땅의 심장', lv: '11–25', d: '아인샘 샘지기 오벳 · 광기의 족장 아자르 · 땅의 호박', tp: { z: 'c2town', x: 64, y: 67 }, req: st(5), rq: '1장을 마친 뒤' },
    ...(old.quest || []).filter(e => !/제1장|제2장/.test(e.n) && !(e.tp && /^c[12]/.test(e.tp.z)))];
  const HELP = [
    { n: '임무 자동 진행', d: '오른쪽 위 임무 창을 누르면 할 일 쪽으로 저절로 가서 말 걸기·살펴보기·사냥까지 이어 간다. 화면을 누르거나 움직이면 멈춘다' },
    { n: '퀘스트 자동 사냥 (설정)', d: '설정 → 게임에서 켜고 끈다. 끄면 자동 진행이 사냥터나 보스 앞에서 멈추고 직접 싸운다', fn: () => openSettings() },
    { n: '먼 적에게는 이동기부터', d: '멀리 있는 적을 고르면 배운 돌진·도약·순간이동 기술로 먼저 붙는다 (스킬 줄에 올린 기술 먼저)' },
    { n: '대륙 지도 (M)', d: '칸마다 한 지역. 이웃한 칸끼리 걸어서 이어지고, 점선 칸은 앞으로 열릴 곳', fn: () => { try { wmToggle(true); } catch (_) { } } },
    { n: '세븐스톤 (J)', d: '모은 보석과 공명 효과 확인', fn: () => openStones() },
    ...(old.cont || []).filter(e => e.tp && !LEG.has(e.tp.z) && !/^c[12]/.test(e.tp.z) && !/세븐스톤/.test(e.n))];
  const groups = [
    { t: '1장 · 무너진 맹세 — 마을과 사냥터', items: C1 }, { t: '1장 · 지하', items: C1D }, { t: '1장 · 보스', items: C1B },
    { t: '2장 · 땅의 심장 — 길과 사냥터', items: C2 }, { t: '2장 · 지하', items: C2D }, { t: '2장 · 보스', items: C2B },
    ...[3, 4, 5, 6, 7].filter(c => later[c].length).map(c => ({ t: `${c}장 · ${CH[c]}`, items: later[c] })),
    { t: '임무', items: QUEST }, { t: '도움말 · 콘텐츠', items: HELP }];
  GUIDE[0] = { lv: 1, t: '일곱 보석의 가디언', groups, hunt: old.hunt || [], dun: old.dun || [], quest: old.quest || [], cont: old.cont || [] };   // the old lists stay (other code still adds to them)
}
// the fit for the hero's level right now: places whose range holds the level, open, not towns
function gdFit(e) { if (!e.lv || e.town || (e.req && !e.req())) return false; const m = String(e.lv).match(/(\d+)(?:–(\d+))?/); if (!m) return false; const a = +m[1], b = +(m[2] || m[1]); return !e.boss && P.lvl >= a - 1 && P.lvl <= b + 1; }
{ const og = openGuide; openGuide = function (sel) {
    const cur = Math.min(GUIDE.length - 1, Math.floor((P.lvl - 1) / 50)), s0 = sel ?? guideSel ?? cur;
    if (!GUIDE[s0] || !GUIDE[s0].groups) return og.apply(this, arguments);
    guideSel = s0; const G2 = GUIDE[guideSel];
    const pos = GUIDE.map((g, i) => { const r = Math.floor(i / 5), c = r ? 4 - i % 5 : i % 5; return [10 + c * 20, r ? 74 : 26]; });
    const nodes = GUIDE.map((g, i) => `<button class="gdN${i === cur ? ' cur' : ''}${i === guideSel ? ' sel' : ''}${g.soon ? ' soon' : ''}" data-gi="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}%"><i></i><span>Lv${g.lv}</span></button>`).join('');
    const item = (e, gi, j) => { const lock = e.req && !e.req(), fit = gdFit(e);
      return `<div class="gdE${lock ? ' lock' : ''}${fit ? ' fit' : ''}" data-gk="${gi}" data-gj="${j}"><b>${e.n}${fit ? ' <em class="gdFit">추천</em>' : ''}${e.dun ? ' <em class="gdTag">던전</em>' : ''}</b>${e.lv ? `<small>Lv ${e.lv}</small>` : ''}<div>${e.d}${lock ? ` · <span class="rq">${e.rq}</span>` : ''}</div>${e.tp || e.fn ? `<button class="gdGo" data-gk="${gi}" data-gj="${j}">${e.fn ? '열기' : '이동'}</button>` : ''}</div>`; };
    const fits = []; G2.groups.forEach((g, gi) => g.items.forEach((e, j) => { if (gdFit(e)) fits.push([e, gi, j]); }));
    const now = `<div class="gdSec gdNow"><h5>지금 추천 · Lv ${P.lvl}</h5>${fits.length ? fits.slice(0, 4).map(([e, gi, j]) => item(e, gi, j)).join('') : '<div class="gdE"><div>임무 창의 할 일을 따라가 보세요.</div></div>'}</div>`;
    const body = G2.groups.map((g, gi) => `<div class="gdSec"><h5>${g.t}</h5>${g.items.map((e, j) => item(e, gi, j)).join('')}</div>`).join('');
    showDialog('가디언 안내서', `지역은 걸어서 이어지는 순서대로 · 현재 Lv ${P.lvl} · 이동 비용 ${guideCost()}냥 (목록을 두 번 눌러도 이동)`, `<div class="gd"><div class="gdMap"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map(p => p.join(',')).join(' ')}" /></svg>${nodes}</div>
      <div class="gdList"><div class="gdT">Lv ${G2.lv}–${G2.lv + 49} · ${G2.t}</div>${now}${body}</div></div>`, [{ label: '닫기', fn: closeDialog }]);
    document.querySelector('#dialog .sheet').classList.add('xwide');
    const B = $('dlgBody'), pick = el => G2.groups[+el.dataset.gk].items[+el.dataset.gj];
    B.querySelectorAll('.gdN').forEach(b => b.onclick = () => openGuide(+b.dataset.gi));
    B.querySelectorAll('.gdGo').forEach(b => b.onclick = ev => { ev.stopPropagation(); guideTp(pick(b)); });
    B.querySelectorAll('.gdE[data-gk]').forEach(el => el.ondblclick = () => { const e = pick(el); if (e.tp || e.fn) guideTp(e); });
  }; }
}, 0);
{ const s = document.createElement('style'); s.textContent = '.gdE .gdFit{font-style:normal;font-size:10px;color:#1a1208;background:#ffd77a;border-radius:4px;padding:0 5px;margin-left:4px;vertical-align:1px}.gdE .gdTag{font-style:normal;font-size:10px;color:#e8d8ff;background:rgba(140,100,220,.45);border-radius:4px;padding:0 5px;margin-left:4px;vertical-align:1px}.gdE.fit{box-shadow:inset 3px 0 0 #ffd77a}.gdNow h5{color:#ffd77a}'; document.head.appendChild(s); }
