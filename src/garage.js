import * as T from 'three'
import {automobile} from './vehicles.js'
import {Kit,random} from './geometry.js'
import {carAt,garageAngle,levels} from './garage-layout.js'

const concrete=0x9ca5a5,white=0xe6e1d7,ink=0x30404f
function sign(b,u,y,v,text,shade){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=96
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=shade;ctx.fillRect(0,0,256,96)
  ctx.fillStyle='#fffcf4';ctx.font='bold 54px Helvetica, sans-serif';ctx.textAlign='center'
  ctx.fillText(text,128,67)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const label=new T.Mesh(new T.PlaneGeometry(3.2,1.2),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  label.position.set(u,y,v);b.group.add(label)
}

function deck(group,floor,first,last,r){
  const b=new Kit(group),y=levels[floor]
  const stripe=floor?0x227fa3:0xc57934
  const left=first===0?-99:0,right=last===10?99:0
  b.box((left+right)/2,y-.23,0,right-left,.46,288,0x7d8383)
  for(let i=first;i<last;i++){
    const u=-81+i*18
    for(const side of [-1,1]){
      for(let j=0;j<100;j++){
        const v=(j<50?1:-1)*(6+(j%50+.5)*2.6)
        const x=u+side*6.13
        b.box(x,y+.015,v-1.3,5.13,.027,.088,white)
        if(carAt(floor,i,side,j))automobile(b,x,y,v,(r()<.5?1:-1)*Math.PI/2,r,i<3||i>6)
      }
      b.box(u+side*3.54,y+.012,0,.11,.022,276,white)
      for(let k=0;k<11;k++){
        const v=(6+k*13)*side
        b.box(u+9,y+2.08,v,.47,4.18,.63,concrete)
        b.box(u+9,y+1.46,v,.5,1.41,.67,stripe)
        b.box(u+9,y+.29,v,.62,.58,.79,ink)
        b.box(u,y+.03,v,1.14,.042,2.56,0x8c9191)
      }
    }
    if(i===4||i===5){
      sign(b,u,y+3.45,0,'P'+(floor+1)+'   ↑',floor?'#126687':'#bc5a2a')
      sign(b,u,y+3.45,-53,'↖  AUS',floor?'#126687':'#bc5a2a')
    }
    for(let k=0;k<20;k++){
      const v=-124+k*13
      const d=k%4===0
      b.box(u,y+.03,v,.14,.025,1.9,white)
      if(d)for(const side of [-1,1])b.box(u+side*.4,y+.03,v-.63,.15,.028,1.16,white,[0,side*.73,0])
    }
  }
  return b.finish(false)
}

export function garage(scene){
  const b=new Kit(scene)
  b.group.position.set(-1120,0,-2480);b.group.rotation.y=garageAngle
  const r=random(2005)
  for(const s of [-1,1]){
    b.box(s*98.6,-5.37,0,.93,11.3,288,concrete)
    b.box(0,-5.37,s*143.6,198,11.3,.91,concrete)
    for(const y of [-2,-6.5,-10.7]){
      b.box(s*98.07,y,0,.36,.33,287,0x4c5f6b)
      b.box(0,y,s*143.03,197,.33,.31,0x4c5f6b)
    }
  }
  deck(b.group,0,0,5,r)
  const otherHalf=deck(b.group,0,5,10,r)
  deck(b.group,1,0,10,r)
  const ceiling=new Kit(b.group)
  ceiling.box(0,-2.14,0,198,.33,288,0x768087)
  for(let i=0;i<10;i++){
    const u=-81+i*18
    for(const y of levels)for(let k=-10;k<=10;k++){
      const v=k*13
      ceiling.box(u,y+3.89,v,18,.34,.34,concrete)
      ceiling.box(u+3,y+3.58,v,2.66,.08,.28,0xfffcf2)
      ceiling.box(u-3,y+3.58,v,2.66,.08,.28,0xfffcf2)
    }
  }
  for(const y of levels)for(const s of [-1,1]){
    ceiling.box(9+s*1.64,y+3.58,0,.16,.17,281,0xad422d)
    ceiling.box(-9+s*1.64,y+3.58,0,.16,.17,281,0xa36b3d)
  }
  const cover=ceiling.finish(false)
  const lights=new Kit(b.group)
  for(const y of levels)for(let i=0;i<10;i++)for(let k=-10;k<=10;k++)for(const f of [-1,1])lights.box(-81+18*i+3*f,y+3.52,k*13,2.61,.045,.24,0xfff6d9)
  const tubes=lights.finish(false)
  for(const mesh of tubes.children)mesh.material=new T.MeshBasicMaterial()
  return {group:b.finish(),tick(camera){
    const inside=camera.position.y<-.3
    cover.visible=otherHalf.visible=tubes.visible=inside
  }}
}
