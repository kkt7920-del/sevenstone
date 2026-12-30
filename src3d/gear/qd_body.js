/* ===== 네발짐승 걸음 (2026-12-31 규디 요청) =====
   달리는 그림 하나를 느리게 틀어 앞뒤로 출렁이고 발이 미끄러지던 것 → 3D 원본에서 걷기(네 박자)와 달리기를 따로 뽑아, 천천히 돌아다닐 때는 걷고 쫓아올 때는 달린다.
   그림은 시간이 아니라 실제로 나아간 거리만큼 넘겨 발이 땅에 붙는다 */
const QD_MAN = __QMAN__, QD = {}, QD_OLD = {};   // QD: 새 그림 이름 → [한 걸음 거리(타일), 한 번 뛰는 거리]
for (const k in QD_MAN) if (k[0] === '_') { const [old, w, r] = QD_MAN[k]; QD[k.slice(1)] = [w, r]; QD_OLD[old] = k.slice(1); delete QD_MAN[k]; }
const QD_PART = { qb: 1 };   // 공격 그림이 여럿인 우두머리는 걸음만 바꾼다
// 아직 걷는 그림이 없는 짐승: 느리게 튼 달리기 대신 제 빠르기로 뛰어다니다 쉰다
const QD_TROT = { bsW: 1, bsD: 1, xd: 1, hd6: 1 };
setTimeout(() => { Object.assign(A8_MAN, QD_MAN); for (const k in QD_MAN) if (!A8_LAZY.includes(k)) A8_LAZY.push(k);
  for (const k in MT) { const s = MT[k].spr, q = QD_OLD[s]; if (!q || QD_PART[s]) continue; MT[k].spr = q; MT[k].qold = s; delete MT[k].standA; delete MT[k].standF; } for (const q in QD) SK_SPR[q] = 1; }, 0);
const qdKey = sp => QD[sp] ? sp : QD_PART[sp] && QD_OLD[sp] || '';
// 걷거나 뛰는 한 장면. 그렸으면 true
function qdMove(c, m, x, y, sdx, sdy, o) { const q = qdKey(m.def.spr); if (!q) return false; const k = 'mon_' + q, Z = QD[q], sc = (m.def.scale || 1) * (m.giant > time ? 1.35 : 1), sp = m.def.spd || 1; if (!A8[k + '_walk_S'] || !A8[k + '_move_S']) { a8Want(k + '_'); if (QD_PART[m.def.spr]) return false; }
  const v = m.qv || 0; m.qrun = m.qrun ? v > sp * .42 : v > sp * .55; let run = m.qrun; if (!A8[k + '_walk_S']) run = true; const act = run ? 'move' : 'walk', A = A8[k + '_' + act + '_S']; if (!A) return false;
  return drawA8(c, k, act, ((m.qd || 0) / (Z[run ? 1 : 0] * sc) + m.seed * .37) * A.n, x, y, sdx, sdy, o); }
{ const S0 = mlStep; mlStep = function (m, dt, l) { S0.apply(this, arguments); if (!(dt > 0) || !qdKey(m.def.spr)) return; m.qd = (m.qd || 0) + l; m.qv = (m.qv || 0) + (l / dt - (m.qv || 0)) * Math.min(1, dt * 9); }; }
// 짐승은 어슬렁어슬렁 걷는다
const qdPace = m => qdKey(m.def.spr) ? .58 : QD_TROT[m.def.spr] ? 1.9 : 1;
