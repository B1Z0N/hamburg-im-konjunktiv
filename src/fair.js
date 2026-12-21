import {Kit,person,random,tree} from './geometry.js'
import {fairAngle,halls} from './quarter-layout.js'
import {board} from './vehicles.js'

const white=0xe5e2d9,steel=0x535f68,glass=0x35687f,red=0xc54330
export function fair(scene){
  const b=new Kit(scene),rng=random(1999)
  b.group.position.set(700,5.61,-445)
  b.group.rotation.y=fairAngle
  const signs=[-1,1]
  for(const [x,z,w,d] of [[9.5,86.5,477,121],[-1,-91.5,238,121],[8,0,52,89]]){
    b.box(x,-.592,z,w,1.18,d,0xbfb8ab)
  }
  for(const [i,[x,z]] of halls.entries()){
    const s=z<0?-1:1,acc=s>0?red:0x007687
    b.box(x,8.3,z,69.95,16.6,95.95,0xb7bbbb)
    b.box(x,3.98,z-s*48,69.95,7.88,.61,glass,null,'glass')
    for(let j=0;j<20;j++){
      b.box(x-33.3+j*3.5,4,z-s*48.4,.136,8,.27,white)
      b.box(x-33.3+j*3.5,12.41,z-s*48.4,1.48,7.69,.2,0xa0afb3)
    }
    b.box(x,7.8,z-s*50,70,.46,4.76,white)
    b.box(x,7.29,z-s*51.67,70,1.04,1.15,acc)
    for(let j=0;j<6;j++){
      const u=x-32+j*12.8
      b.box(u,3.69,z-s*51.55,.29,7.38,.29,steel)
    }
    b.box(x,11.74,z-s*48.74,16.4,5.75,.71,acc)
    board(b,x,11.74,z-s*49.13,16.12,5.62,'HALLE 0'+(i+1),s>0?Math.PI:0,s>0?'#bf3927':'#087b82')
    for(let j=0;j<12;j++){
      const v=z-44+j*8
      for(const sign of signs){
        b.box(x,18.42,v+2*sign,70.71,.42,5.18,sign<0?white:0x738a94,[sign*.626,0,0])
        b.box(x+sign*34.95,9.1,v,.96,17.92,.454,steel)
      }
      b.box(x,19.92,v,70.97,.29,.26,white)
    }
  }
  // Foyer and high canopy. The centre aisle stays open in both directions.
  b.box(6,16.01,-1.7,33.4,1.03,76.4,white)
  for(const s of signs){
    b.box(6+s*16.36,8.03,-1.63,.32,16.07,59,0x62858b,null,'rail')
    for(let k=0;k<8;k++){
      const z=-28+k*7.9
      b.box(6+s*16.4,7.83,z,.39,15.77,.41,steel)
      b.beam([6+s*16.4,11,z],[6+s*10,15.81,z],.41,.4,white)
      b.box(6,16.55,z,33.9,.45,.37,steel)
    }
  }
  board(b,6,14.57,36.73,23.54,3.98,'HAMBURG  MESSE',0,'#ba3927')
  board(b,6,14.57,-39.99,23.54,3.98,'HAMBURG  MESSE',Math.PI,'#ba3927')
  for(let i=0;i<29;i++){
    const x=-219+i*16.25
    if(Math.abs(x)<26)continue
    b.pole(x,5.32,28.4,.148,10.64,white)
    b.box(x+1.07,7.84,28.4,2.14,4.97,.061,i%2?red:glass)
    tree(b,x,.02,142.47,6.17+rng()*2,rng,false)
  }
  for(let i=0;i<137;i++){
    const x=-216+448*rng(),v=rng()
    if(i<30)person(b,-5+rng()*23,0,-26+50*v,rng)
    else person(b,x,0,29+8*v,rng)
  }
  return {group:b.finish()}
}
