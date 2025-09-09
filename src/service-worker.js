// public/service-worker.js

const CACHE_NAME = "horas-extras-v1.0.0";
const STATIC_CACHE = `${CACHE_NAME}-static`;
const DYNAMIC_CACHE = `${CACHE_NAME}-dynamic`;

// Arquivos para cache estático (sempre cachear)
const STATIC_FILES = [
  "/",
  "/static/js/bundle.js",
  "/static/css/main.css",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

// URLs para cache dinâmico (cachear conforme necessário)
const CACHE_DYNAMIC_LIMIT = 50;

// Instalação do Service Worker
self.addEventListener("install", (event) => {
  console.log("[SW] Instalando Service Worker...");

  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => {
        console.log("[SW] Cacheando arquivos estáticos...");
        return cache.addAll(STATIC_FILES);
      })
      .catch((error) => {
        console.error("[SW] Erro ao cachear arquivos estáticos:", error);
      })
  );

  // Força ativação imediata
  self.skipWaiting();
});

// Ativação do Service Worker
self.addEventListener("activate", (event) => {
  console.log("[SW] Ativando Service Worker...");

  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log("[SW] Removendo cache antigo:", cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log("[SW] Service Worker ativado com sucesso!");
        return self.clients.claim();
      })
  );
});

// Interceptação de requisições (estratégia Cache First)
self.addEventListener("fetch", (event) => {
  // Ignora requisições que não são GET ou não são HTTP/HTTPS
  if (event.request.method !== "GET" || !event.request.url.startsWith("http")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Se encontrou no cache, retorna
      if (cachedResponse) {
        console.log("[SW] Servindo do cache:", event.request.url);
        return cachedResponse;
      }

      // Se não está no cache, busca na rede
      console.log("[SW] Buscando na rede:", event.request.url);
      return fetch(event.request)
        .then((networkResponse) => {
          // Se a resposta da rede é válida, cacheia dinamicamente
          if (networkResponse.status === 200) {
            const responseClone = networkResponse.clone();

            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(event.request, responseClone);
              limitCacheSize(DYNAMIC_CACHE, CACHE_DYNAMIC_LIMIT);
            });
          }

          return networkResponse;
        })
        .catch((error) => {
          console.log("[SW] Erro na rede:", error);

          // Fallback para páginas HTML
          if (event.request.destination === "document") {
            return caches.match("/");
          }

          // Para outros recursos, retorna erro
          throw error;
        });
    })
  );
});

// Função para limitar o tamanho do cache dinâmico
function limitCacheSize(cacheName, maxItems) {
  caches
    .open(cacheName)
    .then((cache) => {
      return cache.keys();
    })
    .then((keys) => {
      if (keys.length > maxItems) {
        cache.delete(keys[0]).then(() => {
          limitCacheSize(cacheName, maxItems);
        });
      }
    });
}

// Listener para mensagens do cliente (para updates)
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Sincronização em background (opcional)
self.addEventListener("sync", (event) => {
  console.log("[SW] Background sync:", event.tag);

  if (event.tag === "background-sync") {
    event.waitUntil(
      // Aqui você pode implementar sincronização de dados
      Promise.resolve()
    );
  }
});
