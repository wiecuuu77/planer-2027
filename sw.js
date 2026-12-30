/* Pozwala otworzyć aplikację bez internetu. Strona i pliki aplikacji idą najpierw z sieci (żeby nowa wersja była od razu,
   bez mieszania starych plików z nową stroną), a z pamięci tylko bez internetu albo gdy sieć nie odpowie w 3 s.
   Czcionki, ikony i biblioteki Firebase idą z pamięci. Dane i logowanie obsługuje Firebase, nie ten plik.
   Każde wdrożenie zmienia V: wtedy otwarta aplikacja dostaje nową wersję i sama się odświeża (blok „sw” w index.html). */
const V = 'planer-v11';
const SHELL = ['./', 'index.html', 'fb.js', 'config.js', 'ext.js', 'manifest.webmanifest', 'fonts/fonts.css',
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
    // słaby zasięg (np. na siłowni): po 3 s otwieram wersję z pamięci, a świeża i tak zapisze się na następny raz
    e.respondWith(new Promise(done => {
      let ok = false;
      const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
        if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); }
        return res;
      });
      const tm = setTimeout(() => caches.match('index.html').then(m => { if (m && !ok) { ok = true; done(m) } }), 3000);
      net.then(res => { clearTimeout(tm); if (!ok) { ok = true; done(res) } })
        .catch(() => { clearTimeout(tm); caches.match('index.html').then(m => { if (!ok) { ok = true; done(m || Response.error()) } }) });
    }));
    return;
  }
  const p = u.pathname;
  if (p.includes('/fonts/') || p.includes('/icons/')) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  // pliki aplikacji: sieć (z rewalidacją, bez 10-minutowej pamięci GitHub Pages), a pamięć jako zapas
  e.respondWith(new Promise(done => {
    let ok = false;
    const fromCache = () => caches.match(r, { ignoreSearch: true });
    const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    });
    const tm = setTimeout(() => fromCache().then(m => { if (m && !ok) { ok = true; done(m) } }), 3000);
    net.then(res => { clearTimeout(tm); if (!ok) { ok = true; done(res) } })
      .catch(() => { clearTimeout(tm); fromCache().then(m => { if (!ok) { ok = true; done(m || Response.error()) } }) });
  }));
});
