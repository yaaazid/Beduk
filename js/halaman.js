/* Halaman selain layar depan. Tiap halaman punya judul, isi (html), dan pasang (memasang kejadian). */
const Catat = {
  hari(h) {
    return S.catat[h] || {};
  },
  set(h, k, v) {
    const c = { ...S.catat, [h]: { ...this.hari(h), [k]: v } };
    if (!v) delete c[h][k];
    simpan({ catat: c });
    if (h == hariIni()) Pelita.lukis();
  },
  jumlah(h) {
    return ['subuh', 'zuhur', 'asar', 'magrib', 'isya'].filter((n) => this.hari(h)[n]).length;
  },
  runtun() {
    let h = hariIni(),
      n = 0;
    if (this.jumlah(h) < 5 && !this.hari(h).uzur) h--;
    // hari uzur dilewati, tidak memutus runtun
    while (this.jumlah(h) == 5 || this.hari(h).uzur) (this.jumlah(h) == 5 && n++, h--);
    return n;
  },
};
const Dibaca = new Set();
const LIMA = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
const AR = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
/** Hari besar berikutnya mulai besok. */
const mendatang = (n, saring = (k) => k.raya) => {
  const r = [];
  for (let h = hariIni() + 1; r.length < n && h < hariIni() + 400; h++) {
    const k = H.keterangan(h, S.geser);
    if (saring(k) && k.raya != 'Hari Tasyrik' && k.raya != 'Idulfitri hari kedua') r.push({ ...k, h });
  }
  return r;
};

/* ---------- lanjutan layar depan ---------- */
const AYAT = [
  [2, 286],
  [94, 5],
  [13, 28],
  [2, 152],
  [65, 3],
  [39, 53],
  [14, 7],
  [3, 139],
  [2, 45],
  [29, 45],
  [16, 97],
  [20, 14],
  [93, 5],
  [40, 60],
  [2, 186],
  [31, 17],
  [17, 23],
  [49, 13],
  [59, 18],
  [8, 46],
  [62, 10],
];
const Lanjut = {
  async lukis() {
    const h = hariIni(),
      t = kini(),
      k = H.keterangan(h + (hijriKini(t).malam ? 1 : 0), S.geser),
      b = H.keterangan(h + 1, S.geser),
      nd = mendatang(3),
      c = Catat.hari(h),
      w = jadwal(h);
    const wkt =
      t < w.zuhur && t > w.subuh
        ? ['pagi', 'Dzikir pagi', 'Dibaca setelah Subuh sampai matahari meninggi']
        : t > w.asar && t < w.isya
          ? ['petang', 'Dzikir petang', 'Dibaca setelah Asar sampai malam']
          : ['salat', 'Dzikir sesudah salat', 'Istighfar, tasbih, tahmid, dan takbir'];
    const puasa = b.puasa.length ? `Besok ${b.puasa.join(' dan ')}` : b.haram ? 'Besok tidak boleh berpuasa' : 'Besok tidak ada puasa sunah khusus';
    $('#lanjut').innerHTML = `
      <div class="l-hari"><h2>${k.raya || (k.puasa[0] ? 'Hari ini ' + k.puasa[0] : 'Hari ini')}</h2><p>${puasa}. Imsak pukul ${pukul(jadwal(h + 1).imsak)}, berbuka pukul ${pukul(jadwal(h + 1).magrib)}.</p>
        <div class="lima" role="group" aria-label="Catatan salat hari ini">${LIMA.map((n) => `<button type="button" data-c="${n}" aria-pressed="${!!c[n]}"><i></i>${namaWaktu(n, h)}</button>`).join('')}</div></div>
      <div class="l-raya">${nd.map((x) => `<a href="#kalender"><b>${angka(x.h - h)}</b><span>hari lagi<strong>${x.raya}</strong>${tulisT(x.h, false)}</span></a>`).join('')}</div>
      <a class="l-dzikir" href="#doa"><h3>${wkt[1]}</h3><p>${wkt[2]}</p></a>
      ${
        H.dariHari(h).w == 5
          ? `<div class="l-jumat"><h3>Hari Jumat</h3>${[
              ['mandi', 'Mandi dan wewangian'],
              ['kahfi', 'Baca Al-Kahfi'],
              ['selawat', 'Perbanyak selawat'],
              ['jumat', 'Datang lebih awal'],
            ]
              .map(([q, n]) => `<button type="button" data-j="${q}" aria-pressed="${!!c[q]}"><i></i>${n}</button>`)
              .join('')}<a class="tbl" href="#quran-18">Buka Al-Kahfi</a></div>`
          : ''
      }
      <div class="l-rasa"><h3>Lagi merasa apa?</h3><div class="rasa-p">${Object.entries(RASA)
        .slice(0, 8)
        .map(([q, x]) => `<a href="#rasa-${q}">${x[0]}</a>`)
        .join('')}</div></div>
      <figure class="l-ayat"></figure>
      <div class="l-hadis"></div>
      <div class="l-pintas">${[
        ['puasa', 'Puasa dan sahur'],
        ['panduan', 'Panduan salat'],
        ['hafalan', 'Hafalan'],
        ['rakaat', 'Penghitung rakaat'],
        ['tasbih', 'Tasbih'],
        ['hijaiyah', 'Hijaiyah anak'],
        ['jadwal', 'Jadwal sebulan'],
        ['zakat', 'Hitung zakat'],
      ]
        .map(([a, n]) => `<a href="#${a}">${ik(a)}${n}</a>`)
        .join('')}</div>
      <footer><p>Beduk menghitung semua jadwal langsung di perangkatmu. Selisih satu atau dua menit dengan masjid sekitar itu wajar, dan awal Ramadan serta hari raya tetap mengikuti sidang isbat.</p><p><a href="https://github.com/fitrahive/dua-dhikr">Teks doa</a>, <a href="https://the-quran-project.github.io">murottal</a>, <a href="https://archive.org/details/adhan.recordings.from.doha.qatar">azan Doha</a>, <a href="https://archive.org/details/AzanZhurMasjidKlcc">azan KLCC</a>, <a href="https://www.geonames.org">nama kota</a>, <a href="https://polyhaven.com">tekstur dan tanaman 3D</a> dari sumber terbuka.</p></footer>`;
    $('.l-dzikir').onclick = () => (Hal.doaTab = wkt[0]);
    $$('[data-j]').forEach((e) => (e.onclick = () => (Catat.set(h, e.dataset.j, c[e.dataset.j] ? 0 : 1), this.lukis())));
    Data.ambil('hadis')
      .then((D) => {
        const i = h % 42,
          e = $('.l-hadis');
        if (e)
          e.innerHTML = `<h3>${aman(D[i][0])}</h3><p>${aman(D[i][2].length > 330 ? D[i][2].slice(0, 320).replace(/ \S*$/, '') + '…' : D[i][2])}</p><a href="#hadis-${i + 1}">Hadis Arbain ke-${i + 1}</a>`;
      })
      .catch(() => {});
    $$('[data-c]').forEach((e) => (e.onclick = () => (Catat.set(h, e.dataset.c, c[e.dataset.c] ? 0 : 1), getar(12), this.lukis())));
    try {
      const [s, a] = AYAT[h % AYAT.length],
        [d, n] = await Promise.all([Data.ambil('surah/' + s), Data.ambil('surah')]),
        f = $('.l-ayat');
      f.innerHTML = `<blockquote lang="ar" dir="rtl">${d[a - 1][0]}</blockquote><p>${aman(d[a - 1][1])}</p><figcaption><a href="#quran-${s}-${a}">${n[s - 1][0]} ayat ${a}</a></figcaption>`;
    } catch {
      $('.l-ayat').remove();
    }
  },
};

const Hal = {
  /* ---------- kalender ---------- */
  kalender: {
    judul: 'Kalender',
    html() {
      Hal.k ||= { mode: 'm', geser: 0, pilih: hariIni() };
      return `<div class="kal"><div class="kal-a"><div class="kal-k"><button type="button" class="bulat" data-g="-1" aria-label="Bulan sebelumnya">${ik('kiri')}</button><h2></h2><button type="button" class="bulat" data-g="1" aria-label="Bulan berikutnya">${ik('kanan')}</button><div class="pilih"><button type="button" data-m="m">Masehi</button><button type="button" data-m="h">Hijriah</button></div></div><div class="kisi"></div></div><aside><div class="kal-h"></div><div class="konversi"><h3>Ubah tanggal</h3><label><span>Masehi</span><input type="date" id="km"></label><div class="hj"><label><span>Tanggal</span><input id="hd" type="number" min="1" max="30"></label><label><span>Bulan</span><select id="hm">${H.BULAN_H.map((b, i) => `<option value="${i}">${b}</option>`).join('')}</select></label><label><span>Tahun</span><input id="hy" type="number"></label></div><p class="kecil">Tersedia untuk ${H.batasHijri()[0]} sampai ${H.batasHijri()[1]} H.</p></div></aside><section class="raya"><h3>Hari besar berikutnya</h3><ul></ul></section></div>`;
    },
    pasang(e) {
      const K = Hal.k,
        isi = () => {
          const p = K.pilih,
            kini0 = hariIni();
          let a, n, jd, sb;
          if (K.mode == 'm') {
            const t = H.dariHari(kini0),
              q = new Date(Date.UTC(t.y, t.m + K.geser, 1));
            a = H.hariKe(q.getUTCFullYear(), q.getUTCMonth(), 1);
            n = new Date(Date.UTC(q.getUTCFullYear(), q.getUTCMonth() + 1, 0)).getUTCDate();
            jd = `${H.BULAN[q.getUTCMonth()]} ${q.getUTCFullYear()}`;
            const x = H.keHijri(a, S.geser),
              y = H.keHijri(a + n - 1, S.geser);
            sb = x && y ? `${H.BULAN_H[x.m]}${x.m != y.m ? ' sampai ' + H.BULAN_H[y.m] : ''} ${y.y} H` : '';
          } else {
            const x = H.keHijri(kini0, S.geser),
              ke = x.y * 12 + x.m + K.geser,
              hy = Math.floor(ke / 12),
              hm = ke % 12;
            a = H.dariHijri(hy, hm, 1, S.geser);
            if (a === null || !H.keHijri(a, S.geser)) return ((K.geser -= Math.sign(K.geser)), isi());
            n = H.keHijri(a, S.geser).n;
            jd = `${H.BULAN_H[hm]} ${hy} H`;
            const s = H.dariHari(a),
              z = H.dariHari(a + n - 1);
            sb = `${H.BULAN[s.m]}${s.m != z.m ? ' sampai ' + H.BULAN[z.m] : ''} ${z.y}`;
          }
          $('h2', e).innerHTML = `${jd}<small>${sb}</small>`;
          $$('[data-m]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.m == K.mode));
          const w0 = H.dariHari(a).w;
          $('.kisi', e).innerHTML =
            H.HARI.map((x) => `<i>${x}</i>`).join('') +
            '<s></s>'.repeat(w0) +
            Array.from({ length: n }, (_, i) => {
              const h = a + i,
                k = H.keterangan(h, S.geser),
                u = K.mode == 'm' ? k.t.d : k.h.d,
                v = K.mode == 'm' ? (k.h ? AR(k.h.d) : '') : k.t.d,
                l = k.puasa.filter((q) => !/Senin|Kamis/.test(q))[0];
              return `<button type="button" data-h="${h}" class="${h == kini0 ? 'kini ' : ''}${h == p ? 'dipilih ' : ''}${k.t.w == 0 || k.libur ? 'merah ' : ''}${k.raya ? 'raya ' : ''}" aria-label="${tulisT(h)}, ${tulisH(k.h)}"><b>${u}</b><em>${v}</em><small>${k.raya || k.libur || l || H.pasaran(h)}</small>${k.puasa.length ? '<u></u>' : ''}</button>`;
            }).join('');
          const k = H.keterangan(p, S.geser),
            j = p - kini0;
          $('.kal-h', e).innerHTML =
            `<p>${j == 0 ? 'Hari ini' : j == 1 ? 'Besok' : j == -1 ? 'Kemarin' : j > 0 ? angka(j) + ' hari lagi' : angka(-j) + ' hari lalu'}</p><h3>${tulisH(k.h) || 'Di luar kalender hijriah'}</h3><p>${H.HARI[k.t.w]} ${H.pasaran(p)}, ${tulisT(p, false)}</p>${[
              k.raya,
              k.libur && k.libur != k.raya ? k.libur : null,
              ...k.puasa,
              k.haram ? 'Tidak boleh berpuasa' : null,
            ]
              .filter(Boolean)
              .map((x) => `<strong>${x}</strong>`)
              .join(
                '',
              )}<dl>${['imsak', 'subuh', 'zuhur', 'asar', 'magrib', 'isya'].map((x) => `<div><dt>${H.NAMA[x]}</dt><dd>${pukul(jadwal(p)[x])}</dd></div>`).join('')}</dl>`;
          const t = k.t;
          $('#km', e).value = `${t.y}-${H.dua(t.m + 1)}-${H.dua(t.d)}`;
          if (k.h) (($('#hd', e).value = k.h.d), ($('#hm', e).value = k.h.m), ($('#hy', e).value = k.h.y));
        };
      const ke = (h) => {
        const a = H.dariHari(h),
          b = H.dariHari(hariIni());
        K.pilih = h;
        if (K.mode == 'm') K.geser = (a.y - b.y) * 12 + a.m - b.m;
        else {
          const x = H.keHijri(h, S.geser),
            y = H.keHijri(hariIni(), S.geser);
          if (x) K.geser = (x.y - y.y) * 12 + x.m - y.m;
        }
        isi();
      };
      e.onclick = (v) => {
        const b = v.target.closest('button');
        if (!b) return;
        if (b.dataset.g) ((K.geser += +b.dataset.g), isi());
        if (b.dataset.m) ((K.mode = b.dataset.m), ke(K.pilih));
        if (b.dataset.h) {
          K.pilih = +b.dataset.h;
          isi();
          $(`[data-h="${K.pilih}"]`, e)?.focus();
        }
      };
      $('#km', e).onchange = (v) => {
        const [y, m, d] = v.target.value.split('-').map(Number);
        if (y > 1900 && y < 2200) ke(H.hariKe(y, m - 1, d));
      };
      const dariH = () => {
        const m = +$('#hm', e).value,
          a = H.dariHijri(+$('#hy', e).value, m, 1, S.geser);
        if (a === null) return kabar(`Tahun hijriah yang tersedia ${H.batasHijri().join(' sampai ')}`);
        ke(a + Math.min(H.keHijri(a, S.geser).n, Math.max(1, +$('#hd', e).value || 1)) - 1);
      };
      for (const i of ['#hd', '#hm', '#hy']) $(i, e).onchange = dariH;
      $('.raya ul', e).innerHTML = mendatang(9, (k) => k.raya || k.puasa.some((x) => /Arafah|Asyura|Tasua/.test(x)))
        .map(
          (x) =>
            `<li><button type="button" data-ke="${x.h}"><b>${x.raya || x.puasa.find((q) => /Arafah|Asyura|Tasua/.test(q))}</b><span>${tulisT(x.h)}</span><em>${angka(x.h - hariIni())} hari</em></button></li>`,
        )
        .join('');
      $$('[data-ke]', e).forEach(
        (b) => (b.onclick = (v) => (v.stopPropagation(), ke(+b.dataset.ke), $('.kal-k', e).scrollIntoView({ behavior: 'smooth', block: 'center' }))),
      );
      isi();
    },
  },

  /* ---------- kiblat ---------- */
  kiblat: {
    judul: 'Kiblat',
    html() {
      const q = H.kiblat(S.kota.la, S.kota.lo),
        h = hariIni(),
        t = kini();
      let r = H.matahariKiblat(h, S.kota, aturan()).filter((x) => x.t > t),
        bs = 0;
      if (!r.length) ((r = H.matahariKiblat(h + 1, S.kota, aturan())), (bs = 1));
      const mata = ['Utara', 'Timur laut', 'Timur', 'Tenggara', 'Selatan', 'Barat daya', 'Barat', 'Barat laut'][Math.round(q.az / 45) % 8];
      const garis = Array.from(
        { length: 72 },
        (_, i) =>
          `<line x1="200" y1="${i % 18 ? (i % 6 ? 30 : 26) : 20}" x2="200" y2="40" transform="rotate(${i * 5} 200 200)" class="${i % 6 ? '' : 'b'}"/>`,
      ).join('');
      return `<div class="kib"><div class="piringan"><svg viewBox="0 0 400 400" role="img" aria-label="Kompas, kiblat ${angka(q.az, 1)} derajat dari utara"><circle cx="200" cy="200" r="192" class="p1"/><circle cx="200" cy="200" r="150" class="p2"/><g id="mawar">${garis}${['U', 'T', 'S', 'B'].map((x, i) => `<text x="200" y="72" transform="rotate(${i * 90} 200 200)" class="${i ? '' : 'u'}">${x}</text>`).join('')}${Array.from({ length: 8 }, (_, i) => `<path d="M200 200L${i % 2 ? '187 176L200 112L213 176' : '180 168L200 88L220 168'}Z" transform="rotate(${i * 45} 200 200)" class="bt${i % 2}"/>`).join('')}<g transform="rotate(${q.az} 200 200)" class="arah"><path d="M200 200V52"/><g transform="translate(200 38)"><path d="M-15-13H15V15H-15Z"/><path d="M-15-5H15" class="emas"/><path d="M3 15V4H10V15" class="emas"/></g></g></g><path d="M200 2l9 17h-18Z" class="jarum"/><circle cx="200" cy="200" r="9" class="pusat"/></svg></div>
      <div class="kib-t"><p class="besar">${angka(q.az, 1)}°</p><h2>${mata}, dihitung dari utara</h2><p id="arahkan">Ka’bah berjarak ${angka(q.km)} km dari ${aman(S.kota.n)}.</p><button class="tbl isi" type="button" id="kompas">Nyalakan kompas</button>
      ${r.length ? `<section><h3>Tanpa kompas, pakai matahari</h3>${r.map((x) => `<p>${bs ? 'Besok p' : 'P'}ukul <b>${pukul(x.t)}</b>, ${x.balik ? 'bayangan benda tegak lurus menunjuk ke kiblat.' : 'matahari tepat berada di arah kiblat.'}</p>`).join('')}</section>` : ''}
      <section><h3>Matahari tepat di atas Ka’bah</h3><p>Dua kali setahun, sekitar 28 Mei pukul ${H.jam(Date.UTC(2027, 4, 28, 9, 18), S.kota.tz)} dan 16 Juli pukul ${H.jam(Date.UTC(2027, 6, 16, 9, 27), S.kota.tz)} ${ZONA[S.kota.tz] || 'waktu setempat'}. Kalau mataharinya terlihat dari tempatmu, arahnya pasti kiblat.</p></section><section><h3>Masjid terdekat</h3><p>Dibuka di Google Maps, di sekitar ${aman(S.kota.n)}.</p><a class="tbl" target="_blank" rel="noopener" href="https://www.google.com/maps/search/masjid/@${S.kota.la},${S.kota.lo},15z">Cari masjid</a></section></div></div>`;
    },
    pasang(e) {
      const q = H.kiblat(S.kota.la, S.kota.lo).az,
        m = $('#mawar', e),
        b = $('#kompas', e),
        a = $('#arahkan', e);
      let v = 0,
        tepat = false,
        dapat = false;
      const baca = (o) => {
        const u = o.webkitCompassHeading ?? (o.absolute && o.alpha !== null ? 360 - o.alpha : null);
        if (u === null || isNaN(u)) return;
        const arah = u + (screen.orientation?.angle || 0);
        dapat = true;
        b.hidden = true;
        v += ((((-arah - v) % 360) + 540) % 360) - 180;
        m.style.transform = `rotate(${v}deg)`;
        const s = ((q - arah + 540) % 360) - 180,
          kini = Math.abs(s) < 4;
        a.textContent = kini ? 'Kamu sudah menghadap kiblat.' : `Putar ke ${s > 0 ? 'kanan' : 'kiri'} ${angka(Math.abs(s))}°.`;
        $('.kib', e)?.classList.toggle('tepat', kini);
        if (kini && !tepat) getar([30, 60, 30]);
        tepat = kini;
      };
      const acara = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      b.onclick = async () => {
        try {
          if (window.DeviceOrientationEvent?.requestPermission && (await DeviceOrientationEvent.requestPermission()) != 'granted')
            return kabar('Izin sensor gerak ditolak');
        } catch {}
        addEventListener(acara, baca);
        setTimeout(() => dapat || kabar('Perangkat ini tidak punya kompas. Pakai cara matahari di bawah.'), 1800);
        a.textContent = 'Pegang HP mendatar, jauhkan dari logam dan magnet.';
      };
      return () => removeEventListener(acara, baca);
    },
  },

  /* ---------- quran ---------- */
  quran: {
    judul: 'Quran',
    html(p) {
      return p[0]
        ? '<div class="baca"><p class="tunggu">Membuka surah</p></div>'
        : `<div class="qur"><div class="cari"><input type="search" placeholder="Cari surah atau arti, misalnya sabar" aria-label="Cari di Quran"></div><div class="khatam"></div><div class="terakhir"></div><ol class="surah"></ol></div>`;
    },
    async pasang(e, p) {
      let N;
      try {
        N = await Data.ambil('surah');
      } catch {
        $('.tunggu', e) && ($('.tunggu', e).textContent = 'Daftar surah belum bisa dibuka. Periksa internetmu.');
        return;
      }
      if (p[0]) return this.baca(e, N, Math.min(114, Math.max(1, +p[0] || 1)), +p[1] || 0);
      const u = $('.surah', e),
        i = $('input', e),
        b = S.baca;
      Khatam.kartu($('.khatam', e));
      $('.terakhir', e).innerHTML =
        (b ? `<a href="#quran-${b[0]}-${b[1]}"><span>Lanjutkan</span><b>${N[b[0] - 1][0]} ayat ${b[1]}</b></a>` : '') +
        S.tanda.map(([s, a]) => `<a href="#quran-${s}-${a}"><span>Ditandai</span><b>${N[s - 1][0]} ayat ${a}</b></a>`).join('');
      const baris = (x, k) =>
        `<li><a href="#quran-${k + 1}"><i>${k + 1}</i><span><b>${x[0]}</b><small>${x[2]}, ${x[4]} ayat, ${x[3] ? 'Makkiyah' : 'Madaniyah'}</small></span><em lang="ar">${x[1]}</em></a></li>`;
      u.innerHTML = N.map(baris).join('');
      let ke = 0;
      i.oninput = async () => {
        const q = i.value.trim().toLowerCase(),
          no = ++ke,
          rapi = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '');
        if (!q) return (u.innerHTML = N.map(baris).join(''));
        const s = N.map((x, k) => [x, k]).filter(
          ([x, k]) => rapi(x[0]).includes(rapi(q) || '~') || x[2].toLowerCase().includes(q) || String(k + 1) == q,
        );
        u.innerHTML = s.map(([x, k]) => baris(x, k)).join('') + (q.length > 2 ? '<li class="tunggu">Mencari di terjemahan</li>' : '');
        if (q.length < 3) return;
        await new Promise((y) => setTimeout(y, 260));
        const r = [];
        for (let k = 1; k <= 114; k += 12) {
          if (no != ke) return;
          const g = await Promise.all(Array.from({ length: Math.min(12, 115 - k) }, (_, j) => Data.ambil('surah/' + (k + j)).catch(() => [])));
          g.forEach((d, j) => d.forEach((y, n) => y[1].toLowerCase().includes(q) && r.push([k + j, n + 1, y[1]])));
          if (r.length > 60) break;
        }
        if (no != ke) return;
        const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        $('.tunggu', u).outerHTML =
          r
            .slice(0, 60)
            .map(
              ([a, n, t]) =>
                `<li><a class="hasil" href="#quran-${a}-${n}"><b>${N[a - 1][0]} ${n}</b><small>${aman(t).replace(re, '<mark>$1</mark>')}</small></a></li>`,
            )
            .join('') || (s.length ? '' : '<li class="kosong">Tidak ada yang cocok. Coba kata lain.</li>');
      };
    },
    async baca(e, N, s, ay) {
      const w = $('.baca', e),
        x = N[s - 1];
      let d;
      try {
        d = await Data.ambil('surah/' + s);
      } catch {
        w.innerHTML = '<p class="tunggu">Surah ini belum tersimpan di perangkat. Sambungkan internet lalu coba lagi.</p>';
        return;
      }
      const QARI = { 1: 'Mishary Alafasy', 2: 'Abu Bakr Al-Shatri', 3: 'Nasser Al-Qatami', 4: 'Yasser Al-Dosari', 5: 'Hani Ar-Rifai' };
      w.innerHTML = `<div class="b-kepala"><a class="bulat" href="#quran" aria-label="Daftar surah">${ik('kiri')}</a><div><h2>${x[0]} <span lang="ar">${x[1]}</span></h2><p>${x[2]}, ${x[4]} ayat</p></div><button class="tbl isi" type="button" data-main>${ik('putar')}Dengarkan</button></div>
        <div class="b-alat"><label>Qari<select data-q>${Object.entries(QARI)
          .map(([k, v]) => `<option value="${k}" ${S.qari == k ? 'selected' : ''}>${v}</option>`)
          .join(
            '',
          )}</select></label><label>Ukuran<input type="range" min="22" max="48" value="${S.arab}" data-u></label><label>Berhenti sendiri<select data-tidur><option value="0">Tidak</option>${[15, 30, 60].map((v) => `<option value="${v}" ${Murottal.tidur == v ? 'selected' : ''}>${v} menit</option>`).join('')}</select></label><label class="cek"><input type="checkbox" ${S.latin ? 'checked' : ''} data-l>Latin</label></div>
        ${s != 1 && s != 9 ? '<p class="basmalah" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>' : ''}<ol class="ayat">${d.map((a, i) => `<li id="a${i + 1}"><p lang="ar" dir="rtl">${a[0]} <span>${AR(i + 1)}</span></p><p class="latin">${aman(a[2])}</p><p>${aman(a[1])}</p><div><button type="button" data-a="${i + 1}" aria-label="Dengarkan ayat ${i + 1}">${ik('putar')}</button><button type="button" data-t="${i + 1}" aria-pressed="${S.tanda.some((q) => q[0] == s && q[1] == i + 1)}" aria-label="Tandai ayat ${i + 1}">${ik('tanda')}</button><button type="button" data-k="${i + 1}" aria-label="Bagikan ayat ${i + 1}">${ik('bagi')}</button></div></li>`).join('')}</ol><div class="b-pindah">${s > 1 ? `<a class="tbl" href="#quran-${s - 1}">${N[s - 2][0]}</a>` : ''}${s < 114 ? `<a class="tbl isi" href="#quran-${s + 1}">${N[s][0]}</a>` : ''}</div>`;
      const gaya = () => (w.style.setProperty('--arab', S.arab + 'px'), w.classList.toggle('berlatin', S.latin));
      gaya();
      $('[data-u]', w).oninput = (v) => (simpan({ arab: +v.target.value }), gaya());
      $('[data-l]', w).onchange = (v) => (simpan({ latin: v.target.checked }), gaya());
      const M = Murottal,
        tb = $('[data-main]', w),
        tanda = () => {
          const on = M.s == s && M.main;
          tb.innerHTML = on ? ik('jeda') + 'Jeda' : ik('putar') + 'Dengarkan';
          $$('.ayat>li', w).forEach((l, i) => l.classList.toggle('kini', M.s == s && M.a == i + 1));
          const l = on && $('#a' + M.a, w),
            r = l && l.getBoundingClientRect();
          if (r && (r.bottom > innerHeight - 90 || r.top < 90)) l.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      M.saat = tanda;
      $('[data-tidur]', w).onchange = (v) => M.tidurkan(+v.target.value);
      $('[data-q]', w).onchange = (v) => (simpan({ qari: +v.target.value }), M.main && M.putar(s, M.a || 1, d.length));
      tb.onclick = () => (M.s == s && M.main ? M.jeda() : M.putar(s, M.s == s && M.a ? M.a : 1, d.length));
      w.onclick = (v) => {
        const b = v.target.closest('[data-a],[data-t],[data-k]');
        if (!b) return;
        if (b.dataset.a) return M.putar(s, +b.dataset.a, d.length);
        if (b.dataset.k) return Kartu.buka(d[b.dataset.k - 1][0], d[b.dataset.k - 1][1], `${x[0]} ayat ${b.dataset.k}`);
        const a = +b.dataset.t,
          ada = S.tanda.some((q) => q[0] == s && q[1] == a);
        simpan({ tanda: ada ? S.tanda.filter((q) => q[0] != s || q[1] != a) : [[s, a], ...S.tanda].slice(0, 12) });
        b.setAttribute('aria-pressed', !ada);
        kabar(ada ? 'Tanda dilepas' : `${x[0]} ayat ${a} ditandai`);
      };
      if (ay) requestAnimationFrame(() => $('#a' + ay, w)?.scrollIntoView({ block: 'center' }));
      // ayat dihitung terbaca kalau berada di tengah layar paling sedikit dua detik
      let tunggu;
      const terbaca = (n) => {
        clearTimeout(tunggu);
        tunggu = setTimeout(() => {
          const h = hariIni(),
            k = `${h}:${s}:${n}`;
          if (Dibaca.has(k)) return;
          Dibaca.add(k);
          Catat.set(h, 'ayat', (Catat.hari(h).ayat || 0) + 1);
        }, 2000);
      };
      const io = new IntersectionObserver(
        (r) => r.forEach((q) => q.isIntersecting && (simpan({ baca: [s, +q.target.id.slice(1)] }), terbaca(q.target.id.slice(1)))),
        {
          rootMargin: '-45% 0px -45% 0px',
        },
      );
      $$('.ayat>li', w).forEach((l) => io.observe(l));
      tanda();
      return () => (io.disconnect(), clearTimeout(tunggu), (M.saat = () => {}));
    },
  },

  /* ---------- doa, dzikir, asmaul husna ---------- */
  doa: {
    judul: 'Doa dan dzikir',
    html() {
      Hal.doaTab ||= 'harian';
      return `<div class="pilih gulung">${Object.entries({
        harian: 'Doa harian',
        pagi: 'Dzikir pagi',
        petang: 'Dzikir petang',
        salat: 'Sesudah salat',
        pilihan: 'Doa pilihan',
        asma: 'Asmaulhusna',
      })
        .map(([k, v]) => `<button type="button" data-tab="${k}">${v}</button>`)
        .join('')}</div><div class="doa"></div>`;
    },
    async pasang(e) {
      const lukis = async () => {
        const t = Hal.doaTab,
          w = $('.doa', e);
        $$('[data-tab]', e).forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.tab == t);
          if (b.dataset.tab == t) b.parentNode.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' });
        });
        w.className = 'doa ' + t;
        try {
          if (t == 'asma') {
            const A = await Data.ambil('asma');
            w.innerHTML = `<ol class="asma">${A.map((x, i) => `<li style="--i:${i % 12}"><small>${i + 1}</small><b lang="ar">${x[0]}</b><span>${x[1]}</span><p>${x[2]}</p></li>`).join('')}</ol>`;
            return;
          }
          const D = (await Data.ambil('doa'))[t],
            hit = ['pagi', 'petang', 'salat'].includes(t);
          w.innerHTML =
            (hit ? `<p class="maju"><i></i><span></span></p>` : '') +
            D.map(
              (x, i) =>
                `<details ${hit || i == 0 ? 'open' : ''}><summary>${aman(x.j)}${hit ? `<small>${aman(x.c)}</small>` : ''}</summary><p class="ar" lang="ar" dir="rtl">${x.a}</p><p class="latin">${aman(x.l)}</p><p>${aman(x.t)}</p>${x.f ? `<p class="kecil">${aman(x.f)}</p>` : ''}<p class="kecil">${aman(x.s)}</p>${hit ? `<button type="button" class="hitung" data-n="${x.n}"><b>${x.n}</b><span>kali lagi</span></button>` : ''}</details>`,
            ).join('');
          if (!hit) return;
          const maju = () => {
            const b = $$('.hitung', w),
              s = b.filter((q) => q.dataset.n == 0).length;
            $('.maju i', w).style.width = (s / b.length) * 100 + '%';
            $('.maju span', w).textContent = `${s} dari ${b.length} selesai`;
          };
          $$('.hitung', w).forEach(
            (b, k, L) =>
              (b.onclick = () => {
                if (b.dataset.n == 0) return;
                const n = --b.dataset.n;
                Bunyi.klik();
                getar(n ? 14 : [30, 40, 30]);
                b.innerHTML = n ? `<b>${n}</b><span>kali lagi</span>` : '<b>Selesai</b>';
                if (!n) {
                  b.classList.add('usai');
                  maju();
                  const d = L[k + 1]?.closest('details');
                  if (d) setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 260);
                  else kabar('Alhamdulillah, semuanya selesai');
                  if (t != 'salat' && $$('.hitung', w).every((q) => q.dataset.n == 0)) Catat.set(hariIni(), t, 1);
                }
              }),
          );
          maju();
        } catch {
          w.innerHTML = '<p class="tunggu">Belum bisa dibuka. Periksa internetmu.</p>';
        }
      };
      $$('[data-tab]', e).forEach((b) => (b.onclick = () => ((Hal.doaTab = b.dataset.tab), lukis(), e.closest('#hal').scrollTo(0, 0))));
      lukis();
    },
  },

  /* ---------- tasbih ---------- */
  tasbih: {
    judul: 'Tasbih',
    html() {
      return `<div class="tas"><div class="pilih gulung">${ZIKIR.map((z, i) => `<button type="button" data-z="${i}">${z[1]}</button>`).join('')}</div><button type="button" id="untai" aria-label="Hitung satu"><canvas></canvas><span><em lang="ar"></em><b></b><small></small></span></button><div class="tas-b"><p id="tas-t"></p><button class="tbl" type="button" id="tas-u">${ik('ulang')}Mulai lagi</button></div></div>`;
    },
    pasang(e) {
      const c = $('canvas', e),
        x = c.getContext('2d'),
        b = $('#untai', e);
      let T = S.tasbih,
        hr = hariIni(),
        pos = T.n,
        mau = T.n,
        jalan = true,
        w,
        h,
        d;
      if (T.k != hr) simpan({ tasbih: (T = { ...T, hari: 0, k: hr }) });
      const ukur = () => {
        d = Math.min(2, devicePixelRatio);
        w = b.clientWidth;
        h = b.clientHeight;
        c.width = w * d;
        c.height = h * d;
      };
      const tulis = () => {
        const z = ZIKIR[T.p];
        $('em', b).textContent = z[0];
        $('b', b).textContent = T.n;
        $('small', b).textContent = z[2] ? `dari ${z[2]}` : 'tanpa batas';
        $('#tas-t', e).innerHTML = `<b>${angka(T.hari)}</b> hari ini, <b>${angka(T.total)}</b> semuanya`;
        $$('[data-z]', e).forEach((q, i) => q.setAttribute('aria-pressed', i == T.p));
        c.dataset.w = z[3];
      };
      const manik = (px, py, r, warna, besar) => {
        x.fillStyle = 'rgba(0,0,0,.28)';
        x.beginPath();
        x.ellipse(px + r * 0.12, py + r * 0.95, r * 0.95, r * 0.4, 0, 0, 7);
        x.fill();
        const g = x.createRadialGradient(px - r * 0.38, py - r * 0.45, r * 0.05, px, py, r * 1.05);
        g.addColorStop(0, warna[0]);
        g.addColorStop(0.35, warna[1]);
        g.addColorStop(0.85, warna[2]);
        g.addColorStop(1, warna[3]);
        x.fillStyle = g;
        x.beginPath();
        x.arc(px, py, r, 0, 7);
        x.fill();
        x.strokeStyle = 'rgba(0,0,0,.16)';
        x.lineWidth = r * 0.05;
        for (let i = 0; i < 3; i++) {
          x.beginPath();
          x.ellipse(px, py, r * (0.3 + i * 0.27), r * 0.97, 0.35, -1.5, 1.5);
          x.stroke();
        }
        x.fillStyle = 'rgba(255,255,255,.55)';
        x.beginPath();
        x.ellipse(px - r * 0.36, py - r * 0.46, r * 0.2, r * 0.11, -0.7, 0, 7);
        x.fill();
        if (besar) {
          x.strokeStyle = '#e2b45c';
          x.lineWidth = r * 0.14;
          x.beginPath();
          x.arc(px, py, r * 1.04, 0, 7);
          x.stroke();
        }
      };
      const KAYU = [
        ['#e9b27a', '#a8642f', '#5d2f13', '#2c1408'],
        ['#bfe3cf', '#3f8f74', '#12493c', '#06211c'],
        ['#ffe6ae', '#cf9433', '#7b4a10', '#3a2006'],
      ];
      const gambar = () => {
        if (!jalan) return;
        requestAnimationFrame(gambar);
        if (Math.abs(mau - pos) < 0.002 && gambar.sudah) return;
        gambar.sudah = 1;
        pos += (mau - pos) * 0.2;
        x.setTransform(d, 0, 0, d, 0, 0);
        x.clearRect(0, 0, w, h);
        // untaian melingkar; manik yang dihitung berpindah melewati celah di bawah
        const R = Math.min(w, h) * 0.425,
          r = R * 0.118,
          cx = w / 2,
          cy = h / 2,
          N = 23,
          jarak = (Math.PI * 2 - 0.5) / N;
        const titik = (i) => {
          const a = Math.PI / 2 + 0.25 + i * jarak;
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        };
        x.strokeStyle = '#7a1f2b';
        x.lineWidth = r * 0.18;
        x.beginPath();
        x.arc(cx, cy, R, 0, 7);
        x.stroke();
        const f = pos - Math.floor(pos),
          s0 = Math.floor(pos);
        for (let i = 0; i <= N; i++) {
          const t = i - f,
            u = t < 0 ? -1 + (1 + t) ** 0.0001 * 1 : t;
          let q = u < 0 ? 0 : u,
            [px, py] = titik(Math.min(N - 0.0, q));
          if (i == 0) {
            // manik yang sedang dihitung meluncur menyeberangi celah
            const a = Math.PI / 2 + 0.25 - f * 0.5;
            px = cx + Math.cos(a) * R;
            py = cy + Math.sin(a) * R + Math.sin(f * Math.PI) * r * 0.5;
          }
          if (i == N && f < 0.01) continue;
          const no = (s0 + i) % 33;
          manik(px, py, r * (no == 0 ? 1.12 : 1), KAYU[T.p % 3], no == 0);
        }
      };
      ukur();
      tulis();
      gambar();
      const hitung = () => {
        const z = ZIKIR[T.p];
        T = { ...T, n: z[2] && T.n >= z[2] ? 1 : T.n + 1, hari: T.hari + 1, total: T.total + 1, k: hr };
        mau++;
        Bunyi.klik();
        if (T.n == z[2]) {
          getar([60, 60, 120]);
          Bunyi.kentung(0.12, 0.5);
          if (T.p < 2) {
            // subhanallah, alhamdulillah, allahuakbar berurutan
            tulis();
            simpan({ tasbih: T });
            Catat.set(hr, 'zikir', T.hari);
            const p = T.p;
            setTimeout(() => T.p == p && T.n == 33 && ((T = { ...T, p: p + 1, n: 0 }), simpan({ tasbih: T }), (gambar.sudah = 0), tulis()), 700);
            return;
          }
          kabar(`${z[2]} kali, selesai`);
        } else getar(12);
        Catat.set(hr, 'zikir', T.hari);
        simpan({ tasbih: T });
        tulis();
        b.classList.remove('kena');
        void b.offsetWidth;
        b.classList.add('kena');
      };
      b.onclick = hitung;
      $$('[data-z]', e).forEach(
        (q) => (q.onclick = () => ((T = { ...T, p: +q.dataset.z, n: 0 }), simpan({ tasbih: T }), (gambar.sudah = 0), tulis())),
      );
      $('#tas-u', e).onclick = () => ((T = { ...T, n: 0 }), simpan({ tasbih: T }), tulis());
      const u = () => (ukur(), (gambar.sudah = 0));
      addEventListener('resize', u);
      return () => ((jalan = false), removeEventListener('resize', u));
    },
  },

  /* ---------- catatan ibadah ---------- */
  catatan: {
    judul: 'Catatan ibadah',
    html() {
      return '<div class="cat"></div>';
    },
    pasang(e) {
      const lukis = () => {
        const h0 = hariIni(),
          w = $('.cat', e),
          hr = Array.from({ length: 7 }, (_, i) => h0 - 6 + i),
          t = Catat.hari(h0),
          awal = h0 - 90 - H.dariHari(h0 - 90).w,
          bln = Array.from({ length: 30 }, (_, i) => Catat.jumlah(h0 - i)).reduce((a, b) => a + b, 0);
        w.innerHTML = `<div class="c-atas"><p><b>${Catat.runtun()}</b>hari berturut-turut lima waktu</p><p><b>${Math.round((bln / 150) * 100)}%</b>salat tercatat, 30 hari terakhir</p><p class="hutang"><b>${S.hutang}</b>hutang puasa <span><button type="button" class="bulat" data-ht="-1" aria-label="Kurangi hutang puasa">−</button><button type="button" class="bulat" data-ht="1" aria-label="Tambah hutang puasa">+</button></span></p></div>
        <div class="gulir"><table><thead><tr><th>Tujuh hari ini</th>${hr.map((h) => `<th class="${h == h0 ? 'kini' : ''}">${H.HARI[H.dariHari(h).w].slice(0, 3)}<b>${H.dariHari(h).d}</b></th>`).join('')}</tr></thead><tbody>${[...LIMA, 'puasa', 'tilawah', 'tahajud', 'duha'].map((n, i) => `<tr class="${i == 5 ? 'pisah' : ''}"><th>${{ puasa: 'Puasa', tilawah: 'Baca Quran' }[n] || H.NAMA[n]}</th>${hr.map((h) => `<td class="${h == h0 ? 'kini' : ''}"><button type="button" data-n="${n}" data-h="${h}" data-v="${Catat.hari(h)[n] || 0}" aria-label="${H.NAMA[n] || n}, ${tulisT(h)}: ${['belum', 'sudah', 'berjemaah'][Catat.hari(h)[n] || 0]}"></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <p class="ket"><i data-v="1"></i>Sudah <i data-v="2"></i>Berjemaah. Tekan sekali lagi untuk mengganti.</p>
        <h3>Tiga bulan terakhir</h3><div class="peta">${Array.from({ length: h0 - awal + 1 }, (_, i) => `<i style="--v:${Catat.jumlah(awal + i)}" title="${tulisT(awal + i)}: ${Catat.jumlah(awal + i)} dari 5"></i>`).join('')}</div>
        <div class="aksi"><button class="tbl" type="button" data-ekspor>Simpan cadangan</button><label class="tbl">Pulihkan cadangan<input type="file" accept="application/json" hidden></label></div><p class="kecil">Catatan hanya tersimpan di perangkat ini.</p>`;
      };
      e.onclick = (v) => {
        const b = v.target.closest('button');
        if (!b) return;
        if (b.dataset.ht) return (simpan({ hutang: Math.max(0, S.hutang + +b.dataset.ht) }), lukis());
        if (b.dataset.n) {
          const k = b.dataset.n,
            h = +b.dataset.h,
            n = ((+b.dataset.v || 0) + 1) % (LIMA.includes(k) ? 3 : 2);
          Catat.set(h, k, n);
          getar(12);
          lukis();
          $(`[data-n="${k}"][data-h="${h}"]`, e).focus();
        }
        if ('ekspor' in b.dataset) {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(
            new Blob(
              [
                JSON.stringify({
                  beduk: 1,
                  catat: S.catat,
                  hutang: S.hutang,
                  tasbih: S.tasbih,
                  tanda: S.tanda,
                  target: S.target,
                  khatam: S.khatam,
                  hafal: S.hafal,
                  renungan: S.renungan,
                }),
              ],
              {
                type: 'application/json',
              },
            ),
          );
          a.download = 'cadangan-beduk.json';
          a.click();
        }
      };
      e.onchange = async (v) => {
        const f = v.target.files?.[0];
        if (!f) return;
        try {
          const d = JSON.parse(await f.text()),
            c = {};
          if (d.beduk != 1) throw 0;
          for (const [h, x] of Object.entries(d.catat || {}))
            if (/^\d{4,6}$/.test(h))
              c[h] = Object.fromEntries(Object.entries(x).filter(([k, n]) => /^[a-z]+$/.test(k) && Number.isInteger(n) && n > 0 && n < 1e5));
          const hf = Object.fromEntries(
              Object.entries(d.hafal || {}).filter(([k, x]) => /^\d{1,3}-\d{1,3}$/.test(k) && Number.isInteger(x?.l) && Number.isInteger(x?.t)),
            ),
            rn = Object.fromEntries(
              Object.entries(d.renungan || {})
                .filter(([k, x]) => /^\d{4,6}$/.test(k) && Array.isArray(x))
                .map(([k, x]) => [k, x.slice(0, 3).map((q) => String(q).slice(0, 600))]),
            );
          simpan({
            hafal: { ...S.hafal, ...hf },
            renungan: { ...S.renungan, ...rn },
            ...(Array.isArray(d.target) ? { target: d.target.filter((k) => TARGET[k]) } : {}),
            ...(Number.isInteger(d.khatam?.hal) && Number.isInteger(d.khatam?.sampai) ? { khatam: d.khatam } : {}),
          });
          simpan({ catat: { ...S.catat, ...c }, hutang: Math.max(0, +d.hutang || S.hutang) });
          lukis();
          kabar('Cadangan dipulihkan');
        } catch {
          kabar('Itu bukan cadangan dari Beduk');
        }
      };
      lukis();
    },
  },

  /* ---------- zakat ---------- */
  zakat: {
    judul: 'Zakat',
    html() {
      Hal.zk ||= 'gaji';
      return `<div class="pilih gulung">${Object.entries({
        gaji: 'Penghasilan',
        harta: 'Tabungan dan emas',
        dagang: 'Perdagangan',
        tani: 'Pertanian',
        fitrah: 'Fitrah',
      })
        .map(([k, v]) => `<button type="button" data-tab="${k}">${v}</button>`)
        .join('')}</div><div class="zak"></div>`;
    },
    pasang(e) {
      const Z = {
        gaji: {
          f: [
            ['emas', 'Harga emas hari ini, per gram'],
            ['gaji', 'Penghasilan sebulan'],
            ['bonus', 'Bonus dan tambahan lain'],
            ['butuh', 'Kebutuhan pokok dan utang jatuh tempo', 1],
          ],
          h: (v) => ({
            n: (v.emas * 85) / 12,
            j: v.gaji + v.bonus - v.butuh,
            p: 0.025,
            a: 'per bulan',
            t: 'Nisabnya setara 85 gram emas setahun, dibagi dua belas bulan. Kadarnya 2,5%.',
          }),
        },
        harta: {
          f: [
            ['emas', 'Harga emas hari ini, per gram'],
            ['gram', 'Emas yang disimpan, gram', 2],
            ['tabung', 'Tabungan, deposito, dan saham'],
            ['utang', 'Utang yang jatuh tempo', 1],
          ],
          h: (v) => ({
            n: v.emas * 85,
            j: v.gram * v.emas + v.tabung - v.utang,
            p: 0.025,
            a: 'per tahun',
            t: 'Dihitung kalau hartanya sudah dimiliki setahun hijriah dan mencapai nilai 85 gram emas.',
          }),
        },
        dagang: {
          f: [
            ['emas', 'Harga emas hari ini, per gram'],
            ['kas', 'Uang kas dan untung'],
            ['stok', 'Nilai stok barang'],
            ['piutang', 'Piutang yang bisa ditagih'],
            ['udagang', 'Utang usaha jatuh tempo', 1],
          ],
          h: (v) => ({
            n: v.emas * 85,
            j: v.kas + v.stok + v.piutang - v.udagang,
            p: 0.025,
            a: 'per tahun',
            t: 'Dihitung dari aset lancar usaha setelah setahun hijriah.',
          }),
        },
        tani: {
          f: [
            ['panen', 'Hasil panen gabah, kilogram', 2],
            ['gabah', 'Harga gabah per kilogram'],
          ],
          c: ['airi', 'Diairi dengan biaya sendiri'],
          h: (v) => ({
            n: 653 * (v.gabah || 1),
            j: v.panen * (v.gabah || 1),
            p: v.airi ? 0.05 : 0.1,
            a: 'tiap panen',
            t: 'Nisabnya 653 kg gabah. Kadarnya 10% kalau memakai air hujan, 5% kalau diairi dengan biaya.',
            kg: v.gabah ? 0 : 1,
          }),
        },
        fitrah: {
          f: [
            ['jiwa', 'Jumlah orang', 2],
            ['beras', 'Harga beras per kilogram'],
          ],
          h: (v) => ({
            n: 0,
            j: v.jiwa * 2.5 * v.beras,
            p: 1,
            a: `untuk ${angka(v.jiwa)} orang`,
            t: `Per orang 2,5 kg atau 3,5 liter beras. Semuanya ${angka(v.jiwa * 2.5, 1)} kg.`,
          }),
        },
      };
      const lukis = () => {
        const z = Z[Hal.zk],
          w = $('.zak', e);
        $$('[data-tab]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab == Hal.zk));
        w.innerHTML = `<form>${z.f.map(([k, n, j]) => `<label><span>${n}</span><div class="${j == 2 ? '' : 'rp'}"><input inputmode="numeric" autocomplete="off" name="${k}" value="${S.zakat[k] ? angka(S.zakat[k], 2) : ''}" placeholder="0"></div></label>`).join('')}${z.c ? `<label class="cek"><input type="checkbox" name="${z.c[0]}" ${S.zakat[z.c[0]] ? 'checked' : ''}>${z.c[1]}</label>` : ''}</form><output></output>`;
        const f = $('form', w),
          hitung = () => {
            const v = {};
            for (const i of $$('input', f))
              v[i.name] = i.type == 'checkbox' ? i.checked : parseFloat(i.value.replace(/\./g, '').replace(',', '.')) || 0;
            simpan({ zakat: { ...S.zakat, ...v } });
            const r = z.h(v),
              kurang = z.f.find(([k]) => ['emas', 'beras'].includes(k) && !v[k]),
              wajib = r.j >= r.n && r.j > 0,
              u = (n) => (r.kg ? angka(n, 1) + ' kg' : rupiah(n));
            $('output', w).innerHTML = kurang
              ? `<p>Zakatmu</p><h2>Isi ${kurang[1].toLowerCase()}</h2><p>${r.t}</p>`
              : `<p>Zakatmu ${r.a}</p><h2>${wajib ? u(r.j * r.p) : r.j > 0 ? 'Belum wajib' : u(0)}</h2>${r.n ? `<div class="nis"><i style="width:${Math.min(100, Math.max(0, (r.j / r.n) * 100))}%"></i></div><p>${u(Math.max(0, r.j))} dari nisab ${u(r.n)}</p>` : ''}<p>${r.t}</p>`;
          };
        f.onsubmit = (v) => v.preventDefault();
        f.oninput = (v) => {
          const i = v.target;
          if (i.type != 'checkbox') {
            const [a, ...b] = i.value.replace(/[^\d,]/g, '').split(',');
            i.value = (a ? Number(a.slice(0, 13)).toLocaleString('id-ID') : '') + (b.length ? ',' + b.join('').slice(0, 2) : '');
          }
          hitung();
        };
        hitung();
      };
      $$('[data-tab]', e).forEach((b) => (b.onclick = () => ((Hal.zk = b.dataset.tab), lukis())));
      lukis();
    },
  },

  /* ---------- jadwal sebulan ---------- */
  jadwal: {
    judul: 'Jadwal sebulan',
    html() {
      Hal.j ||= 0;
      const t = H.dariHari(hariIni()),
        q = new Date(Date.UTC(t.y, t.m + Hal.j, 1)),
        a = H.hariKe(q.getUTCFullYear(), q.getUTCMonth(), 1),
        n = new Date(Date.UTC(q.getUTCFullYear(), q.getUTCMonth() + 1, 0)).getUTCDate(),
        kol = ['imsak', 'subuh', 'terbit', 'duha', 'zuhur', 'asar', 'magrib', 'isya'];
      return `<div class="jad"><div class="kal-k"><button type="button" class="bulat" data-g="-1" aria-label="Bulan sebelumnya">${ik('kiri')}</button><h2>${H.BULAN[q.getUTCMonth()]} ${q.getUTCFullYear()}<small>${aman(S.kota.n)}, metode ${H.METODE[aturan().metode].n}</small></h2><button type="button" class="bulat" data-g="1" aria-label="Bulan berikutnya">${ik('kanan')}</button><div class="aksi"><button class="tbl" type="button" data-cetak>Cetak</button><button class="tbl" type="button" data-ics>Simpan ke kalender</button></div></div><div class="gulir"><table><thead><tr><th>Tanggal</th><th>Hijriah</th>${kol.map((k) => `<th>${H.NAMA[k]}</th>`).join('')}</tr></thead><tbody>${Array.from(
        { length: n },
        (_, i) => {
          const h = a + i,
            w = jadwal(h),
            k = H.keterangan(h, S.geser);
          return `<tr class="${h == hariIni() ? 'kini' : ''} ${k.t.w == 5 ? 'jumat' : ''}"><th>${H.HARI[k.t.w].slice(0, 3)} ${k.t.d}</th><td>${k.h ? k.h.d + ' ' + H.BULAN_H[k.h.m] : ''}</td>${kol.map((q) => `<td>${pukul(w[q])}</td>`).join('')}</tr>`;
        },
      ).join('')}</tbody></table></div></div>`;
    },
    pasang(e) {
      e.onclick = (v) => {
        const b = v.target.closest('button');
        if (!b) return;
        if (b.dataset.g) ((Hal.j += +b.dataset.g), (e.innerHTML = this.html()));
        if ('cetak' in b.dataset) print();
        if ('ics' in b.dataset) Ics.simpan(60);
      };
      $('tr.kini', e)?.scrollIntoView({ block: 'center' });
    },
  },
};
const ZIKIR = [
  ['سُبْحَانَ اللَّهِ', 'Subhanallah', 33],
  ['الْحَمْدُ لِلَّهِ', 'Alhamdulillah', 33],
  ['اللَّهُ أَكْبَرُ', 'Allahuakbar', 33],
  ['أَسْتَغْفِرُ اللَّهَ', 'Astagfirullah', 100],
  ['لَا إِلَٰهَ إِلَّا اللَّهُ', 'La ilaha illallah', 100],
  ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', 'Selawat', 100],
  ['', 'Bebas', 0],
];
const Murottal = {
  s: 0,
  a: 0,
  main: false,
  saat: () => {},
  el: null,
  tidur: 0,
  /** ulang: tiap ayat diputar berapa kali. awal: kalau diisi, rentangnya berputar terus dari ayat itu. */
  putar(s, a, n, { ulang = 1, awal = 0, ke = 1 } = {}) {
    Object.assign(this, { s, a, n, main: true });
    const e = (this.el ||= new Audio());
    e.src = `https://the-quran-project.github.io/Quran-Audio/Data/${S.qari}/${s}_${a}.mp3`;
    e.onended = () => {
      if (ke < ulang) return this.putar(s, a, n, { ulang, awal, ke: ke + 1 });
      if (a < n) return this.putar(s, a + 1, n, { ulang, awal });
      awal ? this.putar(s, awal, n, { ulang, awal }) : this.jeda(true);
    };
    e.onerror = () => (this.jeda(), kabar('Murottal butuh internet'));
    e.play().catch(() => this.jeda());
    if ('mediaSession' in navigator) {
      Data.ambil('surah')
        .then((N) => {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: `${N[s - 1][0]} ayat ${a}`,
            artist: 'Beduk',
            artwork: [{ src: 'img/ikon-512.png', sizes: '512x512', type: 'image/png' }],
          });
        })
        .catch(() => {});
      navigator.mediaSession.setActionHandler('pause', () => this.jeda());
      navigator.mediaSession.setActionHandler('play', () => this.putar(s, this.a || a, n, { ulang, awal }));
      navigator.mediaSession.setActionHandler('nexttrack', () => this.a < n && this.putar(s, this.a + 1, n, { ulang, awal }));
      navigator.mediaSession.setActionHandler('previoustrack', () => this.a > 1 && this.putar(s, this.a - 1, n, { ulang, awal }));
    }
    this.saat();
  },
  tidurkan(menit) {
    this.tidur = menit;
    clearTimeout(this.t);
    if (!menit) return;
    this.t = setTimeout(() => ((this.tidur = 0), this.jeda()), menit * 6e4);
    kabar(`Murottal berhenti ${menit} menit lagi`);
  },
  jeda(habis) {
    this.main = false;
    this.el?.pause();
    if (habis) this.a = 0;
    this.saat();
  },
};
