import {Kit,person,random} from './geometry.js'
import {prism} from './oldtown.js'
import {board,shell} from './vehicles.js'
import {span} from './roads.js'
import {polder,dockWalls,mainDike,sideDike,tanks,jettySheds,harbourTrack} from './regions.js'

const iron=0x455664,white=0xe6e4da,orange=0xd27d36,red=0xa94232,asphalt=0x6f7473
function gantry(b,x,z,side){
  const u=x+side*25
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const v=z+k*14
      b.box(u+s*18,9,v,5,4,10,iron)
      b.beam([u+s*18,10,v],[u+s*11,46,v],3.2,3.8,orange)
      b.beam([u+s*18,13,v],[u-s*10,44,v],1,1,orange)
      b.box(u+s*11,45,z,4,3.8,34,orange)
    }
    const v=z+s*8
    b.beam([x+side*11,44,v],[x+side*14,81,v],3,3,orange)
    b.beam([x+side*14,81,v],[x+side*46,44,v],2.7,2.7,orange)
    for(const stop of [-62,-27,66])b.beam([x+side*14,80,v],[x+side*stop,49,v],.51,.51,white)
    b.box(x+side*7,48,v,149,3.25,2.52,orange)
    for(let j=0;j<20;j++){
      const u=x+side*(7*j-64)
      b.beam([u,49,v],[u+side*3.48,52.3,v],.56,.56,orange)
      b.beam([u+side*3.48,52.3,v],[u+side*7,49,v],.56,.56,orange)
    }
    b.box(x+side*7,52.4,v,149,.72,.68,orange)
  }
  b.box(x+side*14,81,z,3.7,1.3,20,orange)
  b.box(x+side*57,52,z,18,8,19,white)
  b.box(x-side*30,46,z,8,4,19,iron)
  b.box(x-side*30,43,z-6,5,4.2,5,0x758e97)
  for(const s of [-1,1])b.pole(x-side*30,33,z+4*s,.27,20,iron)
  b.box(x-side*30,23,z,3.7,1.3,14,orange)
}
export function cargo(parent,x,z,angle,scale=1){
  const b=new Kit(parent)
  b.group.position.set(x,0,z)
  b.group.rotation.y=angle
  b.group.scale.setScalar(scale)
  const sections=[[-141,.75],[-126,.98],[-91,1],[43,1],[99,.95],[119,.65],[139,.13],[140,.01]]
  const cross=sections.map(([v,w])=>[
    [-21*w,-4,v],[-23*w,2.4,v],[-23*w,11,v],[23*w,11,v],[23*w,2.4,v],[21*w,-4,v]
  ])
  shell(b.group,cross,[red,0x1e3949,0x848286,0x1e3949,red,red],0x293f4f)
  b.box(0,20,-98,32,18,26,white)
  b.box(0,29,-98,47,3,15,0x3c545e)
  b.box(0,31,-98,48,.85,16,white)
  b.box(0,34,-104,12,10,7,red)
  b.box(0,39.5,-104,12,1,7,iron)
  b.pole(0,38,-94,.8,15,white)
  b.box(0,45,-94,8,1,.6,white)
  for(let i=0;i<4;i++){
    b.box(0,14+i*3.7,-98,33,.52,27.7,0xb5b7b2)
    for(let j=0;j<9;j++)b.box(j*3.2-12.8,15.2+i*3.7,-84.9,1.7,1.27,.23,iron)
  }
  const rng=random(847),colors=[0x944234,0x274852,0xb5976d,0xb25e3e,0x5f7771,0x657894]
  for(let j=-5;j<=5;j++)for(let v=-71;v<111;v+=13){
    const l=1+Math.floor(rng()*3)
    for(let k=0;k<l;k++)b.box(j*3.07,12.41+k*2.82,v,2.9,2.75,12.41,colors[Math.floor(rng()*colors.length)])
  }
  b.pole(0,18,119,.51,14,white)
  return b.finish()
}

function dike(b,r,wide){
  const w=wide?36:17
  for(let m=0;m<r.length;m+=24){
    const end=Math.min(m+24,r.length)
    span(b,r,m,end,0,-.12,w+11,8.65,0x716e59,3.8)
    span(b,r,m,end,0,-.06,w,1.5,0x939789,2.6)
    span(b,r,m,end,0,0,w*.71,1.47,asphalt,1.2)
    span(b,r,m,Math.min(end,m+13),0,.05,.29,.12,white)
    for(const s of [-1,1])span(b,r,m,end,s*(w*.5-.46),.96,.29,1,iron,.89)
  }
}
function refinery(b,x,z,rng){
  for(let i=0;i<8;i++){
    const u=x+(rng()-.5)*140,v=z+(rng()-.5)*260,h=45+rng()*110
    b.pole(u,7+h/2,v,8,h,iron)
    for(let j=15;j<h;j+=18)b.pole(u,j+7,v,10,1.63,white)
    for(let j=0;j<3;j++)b.pole(u,h+5-j*4,v,8.3,2.4,red)
    b.beam([x,28,z],[u,28,v],2,2,white,true)
  }
}
export function seaport(scene){
  const b=new Kit(scene),rng=random(1972)
  prism(b.group,polder,-1.7,8.7,0x9d9a83)
  dike(b,mainDike,true)
  dike(b,sideDike,false)
  for(const [i,[x,z]] of polder.entries()){
    const [u,v]=polder[(i+1)%polder.length]
    const len=Math.hypot(u-x,v-z)
    b.box((x+u)/2,3,(z+v)/2,5,8.4,len+1.6,0x777b76,[0,Math.atan2(u-x,v-z),0])
  }
  for(const {x,z,w,d,h} of jettySheds){
    b.box(x,7+h/2,z,w,h,d,0xc0beb2)
    b.box(x,7+h,z,w+1,.9,d+1,0x746e64)
    for(let k=-2;k<=2;k++)b.box(x+k*w*.192,9+h,z,w*.092,4.2,d*.83,0x9ca8a3)
    for(const s of [-1,1]){
      b.box(x+s*w/2,h+2,z,1.1,4,d-.8,0x52636c)
      for(let j=-6;j<=6;j++)b.box(x+s*w/2,12.4,z+j*20,1,11,15,0x686967)
    }
  }
  for(const {x,z,h} of tanks){
    b.pole(x,8+h/2,z,92,h,0xd7d8d1)
    b.pole(x,8+h,z,93,1.3,0x8e9694)
    for(const y of [8.44,h+3])b.pole(x,y,z,92.4,1.22,0x99745d)
  }
  for(const side of [-1,1]){
    const x=dockWalls[(side+1)/2]
    b.box(x+side*89,6.83,-46254,170,.45,930,0x9c9284)
    for(let j=0;j<7;j++)gantry(b,x,-46617+119*j,side)
    for(let j=0;j<93;j++){
      const z=-46704+j*10
      b.box(x-side*2.35,3,z,1.3,8.1,1.64,iron)
      b.pole(x+side*5,7.53,z,1.44,.95,iron)
      if(j%4===0){
        b.pole(x+side*62,22,z,.83,30,iron)
        b.box(x+side*62,37,z,5,1.7,1.54,white)
      }
    }
    b.box(x+side*154,6.83,-44975,25,.61,3510,asphalt)
    for(let j=0;j<=5;j++)b.box(x+side*777,6.91,-45944+523*j,1466,.32,37,asphalt)
    for(const v of [-2,1])b.box(x+side*(417+v*5),14,-44973,4,3.5,3521,0xe6d7bd)
    for(let j=0;j<160;j++)b.box(x+side*414,11,-46719+j*22,24,7.8,2,iron)
    for(let j=0;j<2;j++)refinery(b,x+side*459,-45715+j*1708,rng)
  }
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const x=-104868+110*i,z=-45550+480*j
    b.box(x,13,z,88,12,354,0x777e81)
    b.box(x,19.5,z,90,1.3,360,0xbcb8a9)
  }
  for(let j=0;j<18;j++){
    const x=-104976-j%4*4,z=-46580+rng()*530
    person(b,x,7.08,z,rng)
  }
  board(b,-104973,10.26,-46231,9.5,1.5,'SCHARHÖRN   /   KAI  1',Math.PI*.5)
  cargo(b.group,-104427,-46302,0)
  cargo(b.group,-104872,-46003,Math.PI,.87)
  cargo(b.group,-103966,-49102,-1.52,1.12)
  // Eye level on a moving pilot vessel. Hull and rails share the trip position.
  const vessel=new Kit(b.group)
  vessel.box(0,6,-3,13,12,22,white)
  vessel.box(0,2.1,10,13,5.3,12,0x2d4556)
  vessel.box(0,4.78,10,13.3,.26,12.2,0xd2c3a9)
  vessel.pole(0,8.74,15,.15,8,white)
  vessel.box(0,12.6,15,2.2,.11,.11,white)
  for(let i=-6;i<=6;i+=2)vessel.pole(i,12.52,7.96,.067,1.05,iron)
  for(const y of [12.4,13.04])vessel.box(0,y,7.96,12.7,.063,.078,iron)
  const deck=vessel.finish()
  return {group:b.finish(),tick(m){
    const [x,,z]=harbourTrack.point(m??480)
    deck.position.set(x,0,z)
    deck.rotation.y=Math.PI-harbourTrack.bearing(m??480)
  }}
}
