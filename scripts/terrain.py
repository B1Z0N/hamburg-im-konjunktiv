"""Resample Hamburg DGM 25. Preserve a level interface at the harbour aprons."""
import numpy as np,zipfile,sys,json
from pathlib import Path
src=zipfile.ZipFile(sys.argv[1])
a=np.full((241,401),5.0)
for i in range(559,570):
    for j in range(5930,5937):
        path=f'dgm25_hh_2000/s32_{i}/dgm25_32_{i}_{j}_1_hh.xyz'
        for u,v,h in np.loadtxt(src.open(path)):
            x,z=int((u-559000)/25),int((5936000-v)/25)
            if 0<=x<=400 and 0<=z<=240 and h>5:a[z,x]=h
# Soft transitions across construction sites, quay steps and sharp updates.
z,x=np.mgrid[-4000:2001:25,-8000:2001:25]
def ease(t):
    t=np.clip(t,0,1)
    return t*t*(3-2*t)
a=(a*4+np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/8
edge=-1190+np.clip((x+1800)*.20,-250,70)
edge+=np.clip((-x-3350)/1600,0,1)*490
a=5+(a-5)*ease((edge-z)/180)
# Ground plate for the archaeological square and the northern cable car terminal
for u,v,r,h in [(-916,-1838,70,9),(-2679,-1997,22,20.95)]:
    mask=ease((np.hypot(x-u,z-v)-r)/46)
    a=h*(1-mask)+a*mask
out=Path('public/data')
(out/'heights.json').write_text(json.dumps(np.rint(a*10).astype('int16').ravel().tolist(),separators=(',',':')))
print('Height range',np.min(a),np.max(a))
