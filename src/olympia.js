import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
const arc=Math.PI*2
const stone=0xe6e1d4, glass=0x577180, pearl=0xf5f3ed, zinc=0x959c9e
// Parametric rings with separate inner, outer and height profiles.
function strip(parent,segments,a,b,color){
  const pos=[]
  for(let i=0;i<segments;i++){
    const u=i/segments*arc,v=(i+1)/segments*arc
    pos.push(...a(u),...b(u),...b(v),...a(u),...b(v),...a(v))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
}
function stadium(group,r){
  const b=new Kit(group)
  b.group.position.set(-615,0,-5);b.group.rotation.y=.29
  const root=b.group
  const oval=(w,d,y)=>a=>[w*Math.cos(a),y,d*Math.sin(a)]
  const level=y=>()=>[0,y,0]
  const track=(w,y)=>a=>[Math.cos(a)*w,y,Math.sin(a)*w+Math.sign(Math.sin(a))*42.195]
  strip(root,160,level(5.11),oval(151,173,5.11),0xc7c4b8)
  strip(root,160,level(5.2),oval(74,108,5.2),0x6a9848)
  strip(root,160,track(36.5,5.24),track(46.26,5.24),0xc45739)
  for(let i=0;i<=8;i++)strip(root,160,track(36.5+i*1.22,5.265),track(36.57+i*1.22,5.265),0xf3dbbb)
  for(let j=0;j<20;j++)b.box(0,5.22,(j-9.5)*5.25,68,.027,5.25,j%2?0x729e48:0x669142)
  for(const s of [-1,1]){
    b.box(s*34,5.26,0,.15,.025,105,pearl)
    b.box(0,5.26,s*52.5,68,.025,.15,pearl)
    b.box(0,5.26,s*36,40,.025,.15,pearl)
    for(const k of [-1,1])b.box(k*20,5.26,s*44.25,.15,.025,16.5,pearl)
  }
  b.box(0,5.26,0,68,.025,.15,pearl)
  strip(root,64,oval(9.15,9.26,5.26),oval(9.32,9.43,5.26),pearl)
  const seat=(row,tier=0)=>a=>{
    const f=row/34, crown=Math.cos(a)**2
    const radius=59+row*1.085+tier*8
    return [radius*Math.cos(a),6+row*.462+tier*(6+f*crown*9),(radius+41)*Math.sin(a)]
  }
  for(const tier of [0,1]){
    for(let j=tier*18;j<18+tier*16;j++){
      const a=seat(j,tier),d=seat(j+1,tier)
      const riser=t=>[a(t)[0],d(t)[1],a(t)[2]]
      strip(root,112,a,riser,j%5===0?0x8e3f31:0xb45b45)
      strip(root,112,riser,d,j%4===0?0xecb48a:0xb57862)
    }
    for(let i=0;i<36;i++){
      const a=arc*i/36
      b.beam(seat(18*tier,tier)(a),seat(18+16*tier,tier)(a),1.26,.55,stone)
    }
  }
  strip(root,112,seat(18),seat(18,1),glass)
  const rim=a=>[139*Math.cos(a),31+24*Math.cos(a)**2,159*Math.sin(a)]
  const edge=a=>[78*Math.cos(a),39+9*Math.cos(a)**2,108*Math.sin(a)]
  const lower=oval(113,139,5.13)
  strip(root,112,lower,rim,0xb7bdba)
  strip(root,112,seat(34,1),rim,0x61777b)
  strip(root,112,rim,edge,pearl)
  strip(root,112,rim,a=>rim(a).map((u,i)=>i===1?u-1.6:u),pearl)
  for(let i=0;i<112;i++){
    const a=arc*i/112
    const top=rim(a)
    b.beam(lower(a),top,.7,.74,pearl)
    if(i%2===0)b.beam(top,edge(a),.31,.45,zinc)
    const next=edge(a+arc/112)
    b.beam(edge(a),next,1.04,.74,pearl)
  }
  for(const t of [.22,.44,.66,.8]){
    const p=a=>lower(a).map((v,i)=>T.MathUtils.lerp(v,rim(a)[i],t))
    strip(root,112,p,a=>p(a).map((v,i)=>i===1?v+1.6:v*1.013),glass)
  }
  for(const s of [-1,1]){
    b.box(0,19,s*123,24,11,1.14,0x1e363e)
    for(let i=-1;i<=1;i++)b.box(i*4,19,s*122.4,2,6,.2,i?0xf9f8ee:0xe75a39)
  }
  for(let j=0;j<40;j++)person(b,48+r()*5,5.21,r()*64-32,r)
  for(let i=0;i<74;i++){
    const t=i*arc/74
    if(i%9>1)tree(b,153*Math.cos(t),5,177*Math.sin(t),6+r()*6,r,false)
  }
  b.finish()
}

function swimming(group){
  const b=new Kit(group)
  b.group.position.set(-997,0,-163);b.group.rotation.y=-.733
  b.box(0,3,0,213,4.14,109,0xb1b1a6)
  pave(b.group,0,5.1,0,214,109)
  b.box(19,15,0,119,20,78,glass,null,'glass')
  b.box(19,25,0,128,1,86,pearl)
  b.box(-71,12,0,55,14,72,pearl)
  b.box(-71,19,0,50,.5,25,0x5092ab)
  for(let j=-38;j<=76;j+=3.8)b.box(j,15,0,.53,20,79,pearl)
  for(let j=-36;j<=36;j+=4)b.box(19,15,j,120,20,.5,pearl)
  for(const s of [-1,1])b.box(19,26,s*40,126,2.4,1.1,zinc)
  b.finish()
}
function arena(group){
  const b=new Kit(group)
  b.group.position.set(-112,0,-120);b.group.rotation.y=-.50
  b.box(0,3,0,213,4.19,121,0xb1aaa0)
  pave(b.group,0,5.13,0,213,121)
  b.box(0,11,0,197,12,108,glass,null,'glass')
  b.box(0,17,0,201,1.27,111,stone)
  for(const [x,r,h] of [[-60,36,23],[37,53,33]]){
    const ring=(radius,y)=>a=>[x+radius*Math.cos(a),y,radius*Math.sin(a)]
    strip(b.group,72,ring(r*.8,17),ring(r,h),zinc)
    strip(b.group,72,ring(r,h),ring(r*.6,h+5),pearl)
    strip(b.group,72,ring(r*.6,h+5),ring(0,h+6),0xdbddd7)
    for(let j=0;j<48;j++){
      const a=j*arc/48
      b.beam(ring(r*.8,17)(a),ring(r,h)(a),.32,.42,pearl)
      b.beam(ring(r,h)(a),ring(r*.6,h+5)(a),.22,.31,zinc)
    }
  }
  for(let i=-96;i<100;i+=4)b.box(i,11,0,.51,12,109,pearl)
  b.finish()
}

export function olympia(scene){
  const group=new T.Group();scene.add(group)
  stadium(group,random(2015));swimming(group);arena(group)
  const b=new Kit(group)
  for(const [[x,z],[u,v]] of [
    [[-453,-64],[-183,-134]],[[-423,5],[-147,-87]],[[-461,-122],[-205,-166]],
    [[-792,-67],[-921,-96]]
  ]){
    const length=Math.hypot(u-x,v-z)
    const angle=Math.atan2(u-x,v-z)
    b.box((x+u)/2,6.35,(z+v)/2,13,2.6,length,stone,[0,angle,0])
    for(const s of [-1,1])b.box((x+u)/2+s*6.4*Math.cos(angle),8.2,(z+v)/2-s*6.4*Math.sin(angle),.21,1.2,length,pearl,[0,angle,0])
    for(let j=1;j<=3;j++)b.pole(x+(u-x)*j/4,3,z+(v-z)*j/4,2.48,6.45,zinc)
  }
  b.finish()
  return {group}
}
