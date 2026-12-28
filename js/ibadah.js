/* Fitur pendamping ibadah: target harian dan pelita, khatam, hafalan, panduan salat, puasa, hadis, dan kartu ayat. */
const kini0 = () => hariIni();
const TARGET = {
  lima: { n: 'Salat lima waktu', u: 'waktu', v: (h) => Catat.jumlah(h), m: () => 5, ke: 'catatan', salat: 1 },
  tilawah: {
    n: 'Baca Quran',
    u: 'ayat',
    v: (h) => (Catat.hari(h).tilawah ? S.ayat : Catat.hari(h).ayat || 0),
    m: () => S.ayat,
    ke: 'quran',
    cek: 'tilawah',
  },
  pagi: { n: 'Dzikir pagi', cek: 'pagi', ke: 'doa' },
  petang: { n: 'Dzikir petang', cek: 'petang', ke: 'doa' },
  zikir: { n: 'Zikir dengan tasbih', u: 'kali', v: (h) => Catat.hari(h).zikir || 0, m: () => 100, ke: 'tasbih' },
  hadis: { n: 'Baca satu hadis', cek: 'hadis', ke: 'hadis' },
  duha: { n: 'Salat Duha', cek: 'duha', salat: 1 },
  rawatib: { n: 'Salat rawatib', cek: 'rawatib', salat: 1 },
  tahajud: { n: 'Salat Tahajud', cek: 'tahajud', salat: 1 },
  sedekah: { n: 'Sedekah', cek: 'sedekah' },
  ortu: { n: 'Mendoakan orang tua', cek: 'ortu' },
  tolong: { n: 'Membantu orang lain', cek: 'tolong' },
  puasa: { n: 'Puasa', cek: 'puasa', salat: 1 },
  hafalan: { n: 'Mengulang hafalan', cek: 'hafalan', ke: 'hafalan' },
};
const Pelita = {
  /** Target hari h: dilewati saat uzur kalau berkaitan dengan salat atau puasa. */
  daftar(h = kini0()) {
    const u = Catat.hari(h).uzur;
    return S.target
      .filter((k) => TARGET[k] && !(u && TARGET[k].salat))
      .map((k) => {
        const t = TARGET[k],
          m = t.m ? t.m() : 1,
          v = t.v ? t.v(h) : Catat.hari(h)[t.cek] ? 1 : 0;
        return { k, ...t, m, v, beres: v >= m };
      });
  },
  lukis() {
    const w = $('#halaman'),
      q = Pandang.kotak;
    if (!q) return;
    Object.assign(w.style, { width: q.lb + 'px', height: q.tg * 0.1 + 'px', left: q.x + 'px', top: q.y + q.tg * 0.7 + 'px' });
    let e = $('.pelita', w);
    if (!e) (w.insertAdjacentHTML('beforeend', '<div class="pelita"></div>'), (e = $('.pelita', w)));
    const L = this.daftar(),
      n = L.filter((x) => x.beres).length,
      tegak = Pandang.mode == 't',
      N = L.length;
    // berjajar di halaman surau, sedikit melengkung mengikuti tepi kolam
    e.innerHTML = Array.from({ length: N }, (_, i) => {
      const f = N > 1 ? i / (N - 1) : 0.5,
        x = tegak ? 17 + 66 * f : 3 + 36 * f,
        y = tegak ? 62 + 5 * Math.sin(f * Math.PI) : 85 + 26 * Math.sin(f * Math.PI);
      return `<i class="${i < n ? 'nyala' : ''}" style="left:${x}%;top:${y}%;--d:${(i * 0.37) % 1.6}s"></i>`;
    }).join('');
    if (this.n !== undefined && n > this.n && n == N && N) kabar('Semua pelita hari ini menyala. Masyaallah.');
    this.n = n;
    const b = $('#pelita');
    if (b) b.innerHTML = N ? `<b>${n} dari ${N}</b> pelita menyala hari ini` : 'Pilih target ibadahmu';
  },
};
const TONGGAK = [
  ['Mulai mencatat', 'Mencatat satu salat', (s) => s.salat, 1],
  ['Lima waktu penuh', 'Satu hari lengkap lima waktu', (s) => s.penuh, 1],
  ['Tujuh hari terjaga', 'Lima waktu tujuh hari berturut-turut', (s) => s.panjang, 7],
  ['Empat puluh hari terjaga', 'Lima waktu empat puluh hari berturut-turut', (s) => s.panjang, 40],
  ['Rajin berjemaah', 'Salat berjemaah lima puluh kali', (s) => s.jemaah, 50],
  ['Seribu zikir', 'Menghitung seribu zikir', () => S.tasbih.total, 1000],
  ['Sepuluh ribu zikir', 'Menghitung sepuluh ribu zikir', () => S.tasbih.total, 10000],
  ['Seratus ayat', 'Membaca seratus ayat', (s) => s.ayat, 100],
  ['Seribu ayat', 'Membaca seribu ayat', (s) => s.ayat, 1000],
  ['Khatam', 'Menyelesaikan 604 halaman Quran', () => (S.khatam?.kali ? 604 : S.khatam?.hal || 0), 604],
  ['Penghafal muda', 'Menghafal dua puluh ayat', () => Object.keys(S.hafal).length, 20],
  ['Puasa sunah', 'Mencatat sepuluh hari puasa', (s) => s.puasa, 10],
];
const statistik = () => {
  const s = { salat: 0, penuh: 0, panjang: 0, jemaah: 0, ayat: 0, puasa: 0 };
  let r = 0,
    l = null;
  for (const h of Object.keys(S.catat)
    .map(Number)
    .sort((a, b) => a - b)) {
    const c = S.catat[h],
      j = Catat.jumlah(h);
    s.salat += j;
    s.jemaah += LIMA.filter((n) => c[n] == 2).length;
    s.ayat += c.ayat || 0;
    s.puasa += c.puasa ? 1 : 0;
    if (l !== null) for (let q = l + 1; q < h; q++) r = 0;
    if (j == 5) (r++, s.penuh++);
    else if (!c.uzur) r = 0;
    s.panjang = Math.max(s.panjang, r);
    l = h;
  }
  return s;
};

/* ---------- khatam ---------- */
const Khatam = {
  async bagian() {
    const k = S.khatam;
    if (!k || k.hal >= 604) return null;
    const { hal } = await Data.ambil('halaman'),
      N = await Data.ambil('surah'),
      h = kini0(),
      sisaHari = Math.max(1, k.sampai - h + 1),
      sudah = k.terakhir == h,
      n = Math.max(1, Math.ceil((604 - (sudah ? k.tadi : k.hal)) / sisaHari)),
      a = (sudah ? k.tadi : k.hal) + 1,
      b = Math.min(604, a + n - 1);
    return { a, b, n, sudah, sisaHari, dari: hal[a - 1], nama: N[hal[a - 1][0] - 1][0], telat: k.sampai < h };
  },
  async kartu(e) {
    const k = S.khatam;
    if (!e) return;
    if (!k) {
      e.innerHTML = `<div class="kh"><div><h3>Khatam bersama Beduk</h3><p>Tentukan waktunya, nanti dibagikan berapa halaman tiap hari.</p></div><button class="tbl isi" type="button" data-kh>Buat target</button></div>`;
    } else if (k.hal >= 604) {
      e.innerHTML = `<div class="kh"><div><h3>Alhamdulillah, khatam</h3><p>604 halaman selesai${k.kali > 1 ? ', khatam ke-' + k.kali : ''}.</p></div><button class="tbl isi" type="button" data-kh>Mulai lagi</button></div>`;
    } else {
      const b = await this.bagian();
      e.innerHTML = `<div class="kh"><div><h3>Halaman ${b.a}${b.b > b.a ? ' sampai ' + b.b : ''}</h3><p>${b.sudah ? 'Bagian hari ini sudah selesai.' : `Bagian hari ini, mulai ${b.nama} ayat ${b.dari[1]}.`} Tersisa ${angka(604 - k.hal)} halaman untuk ${b.sisaHari} hari.</p><div class="nis"><i style="width:${(k.hal / 604) * 100}%"></i></div></div><div class="aksi"><a class="tbl" href="#quran-${b.dari[0]}-${b.dari[1]}">Buka</a><button class="tbl isi" type="button" data-ks ${b.sudah ? 'disabled' : ''}>${b.sudah ? 'Selesai' : 'Sudah dibaca'}</button><button class="tbl" type="button" data-kh>Ubah</button></div></div>`;
      $('[data-ks]', e).onclick = () => {
        const h = kini0();
        simpan({ khatam: { ...k, tadi: k.hal, hal: b.b, terakhir: h, kali: b.b >= 604 ? (k.kali || 0) + 1 : k.kali } });
        Catat.set(h, 'tilawah', 1);
        kabar(b.b >= 604 ? 'Alhamdulillah, khatam 30 juz' : `Selesai sampai halaman ${b.b}`);
        this.kartu(e);
      };
    }
    $('[data-kh]', e).onclick = () => this.atur(e);
  },
  atur(e) {
    const k = S.khatam,
      d = Dialog.buka(
        `<h2>Target khatam</h2><div class="pilih tegak">${[
          [30, 'Satu bulan, sekitar 20 halaman sehari'],
          [60, 'Dua bulan, sekitar 10 halaman sehari'],
          [120, 'Empat bulan, sekitar 5 halaman sehari'],
          [354, 'Setahun hijriah, sekitar 2 halaman sehari'],
        ]
          .map(([n, t]) => `<button type="button" data-n="${n}">${t}</button>`)
          .join(
            '',
          )}</div><label class="baris"><span>Sudah sampai halaman</span><input type="number" min="0" max="603" value="${k && k.hal < 604 ? k.hal : 0}"></label><p class="kecil">Halaman mengikuti mushaf Madinah, 604 halaman.</p>${k ? '<button class="tbl penuh" type="button" data-x>Hentikan target ini</button>' : ''}`,
        'sempit',
      );
    $$('[data-n]', d).forEach(
      (b) =>
        (b.onclick = () => {
          const h = kini0();
          simpan({
            khatam: { mulai: h, sampai: h + +b.dataset.n - 1, hal: Math.min(603, Math.max(0, +$('input', d).value || 0)), kali: k?.kali || 0 },
          });
          d.close();
          this.kartu(e);
        }),
    );
    if (k) $('[data-x]', d).onclick = () => (simpan({ khatam: null }), d.close(), this.kartu(e));
  },
};

/* ---------- kartu untuk dibagikan ---------- */
const Kartu = {
  async buka(ar, arti, sumber) {
    const d = Dialog.buka(
        `<h2>Bagikan</h2><canvas class="kartu" width="1080" height="1350"></canvas><div class="pilih">${[
          ['subuh', 'Fajar'],
          ['siang', 'Siang'],
          ['magrib', 'Senja'],
          ['isya', 'Malam'],
        ]
          .map(([k, n]) => `<button type="button" data-w="${k}">${n}</button>`)
          .join(
            '',
          )}</div><div class="aksi"><button class="tbl isi" type="button" data-b>Bagikan gambar</button><button class="tbl" type="button" data-s>Salin teks</button></div>`,
      ),
      c = $('canvas', d),
      x = c.getContext('2d');
    const warna = { subuh: ['#1a2150', '#b57a92'], siang: ['#2460ad', '#a9d0e6'], magrib: ['#2c2659', '#d9785a'], isya: ['#050a1c', '#1c2e52'] };
    const bungkus = (t, lb) => {
      const r = [];
      let b = '';
      for (const k of t.split(' ')) x.measureText(b + ' ' + k).width > lb && b ? (r.push(b), (b = k)) : (b = b ? b + ' ' + k : k);
      return [...r, b];
    };
    const lukis = async (w) => {
      $$('[data-w]', d).forEach((b) => b.setAttribute('aria-pressed', b.dataset.w == w));
      await Promise.all([document.fonts.load('60px Arab', ar), document.fonts.load('600 40px Reem'), document.fonts.load('40px Figtree')]);
      const g = x.createLinearGradient(0, 0, 0, 1100),
        i = new Image();
      g.addColorStop(0, warna[w][0]);
      g.addColorStop(1, warna[w][1]);
      i.src = `img/${w}-t.webp`;
      await i.decode().catch(() => {});
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 1350);
      if (i.width) x.drawImage(i, -60, 1350 - 1800 + 330, 1200, 1800);
      const f = x.createLinearGradient(0, 0, 0, 1000);
      f.addColorStop(0, 'rgba(4,12,26,.55)');
      f.addColorStop(1, 'rgba(4,12,26,0)');
      x.fillStyle = f;
      x.fillRect(0, 0, 1080, 1000);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      let ua = 74,
        ub = 38,
        A,
        B;
      do {
        x.font = `${ua}px Arab`;
        A = bungkus(ar, 920);
        x.font = `${ub}px Figtree`;
        B = bungkus(arti, 860);
        if (A.length * ua * 1.75 + B.length * ub * 1.42 < 640) break;
        ua *= 0.92;
        ub = Math.max(23, ub * 0.95);
      } while (ua > 24);
      let y = 96 + ua;
      x.direction = 'rtl';
      x.font = `${ua}px Arab`;
      for (const b of A) (x.fillText(b, 540, y), (y += ua * 1.75));
      x.direction = 'ltr';
      x.font = `${ub}px Figtree`;
      y += 6;
      for (const b of B) (x.fillText(b, 540, y), (y += ub * 1.42));
      x.fillStyle = '#ffd98c';
      x.font = '600 38px Reem';
      x.fillText(sumber, 540, y + 34);
      x.fillStyle = '#ffffffcc';
      x.font = '600 34px Reem';
      x.fillText('beduk', 540, 1306);
    };
    $$('[data-w]', d).forEach((b) => (b.onclick = () => lukis(b.dataset.w)));
    $('[data-s]', d).onclick = () =>
      navigator.clipboard?.writeText(`${ar}\n\n${arti}\n\n${sumber}`).then(
        () => kabar('Teksnya disalin'),
        () => kabar('Tidak bisa menyalin di sini'),
      );
    $('[data-b]', d).onclick = () =>
      c.toBlob(async (b) => {
        const f = new File([b], 'beduk.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'beduk.png';
        a.click();
        kabar('Gambarnya diunduh');
      });
    await lukis('magrib');
  },
};

/* ---------- sosok peragaan salat ---------- */
// titik: kepala, bahu, pinggul, lutut, kaki, ujung kaki, siku, tangan
const POSE = {
  takbir: [
    [97, 36],
    [94, 62],
    [93, 108],
    [94, 144],
    [93, 180],
    [108, 181],
    [122, 74],
    [113, 42],
  ],
  berdiri: [
    [97, 38],
    [94, 62],
    [93, 108],
    [94, 144],
    [93, 180],
    [108, 181],
    [112, 90],
    [97, 84],
  ],
  iktidal: [
    [97, 36],
    [94, 62],
    [93, 108],
    [94, 144],
    [93, 180],
    [108, 181],
    [96, 90],
    [101, 116],
  ],
  rukuk: [
    [150, 92],
    [126, 96],
    [80, 98],
    [84, 140],
    [82, 180],
    [97, 181],
    [116, 122],
    [92, 136],
  ],
  sujud: [
    [150, 166],
    [126, 150],
    [76, 134],
    [100, 176],
    [54, 180],
    [48, 174],
    [128, 178],
    [146, 181],
  ],
  duduk: [
    [88, 92],
    [82, 116],
    [78, 162],
    [124, 174],
    [72, 179],
    [58, 180],
    [98, 142],
    [118, 164],
  ],
  salam: [
    [88, 92],
    [82, 116],
    [78, 162],
    [124, 174],
    [72, 179],
    [58, 180],
    [98, 142],
    [118, 164],
  ],
};
const sosok = (n) => {
  const [k, b, p, l, f, u, s, t] = POSE[n],
    g = (...q) => 'M' + q.map((z) => z.join(' ')).join('L');
  return `<svg class="sosok" viewBox="0 0 200 200" role="img" aria-label="Gerakan ${n}"><path d="M16 187H184" class="sajadah"/><g class="tubuh"><path d="${g(p, l, f)}" class="sarung"/><path d="${g(f, u)}" class="kulit" stroke-width="10"/><path d="${g(b, p)}" class="baju"/><path d="${g(b, k)}" class="kulit" stroke-width="13"/><path d="${g(b, s, t)}" class="lengan"/><circle cx="${t[0]}" cy="${t[1]}" r="6.500" class="kulit isi"/><g transform="rotate(${n == 'rukuk' ? 82 : n == 'sujud' ? 112 : 0} ${k.join(' ')})"><circle cx="${k[0]}" cy="${k[1]}" r="14" class="kulit isi"/><path d="M${k[0] - 14.5} ${k[1] - 5}q1-15 14.500-15t14.500 15Z" class="peci"/></g>${n == 'salam' ? `<path d="M${k[0] + 24} ${k[1] - 8}a20 9 0 0 1-6 17m-2-7l2 7l7-1" class="panah"/>` : ''}</g></svg>`;
};
/** Menyusun langkah satu salat penuh, rakaat demi rakaat. */
const langkahSalat = (nama, qunut) => {
  const N = { Subuh: 2, Jumat: 2, Zuhur: 4, Asar: 4, Isya: 4, Magrib: 3 }[nama],
    L = [
      { j: 'Niat', p: 'iktidal', niat: nama, k: 'Berdiri tegak menghadap kiblat, niat di dalam hati.' },
      { j: 'Takbiratul ihram', p: 'takbir', b: ['takbir'], k: 'Angkat kedua tangan sejajar telinga sambil bertakbir.' },
    ];
  for (let r = 1; r <= N; r++) {
    if (r == 1) L.push({ r, j: 'Doa iftitah', p: 'berdiri', b: ['iftitah', 'iftitah2'], k: 'Tangan bersedekap. Pilih salah satu.' });
    L.push({ r, j: 'Al-Fatihah', p: 'berdiri', b: ['fatihah'], k: 'Dibaca di setiap rakaat, lalu amin.' });
    if (r <= 2) L.push({ r, j: 'Surah pendek', p: 'berdiri', b: ['ikhlas'], k: 'Boleh surah atau ayat apa saja.' });
    L.push({ r, j: 'Rukuk', p: 'rukuk', b: ['rukuk'], n: 3, k: 'Punggung lurus, tangan memegang lutut, tenang sebentar.' });
    L.push({ r, j: 'Iktidal', p: 'iktidal', b: ['samiallah', 'iktidal'], k: 'Bangun sampai berdiri tegak.' });
    if (qunut && nama == 'Subuh' && r == 2)
      L.push({ r, j: 'Qunut', p: 'takbir', b: ['qunut'], k: 'Dibaca menurut mazhab Syafii. Kalau tidak memakai qunut, langsung sujud.' });
    L.push({ r, j: 'Sujud pertama', p: 'sujud', b: ['sujud'], n: 3, k: 'Dahi, hidung, telapak tangan, lutut, dan ujung kaki menempel.' });
    L.push({ r, j: 'Duduk di antara dua sujud', p: 'duduk', b: ['duduk'], k: 'Duduk di atas kaki kiri, kaki kanan ditegakkan.' });
    L.push({ r, j: 'Sujud kedua', p: 'sujud', b: ['sujud'], n: 3, k: 'Sama seperti sujud pertama.' });
    if (r == 2 && N > 2)
      L.push({ r, j: 'Tahiyat awal', p: 'duduk', b: ['tahiyat'], k: 'Telunjuk kanan diangkat saat syahadat. Dilanjutkan selawat, lalu berdiri.' });
  }
  L.push(
    { r: N, j: 'Tahiyat akhir', p: 'duduk', b: ['tahiyat', 'selawat', 'lindung'], k: 'Duduk tawaruk, kaki kiri dikeluarkan ke kanan.' },
    { r: N, j: 'Salam', p: 'salam', b: ['salam'], k: 'Menoleh ke kanan, lalu ke kiri.' },
  );
  return L.map((x) => ({ ...x, N }));
};
const bacaan = (b, n) =>
  `<div class="bc"><h4>${b[0]}${n ? `<small>${n} kali</small>` : ''}</h4><p class="ar" lang="ar" dir="rtl">${b[1]}</p><p class="latin">${aman(b[2])}</p><p>${aman(b[3])}</p></div>`;

const RASA = {
  sedih: [
    'Sedih',
    [
      [94, 5],
      [3, 139],
      [12, 86],
    ],
    ['harian', 30],
  ],
  cemas: [
    'Cemas',
    [
      [13, 28],
      [65, 3],
      [94, 6],
    ],
    ['harian', 30],
  ],
  syukur: [
    'Bersyukur',
    [
      [14, 7],
      [55, 13],
      [16, 18],
    ],
    ['pilihan', 7],
  ],
  marah: [
    'Marah',
    [
      [3, 134],
      [42, 37],
      [41, 34],
    ],
    ['harian', 35],
  ],
  malas: [
    'Malas',
    [
      [29, 69],
      [2, 45],
      [53, 39],
    ],
    ['harian', 30],
  ],
  dosa: [
    'Merasa berdosa',
    [
      [39, 53],
      [3, 135],
      [25, 70],
    ],
    ['harian', 26],
  ],
  sepi: [
    'Kesepian',
    [
      [2, 186],
      [50, 16],
      [57, 4],
    ],
    ['harian', 27],
  ],
  kecewa: [
    'Kecewa',
    [
      [57, 23],
      [12, 87],
      [93, 5],
    ],
    ['harian', 28],
  ],
  takut: [
    'Takut',
    [
      [9, 51],
      [20, 46],
      [2, 286],
    ],
    ['harian', 15],
  ],
  bingung: [
    'Bingung memilih',
    [
      [3, 159],
      [64, 11],
      [2, 45],
    ],
    ['harian', 27],
  ],
  ortu: [
    'Rindu orang tua',
    [
      [17, 24],
      [14, 41],
      [31, 14],
    ],
    ['harian', 37],
  ],
  rezeki: [
    'Khawatir rezeki',
    [
      [65, 3],
      [11, 6],
      [14, 7],
    ],
    ['harian', 29],
  ],
};
const HIJ =
  'ا Alif,ب Ba,ت Ta,ث Sa,ج Jim,ح Ha,خ Kha,د Dal,ذ Zal,ر Ra,ز Zai,س Sin,ش Syin,ص Sad,ض Dad,ط Ta tebal,ظ Za tebal,ع Ain,غ Gain,ف Fa,ق Qaf,ك Kaf,ل Lam,م Mim,ن Nun,و Wau,ه Ha besar,ي Ya'
    .split(',')
    .map((x) => [x[0], x.slice(2)]);

Object.assign(Hal, {
  /* ---------- ibadahku ---------- */
  ibadah: {
    judul: 'Ibadahku',
    html(p) {
      if (p[0]) Hal.ib = p[0];
      Hal.ib ||= 'hari';
      return `<div class="pilih gulung">${Object.entries({ hari: 'Hari ini', catatan: 'Catatan', tonggak: 'Tonggak', renungan: 'Renungan malam' })
        .map(([k, v]) => `<button type="button" data-tab="${k}">${v}</button>`)
        .join('')}</div><div class="ib"></div>`;
    },
    pasang(e) {
      let w;
      const lukis = () => {
        const t = Hal.ib;
        // wadah baru tiap pindah tab supaya kejadian dari tab lama tidak ikut
        w = document.createElement('div');
        w.className = 'ib ' + t;
        $('.ib', e).replaceWith(w);
        $$('[data-tab]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab == t));
        this[t](w, lukis);
      };
      $$('[data-tab]', e).forEach((b) => (b.onclick = () => ((Hal.ib = b.dataset.tab), lukis())));
      lukis();
    },
    hari(w, ulang) {
      const h = kini0(),
        c = Catat.hari(h),
        L = Pelita.daftar(h),
        n = L.filter((x) => x.beres).length,
        pekan = Array.from({ length: 7 }, (_, i) => h - 6 + i);
      w.innerHTML = `<div class="ib-atas"><h2>${n == L.length && n ? 'Semua pelita menyala' : `${n} dari ${L.length} pelita menyala`}</h2><div class="deret">${L.map((x, i) => `<i class="${i < n ? 'nyala' : ''}" style="--d:${(i * 0.37) % 1.6}s"></i>`).join('')}</div><p>${c.uzur ? 'Kamu sedang uzur. Salat dan puasa diliburkan, runtunmu tetap terjaga. Zikir, doa, dan selawat tetap bisa.' : n ? 'Amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit.' : 'Mulai dari yang paling ringan. Satu saja sudah berarti.'}</p></div>
      <ul class="tg">${L.map((x) => `<li class="${x.beres ? 'beres' : ''}"><button type="button" data-k="${x.k}" aria-pressed="${x.beres}" aria-label="Tandai ${x.n}"></button><span><b>${x.n}</b>${x.u ? `<small>${angka(Math.min(x.v, x.m))} dari ${angka(x.m)} ${x.u}</small><em><i style="width:${Math.min(100, (x.v / x.m) * 100)}%"></i></em>` : ''}</span>${x.ke ? `<a href="#${x.ke}" data-ke="${x.k}">Buka</a>` : ''}</li>`).join('')}</ul>
      <div class="aksi"><button class="tbl isi" type="button" data-atur>Atur target</button><button class="tbl" type="button" data-uzur aria-pressed="${!!c.uzur}">${c.uzur ? 'Selesai uzur' : 'Sedang uzur'}</button></div>
      <h3>Pekan ini</h3><div class="pekan">${pekan
        .map((d) => {
          const D = Pelita.daftar(d),
            b = D.filter((x) => x.beres).length;
          return `<div><span style="height:${D.length ? (b / D.length) * 100 : 0}%"></span><b>${H.HARI[H.dariHari(d).w].slice(0, 3)}</b></div>`;
        })
        .join('')}</div>`;
      $$('[data-k]', w).forEach(
        (b) =>
          (b.onclick = () => {
            const t = TARGET[b.dataset.k];
            if (!t.cek) return (location.hash = b.dataset.k == 'lima' ? 'catatan' : t.ke);
            Catat.set(h, t.cek, c[t.cek] ? 0 : 1);
            getar(14);
            if (!c[t.cek]) Bunyi.klik();
            ulang();
          }),
      );
      $$('[data-ke]', w).forEach((a) => (a.onclick = () => ['pagi', 'petang'].includes(a.dataset.ke) && (Hal.doaTab = a.dataset.ke)));
      $('[data-uzur]', w).onclick = () => {
        const u = c.uzur ? 0 : 1;
        Catat.set(h, 'uzur', u);
        if (H.keHijri(h, S.geser)?.m == 8)
          (simpan({ hutang: Math.max(0, S.hutang + (u ? 1 : -1)) }), kabar(u ? 'Hutang puasa ditambah satu' : 'Hutang puasa dikurangi satu'));
        ulang();
      };
      $('[data-atur]', w).onclick = () => {
        const d = Dialog.buka(
          `<h2>Target harian</h2><p class="kecil">Pilih yang sanggup dijaga setiap hari. Bisa diubah kapan saja.</p><div class="pilihan">${Object.entries(
            TARGET,
          )
            .map(([k, t]) => `<label class="cek"><input type="checkbox" value="${k}" ${S.target.includes(k) ? 'checked' : ''}>${t.n}</label>`)
            .join(
              '',
            )}</div><label class="baris"><span>Baca Quran sehari</span><select>${[5, 10, 20, 50, 100].map((v) => `<option value="${v}" ${S.ayat == v ? 'selected' : ''}>${v} ayat</option>`).join('')}</select></label>`,
        );
        d.onchange = () => (
          simpan({ target: Object.keys(TARGET).filter((k) => $(`[value="${k}"]`, d).checked), ayat: +$('select', d).value }),
          ulang()
        );
        d.onclose = () => (d.onchange = null);
      };
    },
    catatan(w) {
      w.innerHTML = Hal.catatan.html();
      Hal.catatan.pasang(w);
    },
    tonggak(w) {
      const s = statistik();
      w.innerHTML = `<ul class="tong">${TONGGAK.map(([n, k, f, m]) => {
        const v = f(s) || 0,
          ya = v >= m;
        return `<li class="${ya ? 'dapat' : ''}"><i>${ik(ya ? 'bintang' : 'gembok')}</i><b>${n}</b><span>${k}</span>${ya ? '' : `<em><i style="width:${(v / m) * 100}%"></i></em><small>${angka(v)} dari ${angka(m)}</small>`}</li>`;
      }).join('')}</ul><p class="kecil">Tonggak ini hanya untuk menyemangatimu, tidak dibagikan ke siapa pun.</p>`;
    },
    renungan(w, ulang) {
      const h = kini0(),
        r = S.renungan[h] || ['', '', ''],
        T = ['Apa yang paling kamu syukuri hari ini?', 'Apa yang ingin kamu perbaiki besok?', 'Siapa yang ingin kamu doakan malam ini?'];
      w.innerHTML = `<div class="ren">${T.map((t, i) => `<label><span>${t}</span><textarea rows="2" maxlength="600" data-i="${i}">${aman(r[i])}</textarea></label>`).join('')}<p class="kecil">Tersimpan otomatis, hanya di perangkat ini.</p></div>${Object.keys(
        S.renungan,
      )
        .filter((k) => +k != h && S.renungan[k].some(Boolean))
        .sort((a, b) => b - a)
        .slice(0, 14)
        .map(
          (k) =>
            `<details class="lama"><summary>${tulisT(+k)}</summary>${S.renungan[k].map((x, i) => (x ? `<p><small>${T[i]}</small>${aman(x)}</p>` : '')).join('')}</details>`,
        )
        .join('')}`;
      w.oninput = (v) => {
        r[+v.target.dataset.i] = v.target.value;
        simpan({ renungan: { ...S.renungan, [h]: r } });
      };
    },
  },

  /* ---------- panduan ---------- */
  panduan: {
    judul: 'Panduan salat',
    html() {
      Hal.pd ||= 'salat';
      return `<div class="pilih gulung">${Object.entries({
        salat: 'Langkah salat',
        niat: 'Semua niat',
        wudu: 'Wudu',
        jenazah: 'Salat jenazah',
        safar: 'Dalam perjalanan',
      })
        .map(([k, v]) => `<button type="button" data-tab="${k}">${v}</button>`)
        .join('')}</div><div class="pd"></div>`;
    },
    async pasang(e) {
      let P,
        i = 0;
      try {
        P = await Data.ambil('panduan');
      } catch {
        $('.pd', e).innerHTML = '<p class="tunggu">Belum bisa dibuka. Periksa internetmu.</p>';
        return;
      }
      const B = P.baca,
        ni = (g, k) => {
          const x = P.niat[g][k];
          return `<details><summary>${k}</summary><p class="ar" lang="ar" dir="rtl">${x[0]}</p><p class="latin">${aman(x[1])}</p><p>${aman(x[2])}</p>${x[3] ? `<p class="kecil">${aman(x[3])}</p>` : ''}</details>`;
        };
      const langkah = (w, L, kepala = '') => {
        i = Math.min(L.length - 1, Math.max(0, i));
        const x = L[i],
          n = x.niat && P.niat['Salat wajib'][x.niat];
        w.innerHTML = `${kepala}<div class="lk"><div class="lk-g">${sosok(x.p)}<p>${x.r ? `Rakaat <b>${x.r}</b> dari ${x.N}` : 'Sebelum mulai'}</p></div><div class="lk-t"><h2>${x.j}</h2><p>${x.k}</p>${n ? bacaan(['Lafal niat', n[0], n[1], n[2]]) : ''}${(x.b || []).map((b) => bacaan(B[b], x.n)).join('')}</div></div><div class="lk-n"><button class="tbl" type="button" data-l="-1" ${i ? '' : 'disabled'}>Sebelumnya</button><span>${i + 1} dari ${L.length}</span><button class="tbl isi" type="button" data-l="1">${i < L.length - 1 ? 'Berikutnya' : 'Ulangi'}</button></div>`;
        $$('[data-l]', w).forEach(
          (b) =>
            (b.onclick = () => {
              i = +b.dataset.l > 0 && i == L.length - 1 ? 0 : i + +b.dataset.l;
              lukis();
              e.closest('#hal').scrollTo({ top: 0 });
            }),
        );
      };
      const lukis = () => {
        const t = Hal.pd,
          w = $('.pd', e);
        w.className = 'pd doa ' + t;
        $$('[data-tab]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab == t));
        if (t == 'salat') {
          Hal.sl ||= { zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' }[berikut(kini()).n] || 'Subuh';
          langkah(
            w,
            langkahSalat(Hal.sl, S.qunut),
            `<div class="lk-p"><select aria-label="Pilih salat">${Object.keys(P.niat['Salat wajib'])
              .map((k) => `<option ${k == Hal.sl ? 'selected' : ''}>${k}</option>`)
              .join(
                '',
              )}</select>${Hal.sl == 'Subuh' ? `<label class="cek"><input type="checkbox" ${S.qunut ? 'checked' : ''}>Pakai qunut</label>` : ''}</div>`,
          );
          $('select', w).onchange = (v) => ((Hal.sl = v.target.value), (i = 0), lukis());
          const q = $('.lk-p input', w);
          if (q) q.onchange = () => (simpan({ qunut: q.checked }), lukis());
        } else if (t == 'niat')
          w.innerHTML =
            Object.keys(P.niat)
              .map(
                (g) =>
                  `<h3>${g}</h3>${Object.keys(P.niat[g])
                    .map((k) => ni(g, k))
                    .join('')}`,
              )
              .join('') +
            `<h3>Doa istikharah</h3>${bacaan(B.istikharah)}<h3>Sujud tilawah</h3>${bacaan(B.tilawah)}<p class="kecil">Niat tempatnya di hati. Lafal ini membantu menghadirkannya, seperti yang lazim di mazhab Syafii.</p>`;
        else if (t == 'wudu')
          ((w.innerHTML = `<ol class="urut">${[
            ['Niat dan basuh wajah', 'Dari tempat tumbuh rambut sampai bawah dagu, dari telinga ke telinga.', 1],
            ['Basuh tangan sampai siku', 'Kanan dulu, lalu kiri.', 1],
            ['Usap kepala', 'Sebagian atau seluruhnya, lalu usap kedua telinga.', 1],
            ['Basuh kaki sampai mata kaki', 'Kanan dulu, sela-sela jari ikut dibasuh.', 1],
            ['Tertib', 'Berurutan, tidak dibolak-balik.', 1],
          ]
            .map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`)
            .join(
              '',
            )}</ol><p class="kecil">Yang di atas adalah rukunnya. Sunahnya: membaca basmalah, mencuci telapak tangan, berkumur, membersihkan hidung, dan mengulang tiga kali.</p>${ni('Bersuci', 'Wudu').replace('<details>', '<details open>')}<details class="dw"><summary>Doa sesudah wudu</summary><p class="tunggu">Membuka</p></details><h3>Yang membatalkan wudu</h3><p>Keluar sesuatu dari dua jalan, tidur nyenyak yang tidak menetap duduknya, hilang akal, menyentuh kemaluan dengan telapak tangan, dan menurut mazhab Syafii bersentuhan kulit dengan lawan jenis yang bukan mahram.</p><h3>Bersuci lainnya</h3>${ni('Bersuci', 'Mandi wajib')}${ni('Bersuci', 'Tayamum')}`),
            Data.ambil('doa')
              .then((d) => {
                const x = d.harian[10],
                  q = $('.dw', w);
                if (q)
                  q.innerHTML = `<summary>Doa sesudah wudu</summary><p class="ar" lang="ar" dir="rtl">${x.a}</p><p class="latin">${aman(x.l)}</p><p>${aman(x.t)}</p>`;
              })
              .catch(() => {}));
        else if (t == 'jenazah')
          w.innerHTML = `<p>Dikerjakan sambil berdiri, empat takbir, tanpa rukuk dan sujud.</p>${bacaan(['Niat', 'أُصَلِّي عَلَى هَذَا الْمَيِّتِ فَرْضَ كِفَايَةٍ مَأْمُومًا لِلَّهِ تَعَالَى', 'Ushalli ‘ala hadzal mayyiti fardha kifayatin ma’muman lillahi ta‘ala', 'Aku niat menyalatkan jenazah ini, fardu kifayah, sebagai makmum karena Allah Taala. Untuk jenazah perempuan: hadzihil mayyitati.'])}<h3>Takbir pertama</h3>${bacaan(B.fatihah)}<h3>Takbir kedua</h3>${bacaan(B.selawat)}<h3>Takbir ketiga</h3>${bacaan(B.jenazah3)}<p class="kecil">Untuk jenazah perempuan, akhiran "hu" diganti "ha": lahā, warhamhā, dan seterusnya.</p><h3>Takbir keempat</h3>${bacaan(B.jenazah4)}<h3>Salam</h3>${bacaan(B.salam)}`;
        else {
          w.innerHTML = `<p>Musafir boleh meringkas salat empat rakaat jadi dua, dan menggabungkan dua salat, kalau jaraknya sudah mencapai dua marhalah, umumnya dihitung sekitar 81 sampai 89 kilometer.</p><div class="sf"><label><span>Berangkat dari ${aman(S.kota.n)} menuju</span><input type="search" placeholder="Ketik kota tujuan" autocomplete="off"></label><ul class="daftar"></ul><output></output></div><h3>Contoh niat</h3>${ni('Perjalanan', 'Qasar Zuhur')}${ni('Perjalanan', 'Jamak takdim')}<p class="kecil">Yang bisa digabung: Zuhur dengan Asar, Magrib dengan Isya. Yang bisa diringkas: Zuhur, Asar, dan Isya. Perjalanannya bukan untuk maksiat, dan keringanan dimulai setelah keluar dari daerahmu.</p>`;
          const n = $('input', w),
            u = $('.daftar', w);
          n.oninput = async () => {
            const K = await Data.kota(),
              q = n.value.trim().toLowerCase(),
              r =
                q.length < 2
                  ? []
                  : [...K.id.filter((x) => x[0].toLowerCase().includes(q)), ...K.dunia.filter((x) => x[0].toLowerCase().includes(q))].slice(0, 7);
            u.innerHTML = r.map((x) => `<li><button type="button"><b>${aman(x[0])}</b><span>${aman(x[1])}</span></button></li>`).join('');
            $$('button', u).forEach(
              (b, j) =>
                (b.onclick = () => {
                  const x = r[j],
                    a = H.RAD,
                    d =
                      6371 *
                      Math.acos(
                        Math.min(
                          1,
                          Math.sin(S.kota.la * a) * Math.sin(x[2] * a) +
                            Math.cos(S.kota.la * a) * Math.cos(x[2] * a) * Math.cos((x[3] - S.kota.lo) * a),
                        ),
                      );
                  u.innerHTML = '';
                  n.value = x[0];
                  $('output', w).innerHTML =
                    `<h2>${angka(d)} km</h2><p>${d >= 81 ? 'Sudah mencapai jarak safar. Kamu boleh menjamak dan mengqasar.' : d > 60 ? 'Jarak lurusnya belum sampai 81 km. Cek jarak lewat jalan, karena biasanya lebih jauh.' : 'Belum mencapai jarak safar, salat seperti biasa.'} Ini jarak garis lurus.</p>`;
                }),
            );
          };
        }
      };
      $$('[data-tab]', e).forEach((b) => (b.onclick = () => ((Hal.pd = b.dataset.tab), (i = 0), lukis())));
      lukis();
    },
  },

  /* ---------- penghitung rakaat ---------- */
  rakaat: {
    judul: 'Penghitung rakaat',
    html() {
      return `<div class="rk"><p>Untuk yang sering lupa jumlah rakaat. Letakkan HP mendatar di tempat sujud, tepat di bawah dahi. Tiap dahi menyentuh layar dihitung satu sujud.</p><div class="pilih">${[2, 3, 4].map((n) => `<button type="button" data-r="${n}">${n} rakaat</button>`).join('')}</div><button class="tbl isi" type="button" data-m>Mulai salat</button></div>`;
    },
    pasang(e) {
      let n = { subuh: 2, terbit: 2, magrib: 3 }[sekarangWaktu(kini())] || 4;
      const tandai = () => $$('[data-r]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.r == n));
      $$('[data-r]', e).forEach((b) => (b.onclick = () => ((n = +b.dataset.r), tandai())));
      tandai();
      $('[data-m]', e).onclick = () => {
        const o = document.createElement('div');
        let s = 0,
          l = 0;
        o.className = 'rk-l';
        Alarm.nyala(true);
        document.documentElement.requestFullscreen?.().catch(() => {});
        const tulis = () => {
          const r = Math.floor(s / 2) + 1,
            habis = s >= n * 2;
          o.innerHTML = habis
            ? '<p>Rakaat terakhir</p><b>Tahiyat</b><p>Tahan layar untuk selesai</p>'
            : `<p>Rakaat</p><b>${Math.min(r, n)}</b><p>${s % 2 ? 'sujud kedua' : s && s / 2 == 2 && n > 2 ? 'tahiyat awal, lalu berdiri' : 'dari ' + n}</p>`;
        };
        let t;
        const tutup = () => {
            o.remove();
            Alarm.nyala(false);
            removeEventListener('keydown', esc);
            if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
            kabar('Semoga salatnya diterima');
          },
          esc = (v) => v.key == 'Escape' && (v.stopPropagation(), tutup());
        addEventListener('keydown', esc);
        o.onpointerdown = () => {
          t = setTimeout(tutup, 1800);
          // sentuhan beruntun dalam satu sujud dihitung sekali
          if (Date.now() - l < 1500 || s >= n * 2) return;
          l = Date.now();
          s++;
          tulis();
        };
        o.onpointerup = o.onpointercancel = () => clearTimeout(t);
        o.oncontextmenu = (v) => v.preventDefault();
        tulis();
        document.body.append(o);
      };
    },
  },

  /* ---------- puasa ---------- */
  puasa: {
    judul: 'Puasa',
    html() {
      return '<div class="pu"></div>';
    },
    pasang(e) {
      const lukis = async () => {
        const w = $('.pu', e),
          h = kini0(),
          t = kini(),
          j = jadwal(h),
          puasa = !!Catat.hari(h).puasa,
          L = [];
        for (let d = h + 1; L.length < 8 && d < h + 90; d++) {
          const k = H.keterangan(d, S.geser),
            p = k.puasa.filter((x) => x);
          if (p.length) L.push([d, p.join(', ')]);
        }
        const bln = H.keHijri(h, S.geser),
          ram = H.dariHijri(bln.m >= 8 && !(bln.m == 8) ? bln.y + 1 : bln.y, 8, 1, S.geser);
        const lagi = t < j.magrib && t > j.subuh ? ['Berbuka', j.magrib] : ['Imsak', t < j.imsak ? j.imsak : jadwal(h + 1).imsak];
        w.innerHTML = `<div class="pu-a"><p>${puasa ? 'Kamu sedang berpuasa' : 'Kamu belum mencatat puasa hari ini'}</p><h2>${lagi[0]} ${pukul(lagi[1])}</h2><p class="hm"></p><div class="busur"><i style="width:${Math.min(100, Math.max(0, ((t - j.subuh) / (j.magrib - j.subuh)) * 100))}%"></i></div><div class="aksi"><button class="tbl isi" type="button" data-p>${puasa ? 'Batalkan catatan' : 'Aku puasa hari ini'}</button><button class="tbl" type="button" data-bk>Doa berbuka</button></div></div>
        <section><h3>Puasa berikutnya</h3><p class="kecil">Nyalakan loncengnya, nanti dibangunkan 30 menit sebelum imsak.</p><ul class="pl">${L.map(([d, n]) => `<li><span><b>${tulisT(d)}</b><small>${n}</small></span><button type="button" class="bulat" data-s="${d}" aria-pressed="${!!S.sahur[d]}" aria-label="Alarm sahur ${tulisT(d)}">${ik(S.sahur[d] ? 'bel' : 'mati')}</button></li>`).join('')}</ul></section>
        <section class="pu-c"><div><h3>Ramadan</h3><p><b>${ram > h ? angka(ram - h) : 'Sekarang'}</b> ${ram > h ? 'hari lagi' : ''}</p><p class="kecil">${ram ? tulisT(ram) : ''}, menunggu sidang isbat</p></div><div><h3>Hutang puasa</h3><p><b>${S.hutang}</b> hari</p><span><button type="button" class="bulat" data-h="-1" aria-label="Kurangi">−</button> <button type="button" class="bulat" data-h="1" aria-label="Tambah">+</button></span></div></section>
        <section><h3>Fidyah</h3><p>Untuk yang tidak sanggup berpuasa dan tidak bisa menggantinya, seperti orang tua renta atau sakit menahun: satu mud makanan pokok, sekitar 0,7 kilogram, tiap hari.</p><div class="fd"><label><span>Jumlah hari</span><input inputmode="numeric" data-f="hari" value="${S.fidyah[0] || ''}" placeholder="0"></label><label><span>Harga beras per kilogram</span><input inputmode="numeric" data-f="beras" value="${S.fidyah[1] || ''}" placeholder="0"></label></div><p class="fh"></p></section><section class="doa pn"><h3>Niat puasa</h3></section>`;
        const f = () => {
          const [a, b] = $$('[data-f]', w).map((x) => +x.value.replace(/\D/g, '') || 0);
          simpan({ fidyah: [a, b] });
          $('.fh', w).innerHTML = a ? `<b>${angka(a * 0.7, 1)} kg beras</b>${b ? `, senilai <b>${rupiah(a * 0.7 * b)}</b>` : ''}` : '';
        };
        $$('[data-f]', w).forEach((x) => (x.oninput = f));
        f();
        $('[data-p]', w).onclick = () => {
          Catat.set(h, 'puasa', puasa ? 0 : 1);
          if (!puasa && S.hutang && !H.keterangan(h, S.geser).puasa.length) kabar('Kalau ini puasa ganti, kurangi hutangnya di bawah');
          lukis();
        };
        $('[data-bk]', w).onclick = async () => {
          const x = (await Data.ambil('doa')).harian[11];
          Dialog.buka(`<h2>Doa berbuka</h2>${bacaan([x.j, x.a, x.l, x.t])}`);
        };
        $$('[data-s]', w).forEach(
          (b) =>
            (b.onclick = () => {
              const s = { ...S.sahur },
                d = b.dataset.s;
              for (const k in s) if (+k < h) delete s[k];
              s[d] ? delete s[d] : (s[d] = 1);
              simpan({ sahur: s });
              if (s[d]) S.alarm ? (Bunyi.buka(), kabar(`Dibangunkan pukul ${pukul(jadwal(+d).imsak - 18e5)}`)) : nyalakanAlarm(true);
              lukis();
            }),
        );
        $$('[data-h]', w).forEach((b) => (b.onclick = () => (simpan({ hutang: Math.max(0, S.hutang + +b.dataset.h) }), lukis())));
        try {
          const P = await Data.ambil('panduan');
          $('.pn', w).insertAdjacentHTML(
            'beforeend',
            Object.entries(P.niat.Puasa)
              .map(
                ([k, x]) =>
                  `<details><summary>${k}</summary><p class="ar" lang="ar" dir="rtl">${x[0]}</p><p class="latin">${aman(x[1])}</p><p>${aman(x[2])}</p>${x[3] ? `<p class="kecil">${aman(x[3])}</p>` : ''}</details>`,
              )
              .join(''),
          );
        } catch {}
        detik = () => ($('.hm', w).innerHTML = `<b>${sisa(lagi[1] - kini(), true)}</b> lagi`);
        detik();
      };
      let detik = () => {};
      lukis();
      const i = setInterval(() => $('.hm', e) && detik(), 1000);
      return () => clearInterval(i);
    },
  },

  /* ---------- perasaan ---------- */
  rasa: {
    judul: 'Lagi merasa apa?',
    html() {
      return `<div class="rasa-p">${Object.entries(RASA)
        .map(([k, r]) => `<button type="button" data-r="${k}">${r[0]}</button>`)
        .join('')}</div><div class="rs"></div>`;
    },
    pasang(e, p) {
      const buka = async (k) => {
        const [n, A, [g, i]] = RASA[k],
          w = $('.rs', e);
        $$('[data-r]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.r == k));
        try {
          const [N, D, ...T] = await Promise.all([Data.ambil('surah'), Data.ambil('doa'), ...A.map(([s]) => Data.ambil('surah/' + s))]),
            d = D[g][i];
          w.innerHTML =
            A.map(
              ([s, a], j) =>
                `<figure><blockquote lang="ar" dir="rtl">${T[j][a - 1][0]}</blockquote><p>${aman(T[j][a - 1][1])}</p><figcaption><a href="#quran-${s}-${a}">${N[s - 1][0]} ayat ${a}</a><button class="tbl" type="button" data-b="${j}">Bagikan</button></figcaption></figure>`,
            ).join('') + `<h3>Doanya</h3>${bacaan([d.j, d.a, d.l, d.t])}`;
          $$('[data-b]', w).forEach(
            (b, j) => (b.onclick = () => Kartu.buka(T[j][A[j][1] - 1][0], T[j][A[j][1] - 1][1], `${N[A[j][0] - 1][0]} ayat ${A[j][1]}`)),
          );
          w.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch {
          w.innerHTML = '<p class="tunggu">Belum bisa dibuka. Periksa internetmu.</p>';
        }
      };
      $$('[data-r]', e).forEach((b) => (b.onclick = () => buka(b.dataset.r)));
      if (RASA[p[0]]) buka(p[0]);
    },
  },

  /* ---------- hadis arbain ---------- */
  hadis: {
    judul: 'Hadis Arbain',
    html() {
      return '<p class="pengantar">Empat puluh dua hadis pilihan Imam Nawawi. Satu hadis setiap hari.</p><div class="doa hd"></div>';
    },
    async pasang(e, p) {
      const w = $('.hd', e),
        h = kini0();
      try {
        const D = await Data.ambil('hadis'),
          ini = p[0] ? Math.min(42, Math.max(1, +p[0])) - 1 : h % 42;
        w.innerHTML = D.map(
          (x, i) =>
            `<details ${i == ini ? 'open' : ''} id="h${i + 1}"><summary>${i + 1}. ${aman(x[0])}${i == h % 42 ? '<small>Hari ini</small>' : ''}</summary><p class="ar" lang="ar" dir="rtl">${x[1]}</p><p>${aman(x[2])}</p><button class="tbl" type="button" data-i="${i}">Bagikan</button></details>`,
        ).join('');
        $$('[data-i]', w).forEach(
          (b) =>
            (b.onclick = () => {
              const x = D[b.dataset.i];
              Kartu.buka(x[1], x[2], `Arbain Nawawi ke-${+b.dataset.i + 1}`);
            }),
        );
        $('#h' + (ini + 1), w).scrollIntoView({ block: 'start' });
        const t = setTimeout(() => Catat.set(h, 'hadis', 1), 6000);
        return () => clearTimeout(t);
      } catch {
        w.innerHTML = '<p class="tunggu">Belum bisa dibuka. Periksa internetmu.</p>';
      }
    },
  },

  /* ---------- hafalan ---------- */
  hafalan: {
    judul: 'Hafalan',
    html() {
      return '<div class="hf"></div>';
    },
    async pasang(e) {
      const w = $('.hf', e),
        JEDA = [1, 3, 7, 14, 30, 60];
      let N,
        samar = 0;
      try {
        N = await Data.ambil('surah');
      } catch {
        w.innerHTML = '<p class="tunggu">Belum bisa dibuka. Periksa internetmu.</p>';
        return;
      }
      const q = () => ({ s: 112, a: 1, b: 4, ulang: 3, ...S.hafalan });
      const lukis = async () => {
        const { s, a, b, ulang } = q(),
          h = kini0(),
          d = await Data.ambil('surah/' + s).catch(() => null),
          tiba = Object.entries(S.hafal)
            .filter(([, x]) => x.t <= h)
            .map(([k]) => k.split('-').map(Number));
        if (!d) return (w.innerHTML = '<p class="tunggu">Surah ini belum tersimpan di perangkat.</p>');
        const A = Math.min(a, d.length),
          Z = Math.min(Math.max(A, b), d.length);
        w.innerHTML = `${
          tiba.length
            ? `<section class="mj"><h3>Saatnya mengulang</h3><p class="kecil">Baca tanpa melihat, lalu nilai sendiri.</p><ul>${tiba
                .slice(0, 8)
                .map(
                  ([x, y]) =>
                    `<li><a href="#quran-${x}-${y}">${N[x - 1][0]} ayat ${y}</a><button class="tbl" type="button" data-u="${x}-${y}">Lupa</button><button class="tbl isi" type="button" data-o="${x}-${y}">Lancar</button></li>`,
                )
                .join('')}</ul></section>`
            : ''
        }
        <div class="hf-p"><label><span>Surah</span><select data-s>${N.map((x, i) => `<option value="${i + 1}" ${i + 1 == s ? 'selected' : ''}>${i + 1}. ${x[0]}</option>`).join('')}</select></label><label><span>Dari ayat</span><input type="number" min="1" max="${d.length}" value="${A}" data-a></label><label><span>Sampai</span><input type="number" min="1" max="${d.length}" value="${Z}" data-b></label><label><span>Tiap ayat diputar</span><select data-n>${[1, 3, 5, 7, 10].map((v) => `<option value="${v}" ${v == ulang ? 'selected' : ''}>${v} kali</option>`).join('')}</select></label></div>
        <div class="pilih gulung">${['Lihat semua', 'Samarkan sepertiga', 'Samarkan dua pertiga', 'Tutup semua'].map((t, i) => `<button type="button" data-m="${i}" aria-pressed="${i == samar}">${t}</button>`).join('')}</div>
        <div class="aksi"><button class="tbl isi" type="button" data-main>${ik('putar')}Putar berulang</button></div><p class="kecil">Kata yang tertutup bisa disentuh untuk mengintip.</p>
        <ol class="ayat hfa">${d
          .slice(A - 1, Z)
          .map((x, i) => {
            const n = A + i,
              k = `${s}-${n}`,
              ok = S.hafal[k];
            return `<li data-n="${n}"><p lang="ar" dir="rtl">${x[0]
              .split(' ')
              .map((z, j) => {
                const t = (j * 7 + n * 3) % 3 < samar;
                return `<span class="kt ${t ? 'tutup' : ''}">${z}</span>`;
              })
              .join(
                ' ',
              )} <span>${AR(n)}</span></p><p>${aman(x[1])}</p><button class="tbl ${ok ? '' : 'isi'}" type="button" data-h="${k}">${ok ? 'Sudah hafal, batalkan' : 'Aku sudah hafal'}</button></li>`;
          })
          .join('')}</ol>`;
        const tandai = () => {
          const M = Murottal,
            on = M.main && M.s == s;
          $('[data-main]', w).innerHTML = on ? ik('jeda') + 'Berhenti' : ik('putar') + 'Putar berulang';
          $$('.hfa>li', w).forEach((l) => l.classList.toggle('kini', on && +l.dataset.n == M.a));
        };
        Murottal.saat = tandai;
        tandai();
        w.onclick = (v) => {
          const b = v.target.closest('button'),
            t = v.target.closest('.tutup');
          if (t) return t.classList.toggle('intip');
          if (!b) return;
          const g = b.dataset,
            hf = { ...S.hafal };
          if (g.m) return ((samar = +g.m), lukis());
          if (g.h) {
            hf[g.h] ? delete hf[g.h] : (hf[g.h] = { l: 0, t: h + 1 });
            simpan({ hafal: hf });
            if (hf[g.h]) (Catat.set(h, 'hafalan', 1), kabar('Diingatkan untuk mengulang mulai besok'));
            return lukis();
          }
          if (g.o || g.u) {
            const k = g.o || g.u,
              l = g.o ? Math.min(JEDA.length - 1, hf[k].l + 1) : 0;
            hf[k] = { l, t: h + JEDA[l] };
            simpan({ hafal: hf });
            Catat.set(h, 'hafalan', 1);
            kabar(g.o ? `Diulang lagi ${JEDA[l]} hari lagi` : 'Tidak apa-apa, besok diulang lagi');
            return lukis();
          }
          if ('main' in g) Murottal.main ? Murottal.jeda(true) : Murottal.putar(s, A, Z, { ulang, awal: A });
        };
      };
      w.onchange = (v) => {
        const g = v.target.dataset,
          o = q();
        if ('s' in g) ((o.s = +v.target.value), (o.a = 1), (o.b = Math.min(5, N[o.s - 1][4])));
        if ('a' in g) o.a = Math.max(1, +v.target.value || 1);
        if ('b' in g) o.b = Math.max(1, +v.target.value || 1);
        if ('n' in g) o.ulang = +v.target.value;
        if (o.b < o.a) o.b = o.a;
        if (o.b - o.a > 29) ((o.b = o.a + 29), kabar('Paling banyak 30 ayat sekaligus'));
        Murottal.jeda(true);
        simpan({ hafalan: o });
        lukis();
      };
      await lukis();
      return () => (Murottal.jeda(true), (Murottal.saat = () => {}));
    },
  },

  /* ---------- hijaiyah untuk anak ---------- */
  hijaiyah: {
    judul: 'Belajar hijaiyah',
    html(p) {
      const i = Math.min(27, Math.max(0, (+p[0] || 1) - 1)),
        [a, n] = HIJ[i],
        putus = 'ادذرزو'.includes(a);
      return `<div class="hj2"><div class="hj-t"><canvas aria-label="Tebalkan huruf ${n} dengan jari"></canvas><p>Tebalkan hurufnya dengan jari</p></div><div class="hj-k"><h2>${n}</h2><div class="bentuk">${[
        ['Awal', putus ? a : a + 'ـ'],
        ['Tengah', putus ? 'ـ' + a : 'ـ' + a + 'ـ'],
        ['Akhir', 'ـ' + a],
      ]
        .map(([k, v]) => `<div><b lang="ar">${v}</b><span>${k}</span></div>`)
        .join('')}</div><div class="bentuk">${[
        ['َ', 'fathah'],
        ['ِ', 'kasrah'],
        ['ُ', 'damah'],
      ]
        .map(([v, k]) => `<div><b lang="ar">${a}${v}</b><span>${k}</span></div>`)
        .join(
          '',
        )}</div><div class="aksi"><a class="tbl" href="#hijaiyah-${i ? i : 28}">Sebelumnya</a><button class="tbl" type="button" data-u>Ulangi</button><a class="tbl isi" href="#hijaiyah-${i < 27 ? i + 2 : 1}">Berikutnya</a></div></div><ol class="huruf">${HIJ.map(([x, y], j) => `<li><a href="#hijaiyah-${j + 1}" class="${j == i ? 'kini' : ''} ${S.huruf.includes(j) ? 'bisa' : ''}" lang="ar" aria-label="${y}">${x}</a></li>`).join('')}</ol></div>`;
    },
    async pasang(e, p) {
      const i = Math.min(27, Math.max(0, (+p[0] || 1) - 1)),
        c = $('canvas', e),
        x = c.getContext('2d'),
        T = 460;
      c.width = c.height = T;
      await document.fonts.load('300px Arab', HIJ[i][0]);
      let M,
        isi,
        total = 0,
        kena = 0,
        l = null;
      const m = document.createElement('canvas'),
        y = m.getContext('2d', { willReadFrequently: true });
      m.width = m.height = T;
      const mulai = () => {
        // huruf ditengahkan menurut ukuran aslinya
        y.clearRect(0, 0, T, T);
        y.font = '330px Arab';
        const q = y.measureText(HIJ[i][0]),
          lb = q.actualBoundingBoxLeft + q.actualBoundingBoxRight,
          tg = q.actualBoundingBoxAscent + q.actualBoundingBoxDescent,
          sk = Math.min(1.35, 330 / Math.max(lb, tg));
        y.save();
        y.translate(T / 2, T / 2);
        y.scale(sk, sk);
        y.lineWidth = 20;
        y.lineJoin = 'round';
        y.fillStyle = y.strokeStyle = '#000';
        const px = (q.actualBoundingBoxLeft - q.actualBoundingBoxRight) / 2,
          py = (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2;
        y.strokeText(HIJ[i][0], px, py);
        y.fillText(HIJ[i][0], px, py);
        y.restore();
        M = y.getImageData(0, 0, T, T).data;
        isi = new Uint8Array(T * T);
        total = kena = 0;
        for (let k = 0; k < T * T; k++) if (M[k * 4 + 3] > 90) total++;
        x.globalCompositeOperation = 'source-over';
        x.clearRect(0, 0, T, T);
        x.globalAlpha = 0.16;
        x.drawImage(m, 0, 0);
        x.globalAlpha = 1;
      };
      const oles = (a, b) => {
        const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 6) || 1,
          r = 23;
        for (let k = 0; k <= n; k++) {
          const cx = a[0] + ((b[0] - a[0]) * k) / n,
            cy = a[1] + ((b[1] - a[1]) * k) / n;
          for (let v = -r; v <= r; v++)
            for (let u = -r; u <= r; u++) {
              if (u * u + v * v > r * r) continue;
              const X = Math.round(cx + u),
                Y = Math.round(cy + v),
                z = Y * T + X;
              if (X < 0 || Y < 0 || X >= T || Y >= T || isi[z] || M[z * 4 + 3] <= 90) continue;
              isi[z] = 1;
              kena++;
            }
        }
        // hanya bagian hurufnya yang terwarnai
        x.save();
        x.globalCompositeOperation = 'source-atop';
        x.strokeStyle = '#e6a53a';
        x.lineWidth = r * 2;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(...a);
        x.lineTo(...b);
        x.stroke();
        x.restore();
        if (kena / total > 0.9 && !S.huruf.includes(i)) {
          simpan({ huruf: [...S.huruf, i] });
          Bunyi.kentung(0, 0.6);
          Bunyi.kentung(0.18, 0.8);
          kabar(`Hebat, ${HIJ[i][1]} selesai`);
          $$('.huruf a', e)[i].classList.add('bisa');
        }
      };
      const di = (v) => {
        const r = c.getBoundingClientRect();
        return [((v.clientX - r.left) / r.width) * T, ((v.clientY - r.top) / r.height) * T];
      };
      c.onpointerdown = (v) => (c.setPointerCapture(v.pointerId), (l = di(v)), oles(l, l));
      c.onpointermove = (v) => {
        if (l) {
          const z = di(v);
          oles(l, z);
          l = z;
        }
      };
      c.onpointerup = c.onpointercancel = () => (l = null);
      $('[data-u]', e).onclick = () => (simpan({ huruf: S.huruf.filter((z) => z != i) }), mulai());
      mulai();
    },
  },
});
