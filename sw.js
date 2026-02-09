// Cache Name: バージョン更新時はここを変えて強制更新させる
const CACHE_NAME = 'kaix-v6.3-hybrid-search';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  // './icon-192.png', 
  // './icon-512.png'
];

// インストール処理
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(err => {
          console.log('Cache missing files (non-fatal):', err);
      });
    })
  );
});

// アクティベート処理 (古いキャッシュの削除)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// フェッチ処理
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((response) => {
        let clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, clone);
        });
        return response;
      })
      .catch(() => {
        return caches.match(e.request);
      })
  );
});
