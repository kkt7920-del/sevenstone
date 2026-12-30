/* ===== 안정화 (2026-12-30) =====
   ① 잔상은 이미 그려 둔 장면을 다시 쓴다: 느린 기기에서 잔상 하나하나를 3D로 새로 그리느라 끊기던 것
   ② 들은 대사 음성은 최근 네 개만 남긴다: 풀어 둔 소리가 한 개에 10MB 안팎이라 오래 하면 휴대폰 메모리가 찼다 */
let STB_GH = 0;
{ const G0 = drawGhost; drawGhost = function () { STB_GH++; try { return G0.apply(this, arguments); } finally { STB_GH--; } };
  // 느린 기기: 가까운 장면이 있으면 그것을, 없으면 그 잔상은 건너뛴다 (true = 그린 셈 친다)
  const D0 = grLvDraw; grLvDraw = function (c, clip, f, yi, yn, x, y, o) { const L = GRX.lv; if (!STB_GH || !L || L.dead || !(L.ms > 5)) return D0.apply(this, arguments); const n = L.D.clip[clip].n; f = Math.max(0, Math.min(n - 1, Math.round(f))); for (let d = 0; d < 9; d++) for (const g of d ? [f - d, f + d] : [f]) if (L.map.has(clip + g + '_' + yi + '_' + yn)) { const m = L.ms; L.ms = 0; try { return D0.call(this, c, clip, g, yi, yn, x, y, o); } finally { L.ms = m; } } return true; }; }
setInterval(() => { try { const K = Object.keys(NV_BUF); for (let i = 0; i < K.length - 4; i++) if (!(NV_CUR && NV_CUR.h === K[i])) delete NV_BUF[K[i]]; } catch (_) { } }, 4000);
/* ③ 지나온 지역의 몬스터 그림과 한동안 안 쓴 스킬 동작 그림을 내려놓는다. 지금 지역에 있는 몬스터·주민·지금 직업의 서기·걷기·기본 공격은 건드리지 않고, 다시 쓰면 그때 불러온다 */
const STB_CAP = () => window.__cap || (A8_MOB() ? 130 : 420), STB = { n: 0, mb: 0 };
function stbTrim() { if (!P || !started || typeof LD === 'object' && LD.up || CS.on) return; const L = []; let mb = 0; for (const k in A8) { const a = A8[k]; if (!a || a.lz || !a.img || !a.img.close || !a.img.width) continue; const b = a.img.width * a.img.height * 4 / 1e6; mb += b; L.push([k, b]); } STB.mb = Math.round(mb); let over = mb - STB_CAP(); if (over <= 0) return;
  const keep = new Set(); for (const m of monsters) if (m.def && m.def.spr) keep.add('mon_' + m.def.spr); for (const n of (ZONE && ZONE.npcs) || []) for (const v of Object.values(n)) if (typeof v === 'string' && /^(npc|ally)_/.test(v)) keep.add(v); const me = `char_${P.cls}_${P.form || 0}_`;
  const base = k => k.replace(/_[a-z0-9]+_(N|NE|E|SE|S|SW|W|NW)$/i, ''), act = k => k.replace(/_(N|NE|E|SE|S|SW|W|NW)$/, '');
  const C = L.map(([k, b]) => [k, b, A8_USE[act(k)] ?? -99]).filter(([k, , u]) => A8_MAN[k] && time - u > 40 && !keep.has(base(k)) && !(k.startsWith(me) && /_(idle|walk|move|atk|atk2)_[A-Z]+$/.test(k)) && !(GRJ.cur && k.startsWith(GRJ.cur.base + '_')) && !(GRJ.pk && k.startsWith(GRJ.pk.base + '_'))).sort((a, b) => a[2] - b[2]);
  for (const [k, b] of C) { if (over <= 0) break; const a = A8[k]; delete A8[k]; A8_ST[k] = 0; A8_TRY[k] = 0; a8Unwant(k); if (!A8_LAZY.includes(k)) A8_LAZY.push(k); setTimeout(() => { try { a.img.close(); } catch (_) { } }, 400); over -= b; STB.n++; } }
setInterval(() => { try { stbTrim(); } catch (e) { console.warn('stb', e); } }, 3000);
