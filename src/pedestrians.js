import * as T from 'three'
import {random} from './geometry.js'
import {deck} from './model.js'
import {onWalk,legPose,walkingLoops} from './walk-cycle.js'

const coats=[0x304353,0x59645f,0x985140,0x38363c,0x967860,0xbda270,0xb74e33,0x4e7586,0xc0b8a9,0x272e35]
const trousers=[0x3d4c61,0x253345,0x655b55,0x42423f,0x34333b]
const skins=[0xb97954,0xd2976f,0xe5bd98,0x82533c,0xe6b494]
const hair=[0x3b2b26,0x473326,0x252326,0xb18a54,0x5c402c,0x9c9489]
const tau=Math.PI*2
const up=new T.Vector3(0,1,0)

function contact(){
  const c=document.createElement('canvas')
  c.width=c.height=64
  const g=c.getContext('2d')
  const grad=g.createRadialGradient(32,32,1,32,32,32)
  grad.addColorStop(0,'rgba(24,18,14,.62)')
  grad.addColorStop(.38,'rgba(24,18,14,.27)')
  grad.addColorStop(1,'rgba(24,18,14,0)')
  g.fillStyle=grad;g.fillRect(0,0,64,64)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
}
export function pedestrians(parent){
  const crowd=[],rnd=random(473),pick=list=>list[Math.floor(rnd()*list.length)]
  for(const [k,loop] of walkingLoops.entries()){
    const n=k?24:29
    for(let i=0;i<n;i++){
      const origin=loop.length*(i+rnd()*.88)/n
      const h=1.57+rnd()*.325,span=.689+rnd()*.05
      crowd.push({loop,origin,h,span,phase:rnd(),coat:pick(coats),hair:pick(hair),skin:pick(skins),
        pants:pick(trousers),shoe:rnd()<.33?0xd4cdbc:0x2d2925,bag:rnd()<.33,long:rnd()<.32})
    }
  }

  // Group by geometry, not by person. Matrices update in the bridge's
  // coordinate system, and fixed instance colours are uploaded only once.
  const cloth=new T.MeshLambertMaterial(),all=[]
  function batch(geometry,count,material=cloth){
    const mesh=new T.InstancedMesh(geometry,material,crowd.length*count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,deck+1,350),278)
    mesh.receiveShadow=material===cloth
    parent.add(mesh)
    const result={mesh,n:0}
    all.push(result)
    return result
  }
  const ellipsoid=batch(new T.IcosahedronGeometry(.5,1),24)
  const limb=batch(new T.CylinderGeometry(.405,.50,1,8),8)
  const jacket=batch(new T.LatheGeometry([[0,-.5],[.45,-.5],[.433,0],[.5,.32],[.36,.44],[.17,.515],[0,.515]]
    .map(([u,v])=>new T.Vector2(u,v)),12),1)
  const shade=batch(new T.PlaneGeometry(1,1),3,contact())
  const pos=new T.Vector3(),v=new T.Vector3(),size=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ')
  const matrix=new T.Matrix4(),color=new T.Color()
  let prev=-1,h,x,z,turn,c,s
  function push(part,tint){
    const {mesh,n}=part
    matrix.compose(pos,q,size)
    mesh.setMatrixAt(n,matrix)
    if(prev<0)mesh.setColorAt(n,color.setHex(tint))
    part.n++
  }
  function place(u,y,w){
    pos.set(x+h*(u*c+w*s),deck+.029+y*h,z+h*(w*c-u*s))
  }
  function piece(part,u,y,w,wide,tall,deep,tint,pitch=0,roll=0,twist=0){
    place(u,y,w)
    q.setFromEuler(e.set(pitch,turn+twist,roll,'YXZ'))
    size.set(wide*h,tall*h,deep*h)
    push(part,tint)
  }
  function tube(u,y,w,U,Y,W,r,tint){
    place((u+U)/2,(y+Y)/2,(w+W)/2)
    const dx=U-u,dz=W-w
    v.set(dx*c+dz*s,Y-y,dz*c-dx*s)
    size.set(h*r,h*(v.length()+.017),h*r)
    q.setFromUnitVectors(up,v.normalize())
    push(limb,tint)
  }
  function walk(p,t){
    const distance=t*p.loop.speed
    ;({x,z,turn}=onWalk(p.loop,p.origin+distance))
    h=p.h;c=Math.cos(turn);s=Math.sin(turn)
    const phase=p.phase+distance/(p.span*h)
    const left=legPose(phase,p.span),right=legPose(phase+.5,p.span)
    const hip=left.hip,swing=Math.cos(tau*(phase-.042)),side=.012*Math.sin(phase*tau)
    piece(shade,0,.002,0,.45,.86,1,0xffffff,-Math.PI/2)
    piece(ellipsoid,side,hip,.002,.185,.126,.15,p.pants)
    piece(jacket,side,hip+.159,.014,.235,.381,.166,p.coat,.077,-side,-.118*swing)
    piece(ellipsoid,side,hip+.371,.025,.075,.106,.082,p.skin)
    piece(ellipsoid,side,hip+.425,.032,.105,.139,.122,p.skin,-.095)
    piece(ellipsoid,side,hip+.417,.092,.018,.028,.021,p.skin)
    for(const dir of [-1,1]){
      piece(ellipsoid,side+dir*.019,hip+.433,.088,.009,.006,.005,0x342b28)
      piece(ellipsoid,side+dir*.019,hip+.442,.087,.015,.003,.004,p.hair,0,dir*.08)
      piece(ellipsoid,side+dir*.051,hip+.424,.027,.014,.028,.019,p.skin)
    }
    piece(ellipsoid,side,hip+.4,.0897,.025,.003,.005,0x844f41)
    piece(ellipsoid,side,hip+.341,.024,.108,.043,.109,p.coat)
    if(p.bag){
      for(const dir of [-1,1])piece(ellipsoid,side+dir*.067,hip+.222,.073,.02,.218,.019,0x4b4240,.1,dir*.069)
    }
    piece(ellipsoid,side,hip+.462,.019,.115,.091,.13,p.hair)
    piece(ellipsoid,side,hip+(p.long?.384:.428),-.018,.115,p.long?.186:.097,.062,p.hair)
    if(p.bag)piece(ellipsoid,side,hip+.149,-.081,.167,.211,.102,0x353439,.087,0,-.09*swing)
    for(const dir of [-1,1]){
      const leg=dir<0?left:right
      const u=dir*.057
      tube(u+side,hip,0,u,leg.kneeY,leg.kneeZ,.108,p.pants)
      tube(u,leg.kneeY,leg.kneeZ,u,leg.ankle,leg.foot,.077,p.pants)
      piece(ellipsoid,u,leg.kneeY,leg.kneeZ,.082,.08,.079,p.pants)
      piece(ellipsoid,u,leg.ankle-.022,leg.foot+.028,.066,.052,.155,p.shoe,leg.tilt)
      piece(shade,u,.003,leg.foot+.022,.14,.255,1,0xffffff,-Math.PI/2)
      const shoulder=.024+dir*.014*swing
      const upper=dir*swing*.38-.15,lower=upper+.55
      const elbowY=hip+.284-.168*Math.cos(upper),elbowZ=shoulder+.168*Math.sin(upper)
      const handY=elbowY-.154*Math.cos(lower),handZ=elbowZ+.154*Math.sin(lower)
      tube(dir*.101+side,hip+.284,shoulder,dir*.137+side,elbowY,elbowZ,.078,p.coat)
      tube(dir*.137+side,elbowY,elbowZ,dir*.124+side,handY,handZ,.062,p.coat)
      piece(ellipsoid,dir*.124+side,handY-.014,handZ,.047,.07,.049,p.skin)
    }
  }
  function update(time){
    if(prev===time)return
    for(const batch of all)batch.n=0
    for(const human of crowd)walk(human,time)
    for(const {mesh,n} of all){
      mesh.count=n
      mesh.instanceMatrix.needsUpdate=true
    }
    prev=time
  }
  update(0)
  return update
}
