import * as T from 'three'
import {terrain} from './model.js'
import {pave} from './materials.js'
import {Kit,person,random,tree} from './geometry.js'
import {automobile} from './vehicles.js'

// Match the two triangles within a 25 m terrain cell. A flat square would
// disappear into the slope down from Steinstraße to Deichtorplatz.
function grade(x,z){
  const u=Math.floor(x/25)*25,v=Math.floor(z/25)*25
  const a=(x-u)/25,b=(z-v)/25
  const east=terrain(u+25,v),south=terrain(u,v+25)
  return a+b<=1?terrain(u,v)*(1-a-b)+east*a+south*b:
    terrain(u+25,v+25)*(a+b-1)+east*(1-b)+south*(1-a)
}
function groundBand(group,start,end,left,right,height,color){
  const w=Math.ceil(end-start),d=14
  const plane=new T.PlaneGeometry(1,1,d,w)
  const pos=plane.attributes.position,uv=plane.attributes.uv
  for(let i=0;i<=w;i++){
    const z=start+(end-start)*i/w,west=left(z),east=right(z)
    for(let j=0;j<=d;j++){
      const index=i*(d+1)+j,x=west+(east-west)*j/d
      pos.setXYZ(index,x,grade(x,z)+height,z)
      uv.setXY(index,(x-west)/4,(z-start)/4)
    }
  }
  plane.computeVertexNormals()
  const mesh=pave(group,0,0,0,1,1)
  mesh.geometry.dispose()
  mesh.geometry=plane
  if(color)mesh.material=new T.MeshLambertMaterial({color})
}
const left=[[-343,-1922],[-344,-1894],[-345,-1876],[-348,-1853],[-350,-1838],
  [-354,-1822],[-360,-1782],[-363,-1764],[-371,-1725]]
function lane(z){
  const i=left.findIndex(([x,v])=>v>=z)
  if(i<1)return i===0?left[0][0]:left.at(-1)[0]
  const [x,a]=left[i-1],[u,v]=left[i]
  return x+(u-x)*(z-a)/(v-a)
}
export function klosterwall(scene){
  const b=new Kit(scene),rng=random(217)
  const at=d=>z=>lane(z)+d
  groundBand(scene,-1918,-1728,at(-25),at(-5.4),.15)
  groundBand(scene,-1885,-1870,()=>-408,at(-23),.159)
  groundBand(scene,-1918,-1728,at(-5.45),at(5.45),.079,0x535459)
  for(const s of [-1,1]){
    groundBand(scene,-1918,-1728,at(s*5.45-.18),at(s*5.45+.18),.177,0xcac1b2)
    groundBand(scene,-1918,-1728,at(s*5-.08),at(s*5+.08),.09,0xd5cfbe)
  }
  for(let i=0;i<27;i++){
    const z=-1916+i*7,x=lane(z)
    for(const s of [-1,1]){
      const u=x+s*1.82
      b.beam([u,grade(u,z)+.1,z],[lane(z+3.16)+s*1.82,grade(lane(z+3.16)+s*1.82,z+3.16)+.1,z+3.16],.14,.017,0xebe6d3)
    }
    if(i%3===0 && Math.abs(z+1877)>9){
      const offset=3.45*(i%2===1?1:-1)
      automobile(b,x+offset,grade(x+offset,z)+.165,z,Math.atan2(lane(z+3)-x,3),rng,true)
    }
    const u=x-7.82,v=x-11.21
    if(Math.abs(z+1877)<10)continue
    if(i%2===0&&z<-1748){
      const h=grade(u,z)
      b.box(u,h+.194,z,2.1,.145,3.8,0x827565)
      tree(b,u,h+.26,z,6.2+rng()*2,rng,i%6===0)
    }
    if(i%3===1&&z<-1750)person(b,v,grade(v,z)+.16,z,rng)
  }
  for(let i=-1;i<2;i++){
    const x=-381+8*i,z=-1874.4,h=grade(x,z)
    for(const s of [-1,1])b.box(x+s*1.16,h+.39,z,.14,.53,.69,0x4c4946)
    for(let j=0;j<4;j++)b.box(x,h+.68,z+(j-1.5)*.167,3.11,.104,.152,0x955934)
  }
  b.finish()
}
