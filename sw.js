/* fa aprire l'app anche senza internet: prima la rete, poi l'ultima copia */
const C = 'guscio', F = ['./', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-180.png'];
let CERA = false; // se c'era gia' una versione prima, dopo l'aggiornamento le pagine aperte si ricaricano da sole
self.addEventListener('install', e => { CERA = !!self.registration.active; self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(async () => { if (CERA) for (const p of await self.clients.matchAll({ type: 'window' })) p.navigate(p.url).catch(() => {}) })));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\.json$/.test(u.pathname)) return;
  const k = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), v = await c.match(k), r = fetch(k === './' ? new Request('./', { cache: 'no-cache' }) : e.request).then(x => { if (x.ok) c.put(k, x.clone()); return x }); r.catch(() => {});
    if (!v) return r; try { return await Promise.race([r, new Promise((_, no) => setTimeout(no, 2500))]) } catch { return v }
  })());
});
