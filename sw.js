/* LAST GUARDIAN 저장 도우미: 받은 그림·소리를 기기에 저장해 두고 다시 쓴다.
   files.json(파일마다 내용 지문)을 게임 화면과 함께 새로 받아, 내용이 바뀐 파일만 다시 받는다. */
const C = 'lg-files', BASE = new URL('./', self.location).pathname; let M = null;
const loadM = async () => { if (M) return M; const c = await caches.open(C), r = await c.match(BASE + 'files.json'); M = r ? await r.json() : {}; return M; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { await self.clients.claim(); try { await freshM(); } catch (_) { } })()));
async function freshM() { const r = await fetch(BASE + 'files.json', { cache: 'no-cache' }); if (!r.ok) throw 0; const c = await caches.open(C), n = await r.clone().json(); await c.put(BASE + 'files.json', r); M = n; return c; }
async function prune() { try { const c = await caches.open(C), m = await loadM(); for (const q of await c.keys()) { const u = new URL(q.url), p = u.pathname.slice(BASE.length); if (p === 'files.json' || p === '') continue; if (m[p] !== u.search.slice(3)) await c.delete(q); } } catch (_) { } }
async function page(req) { const c = await caches.open(C), old = await c.match(BASE);
  const net = Promise.all([fetch(req.url, { cache: 'no-cache' }), freshM().catch(() => 0)]).then(([r]) => { if (!r.ok) throw 0; c.put(BASE, r.clone()).catch(() => { }); prune(); return r; });
  if (!old) return net; let t; const slow = new Promise(ok => { t = setTimeout(() => ok(old), 8000); });
  return Promise.race([net.catch(() => old), slow]).finally(() => clearTimeout(t)); }
async function cut(r, h) { const b = await r.blob(), m = /bytes=(\d*)-(\d*)/.exec(h) || [], n = b.size; let a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], z = m[1] !== '' && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } }); }
async function file(req, p) { const m = await loadM(), v = m[p]; if (!v) return fetch(req);
  const key = BASE + p + '?v=' + v, c = await caches.open(C), hit = await c.match(key), rg = req.headers.get('range');
  if (hit) return rg ? cut(hit, rg) : hit; if (rg) return fetch(req);
  const r = await fetch(key, { cache: 'no-store', priority: 'auto' }); if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => { }); return r; }
self.addEventListener('fetch', e => { const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url); if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  const p = decodeURIComponent(u.pathname.slice(BASE.length)); if (q.mode === 'navigate') { if (p === '' || p === 'index.html') e.respondWith(page(q)); return; }
  if (/\.mp4$/.test(p) || p === 'files.json' || p === 'sw.js' || u.search) return; e.respondWith(file(q, p).catch(() => fetch(q))); });
