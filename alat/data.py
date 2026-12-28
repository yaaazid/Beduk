import json,os,re,subprocess
B='/home/user/quran-app-flutter/assets/data/';O='../data/';os.makedirs(O+'surah',exist_ok=True)
g=lambda p:json.load(open(p));w=lambda p,d:json.dump(d,open(O+p,'w'),ensure_ascii=False,separators=(',',':'))
ar,idn,la=g(B+'arab.json'),g(B+'id.json'),g(B+'latin.json')
for i in range(114):
    assert len(ar[i])==len(idn[i])==len(la[i]);w(f'surah/{i+1}.json',[[a,t,l] for a,t,l in zip(ar[i],idn[i],la[i])])
s=g(B+'surah.json');w('surah.json',[[x['nama'],x['ar'],x['arti'],1 if x['mekah'] else 0,x['ayat']] for x in s['surah']]);print([k for k in s])
D='unduh/guidelightid-doa-0.1.0/package/dist/data/'
def rapi(L):
    r=[]
    for x in L:
        n=x.get('notes') or '';m=re.search(r'(\d+)x',n);r.append(dict(j=x['title'].replace('Diawal','di Awal').replace('Di luar','di Luar'),a=x['arabic'],l=x['latin'],t=x['translation'],c=n,f=x.get('fawaid') or '',s=x.get('source') or '',n=int(m[1]) if m else 1))
    return r
w('doa.json',{k:rapi(g(D+f+'.id.json')) for k,f in dict(harian='daily-dua',pilihan='selected-dua',pagi='morning-dhikr',petang='evening-dhikr',salat='dhikr-after-salah').items()})
a=g('unduh/asma.json');a=a.get('data') or next(v for v in a.values() if isinstance(v,list));print(len(a),a[0]);w('asma.json',[[x['arabic'],x['latin'],x['idn']] for x in a]);print(' | '.join(f"{i+1}.{x['latin']}={x['idn']}" for i,x in enumerate(a)))
js='''const c=require('all-the-cities'),z=require('city-timezones').cityMapping;const B='26 24 01 08_ 03 05 32 15 37 40 35 04 07 08 10 30 33 11 13'.split(' '),A='02 17 18 12 14 42 38 31 22 21 34 41'.split(' ');
const P={26:'Sumatera Utara',24:'Sumatera Barat','01':'Aceh','03':'Bengkulu','05':'Jambi',32:'Sumatera Selatan',15:'Lampung',37:'Riau',40:'Kepulauan Riau',35:'Bangka Belitung','04':'Jakarta','07':'Jawa Tengah','08':'Jawa Timur',10:'Yogyakarta',30:'Jawa Barat',33:'Banten',11:'Kalimantan Barat',13:'Kalimantan Tengah','02':'Bali',17:'Nusa Tenggara Barat',18:'Nusa Tenggara Timur',12:'Kalimantan Selatan',14:'Kalimantan Timur',42:'Kalimantan Utara',38:'Sulawesi Selatan',31:'Sulawesi Utara',22:'Sulawesi Tenggara',21:'Sulawesi Tengah',34:'Gorontalo',41:'Sulawesi Barat',28:'Maluku',29:'Maluku Utara',36:'Papua',39:'Papua Barat'};
const N={'South Tangerang':'Tangerang Selatan','City of Balikpapan':'Balikpapan','Jambi City':'Jambi','Palangkaraya':'Palangka Raya'};
const R=[];for(const x of c.filter(x=>x.country=='ID')){const [lo,la]=x.loc.coordinates;let pr=P[x.adminCode]||'';let t=B.includes(x.adminCode)?0:A.includes(x.adminCode)?1:pr?2:(lo>126?2:lo>114.5?1:0);if(x.name=='Batam'||x.name=='Tanjung Pinang')pr='Kepulauan Riau';R.push([N[x.name]||x.name,pr,+la.toFixed(3),+lo.toFixed(3),t,x.population])}
R.sort((a,b)=>b[5]-a[5]);const s=new Set(),id=R.filter(x=>{const k=x[0]+x[1];if(s.has(k))return 0;s.add(k);return 1}).map(x=>x.slice(0,5));
const D=z.filter(x=>x.iso2!='ID'&&(x.pop>350000||/Mecca|Medina|Makkah|Madinah|Jerusalem/.test(x.city))).sort((a,b)=>b.pop-a.pop).map(x=>[x.city,x.country,+x.lat.toFixed(3),+x.lng.toFixed(3),x.timezone,x.iso2]);
console.log(JSON.stringify({id,dunia:D}))'''
r=subprocess.run(['node','-e',js],capture_output=True,text=True);print(r.stderr[:500]);k=json.loads(r.stdout);w('kota.json',k);print(len(k['id']),len(k['dunia']),k['id'][:3],[x for x in k['dunia'] if x[1]=='Saudi Arabia'],[x for x in k['id'] if not x[1]][:8])
