import {route} from './routes.js'
import {inPolygon} from './campus-layout.js'

// Böhm's drawing gives proportions but no scale. The spiral climbs
// around the facade twice. Separate its stacked surfaces by eye height.
export const museum=[-628,-2577],radius=15.6,turn=2*Math.PI
const run=turn*radius*2.03
export function spiral(m,d=0,h=0){
  const t=m/radius+2.55
  return [museum[0]+(radius+d)*Math.sin(t),33.5+35*m/run+h,museum[1]+(radius+d)*Math.cos(t)]
}
export const artTrack={
  title:'Aufstieg',speed:2.6,start:5,length:Math.floor(run),
  point:m=>spiral(m,0,1.68),bearing:m=>Math.PI/2-m/radius-2.55
}
function artFloor(x,z,h) {
  const u=x-museum[0],v=z-museum[1],r=Math.hypot(u,v)
  if(r>29)return
  if(h>30&&r<18){
    if(Math.abs(r-radius)>1.16)return null
    const a=Math.atan2(u,v)-2.55
    for(let i=0;i<4;i++){
      const m=(a+turn*i)*radius
      if(m>=0&&m<=run&&Math.abs(spiral(m)[1]+1.68-h)<.96)return spiral(m)[1]
    }
    return null
  }
  if(r<6.28)return null
  for(let i=0;i<8;i++){
    const a=turn*i/8
    if(Math.hypot(u-Math.cos(a)*11.86,v-Math.sin(a)*11.86)<.95)return null
  }
  if(r<26.25)return 8.15
}

// The two wings of the publishing house enclose a walk-through hall.
export const pressNorth=[[-550,-1597],[-447,-1616],[-458,-1600],[-533,-1589]]
export const pressSouth=[[-518,-1579],[-467,-1589],[-488,-1565]]
export const atrium=[[-533,-1589],[-458,-1600],[-467,-1589],[-518,-1579]]
export const tower=[-465,-1595]

// Workshop scheme traced from Arbeitsheft 6, p. 47. The north bar and
// sinuous south row are modelled separately and have ground-level passages.
export const dalmann=route([
  [-1634,-892],[-1585,-936],[-1536,-965],[-1490,-974],[-1452,-964],
  [-1422,-936],[-1389,-918],[-1359,-919],[-1324,-937],[-1297,-947],
  [-1263,-946],[-1234,-938],[-1208,-944],[-1184,-957]
].map(([x,z])=>[x,5,z]))
export const blocks=[[0,113,6],[119,211,6],[218,308,7],[316,392,5],[400,467,7],[474,dalmann.length,6]]
export const ridge=[[-1676,-928,22,93,9,.096],[-1323,-997.2,159,16,6,.10],[-1212,-1008,57,17,8,.10]]
const stations=[]
for(const [a,b] of blocks)for(let m=a;m<b;m+=2)stations.push(dalmann.at(m))
export function contestFloor(x,z,h,active){
  if(active.has(8)&&Math.abs(x+628)<32&&Math.abs(z+2577)<32)return artFloor(x,z,h)
  if(active.has(9)&&x>-564&&x<-432&&z>-1624&&z<-1560){
    if(Math.hypot(x-tower[0],z-tower[1])<=5.4||inPolygon(x,z,pressNorth)||inPolygon(x,z,pressSouth))return null
    if(inPolygon(x,z,atrium))return 7.63
  }
  if(active.has(12)&&x>-1716&&x<-1165&&z>-1040&&z<-860){
    for(const [x0,z0,w,d,,a] of ridge){
      const u=x-x0,v=z-z0
      if(Math.abs(u*Math.cos(a)-v*Math.sin(a))<w/2&&Math.abs(u*Math.sin(a)+v*Math.cos(a))<d/2)return null
    }
    if(stations.some(([a,,b])=>(x-a)**2+(z-b)**2<8.28**2))return null
    if(Math.abs(z+949+(x+1450)*.10)<51&&x<-1182&&x>-1695)return 5.26
  }
}
