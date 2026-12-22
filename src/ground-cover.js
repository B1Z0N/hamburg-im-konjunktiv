import * as T from 'three'
import {replaced} from './model.js'

// Reuse the building silhouettes already rasterised from the LoD2 triangles
// for walking. Never paint a whole bounding box or alter the source imagery.
// Store the ID and feather separately. Mask 2 is encoded as 62 on the walk
// grid because 2 without an offset means a traversable existing bridge.
const pad=4
const edge=[]
for(let i=-pad;i<=pad;i++)for(let j=-pad;j<=pad;j++){
  const d=Math.hypot(i,j)
  if(d<3.52)edge.push([i,j,Math.min(255,Math.round(128*(3.52-d)))])
}
export function footprintTile(walk,records,i,j){
  const u=(i-1)*2000,v=-(j+1)*2000
  const boxes=records.filter(([,id,x,z,X,Z])=>x<u+2000+pad&&X>=u-pad&&z<v+2000+pad&&Z>=v-pad)
  if(!boxes.length)return
  const x0=Math.max(u,Math.floor(Math.min(...boxes.map(r=>r[2])))-pad)
  const z0=Math.max(v,Math.floor(Math.min(...boxes.map(r=>r[3])))-pad)
  const x1=Math.min(u+2000,Math.ceil(Math.max(...boxes.map(r=>r[4])))+pad+1)
  const z1=Math.min(v+2000,Math.ceil(Math.max(...boxes.map(r=>r[5])))+pad+1)
  const width=x1-x0,height=z1-z0
  if(width<=0||height<=0)return
  const data=new Uint8Array(width*height*2)
  for(const [,mask,x,z,X,Z] of boxes){
    const code=mask<4?60+mask:mask
    for(let b=Math.floor(z);b<=Z;b++)for(let a=Math.floor(x);a<=X;a++){
      if(walk[(b+4000)*10000+a+8000]!==code)continue
      for(const [dy,dx,alpha] of edge){
        const m=a-x0+dx,n=b-z0+dy
        if(m<0||m>=width||n<0||n>=height)continue
        const k=2*(m+n*width)
        if(alpha>data[k+1]||(dx===0&&dy===0)){
          data[k]=mask;data[k+1]=alpha
        }
      }
    }
  }
  return {x0,z0,width,height,data}
}

export function groundCover(tiles,walk,records,paving){
  const enabled=new Float32Array(64)
  function attach({i,j,material}){
    const area=footprintTile(walk,records,i,j)
    if(!area)return
    const {x0,z0,width,height,data}=area
    const mask=new T.DataTexture(data,width,height,T.RGFormat)
    mask.needsUpdate=true
    const extents=new T.Vector4(x0,z0,width,height)
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{
        footprints:{value:mask},boundsXZ:{value:extents},coverActive:{value:enabled},groundStone:paving
      })
      shader.vertexShader='varying vec2 tileXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        tileXZ=position.xz;
      `)
      shader.fragmentShader=`
        varying vec2 tileXZ;
        uniform vec4 boundsXZ;
        uniform sampler2D footprints,groundStone;
        uniform float coverActive[64];
      `+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 st=(tileXZ-boundsXZ.xy)/boundsXZ.zw;
        vec2 layer=texture2D(footprints,st).rg;
        int code=int(floor(255.*layer.r+.5));
        float alpha=layer.g*coverActive[code];
        vec2 sampleUV=tileXZ*.25;
        vec2 ddx=dFdx(sampleUV),ddy=dFdy(sampleUV);
        if(alpha>0.&&all(greaterThanEqual(st,vec2(0.)))&&all(lessThan(st,vec2(1.)))){
          vec3 tile=textureGrad(groundStone,sampleUV,ddx,ddy).rgb;
          float tint=dot(tile,vec3(.30,.58,.12));
          vec3 court=mix(tile,vec3(tint),.75)*vec3(2.84,2.7,2.56);
          diffuseColor.rgb=mix(diffuseColor.rgb,court,alpha);
        }
      `)
    }
    material.needsUpdate=true
  }
  for(const tile of tiles)attach(tile)
  const ids=new Set(records.map(r=>r[1]))
  const update=active=>{
    for(const id of ids)enabled[id]=Number(replaced(id,active))
  }
  update.attach=attach
  return update
}
