import * as T from 'three'
import {Kit} from './geometry.js'
import {deck,gardenBeds} from './model.js'

const sides=[-1,1]
export function glowMaterial(){
  const cv=document.createElement('canvas')
  cv.width=cv.height=128
  const ctx=cv.getContext('2d')
  const grad=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [a,f] of [[0,'#ffdea2c0'],[.17,'#ffd98987'],[.53,'#ffb65744'],[1,'#ffbd6500']])grad.addColorStop(a,f)
  ctx.fillStyle=grad
  ctx.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}

export function illuminate(structure,shops,offices){
  const b=new Kit(structure),lens=new Kit(structure)
  const spill=glowMaterial(),tile=new T.PlaneGeometry(1,1)
  for(const side of sides){
    for(const z of gardenBeds){
      for(const d of [-11,11]){
        const v=z+d
        b.box(side*5.57,deck+.36,v,.14,.065,2.38,0xffefc7)
        lens.add(tile,spill,[side*4.9,deck+.057,v],[5.5,6.1,1],0xffe6bc,[-Math.PI/2,0,0])
        b.pole(side*26,deck+.43,v,.13,.86,0x354449)
        b.pole(side*26,deck+.93,v,.16,.17,0xfff1de)
        lens.add(tile,spill,[side*26,deck+.057,v],[6,7,1],0xfed5a3,[-Math.PI/2,0,0])
      }
      lens.add(tile,spill,[side*10.34,deck+.064,z],[7.28,24.3,1],0xffd798,[-Math.PI/2,0,0])
    }
    for(const v of [77,186,295,404,513,622]){
      for(const dir of sides){
        // Linear grazing lights set just outside the white V-shaped frames.
        lens.beam([side*27.74,6.35,v],[side*31.43,deck+14.7,v+22*dir],.16,.19,0xf6f5f2)
        lens.beam([side*27.64,6.35,v],[side*31.22,deck+14.7,v+22*dir],.61,1.34,0xdbe3e1)
      }
    }
    lens.box(side*27.31,13.23,350,.16,.18,538,0xfff2d5)
    lens.box(side*30.02,19.65,350,.077,.055,592,0xfde5b5)
  }
  const strips=b.finish(false)
  const night=lens.finish(false)
  const bright=[]
  for(const batch of [...night.children,...strips.children]){
    if(batch.material===spill)continue
    batch.material=batch.material.clone()
    bright.push(batch.material)
  }
  const glass=shops.children.find(child=>child.material.map)?.material
  if(glass)glass.emissiveMap=glass.map
  return hour=>{
    night.visible=hour>0
    spill.opacity=[0,.24,.68][hour]
    for(const mat of bright)mat.emissive.setHex([0,0x583524,0xffe6c1][hour])
    if(glass)glass.emissive.setHex([0,0x966340,0xffd096][hour]).multiplyScalar([0,.9,1.7][hour])
    for(const panel of offices.children)panel.material.emissive.setHex([0,0x5d4938,0xc3b59d][hour])
  }
}
