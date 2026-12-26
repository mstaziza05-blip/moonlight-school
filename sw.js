// অ্যাপ ও লাইব্রেরি ডিভাইসে রাখে; স্কুলের ডেটার অনুরোধে হাত দেয় না
const CACHE = 'mlis-v1';
const FILES = ['./', 'index.html',
  'https://unpkg.com/html5-qrcode',
  'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c =>
  Promise.all(FILES.map(u => fetch(u, u.startsWith('http') ? { mode: 'no-cors' } : {}).then(r => c.put(u, r))))
).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));

self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || url.includes('script.google')) return;
  const save = r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; };
  if (url.startsWith(self.location.origin)) {
    // নেট থাকলে নতুন ফাইল, না থাকলে জমা রাখা ফাইল
    e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(save)));
  }
});
