import * as T from 'three'
import {deck} from './model.js'

const ivory=0xeeeadd,metal=0xa7b0b4,frame=0x42545d
const signs=[-1,1]
const top=17.93,overhang=20.25
// Estimated from the side view and the perspective along the ramp.
// The base projects over the road, clear of the central stair and walkway.
export function bridgeEnd(side,h){
  const root=side<0?54.5:645.5
  return root+side*overhang*(1-h/top)
}

export function ends(b,lights){
  const mesh=new T.BufferGeometry(),pts=[]
  const tri=(a,d,c)=>pts.push(...a,...d,...c)
  const quad=(a,d,c,e)=>{tri(a,d,c);tri(a,c,e)}
  for(const end of signs){
    const front=h=>bridgeEnd(end,h),back=front(top)
    for(const side of signs){
      const x=18*side,middle=(front(0)+back)/2
      b.box(x,deck-.51,middle,12.87,1.14,overhang+.31,ivory)
      b.box(x,deck-1.28,middle,12.51,.59,overhang-.08,frame)
      b.box(x,deck-.08,front(0),13.11,.42,.54,ivory)
      // Tapered plates and a bowed inner facade behind the inclined skin.
      for(const [j,y] of [0,4,7.35,10.7,14.05].entries()){
        const next=j?y+3.35:4
        const reach=Math.abs(front(next)-back)
        if(reach>.33){
          const z=back+end*reach*.455
          b.box(x,deck+y+.047,z,11.71,.155,reach*.92,metal)
          const profile=[]
          for(let k=0;k<=10;k++){
            const t=k/10
            profile.push([x+(t-.5)*11.8,back+end*(.36+(.89-.29*(1-Math.sin(Math.PI*t)))*reach)])
          }
          for(let i=0;i<10;i++){
            const [u,v]=profile[i],[U,V]=profile[i+1]
            const yaw=Math.atan2(v-V,U-u),w=Math.hypot(U-u,V-v)+.025
            const a=(u+U)/2,c=(v+V)/2
            const pane=((i+j*3+side+end)%5+5)%5
            ;(pane<2?lights:b).box(a,deck+(next+y)/2,c,w,next-y,.111,[0x648592,0x53737c,0x485d69,0x273b45,0x54717c][pane],[0,yaw,0],'glass')
            b.box(a,deck+y+.143,c,w,.23,.55,ivory,[0,yaw,0])
            b.box(u,deck+(next+y)/2,v,.076,next-y,.112,metal)
          }
          for(const d of signs){
            b.box(x+d*5.87,deck+(next+y)/2,back+end*(.19+reach*.3),.084,next-y,reach*.6+.51,0x57727a,null,'glass')
          }
        }
        // Keep the side bands level across the stepped interior.
        for(const d of signs){
          const a=x+d*6.06
          b.box(a,deck+y+.08,(front(y)+back)/2,.163,.147,Math.abs(front(y)-back),frame)
        }
        b.box(x,deck+y,front(y),12.32,.11,.14,frame)
      }
      for(const s of signs){
        const u=x+s*6.17
        tri([u,deck,back],[u,deck,front(0)],[u,deck+top,back])
        b.beam([u,deck,front(0)],[u,deck+top,back],.58,.59,ivory)
        b.box(u,deck+top/2,back,.45,top,.51,ivory)
        for(let k=1;k<7;k++){
          const h=top*k/7
          b.box(u,deck+h/2,front(h),.076,h,.094,metal)
        }
        // Trussed edge at the soffit of the projecting nose.
        const lowerX=x+s*5.96
        b.beam([lowerX,deck-5.8,back-end*1.72],[lowerX,deck-1.4,front(0)-end*1.35],.83,.82,frame)
        b.beam([lowerX,deck-1.38,back],[lowerX,deck-5.8,back-end*1.72],.57,.62,frame)
      }
      quad([x-6.15,deck,front(0)],[x+6.15,deck,front(0)],[x+6.15,deck+top,back],[x-6.15,deck+top,back])
      for(let k=-2;k<=2;k++)b.beam([x+k*2.045,deck,front(0)],[x+k*2.045,deck+top,back],.08,.089,metal)
    }
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  mesh.computeVertexNormals()
  const glass=new T.MeshPhongMaterial({color:0x7dabb8,opacity:.32,transparent:true,side:T.DoubleSide,
    shininess:33,specular:0xa1b6c0,depthWrite:false})
  glass.forceSinglePass=true
  b.group.add(new T.Mesh(mesh,glass))
}
