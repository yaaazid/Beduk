/* Layar dinding untuk surau dan masjid: jam besar, hitung mundur iqamah, layar gelap saat salat, dan pengaturan lewat remote. */
const LIMAS = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
const jeda = (n) => S.iqm?.[n] ?? S.iqamah;
const SUARA_TV = { azan: 'Azan', beduk: 'Beduk', lonceng: 'Ketukan', senyap: 'Tulisan saja, tanpa suara' };

const Surau = {
  on: false,
  ke: -1,
  async buka() {
    Bunyi.buka();
    this.on = true;
    this.f = '';
    this.m = null;
    Depan.pulang();
    document.documentElement.classList.add('berjam');
    const e = $('#jam');
    e.hidden = false;
    e.innerHTML = `<div class="jm-atas"><h2></h2><p></p></div><div class="jm-angka"><b></b><small></small></div><p class="jm-pesan"></p><p class="jm-info"></p><ol></ol><div class="jm-tb"><button class="tbl" type="button" data-atur>${ik('atur')}Atur layar</button><button class="tbl" type="button" data-keluar>Keluar</button></div>`;
    $('[data-atur]', e).onclick = () => Tv.atur();
    $('[data-keluar]', e).onclick = () => this.tutup();
    this.nama();
    this.info(true);
    this.detik();
    if (!Tv.on) document.documentElement.requestFullscreen?.().catch(() => {});
    const tahan = await Alarm.nyala(true);
    if (!tahan && !Tv.on) kabar('Layar bisa mati sendiri di perangkat ini. Matikan kunci otomatisnya.');
    if (!S.alarm) Tv.on ? (simpan({ alarm: true }), Depan.tombol()) : nyalakanAlarm(true);
  },
  nama() {
    $('#jam h2').textContent = S.surau || 'Surau ' + S.kota.n;
  },
  tutup() {
    this.on = false;
    document.documentElement.classList.remove('berjam');
    $('#jam').hidden = true;
    Alarm.nyala(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  },
  /** Sedang apa sekarang: menunggu iqamah, salat, khutbah, atau biasa. */
  fase(t) {
    const h = H.diZona(t, S.kota.tz).hari,
      w = jadwal(h),
      n = LIMAS.filter((x) => w[x] <= t).pop();
    if (!n) return { j: 'biasa' };
    const lalu = t - w[n],
      jumat = n == 'zuhur' && H.dariHari(h).w == 5;
    if (jumat) return S.gelapSalat && lalu >= 3e5 && lalu < 3e5 + S.lamaJumat * 6e4 ? { j: 'khutbah', n, h } : { j: 'biasa' };
    const iq = jeda(n) * 6e4;
    if (lalu < iq) return { j: 'iqamah', n, h, sisa: iq - lalu };
    if (S.gelapSalat && lalu < iq + S.lamaSalat * 6e4) return { j: 'salat', n, h };
    return { j: 'biasa' };
  },
  /** Pengumuman bergantian. Kalau kosong, diisi ayat pendek dan hitungan ke Ramadan. */
  async info(paksa) {
    const k = Math.floor(kini() / 12000);
    if (k === this.ke && !paksa) return;
    this.ke = k;
    let L = S.info;
    if (!L.length) {
      const [r] = mendatang(1),
        P = [
          [94, 5],
          [2, 152],
          [13, 28],
          [20, 14],
          [2, 45],
          [14, 7],
        ],
        [s, a] = P[k % P.length];
      if (k % 4 == 3 && r) L = [`${r.raya} ${r.h - hariIni() > 1 ? angka(r.h - hariIni()) + ' hari lagi' : 'besok'}`];
      else
        try {
          const [d, N] = await Promise.all([Data.ambil('surah/' + s), Data.ambil('surah')]);
          L = [`${d[a - 1][1]} (${N[s - 1][0]} ayat ${a})`];
        } catch {
          L = [];
        }
    }
    const e = $('.jm-info'),
      x = L.length ? L[k % L.length] : '';
    if (!e || e.textContent === x) return;
    e.classList.add('ganti');
    setTimeout(() => ((e.textContent = x), e.classList.remove('ganti')), 420);
  },
  detik() {
    if (!this.on) return;
    const e = $('#jam'),
      t = kini(),
      z = H.diZona(t, S.kota.tz),
      w = jadwal(z.hari),
      n = berikut(t),
      f = this.fase(t),
      jam = `${H.dua(z.j)}<i>.</i>${H.dua(z.n)}`;
    if (f.j != this.f) {
      // satu ketukan menandai masuk iqamah
      if (this.f == 'iqamah' && f.j != 'biasa' && S.suaraTv != 'senyap') Bunyi.siap() && Bunyi.bunyikan('lonceng', { volume: S.volume });
      this.f = f.j;
      e.dataset.fase = f.j;
      if (f.j == 'salat' || f.j == 'khutbah') $('#azan').hidden = true;
    }
    const iq = f.j == 'iqamah',
      gelap = f.j == 'salat' || f.j == 'khutbah',
      // hanya menulis bagian yang berubah, supaya TV tidak menggambar ulang seluruh layar tiap detik
      isi = (q, x) => {
        const o = $(q, e);
        if (o._x !== x) ((o._x = x), (o.innerHTML = x));
      };
    isi('.jm-angka b', iq ? sisa(f.sisa, true).replace(':', '<i>:</i>') : jam);
    isi('.jm-angka small', iq ? '' : H.dua(z.s));
    isi('.jm-atas p', `${iq ? `${H.dua(z.j)}.${H.dua(z.n)}  /  ` : ''}${tulisT(z.hari)}  /  ${tulisH(hijriKini(t))}`);
    isi(
      '.jm-pesan',
      iq
        ? `Menuju iqamah <b>${namaWaktu(f.n, f.h)}</b>`
        : f.j == 'salat'
          ? 'Luruskan dan rapatkan saf'
          : f.j == 'khutbah'
            ? 'Khutbah Jumat, mohon tenang'
            : `${namaWaktu(n.n, n.h)} <b>${sisa(n.t - t, true)}</b> lagi`,
    );
    isi(
      'ol',
      H.WAKTU.map((q) => {
        const aktif = iq || gelap ? q == f.n : q == n.n && n.h == z.hari;
        return `<li class="${aktif ? 'kini' : ''}"><span>${namaWaktu(q, z.hari)}</span><b>${pukul(w[q])}</b></li>`;
      }).join(''),
    );
    if (!gelap) this.info();
    else $('.jm-info', e).textContent = 'Mohon HP disenyapkan';
    // geser beberapa piksel tiap menit supaya layarnya tidak berbekas
    const m = Math.floor(t / 6e4);
    if (m === this.m) return;
    this.m = m;
    if (Tv.on) Tv.latar(t);
    e.style.setProperty('--gx', [0, 5, 9, 5, 0, -5, -9, -5][m % 8] + 'px');
    e.style.setProperty('--gy', [0, 4, 0, -4][m % 4] + 'px');
  },
};

const Tv = {
  on: new URLSearchParams(location.search).has('tv'),
  /** Link berisi semua pengaturan layar ini. */
  link() {
    const p = new URLSearchParams(),
      k = S.kota;
    p.set('n', S.surau);
    p.set('k', [k.n.replace(/[;]/g, ' '), k.la, k.lo, k.tz, k.neg].join(';'));
    p.set('i', LIMAS.map(jeda).join('.'));
    p.set('c', LIMAS.map((n) => S.koreksi[n] || 0).join('.'));
    p.set('s', S.suaraTv);
    p.set('z', S.muazin);
    p.set('m', S.metode);
    p.set('h', S.geser);
    p.set('l', [S.gelapSalat ? 1 : 0, S.lamaSalat, S.lamaJumat].join('.'));
    if (S.info.length) p.set('t', S.info.join('\n'));
    return new URL('tv/', location.origin + location.pathname.replace(/[^/]*$/, '')).href + '?' + p;
  },
  /** Isi link dipakai sekali, supaya perubahan lewat remote tidak tertimpa saat TV dinyalakan lagi. */
  terapkan() {
    const q = location.search,
      p = new URLSearchParams(q);
    if (!p.has('k') || S.tvLink === q) return;
    const o = { tvLink: q },
      angka2 = (s, a, b) => {
        const L = String(s || '')
          .split('.')
          .map(Number);
        return L.length == 5 && L.every((x) => Number.isInteger(x) && x >= a && x <= b) ? Object.fromEntries(LIMAS.map((n, i) => [n, L[i]])) : null;
      },
      [n, la, lo, tz, neg] = p.get('k').split(';');
    try {
      new Intl.DateTimeFormat('id', { timeZone: tz });
      if (n && Math.abs(+la) <= 90 && Math.abs(+lo) <= 180)
        Object.assign(o, { kota: { n: n.slice(0, 60), w: '', la: +la, lo: +lo, tz, neg: /^[A-Z]{2}$/.test(neg) ? neg : 'ID' }, pilihKota: true });
    } catch {}
    const i = angka2(p.get('i'), 0, 60),
      c = angka2(p.get('c'), -30, 30),
      [g, ls, lj] = (p.get('l') || '').split('.').map(Number);
    if (i) o.iqm = i;
    if (c) o.koreksi = c;
    if (p.has('n')) o.surau = p.get('n').slice(0, 60);
    if (SUARA_TV[p.get('s')]) o.suaraTv = p.get('s');
    if (AZAN[p.get('z')]) o.muazin = p.get('z');
    if (p.get('m') == 'auto' || H.METODE[p.get('m')]) o.metode = p.get('m');
    if (['-1', '0', '1'].includes(p.get('h'))) o.geser = +p.get('h');
    if (ls >= 3 && ls <= 60 && lj >= 10 && lj <= 90) Object.assign(o, { gelapSalat: !!g, lamaSalat: ls, lamaJumat: lj });
    o.info = (p.get('t') || '')
      .split('\n')
      .map((x) => x.trim().slice(0, 160))
      .filter(Boolean)
      .slice(0, 8);
    simpan(o);
  },
  /** Jam TV sering meleset. Dicocokkan dengan jam server, dan hanya dikoreksi kalau bedanya terasa. */
  async cocokkan() {
    try {
      const a = Date.now(),
        r = await fetch('manifest.json?' + a, { method: 'HEAD', cache: 'no-store' }),
        d = Date.parse(r.headers.get('date'));
      if (!d) return;
      const beda = d + 500 - (a + Date.now()) / 2;
      window.GESER = Math.abs(beda) > 15000 ? beda : 0;
      if (window.GESER) kabar(`Jam TV meleset ${sisa(Math.abs(beda))}, sudah disesuaikan`);
      Depan.lukis();
    } catch {}
  },
  /** Chip TV kecil: langit hidup dan halaman lain dimatikan, diganti satu gambar yang sudah jadi. */
  ringankan() {
    document.documentElement.classList.add('tv');
    document.documentElement.dataset.langit = 'malam';
    const diam = () => {};
    for (const n of ['lukis', 'detik', 'tombol']) Depan[n] = diam;
    Pandang.susun = Pandang.tampil = Pelita.lukis = diam;
    Lanjut.lukis = async () => {};
  },
  latar(t) {
    const k = S.kota,
      a = H.matahari(t, k.la, k.lo).alt,
      w = jadwal(H.diZona(t, k.tz).hari),
      pagi = t < (w.terbit + w.magrib) / 2,
      n = a < -14 ? 'isya' : a > 28 ? 'siang' : pagi ? (a < -5 ? 'fajar' : a < 3 ? 'subuh' : 'pagi') : a < -5 ? 'senja' : a < 3 ? 'magrib' : 'sore';
    if (n === this.adegan) return;
    this.adegan = n;
    // diganti setelah gambarnya siap, supaya tidak sempat kosong
    const g = new Image(),
      pakai = () => this.adegan == n && ($('#jam').style.backgroundImage = `url(${g.src})`);
    g.onload = () => (g.decode ? g.decode().then(pakai, pakai) : pakai());
    g.src = `img/tv/${n}.webp`;
  },
  async mulai() {
    if (!this.on) return;
    await Surau.buka();
    this.cocokkan();
    setInterval(() => this.cocokkan(), 216e5);
    this.suara();
    if (!S.pilihKota) this.atur();
    // semua gambar disimpan sekali, supaya tetap ada saat Wi-Fi mati
    setTimeout(
      () => ['isya', 'fajar', 'subuh', 'pagi', 'siang', 'sore', 'magrib', 'senja'].forEach((n) => fetch(`img/tv/${n}.webp`).catch(() => {})),
      15000,
    );
  },
  /** Peramban baru mengizinkan suara setelah satu tombol ditekan. */
  suara() {
    if (Bunyi.siap()) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'jm-suara tbl isi';
    b.innerHTML = `${ik('bel')}Tekan OK di remote supaya azannya bersuara`;
    $('#jam').classList.add('bisu');
    $('#jam ol').before(b);
    const buka = (e) => {
      if (e.key == 'Escape') return;
      Bunyi.buka();
      document.documentElement.requestFullscreen?.().catch(() => {});
      Alarm.nyala(true);
      setTimeout(() => {
        if (!Bunyi.siap()) return;
        b.remove();
        $('#jam').classList.remove('bisu');
        ['keydown', 'pointerdown', 'click'].forEach((k) => removeEventListener(k, buka, true));
      }, 250);
    };
    ['keydown', 'pointerdown', 'click'].forEach((k) => addEventListener(k, buka, true));
    if (!$('#dlg').open) b.focus();
  },
  atur() {
    const pilih = (a, L, v) =>
        `<select ${a}>${L.map(([k, n]) => `<option value="${k}" ${String(k) == String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`,
      menit = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, `${a + i}`]),
      kor = menit(-15, 15).map(([k]) => [k, k > 0 ? '+' + k : '' + k]);
    const d = Dialog.buka(
      `<h2>Layar masjid</h2>
      <section><label><span>Nama masjid atau surau</span><input type="text" maxlength="60" value="${aman(S.surau)}" placeholder="Surau ${aman(S.kota.n)}" data-nama></label>
      <div class="baris"><span>Kota</span><button class="tbl" type="button" data-kota>${ik('titik')}${aman(S.kota.n)}</button></div></section>
      <section><h3>Menit menuju iqamah</h3><div class="koreksi">${LIMAS.map((n) => `<label><span>${H.NAMA[n]}</span>${pilih(`data-iq="${n}"`, menit(0, 45), jeda(n))}</label>`).join('')}</div>
      <label class="cek"><input type="checkbox" data-gelap ${S.gelapSalat ? 'checked' : ''}>Layar digelapkan selama salat dan khutbah</label>
      <div class="dua"><label><span>Lama salat, menit</span>${pilih(
        'data-u="lamaSalat"',
        [5, 7, 10, 12, 15, 20, 30].map((x) => [x, x]),
        S.lamaSalat,
      )}</label><label><span>Lama Jumat, menit</span>${pilih(
        'data-u="lamaJumat"',
        [20, 30, 40, 50, 60].map((x) => [x, x]),
        S.lamaJumat,
      )}</label></div></section>
      <section><h3>Saat masuk waktu</h3><div class="dua"><label><span>Yang diputar</span>${pilih('data-u="suaraTv"', Object.entries(SUARA_TV), S.suaraTv)}</label><label><span>Suara azan</span>${pilih(
        'data-u="muazin"',
        [
          ['doha', 'Muazin di Doha'],
          ['klcc', 'Masjid KLCC'],
        ],
        S.muazin,
      )}</label></div><p class="kecil">Kalau muazinnya azan langsung, pilih "Tulisan saja".</p></section>
      <section><h3>Samakan dengan jadwal masjid</h3><div class="koreksi">${LIMAS.map((n) => `<label><span>${H.NAMA[n]}</span>${pilih(`data-kr="${n}"`, kor, S.koreksi[n] || 0)}</label>`).join('')}</div><p class="kecil">Tambah atau kurangi dalam menit.</p>
      <label class="baris"><span>Tanggal hijriah</span>${pilih(
        'data-u="geser"',
        [
          [-1, 'Mundur 1 hari'],
          [0, 'Ikut Kemenag'],
          [1, 'Maju 1 hari'],
        ],
        S.geser,
      )}</label></section>
      <section><h3>Pengumuman</h3><textarea rows="4" data-info placeholder="Satu baris satu pengumuman, misalnya: Kajian Subuh setiap Ahad">${aman(S.info.join('\n'))}</textarea><p class="kecil">Bergantian tiap 12 detik. Kalau kosong, diisi ayat pendek.</p></section>
      <section><h3>Link TV</h3><p>Buka link ini di TV. Pengaturan di atas langsung terpasang dan layarnya langsung menyala.</p><p class="tv-link"></p><div class="aksi"><button class="tbl isi" type="button" data-salin>Salin link</button>${Surau.on ? '' : '<button class="tbl" type="button" data-coba>Lihat di sini</button>'}</div><p class="kecil">Malas mengetik panjang di TV? Buka <b>${aman(location.host + location.pathname.replace(/[^/]*$/, ''))}tv</b> lalu isi pengaturannya pakai remote.</p></section>`,
      'lebar layar',
    );
    const segar = () => {
      $('.tv-link', d).textContent = this.link();
      if (Surau.on) (Surau.nama(), Surau.info(true), Surau.detik());
    };
    segar();
    d.onchange = d.oninput = (v) => {
      const e = v.target,
        g = e.dataset;
      if ('nama' in g) simpan({ surau: e.value.trim().slice(0, 60) });
      if ('info' in g)
        simpan({
          info: e.value
            .split('\n')
            .map((x) => x.trim().slice(0, 160))
            .filter(Boolean)
            .slice(0, 8),
        });
      if (g.iq) simpan({ iqm: { ...Object.fromEntries(LIMAS.map((n) => [n, jeda(n)])), [g.iq]: +e.value } });
      if (g.kr) (simpan({ koreksi: { ...S.koreksi, [g.kr]: +e.value } }), Depan.lukis());
      if ('gelap' in g) simpan({ gelapSalat: e.checked });
      if (g.u) (simpan({ [g.u]: ['suaraTv', 'muazin'].includes(g.u) ? e.value : +e.value }), g.u == 'geser' && Depan.lukis());
      segar();
    };
    $('[data-kota]', d).onclick = () => {
      d.onchange = d.oninput = null;
      Dialog.kota();
      // kembali ke pengaturan ini setelah kotanya dipilih
      d.addEventListener('close', () => setTimeout(() => this.atur(), 60), { once: true });
    };
    $('[data-salin]', d).onclick = () =>
      navigator.clipboard?.writeText(this.link()).then(
        () => kabar('Link TV disalin'),
        () => kabar('Tekan lama linknya untuk menyalin'),
      );
    const c = $('[data-coba]', d);
    if (c) c.onclick = () => (d.close(), Surau.buka());
    d.onclose = () => (d.onchange = d.oninput = null);
  },
};

/* Remote: panah memindahkan pilihan, OK menekan. */
let tbHilang;
addEventListener(
  'keydown',
  (e) => {
    if (!Surau.on || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)) return;
    const d = $('#dlg'),
      a = document.activeElement,
      ketik = a.matches('input[type=text],input[type=search],textarea');
    if (!d.open && $('#azan').hidden) {
      $('#jam').classList.add('bertombol');
      clearTimeout(tbHilang);
      tbHilang = setTimeout(
        () => ($('#jam').classList.remove('bertombol'), $('#jam').contains(document.activeElement) && document.activeElement.blur()),
        7000,
      );
    }
    if (e.key == 'Enter' || (ketik && /Left|Right/.test(e.key)) || (a.matches('textarea') && a.value.includes('\n'))) return;
    const w = d.open ? d : $('#azan').hidden ? $('#jam') : $('#azan'),
      L = $$('button,input,select,textarea,a[href]', w).filter((x) => !x.disabled && x.offsetParent !== null);
    if (!L.length) return;
    e.preventDefault();
    const i = L.indexOf(a),
      n = /Down|Right/.test(e.key) ? 1 : -1,
      x = L[i < 0 ? 0 : (i + n + L.length) % L.length];
    x.focus();
    x.scrollIntoView({ block: 'center', behavior: 'smooth' });
  },
  true,
);
