import * as T from 'three'
import {Kit,random,person} from './geometry.js'

const pale=0xe7e2d6, metal=0xa7b0b3
const point=(p,y)=>[p[0],y,p[1]]
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const V=[[-55,-35],[52,-35],[52,48],[-55,-16]]

function plane(parent,path,y,color){
  const poly=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
  const mesh=new T.Mesh(new T.ShapeGeometry(poly).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color,side:T.DoubleSide}))
  mesh.position.y=y
  mesh.receiveShadow=true
  parent.add(mesh)
}
export function curtain(b,lower,upper,base,height,floors,color,style='thin'){
  const pos=[]
  const inset=style==='thin'?.11:.26
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length
    const a=point(lower[i],base),c=point(lower[j],base)
    const u=point(upper[i],base+height),v=point(upper[j],base+height)
    pos.push(...a,...u,...c,...u,...v,...c)
    const n=Math.max(1,Math.round(Math.hypot(a[0]-c[0],a[2]-c[2])/(style==='solid'?4:2.1)))
    for(let k=0;k<n;k++){
      const l=lerp(a,c,k/n),h=lerp(u,v,k/n)
      b.beam(l,h,inset,inset,style==='colored'?color:metal)
    }
    for(let k=0;k<=floors;k++)b.beam(lerp(a,u,k/floors),lerp(c,v,k/floors),inset+.05,inset+.05,style==='colored'?color:pale)
    b.beam(u,v,.46,.39,pale)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.computeVertexNormals()
  const glass=new T.MeshPhongMaterial({color,shininess:27,specular:0x9eaab4,side:T.DoubleSide})
  const obj=new T.Mesh(geo,glass)
  obj.castShadow=obj.receiveShadow=true
  b.group.add(obj)
  plane(b.group,upper,base+height,style==='colored'?color:pale)
  plane(b.group,lower,base,color)
}

function arms(b,second){
  const glass=second?0x9daead:0x567787
  const p=V[0], q=V[1], a=V[3], c=V[2]
  for(let i=0;i<5;i++){
    const start=i/5+.012,end=(i+1)/5-.012
    const A=lerp(p,q,start),B=lerp(p,q,end),C=lerp(a,c,end),D=lerp(a,c,start)
    const front=[A,B,[B[0],-19],[A[0],-19]]
    const back=[[D[0],D[1]-17],[C[0],C[1]-17],C,D]
    for(const footprint of [front,back]){
      curtain(b,footprint,footprint,7,28,8,glass)
      for(const [x,z] of footprint)b.pole(x,6,z,.6,3,metal)
    }
    // Deep cuts in the warehouse wings frame the former loading bays.
    for(const y of [10.5,17.5,24.5,31.5]){
      b.box(C[0]+1.25,y,C[1]-11,3.3,.23,10,pale)
      b.box(B[0]+1.25,y,B[1]+6,3.3,.23,10,pale)
    }
  }
  const connector=[[32,-27],[52,-27],[52,27],[32,27]]
  curtain(b,connector,connector,7,28,8,0x65818e)
  for(const z of [-24,-18,-12,-6,0,6,12,18,24]){
    b.box(52.48,20.8,z,.8,28.5,.3,metal)
    b.pole(51.5,6,z,.6,3,metal)
  }
  b.box(54,10.15,0,4,.34,50,pale)
  b.box(42,35,0,21,.45,54,pale)
  for(const z of [-29,-15,0,16,30])b.pole(50,20,z,.6,31,metal)
  if(second){
    const rect=[[38,-36],[54,-36],[54,46],[38,46]]
    curtain(b,rect,rect,35,55,15,0x839ba5,'solid')
    for(let x=39;x<=54;x+=3)b.box(x,90.34,4,1.3,.58,72,metal)
  }else{
    const bottom=[[31,-33],[52,-33],[52,27],[31,27]]
    const waist=[[26,-31],[47,-31],[56,24],[34,26]]
    const top=[[23,-34],[43,-34],[54,24],[32,26]]
    curtain(b,bottom,waist,35,27,7,0x79949f)
    curtain(b,waist,top,62,33,8,0x94a9b5)
    b.box(42,21.5,32,14,28,12,0xc0c6c4)
  }
}

function prisms(b){
  curtain(b,V,V,5,11,3,0xa59a8a,'solid')
  for(const [x,z,w,d,h,a,c] of [
    [-34,-15,17,34,53,0x274ba5],[-5,-2,32,15,45,0x218379],
    [16,-23,14,21,49,0xc75925],[34,12,27,37,42,0x82adb9]
  ].map(([x,z,w,d,h,c],i)=>[x,z,w,d,h,[-.29,.35,.01,.46][i],c])){
    const rect=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+Math.cos(a)*u*w/2+Math.sin(a)*v*d/2,z+Math.cos(a)*v*d/2-Math.sin(a)*u*w/2])
    curtain(b,rect,rect,16,h,Math.round(h/3.5),c,'colored')
  }
}

export function media(scene){
  const group=new T.Group();scene.add(group)
  group.position.set(-1785,0,-935);group.rotation.y=.09
  const r=random(11)
  const base=new Kit(group)
  plane(group,V,5.08,0xb9afa1)
  for(let j=0;j<20;j++)person(base,57+r()*5,5,-27+r()*48,r)
  base.finish()
  const choices=[0,1,2].map(i=>{
    const b=new Kit(group)
    if(i===2)prisms(b)
    else arms(b,i===1)
    return b.finish()
  })
  return {group,variant(index){choices.forEach((g,i)=>g.visible=i===index)}}
}
