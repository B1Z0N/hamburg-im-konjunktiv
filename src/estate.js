import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
import {railAngle,estateBlocks} from './regions.js'

const ivory=0xefe9d8,iron=0x40525c,stone=0xc9beab
function housing(b,{u,v,w,d,floors},rng){
  const high=3.12*floors
  const tone=[0xc9ba95,0xb2684c,0x985446,0xe8e5d7,0xd39861][Math.floor(rng()*5)]
  const accent=[0xa7452a,0x997345,0x435f68,0x908455][Math.floor(rng()*4)]
  b.box(u,high/2,v,w-.17,high,d-.17,0x455b67,null,'glass')
  b.box(u,high+.12,v,w+.14,.37,d+.14,ivory)
  b.box(u,high+.35,v,w-.69,.14,d-.69,0x969185)
  b.box(u,high+.82,v,w*.5,1.4,d*.38,0xc1baad)
  for(let i=0;i<floors;i++){
    b.box(u,i*3.12+.43,v,w,1.06,d,tone)
    b.box(u,i*3.12+2.94,v,w+.05,.36,d+.05,ivory)
  }
  for(const [along,width] of [[false,w],[true,d]]){
    const n=Math.round(width/3.5)
    for(let j=0;j<=n;j++){
      const delta=(j/n-.5)*(width-.8)
      const sz=j%3===0?1.12:.45
      b.box(u+(along?0:delta),high/2,v+(along?delta:0),along?w+.03:sz,high,along?sz:d+.03,tone)
      if(j%3!==1||!along||width<60)continue
      for(const s of [-1,1]){
        const x=u+s*(w/2+.63)
        b.box(x,high/2,v+delta-2,.98,high,.19,ivory)
        b.box(x,high/2,v+delta+2,.98,high,.19,ivory)
        for(let l=1;l<floors;l++){
          const h=3.12*l
          b.box(x,h,v+delta,1.65,.18,4,ivory)
          b.box(x+s*.78,h+.52,v+delta,.13,.86,4,accent)
          b.box(x+s*.78,h+1.05,v+delta,.09,.08,4,ivory)
        }
      }
    }
  }
}

function canal(b,x,rng){
  const water=new T.MeshPhongMaterial({color:0x48797e,shininess:85,specular:0xaaceda})
  water.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 p;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      p=position.xz;`)
    shader.fragmentShader='varying vec2 p;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float ripple=sin(p.y*8.+sin(p.x*3.1+sin(p.y*9.)))*.09+sin(p.y*13.+cos(p.x*1.1))*.13;
      diffuseColor.rgb*=.5+smoothstep(0.,6.,9.-abs(p.x))*.68+ripple;`)
  }
  const sheet=new T.Mesh(new T.PlaneGeometry(18.14,472).rotateX(-Math.PI/2),water)
  sheet.position.set(x,-.45,-242);sheet.receiveShadow=true;b.group.add(sheet)
  for(const side of [-1,1]){
    const u=x+9.22*side
    b.box(u,-.41,-242,.46,.99,480,0x827567)
    b.box(u,.04,-242,.51,.15,478,stone)
    if(!x)pave(b.group,u+side*5.7,.015,-242,10.94,476)
    for(let j=0;j<46;j++){
      const v=-16-j*10
      if([163,321].some(a=>Math.abs(a+v)<7))continue
      if(j%2===0)tree(b,x+side*20.8,0,v,6.4+rng()*5,rng,!x&&j%4===0)
      if(x)continue
      b.pole(u,.49,v,.14,1.14,iron)
      if(j%3===0){
        b.pole(x+side*10.54,2.38,v,.142,4.76,iron)
        b.ball(x+side*10.54,4.81,v,.6,.62,.6,ivory)
        const a=x+side*18
        b.box(a,.43,v,.75,.16,3.8,0xa4764e)
        b.box(a+side*.36,.77,v,.12,.58,3.8,0xab7247)
        for(const z of [-1.4,1.4])b.box(a,.24,v+z,.61,.48,.16,iron)
        person(b,x+side*(12+rng()*1.7),0,v-3,rng)
      }
    }
  }
  for(const t of [11,163,321,474]){
    b.box(x,-.14,-t,18.3,.32,8,stone)
    for(const s of [-1,1]){
      const z=-t+s*3.86
      b.box(x,1.1,z,19.5,.087,.094,iron)
      b.box(x,.46,z,19.5,.084,.093,iron)
      for(let j=-9;j<=9;j+=1.5)b.pole(x+j,.57,z,.091,1.13,iron)
    }
  }
}

export function estate(scene){
  const b=new Kit(scene),rng=random(1973)
  b.group.position.set(9915,5.56,4504)
  b.group.rotation.y=-railAngle
  for(let j=-4;j<4;j++){
    const u=j*192+96
    b.box(u,-.34,-242,174,.68,484,0x87a069)
    for(const t of [11,163,321,474])b.box(u,-.07,-t,174,.16,8,stone)
    for(const sign of [-1,1]){
      b.box(u+sign*78,-.083,-242,17.89,.18,484,stone)
      b.box(u+sign*65,-.068,-242,4,.146,484,0xb9ae96)
    }
    for(let i=0;i<3;i++){
      const v=-84-158*i
      b.box(u,-.06,v,4.63,.151,146,stone)
      b.box(u,-.06,v,91,.153,4.5,stone)
      for(let t=0;t<14;t++){
        const x=u+Math.sign(t-6.5)*(8+rng()*28),z=v+(rng()-.5)*68
        tree(b,x,0,z,6+rng()*8,rng,false)
      }
    }
  }
  for(const u of [-763.5,763.5])b.box(u,-.3,-242,9,.6,484,0x87a069)
  for(let i=-3;i<=3;i++)canal(b,i*192,rng)
  for(const block of estateBlocks)housing(b,block,rng)
  return {group:b.finish()}
}
