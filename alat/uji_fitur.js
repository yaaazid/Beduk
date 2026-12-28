const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Jakarta', locale: 'id-ID', permissions: ['notifications'] }),
    p = await c.newPage(),
    e = [];
  p.on('pageerror', (x) => e.push(x.message));
  await p.goto('http://localhost:8250/');
  await p.waitForSelector('.siap', { state: 'attached' });
  const cek = (n, x, d = '') => console.log(x ? 'lolos ' : 'GAGAL ', n, d),
    ev = (f, a) => p.evaluate(f, a),
    ke = async (h) => {
      await ev((h) => (location.hash = h), h);
      await p.waitForTimeout(800);
    };
  cek(
    'runtun melewati hari uzur',
    await ev(() => {
      const h = hariIni(),
        L = { subuh: 1, zuhur: 1, asar: 1, magrib: 1, isya: 1 };
      simpan({ catat: { [h]: L, [h - 1]: { uzur: 1 }, [h - 2]: { uzur: 1 }, [h - 3]: L, [h - 4]: L, [h - 6]: L } });
      return Catat.runtun() == 3 && statistik().panjang == 3;
    }),
  );
  cek(
    'uzur meliburkan target salat',
    await ev(() => {
      const h = hariIni();
      Catat.set(h, 'uzur', 1);
      const a = Pelita.daftar().some((x) => x.k == 'lima');
      Catat.set(h, 'uzur', 0);
      return !a && Pelita.daftar().some((x) => x.k == 'lima');
    }),
  );
  await ev(() => simpan({ khatam: { mulai: hariIni(), sampai: hariIni() + 29, hal: 0, kali: 0 } }));
  await ke('quran');
  cek('khatam 30 hari: 21 halaman', /Halaman 1 sampai 21/.test(await p.textContent('.kh')));
  await p.click('[data-ks]');
  cek('bagian hari ini tidak bertambah', await ev(async () => S.khatam.hal == 21 && (await Khatam.bagian()).b == 21));
  cek(
    'besok lanjut halaman 22',
    await ev(async () => {
      const a = S.khatam;
      simpan({ khatam: { ...a, terakhir: hariIni() - 1 } });
      const b = await Khatam.bagian();
      return b.a == 22;
    }),
  );
  await ke('hafalan');
  await p.click('[data-h="112-1"]');
  await ev(() => {
    const h = { ...S.hafal };
    h['112-1'].t = hariIni();
    simpan({ hafal: h });
  });
  await ke('waktu');
  await ke('hafalan');
  await p.click('[data-o="112-1"]');
  cek('jadwal mengulang 3 hari lagi', await ev(() => S.hafal['112-1'].t - hariIni() == 3));
  await ke('rakaat');
  await p.click('[data-r="4"]');
  await p.click('[data-m]');
  for (let i = 0; i < 5; i++) {
    await p.mouse.click(190, 500);
    await p.mouse.click(195, 505);
    await p.waitForTimeout(1550);
  }
  cek('5 sujud = rakaat ke-3', /Rakaat3sujud kedua/.test(await p.textContent('.rk-l')), await p.textContent('.rk-l'));
  await p.keyboard.press('Escape');
  cek('penghitung tertutup', (await p.locator('.rk-l').count()) == 0);
  await ke('puasa');
  await ev(() => simpan({ alarm: true }));
  const d = await p.getAttribute('[data-s]', 'data-s');
  await p.click(`[data-s="${d}"]`);
  cek(
    'alarm sahur 30 menit sebelum imsak',
    await ev((d) => {
      const x = daftarAlarm(jadwal(+d).imsak - 36e5).find((x) => x.n == 'sahur');
      return x && x.t == jadwal(+d).imsak - 18e5;
    }, d),
  );
  await ev(() => Azan.buka({ n: 'sahur', t: kini(), h: hariIni(), suara: 'mati' }));
  cek('layar sahur', /Waktunya sahur/.test(await p.textContent('#azan')));
  await p.click('[data-stop]');
  await ke('panduan');
  const n = await ev(() =>
    ['Subuh', 'Zuhur', 'Magrib', 'Isya']
      .map(
        (q) =>
          langkahSalat(q, true).filter((x) => x.j.startsWith('Sujud')).length + '/' + langkahSalat(q, true).filter((x) => /Tahiyat/.test(x.j)).length,
      )
      .join(),
  );
  cek('jumlah sujud dan tahiyat', n == '4/1,8/2,6/2,8/2', n);
  await ke('hijaiyah-1');
  const r = await p.locator('.hj-t canvas').boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + 10);
  await p.mouse.down();
  for (let x = -30; x <= 30; x += 15) {
    for (let y = 5; y < r.height; y += 22) await p.mouse.move(r.x + r.width / 2 + x, r.y + y);
  }
  await p.mouse.up();
  cek('menebalkan alif', await ev(() => S.huruf.includes(0)));
  await ke('ibadah-renungan');
  await p.fill('textarea', '<b>sehat</b>');
  await ke('waktu');
  await ke('ibadah-renungan');
  cek('renungan tersimpan apa adanya', (await p.inputValue('textarea')) == '<b>sehat</b>');
  await ke('quran-112');
  for (let i = 1; i <= 3; i++) {
    await ev((i) => document.querySelector('#a' + i).scrollIntoView({ block: 'center' }), i);
    await p.waitForTimeout(2300);
  }
  cek('ayat terbaca dihitung', await ev(() => Catat.hari(hariIni()).ayat >= 2), await ev(() => Catat.hari(hariIni()).ayat));
  console.log(e.join('\n') || 'tanpa galat');
  await b.close();
})();
