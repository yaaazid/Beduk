/* Menyimpan aplikasi supaya tetap terbuka tanpa internet. Naikkan VERSI setiap ada perubahan. */
const VERSI = 'beduk-4';
const INTI = [
  './',
  'css/gaya.css',
  'js/hitung.js',
  'js/langit.js',
  'js/bunyi.js',
  'js/app.js',
  'js/halaman.js',
  'js/ibadah.js',
  'js/tv.js',
  'js/mulai.js',
  'tv/',
  'lib/adhan.js',
  'font/reem.woff2',
  'font/figtree.woff2',
  'font/arab.woff2',
  'audio/subuh.mp3',
  'audio/doha.mp3',
  'img/bintang.svg',
  'img/ikon.svg',
  'data/hijri.json',
  'data/kota.json',
  'data/doa.json',
  'data/asma.json',
  'data/surah.json',
  'data/hadis.json',
  'data/panduan.json',
  'data/halaman.json',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(VERSI)
      .then((c) => c.addAll(INTI.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x.startsWith('beduk-') && x != VERSI).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  const simpan = (r) => {
    if (r.status == 200) {
      const s = r.clone();
      e.waitUntil(caches.open(VERSI).then((c) => c.put(e.request, s)));
    }
    return r;
  };
  if (u.pathname.endsWith('.mp3')) return e.respondWith(suara(e.request));
  // halaman: utamakan yang terbaru; berkas lain: utamakan yang tersimpan
  if (e.request.mode == 'navigate')
    return e.respondWith(
      fetch(e.request)
        .then(simpan)
        .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./', { ignoreSearch: true }))),
    );
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then(simpan)));
});
const suara = async (q) => {
  const c = await caches.match(q.url),
    r = c || (await fetch(q.url));
  if (!c && r.status == 200) (await caches.open(VERSI)).put(q.url, r.clone());
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.get('range') || '');
  if (!m || r.status != 200) return r;
  const b = await r.arrayBuffer(),
    a = +m[1],
    z = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(a, z + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': `bytes ${a}-${z}/${b.byteLength}`,
      'Content-Length': z - a + 1,
      'Accept-Ranges': 'bytes',
    },
  });
};
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))),
  );
});
