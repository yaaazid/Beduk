// Awal bulan hijriah dengan kriteria MABIMS: saat magrib di Indonesia tinggi hilal geosentris >= 3 derajat dan elongasi >= 6,4 derajat
import * as A from 'astronomy-engine';import fs from 'fs';
const T=[[5.9,95.3],[-5.1,105.2],[-7,106.5],[1.5,99],[-8.4,115],[-2.5,140.7]];
const cukup=(d)=>T.some(([la,lo])=>{const o=new A.Observer(la,lo,10);const s=A.SearchRiseSet('Sun',o,-1,new Date(d.getTime()+(15-lo/15-0)*36e5-3*36e5),1);if(!s)return false;const e=A.Equator('Moon',s.date,new A.Observer(0,0,-6378137),true,true),h=A.Horizon(s.date,o,e.ra,e.dec,null);return h.altitude>=3&&A.AngleFromSun('Moon',s.date)>=6.4});
// acuan: 1 Muharam 1445 = 19 Juli 2023
let b=[],y=1445,m=1,t=new Date(Date.UTC(2023,6,19));
while(t.getUTCFullYear()<2041){b.push([y,m,t.toISOString().slice(0,10)]);
  const d29=new Date(t.getTime()+28*864e5);t=new Date(t.getTime()+(cukup(d29)?29:30)*864e5);if(++m>12){m=1;y++}}
const cari=(y,m,d)=>{const x=b.find(q=>q[0]==y&&q[1]==m);return new Date(Date.parse(x[2])+(d-1)*864e5).toISOString().slice(0,10)};
const uji=[[1445,9,1,'2024-03-12'],[1445,10,1,'2024-04-10'],[1445,12,10,'2024-06-17'],[1446,1,1,'2024-07-07'],[1446,3,12,'2024-09-16'],[1446,7,27,'2025-01-27'],[1446,9,1,'2025-03-01'],[1446,10,1,'2025-03-31'],[1446,12,10,'2025-06-06'],[1447,1,1,'2025-06-27'],[1447,3,12,'2025-09-05'],[1447,7,27,'2026-01-16'],[1447,9,1,'2026-02-19'],[1447,10,1,'2026-03-21'],[1447,12,10,'2026-05-27'],[1448,1,1,'2026-06-16'],[1448,3,12,'2026-08-25'],[1448,7,27,'2027-01-05'],[1448,10,1,'2027-03-10'],[1448,12,10,'2027-05-17'],[1449,1,1,'2027-06-06'],[1449,7,27,'2027-12-26']];
for(const [y,m,d,r] of uji){const c=cari(y,m,d);console.log(c==r?'cocok':'BEDA ',y,m,d,'hitung',c,'resmi',r)}
fs.writeFileSync('../data/hijri.json',JSON.stringify({mulai:b[0][2],y:1445,l:b.slice(0,-1).map((x,i)=>(Date.parse(b[i+1][2])-Date.parse(x[2]))/864e5-29).join('')}));console.log(b.length)
