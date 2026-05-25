/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Service Worker
   Handles incoming Web Push API notifications
   and notification click events.
   ═══════════════════════════════════════════════════ */

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const title = data.title || '☕ Tea Spill';
    const options = {
      body: data.body || 'You have a new notification.',
      icon: '/branding/icon-192x192.png',
      badge: '/branding/badge-72x72.png',
      data: data.data || { url: '/' }
    };

    event.waitUntil(
      self.registration.showNotification(title, options)
    );
  } catch (err) {
    console.error('[SW] Error parsing push data', err);
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // Try to open the URL provided in the notification data
  const urlToOpen = new URL(event.notification.data?.url || '/', self.location.origin).href;

  const promiseChain = clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  }).then((windowClients) => {
    let matchingClient = null;
    for (let i = 0; i < windowClients.length; i++) {
      const windowClient = windowClients[i];
      if (windowClient.url === urlToOpen) {
        matchingClient = windowClient;
        break;
      }
    }

    if (matchingClient) {
      return matchingClient.focus();
    } else {
      return clients.openWindow(urlToOpen);
    }
  });

  event.waitUntil(promiseChain);
});
