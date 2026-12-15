// Kasa Defteri: uygulama olarak yüklenebilmesi için gereken küçük dosya
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
