// Memotret pemandangan yang sudah jadi untuk TV: langit, surau, dan penggelapnya disatukan jadi satu gambar per waktu
const { chromium } = require('playwright');
const ADEGAN = { isya: [-25, 0], fajar: [-9, 1], subuh: [-3, 1], pagi: [11, 1], siang: [55, 1], sore: [17, 0], magrib: [-1.5, 0], senja: [-8, 0] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('http://localhost:8250/');
  await p.waitForSelector('.siap', { state: 'attached' });
  await p.addStyleTag({
    content:
      '#atas,#dok,#kunang,#halaman,#kabar{display:none!important}#utama{visibility:hidden}#dunia::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(rgba(4,12,20,.46),rgba(4,12,20,.10) 45%,rgba(4,12,20,.66))}',
  });
  // fase bulan berganti tiap malam, jadi bulannya tidak ikut difoto
  await p.evaluate(() => {
    const asli = Langit.atur;
    Langit.atur = (o) => asli({ ...o, B: [0.5, -1] });
  });
  for (const [n, [alt, pagi]] of Object.entries(ADEGAN)) {
    await p.evaluate(
      ([alt, pagi]) => {
        const h = hariIni(),
          w = jadwal(h),
          tengah = (w.terbit + w.magrib) / 2,
          a = pagi ? tengah - 432e5 : tengah,
          b2 = pagi ? tengah : tengah + 432e5;
        let t = a,
          d = 1e9;
        for (let x = a; x < b2; x += 6e4) {
          const e = Math.abs(H.matahari(x, S.kota.la, S.kota.lo).alt - alt);
          if (e < d) ((d = e), (t = x));
        }
        lihat = t;
        Depan.lukis();
      },
      [alt, pagi],
    );
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `/home/user/berita/r/latar_${n}.png` });
    console.log(n);
  }
  await b.close();
})();
