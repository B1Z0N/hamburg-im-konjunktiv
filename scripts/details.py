"""Match current cadastral envelopes to older detailed photogrammetric structures."""
from pathlib import Path
from lxml import etree as xml
import numpy as np
from city import parse,triangles
import json,gzip,sys
from collections import defaultdict

archive=Path(sys.argv[1])
folder=Path('public/data')
catalog=json.load(open('.cache/bounds.json'))
buildings=np.array([b[1:7] for b in catalog])
idx='{http://www.opengis.net/gml}id'
def find(a):
    x,z,h,X,Z,H=a
    dx=np.maximum(0,np.minimum(X,buildings[:,3])-np.maximum(x,buildings[:,0]))
    dz=np.maximum(0,np.minimum(Z,buildings[:,4])-np.maximum(z,buildings[:,1]))
    area=(X-x)*(Z-z)
    scores=dx*dz/(area+(buildings[:,3]-buildings[:,0])*(buildings[:,4]-buildings[:,1])-dx*dz+.01)
    best=np.argmax(scores)
    return scores[best],catalog[best]
# Public squares and sight lines where textures matter at pedestrian height.
def focus(bounds):
    x,z,h,X,Z,H=bounds
    centres=[(-916,-1838,77),(-623,-1805,52),(-390,-1820,43),(-1789,-936,115),(-310,-2240,68),(-580,-2079,65),(-1259,-2294,56),(-1128,-2080,60),(-2110,-1370,66)]
    return H>22 and any(x<a+r and X>a-r and z<b+r and Z>b-r for a,b,r in centres)
def iter_models():
    for tile in ['6431','6432','6433','6434','6531','6532','6533','6534','6632','6633','6634','6732','6733','6734']:
        for _,b in xml.iterparse(str(archive/tile/(tile+'.gml')),tag='{*}Building',events=['end']):
            points=np.fromstring(' '.join(t.text for t in b.iterfind('.//{*}posList')),sep=' ').reshape(-1,3)
            if len(points):
                points=points[:,[0,1,2]]*[1,-1,1]+[-567000,5932000,0]
                bounds=np.r_[points.min(axis=0),points.max(axis=0)]
                x,z,h,X,Z,H=bounds
                if 'all' in sys.argv or focus(bounds) or H>59 or (x<540 and X>-1110 and z<-365 and Z>-1030) or (x<-2050 and X>-2860 and z<-630 and Z>-1540):
                    score,match=find(bounds)
                    yield b,tile,bounds,score,match
            b.clear()
def texture_names(b,tile):
    return [tile+'/'+t.text.replace(chr(92),'/') for t in b.iterfind('.//{*}imageURI')]

if 'inspect' in sys.argv:
    for b,tile,bounds,score,m in iter_models():
        size=sum((archive/t).stat().st_size for t in texture_names(b,tile))
        print(tile,b.get(idx),*map(round,bounds),round(score,2),m[0],round(m[6]),round(size/1024))
    sys.exit(0)

# Keep textures byte for byte. Runtime GPU upload caps their resolution.
chunks=[]
blobs=bytearray()
used=[]
for b,tile,bounds,score,m in iter_models():
    x,z,h,X,Z,H=bounds
    uid=b.get(idx)
    if uid!=m[0] or score<.81:continue
    if not (H>100 or focus(bounds) or (H>22 and -600<x<370 and -910<z<-430)):continue
    paths=texture_names(b,tile)
    if not paths:continue
    uv={}
    for i,tex in enumerate(b.iterfind('.//{*}ParameterizedTexture')):
        for t in tex.iterfind('.//{*}textureCoordinates'):
            uv[t.get('ring')[1:]]=(i,np.fromstring(t.text,sep=' ').reshape(-1,2)[:-1])
    groups=defaultdict(list)
    for poly in b.iterfind('.//{*}Polygon'):
        face=parse(poly)
        if not face:continue
        xyz,ends=face
        ids=[t.get(idx) for t in poly.iterfind('.//{*}LinearRing')]
        if not all(i in uv for i in ids):continue
        texid=uv[ids[0]][0]
        uvs=np.vstack([uv[i][1] for i in ids])
        if len(uvs)!=len(xyz):continue
        indices=triangles(xyz,ends)
        if not len(indices):continue
        pos=xyz[indices][:,[0,2,1]]
        pos[pos[:,1]<h+1.25,1]=min(4.96,h)
        groups[texid].append(np.hstack([pos,uvs[indices]]))
    if not groups:continue
    for i,verts in groups.items():
        jpeg=(archive/paths[i]).read_bytes()
        mesh=np.vstack(verts).astype('<f4')
        item=dict(jpg=len(jpeg),count=len(mesh),offset=len(blobs),entry=m[7:],id=uid)
        chunks.append(item)
        blobs.extend(jpeg)
        blobs.extend(mesh.tobytes())
    used.append(uid)
with gzip.GzipFile(folder/'details.bin.gz','wb',mtime=0) as f:f.write(blobs)
json.dump(chunks,open(folder/'details.json','w'))
print('LoD3 objects:',len(used),'textures:',len(chunks),'size:',len(blobs))
