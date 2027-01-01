/* ===== 끊김 없는 불러오기 (2027-01-01) =====
   공유 주소에서: 한 번 받은 파일은 기기에 저장해 두고(sw.js) 다시 받지 않는다.
   조용할 때, 이야기에서 다음에 갈 지역의 몬스터·건물 그림을 미리 받아 둔다 → 지역에 들어서면 바로 나타난다. */
const NF_ZB = __ZB__;
const NF = { done: new Set(), run: 0, on: /github\.io$|^127\.|^localhost$/.test(location.hostname) && 'serviceWorker' in navigator };
function nfList(z) { const o = [], I = window.__IDX || {}, add = u => { if (u && !NF.done.has(u) && !o.includes(u)) o.push(u); }, c = i => 'c/' + ('00' + i).slice(-3) + '.wasm';
  for (const i of NF_ZB[z] || []) add(c(i));
  for (const k of ((typeof LD_ZA === 'object' && LD_ZA[z]) || '').split(' ')) if (k) { const i = I['art/' + k + '.webp'] ?? I['art/' + k + '.jpg']; if (i !== undefined) add(c(i)); }
  return o; }
function nfZones() { const o = [], add = z => { if (z && !o.includes(z)) o.push(z); };
  if (!started || !P) { let v = null; try { const c = localStorage.getItem('lg-last-cls') || ''; const L = Object.values(SAVES || {}).filter(s => s && s.cls); v = L.find(s => s.cls === c) || L[0]; } catch (_) { } add((v && (v.zone || v.zoneId)) || 'c1town'); return o; }
  add(zoneId); try { const s = storyCur(); if (s) add(s.zone); } catch (_) { }
  try { const L = STORY[Q.stage] || [], i = (Q.sq && Q.sq.s === Q.stage && Q.sq.i) || 0; for (let k = i; k < Math.min(L.length, i + 5); k++) add(L[k].zone); const N2 = STORY[Q.stage + 1]; if (N2) for (const s of N2.slice(0, 3)) add(s.zone); } catch (_) { }
  return o.slice(0, A8_PAR() < 10 ? 3 : 5); }
function nfTick() { if (NF.run || document.hidden || !navigator.serviceWorker.controller) return; const n = navigator.connection; if (n && (n.saveData || /2g|3g/.test(n.effectiveType || ''))) return;
  if (started && (LD.up || ldBusy())) return;
  let u = null; for (const z of nfZones()) { u = nfList(z)[0]; if (u) break; } if (!u) return;
  NF.run = 1; NF.done.add(u); fetch(u, { priority: 'low' }).then(r => r.ok && r.blob()).catch(() => { NF.done.delete(u); }).finally(() => { NF.run = 0; setTimeout(nfTick, 150); }); }
if (NF.on) { try { navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)); navigator.serviceWorker.ready.then(() => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); }); } catch (_) { } setInterval(nfTick, 2500); }
