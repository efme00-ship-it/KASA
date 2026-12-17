// Kasa Defteri: uygulama olarak yüklenebilmesi + galeriden "Paylaş" ile fotoğraf alabilmesi için
// İnternet yokken Chrome'un dinozoru yerine bu sayfa açılır
const OFF = 'kasa-offline-v1';
const OFF_HTML = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kasa Defteri</title>' +
  '<style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0d0d10;color:#f2f2f5;font-family:system-ui,sans-serif;text-align:center;padding:24px}' +
  'h1{font-size:26px;margin:0}p{color:#9a9aa5;font-size:17px;line-height:1.5;margin:0;max-width:320px}button{min-height:52px;padding:0 28px;border-radius:26px;border:0;background:#e8a84c;color:#1a1204;font-size:17px;font-weight:700}</style></head>' +
  '<body><div style="font-size:64px">\ud83d\udcf4</div><h1>\u0130nternet yok</h1><p>Kasa Defteri a\u00e7\u0131lmak i\u00e7in internete ihtiya\u00e7 duyar. Wi-Fi ya da mobil veriyi kontrol et, ba\u011flant\u0131 gelince kendisi a\u00e7\u0131l\u0131r.</p>' +
  '<button onclick="location.reload()">Tekrar dene</button><script>addEventListener("online",function(){location.reload()})<\/script></body></html>';
const offUrl = () => new URL('./__offline', self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil(
  caches.open(OFF).then(c => c.put(offUrl(), new Response(OFF_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method === 'GET' && r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() => caches.open(OFF).then(c => c.match(offUrl())).then(x => x || Response.error())));
    return;
  }
  if (r.method !== 'POST') return;
  const kok = new URL('./', self.registration.scope);
  if (new URL(r.url).pathname !== kok.pathname) return;
  e.respondWith((async () => {
    try {
      const fd = await r.formData();
      const dosyalar = fd.getAll('foto').filter(f => f && f.type && f.type.indexOf('image/') === 0).slice(0, 6);
      await caches.delete('paylas');
      const c = await caches.open('paylas');
      for (let i = 0; i < dosyalar.length; i++) {
        await c.put(new URL('__paylas/' + i, kok).href, new Response(dosyalar[i], { headers: { 'Content-Type': dosyalar[i].type } }));
      }
      return Response.redirect(new URL('./?paylas=' + dosyalar.length, kok).href, 303);
    } catch (err) {
      return Response.redirect(kok.href, 303);
    }
  })());
});
