/* Perpindahan halaman dan pemasangan awal. */
const DOK = [
    ['waktu', 'Waktu'],
    ['ibadah', 'Ibadah'],
    ['quran', 'Quran'],
    ['kalender', 'Kalender'],
    ['lain', 'Lainnya'],
  ],
  MENU = [
    ['waktu', 'Waktu'],
    ['ibadah', 'Ibadahku'],
    ['quran', 'Quran'],
    ['kalender', 'Kalender'],
    ['kiblat', 'Kiblat'],
    ['panduan', 'Panduan'],
    ['lain', 'Lainnya'],
  ],
  LAIN = [
    [
      'Ibadah harian',
      [
        ['doa', 'Doa dan dzikir'],
        ['tasbih', 'Tasbih'],
        ['puasa', 'Puasa'],
        ['rakaat', 'Penghitung rakaat'],
        ['kiblat', 'Kiblat'],
        ['jadwal', 'Jadwal sebulan'],
      ],
    ],
    [
      'Belajar',
      [
        ['panduan', 'Panduan salat'],
        ['hafalan', 'Hafalan'],
        ['hadis', 'Hadis Arbain'],
        ['rasa', 'Lagi merasa apa?'],
        ['hijaiyah', 'Hijaiyah anak'],
        ['zakat', 'Zakat'],
      ],
    ],
  ],
  DALAM = LAIN.flatMap((g) => g[1].map((x) => x[0]));
let lepas = null,
  titikKetuk = [0.5, 0.9];
addEventListener('pointerdown', (e) => (titikKetuk = [e.clientX / innerWidth, e.clientY / innerHeight]), true);
const buka = async () => {
  const [n, ...p] = (location.hash.slice(1) || 'waktu').split('-'),
    e = $('#hal'),
    h = typeof Hal[n] == 'object' && Hal[n].html ? Hal[n] : null,
    tadi = e.dataset.n;
  const no = (buka.ke = (buka.ke || 0) + 1);
  if (lepas) (lepas(), (lepas = null));
  $$('#menu a,#dok a').forEach((a) =>
    a.toggleAttribute(
      'aria-current',
      a.hash == '#' + n || (a.dataset.lain !== undefined && DALAM.includes(n) && !(a.closest('#menu') ? MENU : DOK).some((x) => x[0] == n)),
    ),
  );
  document.title = h ? `${h.judul} | Beduk` : 'Beduk';
  if (!h) {
    document.documentElement.dataset.tutup = 0;
    if (!e.hidden) {
      const a = e.animate?.([{ opacity: 1 }, { opacity: 0, transform: 'translateY(24px)' }], { duration: tenang() ? 1 : 260, easing: 'ease-in' });
      if (a) await a.finished.catch(() => {});
      if (no != buka.ke) return;
    }
    e.hidden = true;
    e.innerHTML = '';
    delete e.dataset.n;
    Lanjut.lukis();
    return;
  }
  e.innerHTML = `<div class="wadah ${n}"><h1>${h.judul}</h1><div class="isi">${h.html(p)}</div></div>`;
  const baru = e.hidden;
  e.hidden = false;
  e.dataset.n = n;
  e.scrollTop = 0;
  if (baru && !tenang()) {
    const [x, y] = titikKetuk.map((q) => q * 100 + '%');
    // di layar sentuh cukup naik dan muncul: itu dijalankan kartu grafis, jadi tidak pernah tersendat
    e.animate?.(
      matchMedia('(pointer:coarse)').matches
        ? [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }]
        : [{ clipPath: `circle(0% at ${x} ${y})` }, { clipPath: `circle(150% at ${x} ${y})` }],
      { duration: matchMedia('(pointer:coarse)').matches ? 300 : 560, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
      .finished.then(() => no == buka.ke && (document.documentElement.dataset.tutup = 1))
      .catch(() => {});
  } else document.documentElement.dataset.tutup = 1;
  if (!baru && tadi != n)
    $('.wadah', e).animate?.(
      [
        { opacity: 0, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: tenang() ? 1 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  const f = await h.pasang.call(h, $('.isi', e), p);
  if (no != buka.ke) f?.();
  else lepas = f || null;
};
const tenang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
/** Setelah kota atau metode berubah. */
const segarkan = () => {
  Depan.lukis();
  location.hash.length > 1 && location.hash != '#waktu' ? buka() : Lanjut.lukis();
};
(async () => {
  $('#menu').innerHTML = MENU.map(([a, n]) => (a == 'lain' ? `<a href="#" data-lain>${n}</a>` : `<a href="#${a}">${n}</a>`)).join('');
  $('#dok').innerHTML = DOK.map(([a, n]) =>
    a == 'lain' ? `<a href="#" data-lain>${ik(a)}<span>${n}</span></a>` : `<a href="#${a}">${ik(a)}<span>${n}</span></a>`,
  ).join('');
  const lain = (e) => {
    e.preventDefault();
    const d = Dialog.buka(
      `<h2>Lainnya</h2>${LAIN.map(([g, L]) => `<h3>${g}</h3><div class="lain">${L.map(([a, n]) => `<a href="#${a}">${ik(a)}${n}</a>`).join('')}</div>`).join('')}<h3>Alat</h3><div class="lain"><button type="button" data-surau>${ik('waktu')}Mode jam surau</button><button type="button" data-tv>${ik('tv')}Pasang di TV masjid</button><button type="button" data-atur>${ik('bel')}Azan dan jadwal</button></div>`,
      'bawah lebar',
    );
    $$('a', d).forEach((a) => (a.onclick = () => d.close()));
    $('[data-surau]', d).onclick = () => (d.close(), Surau.buka());
    $('[data-tv]', d).onclick = () => Tv.atur();
    $('[data-atur]', d).onclick = () => Dialog.atur();
  };
  $$('[data-lain]').forEach((a) => (a.onclick = lain));
  H.muatHijri(await Data.ambil('hijri'));
  if (Tv.on) (Tv.ringankan(), Tv.terapkan());
  else if (!Langit.mulai($('#langit'))) document.documentElement.classList.add('tanpa-langit');
  Depan.mulai();
  Pandang.susun();
  Depan.lukis();
  Pandang.susun();
  Depan.lukis();
  if (!Tv.on) Kunang.mulai();
  let lb = innerWidth,
    tg = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth == lb && Math.abs(innerHeight - tg) < 120) return; // bilah alamat HP yang naik turun
    ((lb = innerWidth), (tg = innerHeight));
    Pandang.susun();
    Depan.lukis();
  });
  addEventListener(
    'scroll',
    () => (
      (document.documentElement.dataset.gulir = +(scrollY > $('#depan').offsetHeight - 160)),
      (document.documentElement.dataset.geser = +(scrollY > 24)),
      ($('#surau').style.translate = $('#halaman').style.translate = `0 ${(-Math.min(innerHeight, scrollY) * 0.35).toFixed(1)}px`)
    ),
    { passive: true },
  );
  if (matchMedia('(hover:hover)').matches && !tenang()) {
    let gk = null;
    addEventListener('pointermove', (e) => {
      if (document.documentElement.dataset.gulir == '1' || document.documentElement.dataset.tutup == '1') return;
      gk ??
        requestAnimationFrame(() => {
          $('#surau').style.setProperty('--gx', ((gk.clientX / innerWidth - 0.5) * -14).toFixed(1) + 'px');
          $('#surau').style.setProperty('--gy', ((gk.clientY / innerHeight - 0.5) * -6).toFixed(1) + 'px');
          gk = null;
        });
      gk = e;
    });
  }
  let menit = -1;
  Alarm.mulai(daftarAlarm, Azan.dengar, (t) => {
    Depan.detik();
    Surau.detik();
    const m = Math.floor(t / 6e4);
    if (m != menit) {
      if (menit >= 0 && lihat === null) Depan.lukis();
      menit = m;
    }
  });
  addEventListener('hashchange', buka);
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && !$('#dlg').open) !$('#jam').hidden ? Tv.on || Surau.tutup() : location.hash.length > 1 && (location.hash = 'waktu');
  });
  // peramban baru mengizinkan suara setelah layar disentuh
  if (S.alarm) addEventListener('pointerdown', () => (Bunyi.buka(), setTimeout(() => Depan.tombol(), 200)), { once: true });
  await buka();
  document.documentElement.classList.add('siap');
  Tv.mulai();
  if ('serviceWorker' in navigator && location.protocol == 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
