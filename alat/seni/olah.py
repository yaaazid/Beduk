import os,glob;from PIL import Image
D='/home/user/beduk/'
for p in glob.glob(D+'alat/seni/jadi_*.png'):
    n,m=os.path.basename(p)[5:-4].split('_');o=f'{D}img/{n}-{m}.webp'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(p):continue
    Image.open(p).save(o,quality=84,alpha_quality=92,method=6);print(o,os.path.getsize(o)//1024,'KB')
# sementara: yang belum selesai pakai gambar uji
for n in('isya','subuh','pagi','siang','sore','magrib'):
    for m in 'lt':
        o=f'{D}img/{n}-{m}.webp'
        if not os.path.exists(o):
            q=next((f'{D}alat/seni/uji_{k}_{m}.png' for k in(n,'magrib' if n=='subuh' else 'siang') if os.path.exists(f'{D}alat/seni/uji_{k}_{m}.png')),None)
            if q:Image.open(q).save(o,quality=60);os.utime(o,(1,1))
