import * as T from 'three'
import {shops} from './materials.js'
import {connections} from './bank-streets.js'
import {landings} from './landings.js'
import {ends} from './bridge-ends.js'
import {pedestrians} from './pedestrians.js'
import {illuminate} from './bridge-lights.js'
import {upperDeck,approach,traffic,terrace} from './bridge-street.js'
import {Kit,random,tree,person,spray} from './geometry.js'
import {deck as D,bridgeAngle,bays,vents,gardenBeds} from './model.js'

const ivory=0xf5f2e7, steel=0x46525b, zinc=0xadbcc1, sandy=0xd4c9b2
const windowTones=[0x436575,0x597883,0x345368,0x74919b,0x8c9490,0x405e6d,0x77929e,0x2e4854]
function pane(r){return windowTones[Math.floor(r()*windowTones.length)]}

function span(b){
  approach(b)
  upperDeck(b)
  for(const s of [-1,1]){
    b.box(s*29.95,D-.39,350,.24,.85,592,ivory)
    b.box(s*29.95,D+.54,350,.08,1.07,592,0x8ebecb,null,'rail')
    for(let i=0;i<2;i++) b.box(s*29.92,D+.15+i*.95,350,.106,.091,592,steel)
    for(let v=54;v<647;v+=3.7)b.box(s*29.93,D+.54,v,.07,1.13,.08,steel)
    for(const v of [77,186,295,404,513,622]){
      b.box(s*12,6,v,4.1,13,5.4,0xb2b1ab)
      b.pole(s*27,2.4,v,6.1,6.8,0xc0bfb4)
      b.box(s*27,5.8,v,4.1,2.7,4.4,ivory)
      for(const dir of [-1,1]){
        b.beam([s*27,6.35,v],[s*30.7,D+14.7,v+dir*22],1.45,1.85,ivory)
        b.beam([s*12,5.3,v],[s*12,12.4,v+dir*10],2,2.1,0xc3c6c1)
        b.beam([s*30.7,D+14.7,v+dir*22],[s*24,D+12,v+dir*22],.16,.19,steel)
      }
      b.box(s*27,10.8,v,5,1.9,6,0x949795)
    }
    for(const v of [89,201,313,425,537,611]){
      b.beam([s*10.4,D,v],[s*9.9,D+18.4,v-6],.66,.8,ivory)
      for(let j=1;j<=3;j++){
        b.beam([s*9.9,D+18.2-j*.8,v-6],[s*10.4,D+1,v+16+j],.047,.047,zinc)
        b.beam([s*9.9,D+18.2-j*.8,v-6],[s*12,D+9+j,v-22],.047,.047,zinc)
      }
    }
  }
  for(const v of [0,700]){
    const f=v===0?1:-1
    for(let i=0;i<90;i++) {
      const h=5+14.5*(i+1)/90
      b.box(0,h-.46,v+f*(.3+i*.6),22,.92,.604,i%10===0?0xb6aca0:0xd9d3c7)
    }
    for(const x of [-10.91,0,10.91]){
      b.beam([x,6,v],[x,D+1,v+54*f],.096,.096,steel)
      b.beam([x,4.46,v],[x,D-.54,v+54*f],.39,1.62,ivory)
      for(let i=0;i<=18;i++)b.pole(x,5.5+14.5*i/18,v+f*3*i,.075,1.06,steel)
    }
  }
}

function apartments(b,lights,r){
  for(const s of [-1,1]) for(const [index,v] of bays.entries()){
    const n=4
    b.box(s*18,D+2.01,v,11.44,4.02,30.5,0x29414a,null,'glass')
    for(const x of [12,24]){
      b.box(s*x,D+3.91,v,.66,.23,30.9,zinc)
      for(let j=-15;j<=15;j+=2.5)b.box(s*x,D+2.02,v+j,.21,4.04,.111,0xb2b9b5)
    }
    for(let j=-15;j<=15;j+=7.5)b.pole(s*23.54,D+2,v+j,.4,4,ivory)
    b.box(s*18,D+4+n*3.35+.32,v,13,.63,31.8,ivory)
    b.box(s*18,D+4+n*3.35+.67,v,12,.1,30.6,0xe2e1da)
    for(const side of [-1,1]){
      const xx=s*(18+side*5.77)
      for(let floor=0;floor<n;floor++){
        const y=D+4+floor*3.35
        b.box(xx,y,v,.66,.26,31,ivory)
        for(let j=0;j<10;j++){
          const z=v-13.95+j*3.1
          const color=pane(r)
          const light=r()<.29
          ;(light?lights:b).box(xx,y+1.67,z,.25,3.19,3.085,color,null,'glass')
          b.box(xx+s*side*.155,y+1.67,z-1.53,.1,3.23,.085,steel)
          b.box(xx+s*side*.16,y+1.67,z+.22,.08,3.23,.042,zinc)
          if(r()<.34) b.box(xx+s*side*.18,y+2.68,z,.06,1+r()*.6,2.96,0xadb0a9)
          if(j%2===0 && (index+floor+j/2)%3!==0){
            b.box(xx+s*side*.66,y+.03,z+1.55,1.58,.22,6.2,ivory)
            b.box(xx+s*side*1.41,y+.62,z+1.55,.085,1.11,6.2,0xadc7cb,null,'rail')
            b.box(xx+s*side*1.41,y+1.2,z+1.55,.09,.078,6.2,zinc)
            for(const a of [-1.51,1.55,4.6])b.box(xx+s*side*1.41,y+.61,z+a,.07,1.2,.07,zinc)
          }
        }
        for(const t of [-1,1]){
          b.box(s*18,y+1.7,v+t*15.51,11.66,3.35,.17,pane(r),null,'glass')
          b.box(s*18,y+.08,v+t*15.6,12.2,.23,.33,ivory)
          for(let q=-4;q<=4;q+=2)b.box(s*18+q,y+1.7,v+t*15.62,.054,3.26,.092,zinc)
        }
      }
      for(let j=-15.5;j<=15.6;j+=6.2) b.box(xx+s*side*.21,D+10.72,v+j,.75,13.7,.28,ivory)
    }
    b.box(s*18,D+4.03,v,12.9,.45,31.6,ivory)
    for(const z of [v-10,v+6]){
      b.box(s*18,D+18.22,z,3.2,.91,4.9,0xc2c9c7)
      b.box(s*18,D+18.73,z,3.45,.14,5.15,ivory)
    }
  }
}
function garden(b,r){
  const windows=shops(b.group,bays,D)
  const flower=random(102)
  for(let i=0;i<16;i++){
    const v=gardenBeds[i]
    const open=vents.includes(v)
    if(!open){
      b.box(0,D+.26,v,5.53,.52,25,sandy)
      b.box(0,D+.545,v,5.2,.05,24.6,0x72933b)
    }
    for(const s of [-1,1]){
      b.box(s*7.55,D+.22,v,3.86,.44,25,0xc8beaa)
      b.box(s*7.55,D+.46,v,3.66,.05,24.7,0x556e35)
      for(const dz of [-9,0,9])tree(b,s*7.6,D+.4,v+dz,5.2+r()*2,r)
      for(let j=0;j<28;j++){
        const d=r()*23-11.5
        for(const x of [s*(.65+r()*1.02),s*(6.48+r()*1.91)]){
          if(open&&Math.abs(x)<4)continue
          const c=flower()<.12?0x994932:flower()<.55?0x6a8e3f:0x88aa47
          const h=flower()*.5+.52
          for(let k=0;k<4;k++)spray(b,x,D+.47+h*.44,v+d,1.93,h,c,k*1.6+flower(),k===3?-1.27:.11)
        }
        
      }
      for (const z of [v-6,v+5]){
        for(let l=0;l<6;l++)b.box(s*(5.555+l*.109),D+.51,z,.096,.095,3,0xa26b42)
        for(let l=0;l<4;l++)b.box(s*(6.09+l*.016),D+.649+l*.137,z,.09,.117,3,0xac7549)
        for(const k of [-1,1])b.box(s*5.85,D+.23,z+k*1.25,.44,.49,.11,steel)
      }
      if(i%2===0){
        terrace(b,s*10.48,v+8,s,flower)
      }
      if(r()<.48)person(b,s*28.88,D+.02,v+4,r)
      if(i%2===0&&s<0)person(b,s*10.47,D+.028,v-3,r)
    }
  }

  for(const s of [-1,1])for(const x of [3,5.26,9.63,11.2,25,28.75])b.box(s*x,D+.036,350,.054,.018,592,0xaea698)
  return windows
}

function portals(scene,r){
  const b=new Kit(scene),offices=new Kit(b.group)
  b.group.position.set(-170,0,-624)
  b.group.rotation.y=-.16
  function office(x,z,w,d,y,h){
    b.box(x,y+h/2,z,w,h,d,0x587481,null,'glass')
    for(const s of [-1,1]){
      for(let i=0;i<w;i+=1.85)b.box(x-w/2+i,y+h/2,z+s*(d/2+.11),.112,h,.28,0x99acb1)
      for(let i=0;i<d;i+=1.85)b.box(x+s*(w/2+.1),y+h/2,z-d/2+i,.28,h,.112,0xa4b9bd)
    }
    for(let j=0;j<h-.1;j+=3.48){
      b.box(x,y+j+.2,z,w+.4,.36,d+.4,0xb9c9cb)
      for(let k=0;k<w-2;k+=3.7){
        if(r()<.4) offices.box(x-w/2+k+1,y+j+1.68,z,2.7,2.5,d+.09,pane(r),null,'glass')
      }
    }
    b.box(x,y+h,z,w+.48,.46,d+.48,0xe0e7e5)
  }
  office(-61,0,36,32,5,39)
  office(59,0,32,32,5,39)
  office(-2,0,154,32,44,21)
  office(-178,1,145,26,5,16)
  office(-236,1,29,26,21,53)
  office(-218,1,15,26,49,25)
  office(-208,1,4,24,21,28)
  office(-146,1,27,26,21,24)
  office(-113,1,39,26,34,11)
  b.box(-88,5.12,0,338,.24,61,0xc8c0af)
  for(let j=0;j<17;j++)tree(b,-251+j*12,5.2,25,7+r()*2,r)
  b.finish()
  const lit=offices.finish()
  for(const panel of lit.children)panel.material=panel.material.clone()
  return lit
}
export function bridge(scene){
  const group=new T.Group();scene.add(group)
  const b=new Kit(group),lights=new Kit(group),r=random(47)
  for(const kit of [b,lights]) {
    kit.group.position.set(-260,0,-831)
    kit.group.rotation.y=bridgeAngle
  }
  span(b);apartments(b,lights,r);ends(b,lights);landings(b.group)
  const shops=garden(b,r),offices=portals(group,r)
  const accent=illuminate(b.group,shops,offices)
  b.finish()
  const lit=lights.finish()
  for(const mesh of lit.children)mesh.material=mesh.material.clone()
  const drive=traffic(b.group),walk=pedestrians(b.group),section=connections(b.group)
  return {group,section,tick(time,campus){drive(time,campus);walk(time)},day(index){
    accent(index)
    for(const mesh of lit.children)mesh.material.emissive.setHex([0,0x4c310f,0xffbb60][index])
  }}
}
