// Menampilkan notifikasi walaupun aplikasinya sedang ditutup.
const windows = () =>
  self.clients.matchAll({ type: 'window', includeUncontrolled: true });

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', (event) => {
  const { title, body } = event.data.json();
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body,
        lang: 'id',
        icon: 'icons/Icon-192.png',
        badge: 'icons/Icon-192.png',
      }),
      windows().then((clients) =>
        clients.forEach((client) => client.postMessage({ dignity: 'received' })),
      ),
    ]),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    windows().then(async ([client]) => {
      if (!client) return self.clients.openWindow('./?notifikasi');
      await client.focus();
      client.postMessage({ dignity: 'opened' });
    }),
  );
});
