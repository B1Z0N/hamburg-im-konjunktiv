import * as T from 'three'
import {Kit,random} from './geometry.js'
import {automobile,board} from './vehicles.js'
import {pave} from './materials.js'
import {apronDepth,approachHeight,bend,cruise,laneU} from './landing-layout.js'
import {deck,roadHeight,roadRamp,vents} from './model.js'

const sides=[-1,1]
const concrete=0x9a9d9a,edge=0xdfddd1,iron=0x46525b,pale=0xeaebdf

// Real deck voids. The walk mask follows these same runs, including the
// guardrails. Paving is split here so it never covers the openings.
export function upperDeck(b){
  function slab(u,width,a,z){
    const len=z-a,mid=(z+a)/2
    b.box(u,deck-.85,mid,width,1.7,len,0xabaea9)
    pave(b.group,u,deck+.025,mid,width,len)
  }
  for(const s of sides)slab(s*16.225,27.45,54,646)
  let prev=54
  for(const v of vents){
    slab(0,5,prev,v-12.5)
    prev=v+12.5
    for(const s of sides){
      const x=s*2.56
      b.box(x,deck-.04,v,.24,.25,25.26,concrete)
      b.box(x,deck+.58,v,.057,1.08,25.11,0x9dbdc4,null,'rail')
      b.box(x,deck+1.15,v,.105,.088,25.24,iron)
      b.box(x,deck+.15,v,.12,.08,25.17,iron)
      for(let j=0;j<=10;j++)b.box(x,deck+.58,v-12.5+j*2.5,.1,1.14,.073,iron)
      const z=v+s*12.54
      b.box(0,deck+.58,z,5.1,1.08,.061,0x9dbdc4,null,'rail')
      for(const h of [.15,1.15])b.box(0,deck+h,z,5.21,.087,.106,iron)
      b.box(0,deck+.58,z,.075,1.16,.093,iron)
      for(const t of [-1,1])b.box(x,deck-.87,v+t*11.37,.54,1.84,.48,concrete)
    }
  }
  slab(0,5,prev,646)
}
function roadSegment(b,x,offset,width,h,a,z,color){
  const u=roadHeight(a),v=roadHeight(z)
  b.box(x,(u+v)/2+offset,(a+z)/2,width,h,Math.hypot(z-a,u-v)+.027,color,[Math.atan2(u-v,z-a),0,0])
}
export function approach(b){
  const a=roadRamp,d=700-a
  b.box(0,12.25,350,55,1.5,d-a,0x576569)
  b.box(0,13.04,350,54,.09,d-a,0x56595d)
  for(const s of sides){
    for(const [lo,hi] of [[0,a],[d,700]]){
      roadSegment(b,s*19.15,-.8,16.3,1.5,lo,hi,0x576569)
      roadSegment(b,s*19.15,-.04,16,.09,lo,hi,0x56595d)
    }
    for(const [lo,hi] of [[0,a],[a,d],[d,700]]){
      roadSegment(b,s*27,.38,.43,.85,lo,hi,edge)
      roadSegment(b,s*27,.96,.16,.13,lo,hi,iron)
      roadSegment(b,s*11.28,.39,.39,.84,lo,hi,concrete)
      roadSegment(b,s*11.2,1.62,.12,1.64,lo,hi,iron)
      for(const x of [13.18,21.21])roadSegment(b,s*x,.016,.18,.04,lo,hi,pale)
      roadSegment(b,s*24.45,.045,4.76,.12,lo,hi,0x8e665c)
    }
    for(let j=0;j<700;j+=10){
      roadSegment(b,s*17.2,.022,.17,.041,j,j+4,edge)
      roadSegment(b,s*24.6,.111,.12,.018,j,j+4,edge)
    }
    for(let j=0;j<74;j++){
      const v=54+j*8,mid=[s*27,deck-1.6,v+4]
      b.beam([s*27,roadHeight(v)-.31,v],mid,.4,.4,0xbac8c7)
      b.beam([s*27,roadHeight(v+8)-.31,v+8],mid,.4,.4,0xbac8c7)
    }
    for(let v=69;v<644;v+=13)b.box(s*17.2,17.74,v,.29,.12,3,0xe3debd)
  }
  for(const v of [0,700]){
    const f=v? -1:1
    b.box(0,10.03,v+f*51,21.7,12.44,6,0xb8b6b0)
    b.box(0,14.18,v+f*65,21.8,7.24,22,0xc0beba)
  }
}

// The four lanes use instanced meshes. Apply each car's rigid transform
// to all its parts, including its inclination on the approaches.
export function traffic(parent){
  const b=new Kit(parent),r=random(204),lanes=[]
  const height=m=>m<0||m>700?approachHeight(Math.max(-m,m-700)):roadHeight(m)
  const point=(p,m)=>m<0?p.north.point(-m):m>700?p.south.point(m-700):[p.u,m]
  const pose=new T.Object3D(),part=new T.Matrix4(),matrix=new T.Matrix4()
  for(const s of sides)for(const lane of [0,1])for(let n=0;n<9;n++){
    const u=s*laneU(lane),phase=(n+r()*.62)/9
    lanes.push({u,phase,north:bend(-1,u,lane),south:bend(1,u,lane),direction:-s,speed:cruise(lane),matrix:new T.Matrix4()})
    automobile(b,0,0,0,0,r,true)
  }
  const fleet=b.finish(false)
  const pieces=fleet.children.map(mesh=>{
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,9,350),515)
    return {mesh,base:mesh.instanceMatrix.array.slice(),n:mesh.count/lanes.length}
  })
  let last=-1,previous
  function move(t,campus=false){
    if(last===t&&previous===campus)return
    last=t
    previous=campus
    for(const p of lanes){
      const length=700+p.north.span+(campus?apronDepth:p.south.span)
      const d=((p.phase*length+p.direction*p.speed*t)%length+length)%length-p.north.span
      const m=d<0?-p.north.distance(-d):d>700&&!campus?700+p.south.distance(d-700):d
      const [x,z]=point(p,m),[ax,az]=point(p,m-p.direction),[bx,bz]=point(p,m+p.direction)
      pose.position.set(x,height(m)+.02,z)
      pose.rotation.set(Math.atan2(height(m-p.direction)-height(m+p.direction),2),Math.atan2(bx-ax,bz-az),0,'YXZ')
      pose.updateMatrix()
      p.matrix.copy(pose.matrix)
    }
    for(const {mesh,base,n} of pieces){
      for(let i=0;i<mesh.count;i++){
        part.fromArray(base,i*16)
        matrix.multiplyMatrices(lanes[Math.floor(i/n)].matrix,part)
        mesh.setMatrixAt(i,matrix)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  move(0)
  return move
}

export function terrace(b,x,z,side,rng){
  const y=deck+.03
  const c=[0xb13c2a,0x47726b,0x316177,0xbc833c][Math.floor(rng()*4)]
  b.pole(x,y+.4,z,.15,.8,iron)
  b.pole(x,y+.788,z,1.15,.087,0xe8dbc4)
  b.pole(x,y+1.43,z,.066,2.88,iron)
  b.pole(x,y+.041,z,.62,.082,iron)
  const fabric=new T.ConeGeometry(1.47,.45,10,1,true)
  const mat=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})
  const canopy=new T.Mesh(fabric,mat)
  canopy.position.set(x,y+2.67,z)
  canopy.castShadow=canopy.receiveShadow=true
  b.group.add(canopy)
  for(let j=0;j<10;j++){
    const a=2*Math.PI*j/10
    const px=x+Math.sin(a)*1.47,pz=z+Math.cos(a)*1.47
    b.beam([x,y+2.88,z],[px,y+2.46,pz],.024,.029,edge)
    b.box(x+1.395*Math.sin(a+.31416),y+2.38,z+1.395*Math.cos(a+.31416),.92,.14,.012,j%2?edge:c,[0,a+.31416,0])
  }
  for(const d of sides){
    const v=z+d*.93
    b.box(x,y+.43,v,.52,.06,.47,c)
    b.box(x,y+.68,v+d*.23,.49,.43,.06,c)
    for(const k of sides)for(const f of sides)b.pole(x+k*.203,y+.23,v+f*.184,.047,.45,iron)
    b.pole(x+d*.29,y+.85,z,.154,.034,pale)
    b.pole(x+d*.29,y+.93,z,.099,.151,pale)
  }
  b.pole(x-.12,y+.951,z+.215,.135,.29,0x866142)
  b.ball(x-.12,y+1.12,z+.215,.31,.22,.33,0x647941,true)
  // Invented shop signs, deliberately kept independent of existing brands.
  const label=['KAFFEE','BLUMEN','BÜCHER','BACKSTUBE','EIS','ATELIER'][Math.floor(rng()*6)]
  board(b,side*11.76,y+3.06,z-8,3.8,.54,label,-side*Math.PI/2,'#26393b','#faf2d9')
}
