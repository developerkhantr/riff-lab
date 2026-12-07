const CACHE_NAME = "riff-lab-v2";
const ASSETS = [
  "/riff-lab/",
  "/riff-lab/index.html",
  "/riff-lab/manifest.json",
  "/riff-lab/icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  // Google Sheets API ve POST isteklerini önbellekleme, her zaman canlı çek
  if (
    event.request.method !== "GET" ||
    url.includes("script.google.com") ||
    url.includes("googleusercontent.com")
  ) {
    return;
  }

  // Önce internetten en güncel sürümü al; bağlantı yoksa önbellekten aç
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
