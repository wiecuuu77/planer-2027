/* Pozwala otworzyć aplikację bez internetu. Strona idzie najpierw z sieci (żeby nowa wersja była od razu),
   pliki aplikacji i biblioteki Firebase z pamięci. Dane i logowanie obsługuje Firebase, nie ten plik. */
const V = 'planer-v4';
const SHELL = ['./', 'index.html', 'fb.js', 'config.js', 'manifest.webmanifest', 'fonts/fonts.css',
  'fonts/inter-latin.woff2', 'fonts/inter-latin-ext.woff2', 'fonts/unbounded-latin.woff2', 'fonts/unbounded-latin-ext.woff2',
  'icons/icon-192.png', 'icons/apple-touch-icon.png', 'prywatnosc.html'];
const SDK = 'https://www.gstatic.com/firebasejs/';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.href.startsWith(SDK)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  if (u.origin !== location.origin) return;
  // Wideo idzie prosto z sieci: odtwarzacz prosi o kawałki pliku (Range), a pamięć podręczna tego nie obsługuje.
  if (u.pathname.endsWith('.mp4')) return;
  // Laboratorium pomysłów (/lab/) to osobna strona z danymi demo: nie trafia do pamięci aplikacji.
  if (u.pathname.includes('/lab/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); }
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m => {
    const net = fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    });
    return m ? (net.catch(() => m), m) : net;
  }));
});
