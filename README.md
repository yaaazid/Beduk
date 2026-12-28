# Beduk

Jadwal salat dan azan dengan suasana surau kayu Nusantara. Langitnya mengikuti posisi matahari dan fase bulan yang sebenarnya di kotamu.

## Isinya

- **Azan dan alarm.** Dibuka dengan tabuhan beduk, lalu tulisannya mengikuti kalimat yang dikumandangkan. Tiap waktu bisa memakai azan, beduk, ketukan, atau dimatikan. Ada juga imsak, duha, tahajud, dan pengingat lebih awal.
- **Jadwal salat** untuk 1.900 lebih kota dan kecamatan di Indonesia serta 1.100 kota dunia, atau dari lokasimu.
- **Kalender** Masehi, hijriah, dan pasaran Jawa, lengkap dengan hari besar, puasa sunah, dan libur nasional 2027.
- **Kiblat** dengan kompas, atau dengan arah matahari kalau HP-nya tidak punya kompas.
- **Quran** 114 surah dengan terjemahan, latin, pencarian, penanda, dan murottal lima qari.
- **Doa dan dzikir**, Asmaulhusna, **tasbih**, **catatan ibadah**, dan **zakat**.
- **Mode jam surau** untuk layar besar di masjid, dengan hitung mundur iqamah.

Setelah dibuka sekali, semuanya jalan tanpa internet kecuali murottal dan surah yang belum pernah dibuka.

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
| `alat/seni/surau.py` | Adegan surau untuk Blender |
| `alat/` | Pembuat data, ikon, dan uji |

## Sumber

- Doa dan dzikir: [fitrahive/dua-dhikr](https://github.com/fitrahive/dua-dhikr) (MIT) lewat `@guidelightid/doa`
- Asmaulhusna: [wnr-code/asmaul_husna](https://github.com/wnr-code/asmaul_husna) (MIT), latinnya disesuaikan
- Murottal: [The Quran Project](https://the-quran-project.github.io)
- Azan: [Doha, 2013 sampai 2014](https://archive.org/details/adhan.recordings.from.doha.qatar) dan [Masjid KLCC](https://archive.org/details/AzanZhurMasjidKlcc), dirilis pengunggahnya sebagai domain publik
- Kota: [GeoNames](https://www.geonames.org) (CC BY 4.0)
- Tekstur dan tanaman 3D: [Poly Haven](https://polyhaven.com) (CC0). Suara beduk dibuat langsung oleh peramban.
- Huruf: Reem Kufi, Figtree, Scheherazade New (SIL OFL)
