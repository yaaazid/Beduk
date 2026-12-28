from dasar import *
random.seed(7)
P=lambda m:m.node_tree.nodes['Principled BSDF']
def bump(m,h,kuat=.5,jarak=.01):
    b=N(m,'ShaderNodeBump',i_Strength=kuat,i_Distance=jarak);L(m,h,b.inputs['Height']);L(m,b.outputs[0],P(m).inputs['Normal'])
def koor(m,sk=(1,1,1),rot=(0,0,0),k='Object'):
    tc=N(m,'ShaderNodeTexCoord');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=sk;mp.inputs['Rotation'].default_value=rot;L(m,tc.outputs[k],mp.inputs[0]);return mp.outputs[0]
def sinar(n,w,k):
    e=bahan(n,(0,0,0),.5);P(e).inputs['Emission Color'].default_value=(*w,1);P(e).inputs['Emission Strength'].default_value=k;return e
MT={}
def kayu(n,a,b,sk=(1,1,1),kasar=.45,dunia=True):
    m=bahan(n,a,kasar);g=N(m,'ShaderNodeNewGeometry');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=sk;L(m,g.outputs['Position'],mp.inputs[0]);q=N(m,'ShaderNodeTexNoise',i_Scale=2.2,i_Detail=9,i_Roughness=.62,i_Distortion=.6);L(m,mp.outputs[0],q.inputs['Vector'])
    oi=N(m,'ShaderNodeObjectInfo');hs=N(m,'ShaderNodeHueSaturation');c=pita(m,q.outputs[0],(.3,a),(.7,b));L(m,c,hs.inputs['Color']);mr=N(m,'ShaderNodeMapRange');mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.22;L(m,oi.outputs['Random'],mr.inputs[0]);L(m,mr.outputs[0],hs.inputs['Value']);L(m,hs.outputs[0],P(m).inputs['Base Color']);bump(m,q.outputs[0],.25,.004);return m
def siap():
    MT.clear()
    m=bahan('plester',(.80,.78,.735),.86);q=N(m,'ShaderNodeTexNoise',i_Scale=38,i_Detail=6);L(m,koor(m),q.inputs['Vector']);bump(m,q.outputs[0],.16,.006);MT['plester']=m
    MT['putih']=bahan('putih',(.83,.82,.79),.8)
    m=bahan('bata',(.5,.17,.08),.86);b=N(m,'ShaderNodeTexBrick',i_Scale=1,i_Mortar_Size=.012,i_Brick_Width=.24,i_Row_Height=.072,i_Bias=0,i_Mortar_Smooth=.3);g=N(m,'ShaderNodeNewGeometry');sx=N(m,'ShaderNodeSeparateXYZ');L(m,g.outputs['Position'],sx.inputs[0]);ad=N(m,'ShaderNodeMath',operation='ADD');L(m,sx.outputs[0],ad.inputs[0]);L(m,sx.outputs[1],ad.inputs[1]);cb=N(m,'ShaderNodeCombineXYZ');L(m,ad.outputs[0],cb.inputs[0]);L(m,sx.outputs[2],cb.inputs[1]);L(m,cb.outputs[0],b.inputs['Vector'])
    b.inputs['Color1'].default_value=(.56,.20,.095,1);b.inputs['Color2'].default_value=(.36,.115,.055,1);b.inputs['Mortar'].default_value=(.42,.36,.30,1);L(m,b.outputs['Color'],P(m).inputs['Base Color']);iv=N(m,'ShaderNodeMath',operation='SUBTRACT');iv.inputs[0].default_value=1;L(m,b.outputs['Fac'],iv.inputs[1]);bump(m,iv.outputs[0],.7,.008);MT['bata']=m
    MT['kayu']=kayu('kayu',(.23,.105,.045),(.40,.205,.095),(9,9,.55))
    MT['kayux']=kayu('kayux',(.23,.105,.045),(.40,.205,.095),(.55,9,9))
    MT['kayuy']=kayu('kayuy',(.25,.12,.055),(.42,.225,.11),(9,.55,9))
    MT['oak']=kayu('oak',(.42,.27,.15),(.58,.40,.245),(9,.5,9),.38)
    MT['hitam']=bahan('hitam',(.018,.018,.02),.38,.4)
    MT['atap']=bahan('atap',(.055,.058,.065),.62)
    m=bahan('kaca',(1,1,1),0,0);P(m).inputs['Transmission Weight'].default_value=1;P(m).inputs['IOR'].default_value=1.45
    # kaca tipis: tembus untuk bayangan supaya cahaya matahari masuk
    n=m.node_tree;tr=n.nodes.new('ShaderNodeBsdfTransparent');gl=n.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.01;fr=n.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.35;mx=n.nodes.new('ShaderNodeMixShader');n.links.new(fr.outputs[0],mx.inputs[0]);n.links.new(tr.outputs[0],mx.inputs[1]);n.links.new(gl.outputs[0],mx.inputs[2]);o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(mx.outputs[0],o.inputs[0]);MT['kaca']=m
    m=bahan('beton',(.42,.41,.39),.8);q=N(m,'ShaderNodeTexNoise',i_Scale=3,i_Detail=9);L(m,koor(m),q.inputs['Vector']);L(m,pita(m,q.outputs[0],(.3,(.34,.33,.315)),(.7,(.50,.49,.47))),P(m).inputs['Base Color']);bump(m,q.outputs[0],.15,.01);MT['beton']=m
    m=bahan('aspal',(.06,.06,.063),.85);q=N(m,'ShaderNodeTexNoise',i_Scale=140,i_Detail=3);L(m,koor(m,k='Generated',sk=(8,2,1)),q.inputs['Vector']);bump(m,q.outputs[0],.5,.01);MT['aspal']=m
    m=bahan('teraso',(.74,.71,.66),.22);v=N(m,'ShaderNodeTexVoronoi',i_Scale=34);g=N(m,'ShaderNodeNewGeometry');L(m,g.outputs['Position'],v.inputs['Vector']);sx=N(m,'ShaderNodeSeparateXYZ');L(m,v.outputs['Color'],sx.inputs[0]);L(m,pita(m,sx.outputs[0],(0,(.76,.73,.68)),(.72,(.78,.75,.70)),(.74,(.55,.36,.26)),(.86,(.60,.58,.54)),(1,(.35,.36,.33))),P(m).inputs['Base Color']);MT['teraso']=m
    for k,w in dict(linen=(.66,.60,.50),hijau=(.10,.17,.115),terak=(.50,.20,.10),krem=(.78,.73,.64),abu=(.33,.33,.32),kuning=(.72,.44,.12)).items():
        m=bahan(k,w,.95,0,Sheen_Weight=.35);q=N(m,'ShaderNodeTexNoise',i_Scale=260,i_Detail=3);L(m,koor(m),q.inputs['Vector']);bump(m,q.outputs[0],.35,.003);MT[k]=m
    m=bahan('rotan',(.50,.32,.16),.6);w=N(m,'ShaderNodeTexWave',i_Scale=45,i_Distortion=1.5);L(m,koor(m),w.inputs['Vector']);bump(m,w.outputs[1],.7,.004);MT['rotan']=m
    for k,a,b in(('daun',(.035,.11,.02),(.12,.27,.05)),('daun2',(.02,.085,.03),(.05,.17,.055)),('rumput',(.05,.14,.022),(.15,.29,.06))):
        m=bahan(k,a,.45);oi=N(m,'ShaderNodeNewGeometry');L(m,pita(m,oi.outputs['Random Per Island'],(0,a),(1,b)),P(m).inputs['Base Color']);P(m).inputs['Transmission Weight'].default_value=0;P(m).inputs['Subsurface Weight'].default_value=.0
        n=m.node_tree;t=n.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(b[0]*1.5,b[1]*1.5,b[2],1);mx=n.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.38;o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(P(m).outputs[0],mx.inputs[1]);n.links.new(t.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);MT[k]=m
    MT['batang']=kayu('batang',(.11,.075,.05),(.22,.165,.115),(6,6,1.2),.9)
    MT['tanah']=bahan('tanah',(.07,.045,.03),.95)
    MT['tirai']=bahan('tirai',(.86,.84,.79),.9);n=MT['tirai'].node_tree;t=n.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(.9,.87,.8,1);tr=n.nodes.new('ShaderNodeBsdfTransparent');m1=n.nodes.new('ShaderNodeMixShader');m1.inputs[0].default_value=.55;m2=n.nodes.new('ShaderNodeMixShader');m2.inputs[0].default_value=.22;o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(P(MT['tirai']).outputs[0],m1.inputs[1]);n.links.new(t.outputs[0],m1.inputs[2]);n.links.new(m1.outputs[0],m2.inputs[1]);n.links.new(tr.outputs[0],m2.inputs[2]);n.links.new(m2.outputs[0],o.inputs[0])
    MT['kuningan']=bahan('kuningan',(.62,.42,.17),.25,1)
    MT['keramik']=bahan('keramik',(.72,.69,.63),.25)
def K(x0,x1,y0,y1,z0,z1,m,bv=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(abs(x1-x0),abs(y1-y0),abs(z1-z0));bpy.ops.object.transform_apply(location=False,scale=True)
    if bv:b=o.modifiers.new('b','BEVEL');b.width=min(bv,min(o.dimensions)*.3);b.segments=2
    return tambah(o,MT[m] if isinstance(m,str) else m)
def bantal(x,y,z,w,d,h,m,rot=(0,0,0),em=.35):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,scale=True);o.rotation_euler=rot
    b=o.modifiers.new('b','BEVEL');b.width=min(w,d,h)*em;b.segments=3;s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=3
    t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.22;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=.022;q.texture_coords='GLOBAL';bpy.ops.object.shade_smooth();return tambah(o,MT[m])
def tabung(x,y,z0,z1,r,m,r2=None,n=40):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0,location=(x,y,(z0+z1)/2));o=bpy.context.object;bpy.ops.object.shade_auto_smooth(angle=.7);return tambah(o,MT[m] if isinstance(m,str) else m)
def lathe(prof,x,y,z,m,n=48):
    o=kisi('l',n,len(prof)-1,lambda u,v:(prof[round(v*(len(prof)-1))][0]*math.cos(u*2*math.pi),prof[round(v*(len(prof)-1))][0]*math.sin(u*2*math.pi),prof[round(v*(len(prof)-1))][1]));o.location=(x,y,z);return tambah(o,MT[m] if isinstance(m,str) else m)
def batang(a,b,r,m='batang',r2=None):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=r2 or r,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;bpy.ops.object.shade_smooth();return tambah(o,MT[m] if isinstance(m,str) else m)
# ---------- tanaman ----------
def helai(V,F,p,d,up,l,w,lk=.25,n=3):
    d=d.normalized();s=d.cross(up).normalized();nn=s.cross(d);i0=len(V)
    for i in range(n+1):
        t=i/n;c=p+d*l*t-Vector((0,0,1))*lk*l*t*t;ww=w*max(.02,math.sin(math.pi*min(1,t*.9+.1))**.8)
        V.append(c-s*ww/2+nn*ww*.12);V.append(c+s*ww/2+nn*ww*.12)
    for i in range(n):a=i0+i*2;F.append((a,a+1,a+3,a+2))
def jala(n,V,F,m):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in V],[],F);me.update();me.shade_smooth();o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);return tambah(o,MT[m])
def rv(s=1):return Vector((random.gauss(0,s),random.gauss(0,s),random.gauss(0,s)))
def pohon(x,y,t=6,r=2.2,daun=9000,m='daun',z=0,ld=.15):
    top=Vector((x+random.uniform(-.3,.3),y+random.uniform(-.3,.3),z+t*.52));batang((x,y,z),top,.045*t**.75,'batang',.026*t**.75);bl=[]
    for i in range(9):
        a=i*2.4+random.random();q=top+Vector((math.cos(a)*r*random.uniform(.3,.85),math.sin(a)*r*random.uniform(.3,.85),random.uniform(.1,.95)*r));batang(top-Vector((0,0,random.uniform(0,.6))),q,.035*t**.5,'batang',.012);bl.append((q,r*random.uniform(.38,.62)))
    V,F=[],[]
    for i in range(daun):
        c,rr=bl[i%len(bl)];d=rv().normalized();p=c+Vector((d.x*rr,d.y*rr,d.z*rr*.72))*random.random()**.36;helai(V,F,p,(d+rv(.6)+Vector((0,0,-.15))),Vector((0,0,1)),ld*random.uniform(.7,1.3),ld*.5,.2,2)
    return jala('pohon',V,F,m)
def semak(x,y,r=.5,n=900,m='daun2',z=0,ld=.12,h=.8):
    V,F=[],[]
    for i in range(n):
        d=rv().normalized();d.z=abs(d.z);p=Vector((x,y,z))+Vector((d.x*r,d.y*r,d.z*r*h))*random.random()**.4;helai(V,F,p,d+rv(.45),Vector((0,0,1)),ld*random.uniform(.7,1.3),ld*.42,.2,2)
    return jala('semak',V,F,m)
def besar(x,y,z=0,n=16,l=1.1,w=.34,m='daun2',tegak=1.2,lk=.55):   # tanaman daun lebar
    V,F=[],[];V2,F2=[],[]
    for i in range(n):
        a=i*2.4+random.random()*.5;e=random.uniform(.55,1.35)*tegak;d=Vector((math.cos(a),math.sin(a),e)).normalized();h=l*random.uniform(.45,1);p=Vector((x,y,z));q=p+d*h;helai(V2,F2,p,d,Vector((0,0,1)),h,.02,.05,3);dd=Vector((d.x,d.y,d.z*.35));helai(V,F,q,dd,Vector((0,0,1)),l*random.uniform(.6,.95),w*random.uniform(.8,1.15),lk,7)
    jala('tangkai',V2,F2,m);return jala('besar',V,F,m)
def rumput(x0,x1,y0,y1,z=0,rap=1500,t=.07):
    pet=[]
    for k in range(3):
        V,F=[],[]
        for i in range(rap):
            p=Vector((random.random(),random.random(),0));d=Vector((random.gauss(0,.4),random.gauss(0,.4),1)).normalized();s=Vector((d.y,-d.x,0)).normalized()*.0045 if abs(d.x)+abs(d.y)>.001 else Vector((.0045,0,0));h=t*random.uniform(.5,1.3);i0=len(V);V+= [p-s,p+s,p+d*h];F.append((i0,i0+1,i0+2))
        o=jala('petak',V,F,'rumput');o.location=(0,0,-50);pet.append(o)
    nx,ny=math.ceil(x1-x0),math.ceil(y1-y0)
    for i in range(nx):
        for j in range(ny):
            o=bpy.data.objects.new('r',random.choice(pet).data);bpy.context.scene.collection.objects.link(o);o.location=(x0+i*(x1-x0)/nx,y0+j*(y1-y0)/ny,z);o.scale=((x1-x0)/nx,(y1-y0)/ny,1)
    K(x0,x1,y0,y1,z-.12,z,'tanah',0)
def pot(x,y,z,r=.22,h=.42,m='terak'):
    lathe([(0,0),(r*.72,0),(r*.98,h*.8),(r,h),(r*.9,h),(r*.86,h*.86),(0,h*.86)],x,y,z,m);return z+h*.86
