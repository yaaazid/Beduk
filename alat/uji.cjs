globalThis.adhan=require('adhan');const H=require('../js/hitung.js'),A=require('astronomy-engine');H.muatHijri(require('../data/hijri.json'));
const j={la:-6.215,lo:106.845},a={metode:'kemenag',asar:'syafii'},h=H.hariKe(2026,11,28),w=H.waktu(h,j,a);
console.log(Object.entries(w).map(([k,v])=>k+' '+H.jam(v,'Asia/Jakarta')).join(', '));console.log('hijri',H.keHijri(h),H.pasaran(h),H.HARI[H.dariHari(h).w]);
console.log('kiblat jakarta',H.kiblat(j.la,j.lo),'| makassar',H.kiblat(-5.14,119.43).az.toFixed(1),'| london',H.kiblat(51.5,-0.12).az.toFixed(1));
let mx=0,mf=0;for(let i=0;i<400;i++){const t=Date.UTC(2026,0,1)+i*37.3*36e5,o=new A.Observer(-6.215,106.845,0),e=A.Equator('Sun',new Date(t),o,true,true),z=A.Horizon(new Date(t),o,e.ra,e.dec,null),s=H.matahari(t,-6.215,106.845);mx=Math.max(mx,Math.abs(z.altitude-s.alt));let f=A.MoonPhase(new Date(t))/360-H.faseBulan(t);f=Math.abs(((f+1.5)%1)-.5);mf=Math.max(mf,f)}console.log('selisih matahari',mx.toFixed(3),'derajat; fase',(mf*29.53).toFixed(2),'hari');
console.log('matahari kiblat',H.matahariKiblat(h,j,a).map(x=>H.jam(x.t,'Asia/Jakarta')+' '+(x.balik?'bayangan':'matahari')));
for(const d of [[2027,2,10],[2027,4,17],[2027,4,16],[2027,1,23]])console.log(d,JSON.stringify(H.keterangan(H.hariKe(...d))));
for(const [n,la,lo,m] of [['Oslo Juni',59.9,10.7,'mwl'],['Makkah',21.43,39.82,'makkah'],['Jayapura',-2.53,140.7,'kemenag']]){const w=H.waktu(H.hariKe(2027,5,20),{la,lo},{metode:m});console.log(n,Object.entries(w).map(([k,v])=>k+' '+H.jam(v,n[0]=='O'?'Europe/Oslo':n[0]=='M'?'Asia/Riyadh':'Asia/Jayapura')).join(', '))}
