import shutil,json,os,glob
A='/home/user/beduk/';P='/home/user/beduk-pratinjau/'
os.makedirs(P,exist_ok=True)
for d in('js','css','font','img','lib','audio'):shutil.copytree(A+d,P+d,dirs_exist_ok=True)
os.makedirs(P+'data',exist_ok=True)
for f in glob.glob(A+'data/*.json'):shutil.copy(f,P+'data/')
json.dump({i:json.load(open(f'{A}data/surah/{i}.json')) for i in range(1,115)},open(P+'data/quran.json','w'),ensure_ascii=False,separators=(',',':'))
s=open(A+'index.html').read().replace(',viewport-fit=cover','').replace('<title>Beduk</title>','<title>Beduk</title>\n    <meta name="claude:search" content="Aplikasi Muslim di web: jadwal salat, azan dan alarm, kalender hijriah, arah kiblat, Quran, doa dan dzikir, tasbih, catatan ibadah, zakat. Suasananya surau kayu dengan langit yang mengikuti matahari. Prayer times, adhan, qibla, Hijri calendar.">').replace('    <link rel="manifest" href="manifest.json" />\n','')
s=s.replace('<script src="js/app.js"></script>','''<script>
      // hanya di pratinjau: semua surah dibaca dari satu berkas
      { const f = window.fetch; let q; window.fetch = (u, o) => { const m = /data\\/surah\\/(\\d+)\\.json/.exec(u); if (!m) return f(u, o); q ||= f('data/quran.json').then((r) => r.json()); return q.then((d) => new Response(JSON.stringify(d[m[1]]))); }; }
    </script>
    <script src="js/app.js"></script>''')
open(P+'index.html','w').write(s)
