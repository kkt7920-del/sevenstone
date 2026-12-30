/* ===== 2026-12-25 조련사 · 보스 길들이기 (규디 요청) =====
   한 번 쓰러뜨린 보스만 길들일 수 있다. 체력 25% 이하일 때 시도하고, 확률은 테이밍 최종 레벨 80부터 크게 오른다.
   테이밍만 80레벨까지 배울 수 있다 (다른 스킬은 50). 실패하면 그 보스는 20초 동안 경계한다 */
const TB = { need: 80, cap: 80, wait: 20 };
const tbIdx = () => { try { return CLASSES.tamer.forms[0].s.findIndex(s => s && s.name === '테이밍'); } catch (_) { return -1; } };
function skMaxOf(f, key) { return P && P.cls === 'tamer' && +f === 0 && key === tbIdx() ? TB.cap : SKILL_MAX; }
const tbLv = () => { const i = tbIdx(), r = i < 0 ? 0 : skLvRaw(0, i); return r > 0 ? r + ((P && P.skAll) || 0) : 0; };
// 확률: 80레벨 전 보스 2~5% · 80부터 35%에서 시작해 레벨마다 +1.5% · 체력이 적을수록 최대 +15% (가장 높아도 70%)
function tbChance(m, hr) { const L = tbLv(), low = Math.max(0, .25 - hr) / .25; if (!m.def.boss) return L >= TB.need ? Math.min(.85, .55 + low * .25) : Math.min(.4, .12 + L * .0025 + low * .12);
  return L >= TB.need ? Math.min(.7, .35 + (L - TB.need) * .015 + low * .15) : .02 + .03 * L / TB.need; }
const tbKnown = t => !!(Q && Q.bdn && Q.bdn[t]);
function tbBlock(m) { if (!tbKnown(m.type)) return '한 번 쓰러뜨린 뒤에 길들일 수 있습니다'; if ((m._tbW || 0) > time) return `경계하고 있습니다 (${Math.ceil(m._tbW - time)}초)`; return ''; }
function tbFail(m) { m._tbW = time + TB.wait; if (tbLv() < TB.need) toast(`테이밍 ${TB.need}레벨부터 보스를 길들일 확률이 크게 오릅니다 (지금 ${tbLv()}레벨)`); }
// 쓰러뜨린 보스를 적어 둔다
{ const k0 = kill; kill = function (m) { const was = m && m.alive, r = k0.apply(this, arguments); try { if (was && !m.alive && m.def && m.def.boss && !m.tamed && !m.ally && Q) { Q.bdn = Q.bdn || {}; if (!Q.bdn[m.type]) { Q.bdn[m.type] = 1; if (P && P.cls === 'tamer') later(3, () => toast(`이제 '${m.def.name}'을(를) 길들일 수 있습니다`, 'gold')); persist(); } } } catch (_) { } return r; }; }
// 보스 동료가 주는 힘
setTimeout(() => { for (const k in MT) if (MT[k].boss && !PET_BONUS[k]) PET_BONUS[k] = { pow: .12, hp: .12, txt: '공격력 +12% · 생명력 +12%' }; }, 0);
// 설명
setTimeout(() => { try { const s = CLASSES.tamer.forms[0].s[tbIdx()]; if (s) s.desc = s.desc.replace(/ · 10레벨이 되면 보스·정예도[^·]*수 있음\./, ' ·'), s.desc += ' · 정예와 보스는 생명력 25% 이하일 때 길들일 수 있고, 보스는 한 번 쓰러뜨린 뒤부터 가능. 보스 성공 확률은 80레벨 전 2~5%, 80레벨부터 35~70%. 이 스킬은 80레벨까지 배울 수 있음'; } catch (_) { } }, 1500);
