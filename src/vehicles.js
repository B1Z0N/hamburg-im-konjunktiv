import * as T from 'three'
import {Kit} from './geometry.js'

// Interpolate polygonal cross sections along the local Z axis. A single
// colour can be replaced at each edge, e.g. for the window band or sill.
export function shell(parent,sections,colors,endColor){
  const points=[],tints=[]
  const tri=(a,b,c,color)=>{
    points.push(...a,...b,...c)
    const rgb=new T.Color(color).toArray()
    for(let i=0;i<3;i++)tints.push(...rgb)
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    for(let j=0;j<a.length;j++){
      const n=(j+1)%a.length
      const color=typeof colors==='function'?colors(i,j):colors[j]
      if(color==null)continue
      tri(a[j],a[n],b[j],color);tri(a[n],b[n],b[j],color)
    }
  }
  for(const a of [sections[0],sections.at(-1)])
    for(let j=1;j<a.length-1;j++)tri(a[0],a[j],a[j+1],endColor)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x566879,shininess:47}))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}

// Shared enamel and destination boards. Text is drawn offline in the tab.
const boards=new Map()
export function board(b,x,y,z,width,height,text,angle=0,bg='#15305a',fg='#ffffff'){
  const key=[text,width/height,bg,fg].join('|')
  if(!boards.has(key)){
    const cv=document.createElement('canvas')
    cv.width=768;cv.height=Math.max(40,Math.round(768*height/width))
    const ctx=cv.getContext('2d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height)
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font=`bold ${Math.round(cv.height*.68)}px Arial, sans-serif`
    ctx.fillStyle=fg;ctx.fillText(text,384,cv.height*.55,727)
    const map=new T.CanvasTexture(cv)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    boards.set(key,new T.MeshBasicMaterial({map}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(width,height),boards.get(key))
  m.position.set(x,y,z);m.rotation.y=angle
  b.group.add(m)
  return m
}

const white=0xe5e7e5,blue=0x203646,red=0xc33025
export function tr08End(group,mid=false){
  const b=new Kit(group)
  const len=mid?12.385:13.495
  const sections=[[-len,1,1],[-len+.25,1,1],[mid?len:3,1,1]]
  if(!mid)sections.push([4.4,.996,.995],[5.7,.98,.95],[7.3,.96,.85],[8.6,.93,.73],[10.4,.85,.58],[11.3,.76,.53],[12.35,.61,.486],[13.17,.392,.442],[len,.15,.389])
  const profile=sections.map(([z,w,h])=>{
    const f=Math.max(.0,1-h)
    const hw=1.85*w
    const a=[[.64,3.83],[.88,3.62],[.965,3.18],[1,1.96],[.998,1.68],[.974,1.48],[.96,1.27],[.916,.30],[.89,-.33]]
    const side=a.map(([x,y])=>[x*hw,(y+.33)*h-.33+f*.23,z])
    return [[0,3.94*h-.11+f*.23,z],...side,...[...side].reverse().map(([x,y,z])=>[-x,y,z])]
  })
  shell(b.group,profile,(i,j)=>{
    const k=j>9?18-j:j
    if(!mid&&i>=5&&i<=7&&k<=3)return blue
    if(k===3 && (mid||i<6))return blue
    if(k===5||k===6)return red
    if(k>7)return 0x667380
    return white
  },white)
  for(const s of [-1,1]){
    for(let z=-len+.87;z<(mid?len-.34:4);z+=1.38)
      b.box(s*1.82,2.54,z,.14,1.21,.163,0x111f2a)
    b.box(s*1.79,1.57,mid?0:-4.8,.12,.11,mid?24.75:17.2,red)
    for(const z of mid?[-10,10]:[-11]){
      b.box(s*1.85,2.11,z,.067,2.22,1.21,0xc0c7ca)
      b.box(s*1.9,2.53,z,.041,1.02,.92,blue)
    }
    b.box(s*1.81,1.2,-4,.16,.485,3.8,white)
    board(b,s*1.906,1.2,-4,3.15,.42,'T R A N S R A P I D',s*Math.PI/2,'#dfe5e6','#1b364b')
    if(!mid){
      b.ball(s*.776,1.345,12.62,.438,.191,.62,0x263e52)
      b.ball(s*.83,1.361,12.73,.35,.133,.53,0xffedb5)
    }
  }
  b.box(0,.29,-len+.16,3.21,.96,.32,0x505c63)
  return b.finish()
}

const tyres=new T.CylinderGeometry(.5,.5,1,12)
const rubber=new T.MeshLambertMaterial()
const coachwork=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:27,specular:0x626264})
const bodyPart=rows=>{
  const sections=rows.map(([z,w,bottom,h,top])=>[
    [-w*.9,bottom,z],[-w,h*.64+bottom*.36,z],[-w*top,h-.044,z],[-w*top*.78,h,z],
    [w*top*.78,h,z],[w*top,h-.044,z],[w,h*.64+bottom*.36,z],[w*.9,bottom,z]
  ])
  return shell(new T.Group(),sections,Array(8).fill(0xffffff),0xffffff).geometry
}
const body=bodyPart([[-2.25,.78,.26,.81,.94],[-2.06,.92,.19,.934,1],[-1.42,.95,.18,.99,.96],[1.24,.947,.18,.92,.969],[2.02,.92,.23,.788,.96],[2.27,.79,.263,.733,.97]])
const windshield=bodyPart([[-1.92,.792,.812,.977,.98],[-1.33,.827,.91,1.43,.93],[-.918,.853,.943,1.485,.88],[.304,.84,.89,1.458,.862],[1.27,.841,.861,.959,.937]])
const shades=[0x235376,0x697885,0xb04733,0x394345,0x4e6379,0xc0c1bb,0xb6b9b8,0xf0f0ee,0x243b4b,0x595c5e]
export function automobile(b,x,y,z,angle,r,low=false){
  const paint=shades[Math.floor(r()*shades.length)]
  const ht=.94+r()*.19
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
  const rot=[0,angle,0]
  b.add(body,coachwork,[x,y,z],[1,1,1],paint,rot)
  b.add(windshield,coachwork,[x,y+.91*(1-ht),z],[1,ht,1],0x293848,rot)
  b.box(...point(0,.923+.536*ht,-.44),1.46,.082,1.57,paint,rot)
  b.box(...point(0,.042,0),1.89,.038,4.24,0x3f454a,rot)
  for(const a of [-1,1]){
    for(const f of [-1,1]){
      const v=f*1.433
      b.add(tyres,rubber,point(.849*a,.332,v),[.673,.268,.673],0x171e22,[0,angle,Math.PI*.5])
      if(!low)b.add(tyres,rubber,point(.99*a,.332,v),[.414,.021,.414],0xa0a5a9,[0,angle,Math.PI*.5])
      b.box(...point(.624*a,f>0?.619:.724,f>0?2.267:-2.25),.331,.122,.057,f>0?0xffebbe:0xd3291a,rot)
    }
    if(!low){
      b.box(...point(.864*a,1.14,-.27),.059,.44,.104,0x283336,rot)
      b.box(...point(0,.491,a>0?2.292:-2.281),.466,.113,.017,0xeee9da,rot)
      b.box(...point(.971*a,.982,.61),.23,.113,.158,paint,rot)
    }
  }
}
