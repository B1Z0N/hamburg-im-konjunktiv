import * as T from 'three'
import {Kit,person,random} from './geometry.js'
import {maglev,spread} from './routes.js'
import {board,tr08End} from './vehicles.js'

const concrete=0xa7a6a2,steel=0x51616d,white=0xe6e1d7
function station(b){
  const r=random(2901)
  b.box(-258,8.16,-2052,10,2.8,152,0xb7b4af)
  for(const s of [-1,1]){
    b.box(-258+s*4.25,9.573,-2052,.32,.022,152,white)
    for(let i=0;i<148;i+=2)b.box(-258+s*4.24,9.591,-2126+i,.3,.015,.096,0x899495)
    b.box(-258+s*4.958,8.82,-2052,.12,1.3,152,steel)
    for(let i=0;i<6;i++)b.pole(-258+s*14,14.4,-2124+26*i,.58,16.6,steel)
    for(let i=0;i<3;i++){
      const z=-2106+46*i
      b.box(-258+s*2.7,10,z,1.05,.34,4,0x77523e)
      b.box(-258+s*2.38,10.36,z,.16,.66,4,0x76513e)
    }
  }
  for(let i=0;i<42;i++)person(b,-258+(r()-.5)*8,9.56,-2125+r()*133,r)
  for(const z of [-2098,-2058,-2018]){
    b.pole(-258,15.77,z,.16,12.4,steel)
    for(const s of [-1,1]){
      if(s<0)b.box(-258,13.3,z,5.84,.962,.21,steel)
      board(b,-258,13.3,z+s*.116,5.76,.91,'Hamburg Hbf',s<0?Math.PI:0)
      b.box(-258+s*2.37,12.34,z,1.23,.68,.26,steel)
      for(const f of [-1,1])board(b,-258+s*2.37,12.34,z+f*.14,1.19,.67,s<0?'1':'2',f<0?Math.PI:0)
    }
  }
  // T-shaped gridded roof over the crossing and the island platform.
  for(const [x,z,width,depth] of [[-268,-2142,201,60],[-258,-2046,45,132]]){
    b.box(x,22.07,z,width,.18,depth,0xabc8cd,null,'rail')
    for(let i=-width/2;i<=width/2;i+=3){
      b.box(x+i,22,z,i%15===0?.37:.133,.43,depth,steel)
      b.box(x+i,21.76,z,.15,.07,depth,white)
    }
    for(let i=-depth/2;i<=depth/2;i+=3)b.box(x,22,z+i,width,.28,.16,steel)
    for(const s of [-1,1]){
      b.box(x,21.71,z+s*depth*.5,width,.71,.37,steel)
      b.box(x+s*width*.5,21.71,z,.37,.71,depth,steel)
    }
  }
  for(let x=-356;x<=-177;x+=24)for(const z of [-2119,-2164])b.pole(x,14,z,.77,15.52,steel)
  // The crossing remains at street level with the guideway passing beneath.
  b.box(-258,14.505,-1974,151,1.07,21.8,concrete,[0,.246,0])
  b.box(-258,15.04,-1974,151,.03,16,steel,[0,.246,0])
  for(let i=-72;i<=72;i+=6)b.box(-258+i*.9699,15.075,-1974-i*.2435,3,.02,.18,white,[0,.246,0])
  for(const x of [-308,-282,-236,-204]){
    const z=-1974-(x+258)*.25
    b.box(x,10.05,z,1.1,8.15,21,concrete,[0,.246,0])
  }
  for(const s of [-1,1])b.box(-258+s*2.71,15.55,-1974+s*10.48,151,1.22,.16,steel,[0,.246,0])
}
function guideway(b){
  for(const s of [-1,1]){
    for(let m=0;m<maglev.length;m+=5){
      const n=Math.min(maglev.length,m+5)
      const [x,y,z]=maglev.at(m,s*spread(m))
      const [u,h,v]=maglev.at(n,s*spread(n))
      const len=Math.hypot(u-x,v-z)
      const rot=[Math.atan2(y-h,len),Math.atan2(u-x,v-z),0]
      const w=Math.hypot(len,h-y)
      b.box((x+u)/2,(y+h)/2-.184,(z+v)/2,2.79,.362,w+.079,0x646e75,rot)
      b.box((x+u)/2,(y+h)/2-.892,(z+v)/2,1.85,1.165,w+.074,concrete,rot)
      for(const side of [-1,1])b.box((x+u)/2+side*Math.cos(rot[1])*1.14,(y+h)/2+.021,(z+v)/2-side*Math.sin(rot[1])*1.14,.28,.051,w+.086,0xd1d4d7,rot)
      if(m%25===0){
        if(m<405)b.pole(x,(y-2)/2,z,1.6,y-.33,concrete)
        else if(s===1){
          const {x,y,z,angle}=maglev.frame(m)
          b.pole(x,(y-2.23)/2,z,2.42,y-1.42,concrete)
          b.box(x,y-2.08,z,7.88,1.23,2.85,concrete,[0,angle,0])
        }
      }
    }
  }
}
function train(parent,side,riding=false){
  const train=new T.Group()
  parent.add(train)
  const cars=[tr08End(train),tr08End(train,true),tr08End(train,true),tr08End(train)]
  const cab=new Kit(train)
  cab.box(0,1.93,2.27,3.54,.52,.78,steel)
  cab.box(0,1.57,0,3.75,.28,5,0x454a52)
  cab.box(0,3.882,0,3.75,.28,5,white)
  for(const s of [-1,1]){
    cab.box(s*1.72,2.68,0,.12,2.27,.14,steel)
    cab.beam([s*1.7,3.86,1.91],[s*1.7,2.08,2.62],.174,.19,steel)
    cab.box(s*1.72,1.89,0,.18,.61,5,white)
    cab.box(s*.947,2.14,1.93,.84,.21,.38,0x1e2c36)
  }
  cab.box(1.01,2.265,2.04,.872,.21,.23,0x213847)
  board(cab,1.01,2.268,1.917,.843,.161,'Moorfleet   →',Math.PI,'#12253a','#a7d6e5')
  const interior=cab.finish(false)
  const set=(car,m,reverse=false)=>{
    const [x,y,z]=maglev.at(m,side*spread(m))
    const {angle,pitch}=maglev.frame(m)
    car.position.set(x,y,z);car.rotation.set(reverse?-pitch:pitch,angle+(reverse?Math.PI:0),0,'YXZ')
  }
  return (distance=0,ride=riding)=>{
    cars[0].visible=!ride
    interior.visible=ride
    set(interior,distance+126)
    for(const [i,t] of [120,93.995,69.075,43.07].entries())set(cars[i],distance+t,i===3)
  }
}
export function transrapid(scene){
  const b=new Kit(scene)
  station(b)
  guideway(b)
  const moving=train(b.group,-1)
  const parked=train(b.group,1)
  parked(0)
  moving()
  return {group:b.finish(),tick(distance){moving(distance??0,distance!==undefined)}}
}
