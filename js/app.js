/* Keadaan aplikasi, layar depan, pengaturan, dan layar azan. */
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  aman = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  angka = (n, d = 0) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d }),
  rupiah = (n) => 'Rp' + angka(Math.round(n));
const IK = {
  bagi: 'M12 4v11M8 8l4-4l4 4M5 13v7h14v-7',
  ibadah:
    'M12 3c3 4 5 6 5 9.500a5 5 0 0 1-10 0C7 9 9 7 12 3ZM12 11.500c1.200 1.400 1.700 2.200 1.700 3.200a1.700 1.700 0 0 1-3.400 0c0-1 .5-1.800 1.700-3.200M8 21h8',
  panduan: 'M12 3.500a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.500V14M12 9.500l4 2.500M12 14l-4 6M12 14l4 6',
  puasa: 'M15 4a8.500 8.500 0 1 0 5.500 12A7 7 0 1 1 15 4Z',
  rakaat: 'M4 4h16v16H4ZM9 9l3-1.500V16M9.500 16h5',
  hafalan: 'M12 4a5 5 0 0 0-5 5c-2 .5-3 2-3 4s1.500 4 4 4h1v3h6v-5c3-1 4-3.500 4-6a7 7 0 0 0-7-5ZM10 10h4M10 13h2',
  hadis: 'M5 4h11l3 3v13H5ZM9 9h6M9 12.500h6M9 16h4',
  rasa: 'M12 20c-5-3.500-8-6.500-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 13.500 17 16.500 12 20Z',
  hijaiyah: 'M4 9c0 5 3 7 8 7s8-2 8-7M12 20h.01',
  bintang: 'M12 3l2.600 5.700l6.200.7l-4.600 4.200l1.300 6.100L12 16.600l-5.500 3.100l1.300-6.100L3.200 9.400l6.200-.7Z',
  gembok: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  waktu: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3.500 2',
  kalender: 'M4 6h16v14H4ZM4 10.500h16M8 3v4M16 3v4M8 14.500h.01M12 14.500h.01M16 14.500h.01',
  kiblat: 'M12 2.500l3.200 9.500L12 21.500L8.800 12ZM8.800 12h6.400',
  quran: 'M12 6.500c-2.500-2-5.500-2-9-1.500v13.500c3.500-.5 6.500-.5 9 1.500c2.500-2 5.500-2 9-1.500V5c-3.500-.5-6.500-.5-9 1.500ZM12 6.500V20',
  doa: 'M12 21c-3 0-6-2-6-6V9.500a1.500 1.500 0 0 1 3 0V13M12 21c3 0 6-2 6-6V9.500a1.500 1.500 0 0 0-3 0V13M9 12V5.500a1.500 1.500 0 0 1 3 0V13M15 12V5.500a1.500 1.500 0 0 0-3 0',
  tasbih: 'M12 4a7 7 0 1 0 .01 0M12 18v4M9.500 22h5',
  catatan: 'M5 4h14v17H5ZM9 9.500l1.500 1.500L14 8M9 16h6',
  zakat: 'M4 9h16v11H4ZM4 9l2.500-4h11L20 9M12 12v5M9.500 14.500h5',
  jadwal: 'M4 5h16v15H4ZM4 10h16M4 15h16M10 5v15',
  lain: 'M5 5h5v5H5ZM14 5h5v5h-5ZM5 14h5v5H5ZM14 14h5v5h-5Z',
  bel: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15ZM10 21h4',
  mati: 'M6 16.500V11a6 6 0 0 1 9-5.200M18 11v5.500l1.500 2h-13M10 21h4M4 4l16 16',
  atur: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400',
  titik: 'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21ZM12 7a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5',
  tutup: 'M6 6l12 12M18 6L6 18',
  kiri: 'M15 5l-7 7l7 7',
  kanan: 'M9 5l7 7l-7 7',
  putar: 'M8 5l11 7l-11 7Z',
  jeda: 'M8 5v14M16 5v14',
  tanda: 'M7 4h10v16l-5-4l-5 4Z',
  ulang: 'M5 12a7 7 0 1 0 2.500-5.300M5 4v4.500h4.500',
};
const ik = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IK[n]}"/></svg>`;

/* ---------- simpanan ---------- */
const BAWAAN = {
  kota: { n: 'Jakarta', w: 'Jakarta', la: -6.215, lo: 106.845, tz: 'Asia/Jakarta', neg: 'ID' },
  pilihKota: false,
  metode: 'auto',
  asar: 'syafii',
  koreksi: {},
  geser: 0,
  alarm: false,
  bunyi: { subuh: 'azan', zuhur: 'azan', asar: 'azan', magrib: 'azan', isya: 'azan', imsak: 'mati', duha: 'mati', tahajud: 'mati' },
  awal: 0,
  volume: 0.9,
  muazin: 'doha',
  surau: '',
  iqamah: 10,
  catat: {},
  hutang: 0,
  tasbih: { p: 0, n: 0, hari: 0, total: 0, k: 0 },
  baca: null,
  tanda: [],
  qari: 1,
  arab: 30,
  latin: false,
  zakat: {},
  target: ['lima', 'tilawah', 'pagi', 'petang', 'zikir', 'hadis', 'ortu'],
  ayat: 10,
  khatam: null,
  hafal: {},
  hafalan: null,
  renungan: {},
  sahur: {},
  fidyah: [0, 0],
  huruf: [],
  qunut: true,
};
let S = (() => {
  try {
    const s = JSON.parse(localStorage.getItem('beduk') || '{}');
    return { ...BAWAAN, ...s, bunyi: { ...BAWAAN.bunyi, ...s.bunyi } };
  } catch {
    return structuredClone(BAWAAN);
  }
})();
const simpan = (o) => {
  Object.assign(S, o);
  try {
    localStorage.setItem('beduk', JSON.stringify(S));
  } catch {}
};
const TZ = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'],
  ZONA = { 'Asia/Jakarta': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' };
const H = Hitung;
const aturan = () => ({ metode: S.metode == 'auto' ? H.metodeNegara(S.kota.neg) : S.metode, asar: S.asar, koreksi: S.koreksi });
const jadwal = (h) => H.waktu(h, S.kota, aturan());
const pukul = (t) => H.jam(t, S.kota.tz);
let lihat = null; // jam yang digeser di rel, null berarti sekarang
const kini = () => Date.now() + (window.GESER || 0);
const hariIni = () => H.diZona(kini(), S.kota.tz).hari;
/** Hari hijriah berganti saat magrib. */
const hijriKini = (t = kini()) => {
  const h = H.diZona(t, S.kota.tz).hari;
  return { malam: t >= jadwal(h).magrib, ...H.keHijri(h + (t >= jadwal(h).magrib ? 1 : 0), S.geser) };
};
const tulisH = (h) => (h && h.y ? `${h.d} ${H.BULAN_H[h.m]} ${h.y} H` : '');
const tulisT = (h, w = true) => {
  const t = H.dariHari(h);
  return `${w ? H.HARI[t.w] + ', ' : ''}${t.d} ${H.BULAN[t.m]} ${t.y}`;
};
const berikut = (t) => {
  const h = H.diZona(t, S.kota.tz).hari;
  for (const d of [0, 1]) for (const n of H.WAKTU) if (n != 'terbit' && jadwal(h + d)[n] > t) return { n, t: jadwal(h + d)[n], h: h + d };
};
const sekarangWaktu = (t) => {
  const h = H.diZona(t, S.kota.tz).hari,
    w = jadwal(h);
  let r = 'isya';
  for (const n of H.WAKTU) if (w[n] <= t) r = n;
  return r;
};
const namaWaktu = (n, h) => (n == 'zuhur' && H.dariHari(h).w == 5 ? 'Jumat' : H.NAMA[n]);
const sisa = (ms, detik) => {
  const s = Math.max(0, Math.ceil(ms / 1000)),
    j = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  if (detik) return `${j ? j + ':' : ''}${H.dua(m)}:${H.dua(s % 60)}`;
  return j ? `${j} jam ${m} menit` : m ? `${m} menit` : `${s} detik`;
};
let tKabar;
const kabar = (s) => {
  const e = $('#kabar');
  e.textContent = s;
  e.classList.add('ada');
  clearTimeout(tKabar);
  tKabar = setTimeout(() => e.classList.remove('ada'), 3200);
};
const getar = (p) => navigator.vibrate?.(p);

/* ---------- pemandangan ---------- */
const ADEGAN = ['isya', 'subuh', 'pagi', 'siang', 'sore', 'magrib'];
const Pandang = {
  mode: '',
  bobot: {},
  susun() {
    const w = innerWidth,
      h = $('#depan').offsetHeight || innerHeight,
      tegak = w / h < 0.95,
      el = $('#surau'),
      m = tegak ? 't' : 'l';
    if (this.mode != m) {
      this.mode = m;
      el.innerHTML = ADEGAN.map((n) => `<img alt="" data-n="${n}" decoding="async">`).join('') + '<i class="lampu"></i>';
      this.bobot = {};
    }
    // gambarnya tembus di bagian langit, jadi cukup dipaskan ke lebar dan ditaruh di bawah
    const papan = tegak ? Math.max(0, h - $('#papan').offsetTop) : 0;
    const lb = tegak ? Math.max(w * 1.3, (h - papan) * 0.62) : Math.max(w, h * 1.32),
      tg = tegak ? lb * 1.5 : (lb * 9) / 16;
    const x = tegak ? (w - lb) * 0.53 : (w - lb) * 0.62,
      y = tegak ? h - papan * 0.74 - tg * 0.885 : h - tg + Math.min(tg * 0.05, Math.max(0, tg - h * 0.93));
    this.kotak = { x, y, lb, tg };
    Object.assign(el.style, { width: lb + 'px', height: tg + 'px', transform: `translate3d(${x}px,${y}px,0)` });
    el.style.setProperty('--tutup', Math.max(0, h - y - tg) + 'px');
    const [bx, by, r] = tegak ? [0.312, 0.7, 0.036] : [0.5285, 0.704, 0.026],
      b = $('#tabuh'),
      g = Math.max(30, lb * r * 1.15);
    Object.assign(b.style, { left: x + lb * bx - g + 'px', top: y + tg * by - g + 'px', width: g * 2 + 'px', height: g * 2 + 'px' });
    this.terakhir = null;
  },
  tampil(t) {
    const h = H.diZona(t, S.kota.tz).hari,
      w = jadwal(h),
      m = H.matahari(t, S.kota.la, S.kota.lo),
      pagi = t < (w.terbit + w.magrib) / 2,
      a = m.alt;
    const kunci = Math.round(a * 20) + this.mode + pagi;
    const naik = (x, y) => Math.min(1, Math.max(0, (a - x) / (y - x)));
    // urutan lapisan: isya di dasar, lalu fajar atau senja, pagi atau sore, dan siang di atas
    const b = { isya: 1, [pagi ? 'subuh' : 'magrib']: naik(-15, -5), [pagi ? 'pagi' : 'sore']: naik(-1.5, 7), siang: naik(26, 46) };
    if (kunci != this.terakhir) {
      this.terakhir = kunci;
      for (const i of $$('#surau img')) {
        const n = i.dataset.n,
          v = b[n] || 0,
          atasnya =
            (n == 'isya' && (b.subuh || b.magrib || 0) >= 1) ||
            ((n == 'subuh' || n == 'magrib') && (b.pagi || b.sore || 0) >= 1) ||
            ((n == 'pagi' || n == 'sore') && b.siang >= 1);
        if (v > 0 && !atasnya && !i.src) ((i.src = `img/${n}-${this.mode}.webp`), (i.onload = () => i.classList.add('ada')));
        i.style.opacity = v;
        i.style.visibility = v > 0 && !atasnya ? 'visible' : 'hidden';
      }
      $('#surau .lampu').style.opacity = 1 - naik(-6, 2);
      document.documentElement.dataset.langit = a > 6 ? 'siang' : a > -6 ? 'remang' : 'malam';
    }
    // letak matahari dan bulan di layar: terbit di kiri, terbenam di kanan
    const p = (t - w.terbit) / (w.magrib - w.terbit),
      nx = 0.06 + 0.88 * p,
      k = this.kotak || { y: 0, tg: innerHeight },
      tegak = this.mode == 't',
      alas = 0.36,
      puncak = tegak ? 0.66 : 0.84;
    const busur = (q) => alas + (puncak - alas) * Math.sin(Math.PI * Math.min(1.15, Math.max(-0.15, q)));
    const fase = H.faseBulan(t),
      malam = 864e5 - (w.magrib - w.terbit),
      q = t >= w.magrib ? (t - w.magrib) / malam : (t - w.terbit + malam) / malam;
    const gb = q + (0.5 - fase) * 1.0; // bulan muda condong ke barat saat magrib
    const by = tegak ? 0.64 : 0.8;
    Langit.atur({
      alt: a,
      sore: pagi ? 0 : 1,
      fase,
      S: [nx, busur(p)],
      B:
        q > 0 && q < 1 && gb > -0.05 && gb < 1.05
          ? [tegak ? 0.14 + 0.72 * gb : 0.1 + 0.8 * gb, by * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, gb))))]
          : [0.5, -1],
    });
    Kunang.malam = 1 - naik(-8, -3);
  },
};
/* Kunang-kunang di atas kolam saat malam */
const Kunang = {
  malam: 0,
  mulai() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const c = $('#kunang'),
      x = c.getContext('2d'),
      P = Array.from({ length: 26 }, (_, i) => ({
        a: Math.random() * 9,
        b: Math.random() * 9,
        x: Math.random(),
        y: 0.56 + Math.random() * 0.34,
        k: 0.5 + Math.random(),
        i,
      }));
    let l = 0;
    const ukur = () => ((c.width = innerWidth), (c.height = innerHeight));
    addEventListener('resize', ukur);
    ukur();
    const g = (t) => {
      requestAnimationFrame(g);
      if (t - l < 33 || document.hidden || document.documentElement.dataset.tutup == '1') return;
      l = t;
      x.clearRect(0, 0, c.width, c.height);
      if (this.malam < 0.02) return;
      for (const p of P) {
        const s = t / 1000,
          px = (p.x + 0.05 * Math.sin(s * 0.17 * p.k + p.a) + 0.02 * Math.sin(s * 0.6 + p.b)) * c.width,
          py = (p.y + 0.035 * Math.sin(s * 0.23 * p.k + p.b)) * c.height,
          n = Math.max(0, Math.sin(s * p.k * 0.9 + p.a * 3)) ** 2 * this.malam;
        if (n < 0.03) continue;
        const r = 9 * p.k,
          q = x.createRadialGradient(px, py, 0, px, py, r);
        q.addColorStop(0, `rgba(240,255,170,${n})`);
        q.addColorStop(0.18, `rgba(210,240,110,${n * 0.55})`);
        q.addColorStop(1, 'rgba(180,220,80,0)');
        x.fillStyle = q;
        x.fillRect(px - r, py - r, r * 2, r * 2);
      }
    };
    requestAnimationFrame(g);
  },
};

/* ---------- layar depan ---------- */
const PILIHAN = { azan: 'Azan', beduk: 'Beduk', lonceng: 'Ketukan', mati: 'Mati' };
const Depan = {
  lukis() {
    const t = lihat ?? kini(),
      h = H.diZona(t, S.kota.tz).hari,
      w = jadwal(h),
      nx = berikut(kini()),
      hj = hijriKini(t);
    $('#kota').innerHTML = ik('titik') + `<span>${aman(S.kota.n)}</span>`;
    $('#tgl').innerHTML =
      `<b>${H.HARI[H.dariHari(h).w]} ${H.pasaran(h)}, ${tulisT(h, false)}</b><span>${hj.malam ? 'Malam ' : ''}${tulisH(hj)}</span>`;
    $('#nama').innerHTML = `${namaWaktu(nx.n, nx.h)} <span>${pukul(nx.t)}</span>`;
    $('#lima').innerHTML = H.WAKTU.map((n) => {
      const on = S.bunyi[n] && S.bunyi[n] != 'mati';
      return `<li class="${n == nx.n && (nx.h == h || lihat === null) ? 'kini' : ''}"><span>${namaWaktu(n, h)}</span><b>${pukul(w[n])}</b>${n == 'terbit' ? '' : `<button type="button" data-bel="${n}" aria-pressed="${!!on}" aria-label="Suara ${H.NAMA[n]}: ${PILIHAN[S.bunyi[n]]}">${ik(on ? 'bel' : 'mati')}</button>`}</li>`;
    }).join('');
    this.tombol();
    // jam terang di rel
    const m0 = this.menit(w.terbit),
      m1 = this.menit(w.magrib);
    $('#terang').style.cssText = `left:${(m0 / 14.4).toFixed(2)}%;width:${((m1 - m0) / 14.4).toFixed(2)}%`;
    this.gagang(t);
    this.detik();
    Pandang.tampil(t);
    Pelita.lukis();
    this.larang();
  },
  /** Waktu yang tidak dianjurkan untuk salat sunah. */
  larang() {
    const t = kini(),
      h = hariIni(),
      w = jadwal(h),
      e = $('#larang'),
      x =
        t >= w.terbit && t < w.terbit + 96e4
          ? w.terbit + 96e4
          : t >= w.zuhur - 9e5 && t < w.zuhur && H.dariHari(h).w != 5
            ? w.zuhur
            : t >= w.magrib - 9e5 && t < w.magrib
              ? w.magrib
              : 0;
    e.hidden = !x;
    if (x) e.textContent = `Tahan dulu salat sunahnya sampai ${pukul(x)}`;
  },
  tombol() {
    $('#alarm').innerHTML =
      S.alarm && Bunyi.siap() ? ik('bel') + 'Alarm menyala' : ik('bel') + (S.alarm ? 'Sambungkan alarm' : 'Nyalakan alarm azan');
    $('#alarm').classList.toggle('hidup', S.alarm && Bunyi.siap());
  },
  menit(t) {
    const z = H.diZona(t, S.kota.tz);
    return z.j * 60 + z.n + z.s / 60;
  },
  gagang(t) {
    const m = this.menit(t),
      r = $('#rel');
    $('#gagang').style.left = m / 14.4 + '%';
    $('#gagang').dataset.jam = pukul(t);
    r.setAttribute('aria-valuenow', Math.round(m));
    r.setAttribute('aria-valuetext', pukul(t));
    $('#kini').hidden = lihat === null;
  },
  detik() {
    const n = berikut(kini());
    $('#mundur').innerHTML = `<b>${sisa(n.t - kini(), true)}</b> lagi di ${aman(S.kota.n)}`;
  },
  geserKe(m) {
    const t = kini(),
      z = this.menit(t);
    lihat = t + (Math.min(1439, Math.max(0, m)) - z) * 6e4;
    this.lukis();
  },
  mulai() {
    const r = $('#rel'),
      dari = (e) => {
        const k = r.getBoundingClientRect();
        this.geserKe(((e.clientX - k.left) / k.width) * 1440);
      };
    r.onpointerdown = (e) => {
      r.setPointerCapture(e.pointerId);
      r.onpointermove = dari;
      dari(e);
    };
    r.onpointerup = r.onpointercancel = () => (r.onpointermove = null);
    r.onkeydown = (e) => {
      const d = { ArrowLeft: -15, ArrowRight: 15, ArrowDown: -60, ArrowUp: 60 }[e.key];
      if (d) (e.preventDefault(), this.geserKe(this.menit(lihat ?? kini()) + d));
      if (e.key == 'Escape') this.pulang();
    };
    $('#kini').onclick = () => this.pulang();
    $('#lima').onclick = (e) => {
      const b = e.target.closest('[data-bel]');
      if (b) return Dialog.suara(b.dataset.bel);
      const i = [...$('#lima').children].indexOf(e.target.closest('li'));
      if (i >= 0) this.geserKe(this.menit(jadwal(hariIni())[H.WAKTU[i]]) + 1);
    };
    $('#alarm').onclick = () => (S.alarm && Bunyi.siap() ? Dialog.atur() : nyalakanAlarm());
    $('#jamsurau').onclick = () => Surau.buka();
    $('#kota').onclick = () => Dialog.kota();
    $('#atur').innerHTML = ik('atur');
    $('#atur').onclick = () => Dialog.atur();
    let pola = [];
    $('#tabuh').onclick = (e) => {
      Bunyi.beduk(0, 1);
      getar(40);
      const b = e.currentTarget;
      b.classList.remove('kena');
      void b.offsetWidth;
      b.classList.add('kena');
      $('#surau').animate?.([{ filter: 'brightness(1.12)' }, { filter: 'none' }], 260);
      pola = [...pola.filter((x) => Date.now() - x < 4000), Date.now()];
      if (pola.length == 5) kabar('Lima tabuhan. Sudah seperti marbut.');
    };
  },
  pulang() {
    lihat = null;
    this.lukis();
  },
};
const nyalakanAlarm = async (diam) => {
  Bunyi.buka();
  Bunyi.kentung(0, 0.6);
  Bunyi.kentung(0.2, 0.8);
  const z = await Alarm.izin();
  simpan({ alarm: true });
  Depan.lukis();
  if (z == 'granted') kabar('Alarm menyala selama Beduk terbuka');
  else kabar('Alarm menyala, tapi notifikasi tidak diizinkan. Biarkan halamannya terbuka.');
  if (!S.pilihKota && diam !== true) Dialog.kota();
};
/** Semua alarm dari kemarin sampai besok. */
const daftarAlarm = (t) => {
  if (!S.alarm) return [];
  const h = H.diZona(t, S.kota.tz).hari,
    r = [];
  for (const d of [0, 1]) {
    const w = { ...jadwal(h + d), tahajud: H.sepertiga(h + d, S.kota, aturan()) };
    for (const n in S.bunyi) {
      if (S.bunyi[n] == 'mati') continue;
      r.push({ id: n, n, t: w[n], h: h + d, suara: S.bunyi[n] });
      if (S.awal && H.WAKTU.includes(n)) r.push({ id: 'awal' + n, n, awal: true, t: w[n] - S.awal * 6e4, h: h + d });
    }
    if (S.sahur[h + d]) r.push({ id: 'sahur', n: 'sahur', t: w.imsak - 18e5, h: h + d, suara: 'beduk' });
  }
  return r;
};

/* ---------- layar azan ---------- */
const LAFAZ = [
  ['اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', 'Allah Mahabesar', 2],
  ['أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ', 'Aku bersaksi tiada tuhan selain Allah', 2],
  ['أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', 'Aku bersaksi Muhammad utusan Allah', 2],
  ['حَيَّ عَلَى الصَّلَاةِ', 'Marilah menunaikan salat', 2],
  ['حَيَّ عَلَى الْفَلَاحِ', 'Marilah menuju kemenangan', 2],
  ['الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ', 'Salat lebih baik daripada tidur', 2, 'subuh'],
  ['اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', 'Allah Mahabesar', 1],
  ['لَا إِلَٰهَ إِلَّا اللَّهُ', 'Tiada tuhan selain Allah', 1],
];
const Azan = {
  async buka(x) {
    const e = $('#azan'),
      nm = namaWaktu(x.n, x.h),
      salat = H.WAKTU.includes(x.n),
      pesan = {
        imsak: 'Sebentar lagi masuk Subuh',
        duha: 'Waktu Duha sudah masuk',
        tahajud: 'Sepertiga malam terakhir',
        sahur: 'Waktunya sahur. Imsak 30 menit lagi.',
      }[x.n];
    Alarm.beri(salat ? `Waktu ${nm}` : nm, pesan || `Sudah masuk waktu ${nm} di ${S.kota.n}, ${pukul(x.t)}`);
    e.innerHTML = `<div class="gapura"><p>${aman(S.kota.n)}, ${pukul(x.t)}</p><h2>${salat ? 'Waktunya ' + nm : nm}</h2>${
      salat
        ? `<ol>${LAFAZ.filter((l) => !l[3] || l[3] == x.n)
            .map((l) => `<li><span lang="ar" dir="rtl">${l[0]}</span><small>${l[1]}${l[2] > 1 ? ', dua kali' : ''}</small></li>`)
            .join('')}</ol>`
        : `<p class="pesan">${pesan}</p>`
    }<div class="aksi"><button class="tbl isi" data-stop type="button">Matikan suara</button>${salat ? '<button class="tbl" data-catat type="button">Sudah salat</button>' : ''}</div></div>`;
    e.hidden = false;
    getar([400, 200, 400, 200, 800]);
    const tutup = () => (Bunyi.stop(), (e.hidden = true), clearInterval(i), Depan.lukis());
    const l = $$('li', e);
    let k = 0;
    const tuju = (n) => l.forEach((q, j) => q.classList.toggle('kini', j == n));
    const i = x.suara == 'azan' ? 0 : setInterval(() => tuju(Math.min(++k, l.length - 1)), 4200);
    // tiap baris dibaca satu atau dua kali
    const kata = (n) => {
      let s = 0;
      const b = LAFAZ.filter((q) => !q[3] || q[3] == x.n).findIndex((q) => (s += q[2]) >= Math.max(1, n));
      if (b >= 0) tuju(b);
    };
    l[0]?.classList.add('kini');
    $('[data-stop]', e).onclick = tutup;
    $('[data-stop]', e).focus();
    if (salat) $('[data-catat]', e).onclick = () => (Catat.set(x.h, x.n, 1), tutup(), kabar(`${nm} dicatat`));
    await Bunyi.bunyikan(x.suara, { volume: S.volume, subuh: x.n == 'subuh', muazin: S.muazin, kata });
    const b = $('[data-stop]', e);
    if (b) b.textContent = 'Tutup';
  },
  dengar(x) {
    if (x.awal) {
      const nm = namaWaktu(x.n, x.h);
      Bunyi.bunyikan('lonceng', { volume: S.volume });
      Alarm.beri(`${S.awal} menit lagi ${nm}`, `${nm} pukul ${pukul(x.t + S.awal * 6e4)} di ${S.kota.n}`);
      return kabar(`${S.awal} menit lagi masuk ${nm}`);
    }
    Azan.buka(x);
  },
};

/* ---------- mode jam surau: layar besar untuk dinding ---------- */
const Surau = {
  on: false,
  async buka() {
    Bunyi.buka();
    this.on = true;
    Depan.pulang();
    const e = $('#jam');
    e.hidden = false;
    e.innerHTML = `<div class="jm-atas"><h2 contenteditable="plaintext-only" spellcheck="false" aria-label="Nama surau, bisa diubah">${aman(S.surau || 'Surau ' + S.kota.n)}</h2><p></p></div><div class="jm-angka"></div><p class="jm-pesan"></p><ol></ol><button class="tbl" type="button">Keluar</button>`;
    $('h2', e).onblur = (v) => simpan({ surau: v.target.textContent.trim().slice(0, 60) });
    $('h2', e).onkeydown = (v) => v.key == 'Enter' && (v.preventDefault(), v.target.blur());
    $('button', e).onclick = () => this.tutup();
    this.detik();
    document.documentElement.requestFullscreen?.().catch(() => {});
    if (!(await Alarm.nyala(true))) kabar('Layar bisa mati sendiri di perangkat ini. Matikan kunci otomatisnya.');
    if (!S.alarm) nyalakanAlarm(true);
  },
  tutup() {
    this.on = false;
    $('#jam').hidden = true;
    Alarm.nyala(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  },
  detik() {
    if (!this.on) return;
    const e = $('#jam'),
      t = kini(),
      z = H.diZona(t, S.kota.tz),
      w = jadwal(z.hari),
      n = berikut(t),
      sk = sekarangWaktu(t);
    $('.jm-angka', e).innerHTML = `${H.dua(z.j)}<i>.</i>${H.dua(z.n)}<small>${H.dua(z.s)}</small>`;
    $('.jm-atas p', e).textContent = `${tulisT(z.hari)}  /  ${tulisH(hijriKini(t))}`;
    const lalu = sk != 'terbit' ? t - w[sk] : 1e9,
      iq = S.iqamah * 6e4 - lalu;
    $('.jm-pesan', e).innerHTML =
      lalu >= 0 && iq > 0
        ? `Iqamah ${namaWaktu(sk, z.hari)} <b>${sisa(iq, true)}</b> lagi`
        : `${namaWaktu(n.n, n.h)} <b>${sisa(n.t - t, true)}</b> lagi`;
    $('ol', e).innerHTML = H.WAKTU.map(
      (q) => `<li class="${q == n.n && n.h == z.hari ? 'kini' : ''}"><span>${namaWaktu(q, z.hari)}</span><b>${pukul(w[q])}</b></li>`,
    ).join('');
  },
};

/* ---------- dialog ---------- */
const Dialog = {
  buka(html, kelas = '') {
    const d = $('#dlg');
    d.className = kelas;
    d.innerHTML = `<button class="silang" type="button" aria-label="Tutup">${ik('tutup')}</button>${html}`;
    $('.silang', d).onclick = () => d.close();
    d.onclick = (e) => e.target == d && d.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    return d;
  },
  async kota() {
    const d = this.buka(
      `<h2>Pilih kota</h2><button class="tbl isi penuh" type="button" data-gps>${ik('titik')}Pakai lokasiku</button><input type="search" placeholder="Cari kota atau kabupaten" aria-label="Cari kota" autocomplete="off"><ul class="daftar"></ul><p class="kecil">Lokasi hanya dipakai di perangkat ini, tidak dikirim ke mana pun.</p>`,
      'kota',
    );
    const K = await Data.kota(),
      u = $('ul', d),
      i = $('input', d);
    const semua = [
      ...K.id.map((x) => ({ n: x[0], w: x[1] || 'Indonesia', la: x[2], lo: x[3], tz: TZ[x[4]], neg: 'ID' })),
      ...K.dunia.map((x) => ({ n: x[0], w: x[1], la: x[2], lo: x[3], tz: x[4], neg: x[5] })),
    ];
    const pilih = (k) => (simpan({ kota: k, pilihKota: true }), d.close(), (lihat = null), segarkan(), kabar(`Jadwal untuk ${k.n}`));
    const lukis = () => {
      const q = i.value.trim().toLowerCase(),
        r = (
          q
            ? semua
                .filter((x) => x.n.toLowerCase().includes(q) || x.w.toLowerCase().startsWith(q))
                .sort((a, b) => b.n.toLowerCase().startsWith(q) - a.n.toLowerCase().startsWith(q))
            : semua
        ).slice(0, 40);
      u.innerHTML =
        r.map((x) => `<li><button type="button"><b>${aman(x.n)}</b><span>${aman(x.w)}</span></button></li>`).join('') ||
        '<li class="kosong">Tidak ketemu. Coba nama kabupatennya, atau pakai lokasimu.</li>';
      $$('button', u).forEach((b, k) => (b.onclick = () => pilih(r[k])));
    };
    i.oninput = lukis;
    lukis();
    $('[data-gps]', d).onclick = (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      const gagal = () => ((b.disabled = false), kabar('Lokasi tidak bisa dibaca. Pilih kotanya dari daftar.'));
      if (!navigator.geolocation) return gagal();
      navigator.geolocation.getCurrentPosition(
        (p) => {
          const { latitude: la, longitude: lo } = p.coords,
            dk = semua.map((x) => [Math.hypot(x.la - la, (x.lo - lo) * Math.cos(la * H.RAD)), x]).sort((a, c) => a[0] - c[0])[0];
          pilih({
            n: dk[0] < 0.6 ? dk[1].n : 'Lokasiku',
            w: dk[1].w,
            la,
            lo,
            tz: dk[0] < 1.5 ? dk[1].tz : Intl.DateTimeFormat().resolvedOptions().timeZone,
            neg: dk[1].neg,
          });
        },
        gagal,
        { timeout: 12000, maximumAge: 6e5 },
      );
    };
  },
  suara(n) {
    const d = this.buka(
      `<h2>Suara ${H.NAMA[n]}</h2><div class="pilih tegak">${Object.entries(PILIHAN)
        .map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${S.bunyi[n] == k}">${v}</button>`)
        .join('')}</div><button class="tbl penuh" type="button" data-coba>Coba suaranya</button>`,
      'sempit',
    );
    $$('[data-v]', d).forEach(
      (b) =>
        (b.onclick = () => {
          simpan({ bunyi: { ...S.bunyi, [n]: b.dataset.v } });
          Depan.lukis();
          this.suara(n);
        }),
    );
    $('[data-coba]', d).onclick = () => this.coba($('[data-coba]', d), S.bunyi[n], n == 'subuh');
    d.onclose = () => Bunyi.stop();
  },
  async coba(b, v, subuh) {
    if (b.dataset.main) return (Bunyi.stop(), delete b.dataset.main, (b.textContent = 'Coba suaranya'));
    if (v == 'mati') return kabar('Suaranya mati untuk waktu ini');
    b.dataset.main = 1;
    b.textContent = 'Hentikan';
    await Bunyi.bunyikan(v, { volume: S.volume, subuh, muazin: S.muazin });
    if (b.dataset.main) (delete b.dataset.main, (b.textContent = 'Coba suaranya'));
  },
  async atur() {
    const milik = await Bunyi.ambil('azan'),
      A = Object.keys(S.bunyi),
      M = aturan().metode;
    const d = this.buka(
      `<h2>Azan dan jadwal</h2>
      <section><h3>Suara tiap waktu</h3><div class="suara">${A.map(
        (n) =>
          `<label><span>${H.NAMA[n]}</span><select data-b="${n}">${Object.entries(PILIHAN)
            .map(([k, v]) => `<option value="${k}" ${S.bunyi[n] == k ? 'selected' : ''}>${v}</option>`)
            .join('')}</select></label>`,
      ).join('')}</div>
      <label class="baris"><span>Ingatkan lebih awal</span><select data-k="awal">${[0, 5, 10, 15, 30].map((v) => `<option value="${v}" ${S.awal == v ? 'selected' : ''}>${v ? v + ' menit' : 'Tidak'}</option>`).join('')}</select></label>
      <label class="baris"><span>Suara azan</span><select data-k="muazin">${Object.entries({
        doha: 'Muazin di Doha',
        klcc: 'Masjid KLCC, Kuala Lumpur',
      })
        .map(([k, v]) => `<option value="${k}" ${S.muazin == k ? 'selected' : ''}>${v}</option>`)
        .join('')}</select></label>
      <label class="baris"><span>Volume</span><input type="range" min="0.1" max="1" step="0.05" value="${S.volume}" data-k="volume"></label>
      <div class="aksi"><button class="tbl" type="button" data-coba>Coba suaranya</button><label class="tbl">${milik ? 'Ganti rekaman azan' : 'Pakai rekaman azan sendiri'}<input type="file" accept="audio/*" hidden></label>${milik ? '<button class="tbl" type="button" data-hapus>Hapus rekaman</button>' : ''}</div></section>
      <section><h3>Biar tetap bunyi saat HP terkunci</h3><p>Peramban hanya bisa membunyikan azan selama Beduk terbuka. Supaya aman, masukkan jadwalnya ke kalender HP: pengingatnya tetap muncul walau layar terkunci.</p><button class="tbl isi" type="button" data-ics>Simpan 60 hari ke kalender</button></section>
      <section><h3>Cara menghitung</h3>
      <label class="baris"><span>Metode</span><select data-k="metode"><option value="auto" ${S.metode == 'auto' ? 'selected' : ''}>Otomatis (${H.METODE[H.metodeNegara(S.kota.neg)].n})</option>${Object.entries(
        H.METODE,
      )
        .map(([k, v]) => `<option value="${k}" ${S.metode == k ? 'selected' : ''}>${v.n}</option>`)
        .join('')}</select></label>
      <label class="baris"><span>Waktu Asar</span><select data-k="asar"><option value="syafii">Syafii, Maliki, Hambali</option><option value="hanafi" ${S.asar == 'hanafi' ? 'selected' : ''}>Hanafi</option></select></label>
      <label class="baris"><span>Koreksi hijriah</span><select data-k="geser">${[-1, 0, 1].map((v) => `<option value="${v}" ${S.geser == v ? 'selected' : ''}>${v ? (v > 0 ? 'Maju' : 'Mundur') + ' 1 hari' : 'Ikut Kemenag'}</option>`).join('')}</select></label>
      <label class="baris"><span>Jeda iqamah</span><select data-k="iqamah">${[5, 7, 10, 12, 15, 20].map((v) => `<option ${S.iqamah == v ? 'selected' : ''} value="${v}">${v} menit</option>`).join('')}</select></label>
      <div class="koreksi">${['subuh', 'zuhur', 'asar', 'magrib', 'isya'].map((n) => `<label><span>${H.NAMA[n]}</span><input type="number" min="-30" max="30" value="${S.koreksi[n] || 0}" data-kor="${n}"></label>`).join('')}</div>
      <p class="kecil">Koreksi dalam menit, untuk menyamakan dengan jadwal masjid terdekat. Subuh ${H.METODE[M].f}°, ihtiyat ${H.METODE[M].tambah} menit.</p></section>`,
      'lebar',
    );
    $$('[data-b]', d).forEach((s) => (s.onchange = () => (simpan({ bunyi: { ...S.bunyi, [s.dataset.b]: s.value } }), Depan.lukis())));
    $$('[data-k]', d).forEach(
      (s) => (s.onchange = () => (simpan({ [s.dataset.k]: ['metode', 'asar', 'muazin'].includes(s.dataset.k) ? s.value : +s.value }), segarkan())),
    );
    $$('[data-kor]', d).forEach(
      (s) => (s.onchange = () => (simpan({ koreksi: { ...S.koreksi, [s.dataset.kor]: Math.max(-30, Math.min(30, +s.value || 0)) } }), segarkan())),
    );
    $('[data-coba]', d).onclick = (e) => this.coba(e.currentTarget, 'azan');
    $('[data-ics]', d).onclick = () => Ics.simpan(60);
    $('input[type=file]', d).onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (!f.type.startsWith('audio/') || f.size > 3e7) return kabar('Pilih berkas suara di bawah 30 MB');
      await Bunyi.taruh('azan', f).then(
        () => kabar('Rekaman azan tersimpan di perangkat ini'),
        () => kabar('Rekamannya tidak bisa disimpan'),
      );
      this.atur();
    };
    if (milik) $('[data-hapus]', d).onclick = async () => (await Bunyi.taruh('azan', null), kabar('Rekaman dihapus'), this.atur());
    d.onclose = () => Bunyi.stop();
  },
};
/* Berkas kalender dengan pengingat, supaya tetap berbunyi saat perangkat terkunci */
const Ics = {
  isi(n) {
    const h = hariIni(),
      u = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''),
      r = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Beduk//ID', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:Jadwal salat ${S.kota.n}`];
    for (let d = 0; d < n; d++)
      for (const k of H.WAKTU) {
        if (k == 'terbit' || S.bunyi[k] == 'mati') continue;
        const t = jadwal(h + d)[k],
          j = namaWaktu(k, h + d);
        if (t < kini()) continue;
        r.push(
          'BEGIN:VEVENT',
          `UID:beduk-${h + d}-${k}@beduk`,
          `DTSTAMP:${u(kini())}`,
          `DTSTART:${u(t)}`,
          `DTEND:${u(t + 9e5)}`,
          `SUMMARY:${j} ${pukul(t)}`,
          `LOCATION:${S.kota.n.replace(/[,;\\]/g, ' ')}`,
          'TRANSP:TRANSPARENT',
        );
        for (const m of S.awal ? [0, S.awal] : [0])
          r.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${m ? m + ' menit lagi ' : 'Waktunya '}${j}`, `TRIGGER:-PT${m}M`, 'END:VALARM');
        r.push('END:VEVENT');
      }
    return [...r, 'END:VCALENDAR', ''].join('\r\n');
  },
  simpan(n) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([this.isi(n)], { type: 'text/calendar' }));
    a.download = 'jadwal-salat.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    kabar('Buka berkas yang terunduh untuk memasukkannya ke kalender');
  },
};
const Data = {
  c: {},
  ambil(p) {
    return (this.c[p] ||= fetch('data/' + p + '.json')
      .then((r) => {
        if (!r.ok) throw Error(p);
        return r.json();
      })
      .catch((e) => {
        delete this.c[p];
        throw e;
      }));
  },
  kota() {
    return this.ambil('kota');
  },
};
