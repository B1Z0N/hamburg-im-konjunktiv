"""Download LGV 2026 orthophotos at the actual local UTM32 bounds."""
from pathlib import Path
import subprocess
folder=Path('public/data')
for i,x,z,w,d,width,height in [(18,7500,2000,5000,4800,3000,2880),(32,-21500,-5500,7000,5600,3500,2800)]:
    u,v=x+567000,5932000-z
    target=folder/f'region-{i}.jpg'
    if target.exists() and target.stat().st_size>10000:continue
    url=('https://geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:25832'
         f'&BBOX={u},{v-d},{u+w},{v}&WIDTH={width}&HEIGHT={height}&LAYERS=dop_zeitreihe_unbelaubt&STYLES=&TIME=2026&FORMAT=image/jpeg')
    subprocess.run(['curl','-fsSL','--retry','3','--max-time','90',url,'-o',str(target)],check=True)
    assert target.read_bytes()[:2]==b'\xff\xd8',target
    print(target,target.stat().st_size,flush=True)
