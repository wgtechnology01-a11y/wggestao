/* WG Gestão — Service Worker (notificações push). Não guarda páginas em cache: o app sempre carrega a versão mais nova. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { title: 'WG Gestão', body: event.data ? event.data.text() : '' }; }
  var title = d.title || 'WG Gestão';
  var opts = {
    body: d.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    data: { url: d.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var alvo = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    for (var i = 0; i < lista.length; i++) {
      var c = lista[i];
      if (c.url.indexOf(self.location.origin) === 0 && 'focus' in c) {
        // app já aberto: leva para a tela certa sem recarregar
        c.postMessage({ tipo: 'wg-abrir', url: alvo });
        return c.focus();
      }
    }
    return self.clients.openWindow(alvo);
  }));
});
