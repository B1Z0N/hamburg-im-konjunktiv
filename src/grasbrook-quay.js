import * as T from 'three'
import {Kit} from './geometry.js'
import {pavingTexture} from './materials.js'
import {local} from './model.js'

// Boundary vertices from the same OSM excerpt as the terrain. The strip
// inside the bank follows the light and dark bands on the orthophoto.
// Fenders, rings and ladders are indicative details for viewing at eye level.
const shore=[[-127.34,-240.48],[-76.18,-228.34],[-24.21,-216.93],[52.07,-196.82],[132.91,-173.61],[230,-142.57]]
export function grasbrookQuay(parent){
  const g=new T.Group()
  parent.add(g)
  const b=new Kit(g),points=[],uvs=[],normals=[]
  const edge=[0,.37,1.05,9.5,12.25,15.4,17.05,23,36,55,78,94]
  let start=0
  for(let i=1;i<shore.length;i++){
    const [x,z]=shore[i-1],[X,Z]=shore[i],dx=X-x,dz=Z-z
    const length=Math.hypot(dx,dz),c=dx/length,s=dz/length
    const pos=(u,h,v)=>[x+c*u,h,z+s*u+v]
    const point=(u,v)=>{
      points.push(...pos(u,5.035,v));uvs.push(u+start,v);normals.push(0,1,0)
    }
    for(let n=1;n<edge.length;n++){
      const a=edge[n-1],d=edge[n]
      point(0,a);point(0,d);point(length,d)
      point(length,d);point(length,a);point(0,a)
    }
    const rot=[0,-Math.atan2(dz,dx),0]
    const count=Math.ceil(length/5.25)
    for(let n=0;n<count;n++){
      const width=length/count,u=width*(n+.5)
      b.box(...pos(u,4.914,.196),width-.016,.34,.574,0x928e84,rot)
      b.box(...pos(u,5.042,.415),width-.03,.079,.095,0x424945,rot)
      const [a,,d]=pos(u,0,.7)
      const [offset]=local(a,d)
      if(Math.abs(offset)<34||a< -110)continue
      if(n%3===0){
        b.box(...pos(u,2.4,-.267),.524,5.28,.43,0x353934,rot)
        b.box(...pos(u,4.812,-.272),.552,.14,.45,0xafa396,rot)
        b.pole(...pos(u,5.19,.949),.34,.59,0x333532)
        b.pole(...pos(u,5.52,.949),.457,.113,0xe7b73e)
      }
      if(n===4){
        for(const sign of [-1,1])b.pole(...pos(u+.31*sign,2.55,-.226),.092,5.283,0xbb8b39)
        for(let h=.31;h<5.048;h+=.31)b.box(...pos(u,h,-.237),.68,.077,.082,0x967743,rot)
      }
    }
    start+=length
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  const mat=new T.MeshLambertMaterial({map:pavingTexture.value,transparent:true,depthWrite:false})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uv=vMapUv;
      vec3 stone=texture2D(map,uv/4.7).rgb;
      float joint=1.-smoothstep(.007,.032,abs(fract(uv.x/6.)-.5));
      float dark=smoothstep(12.32,12.53,uv.y)*(1.-smoothstep(16.95,17.13,uv.y));
      float line=1.-smoothstep(.069,.09,abs(uv.y-1.071));
      vec3 bed=mix(stone,vec3(dot(stone,vec3(.30,.58,.12))),.74)*vec3(3.21,3.04,2.78);
      bed*=1.-dark*.56-.14*joint;
      bed=mix(bed,vec3(.84,.72,.44),.74*line);
      diffuseColor.rgb=bed;
      diffuseColor.a*=.88*smoothstep(.04,6.,uv.x)*(1.-smoothstep(${(start-18).toFixed(1)},${start.toFixed(1)},uv.x))*(1.-smoothstep(22.,88.,uv.y));
    `)
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.receiveShadow=true
  g.add(mesh);b.finish()
  return g
}
