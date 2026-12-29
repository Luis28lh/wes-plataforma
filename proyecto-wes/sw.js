// Service Worker Oficial de Warn Electrical Services (WES) PWA
const CACHE_NAME = 'wes-pwa-v20261229_push_logout_sw_guard';
const PUSH_AUTH_CACHE = 'wes-push-auth-state-v1';
const PUSH_LOGGED_OUT_KEY = '/__wes_push_logged_out__';
const WES_PUSH_BACKEND_URL = 'https://script.google.com/macros/s/AKfycbyoN8TnzeN9Cg2X44YEt6KeQULahvG0DrEXP5m4HyLvJFs475maMjVrwjW8t-IRVIQ_OQ/exec';
const CORE_ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'assets/logo-buho.jpg',
  'assets/logo-wes.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'js/app.js',
  'js/chat_cliente.js',
  'js/products.js',
  'js/feature_flags.js',
  'js/supabase_client.js',
  'js/admin_auth.js',
  'js/user_auth.js'
];

// Instalación: Precargar recursos esenciales
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(CORE_ASSETS).catch(err => {
        console.warn('[WES SW] Algunos recursos iniciales no pudieron cachearse:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activación: Limpiar cachés antiguas y tomar control
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME && key !== PUSH_AUTH_CACHE).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Estrategia Network-First con Fallback a Caché
self.addEventListener('fetch', event => {
  // Solo procesar peticiones GET dentro del mismo origen
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // No interceptar rutas de administración o llamadas a APIs externas/Supabase
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then(cached => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
      })
  );
});
async function setPushAuthLoggedOut_(isLoggedOut) {
  try {
    const c = await caches.open(PUSH_AUTH_CACHE);
    if (isLoggedOut) {
      await c.put(PUSH_LOGGED_OUT_KEY, new Response('1', { headers: { 'Content-Type': 'text/plain' } }));
    } else {
      await c.delete(PUSH_LOGGED_OUT_KEY);
    }
  } catch (_) {}
}

async function isPushAuthLoggedOut_() {
  try {
    const c = await caches.open(PUSH_AUTH_CACHE);
    const m = await c.match(PUSH_LOGGED_OUT_KEY);
    return Boolean(m);
  } catch (_) {
    return false;
  }
}

// Escuchar mensajes del cliente para forzar actualización inmediata y blindar cierre/cambio de sesión Push
self.addEventListener('message', event => {
  const msg = event.data || {};
  if (msg.action === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (msg.action === 'wes_login_active') {
    event.waitUntil(setPushAuthLoggedOut_(false));
    return;
  }
  if (msg.action === 'wes_logout_unbind_push') {
    event.waitUntil((async () => {
      await setPushAuthLoggedOut_(true);
      let ep = String(msg.endpoint || '').trim();
      try {
        const sub = await self.registration.pushManager.getSubscription();
        if (sub) {
          if (sub.endpoint) ep = sub.endpoint;
          try { await sub.unsubscribe(); } catch (_) {}
        }
      } catch (_) {}
      if (ep) {
        try {
          await fetch(WES_PUSH_BACKEND_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            redirect: 'follow',
            body: JSON.stringify({
              action: 'remove_push_subscription',
              userEmail: String(msg.userEmail || '').trim(),
              data: {
                endpoint: ep,
                email: String(msg.userEmail || '').trim(),
                userId: String(msg.userId || '').trim()
              }
            })
          });
        } catch (_) {}
      }
    })());
  }
});


// ============================================================================
// RECEPCIÓN Y GESTIÓN DE NOTIFICACIONES WEB PUSH WES
// ============================================================================

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    // Blindaje estricto: si la sesión fue cerrada en este dispositivo, suprimir aviso y desuscribir
    if (await isPushAuthLoggedOut_()) {
      try {
        const subOut = await self.registration.pushManager.getSubscription();
        if (subOut) {
          const epOut = subOut.endpoint || '';
          try { await subOut.unsubscribe(); } catch (_) {}
          if (epOut) {
            await fetch(WES_PUSH_BACKEND_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              redirect: 'follow',
              body: JSON.stringify({
                action: 'remove_push_subscription',
                data: { endpoint: epOut }
              })
            }).catch(() => {});
          }
        }
      } catch (_) {}
      return;
    }

    let data = {};
    if (event.data) {
      try {
        data = event.data.json() || {};
      } catch (e) {
        const txt = event.data.text();
        if (txt) data = { title: 'WES | Notificación', body: txt };
      }
    }

    // Si llega una señal VAPID sin cuerpo (RFC 8030/8292), consultar al servidor el aviso discreto pendiente para este dispositivo
    if (!data.title || !data.body) {
      try {
        const sub = await self.registration.pushManager.getSubscription();
        if (sub && sub.endpoint) {
          const resp = await fetch(WES_PUSH_BACKEND_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            redirect: 'follow',
            body: JSON.stringify({
              action: 'pull_pending_push_for_device',
              data: { endpoint: sub.endpoint }
            })
          });
          const resJson = await resp.json();
          if (resJson && resJson.success && resJson.notification) {
            data = resJson.notification;
          } else if (resJson && resJson.inactive) {
            // Suscripción desvinculada (p. ej. cerró sesión): no mostrar aviso de cuenta anterior
            return;
          }
        }
      } catch (pullErr) {
        // Fallback discreto sin datos sensibles si el dispositivo estaba momentáneamente sin respuesta
      }
    }

    // Aviso discreto: nunca expone direcciones completas ni datos privados en la pantalla bloqueada
    const title = data.title || 'WES | Actualización disponible';
    const options = {
      body: data.body || 'Tienes una actualización en tu cuenta WES. Toca para ver los detalles.',
      icon: 'assets/icon-192.png',
      badge: 'assets/icon-192.png',
      tag: data.tag || ('wes-msg-' + Date.now()),
      data: {
        url: data.url || '/#mis-citas',
        messageId: data.messageId || null,
        appointmentId: data.appointmentId || null,
        pushId: data.pushId || null,
        timestamp: Date.now()
      },
      vibrate: [100, 50, 100],
      requireInteraction: false
    };

    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) 
    ? event.notification.data.url 
    : 'index.html?openMessages=true';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      // Si la ventana ya está abierta, enfocarla y navegar
      for (let client of windowClients) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            client.navigate(targetUrl);
          } else {
            client.postMessage({ action: 'open_user_messages', messageId: event.notification.data?.messageId });
          }
          return;
        }
      }
      // Si no hay ventana abierta, abrir una nueva
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
