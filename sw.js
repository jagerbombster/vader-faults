const prefix = 'fault-lookup:' + self.registration.scope + ':';
const version = prefix + '1';
const files = ['index.html','styles.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(files))
));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const file = url.href.slice(self.registration.scope.length) || 'index.html';
  if (files.includes(file)) event.respondWith(
    caches.open(version).then(cache => cache.match(file)).then(hit => hit || fetch(event.request))
  );
});
