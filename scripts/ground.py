"""Generate terrain meshes, navigation cells, and project-specific masks."""
import json,gzip,math,random,subprocess
from piers import make_piers, canopy_bottom
import shapely as s, numpy as np, mapbox_earcut as ear
from PIL import Image,ImageDraw
from pathlib import Path
src=json.load(open('.cache/geo.json'))
water=s.from_wkt(src['water'])
banks=s.box(-8000,-4000,2000,2000).difference(water)
out=Path('public/data')
rng=random.Random(44)
def pack(name,values):
    with gzip.GzipFile(out/(name+'.bin.gz'),'wb',mtime=0) as f:f.write(values.tobytes())
def rings(poly):
    return [list(r.coords)[:-1] for r in [poly.exterior,*poly.interiors]]
def xy(arr):
    return [(int((x+8000)),int((z+4000))) for x,z in arr]
def paint(shape,code):
    for p in s.get_parts(shape):
        if p.geom_type!='Polygon' or p.is_empty:continue
        r=rings(p)
        draw.polygon(xy(r[0]),fill=code)
        for hole in r[1:]:draw.polygon(xy(hole),fill=0)

nav=Image.new('L',(10000,6000))
draw=ImageDraw.Draw(nav)
paint(water,1)
walls=[]
for p in s.get_parts(banks):
    for ring in [p.exterior,*p.interiors]:
        for (x,z),(u,v) in zip(ring.coords, list(ring.coords)[1:]):
            walls.extend([(x,5,z),(u,5,v),(x,-1,z),(x,-1,z),(u,5,v),(u,-1,v)])
pack('quays',np.array(walls,dtype='<f4'))
for i in range(-3,2):
    for j in [-1,0,1]:
        x,z=i*2000-2000,-j*2000-2000
        tris=[]
        region=banks.intersection(s.box(x,z,x+2000,z+2000))
        xx,zz=np.meshgrid(np.arange(x,x+2000,25),np.arange(z,z+2000,25))
        cells=s.box(xx,zz,xx+25,zz+25).ravel()
        # A regular mesh in the elevated city. Use larger polygons in the flat port.
        high=(zz.ravel()<-950)
        cells=cells[high]
        s.prepare(region)
        inside=s.contains_properly(region,cells)
        if inside.any():
            verts=s.get_coordinates(cells[inside]).reshape(-1,5,2)
            tris.append(verts[:,[0,1,2,2,3,0],:].reshape(-1,2))
        boundary=s.intersection(cells[(~inside)&s.intersects(region,cells)],region)
        flat=region.intersection(s.box(-8000,-950,2000,2000))
        for p in list(s.get_parts(s.get_parts(boundary)))+list(s.get_parts(flat)):
            if p.geom_type!='Polygon' or p.area<.01:continue
            r=rings(p)
            a=np.vstack(r)
            tris.append(a[ear.triangulate_float64(a,np.cumsum(list(map(len,r)),dtype=np.uint32))])
        pack(f'ground-{i}-{j}',np.vstack(tris).astype('<f4'))

# Local bridge frame, matching src/model.js
def project(x,z):
    return ((x+260)*math.sqrt(.84)-(z+831)*.4, (x+260)*.4+(z+831)*math.sqrt(.84))
def overlap(x,z):
    u,v=project(x,z)
    return ((abs(u)<31 and -2<v<702) or (abs(u)<94 and 202<v-.53*u<256)
        or (-467<x<-200 and -683<z<-563))
corridors={}
for k,line in json.loads(subprocess.check_output(['node','scripts/corridors.mjs'])).items():
    corridor=s.LineString(line).buffer({24:10.1,29:9.4,30:5.8}[int(k)])
    s.prepare(corridor)
    corridors[int(k)]=corridor
def vegetation_mask(x,z):
    if (z<-1800 and -2730<x<-360) or (x>=-360 and z<-470):
        for k,shape in corridors.items():
            if s.contains_xy(shape,x,z):return k
    return replacement(x,z)
def replacement(x,z):
    if -1885<x<-1840 and -1155<z<-1113:return 36
    tchibo=-3774<x<-3452 and -43<z+1463+(x+3600)*.176<21
    if -3815<x<-3641 and -32<z+1428+(x+3730)*.234<52:return 38 if tchibo else 37
    if tchibo:return 16
    if -1710<x<-1182 and abs(z+949+(x+1450)*.10)<57:return 12
    if -560<x<-436 and -1622<z<-1560:return 9
    if math.hypot(x+628,z+2577)<29:return 8
    if 236<x<427 and -1785<z<-1545 and 1<(x-262)*.898-(z+1738)*.44<62:return 2
    if -451<x<-397 and -2226<z<-2170:return 7
    if -5679<x<-5568 and -2172<z<-2053:return 10
    if -5442<x<-5154 and -2227<z<-2047:return 17
    if 1195<x<1511 and -790<z<-519:return 3
    if overlap(x,z):return 4
    if 422<x<1110 and -675<z<-125:
        u,v=(x-700)*.934+(z+445)*.358,(z+445)*.934-(x-700)*.358
        if (-242<u<253 and 30<v<150) or (-134<u<145 and -152<v<50):
            return 35 if (630<x<785 and -550<z<-343) or (914<x<1075 and -368<z<-118) else 21
    if (630<x<785 and -550<z<-343) or (914<x<1075 and -368<z<-118) or (1114<x<1187 and -90<z<4):return 1
    if -281<x<-234 and -2149<z<-1785:return 29
    if -957<x<-874 and -1894<z<-1788:return 14
    if abs(x+3073)<150 and abs(z+1841.5+(x+3073)*.18)<12:return 13
    if -651<x<-593 and -1849<z<-1763:return 20
    if -424<x<-352 and -1920<z<-1727:return 15
    if -2173<x<-2063 and -1456<z<-1277:return 6
    if -2110<x<-2029 and -1502<z<-1437:return 6
    if -820<x<-719 and -768<z<-668:return 5
    if -1847<x<-1727 and -978<z<-877:return 11
    sport=math.hypot((x+615)/211,(z+5)/245)<1 or (-1100<x<-858 and -299<z<-48) or (-249<x<-5 and -204<z<-23)
    campus=-468<x<648 and -.001<x*.68+5-z and z>max(.25*x-200,.49*x-235)
    if campus:return 33 if sport else 23
    if sport:return 22
    return 0
bridges=[]
for width,pts,name in src['bridges']:
    if name=='Köhlbrandbrücke':continue  # full elevated structure in koehlbrand.js
    line=s.LineString(pts)
    if not water.intersects(line):continue
    existing=any(abs(project(*p)[0])<34 and 0<project(*p)[1]<184 for p in pts)
    jetty=-6180<pts[0][0]<-5700 and -1185<pts[0][1]<-1020
    paint(line.buffer(width*.52),34 if jetty else 3 if existing else 2)
    bridges.append([width,pts,2 if jetty else int(existing)])
trees=[]
for x,z in src['trees']:
    if x < -7990 or z < -3990 or x>1990 or z>1990:continue
    if nav.getpixel(xy([(x,z)])[0])!=0:continue
    trees.append([x,z,rng.uniform(4.0,12.0),vegetation_mask(x,z)])
# Wooded areas not individually tagged
for p in s.get_parts(s.from_wkt(src['parks'])):
    if p.area<150 or not p.intersects(s.box(-1600,-1800,1200,650)):continue
    x,z,X,Z=p.bounds
    for _ in range(round((Z-z)*(X-x)/155)):
        a,b=rng.uniform(x,X),rng.uniform(z,Z)
        if p.contains(s.Point(a,b)) and banks.contains(s.Point(a,b)):
            trees.append([a,b,rng.uniform(5,11),vegetation_mask(a,b)])
pack('trees',np.array(trees,dtype='<f4'))
data={}
elevation=np.array(json.load(open(out/'heights.json'))).reshape(241,401)*.1
removed=[]
catalog=json.load(open('.cache/bounds.json'))
for gid,x,z,h,X,Z,H,start,n,i,j in catalog:
    key=f'{i},{j}'
    if key not in data:
        file=out/f'city_{i}_{j}.bin.gz'
        data[key]=np.frombuffer(gzip.open(file).read(),dtype='<i2').reshape(-1,4).copy()
    a=data[key][start:start+n]
    a[:,3]%=256
    coords=a[:,:3]*.1-[5000 if i<-4 else 1000,0,1000]
    hx=min(400,max(0,round(((x+X)/2+8000)/25)))
    hz=min(240,max(0,round(((z+Z)/2+4000)/25)))
    if gid in canopy_bottom:
        a[:,1]=np.maximum(a[:,1],canopy_bottom[gid])
        continue
    above=h-elevation[hz,hx]
    if 11.8<h<34 and above<6:
        a[coords[:,1]<h+.12,1]=48
    change=0
    if x<80 and X>-500 and z<-175 and Z>-875 and any(overlap(u,v) for u,_,v in coords):
        change=4
    if -850<(x+X)/2<-729 and -805<(z+Z)/2<-680:change=5
    if -1850<x<-1728 and -991<z<-880:change=11
    project_id=replacement((x+X)/2,(z+Z)/2)
    if project_id in (12,16,17,22,38):change=project_id
    # The 2011 plan keeps the hotel at the north end. The independent
    # Klostertor 10 massing occupies the entire strip up to Nordkanalstraße.
    if gid=='DEHHALKA3Bm00095':change=39
    if gid in ('DEHHALKA2T80001B','DEHHALKA2T80001P','DEHHALKA4Zu0004f'):change=2
    if gid in ('DEHHALKAJ0000zu0','DEHHALKAJ000100z','DEHHALKA10006MLt'):change=7
    if gid=='DEHHALKAP0001FCJ':change=10
    if gid in ('DEHHALKA8aQ0002R','DEHHALKA6gr000Cr','DEHHALKA7uI0000F'):change=21
    if gid=='DEHHALKAJ00011ld':change=9
    if gid in ('DEHHALKAJ00012Rd','DEHHALKAJ00011hK','DEHHALKAJ00012hb','DEHHALKA1fo000GD','DEHHALKAJ00012OJ','DEHHALKAJ00011df','DEHHALKAJ00058qg','DEHHALKAJ00058XU','DEHHALKAJ00011ux'):change=3
    if gid=='DEHHALKAJ0000pM9':change=36
    if gid=='DEHHALKAJ0000zN1':change=8
    # Shared volumes disappear for either of the two historical plans.
    if gid in ('DEHHALKAP0000vYO','DEHHALKAP0000vk4','DEHHALKAP0000vaS','DEHHALKAP0000vCg',
               'DEHHALKAP0000vDj','DEHHALKAP0000vZO','DEHHALKAP0001JFD'):change=38
    if gid=='DEHHALKAP0000vXp':change=37
    if gid in ('DEHHALKAJ0000p3w','DEHHALKAJ00058ut'):change=6
    if gid=='DEHHALKAJ00058rq':change=29
    if gid in ('DEHHALKAJ00058ZG','DEHHALKAJ00058u8'):change=20
    if gid in ('DEHHALKAJ0000pda','DEHHALKAJ0000pRl'):change=13
    if gid in ('DEHHALKA9Yc000AE','DEHHALKA8aQ0002X','DEHHALKA7uI0000C'):change=35
    if gid=='DEHHALKAJ0000tc8':change=1
    if gid in ('DEHHALKA9qA000Bb','DEHHALKA9qA000Bu','DEHHALKA9qA000C4','DEHHALKA9qA000B4','DEHHALKA9qA000Bh','DEHHALKA9qA000Bg'):change=15
    if change:
        removed.append([gid,change,x,z,X,Z])
    if -1850<x<-1820 and H>90 and -980<z<-963:a[:,3]=254
    for t in coords.reshape(-1,3,3):
        if above>5.99 or max(t[:,1])<5:continue
        draw.polygon(xy(t[:,[0,2]]),fill=(60+change if 0<change<4 else change or 255))
    if change:a[:,3]+=change*256
for k,a in data.items():pack('city_'+k.replace(',','_'),a)
walk, docks = make_piers(nav, bridges)
pack('walk',walk)
# Minimap coastlines, including islands
shore=[]
for p in s.get_parts(banks.simplify(3)):
    if p.area<150:continue
    for r in rings(p):shore.append('M'+' '.join(f'{round(x)},{round(z)}' for x,z in r)+'Z')
json.dump(dict(buildings=len(catalog),bridges=bridges,docks=docks,shore=''.join(shore),removed=removed),open(out/'map.json','w'),separators=(',',':'))
print('bridges',len(bridges),'trees',len(trees),'replaced',removed)
