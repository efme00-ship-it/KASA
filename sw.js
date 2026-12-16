// Kasa Defteri: uygulama olarak yüklenebilmesi + galeriden "Paylaş" ile fotoğraf alabilmesi için
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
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
