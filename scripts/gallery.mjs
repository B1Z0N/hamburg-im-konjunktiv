import {copyFileSync} from 'node:fs'
import {stops,cityScenes} from '../guide/stops.js'
for(const item of [...stops,...cityScenes]){
  for(const side of ['heute','entwurf']){
    const file=item.no+'-'+side+'.jpg'
    copyFileSync('.cache/guide/'+file,'public/data/guide-'+file)
  }
}
