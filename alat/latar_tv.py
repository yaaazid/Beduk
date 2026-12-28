import os
from PIL import Image

os.makedirs('/home/user/beduk/img/tv', exist_ok=True)
W = Image.new('RGB', (1880, 540))
for i, n in enumerate(('isya', 'fajar', 'subuh', 'pagi', 'siang', 'sore', 'magrib', 'senja')):
    a = Image.open(f'/home/user/berita/r/latar_{n}.png').convert('RGB')
    o = f'/home/user/beduk/img/tv/{n}.webp'
    a.save(o, quality=80, method=6)
    print(n, a.size, os.path.getsize(o) // 1024, 'KB')
    W.paste(a.resize((464, 261)), ((i % 4) * 470, (i // 4) * 267))
W.save('/home/user/berita/k.png')
