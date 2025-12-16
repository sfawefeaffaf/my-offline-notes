const CACHE_NAME = 'my-offline-site-v1';

// 这里只保留具体的文件名，不含 './'
const urlsToCache = [
  './index.html',
  './style.css',
  './logo.png'
];

// 1. 安装事件：进货（缓存文件）
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(urlsToCache);
      })
  );
});

// 2. 拦截事件：发货（离线访问）
self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // 如果在缓存里找到了，就直接返回缓存里的东西
        if (response) {
          return response;
        }
        // 如果没找到，就去网上下载
        return fetch(event.request);
      })
  );
});