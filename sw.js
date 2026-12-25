// Kasa Defteri: hızlı açılış + "Paylaş" ile fotoğraf alma + internet yokken açılma
// Ana sayfa telefondan hemen açılır, yenisi arkada indirilir ve bir sonraki açılışta kullanılır.
const DEPO = 'kasa-sayfa-v2';
const kok = () => new URL('./', self.registration.scope);
const OFF_HTML = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kasa Defteri</title>' +
  '<style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0d0d10;color:#f2f2f5;font-family:system-ui,sans-serif;text-align:center;padding:24px}' +
  'h1{font-size:26px;margin:0}p{color:#9a9aa5;font-size:17px;line-height:1.5;margin:0;max-width:320px}button{min-height:52px;padding:0 28px;border-radius:26px;border:0;background:#e8a84c;color:#1a1204;font-size:17px;font-weight:700}</style></head>' +
  '<body><div style="font-size:64px">\ud83d\udcf4</div><h1>\u0130nternet yok</h1><p>Ba\u011flant\u0131 gelince kendisi a\u00e7\u0131l\u0131r.</p>' +
  '<button onclick="location.reload()">Tekrar dene</button><script>addEventListener("online",function(){location.reload()})<\/script></body></html>';
const offYanit = () => new Response(OFF_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

const cerceve = () => new URL('./uyg.html', self.registration.scope).href;
async function indir(adres) {
  const y = await fetch(adres, { cache: 'no-cache', credentials: 'same-origin' });
  if (y.ok && !y.redirected && /text\/html/.test(y.headers.get('Content-Type') || '')) { const c = await caches.open(DEPO); await c.put(adres, y.clone()); }
  return y;
}
self.addEventListener('install', e => e.waitUntil(Promise.all([kok().href, cerceve()].map(a => indir(a).catch(() => {}))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => /^kasa-(offline|sayfa)-/.test(k) && k !== DEPO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), k = kok();
  const anaSayfa = u.origin === k.origin && (u.pathname === k.pathname || u.pathname === k.pathname + 'index.html');
  if (r.method === 'GET' && r.mode === 'navigate') {
    const adres = anaSayfa ? k.href : u.origin + u.pathname === cerceve() ? cerceve() : '';
    if (!adres) { e.respondWith(fetch(r).catch(offYanit)); return; }
    const yeni = indir(adres);
    e.waitUntil(yeni.catch(() => {}));
    e.respondWith(caches.open(DEPO).then(c => c.match(adres)).then(x => x || yeni).catch(offYanit));
    return;
  }
  if (r.method !== 'POST' || !anaSayfa) return;
  e.respondWith((async () => {
    try {
      const fd = await r.formData();
      const dosyalar = fd.getAll('foto').filter(f => f && f.type && f.type.indexOf('image/') === 0).slice(0, 6);
      await caches.delete('paylas');
      const c = await caches.open('paylas');
      for (let i = 0; i < dosyalar.length; i++) {
        await c.put(new URL('__paylas/' + i, k).href, new Response(dosyalar[i], { headers: { 'Content-Type': dosyalar[i].type } }));
      }
      return Response.redirect(new URL('./?paylas=' + dosyalar.length, k).href, 303);
    } catch (err) {
      return Response.redirect(k.href, 303);
    }
  })());
});
