import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
import {campusAngle,buildings,apron} from './campus-layout.js'

const ground=5.19, ivory=0xece7dd, slate=0x456372
function site(b){
  const poly=new T.Shape(apron.map(([x,z])=>new T.Vector2(x,-z)))
  const shell=new T.ExtrudeGeometry(poly,{depth:6,bevelEnabled:false})
  shell.rotateX(-Math.PI/2)
  const slab=new T.Mesh(shell,[new T.MeshLambertMaterial({color:0xc2bdb2}),new T.MeshLambertMaterial({color:0x7d7771})])
  slab.position.y=ground-6
  slab.receiveShadow=slab.castShadow=true
  b.group.add(slab)
  // Boulevard, open square and two routes to the water.
  b.box(54,ground+.006,-46,897,.018,12,0x939090)
  b.box(-30,ground+.025,-46,735,.03,2,0x768758)
  for(const z of [-51.4,-40.6])b.box(53,ground+.03,z,894,.07,.45,ivory)
  pave(b.group,0,ground+.04,-3,71,68)
  pave(b.group,3,ground+.038,-70,881,29)
  pave(b.group,-1,ground+.036,30,640,3)
  for(let j=0;j<20;j++){
    const u=j*3-28
    b.box(u,ground+.06,4,.09,.04,47,0x878889)
  }
  for(const u of [-34,34]){
    for(let i=0;i<5;i++){
      const v=-24+11*i
      b.box(u,ground+.26,v,1.56,.53,7.3,0xbaaa92)
      b.box(u,ground+.55,v,1.56,.05,7.3,0x957153)
    }
  }
  for(let u=-504;u<288;u+=6){
    b.pole(u,ground+.57,31.2,.093,1.14,0x3e4c57)
    for(const y of [.39,.8,1.12])b.box(u+3,ground+y,31.2,6,.064,.073,0x3e4c57)
  }
  // University sports field north of the grid.
  b.box(306,ground+.09,-205,169,.18,81,0xa36450)
  b.box(306,ground+.2,-205,150,.08,70,0x7e9853)
  for(const d of [-1,1]){
    b.box(306,ground+.249,-205+31*d,104,.034,.22,ivory)
    for(const i of [0,d])b.box(306+i*52,ground+.249,-205,.22,.034,62,ivory)
  }
}
function faculty(b,{u,v,w,d,floors,kind},r){
  const h=floors*3.75,H=ground+h
  const tone=kind===2?0x99acb4:kind===1?0xc1ac96:ivory
  const glass=kind===2?0x678794:[0x506671,0x3f5360,0x59707d][Math.floor(r()*3)]
  b.box(u,ground+h/2,v,w-.25,h-.08,d-.25,glass,null,'glass')
  b.box(u,H,v,w,.28,d,tone)
  b.box(u,H+.15,v,w-1.6,.15,d-1.6,0xb0b2aa)
  for(let j=1;j<floors;j++){
    const y=ground+3.75*j
    b.box(u,y,v,w,kind===2?.32:1.04,d,tone)
    if(kind!==2)b.box(u,y+.39,v,w+.19,.12,d+.19,ivory)
  }
  for(const [a,span,depth] of [[0,w,d],[1,d,w]]){
    const n=Math.round(span/3.62)
    for(let i=0;i<=n;i++){
      const y=ground+h*.5
      const t=(span-1.21)*(i/n-.5)
      const width=kind===2?.15:.67
      b.box(u+(a?0:t),y,v+(a?t:0),a?w+.03:width,h,a?width:d+.03,tone)
    }
    for(let j=1;j<=n;j+=2){
      const offset=span*((j-.5)/n-.5)
      for(let k=1;k<floors;k++){
        if(r()>.33)continue
        const shade=r()<.5?slate:0x94a2a3
        b.box(u+(a?0:offset),ground+k*3.75+2.7,v+(a?offset:0),a?w-.19:span/n-.5,1.15,a?span/n-.5:d-.19,shade)
      }
    }
  }
  if(floors>4){
    b.box(u,H+1.15,v,w*.34,1.9,d*.45,0xaaa79f)
    b.box(u,H+2.16,v,w*.34+.65,.19,d*.45+.63,tone)
  }
}
export function campus(scene){
  const b=new Kit(scene),rng=random(2009)
  b.group.position.set(64,0,37)
  b.group.rotation.y=-campusAngle
  site(b)
  for(const block of buildings)faculty(b,block,rng)
  for(let i=0;i<81;i++){
    const u=-354+i*10.4
    if(Math.abs(u)<36)continue
    tree(b,u,ground,-46,5.5+3*rng(),rng,false)
    if(i%2===0){
      b.pole(u,ground+2.57,-38,.12,5.1,0x39464d)
      b.box(u,ground+5.1,-38.5,.36,.19,1.36,0x384954)
    }
  }
  for(let i=0;i<12;i++){
    const u=-375+72*i
    for(const f of [-1,1])person(b,u+f*rng()*9,ground,-37+f*rng(),rng)
  }
  for(let i=0;i<42;i++){
    const u=rng()*55-27,v=rng()*48-26
    if(Math.hypot(u+10,v-22)>8)person(b,u,ground+.05,v,rng)
  }
  for(let i=0;i<5;i++)for(const f of [-1,1])tree(b,32*f,ground,18-i*11,7,rng)
  for(let u=0;u<468;u+=9)tree(b,u,ground,-212-u*.109,6+rng()*4,rng,false)
  return {group:b.finish()}
}
