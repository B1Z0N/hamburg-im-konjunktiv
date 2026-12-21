import * as T from 'three'
import {bond} from './facade-surfaces.js'
import {Kit,person,random,tree,vec} from './geometry.js'
import {klosterwall} from './street.js'
import {terrain} from './model.js'
import {hotel,kontor,yards,site,brick,library,seats,publisher,editorialCourts,press} from './oldtown-layout.js'

const stone=0xc9c3b4,sill=0x9d8b7e,iron=0x39464d
const vecPath=path=>path.map(([x,z])=>new T.Vector2(x,-z))
export function prism(group,path,base,height,color,holes=[]){
  const poly=new T.Shape(vecPath(path))
  for(const h of holes)poly.holes.push(new T.Path(vecPath(h)))
  const shape=new T.ExtrudeGeometry(poly,{depth:height,bevelEnabled:false})
  shape.rotateX(-Math.PI/2)
  const mesh=new T.Mesh(shape,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
  mesh.position.y=base
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  return mesh
}
export function masonry(b,path,holes,y,top,floors,color,r,foundation=7){
  const pitch=(top-y)/floors
  bond(prism(b.group,path,y-foundation,top-y+foundation,color,holes).material)
  prism(b.group,path,top,.16,0x93938a,holes)
  for(const shape of [path,...holes]){
    const s=(T.ShapeUtils.isClockWise(vecPath(shape))?1:-1)*(shape===path?1:-1)
    for(let i=0;i<shape.length;i++){
      const [x,z]=shape[i],[u,v]=shape[(i+1)%shape.length]
      const len=Math.hypot(u-x,v-z)
      const n=Math.max(2,Math.round(len/3.8)),dx=(u-x)/len,dz=(v-z)/len
      const angle=Math.atan2(-dz,dx),w=len/n
      const put=(a,h,offset,width,height,depth,c,finish)=>b.box(x+a*dx+dz*offset*s,h,z+a*dz-dx*offset*s,width,height,depth,c,[0,angle,0],finish)
      put(len/2,top-.17,.13,len+.3,.31,.3,stone)
      put(len/2,y-.16,.11,len+.16,.39,.2,sill)
      for(let j=0;j<floors;j++){
        const Y=y+j*pitch
        const pane=j?pitch*.68:pitch-.12
        if(j)put(len/2,Y+.16,.023,len,.075,.09,0x69403b)
        const W=w*(j?.72:.82)
        for(let l=0;l<n;l++){
          const a=w*(l+.5)
          const light=r()
          const glass=light<.16?0x849391:light<.36?0x4c5c65:0x33404a
          put(a,Y+pitch*.5,.04,W,pane,.09,glass,'pane')
          put(a,Y+pitch*.5-pane*.5,.17,W+.22,.13,.32,sill)
          put(a,Y+pitch*.5+.37,.11,W,.068,.074,0xb9aca0)
          for(const d of [-1,1])put(a+d*W/6,Y+pitch*.5,.13,.059,pane,.075,0xb4a291)
          if(!j)put(a+w*.5,Y+pitch*.45,.14,.29,pitch+.33,.37,0x956154)
        }
      }
    }
  }
}

export function cityHof(scene){
  const b=new Kit(scene),rng=random(17)
  klosterwall(b.group)
  // The deep ground floor follows the grade down to the Deichtorplatz.
  masonry(b,hotel,[],13.32,51.25,10,0x9c5f52,rng)
  masonry(b,kontor,yards,10.2,41.25,8,0x925247,rng)
  for(const [x,z] of [[-378,-1900],[-367,-1855],[-405,-1778],[-394,-1812],[-388,-1865]]){
    const y=z<-1880?51.6:41.8
    b.box(x,y,z,6,1.18,7,0x878882)
    b.box(x,y+.66,z,6.45,.2,7.42,0xcacbc1)
  }
  for(const s of [-1,1]){
    for(let j=0;j<21;j++){
      const z=-1911+j*8.6
      const x=-362+s*3-(z+1880)*.142+6
      const y=terrain(x,z)
      if(j%3===0){
        b.pole(x,y+3.26,z,.116,6.52,iron)
        b.box(x+1.12,y+6.53,z,2.4,.155,.32,iron)
      }
      if(z<-1743&&Math.abs(z+1877)>5)person(b,x+1,y,z+1,rng)
    }
  }
  return {group:b.finish()}
}

function paneTriangle(pos,a,b,c){pos.push(...a,...b,...c)}
function facets(b){
  const foot=library.map(([x,z])=>[x,9.2,z])
  const belt=[[-950,26,-1853],[-922,28,-1869],[-884,24,-1881],[-882,30,-1852],[-885,23,-1818],[-912,29,-1820],[-944,24,-1821],[-951,22,-1830]]
  const roof=[[-945,34,-1844],[-921,39,-1861],[-891,36,-1871],[-889,35,-1851],[-899,38,-1828],[-916,34,-1825],[-939,36,-1828],[-943,33,-1834]]
  const pos=[]
  const strut=(a,c,w)=>b.beam(a,c,w,w,0xbac7c7)
  const lerp=(a,c,t)=>vec(...a).lerp(vec(...c),t).toArray()
  for(let i=0;i<foot.length;i++){
    const j=(i+1)%foot.length
    for(const [lo,hi] of [[foot,belt],[belt,roof]]){
      const a=lo[i],c=lo[j],p=hi[i],q=hi[j]
      paneTriangle(pos,a,c,p);paneTriangle(pos,p,c,q)
      strut(a,p,.23);strut(p,q,.21);strut(c,p,.12)
      const n=Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])/1.8)
      for(let k=1;k<n;k++){
        const t=k/n,mid=lerp(p,c,t)
        strut(lerp(a,c,t),mid,.074)
        strut(mid,lerp(p,q,t),.074)
      }
      const m=lo===foot?6:4
      for(let k=1;k<m;k++){
        const t=k/m,mid=lerp(c,p,t)
        strut(lerp(a,p,t),mid,.083)
        strut(mid,lerp(c,q,t),.083)
      }
    }
    const o=[-916,42,-1843]
    paneTriangle(pos,roof[i],o,roof[j])
    strut(roof[i],o,.21)
    for(let k=1;k<11;k++)strut(lerp(roof[i],o,k/11),lerp(roof[j],o,k/11),.116)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.computeVertexNormals()
  const glass=new T.MeshPhongMaterial({color:0x638795,side:T.DoubleSide,shininess:63,specular:0x8c9798})
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float a=atan(r.x,r.z);
      float s=.16+.18*fract(sin(floor(a*9.3)*2.1)*42312.);
      vec3 facade=mix(vec3(.087,.115,.135),vec3(.27,.165,.135),fract(s*14.));
      facade*=.73+.26*step(.4,fract(a*47.))*step(.35,fract(r.y*21.));
      vec3 sky=mix(vec3(.76,.815,.8),vec3(.16,.42,.62),smoothstep(.15,.83,r.y));
      outgoingLight+=mix(facade,sky,smoothstep(s-.004,s+.004,r.y))*.34;
      #include <opaque_fragment>
    `)
  }
  const obj=new T.Mesh(geo,glass)
  obj.castShadow=obj.receiveShadow=true;b.group.add(obj)
}

export function domplatz(scene){
  const b=new Kit(scene),r=random(14)
  prism(b.group,site,8.92,.17,0xc1b9a8)
  masonry(b,brick,[],9.13,30.52,6,0xa65a43,r)
  facets(b)
  for(let i=0;i<24;i++)person(b,-942+r()*52,9.09,-1818-r()*2.2,r)
  return {group:b.finish()}
}

export function squareToday(parent){
  const b=new Kit(parent),r=random(1401)
  prism(b.group,site,8.94,.09,0x778853)
  for(const [x,z] of seats){
    b.box(x,9.26,z,1.5,.48,1.5,0xf6f5eb,[0,.02,0])
    b.box(x,9.085,z,1.57,.14,1.57,0x626461)
  }
  for(const [a,c] of [
    [[-948,-1852],[-926,-1799]],[[-947,-1851],[-891,-1873]],
    [[-886,-1879],[-891,-1799]]
  ]){
    const angle=Math.atan2(c[0]-a[0],c[1]-a[1])
    b.box((a[0]+c[0])*.5,9.055,(a[1]+c[1])*.5,4.76,.05,Math.hypot(a[0]-c[0],a[1]-c[1]),stone,[0,angle,0])
  }
  for(let j=0;j<8;j++){
    const x=-945+7.86*j
    if(j!==2)b.box(x+3.8,10.06,-1807+(x+945)*.088,8.02,2.11,1.53,0x4e4540,[0,-.088,0])
  }
  for(let j=0;j<9;j++)tree(b,-947+j*7.9,9.04,-1851-j*3.69,8+r()*4.6,r)
  tree(b,-893,9.04,-1809,15,r)
  for(let i=0;i<11;i++)person(b,-933+r()*37,9.04,-1822-r()*28,r)
  return b.finish()
}

export function publishing(scene){
  const b=new Kit(scene),rng=random(1983)
  masonry(b,publisher,editorialCourts,5.04,30.2,7,0xa45a42,rng)
  masonry(b,press,[],6.69,27.7,6,0xb16249,rng)
  for(const [j,court] of editorialCourts.entries()){
    const y=j?6:8
    prism(b.group,court,4.87,y-4.87,0xb9afa0)
    const [x,z]=j?[-2107,-1335]:[-2127,-1408]
    b.box(x,y+.07,z,16,.21,26,0x697349,[0,.124,0])
    for(const s of [-1,1]){
      tree(b,x+s*4,y+.095,z+s*8,10+rng()*4,rng,true)
      b.box(x+s*9,y+.22,z,1.1,.41,12,0x89664a)
      for(let i=0;i<6;i++)person(b,x+s*(10.3+rng()*1.7),y,z+(rng()-.5)*23,rng)
    }
  }
  // Recessed top floors overlooking the river
  prism(b.group,[[-2146,-1298],[-2057,-1308],[-2054,-1295],[-2144,-1284]],30.32,3.55,0x536568)
  for(let i=0;i<25;i++){
    b.box(-2143+i*3.58,32,-1284.077-i*.434,.14,3.58,.351,stone,[0,.121,0])
  }
  b.box(-2097,9.21,-1283,23.5,.51,7.88,0x4f616b,[0,.121,0])
  for(const j of [-9,-3,3,9])b.pole(-2097+j,7,-1280-j*.121,.38,4,0xb9b8ac)
  for(let i=0;i<18;i++)person(b,-2143+rng()*81,5.02,-1275+rng()*5,rng)
  return {group:b.finish()}
}
