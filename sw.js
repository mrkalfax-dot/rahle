/* Rahle, internetsiz çalışma. Bu sitede başka uygulamalar da var: yalnız adı "rahle-uyg-" ile başlayan önbelleklere dokunulur.
   Dosyaların hepsi birlikte iner; biri bile inmezse eski sürüm çalışmaya devam eder. "rahle-ses" dinlenen seslerdir, burada silinmez. */
const SURUM = 'rahle-uyg-7efabbe7f4', DOSYA = ["index.html", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "app.js", "usul.js", "stil.css", "kuran.json", "benzer.json", "eski.json", "figtree-latin-ext-wght-normal.woff2", "figtree-latin-wght-normal.woff2", "scheherazade-new-arabic-500-normal.woff2"];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(SURUM); try { await Promise.all(DOSYA.map(async u => { const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok || r.redirected) throw Error(u); await c.put(new URL(u, self.location).href, r) })) } catch (h) { await caches.delete(SURUM); throw h } if (!self.registration.active) await self.skipWaiting() })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('rahle-uyg-') && k !== SURUM) await caches.delete(k); await self.clients.claim() })()));
// aynı adresteki başka bir uygulama önbelleği silerse eksikler yeniden iner
const tamamla = async () => { const c = await caches.open(SURUM); for (const u of DOSYA) { const k = new URL(u, self.location).href; if (!(await c.match(k))) { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok && !r.redirected) await c.put(k, r) } } };
self.addEventListener('message', e => { if (e.data === 'gec') self.skipWaiting(); if (e.data === 'tamam') e.waitUntil(tamamla().catch(() => { })) });
self.addEventListener('fetch', e => {
  const r = e.request, a = new URL(r.url); if (r.method !== 'GET' || a.origin !== self.location.origin) return;
  let k = a.origin + a.pathname; if (r.mode === 'navigate') { const kok = new URL('./', self.location).href; if (k !== kok && k !== kok + 'index.html') return; k = kok + 'index.html' }
  e.respondWith((async () => { const v = await (await caches.open(SURUM)).match(k); return v || fetch(r) })());
});
