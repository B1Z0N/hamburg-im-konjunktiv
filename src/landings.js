import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
import {board} from './vehicles.js'

import {apronDepth,approachHeight,half,base} from './landing-layout.js'
const steel=0x46525b,kerb=0xdedbcf,lane=0x585e60,brick=0x8e665c
const signs=[-1,1]

export function landings(parent){
  const rng=random(212),b=new Kit(parent)
  for(const end of signs){
    const from=d=>end<0?-d:700+d
    const mid=from(apronDepth*.5)
    b.box(0,base-3.1,mid,half*2,5.84,apronDepth,0x8b8578)
    b.box(0,base-.264,mid,half*2,.17,apronDepth,0xc3bbaa)
    b.box(0,base-.056,mid,22,.112,apronDepth,0xbbb2a4)
    pave(b.group,0,base+.008,mid,22,apronDepth)
    for(const x of [-9,-3,3,9])b.box(x,base+.018,mid,.13,.02,apronDepth,steel)
    // The short rise keeps the asphalt flush with the sloping bridge deck.
    for(const s of signs){
      const road=s*19.08
      for(const [a,d] of [[0,2],[2,apronDepth]]){
        const ya=approachHeight(a),yd=approachHeight(d)
        const h=(ya+yd)*.5,v=from((a+d)/2),length=Math.hypot(d-a,yd-ya)
        const rot=[Math.atan2((ya-yd)*end,d-a),0,0]
        b.box(road,h-.11,v,16.18,.22,length+.01,lane,rot)
        b.box(s*24.45,h+.024,v,4.76,.045,length,brick,rot)
        b.box(s*21.73,h+.025,v,.18,.04,length,kerb,rot)
        b.box(s*24.6,h+.061,v,.103,.015,length,kerb,rot)
      }
      b.box(s*29.78,base-.065,mid,5.28,.13,apronDepth,0xc9c2b9)
      pave(b.group,s*29.78,base+.008,mid,5.28,apronDepth)
      for(const d of [4,13]){
        b.box(s*17.2,base+.04,from(d),.192,.02,2.7,kerb)
        b.box(s*13.15,base+.04,from(d),.193,.02,2.7,kerb)
      }
      for(let j=0;j<12;j++)b.box(s*(11.7+j*.846),base+.044,from(8.67),.4,.021,3.8,kerb)
      for(const x of [8.25,29.65]){
        b.box(s*x,base+.176,from(3.1),3.49,.348,4.68,0xb7af9d)
        b.box(s*x,base+.37,from(3.1),3.18,.061,4.34,0x737e46)
        tree(b,s*x,base+.38,from(2.93),6.4+rng()*1.7,rng,true)
        for(let j=0;j<5;j++)b.box(s*x,base+.411,from(5.04+j*.094),3.48,.094,.084,0x956348)
        person(b,s*(x-1.6),base+.023,from(6.7),rng)
      }
      b.pole(s*10.6,base+2.67,from(4),.15,5.34,steel)
      b.box(s*10.14,base+5.33,from(4),1.23,.144,.34,steel)
      b.box(s*9.88,base+5.25,from(4),.73,.03,.278,0xffffe8)
      for(let i=0;i<5;i++){
        const d=1.5+2.75*i
        b.pole(s*32.03,base+.57,from(d),.115,1.14,steel)
      }
      for(const h of [.48,.84,1.15])b.box(s*32.03,base+h,mid,.074,.071,apronDepth,steel)
      b.box(s*5.61,base+1.12,from(2.4),.88,2.24,.32,steel)
      board(b,s*5.61,base+1.86,from(2.58),.83,.58,'L B',end>0?0:Math.PI,'#9b4232')
      board(b,s*5.61,base+1.38,from(2.58),.84,.18,end>0?'HafenCity':'Grasbrook',end>0?0:Math.PI,'#32464a')
      for(let j=0;j<3;j++)person(b,s*(.63+rng()*1.95),base+.032,from(1.7+j*3+rng()),rng)
    }
  }
  return b.finish()
}
