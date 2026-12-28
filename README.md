# Beduk

Jadwal salat dan azan dengan suasana surau kayu Nusantara. Langitnya mengikuti posisi matahari dan fase bulan yang sebenarnya di kotamu.

## Isinya

- **Azan dan alarm.** Dibuka dengan tabuhan beduk, lalu tulisannya mengikuti kalimat yang dikumandangkan. Tiap waktu bisa memakai azan, beduk, ketukan, atau dimatikan. Ada juga imsak, duha, tahajud, dan pengingat lebih awal.
- **Pelita ibadah.** Pilih target harian sendiri. Tiap target yang selesai menyalakan satu pelita di halaman surau. Hari uzur tidak memutus runtun.
- **Khatam dan hafalan.** Pembagian halaman tiap hari, ayat yang diputar berulang, kata yang disamarkan, dan jadwal mengulang.
- **Panduan salat** langkah demi langkah dengan peragaan, semua niat, wudu, salat jenazah, dan aturan safar.
- **Puasa:** hitung mundur berbuka, alarm sahur untuk puasa sunah, hutang puasa, dan fidyah.
- **Hadis Arbain**, ayat sesuai perasaan, renungan malam, penghitung rakaat, hijaiyah untuk anak, dan kartu ayat untuk dibagikan.
- **Jadwal salat** untuk 1.900 lebih kota dan kecamatan di Indonesia serta 1.100 kota dunia, atau dari lokasimu.
- **Kalender** Masehi, hijriah, dan pasaran Jawa, lengkap dengan hari besar, puasa sunah, dan libur nasional 2027.
- **Kiblat** dengan kompas, atau dengan arah matahari kalau HP-nya tidak punya kompas.
- **Quran** 114 surah dengan terjemahan, latin, pencarian, penanda, dan murottal lima qari.
- **Doa dan dzikir**, Asmaulhusna, **tasbih**, **catatan ibadah**, dan **zakat**.
- **Layar masjid** untuk TV: jam besar, hitung mundur iqamah tiap waktu, layar gelap selama salat dan khutbah, serta pengumuman bergantian.

Setelah dibuka sekali, semuanya jalan tanpa internet kecuali murottal dan surah yang belum pernah dibuka.

## Memasang di TV

Buka langsung di peramban TV, jangan lewat cast, supaya tajam dan tidak telat.

- Ketik `yaaazid.github.io/Beduk/tv`, lalu isi pengaturannya pakai remote.
- Atau buat linknya dari HP: **Lainnya**, **Pasang di TV masjid**, **Salin link**. Nama masjid, kota, iqamah, dan pengumumannya ikut terbawa.

Setiap TV dinyalakan, tekan OK sekali supaya azannya bersuara, karena peramban tidak mengizinkan suara sebelum ada tombol yang ditekan.

## Batas alarm di web

Peramban hanya bisa membunyikan azan selama Beduk terbuka. Untuk HP yang terkunci, pakai **Simpan 60 hari ke kalender** di pengaturan: kalender HP yang akan mengingatkan.

## Cara menghitung

- Waktu salat dihitung di perangkat dengan [Adhan](https://github.com/batoulapps/adhan-js). Metode bawaan Indonesia: Subuh 20 derajat, Isya 18 derajat, ditambah ihtiyat. Untuk Jakarta 28 Desember 2026, hasilnya sama dengan jadwal Kemenag.
- Awal bulan hijriah dihitung dengan kriteria MABIMS (tinggi hilal 3 derajat, elongasi 6,4 derajat) lewat `alat/hijri.mjs`, dan cocok dengan 22 tanggal resmi 2024 sampai 2027. Awal Ramadan dan hari raya tetap mengikuti sidang isbat.

## Menjalankan

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tidak ada langkah membangun.

Setiap mengubah berkas, naikkan `VERSI` di `sw.js` supaya pengguna lama mendapat yang baru.

## Susunan

| Berkas | Isi |
| --- | --- |
| `js/hitung.js` | Waktu salat, matahari, bulan, kiblat, hijriah |
| `js/bunyi.js` | Suara beduk, azan, dan alarm |
| `js/langit.js` | Langit WebGL |
| `js/app.js` | Layar depan, azan, jam surau, pengaturan |
| `js/halaman.js` | Kalender, kiblat, Quran, doa, tasbih, catatan, zakat, jadwal |
| `js/tv.js` | Layar masjid, link TV, dan remote |
| `js/ibadah.js` | Target, khatam, hafalan, panduan, puasa, hadis, hijaiyah, kartu |
| `alat/seni/surau.py` | Adegan surau untuk Blender |
| `alat/` | Pembuat data, ikon, dan uji |

## Sumber

- Doa dan dzikir: [fitrahive/dua-dhikr](https://github.com/fitrahive/dua-dhikr) (MIT) lewat `@guidelightid/doa`
- Hadis Arbain: [abdanzamzam/arbain-id](https://github.com/abdanzamzam/arbain-id) (ISC)
- Bacaan salat dicocokkan dengan kitab hadis dari [gadingnst/hadith-api](https://github.com/gadingnst/hadith-api) lewat `alat/panduan.py`
- Asmaulhusna: [wnr-code/asmaul_husna](https://github.com/wnr-code/asmaul_husna) (MIT), latinnya disesuaikan
- Murottal: [The Quran Project](https://the-quran-project.github.io)
- Azan: [Doha, 2013 sampai 2014](https://archive.org/details/adhan.recordings.from.doha.qatar) dan [Masjid KLCC](https://archive.org/details/AzanZhurMasjidKlcc), dirilis pengunggahnya sebagai domain publik
- Kota: [GeoNames](https://www.geonames.org) (CC BY 4.0)
- Tekstur dan tanaman 3D: [Poly Haven](https://polyhaven.com) (CC0). Suara beduk dibuat langsung oleh peramban.
- Huruf: Reem Kufi, Figtree, Scheherazade New (SIL OFL)
