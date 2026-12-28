// Uji layar TV: link, remote, urutan azan sampai salat, dan jam yang meleset
const { chromium } = require('playwright');
const U = process.env.URL || 'http://localhost:8250/',
  R = process.env.FOTO || '/home/user/berita/r/tv_';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const cek = (n, x, d = '') => console.log(x ? 'lolos ' : 'GAGAL ', n, d);
  const buka = async (q, w = 1920, h = 1080) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Jakarta', locale: 'id-ID' }),
      p = await c.newPage();
    p.e = [];
    p.on('pageerror', (x) => p.e.push(x.message));
    await p.goto(U + q);
    await p.waitForSelector('.siap', { state: 'attached', timeout: 20000 });
    await p.waitForTimeout(1500);
    return p;
  };
  // loncat ke d milidetik sesudah waktu k
  const loncat = (p, k, d, hari = 0) => p.evaluate(([k, d, hari]) => (window.GESER = jadwal(H.diZona(Date.now(), S.kota.tz).hari + hari)[k] + d - Date.now()), [k, d, hari]);
  const q = 'tv/?n=' + encodeURIComponent('Masjid <b>Al-Ikhlas</b>') + '&k=Malang;-7.98;112.63;Asia/Jakarta;ID&i=15.10.10.5.12&c=0.2.0.-1.0&s=beduk&z=doha&m=auto&h=0&l=1.10.40&t=' + encodeURIComponent('Kajian Subuh setiap Ahad\nKas masjid Rp4.250.000');
  await Promise.all([
    (async () => {
      const p = await buka(q);
      cek('link langsung ke jam surau', (await p.isVisible('#jam')) && /\?tv/.test(p.url()));
      cek('nama tampil apa adanya', (await p.textContent('#jam h2')) == 'Masjid <b>Al-Ikhlas</b>');
      cek('kota dan iqamah terpasang', await p.evaluate(() => S.kota.n == 'Malang' && jeda('magrib') == 5 && S.koreksi.zuhur == 2 && S.koreksi.magrib == -1));
      cek('ajakan menekan OK', await p.isVisible('.jm-suara'));
      await loncat(p, 'asar', 36e5);
      await p.waitForTimeout(2500);
      await p.screenshot({ path: R + '0.png' });
      await p.keyboard.press('Enter');
      await p.waitForTimeout(1200);
      cek('suara tersambung setelah OK', (await p.evaluate(() => Bunyi.siap())) && !(await p.locator('.jm-suara').count()));
      await loncat(p, 'magrib', -2000);
      await p.waitForTimeout(3600);
      cek('layar azan muncul', await p.isVisible('#azan'), await p.textContent('#azan h2'));
      await p.screenshot({ path: R + '1.png' });
      await p.waitForTimeout(15000);
      cek('layar azan menutup sendiri', await p.isHidden('#azan'));
      cek('hitung mundur iqamah', (await p.evaluate(() => document.querySelector('#jam').dataset.fase)) == 'iqamah', await p.textContent('.jm-angka'));
      await p.screenshot({ path: R + '2.png' });
      await loncat(p, 'magrib', 5 * 6e4 + 3000);
      await p.waitForTimeout(2600);
      cek('gelap saat salat', (await p.evaluate(() => document.querySelector('#jam').dataset.fase)) == 'salat', await p.textContent('.jm-pesan'));
      await p.screenshot({ path: R + '3.png' });
      await loncat(p, 'magrib', 16 * 6e4);
      await p.waitForTimeout(1600);
      cek('kembali biasa', (await p.evaluate(() => document.querySelector('#jam').dataset.fase)) == 'biasa');
      const j = await p.evaluate(() => (5 - H.dariHari(hariIni()).w + 7) % 7 || 7);
      await loncat(p, 'zuhur', 20 * 6e4, j);
      await p.waitForTimeout(1600);
      cek('khutbah Jumat', (await p.evaluate(() => document.querySelector('#jam').dataset.fase)) == 'khutbah');
      // perubahan lewat remote tidak tertimpa link yang sama
      await p.evaluate(() => simpan({ surau: 'Masjid Baru' }));
      await p.goto(U + q);
      await p.waitForSelector('.siap', { state: 'attached' });
      await p.waitForTimeout(1200);
      cek('perubahan bertahan saat dinyalakan lagi', (await p.textContent('#jam h2')) == 'Masjid Baru');
      cek('tanpa galat', !p.e.length, p.e.join());
    })(),
    (async () => {
      const p = await buka('tv/', 960, 540);
      cek('TV baru: pengaturan terbuka', await p.isVisible('#dlg'));
      await p.waitForTimeout(400);
      for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowDown');
      cek('remote memindahkan pilihan', await p.evaluate(() => document.querySelector('#dlg').contains(document.activeElement)), await p.evaluate(() => document.activeElement.outerHTML.slice(0, 50)));
      await p.screenshot({ path: R + '4.png' });
      await p.click('[data-kota]');
      await p.waitForTimeout(700);
      await p.fill('dialog input[type=search]', 'surabaya');
      await p.waitForTimeout(500);
      await p.click('.daftar button');
      await p.waitForTimeout(700);
      cek('kembali ke pengaturan setelah pilih kota', (await p.isVisible('[data-nama]')) && (await p.evaluate(() => S.kota.n)) == 'Surabaya');
      await p.keyboard.press('Escape');
      await p.waitForTimeout(500);
      cek('Kembali tidak keluar dari layar TV', await p.isVisible('#jam'));
      await p.screenshot({ path: R + '5.png' });
      await p.keyboard.press('ArrowDown');
      await p.waitForTimeout(300);
      cek('tombol muncul saat remote ditekan', await p.evaluate(() => document.querySelector('#jam').classList.contains('bertombol')));
      cek('tanpa galat (2)', !p.e.length, p.e.join());
    })(),
    (async () => {
      const p = await buka('', 390, 844);
      await p.evaluate(() => Tv.atur());
      await p.fill('[data-nama]', 'Musala An-Nur');
      const l = await p.textContent('.tv-link');
      cek('link dibuat dari HP', /\/tv\/\?n=Musala\+An-Nur&k=Jakarta/.test(l), l.length + ' huruf');
      await p.screenshot({ path: R + '6.png' });
      const r = await buka(l.replace(U, ''), 1280, 720);
      cek('link itu terbaca di TV', (await r.textContent('#jam h2')) == 'Musala An-Nur');
      await r.screenshot({ path: R + '7.png' });
      await r.route('**/manifest.json?*', (x) => x.fulfill({ status: 200, headers: { date: new Date(Date.now() + 4 * 6e4).toUTCString() }, body: '' }));
      await r.evaluate(() => Tv.cocokkan());
      cek('jam TV yang telat 4 menit dibetulkan', await r.evaluate(() => Math.abs(window.GESER - 24e4) < 2000));
      cek('tanpa galat (3)', !p.e.length && !r.e.length, [...p.e, ...r.e].join());
    })(),
  ]);
  await b.close();
})();
