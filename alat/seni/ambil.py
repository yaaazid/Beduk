import json,os,sys,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as P
def get(u,p=None):
    r=U.Request(u,headers={'User-Agent':'asset-fetch/1.0'})
    for n in range(4):
        try:
            d=U.urlopen(r,timeout=60).read();break
        except Exception as e:
            if n==3:print('GAGAL',u,e);return b'{}'
    if p:os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(d)
    return d
J=[]
def model(a):
    n,r=a;f=json.loads(get('https://api.polyhaven.com/files/'+n))
    r=r if r in f['gltf'] else sorted(f['gltf'])[0]
    g=f['gltf'][r]['gltf'];J.append((g['url'],f'm/{n}/{n}.gltf'))
    for k,v in g['include'].items():J.append((v['url'],f'm/{n}/{k}'))
def tex(a):
    n,r=a;f=json.loads(get('https://api.polyhaven.com/files/'+n))
    for k,o in(('Diffuse','d'),('nor_gl','n'),('Rough','r'),('Displacement','h')):
        if k in f:J.append((f[k][r]['jpg']['url'],f't/{n}_{o}.jpg'))
def hdr(a):
    n,r=a;f=json.loads(get('https://api.polyhaven.com/files/'+n));J.append((f['hdri'][r]['hdr']['url'],f'h/{n}.hdr'))
M=[('Lantern_01','1k'),('fern_02','1k'),('island_tree_01','1k'),('grass_medium_01','1k'),('grass_bermuda_01','1k'),('rock_moss_set_01','1k'),('boulder_01','1k'),('shrub_01','1k'),('shrub_03','1k'),('wooden_lantern_01','1k'),('anthurium_botany_01','1k'),('brass_diya_lantern','1k')]
T=[(k,'2k') for k in 'dark_wood fine_grained_wood brown_planks_05 leafy_grass grey_stone_path mossy_stone_wall aerial_grass_rock brown_leather roof_planks medieval_wood'.split()]
H=[]
with P(12) as p:
    list(p.map(model,M));list(p.map(tex,T));list(p.map(hdr,H));print(len(J));list(p.map(lambda j:get(*j),J))
