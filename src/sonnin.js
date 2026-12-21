import * as T from 'three'
import {glowMaterial} from './bridge-lights.js'
import {Kit,person,random,tree} from './geometry.js'
import {canalAngle} from './quarter-layout.js'
import {courts,passage,pillars,yardBeds} from './sonnin-layout.js'
import {pave} from './materials.js'
import {board} from './vehicles.js'

const stone=0xd4c0a3,copper=0x516961,reveal=0x583d33
const brick=0xa35038,window=0x384e57
const reds=[brick,0x964832,0xad5943,0x9a4938,0x99503e,0x8c4234]
const grey=[window,0x54737c,0x4c6168,0x435b61,0x394751,0x59727a]

// Section 2 (8) specifies red brick, non-mirrored windows and distinct
// base, main and roof levels. The last wing meets the 26.5 m eaves line.
function wing(b,[l,r,a,z,n,offset],k,rng){
  const w=r-l,d=z-a,x=(l+r)/2,v=(a+z)/2,high=n===16
  const base=4.11,step=n===6?(26.5-5.57-base)/5:3.26,height=base+(n-1)*step
  const wall=reds[k]
  b.box(x,base+(height-base)/2,v,w,height-base,d,wall,null,'brick')
  const footprint=k<2?[[a,passage[0]],[passage[1],z]]:[[a,z]]
  for(const [u,t] of footprint){
    const ww=w-offset,X=x+offset/2,V=(u+t)/2
    b.box(X,base/2,V,ww,base,t-u,0x743c30,null,'brick')
    for(const side of [-1,1]){
      const U=X+side*ww/2
      const count=Math.floor((t-u)/4.3)
      for(let j=0;j<count;j++){
        const step=(t-u)/count,pos=u+(j+.5)*step
        b.box(U,1.98,pos,.092,3.54,step-.57,0x354851,null,'pane')
        b.box(U+side*.07,1.85,pos,.15,3.26,.085,copper)
        b.box(U+side*.075,2.95,pos,.18,.087,step-.48,copper)
        b.box(U+side*.095,.34,pos+step/2-.022,.25,.68,.67,stone)
        if(k===0&&side<0&&j%3===0){
          b.box(U-.081,1.39,pos+.22,.113,.43,.048,stone)
          b.box(U-.081,1.39,pos-.22,.113,.43,.048,stone)
        }
      }
      const c=Math.floor(ww/3.5)
      for(let j=0;j<c;j++){
        const h=X-ww/2+ww/c*(j+.5)
        b.box(h,2,V+side*(t-u)/2,ww/c-.51,3.39,.084,window,null,'pane')
        b.box(h,2,V+side*((t-u)/2+.049),.091,3.47,.085,copper)
      }
    }
  }
  // Alternate a brick band with individual recessed matte window bays.
  for(const y of [base+.12,height-step-.16,height-.12]){
    b.box(x,y,v,w+.42,.23,d+.4,stone)
    b.box(x,y-.22,v,w+.24,.21,d+.22,reveal)
  }
  b.box(x,height+.075,v,w+.24,.16,d+.23,copper)
  b.box(x,height+.19,v,w-.48,.16,d-.53,0x858074)
  b.box(x,height+.36,v,w-2.4,.22,d-2.4,high?0x74736d:0x798156)
  for(const h of [-1,1])for(const axis of [0,1]){
    if(k===2&&axis===0)continue
    const width=axis?w:d
    const count=Math.floor(width/(high?2.54:2.86))
    const bay=(width-.8)/count
    for(let j=0;j<count;j++){
      const delta=-width/2+.4+(j+.5)*bay
      const X=axis?x+delta:x+h*w/2,Z=axis?v+h*d/2:v+delta
      const part=(y,dep,width,H,thick,c,finish)=>{
        if(axis)b.box(X,y,Z+h*dep,width,H,thick,c,null,finish)
        else b.box(X+h*dep,y,Z,thick,H,width,c,null,finish)
      }
      for(let f=1;f<n;f++){
        const Y=base+step*(f-.5)
        const W=bay*(high?.72:f===n-1?.79:.65)
        part(Y,.037,W,high?2.2:1.9,.12,grey[Math.floor(rng()*grey.length)],'pane')
        part(Y-1.04,.096,W+.22,.113,.245,f===n-1?stone:0xc0866c)
        if(f===n-1||high&&j%2===0)part(Y,.105,.07,2.01,.066,stone)
      }
    }
  }
  if(high){
    b.box(x,height+1.6,v,16,2.87,8,reveal)
    b.box(x,height+3.06,v,16.54,.18,8.52,copper)
    for(let j=-4;j<=4;j++)b.box(x+j*1.72,height+1.7,v,1.45,1.76,8.1,window)
  }
}
export function sonnPlan(scene){
  const b=new Kit(scene),rng=random(1998)
  b.group.position.set(262,5.57,-1738)
  b.group.rotation.y=canalAngle
  b.box(31.5,-.58,107,63,1.16,214,0xb9a68c)
  b.box(.072,-3.04,107,.59,6,214,0x877363)
  pave(b.group,31.5,.018,107,63,214)
  courts.forEach((rect,k)=>wing(b,rect,k,rng))
  const lamps=new Kit(b.group),tile=new T.PlaneGeometry(1,1),pool=glowMaterial()
  const lit=new Kit(b.group)
  const lamp=(x,z)=>{
    lit.box(x,3.713,z,1.35,.052,.21,0xffedc6)
    lamps.add(tile,pool,[x,.047,z],[6.71,8.94,1],0xffca82,[-Math.PI/2,0,0])
    lamps.add(tile,pool,[x,3.664,z],[4.3,1.14,1],0xffdca8,[Math.PI/2,0,0])
  }
  for(const z of pillars){
    b.box(1.42,2.058,z,.81,4.13,.97,brick,null,'brick')
    b.box(1.42,.321,z,.88,.64,1.03,stone)
    b.box(1.42,3.88,z,1.04,.42,1.31,stone)
    b.box(2.91,3.919,z,4.15,.39,.45,stone)
    lamp(3.21,z)
    lamps.add(tile,pool,[1.846,2.77,z],[.93,2.45,1],0xffdaae,[0,Math.PI/2,0])
  }
  for(const x of [1.32,4.72,56.5])b.box(x,.031,100,.16,.018,199,0x967664)
  for(const z of [94.62,103.38])b.box(30,.033,z,57,.019,.17,0x916a4b)
  for(const x of [6,9,12,45,48,51,54]){
    b.box(x,3.985,99,.17,.13,9.94,stone)
    if(![9,48,54].includes(x))for(const z of [96.3,101.7])lamp(x,z)
  }
  for(const x of [1.31,55.94]){
    board(b,x+(x<2?-.39:.39),4.97,99,9.85,1.46,'S O N N I N H O F',x<2?-Math.PI/2:Math.PI/2,'#733929','#eee2bd')
  }
  for(let i=0;i<72;i++){
    const v=.34+i*3
    b.pole(.38,.57,v,.085,1.14,copper)
    if(i%4===0)b.pole(.07,-2.83,v,.51,6.21,reveal)
  }
  for(const y of [.37,.73,1.12])b.box(.38,y,107,.079,.079,214,copper)
  for(const [x,z,w,d] of yardBeds){
    b.box(x,.262,z,w,.5,d,stone)
    b.box(x,.552,z,w-.65,.1,d-.65,0x808d51)
    for(const sign of [-1,1]){
      tree(b,x+sign*w*.241,.56,z+sign*d*.221,7.53+rng()*4,rng,true)
      b.box(x,.54,z+sign*(d/2-.06),w-.2,.065,.49,0x906242)
    }
    for(let j=0;j<21;j++)b.ball(x+(rng()-.5)*(w-2),.53,z+(rng()-.5)*(d-2),2,1.71,2.27,rng()>.35?0x627742:0x859c59)
    for(let j=0;j<4;j++)person(b,16.3+rng()*1.25,.027,z+(j-1.6)*2.46+rng()*.49,rng)
  }
  for(const v of [21,39,57,75,120,138,156,174,192]){
    tree(b,58.74,.022,v,7.83+rng()*3,rng,false)
    person(b,57.48,.021,v+4,rng)
  }
  for(const x of [9,20,25,34,41,46,54])person(b,x,.02,rng()>.5?101.6:96.27,rng)
  for(const v of [14,48,64,78,88,122,136,155,167])person(b,4.28,.02,v,rng)
  const halos=lamps.finish(false),lights=lit.finish(false)
  const mat=lights.children[0].material=lights.children[0].material.clone()
  return {group:b.finish(),day(index){
    halos.visible=index>0
    pool.opacity=[0,.29,.71][index]
    mat.emissive.setHex([0,0x855536,0xffebb2][index])
  }}
}
