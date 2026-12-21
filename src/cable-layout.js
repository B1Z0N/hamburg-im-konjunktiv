// St. Pauli to Steinwerder. The length follows the sites inferred from
// the 2014 views, rather than stretching the model to the 2012 press figure.
export const stations=[[-2679,-1997],[-2589,-685]]
const [x,z]=stations[0], dx=stations[1][0]-x,dz=stations[1][1]-z
export const cableLength=Math.hypot(dx,dz)
export const cableYaw=Math.atan2(dx,dz)
const c=dz/cableLength,s=dx/cableLength
export const lane=6,carCount=24
export const heights=[[0,30.85],[218,110.95],[1105,140],[cableLength,14.86]]
export const cableXY=(t,d=0)=>[x+t*s+d*c,z+t*c-d*s]
export const cableLocal=(a,b)=>[(a-x)*s+(b-z)*c,(a-x)*c-(b-z)*s]

// A parabolic sag for each span. Smooth the changes of gradient over
// the saddles and the station rollers so the carriage does not jump.
const sag=[3,30,3.2]
function easedDistance(d,extent,start,end){
  // Integrate a linear gradient ramp at either end of the span.
  const length=extent-(start+end)/2
  if(d<start)return d*d/(2*start*length)
  if(extent-d<end)return 1-(extent-d)**2/(2*end*length)
  return (d-start/2)/length
}
export function cableAt(t){
  if(t<=12)return heights[0][1]
  if(cableLength-t<=12)return heights[3][1]
  const i=t<heights[1][0]?0:t<heights[2][0]?1:2
  const [a,y]=heights[i],[b,h]=heights[i+1]
  const u=i===0?a+12:a,v=i===2?b-12:b
  const f=easedDistance(t-u,v-u,i===0?19:15,i===2?19:15)
  return y+(h-y)*f-4*sag[i]*f*(1-f)
}
export const carriageAngle=t=>Math.atan2(cableAt(t+1.18)-cableAt(t-1.18),2.36)
export function alongCable(t,d=0){
  const [x,z]=cableXY(t,d)
  return [x,cableAt(t),z]
}

// All three quantities increase monotonically. A station transfer moves
// slowly, then accelerates into the line. Arc length is the actual travel
// distance shown on the slider, including the two steep inclines.
const count=Math.ceil(cableLength*24),step=cableLength/count
const lengths=new Float64Array(count+1),seconds=new Float64Array(count+1)
const cruise=5.45,creep=1.04
function speed(m){
  const d=Math.min(m,cableLength-m)
  if(d<=6)return creep
  if(d>=31)return cruise
  return Math.sqrt(creep**2+(cruise**2-creep**2)*(d-6)/25)
}
let y=cableAt(0)
for(let i=1;i<=count;i++){
  const t=i*step,h=cableAt(t),ds=Math.hypot(step,h-y)
  lengths[i]=lengths[i-1]+ds
  seconds[i]=seconds[i-1]+ds/speed(t-step*.5)
  y=h
}
function cursor(table,n){
  if(n<=0)return 0
  if(n>=table[count])return count
  let a=0,b=count
  while(b-a>1){
    const j=(a+b)>>1
    if(table[j]<=n)a=j
    else b=j
  }
  return a+(n-table[a])/(table[b]-table[a])
}
function at(table,f){
  const i=Math.min(count-1,Math.floor(f))
  return table[i]+(f-i)*(table[i+1]-table[i])
}
export const timeAt=distance=>at(seconds,cursor(lengths,distance))
export const lineTime=seconds[count],turnTime=Math.PI*lane/creep
export const cycleTime=2*(lineTime+turnTime)
export const carPath=(time,index=0)=>{
  const raw=time+cycleTime*index/carCount
  let t=((raw%cycleTime)+cycleTime)%cycleTime
  const returning=t>=lineTime+turnTime
  if(returning)t-=lineTime+turnTime
  const a=returning?Math.PI:0
  if(t<=lineTime){
    const m=step*cursor(seconds,returning?lineTime-t:t)
    return {p:alongCable(m,returning?-lane:lane),angle:cableYaw+a,pitch:carriageAngle(m)*(returning?-1:1)}
  }
  // With local +z facing Steinwerder, a clockwise semicircle at either
  // terminus joins the two lanes with a tangent in the direction of travel.
  const phi=(t-lineTime)*Math.PI/turnTime,sign=returning?-1:1
  const m=returning?0:cableLength
  const [xx,zz]=cableXY(m+sign*lane*Math.sin(phi),sign*lane*Math.cos(phi))
  return {p:[xx,cableAt(m),zz],angle:cableYaw+a-phi,pitch:0}
}
export const cableTrack={
  title:'Gondelfahrt',length:lengths[count],start:lengths[Math.round(703/step)],speed:cruise,
  advance(m,dt){return at(lengths,cursor(seconds,timeAt(m)+dt))},
  point(m){
    const [x,h,z]=alongCable(step*cursor(lengths,m),lane)
    return [x,h-4.83,z]
  }
}

export function cableFloor(x,z){
  const [m,d]=cableLocal(x,z)
  for(const [i,t] of [[1,218],[2,1105]]){
    const foot=i===1?10.4:15.7
    if(Math.abs(Math.abs(m-t)-5.9)<2.79&&Math.abs(Math.abs(d)-foot)<2.79)return null
  }
  const north=m<cableLength*.5,v=north?m:cableLength-m,u=north?d:-d
  if(v< -10||v>32||Math.abs(u)>21)return
  if(v<=3.35&&Math.abs(u)<16.2)return null
  if(v>3.1&&v<20&&Math.abs(u)<1.76)return null
  if(v<6.65&&Math.abs(u)>9.7&&Math.abs(u)<16.2)return null
  if(v>6&&v<24.65&&Math.abs(Math.abs(u)-10.85)<1.85)return null
  if(v>=-2&&v<=29&&Math.abs(u)<17.9)return north?21.16:5.095
}
export function cableClearing(x,z){
  if(x< -2710||x> -2545||z< -2018||z> -666)return false
  const [m,d]=cableLocal(x,z)
  if(Math.abs(d)<20 && (m>=-9&&m<38||m>cableLength-37&&m<=cableLength+10))return true
  return Math.abs(m-218)<11&&Math.abs(d)<15||Math.abs(m-1105)<11&&Math.abs(d)<20
}
