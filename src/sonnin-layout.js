import {canalAngle,canalWorld} from './quarter-layout.js'
import {route} from './routes.js'

// Klostertor 10, east bank only. The plan caps the two zones at IX and
// XVI storeys. These wings and the two towers are an example, not a tracing.
// Each record is [west, east, north, south, storeys, street-level setback].
export const edges=[
  [1,12,4,194,9,4],[44,56,4,194,9,0],
  [12,44,4,15,9,0],[4,56,194,213,6,0]
]
export const highParts=[[12.5,43.5,49,64,16,0],[12.5,43.5,141,156,16,0]]
export const courts=[...edges,...highParts]
export const passage=[94,104]
export const pillars=[...Array.from({length:32},(_,i)=>5+6*i)].filter(z=>z<94||z>104)
export const planArea=courts.reduce((area,[l,r,a,b,n,d],k)=>
  area+((r-l)*n-d)*(b-a)-(k<2?(passage[1]-passage[0])*(r-l-d):0),0)

const c=Math.cos(canalAngle),s=Math.sin(canalAngle)
export const sonnLocal=(x,z)=>[(x-262)*c-(z+1738)*s,(x-262)*s+(z+1738)*c]
export const yardBeds=[[25,33,12,14],[30,79,17,14],[25,122,14,17],[29,176,19,12]]
export function sonnFloor(x,z){
  const [u,v]=sonnLocal(x,z)
  if(u<-.15||u>63||v<.05||v>213.6)return
  if(u<.55||Math.abs(u-1.42)<.62&&pillars.some(p=>Math.abs(p-v)<.65))return null
  for(const [k,[l,r,a,b,,d]] of courts.entries()){
    if(k<2&&v>passage[0]+.43&&v<passage[1]-.43)continue
    if(u>=l+d-.32&&u<=r+.32&&v>=a-.32&&v<=b+.32)return null
  }
  for(const [a,b,w,d] of yardBeds)if(Math.abs(u-a)<w/2+.24&&Math.abs(v-b)<d/2+.24)return null
  if(u>58&&u<59.8&&[21,39,57,75,120,138,156,174,192].some(z=>Math.abs(v-z)<.7))return null
  return 5.57
}

// Ease into each turn between the covered canal walk, court and pavement.
const way=route([[3.12,189],[3.12,158],[3.12,130],[3.12,110],[3.12,105],
  [3.65,102],[5.3,100],[8,99],[17,99],[29,99],[43,99],[54,99],
  [57,98.4],[59.7,96.6],[61,93],[61,82],[61,53],[61,22]].map(([u,v])=>canalWorld(u,v)))
export const arcadeTrack={
  title:'Arkadengang',length:Math.floor(way.length),start:4,speed:2.6,
  point:m=>way.at(m),bearing:m=>way.heading(m)
}
