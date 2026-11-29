// Netra Vaani service worker: once the app has opened online, it keeps working offline.
const CACHE = 'netra-vaani-v1'
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/favicon.svg', '/logos/kvs.png', '/logos/vvm.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const isModel = url.hostname === 'storage.googleapis.com'
  if (url.origin !== self.location.origin && !isModel) return

  // Page navigations: network first, fall back to cached app shell
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put('/index.html', copy))
        return res
      }).catch(() => caches.match('/index.html')),
    )
    return
  }

  // Everything else (JS, CSS, fonts, wasm, model): cache first
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(req, copy))
      }
      return res
    })),
  )
})
