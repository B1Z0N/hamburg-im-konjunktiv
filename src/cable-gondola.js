import * as T from 'three'
import {Kit} from './geometry.js'
import {shell} from './vehicles.js'
import {carPath,carCount,timeAt} from './cable-layout.js'

const ivory=0xe8e8de,metal=0xa9bbc0,slate=0x20323f,glass=0x294658
function cabin(){
  const g=new T.Group(),b=new Kit(g)
  const sections=[[-2.37,.86],[-2.33,.922],[-2.146,.969],[-1.811,1],[1.811,1],[2.146,.969],[2.33,.922],[2.37,.86]]
  const side=[[0,1.44],[1.194,1.403],[1.46,1.298],[1.598,1.083],[1.742,.617],[1.78,0],[1.738,-.686],[1.584,-1.213],[1.36,-1.374],[.926,-1.432]]
  const profile=sections.map(([z,k])=>{
    const p=side.map(([x,y])=>[x*k,-4.98+y*k,z])
    return [...p,...p.slice(1).reverse().map(([x,y,z])=>[-x,y,z])]
  })
  // Wrap the silver gasket continuously around the bowed window fronts.
  shell(g,profile,(i,j)=>{
    if(i===2||i===6)return ivory
    if(i===1||i===7)return slate
    const k=j>9?18-j:j
    if(k<2)return ivory
    if(k===2)return slate
    if(k>6)return k===7?0x889ba1:slate
    return [0x496a7d,0x354e65,glass,0x233d52][k-3]
  },glass)
  for(const s of [-1,1]){
    for(const z of [-1.824,-.97,0,.97,1.824]){
      for(let j=2;j<8;j++){
        const [u,h]=side[j],[v,H]=side[j+1]
        b.beam([s*u,-4.98+h,z],[s*v,-4.98+H,z],.085,.087,slate)
      }
    }
    b.box(s*1.76,-5.514,0,.039,.045,3.98,metal)
    b.box(s*1.75,-4.49,0,.042,.058,3.98,0x7394a6)
    b.box(0,-5.39,s*2.381,2.69,.041,.046,0x75a1b5)
    b.box(0,-4.012,s*2.38,2.68,.083,.061,slate)
    b.box(0,-6.211,s*2.164,1.92,.106,.157,ivory)
    b.box(s*.863,-6.159,s*2.243,.163,.086,.164,0xc45c44)
  }
  b.finish()
  return g
}
function hanger(){
  const root=new T.Group(),b=new Kit(root)
  const bracket=[[0,-.243,0],[0,-1.829,-.481],[0,-2.62,-.486],[0,-3.058,-.304],[0,-3.52,.146]]
  for(let i=1;i<bracket.length;i++)b.beam(bracket[i-1],bracket[i],.293,.335,ivory)
  b.box(0,-3.561,0,1.54,.22,1.891,metal)
  b.box(0,-3.415,.056,.48,.136,1.277,slate)
  b.pole(0,-.141,0,.34,.414,slate)
  b.finish()
  return root
}
function truck(){
  const root=new T.Group(),b=new Kit(root)
  b.box(0,.15,0,1.573,.196,.411,slate)
  for(const s of [-1,1]){
    b.box(s*.645,.124,0,.243,.166,2.689,0x526372)
    for(const z of [-1.11,-.711,.711,1.11]){
      b.box(s*.624,.261,z,.246,.188,.24,metal)
      b.beam([s*.604-.119,.191,z],[s*.604+.119,.191,z],.359,.359,slate,true)
    }
    b.beam([0,.086,0],[s*.554,.132,s*.789],.083,.116,ivory)
  }
  b.finish(false)
  return root
}
function passengerCabin(scene){
  const b=new Kit(scene)
  b.box(0,-6.41,0,3.39,.172,4.46,0x404c57)
  b.box(0,-3.589,0,3.36,.218,4.61,0xe8e6d9)
  for(let i=-5;i<=5;i++)b.box(i*.275,-6.32,0,.019,.012,4.5,0x7d8c90)
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const x=s*1.65,z=f*2.21
      b.box(x,-4.98,z,.166,2.71,.169,slate)
      b.beam([x,-4.12,z],[x*.808,-3.652,z*.933],.19,.25,metal)
      b.box(x,f*1.166-4.98,0,.154,.249,4.43,slate)
      b.box(0,f*1.164-4.98,s*2.21,3.44,.245,.164,slate)
      b.box(s*1.563,f*1.036-4.98,0,.071,.074,4.387,metal)
      b.beam([x*.841,-6.28,z*.91],[x*.841,-3.68,z*.91],.069,.069,metal,true)
    }
    b.box(s*1.66,-5.673,0,.09,.071,4.42,metal)
    b.box(0,-5.673,s*2.21,3.265,.071,.092,metal)
    for(let i=-2;i<=2;i++){
      b.box(i*.60,-5.977,s*1.93,.573,.19,.597,0x435f73)
      b.box(i*.60,-5.76,s*2.157,.573,.77,.154,0x577484)
    }
    b.box(0,-6.2,s*1.93,2.97,.297,.549,0x30404a)
    b.box(s*1.287,-3.72,0,.062,.047,3.92,0xffefd0)
    b.box(s*1.334,-3.946,0,.035,.086,3.89,0x4c6168)
  }
  return b.finish(false)
}

export function gondolas(scene){
  const body=cabin(),bracket=hanger(),roller=truck()
  const interior=passengerCabin(scene)
  const cars=Array.from({length:carCount},()=>{
    const car=new T.Group()
    const shell=body.clone(),trolley=roller.clone()
    car.add(shell,trolley,bracket.clone())
    scene.add(car)
    return {car,shell,trolley}
  })
  return (time,distance)=>{
    const riding=distance!==undefined
    const instant=riding?timeAt(distance):time+12.55
    interior.visible=riding
    cars.forEach(({car,shell,trolley},index)=>{
      const {p,angle,pitch}=carPath(instant,index)
      car.position.fromArray(p)
      car.rotation.y=angle
      // Only the carriage follows the incline. The suspended cabin remains
      // vertical, including on the steep descent behind the south tower.
      trolley.rotation.x=-pitch
      if(index===0){
        shell.visible=!riding
        if(riding){
          interior.position.copy(car.position)
          interior.rotation.y=angle
        }
      }
    })
  }
}
