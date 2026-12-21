import {Kit,person,random} from './geometry.js'
import {board} from './vehicles.js'
import {lockX,catwalk,gates} from './regions.js'
import {cargo} from './seaport.js'

const iron=0x46535e,concrete=0xb7b6ac,warm=0xebe4d7,red=0xb94c32,steel=0x53727b
const sides=[-1,1]
function pier(b,z,high,number){
  const h=high?100:38,w=high?24:15
  b.box(0,2,z,41,13,w,0x848582)
  for(const s of sides){
    b.pole(s*20,2,z,w,13,concrete)
    b.pole(s*20,7.88,z,w+.14,1.96,iron)
    b.box(s*8,h/2+3.1,z,9.3,h-6.2,w-1.6,concrete)
    b.box(s*8,h-1,z,10.6,2.2,w-.3,warm)
    b.box(s*8,h+1,z,8.5,2.2,w-2.7,red)
    for(const dir of sides){
      b.box(s*10,h*.54,z+dir*(w-1.4)*.5,1.3,h*.82,.28,iron)
      b.box(s*7,h*.52,z+dir*(w-1.4)*.5,1,h*.83,.39,0x858886)
    }
  }
  b.box(0,h-4,z,32,5.6,w+2,iron)
  b.box(0,h-.3,z,32.7,2.46,w+3,red)
  b.box(0,h-6,z,34,.43,w+4,warm)
  b.pole(0,h+2.7,z,.45,6.1,warm)
  b.ball(0,h+5.9,z,1.21,1.35,1.21,red)
  for(let i=12;i<h-8;i+=8)b.box(12.93,i,z,1.32,.56,w-1.9,0x898c8b)
  board(b,12.7,19,z,6,3.8,String(number).padStart(2,'0'),Math.PI/2,'#204154')
}
function shutter(b,a,d,high){
  const center=(a+d)*.5,len=d-a-1,h=high?22:14
  b.box(0,9-h/2,center,4.2,h,len,steel)
  for(const y of [8.66,2.4,-3.8,9-h])b.box(0,y,center,6.32,.93,len+.5,iron)
  for(let i=a+4;i<d-3;i+=6.5)b.box(0,9-h/2,i,5.4,h,.68,0x83989b)
  for(const s of sides){
    const x=s*2.9
    for(let i=a+6;i<d-18;i+=13){
      b.beam([x,8.22,i],[x,2.7,i+6.5],.34,.32,warm)
      b.beam([x,2.7,i+6.5],[x,8.22,i+13],.34,.32,warm)
    }
  }
  b.box(0,9.5,center,6,.83,len,red)
  b.box(0,10.15,center,5,.64,len,warm)
}
function walkway(b,rng){
  // The maintenance path climbs above the tall opening in the main channel.
  function point(z,offset,h){
    const y=z<-3427||z>-1205?5+3.5*Math.min((z+3452)/25,(-1180-z)/25):catwalk(z)
    return [19+offset,y+h,z]
  }
  for(let z=-3452;z<-1180;z+=4){
    const next=Math.min(-1180,z+4)
    const [,a]=point(z,0,0),[,d]=point(next,0,0),len=Math.hypot(next-z,a-d)
    const angle=Math.atan2(a-d,next-z)
    b.box(19,(a+d)/2-.44,z+2,6.35,.88,len+.08,concrete,[angle,0,0])
    // Suspend the centre of the catwalk from the portal instead of
    // putting supports in the navigation channel.
    if(z%14===0&&Math.abs(z+2952.5)<102){
      b.beam([0,92,z],[22,92,z],1,1.43,iron)
      b.beam([3,91,z],[16.4,78,z],.41,.41,iron)
      for(const x of [16.05,21.95])b.pole(x,84.6,z,.34,14.4,iron)
    }
    if(z%28===0&&z<-1207&&z>-3427&&Math.abs(z+2952.5)>101){
      for(const s of sides)b.pole(19+s*2.51,a/2-1,z,.88,a+1,iron)
      b.beam([16.48,.5,z],[21.5,a-2,z],.41,.4,iron)
      b.beam([21.5,.5,z],[16.48,a-2,z],.41,.4,iron)
      b.pole(21.57,a+2.5,z,.127,5,iron)
      b.box(21.07,a+5,z,1.31,.2,.4,warm)
      if(rng()<.41)person(b,17.34,a,z-2,rng)
    }
    for(const s of sides){
      b.pole(19+s*3,a+.58,z,.11,1.18,iron)
      for(const h of [.31,.73,1.13])b.beam(point(z,3*s,h),point(next,3*s,h),.078,.076,iron,true)
      b.box(19+2.28*s,(a+d)/2+.021,z+2,.101,.032,len+.01,warm,[angle,0,0])
    }
  }
}
export function barrier(scene){
  const b=new Kit(scene),rng=random(1983)
  b.group.position.x=lockX
  const lift=new Kit(b.group),tall=new Kit(b.group)
  let number=0
  for(const [a,d,n] of gates){
    const step=(d-a)/n
    const points=Array.from({length:n+1},(_,i)=>a+i*step)
    if(a===-3427)for(let i=1;i<n;i++)points[i]+=i<5?-12.5*i:12.5*(n-i)
    points.forEach((z,i)=>{
      const high=n===9&&(i===4||i===5)
      pier(b,z,high,++number)
      if(i===n)return
      const next=points[i+1],shipping=n===9&&i===4
      shutter(shipping?tall:lift,z,next,shipping)
      const y=shipping?92:31.2
      b.box(0,y,(z+next)*.5,7.62,2.3,next-z,iron)
      b.box(0,y+1.32,(z+next)*.5,8.23,.47,next-z,red)
      for(const s of sides){
        b.box(3.9*s,y+2.66,(z+next)*.5,.12,.17,next-z,warm)
        for(let v=z+6;v<next;v+=5)b.pole(3.9*s,y+1.92,v,.14,1.6,warm)
      }
    })
  }
  walkway(b,rng)
  // Operations centre on Neßsand, between the two independent crossings.
  b.box(-21,10.7,-2431,46,13,36,concrete)
  b.box(-21,21.5,-2431,40,9,29,iron)
  b.box(-21,26.3,-2431,44,1.1,33,red)
  b.pole(-21,35.6,-2431,.58,19,warm)
  b.box(-21,44.7,-2431,7,.34,.43,warm)
  for(let i=0;i<8;i++)b.box(-39+i*5,21.6,-2431,.46,9.15,29.3,concrete)
  cargo(b.group,530,-2862,-1.73,.79)
  const small=lift.finish(),large=tall.finish()
  let open=1
  return {group:b.finish(),tick(shut,dt){
    const target=shut?0:1
    const prev=open
    open=dt==null?target:open+Math.sign(target-open)*Math.min(Math.abs(target-open),dt/3.5)
    const easing=open*open*(3-2*open)
    small.position.y=20*easing
    large.position.y=79*easing
    return prev!==open
  }}
}
