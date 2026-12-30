/* ===== 스킬 레벨 50 · 밸런스 (2026-12-15) =========================================================================
   스킬 레벨은 1~50. 안쪽 계산은 예전 1~10 눈금(skLv = 1 + (레벨-1)×9/49)을 따라가서, 50레벨이 예전 10레벨의 힘과 같다.
   예전 저장(최대 10)은 처음 불러올 때 같은 힘의 50레벨 눈금으로 옮겨 준다 (쓴 포인트는 그대로).
   토네이도 슬래시: 처음엔 회오리 2개, 레벨이 오르며 5개까지 (신화 세트 2개 이상이면 +1). */
{ const sg = startGame; startGame = function (cls, save) { const r = sg.apply(this, arguments);
    try { if (P && P.skills && !Q.sk50) { if (save) for (const k in P.skills) { const v = P.skills[k] || 0; if (v > 0 && v <= 10) P.skills[k] = Math.min(SKILL_MAX, Math.round(1 + (v - 1) * (SKILL_MAX - 1) / 9)); } if (save) P.spts = (P.spts || 0) * 5;
        Q.sk50 = 1; recalc(); buildBar(); persist(); } } catch (e) { console.warn('sk50', e); }
    return r; }; }
function skTornadoFan(a, lv) {
  P.swing = .3; P.actT = 0;
  const i = curForm().s.findIndex(s => s && s.fn === skTornadoFan), L = lv || (i >= 0 ? skLv(P.form, i) : 1), ss = i >= 0 ? skSetCount(P.form, i) : 0;
  const n = Math.min(9, 2 + Math.floor((L - 1) / 3) + (ss >= 2 ? 1 : 0) + ((P && P.proj) || 0)), gap = n > 1 ? Math.min(.32, 1.3 / (n - 1)) : 0;
  later(.12, () => {
    const base = Math.atan2(a.dy, a.dx);
    for (let k = 0; k < n; k++) { const an = base + (k - (n - 1) / 2) * gap; SKFX.push({ k: 'twister', x: P.x + Math.cos(an) * .7, y: P.y + Math.sin(an) * .7, dx: Math.cos(an), dy: Math.sin(an), d: 0, len: 6, m: SKM, tick: .05, ph: k * 1.7, t: 0 }); }
    fx('fx_slash', P.x + a.dx, P.y + a.dy, { z: 30, size: 170, speed: .6 }); sfx('skill'); shake(3);
  });
}
{ const S = CLASSES.sword.forms[0].s.find(s => s && s.name === '토네이도 슬래시'); if (S) { S.fn = skTornadoFan; S.desc = S.desc.replace('회오리 다섯 개를', '회오리를(처음 2개 → 레벨이 오르며 최대 5개)'); } }

/* ---------- 새 접두사: 발사체·투척 수, 모든 스킬 레벨 (2026-12-15) ----------
   발사체·투척 수: 화살·탄·단검·마법탄을 부채꼴로 쏘는 기술, 사방으로 쏘는 기술, 번개 사슬, 회오리 등이 늘어난다.
   모든 스킬 레벨: 배운 스킬의 레벨이 그만큼 오른다 (50을 넘어도 된다). 둘 다 마법(파랑) 등급부터 붙는다. */
setTimeout(() => {
Object.assign(PFX, {
  proj: { n: ['갈래의', '쌍갈래의', '세갈래의', '폭풍의', '만발의'], v: [1, 1, 1, 2], pk: 'proj', pv: [2, 3], int: 1 },
  skAll: { n: ['수련의', '숙련의', '달인의', '대가의', '전설의'], v: [1, 2, 3, 4], pk: 'skAll', pv: [5, 6], int: 1 }
});
for (const k of ['proj', 'skAll']) for (const n of PFX[k].n) ALL_PFX.add(n);
Object.assign(STAT_LABEL, { proj: '발사체·투척 수', skAll: '모든 스킬 레벨' });
for (const k of ['proj', 'skAll']) if (!STAT_ORDER.includes(k)) STAT_ORDER.unshift(k);
for (const sl of ['weapon', 'offhand', 'hands']) if (PFX_POOL[sl]) PFX_POOL[sl].push('proj');
for (const sl of ['neck', 'ear', 'head', 'ring', 'trinket']) if (PFX_POOL[sl]) PFX_POOL[sl].push('skAll');
{ const rp = rollPrefixes; rollPrefixes = function (slot, ilvl, rar) {
    const pool = PFX_POOL[slot] || PFX_POOL.trinket, keep = pool.slice();
    if (rar < 1) for (let q = pool.length - 1; q >= 0; q--) if (pool[q] === 'proj' || pool[q] === 'skAll') pool.splice(q, 1);
    try { return rp.apply(this, arguments); } finally { pool.length = 0; pool.push(...keep); } }; }
{ const rc = recalc; recalc = function () { rc.apply(this, arguments); if (!P) return; const G = gearSum(); P.proj = Math.min(4, Math.round(G.proj || 0)); P.skAll = Math.min(12, Math.round(G.skAll || 0)); }; }
}, 0);

/* ---------- 스킬 피해 조정 2차 (스킬 50레벨 측정 기준, 2026-12-15) ----------
   같은 직업 형태 안에서 재사용 시간당 피해가 너무 높거나 낮은 스킬만 고친다. 설명의 피해 비율도 함께 바뀐다. */
setTimeout(() => { const TUNE = {"sword:0:듀얼 챌린지": 1.6, "sword:1:휠윈드": 0.75, "sword:1:아주르 드래곤": 1.32, "lance:1:팬 애로우": 0.55, "rogue:0:팬 오브 나이브즈": 1.2, "rogue:0:난도질": 0.85, "rogue:1:사이클론 킥": 0.6, "rogue:1:연환각": 0.55, "rogue:1:호격권": 0.55, "priest:1:향로 강타": 0.75, "priest:1:자백 강요": 1.29, "mage:0:아이스 랜스": 0.55, "mage:1:앞발 후려치기": 0.72, "mage:1:렌드": 0.82, "mage:1:새 떼": 0.64, "mage:1:물어뜯기": 0.55, "mage:1:대지의 수호곰": 1.41, "mech:0:플래시 바이저": 0.78, "tamer:0:회전 채찍": 0.84, "tamer:1:빙결 감옥": 1.34, "tamer:1:해일": 1.32};
  for (const key in TUNE) { const [k, f, nm] = key.split(':'), s = CLASSES[k] && CLASSES[k].forms[+f].s.find(x => x.name === nm); if (!s) continue; const b = TUNE[key];
    s.bal = (s.bal || 1) * b; s.desc = s.desc.replace(/(\d+)%( 피해| 연속| 폭발|의 피해)/g, (m0, n, t) => Math.round(+n * b / 5) * 5 + '%' + t); } }, 0);

/* 스킬 창: 배운 스킬 옆에 「+5」 버튼 (50레벨까지 한 번에 다섯 칸씩) */
{ const os = openSkills; openSkills = function () { const r = os.apply(this, arguments);
    try { document.querySelectorAll('[data-sk]').forEach(b => { if (b.classList.contains('via') || b.disabled || b.nextElementSibling && b.nextElementSibling.dataset.sk5 != null) return;
        const x = document.createElement('button'); x.className = b.className; x.dataset.sk5 = b.dataset.sk; if (b.dataset.rt) x.dataset.rt = b.dataset.rt; x.textContent = '+5'; x.title = '다섯 레벨 올리기'; x.style.marginLeft = '4px'; x.style.minWidth = '34px';
        x.onclick = e => { e.stopPropagation(); for (let k = 0; k < 5; k++) { const q = [...document.querySelectorAll('[data-sk]')].find(o => o.dataset.sk === x.dataset.sk5 && !o.classList.contains('via') && (o.dataset.rt || '') === (x.dataset.rt || '')); if (!q || q.disabled || P.spts <= 0) break; q.click(); } };
        b.after(x); }); } catch (e) { console.warn('sk5', e); }
    return r; }; }
