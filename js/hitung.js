/* Semua hitungan: waktu salat, posisi matahari dan bulan, kiblat, kalender hijriah, pasaran. Tidak butuh internet. */
const Hitung = (() => {
  const RAD = Math.PI / 180;
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
  const BULAN_H = [
    'Muharam',
    'Safar',
    'Rabiulawal',
    'Rabiulakhir',
    'Jumadilawal',
    'Jumadilakhir',
    'Rajab',
    'Syakban',
    'Ramadan',
    'Syawal',
    'Zulkaidah',
    'Zulhijah',
  ];
  const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
  const WAKTU = ['subuh', 'terbit', 'zuhur', 'asar', 'magrib', 'isya'];
  const NAMA = {
    imsak: 'Imsak',
    subuh: 'Subuh',
    terbit: 'Terbit',
    duha: 'Duha',
    zuhur: 'Zuhur',
    asar: 'Asar',
    magrib: 'Magrib',
    isya: 'Isya',
    tahajud: 'Tahajud',
    sahur: 'Sahur',
  };
  // tambah = kehati-hatian (ihtiyat) dalam menit
  const METODE = {
    kemenag: { n: 'Kemenag RI', f: 20, i: 18, tambah: 2, zuhur: 3, magrib: 3, terbit: 4 },
    muhammadiyah: { n: 'Muhammadiyah', f: 18, i: 18, tambah: 2 },
    singapura: { n: 'MUIS Singapura, JAKIM Malaysia', f: 20, i: 18, tambah: 1 },
    mwl: { n: 'Liga Muslim Dunia', f: 18, i: 17, tambah: 0 },
    makkah: { n: 'Umm al-Qura, Makkah', f: 18.5, menitIsya: 90, tambah: 0 },
    mesir: { n: 'Mesir', f: 19.5, i: 17.5, tambah: 0 },
    isna: { n: 'ISNA, Amerika Utara', f: 15, i: 15, tambah: 0 },
    karachi: { n: 'Karachi', f: 18, i: 18, tambah: 0 },
  };
  const metodeNegara = (n) =>
    ({
      ID: 'kemenag',
      SG: 'singapura',
      MY: 'singapura',
      BN: 'singapura',
      SA: 'makkah',
      EG: 'mesir',
      US: 'isna',
      CA: 'isna',
      PK: 'karachi',
      IN: 'karachi',
      BD: 'karachi',
    })[n] || 'mwl';

  /* ---------- tanggal: disimpan sebagai jumlah hari sejak 1970 ---------- */
  const hariKe = (y, m, d) => Math.round(Date.UTC(y, m, d) / 864e5);
  const dariHari = (h) => {
    const t = new Date(h * 864e5);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), w: t.getUTCDay() };
  };
  const pasaran = (h) => PASARAN[(((h - hariKe(1945, 7, 17)) % 5) + 5) % 5]; // 17 Agustus 1945: Jumat Legi
  const fz = {};
  /** Jam dinding di zona waktu kota. */
  const diZona = (ms, tz) => {
    const f = (fz[tz] ||= new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    }));
    const o = {};
    for (const p of f.formatToParts(ms)) o[p.type] = +p.value;
    return { y: o.year, m: o.month - 1, d: o.day, j: o.hour, n: o.minute, s: o.second, hari: hariKe(o.year, o.month - 1, o.day) };
  };
  const dua = (n) => String(n).padStart(2, '0');
  const jam = (ms, tz) => {
    const t = diZona(ms, tz);
    return dua(t.j) + '.' + dua(t.n);
  };

  /* ---------- hijriah ---------- */
  let H = null; // [hari pertama, tahun, bulan]
  const muatHijri = (t) => {
    H = [];
    let h = Date.parse(t.mulai) / 864e5,
      y = t.y,
      m = 0;
    for (const c of t.l) {
      H.push([h, y, m]);
      h += 29 + +c;
      if (++m > 11) ((m = 0), y++);
    }
    H.push([h, y, m]);
  };
  const keHijri = (hari, geser = 0) => {
    const x = hari + geser;
    let a = 0,
      b = H.length - 2;
    if (x < H[0][0] || x >= H[H.length - 1][0]) return null;
    while (a < b) {
      const c = (a + b + 1) >> 1;
      H[c][0] <= x ? (a = c) : (b = c - 1);
    }
    return { d: x - H[a][0] + 1, m: H[a][2], y: H[a][1], n: H[a + 1][0] - H[a][0], ke: a };
  };
  const dariHijri = (y, m, d, geser = 0) => {
    const r = H.find((q) => q[1] == y && q[2] == m);
    return r ? r[0] + d - 1 - geser : null;
  };
  const batasHijri = () => [H[0][1], H[H.length - 2][1]];

  /* ---------- matahari dan bulan ---------- */
  const matahari = (ms, la, lo) => {
    const n = ms / 864e5 + 2440587.5 - 2451545,
      g = (357.529 + 0.98560028 * n) * RAD,
      q = 280.459 + 0.98564736 * n;
    const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD,
      e = (23.439 - 0.00000036 * n) * RAD;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)),
      de = Math.asin(Math.sin(e) * Math.sin(L));
    const ha = ((280.46061837 + 360.98564736629 * n + lo) * RAD - ra) % (2 * Math.PI),
      p = la * RAD;
    const alt = Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(de) * Math.cos(p) - Math.sin(p) * Math.cos(ha));
    return { alt: alt / RAD, az: (az / RAD + 360) % 360, bujur: (L / RAD) % 360 };
  };
  /** Umur bulan 0..1: 0 bulan baru, 0,5 purnama. */
  const faseBulan = (ms) => {
    const T = (ms / 864e5 + 2440587.5 - 2451545) / 36525;
    const D = 297.8502 + 445267.1115 * T,
      M = 357.5291 + 35999.0503 * T,
      Mm = 134.9634 + 477198.8676 * T,
      F = 93.2721 + 483202.0175 * T,
      s = (x) => Math.sin(x * RAD);
    const e = D + 6.289 * s(Mm) + 1.274 * s(2 * D - Mm) + 0.658 * s(2 * D) - 0.186 * s(M) + 0.214 * s(2 * Mm) - 0.114 * s(2 * F) - 2.1 * s(M) + 0.0;
    return (((e / 360) % 1) + 1) % 1;
  };

  /* ---------- waktu salat ---------- */
  const simpan = new Map();
  const waktu = (hari, k, a) => {
    const kunci = [hari, k.la, k.lo, a.metode, a.asar, JSON.stringify(a.koreksi || {})].join();
    if (simpan.has(kunci)) return simpan.get(kunci);
    const t = dariHari(hari),
      M = METODE[a.metode] || METODE.kemenag,
      p = new adhan.CalculationParameters('Other', M.f, M.i || 0, M.menitIsya || 0);
    p.madhab = a.asar == 'hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    p.highLatitudeRule = adhan.HighLatitudeRule.recommended(new adhan.Coordinates(k.la, k.lo));
    p.rounding = M.tambah ? adhan.Rounding.Up : adhan.Rounding.Nearest;
    const q = new adhan.PrayerTimes(new adhan.Coordinates(k.la, k.lo), new Date(t.y, t.m, t.d), p);
    const m = 6e4,
      h = M.tambah,
      x = (n) => ((a.koreksi || {})[n] || 0) * m;
    const o = {
      subuh: +q.fajr + h * m + x('subuh'),
      terbit: +q.sunrise - (M.terbit || h) * m,
      zuhur: +q.dhuhr + (M.zuhur || h || 1) * m + x('zuhur'),
      asar: +q.asr + h * m + x('asar'),
      magrib: +q.maghrib + (M.magrib || h) * m + x('magrib'),
      isya: +q.isha + h * m + x('isya'),
    };
    o.imsak = o.subuh - 10 * m;
    o.duha = o.terbit + 20 * m;
    if (simpan.size > 900) simpan.clear();
    simpan.set(kunci, o);
    return o;
  };
  /** Awal sepertiga malam terakhir, dari magrib kemarin sampai subuh hari ini. */
  const sepertiga = (hari, k, a) => {
    const m = waktu(hari - 1, k, a).magrib,
      s = waktu(hari, k, a).subuh;
    return s - (s - m) / 3;
  };

  /* ---------- kiblat ---------- */
  const KABAH = [21.42252, 39.82621];
  const kiblat = (la, lo) => {
    const p = la * RAD,
      q = KABAH[0] * RAD,
      d = (KABAH[1] - lo) * RAD;
    const az = Math.atan2(Math.sin(d), Math.cos(p) * Math.tan(q) - Math.sin(p) * Math.cos(d)) / RAD;
    const c = Math.acos(Math.min(1, Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(d)));
    return { az: (az + 360) % 360, km: c * 6371 };
  };
  /** Jam saat matahari tepat di arah kiblat, atau tepat membelakanginya. */
  const matahariKiblat = (hari, k, a) => {
    const w = waktu(hari, k, a),
      az = kiblat(k.la, k.lo).az,
      r = [];
    const beda = (x, y) => ((x - y + 540) % 360) - 180;
    for (const [balik, sasaran] of [
      [0, az],
      [1, (az + 180) % 360],
    ]) {
      let s = null;
      for (let t = w.terbit + 12e5; t < w.magrib - 12e5; t += 6e4) {
        const m = matahari(t, k.la, k.lo),
          b = beda(m.az, sasaran);
        if (s !== null && Math.abs(b) < 20 && s * b <= 0 && m.alt < 82) {
          r.push({ t, balik, alt: m.alt });
          break;
        }
        s = b;
      }
    }
    return r.sort((x, y) => x.t - y.t);
  };

  /* ---------- hari besar ---------- */
  const HB = {
    '0-1': ['Tahun Baru Hijriah', 'raya'],
    '0-9': ['Puasa Tasua', 'puasa'],
    '0-10': ['Puasa Asyura', 'puasa'],
    '2-12': ['Maulid Nabi', 'raya'],
    '6-27': ['Isra Mikraj', 'raya'],
    '7-15': ['Nisfu Syakban', 'raya'],
    '8-1': ['Awal Ramadan', 'raya'],
    '8-17': ['Nuzululquran', 'raya'],
    '9-1': ['Idulfitri', 'raya'],
    '9-2': ['Idulfitri hari kedua', 'raya'],
    '11-8': ['Puasa Tarwiyah', 'puasa'],
    '11-9': ['Puasa Arafah', 'puasa'],
    '11-10': ['Iduladha', 'raya'],
    '11-11': ['Hari Tasyrik', 'raya'],
    '11-12': ['Hari Tasyrik', 'raya'],
    '11-13': ['Hari Tasyrik', 'raya'],
  };
  const LIBUR = {
    '2026-12-24': 'Cuti bersama Natal',
    '2026-12-25': 'Hari Raya Natal',
    '2027-01-01': 'Tahun Baru Masehi',
    '2027-01-05': 'Isra Mikraj',
    '2027-02-05': 'Cuti bersama Imlek',
    '2027-02-06': 'Tahun Baru Imlek',
    '2027-03-08': 'Hari Suci Nyepi',
    '2027-03-09': 'Cuti bersama Idulfitri',
    '2027-03-10': 'Idulfitri',
    '2027-03-11': 'Idulfitri',
    '2027-03-12': 'Cuti bersama Idulfitri',
    '2027-03-15': 'Cuti bersama Idulfitri',
    '2027-03-25': 'Cuti bersama Wafat Yesus Kristus',
    '2027-03-26': 'Wafat Yesus Kristus',
    '2027-03-28': 'Paskah',
    '2027-05-01': 'Hari Buruh',
    '2027-05-06': 'Kenaikan Yesus Kristus',
    '2027-05-17': 'Iduladha',
    '2027-05-18': 'Cuti bersama Iduladha',
    '2027-05-19': 'Cuti bersama Waisak',
    '2027-05-20': 'Hari Raya Waisak',
    '2027-06-01': 'Hari Lahir Pancasila',
    '2027-06-06': 'Tahun Baru Hijriah',
    '2027-08-15': 'Maulid Nabi',
    '2027-08-17': 'Hari Kemerdekaan',
    '2027-12-24': 'Cuti bersama Natal',
    '2027-12-25': 'Hari Raya Natal',
    '2027-12-26': 'Isra Mikraj',
  };
  /** Keterangan satu hari: hari besar, puasa sunah, dan libur. */
  const keterangan = (hari, geser = 0) => {
    const t = dariHari(hari),
      h = keHijri(hari, geser),
      r = { raya: null, puasa: [], libur: LIBUR[`${t.y}-${dua(t.m + 1)}-${dua(t.d)}`] || null, haram: false, h, t };
    if (!h) return r;
    const e = HB[h.m + '-' + h.d];
    r.haram = (h.m == 9 && h.d == 1) || (h.m == 11 && h.d >= 10 && h.d <= 13);
    if (e) e[1] == 'raya' ? (r.raya = e[0]) : r.puasa.push(e[0]);
    if (h.m == 8) r.puasa.push('Puasa Ramadan');
    else if (!r.haram) {
      if (h.d >= 13 && h.d <= 15) r.puasa.push('Ayamulbid');
      if (h.m == 9 && h.d > 1) r.puasa.push('Puasa Syawal');
      if (t.w == 1 || t.w == 4) r.puasa.push('Puasa ' + HARI[t.w]);
    }
    return r;
  };
  return {
    RAD,
    HARI,
    BULAN,
    BULAN_H,
    WAKTU,
    NAMA,
    METODE,
    metodeNegara,
    hariKe,
    dariHari,
    pasaran,
    diZona,
    dua,
    jam,
    muatHijri,
    keHijri,
    dariHijri,
    batasHijri,
    matahari,
    faseBulan,
    waktu,
    sepertiga,
    kiblat,
    matahariKiblat,
    keterangan,
  };
})();
if (typeof module !== 'undefined') module.exports = Hitung;
