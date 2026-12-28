# Surau kayu Nusantara beratap tajug tiga susun, dengan beduk di serambi. Langit dibiarkan tembus supaya bisa hidup di web.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bantu import *
import bantu
A=os.path.dirname(os.path.abspath(__file__));CY=9.0;LT=1.05   # pusat bangunan, tinggi lantai
def lampuP(p,e,r=.06,c=(1,.70,.40)):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);bpy.context.scene.collection.objects.link(o);o.location=p;return o
def img(m,f,sk,warna=False,proj='BOX'):
    t=N(m,'ShaderNodeTexImage');t.image=bpy.data.images.load(f'{A}/t/{f}.jpg',check_existing=True);t.projection=proj;t.projection_blend=.2
    if not warna:t.image.colorspace_settings.name='Non-Color'
    g=N(m,'ShaderNodeNewGeometry');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(sk,)*3 if isinstance(sk,(int,float)) else sk;L(m,g.outputs['Position'],mp.inputs[0]);L(m,mp.outputs[0],t.inputs[0]);return t
def tekstur(n,f,sk,gelap=1,sat=1,bk=.5,j=.01,kasar=None):
    m=bahan(n,(.5,.5,.5),.6);d=img(m,f+'_d',sk,True);hs=N(m,'ShaderNodeHueSaturation',i_Saturation=sat,i_Value=gelap);L(m,d.outputs[0],hs.inputs['Color'])
    ri=N(m,'ShaderNodeNewGeometry');mr=N(m,'ShaderNodeMapRange');mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.25;L(m,ri.outputs['Random Per Island'],mr.inputs[0]);h2=N(m,'ShaderNodeHueSaturation');L(m,hs.outputs[0],h2.inputs['Color']);L(m,mr.outputs[0],h2.inputs['Value']);L(m,h2.outputs[0],P(m).inputs['Base Color'])
    if kasar is None:L(m,img(m,f+'_r',sk).outputs[0],P(m).inputs['Roughness'])
    else:P(m).inputs['Roughness'].default_value=kasar
    h=f+('_h' if os.path.exists(f'{A}/t/{f}_h.jpg') else '_d');bump(m,img(m,h,sk).outputs[0],bk,j);MT[n]=m;return m
def model(n,buang=None):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{A}/m/{n}/{n}.gltf');o=[x for x in bpy.data.objects if x not in a and x.type=='MESH']
    for x in o:x.location=(0,0,-90)
    return o
def salin(o,x,y,z,sk=1,rz=0,rx=0):
    q=bpy.data.objects.new('s',o.data);bpy.context.scene.collection.objects.link(q);q.location=(x,y,z);q.scale=(sk,)*3;q.rotation_euler=(rx,0,rz);return q
def kotak(V,F,c,ux,uy,uz,a,b,t):
    i=len(V)
    for k in(0,1):
        for p,q in((-1,-1),(1,-1),(1,1),(-1,1)):V.append(c+ux*p*a/2+uy*q*b/2+uz*k*t)
    F.extend([(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7),(i,i+1,i+5,i+4),(i+1,i+2,i+6,i+5),(i+2,i+3,i+7,i+6),(i+3,i,i+4,i+7)])
def tajug(b0,z0,b1,z1,lk,tb=.17):
    """Atap limas: setengah lebar b0 di z0 ke b1 di z1, makin curam ke atas (lk), dilapisi sirap satu per satu."""
    prof=lambda t:(b0+(b1-b0)*t,z0+(z1-z0)*(t*(1-lk)+lk*t*t))
    n=40;pj=[0]
    for i in range(n):
        a,b=prof(i/n),prof((i+1)/n);pj.append(pj[-1]+math.hypot(a[0]-b[0],a[1]-b[1]))
    brs=int(pj[-1]/tb);V,F=[],[];B,G=[],[]
    def di(s):
        k=max(i for i in range(n) if pj[i]<=s+1e-9);return prof((k+(s-pj[k])/(pj[k+1]-pj[k]))/n)
    for sisi in range(4):
        rot=Matrix.Rotation(sisi*math.pi/2,3,'Z')
        # bidang bawah
        for i in range(n):
            a,b=prof(i/n),prof((i+1)/n);k=len(B)
            for x,y,z in((-a[0],-a[0],a[1]),(a[0],-a[0],a[1]),(b[0],-b[0],b[1]),(-b[0],-b[0],b[1])):
                q=rot@Vector((x,y,0));B.append(Vector((q.x,q.y+CY,z-.05)))
            G.append((k,k+1,k+2,k+3))
        for r in range(brs+1):
            s=min(r*tb,pj[-1]-.01);w,z=di(s);w2,z2=di(min(s+.05,pj[-1]));up=Vector((0,-(w2-w),z2-z)).normalized() if s+.05<pj[-1] else Vector((0,.5,.86))
            up=Vector((0,abs(up.y),up.z)).normalized();nn=Vector((0,-up.z,up.y));x=-w+random.uniform(-.12,0)
            while x<w:
                lb=random.uniform(.10,.17);xc=x+lb/2
                if abs(xc)<w-.02:
                    c=rot@Vector((xc,-w,0));c=Vector((c.x,c.y+CY,z));u=rot@up;no=(rot@nn+u*random.uniform(-.02,.02)).normalized();c+=no*(.012+random.uniform(0,.012))-u*(.03+random.uniform(0,.025));kotak(V,F,c+u*tb*.75,(rot@Vector((1,0,0))),(u-no*.09).normalized(),no,lb*.95,tb*1.75,.018)
                x+=lb
        # jurai sudut
        for i in range(n-1):
            a,b=prof(i/n),prof((i+1.15)/n);p=[]
            for h in(a,b):q=rot@Vector((h[0],-h[0],0));p.append(Vector((q.x,q.y+CY,h[1]+.05)))
            batang(p[0],p[1],.075,'jurai')
    jala('sirap',V,F,'sirap');jala('bw',B,G,'jurai')
    for sisi in range(4):   # lisplang dan usuk
        rot=Matrix.Rotation(sisi*math.pi/2,3,'Z');c=rot@Vector((0,-b0,0));V,F=[],[];kotak(V,F,Vector((c.x,c.y+CY,z0-.2)),rot@Vector((1,0,0)),rot@Vector((0,1,0)),Vector((0,0,1)),b0*2+.1,.06,.17);jala('lis',V,F,'jurai')
        V,F=[],[];x=-b0+.3;a,b=prof(0),prof(.35);d=Vector((0,a[0]-b[0],b[1]-a[1])).normalized();no=Vector((0,-d.z,d.y))
        while x<b0-.2:
            pj2=min(2.4,(b0-abs(x))*1.02);q=Vector((x,-a[0]+.05,a[1]-.16))+d*pj2/2;kotak(V,F,rot@q+Vector((0,CY,0)),rot@Vector((1,0,0)),rot@d,rot@no,.06,pj2,.09);x+=.42
        jala('usuk',V,F,'jurai')
def balokK(x0,x1,y0,y1,z0,z1,m,bv=.012):return K(x0,x1,y0+CY,y1+CY,z0,z1,m,bv)
def kisi8(cx,cz,w,h,s,put,m='ukir',t=.03,d=.045):   # kisi bintang, put: fungsi (u,w,z)->dunia
    V,F=[],[];nx,nz=round(w/s),round(h/s);r=s/2
    def bt(a,b):
        p,q=put(a[0],0,a[1]),put(b[0],0,b[1]);dd=q-p;ln=dd.length;dd.normalize();n=(put(0,1,0)-put(0,0,0)).normalized();kotak(V,F,(p+q)/2-n*d/2,dd,n.cross(dd),n,ln+t*.7,t,d)
    for i in range(nx):
        for j in range(nz):
            c=(cx-w/2+s*(i+.5),cz-h/2+s*(j+.5));pt=[(c[0]+(r if k%2==0 else r*.765)*math.cos(k*math.pi/8),c[1]+(r if k%2==0 else r*.765)*math.sin(k*math.pi/8)) for k in range(16)]
            for k in range(16):bt(pt[k],pt[(k+1)%16])
            for k in range(4):
                a=k*math.pi/2+math.pi/4;bt((c[0]+r*.765*1.3*math.cos(a),c[1]+r*.765*1.3*math.sin(a)),(c[0]+r*1.4142*math.cos(a),c[1]+r*1.4142*math.sin(a)))
    return jala('kisi',V,F,m)
def beduk(x,y,z,rz,sk=1):
    """Kulit menghadap -y lokal."""
    g=bpy.data.objects.new('g',None);bpy.context.scene.collection.objects.link(g);l,r=1.5,.62;a=set(bpy.data.objects)
    n=22;o=kisi('gbg',72,n,lambda u,v:((r+.10*math.sin(v*math.pi))*math.cos(u*2*math.pi),-l/2+v*l,(r+.10*math.sin(v*math.pi))*math.sin(u*2*math.pi)));tambah(o,MT['tong'])
    for sd in(-1,1):
        o=kisi('klt',72,10,lambda u,v:(v*(r-.005)*math.cos(u*2*math.pi),sd*(l/2+.012+.012*(1-v*v)),v*(r-.005)*math.sin(u*2*math.pi)));tambah(o,MT['kulit'])
        for k,rr,yy in((0,.028,-.02),(1,.018,-.17)):
            bpy.ops.mesh.primitive_torus_add(major_radius=r+.012+(.022 if k else 0),minor_radius=rr,major_segments=90,location=(0,sd*(l/2+yy),0),rotation=(R(90),0,0));bpy.ops.object.shade_smooth();tambah(bpy.context.object,MT['kulit' if not k else 'jurai'])
        for i in range(36):
            q=i*2*math.pi/36;bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.024,location=((r+.03)*math.cos(q),sd*(l/2-.085),(r+.03)*math.sin(q)));bpy.ops.object.shade_smooth();tambah(bpy.context.object,MT['kuningan'])
    # rangka penyangga
    for yy in(-.5,.5):
        for xx in(-.86,.86):
            batang((xx*1.06,yy,-1.02),(xx,yy,.80),.055,'ukir');bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.082,location=(xx,yy,.86));bpy.ops.object.shade_smooth();tambah(bpy.context.object,MT['kuningan'])
        batang((-1.0,yy,.58),(1.0,yy,.58),.045,'ukir');batang((-1.0,yy,-.80),(1.0,yy,-.80),.05,'ukir')
        for xx in(-.5,.5):batang((xx,yy,.58),(xx*.86,yy,.44),.014,'jurai')
        batang((-.9,yy,-.62),(-.42,yy,-.56),.05,'ukir');batang((.9,yy,-.62),(.42,yy,-.56),.05,'ukir')
    for xx in(-.92,.92):batang((xx,-.72,-.92),(xx,.72,-.92),.05,'ukir')
    batang((.66,-.70,-.55),(.80,-.66,.30),.026,'oak');bpy.ops.mesh.primitive_uv_sphere_add(radius=.07,location=(.65,-.70,-.60));bpy.ops.object.shade_smooth();tambah(bpy.context.object,MT['kulit'])
    for o in set(bpy.data.objects)-a:o.parent=g
    g.location=(x,y,z+1.02*sk);g.rotation_euler=(0,0,rz);g.scale=(sk,)*3
def kelapa(x,y,h,cd,arah,z=0,n=24):
    pts=[];
    for i in range(15):
        t=i/14;pts.append(Vector((x+math.cos(arah)*cd*t*t,y+math.sin(arah)*cd*t*t,z+h*t)))
    for i in range(14):
        r=.19-.075*i/14+(.10 if i==0 else 0);batang(pts[i],pts[i+1]+(pts[i+1]-pts[i])*.04,r,'batang',.186-.075*(i+1)/14)
    top=pts[-1];V,F=[],[];V2,F2=[],[]
    for k in range(n):
        a=k*2.39996+random.uniform(-.2,.2);el=1.25-1.75*(k/n)+random.uniform(-.1,.1);l=random.uniform(2.9,3.7);d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)));p=top.copy();lp=[p.copy()];seg=17
        for i in range(seg):
            d=(d+Vector((0,0,-.088-.05*(k/n)))).normalized();p=p+d*l/seg;lp.append(p.copy())
        for i in range(seg):
            dd=(lp[i+1]-lp[i]);s=dd.normalized().cross(Vector((0,0,1)));s=s.normalized() if s.length>.05 else Vector((1,0,0));uu=s.cross(dd.normalized());helai(V2,F2,lp[i],dd,Vector((0,0,1)),dd.length*1.15,.05*(1-i/seg)+.012,0,1)
            if i<2:continue
            t=i/seg;pj=.95*math.sin(math.pi*min(1,t*.86+.14))**.6+.12
            for j in range(3):
                q=lp[i]+dd*(j/3)
                for sd in(-1,1):helai(V,F,q,s*sd*1.0+dd.normalized()*.75-uu*.12+rv(.05)+Vector((0,0,-.28)),uu,pj*random.uniform(.88,1.08),.062,.34,4)
    jala('pelepah',V2,F2,'batang2');jala('daunk',V,F,'daun')
    for i in range(7):
        a=i*2.4;bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.15,location=(top.x+math.cos(a)*.26,top.y+math.sin(a)*.26,top.z-.26-random.random()*.16));bpy.ops.object.shade_smooth();tambah(bpy.context.object,MT['kelapa'])
def bangun(jam):
    s=bersih();MT.clear();bantu.MT=MT;siap();s.render.film_transparent=True
    MT.update(bantu.MT)
    tekstur('sirap','medieval_wood',.55,.50,.8,.5,.006);tekstur('jurai','dark_wood',.7,.55,.9,.5,.006);tekstur('jati','brown_planks_05',.5,.55,1.5,.6,.008);tekstur('ukir','fine_grained_wood',.8,.46,1.5,.3,.004);tekstur('tong','fine_grained_wood',.7,.62,1.35,.4,.004)
    tekstur('umpak','mossy_stone_wall',.42,.95,.8,1,.03);tekstur('jalan','grey_stone_path',.36,1.0,.85,1,.03);m=bahan('tanahr',(.05,.1,.02),.95);q=N(m,'ShaderNodeTexNoise',i_Scale=.35,i_Detail=9);L(m,koor(m),q.inputs['Vector']);L(m,pita(m,q.outputs[0],(.3,(.022,.055,.010)),(.7,(.06,.115,.022))),P(m).inputs['Base Color']);MT['tanahr']=m
    m=bahan('kulit',(.72,.58,.38),.55,0,Subsurface_Weight=.15);q=N(m,'ShaderNodeTexNoise',i_Scale=4,i_Detail=9,i_Roughness=.65);L(m,koor(m),q.inputs['Vector']);L(m,pita(m,q.outputs[0],(.3,(.42,.26,.12)),(.55,(.68,.48,.27)),(.75,(.78,.60,.38))),P(m).inputs['Base Color']);bump(m,q.outputs[0],.15,.01);MT['kulit']=m
    MT['kelapa']=bahan('kelapa',(.16,.24,.05),.4);MT['batang2']=bahan('batang2',(.18,.22,.06),.6);MT['kuningan']=bahan('kuningan',(.72,.48,.18),.28,1)
    malam=jam in('subuh','magrib','isya');lamp={'subuh':1,'magrib':.8,'isya':1}.get(jam,0)
    # matahari: rot 0 = arah +y; terbit dari kiri, terbenam di kanan
    kf=dict(subuh=(-3.2,-62,1.9,False,1,1),pagi=(13,-118,.13,True,1.2,1.6),siang=(52,-162,.115,True,1,1),sore=(27,112,.125,True,1.2,1.4),magrib=(.6,68,1.0,True,1.5,2.4),isya=(-14,40,1.0,False,1,1))[jam]
    langit(s,kf[0],kf[1],kuat=kf[2],sun=kf[3],air=kf[4],aer=kf[5],oz=2 if malam else 1)
    if jam=='isya':
        s.world.node_tree.nodes['Background'].inputs[0].links and s.world.node_tree.links.remove(s.world.node_tree.nodes['Background'].inputs[0].links[0]);s.world.node_tree.nodes['Background'].inputs[0].default_value=(.045,.085,.20,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
        l=bpy.data.lights.new('bln','SUN');l.energy=1.3;l.color=(.55,.70,1);l.angle=.02;o=bpy.data.objects.new('bln',l);s.collection.objects.link(o);o.rotation_euler=(R(48),0,R(-38))
    random.seed(7)
    # ----- tanah, kolam, jalan
    WA=-.10
    g=kisi('tanah',150,110,lambda u,v:(-45+u*90,-9+v*75,(lambda x,y:(-1.2 if (y<-1.6) else 0)+(.10*fbm(x*.25,y*.25) if abs(x)>7 or y>16 else 0)+max(0,(y-24)*.12)*(1+.4*fbm(x*.08,y*.08)))(-45+u*90,-34+v*100)));tambah(g,MT['tanahr'])
    K(-45,45,-1.75,-1.35,-1,.10,'umpak',.03)
    w=bahan('air',(.012,.035,.034),.03);P(w).inputs['Specular IOR Level'].default_value=.6;q=N(w,'ShaderNodeTexNoise',i_Scale=1.3,i_Detail=3);mp=koor(w,(1,2.6,1));L(w,mp,q.inputs['Vector']);bump(w,q.outputs[0],.045,.05);MT['air']=w
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-20.7,WA));o=bpy.context.object;o.scale=(90,38,1);tambah(o,w)
    K(-1.5,1.5,-1.4,CY-6.6,.0,.05,'jalan',.01);K(-9.3,9.3,-1.4,.3,.0,.045,'jalan',.01)
    # ----- umpak dan lantai
    balokK(-6.9,6.9,-6.9,6.9,0,LT-.16,'umpak',.04);balokK(-7.05,7.05,-7.05,7.05,LT-.16,LT,'jati',.02)
    for i in range(5):balokK(-1.9,1.9,-7.05-.36*(5-i),-7.0,0,LT*(i+1)/6,'umpak',.02)
    # ----- tiang serambi dan balok
    X=[-6.4,-3.9,-1.75,1.75,3.9,6.4]
    for x in X:
        for y in X:
            if max(abs(x),abs(y))<6.3:continue
            K(x-.24,x+.24,y+CY-.24,y+CY+.24,LT,LT+.24,'umpak',.04);K(x-.13,x+.13,y+CY-.13,y+CY+.13,LT+.24,4.2,'ukir',.025);K(x-.19,x+.19,y+CY-.19,y+CY+.19,3.62,3.78,'jurai',.02);K(x-.17,x+.17,y+CY-.17,y+CY+.17,1.95,2.03,'jurai',.01)
            for d in(-1,1):
                if abs(y+6.4)<.01 and abs(x+d*.7)<6.5:batang((x,y+CY,3.35),(x+d*.62,y+CY,4.0),.045,'ukir')
    for sd in(-6.4,6.4):balokK(-6.7,6.7,sd-.11,sd+.11,3.95,4.2,'ukir');balokK(sd-.11,sd+.11,-6.7,6.7,3.95,4.2,'ukir')
    # pagar serambi
    def pagar(a,b,putar=False,di=-6.4):
        n=max(1,round((b-a)/.62));w=(b-a)/n
        f=(lambda u,v,z:Vector((u,di+CY-v,z))) if not putar else (lambda u,v,z:Vector((di-v if di<0 else di+v,u+CY,z)))
        kisi8((a+b)/2,LT+.42,b-a,.62*round(.62/.31)/2,.31,f,'ukir',.018,.03)
        for z0,z1 in((LT+.76,LT+.84),(LT+.04,LT+.10)):
            if putar:balokK(di-.05,di+.05,a,b,z0,z1,'ukir')
            else:balokK(a,b,di-.05,di+.05,z0,z1,'ukir')
    pagar(3.9+.15,6.25);pagar(1.9,3.75)
    for a,b in zip(X,X[1:]):pagar(a+.14,b-.14,True,-6.4);pagar(a+.14,b-.14,True,6.4)
    # ----- ruang utama
    hangat=sinar('hangat',(1,.47,.14),(1.05 if malam else .015))
    H=4.25
    for sd in(0,1,2,3):
        rot=Matrix.Rotation(sd*math.pi/2,3,'Z');f=lambda u,v,z:(rot@Vector((u,-H-v,0)))+Vector((0,CY,z));fk=lambda u,v,z:f(u,v+.10,z)
        def bk(u0,u1,z0,z1,m,t=.12,v=0):
            V,F=[],[];kotak(V,F,f((u0+u1)/2,v-t/2,z0+(z1-z0)/2)-Vector((0,0,0)),rot@Vector((1,0,0)),Vector((0,0,1)),rot@Vector((0,-1,0)),u1-u0,z1-z0,t);return jala('pn',V,F,m)
        for i in range(34):bk(-H+i*.25+.004,-H+i*.25+.246,LT,5.6,'jati',.07,-.02)
        for u in(-H,-2.55,-.98,.98,2.55,H):bk(u-.09,u+.09,LT,5.6,'ukir',.2)
        for z in(LT+.12,LT+.95,3.42,4.3):bk(-H,H,z-.05,z+.05,'ukir',.16)
        for a,b in((-2.46,-1.07),(1.07,2.46),(-4.16,-2.64),(2.64,4.16)):   # jendela kisi bercahaya
            kisi8((a+b)/2,2.72,b-a,1.30,(b-a)/4,fk,'ukir',.026,.05);bk(a,b,2.06,3.37,hangat if False else 'jurai',.02,.005);o=bk(a,b,2.06,3.37,'jurai',.012,.022);tambah(o,hangat)
        if sd==0:   # pintu terbuka ke ruang terang
            bk(-.89,.89,LT,3.37,'jurai',.02,.02);o=bk(-.80,.80,LT+.03,3.30,'jurai',.012,.034);tambah(o,sinar('dalam',(1,.50,.17),(1.25 if malam else .02)))
            for d in(-1,1):
                V,F=[],[];p=Vector((d*.84,CY-H-.08,0));dr=Vector((d*.30,-1,0)).normalized();kotak(V,F,p+dr*.42+Vector((0,0,(LT+3.3)/2)),dr,Vector((0,0,1)),Vector((dr.y,-dr.x,0)),.82,3.3-LT,.05);jala('daunp',V,F,'ukir')
                kisi8(0,0,.56,1.12,.28,lambda u,v,z,dr=dr,p=p:p+dr*(.42+u)+Vector((0,0,2.55+z))+Vector((dr.y,-dr.x,0))*v,'kuningan',.014,.07)
            kisi8(0,3.86,1.9,.38,.19,fk,'kuningan',.012,.03)
        else:
            for a,b in((-.89,.89),):kisi8(0,2.72,1.78,1.335,.445,fk,'ukir',.026,.05);o=bk(a,b,2.06,3.37,'jurai',.012,.022);tambah(o,hangat)
        for tb,zc,hh,ss in((3.0,6.98,.62,.31),(1.9,9.92,.56,.28)):   # dinding antar atap
            g2=lambda u,v,z,tb=tb:(rot@Vector((u,-tb-v,0)))+Vector((0,CY,z));kisi8(0,zc,round(tb*2/ss)*ss,hh,ss,g2,'ukir',.022,.04)
            V,F=[],[];kotak(V,F,g2(0,-.06,zc),rot@Vector((1,0,0)),Vector((0,0,1)),rot@Vector((0,-1,0)),tb*2,1.1,.03);o=jala('st',V,F,'jurai');tambah(o,sinar('hangat2',(1,.47,.14),.75 if malam else .01))
            for z in(zc-hh/2-.06,zc+hh/2+.06):
                V,F=[],[];kotak(V,F,g2(0,-.02,z),rot@Vector((1,0,0)),Vector((0,0,1)),rot@Vector((0,-1,0)),tb*2+.14,.12,.12);jala('bl',V,F,'ukir')
    tajug(8.1,3.95,3.05,6.55,.42);tajug(4.35,7.05,1.95,9.55,.42);tajug(2.95,10.0,.06,14.6,.36)
    lathe([(0,0),(.26,0),(.30,.08),(.16,.2),(.10,.30),(.24,.46),(.29,.62),(.22,.78),(.08,.92),(.06,1.05),(.13,1.16),(.14,1.25),(.05,1.40),(.02,1.9),(0,2.0)],0,CY,14.45,'kuningan')
    # ----- beduk, lentera, tikar
    beduk(-4.85,CY-6.15,LT,R(-14),1.06)
    ln=model('Lantern_01')
    for x,y in((-1.75,-6.4),(1.75,-6.4),(5.15,-6.4),(-3.0,-6.4)):
        z=3.08
        for o in ln:q=salin(o,x if abs(x)<1.8 or 1 else x,CY+y-.32*(abs(x)==1.75),z,2.3)
        batang((x,CY+y-.32*(abs(x)==1.75),z+.5),(x,CY+y-.32*(abs(x)==1.75),3.98),.008,'hitam')
        if lamp:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=(x,CY+y-.32*(abs(x)==1.75),z+.2));tambah(bpy.context.object,sinar('api',(1,.55,.2),60));lampuP((x,CY+y-.32*(abs(x)==1.75)-.0,z+.2),46*lamp,.07,(1,.62,.30))
    if not lamp:
        for x,y in((-5,-5.6),(-2.5,-5.6),(0,-5.6),(2.5,-5.6),(5,-5.6)):lampuP((x,CY+y,3.6),70,.5,(1,.84,.64))
    if lamp:
        for x,y in((-5,-5.3),(0,-5.2),(5,-5.3),(-5.3,2),(5.3,2)):lampuP((x,CY+y,3.7),60*lamp,.2,(1,.64,.33))
    lampuP((-5.6,CY-9.4,2.9),110*lamp if lamp else 60,.25,(1,.70,.42) if lamp else (1,.88,.70))
    wl=model('wooden_lantern_01')
    for x in(-2.05,2.05):
        for y in(-1.0,):
            for o in wl:salin(o,x,y,.05,2.1,.3)
            if lamp:lampuP((x,y-.02,.36),15*lamp,.05,(1,.60,.28))
    # ----- tanaman
    for k in('daun','daun2','rumput'):P(MT[k]).inputs['Roughness'].default_value=.72;P(MT[k]).inputs['Specular IOR Level'].default_value=.22
    random.seed(12)
    for x,y,h,c,a in((-10.8,13,10.5,2.2,2.6),(-13.2,18,12.5,1.8,3.4),(-9.4,20,13.5,1.6,2.0),(11.0,14,11.2,2.4,.4),(13.8,19,13,2,.1),(10.0,23,14,1.4,1.0),(-17,24,12,2,3),(18,26,13,2,.2)):kelapa(x,y,h,c,a)
    for i in range(20):x=-34+i*3.6+random.uniform(-1,1);pohon(x,30+random.random()*9,7+random.random()*4,3.2,5200,random.choice(('daun','daun2')),.8,.30)
    for i in range(34):x=-40+i*2.5+random.uniform(-.8,.8);semak(x,27+random.random()*7,1.9+random.random()*1.3,1500,random.choice(('daun','daun2')),.4,.34,.95)
    for i in range(16):x=-44+i*5.6+random.uniform(-1,1);pohon(x,40+random.random()*8,11+random.random()*4,4.4,5200,random.choice(('daun','daun2')),2,.42)
    for x,y in((-9.0,4.2),(-10.4,7),(9.2,5),(10.6,8.5),(-9.6,10.5),(9.9,12)):besar(x,y,0,13,2.4,.62,random.choice(('daun','daun2')),1.6,.5)
    sh=model('shrub_01')+model('shrub_03');fe=model('fern_02');an=model('anthurium_botany_01');gr=model('grass_medium_01');bb=model('grass_bermuda_01');bt=model('rock_moss_set_01')
    for i in range(26):
        sd=-1 if i%2 else 1;salin(random.choice(sh),sd*random.uniform(7.7,9.6),random.uniform(1.4,16),0,random.uniform(.7,1.25),random.random()*6)
    for i in range(46):
        sd=-1 if i%2 else 1;salin(random.choice(fe+an),sd*random.uniform(2.3,8.6),random.choice((random.uniform(.5,1.3),CY-7.25+random.uniform(-.5,0))),.02,random.uniform(.9,1.7),random.random()*6)
    for i in range(16):sd=-1 if i%2 else 1;salin(random.choice(bt),sd*random.uniform(6.5,9.4),random.uniform(-.9,1.2),-.02,random.uniform(.18,.42),random.random()*6)
    for i in range(900):
        x,y=random.uniform(-13,13),random.uniform(.3,20)
        if (abs(x)<1.55 and y<3) or (abs(x)<7.1 and y>1.9) :continue
        salin(random.choice(gr if random.random()<.55 else bb),x,y,0,random.uniform(.6,1.15),random.random()*6)
    pet=[]
    for k in range(4):
        V,F=[],[]
        for i in range(1500):
            p=Vector((random.random()*1.1-.55,random.random()*1.1-.55,0));d=Vector((random.gauss(0,.42),random.gauss(0,.42),1)).normalized();h=.13*random.uniform(.4,1.35);helai(V,F,p,d,Vector((1,0,0)),h,.011,.35,2)
        o=jala('petak',V,F,'rumput');o.location=(0,0,-80);pet.append(o)
    for i in range(-30,30):
        for j in range(0,34):
            if (abs(i+.5)<1.6 and j<3) or (-7<=i<7 and 2<=j<16) or (j==0 and abs(i)<9):continue
            q=bpy.data.objects.new('r',random.choice(pet).data);s.collection.objects.link(q);q.location=(i+.5,j+.5+.0,(.10*fbm(i*.25,j*.25) if abs(i)>7 or j>16 else 0)+max(0,(j-24)*.12)*(1+.4*fbm(i*.08,j*.08)));q.rotation_euler=(0,0,random.randrange(4)*math.pi/2);q.scale=(1,1,random.uniform(.8,1.4))
            for v in ():pass
    # teratai di kolam
    V,F=[],[]
    for i in range(70):
        c=Vector((random.choice((-1,1))*random.uniform(1.6,15),-2.1-9*random.random()**2,WA+.012));r=random.uniform(.10,.27);a0=random.random()*6;k=len(V);V.append(c)
        for j in range(22):a=a0+.18+j*(2*math.pi-.36)/21;V.append(c+Vector((math.cos(a)*r,math.sin(a)*r,.012*math.sin(a*3))))
        for j in range(21):F.append((k,k+1+j,k+2+j))
    jala('teratai',V,F,'daun')
    # gunung jauh
    gn=bahan('gunung',dict(subuh=(.05,.06,.11),pagi=(.11,.17,.21),siang=(.09,.16,.20),sore=(.12,.15,.17),magrib=(.13,.09,.12),isya=(.012,.02,.045))[jam],1);P(gn).inputs['Specular IOR Level'].default_value=0
    def gg(cx,cy,r,h,sd):
        o=kisi('gn',160,60,lambda u,v:(lambda x,y,d:(cx+x*r*2.2,cy+y*r,h*max(0,1-d)**1.75*(1+.10*fbm(x*5+sd,y*5))-.6+(.02*h*fbm(x*9,y*9+sd))))(u*2-1,v*2-1,math.hypot((u*2-1)*1.0,(v*2-1))));tambah(o,gn)
    gg(-150,420,150,118,2);gg(140,520,190,96,8);gg(30,600,220,60,5)
    if jam in('subuh','magrib','isya'):s.view_settings.exposure=0
    return s
def jepret(jam,modes,jadi):
    s=bangun(jam);ex=dict(subuh=.75,pagi=-.1,siang=-.35,sore=-.15,magrib=.3,isya=1.15)[jam]
    for mode in modes:
        # lebar: surau di kanan, langit lapang di kiri. tegak: surau di bawah, langit di atas
        if mode=='l':kamera((-7.6,-22.5,2.5),(-5.4,9,6.4),30);w,h=2400,1350
        else:kamera((-3.4,-27,2.6),(-.5,9,10.2),32);w,h=1200,1800
        s.cycles.denoising_prefilter='ACCURATE';spp=int(os.environ.get('SPP',90))
        if not jadi:w,h,spp=int(w*.4),int(h*.4),16
        s.render.image_settings.color_mode='RGBA';s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH',4))
        render(f'{A}/{"jadi" if jadi else "uji"}_{jam}_{mode}',w,h,spp,exp=ex)
if __name__=='__main__':
    for q in sys.argv[2:]:j,m=q.split('_');jepret(j,m,sys.argv[1]=='jadi')
